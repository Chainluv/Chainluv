# Moon & Star (Sarah Arscott): vertical lyric video

A reusable Remotion + TypeScript project that renders a 1080 × 1920, 30 fps lyric video
from a song clip, square cover art and a lyric sheet.

```
deliverables/
  moon-and-star-lyric-video.mp4   full video (H.264 / AAC 320k, ~56 s)
  moon-and-star-preview.mp4       first 13 s, for checking the look and the sync
  lyrics.json                     editable lyric timing (same file as public/lyrics.json)
```

## How it is built

| Layer (back → front) | Component | Notes |
|---|---|---|
| Night sky | `CelestialSky.tsx` | Extends the square art to 9:16. Seeded procedural stars twinkle; slower parallax than the art. |
| Sea reflection + moonlight path | `Atmosphere.tsx` (`SceneReflection`, `SeaExtension`) | A blurred mirror of the scene plus slow glints below the artwork. |
| Artwork | `Artwork.tsx` | The cover at a uniform scale (never stretched), with a slow push-in centred on her face. It is feathered into the sky at the top and into the sea at the bottom, which also hides the printed cover title. |
| Twinkles, moon, hero star | `Artwork.tsx` | Placed in the cover's own pixel space, on the 82 stars detected in the painting. |
| Water | `AnimatedOcean.tsx` | The painted sea is isolated by `ocean-mask.png` and redrawn in thin strips that sway, more strongly nearer the viewer, with shimmering glints on the moon's reflection. |
| Readability gradients | `Atmosphere.tsx` | A soft black gradient behind the lyrics, plus a light shade at the top for the title. |
| Title / credits | `Credits.tsx` | Playfair italic title whose letters surface one by one, over tracked Cormorant capitals. Shown at the top from the first frame, clear of the lyrics, and again at the end. |
| Lyrics | `LyricPhrase.tsx` | Set in Playfair Display SemiBold, with italic for emphasis. See *Lyric animation* below. |
| Finish | `Atmosphere.tsx` (`FilmFinish`) | Vignette and fine grain. |

### Lyric animation

Each word goes through four stages (timings are in `config.animation`):

1. **Ghost:** the phrase surfaces faintly, word by word, so it can be read ahead of the vocal.
2. **Bloom:** when a word is sung, its letters come into focus one after another. They rise into place, shift from silver to pearl, and catch the light briefly.
3. **Sheen:** a single sweep of moonlight crosses each *emphasis* word. Some words also get a touch tied to their meaning (`config.wordEffects`): a small star glints beside *star*, a soft halo blooms behind *moon*, and the letters of *apart* drift apart while the note is held.
4. **Exit:** words drift upward and blur away in a left-to-right wave. The final line instead dissolves letter by letter, like stardust, into the sky.

Every value is a pure function of the frame number, and all randomness is seeded, so each render comes out the same.

**Everything you would want to adjust is in [`src/config.ts`](src/config.ts):** fonts, text size, line width, ghost/bloom/exit timings, word effects, lyric and title position, colours, glow intensity, animation speed, fade and rise amounts, push-in amount, twinkle strength, moon breathing, ocean ripple, vignette, grain, and intro and outro timing.

## Commands

```bash
npm install
npm run studio        # live preview / scrubbing in the browser (Remotion Studio)
npm run preview       # renders out/preview.mp4 (first 13 s)
npm run render        # renders out/moon-and-star-lyric-video.mp4 (full length)
npm run still -- --frame=600   # single PNG for checks
```

Render settings (H.264, CRF 16, x264 `slow`, yuv420p, bt709, AAC 320 kbps) are in
`remotion.config.ts`. The config uses a local Chrome Headless Shell if it finds one. Otherwise
Remotion downloads its own the first time you render (point `REMOTION_BROWSER` at a binary to override).

## Lyric timing (`public/lyrics.json`)

```jsonc
{
  "id": 4,
  "lines": ["Cuz if you the moon?", "Can I be your star?"],
  "start": 12.9,          // fade-in begins (seconds)
  "end": 16.11,           // fade-out finished
  "words": [
    { "text": "Cuz", "start": 13.28, "end": 13.45, "line": 0, "emphasis": false, "source": "repaired" },
    { "text": "moon?", "start": 13.8, "end": 14.42, "line": 0, "emphasis": true,  "source": "aligned" }
  ]
}
```

* Word times were set automatically. The vocal was isolated (UVR MDX-Net), then every word was
  forced-aligned with PocketSphinx and checked against the vocal's onset curve.
  * `source: "aligned"` means the time comes straight from the aligner.
  * `"repaired"` marks a line's first word that the aligner had stuck onto the previous held
    note. It was moved to the vocal onset just before the next word.
  * `"manual"` marks the four words in the last two phrases ("like" in "do this thing like",
    plus "I mean, like"), which were set from the onset curve. They are listed in
    `scripts/timing_overrides.json`.
* Word **starts** are tight. Word **ends** on held vowels are approximate (about ±0.15 s), which
  only affects how long a word's extra glow lasts.
* Phrase 16's last "like" is the least certain word. The aligner wanted 53.77 s, but the vocal
  onset is at 52.72 s. Check it by ear first.
* To adjust: edit times in `public/lyrics.json` (Studio reloads straight away). If you changed
  word times and want the phrase windows recalculated, run
  `python3 scripts/align_lyrics.py --rebuild-windows`.

The lyric words are exactly the ones supplied. Only capitalisation was normalised: each phrase
starts with a capital, so "cuz"/"if" became "Cuz"/"If" and the mid-line "You" became "you".
Line breaks and *italic* emphasis are set in `scripts/lyrics.txt`.

## Making a video for another song

1. **Assets:** put the new files at `public/audio.mp3` and `public/cover.png` (square), keep
   untouched originals in `assets/source/`, then set `video.durationSec`, `song.title`,
   `song.artist` and `assets.coverSize` in `src/config.ts`. Get the duration with
   `ffprobe -v error -show_entries format=duration -of csv=p=0 public/audio.mp3`.
2. **Artwork geometry:** edit the coordinates at the top of `scripts/prepare_assets.py`
   (ocean polygon, open-sky zones, moon). Then edit `background.moon` and `background.heroStar`
   in the config, and run `npm run prepare-assets`. Check `out/debug-assets.png`: red circles
   are the twinkling stars and blue is the animated water. If there is no water, set
   `background.ocean.enabled = false`.
   Then adjust `layout.artTop`, `artWidth`, `artFadeTop` and `artFadeBottom` so the face sits
   above the lyric zone and any printed title on the cover is faded out.
3. **Lyrics:** write `scripts/lyrics.txt` with one on-screen phrase per line, ` / ` for a line
   break and `*word*` for emphasis. Then run:
   ```bash
   pip install "audio-separator[cpu]" pocketsphinx   # one-off
   npm run align                                      # separates vocals + aligns → public/lyrics.json
   ```
   Look over the `source` fields, put any fixes in `scripts/timing_overrides.json`, and re-run.
4. Run `npm run studio` to review, `npm run preview`, then `npm run render`.

### Safe zones

Lyrics sit around y = 1335 with lines at most 820 px wide (x ≈ 130–950). That keeps them above
the bottom ~420 px caption/UI band and clear of the right-hand action buttons on TikTok,
Reels and Shorts. The title sits at y ≈ 230–370, below the top tab bar.
