import React, {useMemo} from 'react';
import {interpolateColors} from 'remotion';
import {config} from '../config';
import type {LyricPhraseData, LyricWord} from '../lib/data';
import {measure} from '../lib/fonts';
import {easeInOut, easeOut, progress, seeded} from '../lib/math';

const {type, colors, glow} = config;
const A = config.animation;
const SP = A.speed;
const SPREAD_EM = 0.14; // how far the letters of a "spread" word drift apart

type Effect = 'sparkle' | 'halo' | 'spread' | undefined;

const effectOf = (w: LyricWord): Effect => {
  if (!w.emphasis) return undefined;
  const k = w.text.toLowerCase().replace(/[^a-z']/g, '');
  const hit = Object.entries(config.wordEffects).find(([key]) => k.startsWith(key));
  return hit?.[1];
};

const fontFor = (w: {emphasis?: boolean}, size: number) =>
  `${w.emphasis ? 'italic ' : ''}${type.weight} ${size}px ${type.family}`;

/** Largest size (≤ the length-based size) at which every line fits maxLineWidth,
 *  leaving room for words whose letters spread apart. */
const useFontSize = (phrase: LyricPhraseData) =>
  useMemo(() => {
    const longest = Math.max(...phrase.lines.map((l) => l.length));
    const over = Math.max(0, longest - type.shrinkAfterChars);
    const bySize = Math.max(type.minFontSize, type.maxFontSize - over * 1.6);
    const probe = 100;
    const space = measure(' ', fontFor({}, probe), 0);
    const widest = Math.max(
      ...phrase.lines.map((_, li) => {
        const ws = phrase.words.filter((w) => w.line === li);
        return (
          ws.reduce((acc, w) => {
            const extra = effectOf(w) === 'spread' ? SPREAD_EM * probe * w.text.length : 0;
            const scale = w.emphasis ? type.emphasisScale : 1;
            return acc + measure(w.text, fontFor(w, probe), type.letterSpacingEm * probe) * scale + extra;
          }, 0) +
          space * (ws.length - 1)
        );
      }),
    );
    return Math.floor(Math.min(bySize, (type.maxLineWidth / widest) * probe));
  }, [phrase]);

/**
 * One on-screen lyric phrase (≤ 2 lines). Life cycle of every word:
 *   ghost  → the phrase surfaces faintly (readable ahead of the vocal)
 *   bloom  → as the word is sung its letters come into focus one after another,
 *            rising into place with a brief catch of light
 *   sheen  → emphasised words get one sweep of moonlight (+ optional word effect)
 *   exit   → words drift upward and dissolve in a left-to-right wave
 * The final phrase dissolves letter by letter, like stardust, into the sky.
 */
export const LyricPhrase: React.FC<{phrase: LyricPhraseData; t: number; isFinal?: boolean}> = ({
  phrase,
  t,
  isFinal,
}) => {
  const size = useFontSize(phrase);
  const ws = phrase.words;
  const n = ws.length;

  // exit schedule for each word
  const exits = ws.map((w, i) => {
    if (isFinal) {
      const s = ws[n - 1].end + i * 0.06;
      return {start: s, dur: A.finalDissolveSec * SP};
    }
    const total = (A.exitWordSec + (n - 1) * A.exitStaggerSec) * SP;
    let s = phrase.end - total + i * A.exitStaggerSec * SP;
    s = Math.max(s, w.start + 0.32); // never leave before it has been seen lit
    const dur = Math.max(0.28, Math.min(A.exitWordSec * SP, phrase.end + 0.3 - s));
    return {start: s, dur};
  });
  const lastExit = Math.max(...exits.map((e) => e.start + e.dur));
  if (t < phrase.start || t > lastExit) return null;

  const lines = phrase.lines.map((_, li) => ws.map((w, i) => ({w, i})).filter(({w}) => w.line === li));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: config.layout.lyricCenterY,
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: type.family,
        fontWeight: type.weight,
        fontSize: size,
        lineHeight: type.lineHeight,
        letterSpacing: `${type.letterSpacingEm}em`,
        fontKerning: 'normal',
      }}
    >
      {lines.map((items, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {items.map(({w, i}, k) => (
            <React.Fragment key={i}>
              <Word
                word={w}
                t={t}
                ghostStart={phrase.start + i * A.ghostStaggerSec * SP}
                exit={exits[i]}
                isFinal={!!isFinal}
                seed={phrase.id * 100 + i}
              />
              {k < items.length - 1 ? ' ' : null}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

const Word: React.FC<{
  word: LyricWord;
  t: number;
  ghostStart: number;
  exit: {start: number; dur: number};
  isFinal: boolean;
  seed: number;
}> = ({word, t, ghostStart, exit, isFinal, seed}) => {
  const effect = effectOf(word);
  const letters = Array.from(word.text);
  const L = letters.length;

  const ghost = progress(t, ghostStart, ghostStart + A.ghostInSec * SP);
  const bloomStart = word.start - A.wordLeadSec;
  const spreadSec = Math.min(A.letterStaggerSec * (L - 1), A.maxLetterSpreadSec) * SP;
  const bloomDur = A.bloomSec * SP;
  const wb = progress(t, bloomStart, bloomStart + spreadSec + bloomDur);
  const ex = progress(t, exit.start, exit.start + exit.dur, easeInOut);

  const finalK = isFinal ? 1.8 : 1;
  const y = (1 - ghost) * A.ghostRisePx + (1 - wb) * A.bloomRisePx - ex * A.exitRisePx * finalK;
  const scale = word.emphasis ? 1 + (type.emphasisScale - 1) * wb : 1;
  const spread = effect === 'spread' ? SPREAD_EM * progress(t, word.start, word.end + 0.6, easeInOut) : 0;
  const tracking = type.letterSpacingEm + spread + ex * (isFinal ? 0.1 : 0.04);

  // per-letter drift for the final dissolve (deterministic)
  const drift = useMemo(() => {
    const r = seeded(seed);
    return letters.map((_, j) => ({dx: (j - (L - 1) / 2) * 2.5 + (r() * 2 - 1) * 5, dy: -22 - r() * 34, d: r() * 0.45}));
  }, [seed, L]); // eslint-disable-line react-hooks/exhaustive-deps

  const sheenP = progress(
    t,
    bloomStart + spreadSec + bloomDur * 0.5 + A.sheenDelaySec,
    bloomStart + spreadSec + bloomDur * 0.5 + A.sheenDelaySec + A.sheenSec * SP,
    easeInOut,
  );
  const showSheen = A.sheen && word.emphasis && sheenP > 0 && sheenP < 1 && ex < 1;

  return (
    <span
      style={{
        display: 'inline-block',
        position: 'relative',
        fontStyle: word.emphasis ? type.emphasisStyle : 'normal',
        letterSpacing: `${tracking}em`,
        transform: `translateY(${y}px) scale(${scale})`,
        transformOrigin: '50% 75%',
        opacity: isFinal ? 1 : 1 - ex,
        filter: !isFinal && ex > 0.01 ? `blur(${ex * A.exitBlurPx}px)` : undefined,
      }}
    >
      {effect === 'halo' ? <Halo t={t} on={wb} /> : null}
      {letters.map((ch, j) => {
        const d = L > 1 ? (j / (L - 1)) * spreadSec : 0;
        const lb = progress(t, bloomStart + d, bloomStart + d + bloomDur);
        const flash = A.bloomFlash * Math.sin(Math.PI * lb) * glow.intensity;
        // sung words keep a soft glow, a touch stronger right after they land
        const settle = lb >= 1 ? Math.max(0, 1 - (t - (bloomStart + d + bloomDur)) / 0.8) : 0;
        const glowA = (0.14 * lb + 0.3 * flash + 0.12 * settle) * glow.intensity;
        let opacity = ghost * (A.ghostOpacity + (1 - A.ghostOpacity) * lb);
        let blur = (1 - lb) * A.ghostBlurPx + (1 - ghost) * 2;
        let transform: string | undefined;
        if (isFinal) {
          const fx = progress(t, exit.start + drift[j].d, exit.start + drift[j].d + exit.dur, easeOut);
          opacity *= 1 - fx;
          blur += fx * A.exitBlurPx;
          transform = `translate(${drift[j].dx * fx}px, ${drift[j].dy * fx}px)`;
        }
        return (
          <span
            key={j}
            style={{
              display: isFinal ? 'inline-block' : 'inline',
              transform,
              whiteSpace: 'pre',
              color: interpolateColors(lb, [0, 1], [colors.silver, colors.pearl]),
              opacity,
              filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
              textShadow: [
                `0 0 ${glow.radius * (0.7 + flash)}px rgba(245,243,239,${glowA.toFixed(3)})`,
                `0 0 ${glow.radius * 2.4}px rgba(200,205,211,${(0.07 * lb * glow.intensity).toFixed(3)})`,
                `0 3px 10px rgba(0,0,0,${(glow.shadowOpacity * (0.4 + 0.6 * lb)).toFixed(3)})`,
              ].join(', '),
            }}
          >
            {ch}
          </span>
        );
      })}
      {showSheen ? <Sheen text={word.text} p={sheenP} /> : null}
      {effect === 'sparkle' ? <Sparkle t={t} start={word.start} fade={isFinal ? 0 : ex} /> : null}
    </span>
  );
};

/** One sweep of moonlight across the letters (clipped to the glyphs). */
const Sheen: React.FC<{text: string; p: number}> = ({text, p}) => (
  <span
    aria-hidden
    style={{
      position: 'absolute',
      inset: 0,
      whiteSpace: 'pre',
      color: 'transparent',
      backgroundImage:
        'linear-gradient(105deg, transparent 0%, transparent 38%, rgba(255,255,255,0.95) 50%, transparent 62%, transparent 100%)',
      backgroundSize: '260% 100%',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: `${(1 - p) * 100}% 0`,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      opacity: Math.sin(Math.PI * p),
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    }}
  >
    {text}
  </span>
);

/** A small four-point star that glints beside the word, then rests and twinkles. */
const Sparkle: React.FC<{t: number; start: number; fade: number}> = ({t, start, fade}) => {
  const p = progress(t, start + 0.05, start + 0.55);
  if (p <= 0) return null;
  const pop = p < 1 ? Math.sin(Math.PI * p) * 0.45 + p : 1; // grows past 1 then settles
  const rest = 0.7 + 0.3 * Math.sin(2 * Math.PI * (t - start) * 0.55);
  const o = Math.min(1, p * 1.4) * (p < 1 ? 1 : rest) * (1 - fade);
  return (
    <svg
      viewBox="-50 -50 100 100"
      style={{
        position: 'absolute',
        right: '-0.34em',
        top: '-0.12em',
        width: '0.46em',
        height: '0.46em',
        overflow: 'visible',
        opacity: o,
        transform: `scale(${pop})`,
        filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.8))',
      }}
    >
      <path
        d="M0,-50 C4,-12 12,-4 50,0 C12,4 4,12 0,50 C-4,12 -12,4 -50,0 C-12,-4 -4,-12 0,-50 Z"
        fill="#F5F3EF"
      />
    </svg>
  );
};

/** A soft moonlit glow that blooms behind the word and gently breathes. */
const Halo: React.FC<{t: number; on: number}> = ({t, on}) => {
  if (on <= 0) return null;
  const breathe = 0.8 + 0.2 * Math.sin(t * 2.2);
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        left: '-0.55em',
        right: '-0.55em',
        top: '-0.2em',
        bottom: '-0.25em',
        zIndex: -1,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at 50% 55%, rgba(245,243,239,0.26), rgba(200,205,211,0.08) 45%, transparent 70%)',
        opacity: on * breathe,
        transform: `scale(${0.85 + 0.15 * on})`,
      }}
    />
  );
};
