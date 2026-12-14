/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CENTRAL CONFIGURATION — everything you would normally want to tweak lives here.
 *  Times are in SECONDS, sizes in PIXELS (on the 1080 × 1920 canvas) unless noted.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const config = {
  // ── Output ────────────────────────────────────────────────────────────────
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
    /** Length in seconds. Should match the audio file (ffprobe it). */
    durationSec: 56.06,
  },

  // ── Source files (relative to /public) ───────────────────────────────────
  assets: {
    audio: 'audio.mp3',
    cover: 'cover.png',
    /** Size of the square cover in pixels (used to map star/ocean coordinates). */
    coverSize: 1254,
    oceanMask: 'generated/ocean-mask.png',
    stars: 'generated/stars.json',
    lyrics: 'lyrics.json',
  },

  // ── Song credits ─────────────────────────────────────────────────────────
  song: {
    title: 'Moon & Star',
    artist: 'Sarah Arscott',
  },

  // ── Colours ──────────────────────────────────────────────────────────────
  colors: {
    pearl: '#F5F3EF', // active / sung lyric
    silver: '#C8CDD3', // accents, credits
    /** Colour of words that are not yet sung (muted silver). */
    muted: 'rgba(200, 205, 211, 0.5)',
    sky: '#040506', // night sky fill behind the artwork
  },

  // ── Typography ───────────────────────────────────────────────────────────
  type: {
    /** Lyric typeface. Playfair Display: high-contrast, elegant, with real bold weights. */
    family: '"Playfair Display", "Bodoni Moda", Didot, "Times New Roman", serif',
    weight: 600, // SemiBold
    emphasisStyle: 'italic' as const,
    /** Lyric size used for short lines … */
    maxFontSize: 86,
    /** … shrinking toward this for long lines (the line-width fit can go a little lower). */
    minFontSize: 60,
    /** Characters per line above which the font starts shrinking. */
    shrinkAfterChars: 14,
    letterSpacingEm: 0.01,
    lineHeight: 1.22,
    /** Maximum width of a lyric line (keeps clear of the right-hand UI buttons). */
    maxLineWidth: 840,
    /** Extra scale for emphasised words (1 = none). */
    emphasisScale: 1.04,
    /** Typeface for the small tracked capitals (artist name). */
    capsFamily: '"Cormorant Garamond", Garamond, serif',
  },

  // ── Glow & shadow (keep restrained) ──────────────────────────────────────
  glow: {
    /** 0 = no glow, 1 = default, 2 = strong. */
    intensity: 1,
    radius: 18,
    shadowOpacity: 0.55,
  },

  // ── Layout ───────────────────────────────────────────────────────────────
  layout: {
    /** Vertical centre of the lyric block. 1920 tall canvas → ~0.67 = lower-middle. */
    lyricCenterY: 1335,
    /** Vertical centre of the title/credit block (top of frame, over the extended sky,
     *  below the platforms' top UI). */
    titleCenterY: 300,
    /** Where the top of the artwork sits. */
    artTop: 440,
    /** Rendered width of the square artwork (wider than 1080 so it bleeds off the sides). */
    artWidth: 1200,
    /** Horizontal shift of the art (negative = left). Keeps her face centred. */
    artOffsetX: 0,
    /** Cover-pixel rows where the artwork fades out at the top and bottom. */
    artFadeTop: [0, 150] as [number, number],
    artFadeBottom: [690, 882] as [number, number],
    /** Readability gradient behind the lyrics. */
    lyricGradient: { from: 1060, to: 1700, opacity: 0.62 },
    /** Blurred reflection of the scene in the water below the artwork. */
    reflection: { opacity: 0.42, blurPx: 20, lengthPx: 620 },
  },

  // ── Lyric animation ──────────────────────────────────────────────────────
  animation: {
    /** Global speed multiplier for all text motion (0.8 = snappier, 1.3 = dreamier). */
    speed: 1,
    // 1) GHOST — the phrase surfaces faintly so it can be read ahead of the vocal
    ghostOpacity: 0.38,
    ghostBlurPx: 1.8,
    ghostRisePx: 12,
    ghostInSec: 0.5,
    /** Stagger between words as the ghost phrase surfaces. */
    ghostStaggerSec: 0.035,
    // 2) BLOOM — each word comes into focus letter by letter as it is sung
    wordLeadSec: 0.08,
    bloomSec: 0.42,
    /** Delay between letters within a word (capped so long words still land on time). */
    letterStaggerSec: 0.022,
    maxLetterSpreadSec: 0.24,
    bloomRisePx: 9,
    /** Brief over-bright "catch of light" as a word lands (0 disables). */
    bloomFlash: 0.55,
    // 3) SHEEN — a band of moonlight sweeps across emphasis words once they are sung
    sheen: true,
    sheenDelaySec: 0.15,
    sheenSec: 0.9,
    // 4) EXIT — words drift up and dissolve in a left-to-right wave
    exitWordSec: 0.48,
    exitStaggerSec: 0.022,
    exitRisePx: 18,
    exitBlurPx: 9,
    /** Final phrase: letters drift away like stardust over this long. */
    finalDissolveSec: 1.7,
    /** Do not let a phrase stay on screen longer than this past its last word. */
    maxHoldSec: 2.4,
  },

  /**
   * Word-specific touches, applied to *emphasised* words whose text starts with the key.
   *   sparkle — a small four-point star glints beside the word
   *   halo    — a soft moonlit glow blooms behind the word
   *   spread  — the letters drift apart while the word is held
   */
  wordEffects: {
    star: 'sparkle',
    moon: 'halo',
    apart: 'spread',
  } as Record<string, 'sparkle' | 'halo' | 'spread'>,

  // ── Background motion (all understated) ──────────────────────────────────
  background: {
    /** Slow push-in on the artwork: scale at start → end. */
    pushInFrom: 1.0,
    pushInTo: 1.065,
    /** Parallax: extra sky moves slower than the artwork (fraction of art push-in). */
    skyParallax: 0.45,
    /** Slow vertical drift of the art over the full video (px). */
    driftPx: -18,
    twinkleAmount: 0.55,
    /** Number of extra procedural stars in the extended sky. */
    extraStars: 140,
    moon: { cx: 1062, cy: 176, r: 103, glow: 0.55, breathSec: 7.5 },
    /** The large four-point star beside her (cover pixels). */
    heroStar: { x: 1041, y: 449, size: 120 },
    ocean: { enabled: true, rippleStrength: 5, speed: 1, glints: 26 },
    vignette: 0.55,
    grain: 0.05,
  },

  // ── Intro / outro ────────────────────────────────────────────────────────
  intro: {
    /** The title sits at the top of the frame from the first frame, clear of the lyrics,
     *  so it never delays them. It drifts away during the first lyric. */
    fadeInSec: 0.9,
    holdUntilSec: 4.0,
    fadeOutSec: 1.0,
  },
  outro: {
    /** Credits return at the top for the closing moment. */
    creditsInSec: 53.2,
    creditsFadeSec: 1.2,
    /** Gentle dim of the whole frame over the final seconds (0 = none). */
    endDim: 0.35,
    endDimSec: 1.2,
  },
};

export type Config = typeof config;
