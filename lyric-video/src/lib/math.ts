import {Easing} from 'remotion';

/** Deterministic PRNG (mulberry32) — same seed, same sequence, every render. */
export const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Soft cinematic ease-out (similar to cubic-bezier(.22,.61,.36,1)). */
export const easeOut = Easing.bezier(0.22, 0.61, 0.36, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.25, 1);

/** 0→1 progress of t across [a, b], eased. */
export const progress = (t: number, a: number, b: number, ease = easeOut) =>
  b <= a ? (t >= b ? 1 : 0) : ease(clamp01((t - a) / (b - a)));

/** A twinkle curve: mostly resting, with occasional soft peaks. Range 0..1. */
export const twinkle = (t: number, freq: number, phase: number, sharpness = 6) => {
  const s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t * freq + phase));
  return Math.pow(s, sharpness);
};
