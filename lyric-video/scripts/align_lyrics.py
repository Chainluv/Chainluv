#!/usr/bin/env python3
"""
Align the lyric text to the vocal performance and write public/lyrics.json.

Pipeline
  1. Isolate the vocal (audio-separator, UVR MDX-Net model) unless --vocals is given.
  2. Forced-align every word with PocketSphinx (CMU dictionary, offline).
  3. Repair a known forced-alignment failure on sung material: when a phrase's first
     word is followed by a silence, the aligner tends to glue it to the *previous*
     sustained note. Such words are moved to the vocal onset right before the next word.
  4. Apply manual corrections from scripts/timing_overrides.json (if any).
  5. Derive on-screen windows (start/end) for each phrase and write the JSON.

Usage
  python3 scripts/align_lyrics.py                      # separate + align public/audio.mp3
  python3 scripts/align_lyrics.py --vocals stem.wav    # use an existing vocal stem
  python3 scripts/align_lyrics.py --rebuild-windows    # only recompute phrase windows
                                                       #   after hand-editing word times
Requires: ffmpeg, numpy, pocketsphinx (pip), optionally audio-separator[cpu] (pip).
"""
import argparse
import json
import re
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
LYRICS_TXT = ROOT / "scripts" / "lyrics.txt"
OVERRIDES = ROOT / "scripts" / "timing_overrides.json"
OUT_JSON = ROOT / "public" / "lyrics.json"

# Phrase-window parameters (seconds)
LEAD_IN = 0.5           # phrase starts fading in this long before its first word
MAX_HOLD = 2.4          # longest a phrase stays on screen after its last word starts
MIN_LAST_LIT = 0.40     # last word must be visible at least this long after it is sung
CROSSFADE = 0.25        # overlap between an outgoing and incoming phrase

# Words the CMU dictionary does not know, mapped to how they are pronounced.
PRONOUNCE = {"feelin'": "feeling", "doin'": "doing", "sayin'": "saying",
             "goin'": "going", "playin'": "playing", "cuz": "cause"}


# ----------------------------------------------------------------------------- text
def parse_lyrics():
    phrases = []
    for raw in LYRICS_TXT.read_text().splitlines():
        raw = raw.strip()
        if not raw or raw.startswith("#"):
            continue
        words = []
        for li, part in enumerate(raw.split(" / ")):
            for tok in part.split():
                emph = tok.startswith("*") or "*" in tok
                text = tok.replace("*", "")
                words.append({"text": text, "line": li, "emphasis": emph})
        # natural capitalisation (words themselves unchanged)
        for i, w in enumerate(words):
            t = w["text"]
            prev = words[i - 1]["text"] if i else ""
            sentence_start = i == 0 or prev.endswith(("?", ".", "!"))
            if sentence_start:
                w["text"] = t[0].upper() + t[1:]
            elif t[0].isupper() and not re.match(r"^I('|$)", t):
                w["text"] = t[0].lower() + t[1:]
        phrases.append({"words": words})
    return phrases


def key(word):
    k = re.sub(r"[^\w']", "", word).lower()
    return PRONOUNCE.get(k, k)


# ---------------------------------------------------------------------------- audio
def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def isolate_vocals(audio, workdir):
    if not shutil.which("audio-separator"):
        print("! audio-separator not installed — aligning against the full mix (less accurate)")
        return audio
    run(["audio-separator", str(audio), "-m", "UVR-MDX-NET-Voc_FT.onnx",
         "--output_format", "WAV", "--output_dir", str(workdir)])
    stem = next(Path(workdir).glob("*(Vocals)*.wav"))
    return stem


def to_pcm16k(src, dst):
    run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ac", "1", "-ar", "16000", str(dst)])
    w = wave.open(str(dst))
    pcm = w.readframes(w.getnframes())
    return pcm, np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768


def onset_strength(x, sr=16000, hop=160, n=1024):
    win = np.hanning(n)
    f = np.fft.rfftfreq(n, 1 / sr)
    band = (f > 250) & (f < 3500)
    prev = None
    out = [0.0]
    for k in range(0, len(x) - n, hop):
        s = np.log1p(np.abs(np.fft.rfft(x[k:k + n] * win))[band] * 10)
        if prev is not None:
            out.append(float(np.maximum(0, s - prev).sum()))
        prev = s
    return np.array(out)  # 100 values per second


def force_align(pcm, words):
    from pocketsphinx import Decoder
    d = Decoder(samprate=16000, loglevel="FATAL")
    d.set_align_text(" ".join(key(w) for w in words))
    d.start_utt()
    d.process_raw(pcm, full_utt=True)
    d.end_utt()
    return [(re.sub(r"\(\d+\)$", "", s.word), s.start_frame / 100, s.end_frame / 100)
            for s in d.seg()]


# --------------------------------------------------------------------------- timing
def assign_times(phrases, segs, flux):
    flat = [w for p in phrases for w in p["words"]]
    seq = [s for s in segs if s[0] not in ("<s>", "</s>", "<sil>")]
    if len(seq) != len(flat):
        raise SystemExit(f"alignment returned {len(seq)} words, expected {len(flat)}")
    for w, (_, s, e) in zip(flat, seq):
        w["start"], w["end"] = round(s, 2), round(e + 0.01, 2)
        w["source"] = "aligned"

    # silences in the alignment, to detect line-initial words glued to the previous note
    sils = [(s, e) for t, s, e in segs if t == "<sil>" and e - s >= 0.25]
    for p in phrases[1:]:
        w0 = p["words"][0]
        nxt = p["words"][1] if len(p["words"]) > 1 else None
        if not nxt:
            continue
        gap = [(s, e) for s, e in sils if abs(s - w0["end"]) < 0.05 and e <= nxt["start"] + 0.05]
        if not gap:
            continue
        # move w0 next to the following word, snapping to the strongest onset before it
        lo, hi = int(max(gap[0][0], nxt["start"] - 0.7) * 100), int(nxt["start"] * 100) - 3
        if hi > lo:
            peak = lo + int(np.argmax(flux[lo:hi]))
            start = peak / 100
        else:
            start = nxt["start"] - 0.25
        prev_last = phrase_before(phrases, p)["words"][-1]
        prev_last["end"] = round(max(prev_last["end"], gap[0][0]), 2)
        w0["start"], w0["end"] = round(start, 2), round(nxt["start"], 2)
        w0["source"] = "repaired"


def phrase_before(phrases, p):
    return phrases[phrases.index(p) - 1]


def apply_overrides(phrases):
    if not OVERRIDES.exists():
        return
    data = json.loads(OVERRIDES.read_text())
    for o in data.get("words", []):
        w = phrases[o["phrase"] - 1]["words"][o["word"] - 1]
        for k in ("start", "end"):
            if k in o:
                w[k] = o[k]
        w["source"] = "manual"


def build_windows(phrases):
    for i, p in enumerate(phrases):
        ws = p["words"]
        p["start"] = round(ws[0]["start"] - LEAD_IN, 2)
    for i, p in enumerate(phrases):
        ws = p["words"]
        end = ws[-1]["end"] + 0.25
        end = min(max(end, ws[-1]["start"] + 1.0), ws[-1]["start"] + MAX_HOLD)
        if i + 1 < len(phrases):
            nxt = phrases[i + 1]
            end = min(end, nxt["start"] + CROSSFADE)
            end = max(end, ws[-1]["start"] + MIN_LAST_LIT)
            # if we had to stay longer, delay the next phrase so they do not stack
            nxt["start"] = round(max(nxt["start"], end - CROSSFADE), 2)
        p["end"] = round(end, 2)


def write_json(phrases, notes):
    out = {
        "version": 1,
        "units": "seconds",
        "notes": notes,
        "phrases": [],
    }
    for i, p in enumerate(phrases, 1):
        lines = []
        for w in p["words"]:
            while len(lines) <= w["line"]:
                lines.append([])
            lines[w["line"]].append(w["text"])
        out["phrases"].append({
            "id": i,
            "text": " ".join(" ".join(l) for l in lines),
            "lines": [" ".join(l) for l in lines],
            "start": p["start"],
            "end": p["end"],
            "words": [{k: w[k] for k in ("text", "start", "end", "line", "emphasis", "source")}
                      for w in p["words"]],
        })
    OUT_JSON.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {OUT_JSON.relative_to(ROOT)} ({len(phrases)} phrases)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", default=str(ROOT / "public" / "audio.mp3"))
    ap.add_argument("--vocals", help="pre-separated vocal stem (skips separation)")
    ap.add_argument("--rebuild-windows", action="store_true",
                    help="keep word times in lyrics.json, only recompute phrase windows")
    a = ap.parse_args()

    if a.rebuild_windows:
        data = json.loads(OUT_JSON.read_text())
        phrases = [{"words": p["words"]} for p in data["phrases"]]
        build_windows(phrases)
        write_json(phrases, data.get("notes", []))
        return

    phrases = parse_lyrics()
    with tempfile.TemporaryDirectory() as tmp:
        stem = Path(a.vocals) if a.vocals else isolate_vocals(Path(a.audio), tmp)
        pcm, x = to_pcm16k(stem, Path(tmp) / "v16.wav")
        segs = force_align(pcm, [w["text"] for p in phrases for w in p["words"]])
        flux = onset_strength(x)
    assign_times(phrases, segs, flux)
    apply_overrides(phrases)
    build_windows(phrases)
    write_json(phrases, [
        "Word times come from offline forced alignment (PocketSphinx) on an isolated vocal stem.",
        "source=aligned: aligner output; repaired: line-initial word moved to the vocal onset "
        "before the next word; manual: set in scripts/timing_overrides.json.",
        "Sung vowels make word *ends* approximate (+/- ~0.15 s); starts are generally tighter.",
        "Phrase start/end are the on-screen window (fade-in starts / fade-out ends).",
        "Edit times here and run `python3 scripts/align_lyrics.py --rebuild-windows`, or edit "
        "start/end directly.",
    ])


if __name__ == "__main__":
    main()
