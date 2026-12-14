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
    family: '"Cormorant Garamond", "Cormorant", Garamond, "Times New Roman", serif',
    weight: 500, // Medium
    emphasisStyle: 'italic' as const,
    /** Lyric size used for short lines … */
    maxFontSize: 80,
    /** … shrinking toward this for the longest line. */
    minFontSize: 66,
    /** Characters per line above which the font starts shrinking. */
    shrinkAfterChars: 22,
    letterSpacingEm: 0.03,
    lineHeight: 1.16,
    /** Maximum width of a lyric line (keeps clear of the right-hand UI buttons). */
    maxLineWidth: 820,
    /** Extra scale for emphasised words (1 = none). */
    emphasisScale: 1.045,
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
    /** Global speed multiplier for fades/rises (1 = default, 0.8 = faster, 1.3 = slower). */
    speed: 1,
    fadeInSec: 0.34,
    fadeOutSec: 0.42,
    risePx: 14,
    /** How early (s) a word starts revealing before it is sung. */
    wordLeadSec: 0.1,
    /** How long a word takes to light up from muted silver to pearl. */
    wordIlluminateSec: 0.22,
    /** Words reveal (fade in) this long before the line's first word, in a soft stagger. */
    wordRevealSec: 0.3,
    /** Do not let a phrase stay on screen longer than this past its last word. */
    maxHoldSec: 2.4,
    /** Gentle blur applied while fading (px). 0 disables. */
    blurPx: 6,
  },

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
    /** The last phrase dissolves slowly into the sky (seconds). */
    finalDissolveSec: 1.3,
    /** Credits return at the top for the closing moment. */
    creditsInSec: 53.2,
    creditsFadeSec: 1.2,
    /** Gentle dim of the whole frame over the final seconds (0 = none). */
    endDim: 0.35,
    endDimSec: 1.2,
  },
};

export type Config = typeof config;
