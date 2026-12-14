import React, {useMemo} from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {config} from '../config';
import {detectedStars} from '../lib/data';
import {seeded, twinkle} from '../lib/math';
import {AnimatedOcean} from './AnimatedOcean';

const S = config.assets.coverSize;

/**
 * The square cover, placed in the 9:16 frame without any distortion (uniform scale),
 * feathered into the sky at the top and into the dark sea at the bottom (which also
 * hides the cover's printed title, re-set as live typography instead).
 *
 * Every overlay (star twinkles, moon glow, hero star, ocean) is positioned in the
 * cover's own pixel space, so it stays locked to the painting during the push-in.
 * Sarah's portrait itself is never animated or altered.
 */
export const Artwork: React.FC<{pushIn: number; driftY: number}> = ({pushIn, driftY}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const {layout, background: bg} = config;

  const k = layout.artWidth / S; // cover px → canvas px
  const left = (width - layout.artWidth) / 2 + layout.artOffsetX;
  // push in around her face so it stays steady in frame
  const originX = 520;
  const originY = 470;

  const [ft0, ft1] = layout.artFadeTop;
  const [fb0, fb1] = layout.artFadeBottom;
  const pct = (v: number) => `${((v / S) * 100).toFixed(2)}%`;
  const mask = `linear-gradient(to bottom, transparent ${pct(ft0)}, rgba(0,0,0,0.55) ${pct(
    ft0 + (ft1 - ft0) * 0.5,
  )}, #000 ${pct(ft1)}, #000 ${pct(fb0)}, rgba(0,0,0,0.45) ${pct(fb0 + (fb1 - fb0) * 0.5)}, transparent ${pct(fb1)})`;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: layout.artTop + driftY,
        width: S,
        height: S,
        transformOrigin: '0 0',
        transform: `scale(${k}) translate(${originX}px, ${originY}px) scale(${pushIn}) translate(${-originX}px, ${-originY}px)`,
      }}
    >
      <div style={{position: 'absolute', inset: 0, WebkitMaskImage: mask, maskImage: mask}}>
        <Img src={staticFile(config.assets.cover)} style={{width: S, height: S, display: 'block'}} />
        {bg.ocean.enabled ? <AnimatedOcean t={t} /> : null}
        <MoonGlow t={t} />
        <StarTwinkles t={t} />
        <HeroStar t={t} />
      </div>
    </div>
  );
};

/** Breathing halo around the painted moon. */
const MoonGlow: React.FC<{t: number}> = ({t}) => {
  const m = config.background.moon;
  const breath = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / m.breathSec - Math.PI / 2);
  const o = m.glow * (0.55 + 0.45 * breath);
  const R = m.r * 2.6;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: m.cx - R,
          top: m.cy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(245,243,239,0) ${((m.r * 0.92) / R) * 50}%, rgba(245,243,239,0.30) ${
            ((m.r * 1.02) / R) * 50
          }%, rgba(220,226,232,0.10) ${((m.r * 1.5) / R) * 50}%, rgba(200,205,211,0) 50%)`,
          opacity: o,
          mixBlendMode: 'screen',
        }}
      />
      {/* faint brightening of the moon's face itself */}
      <div
        style={{
          position: 'absolute',
          left: m.cx - m.r,
          top: m.cy - m.r,
          width: m.r * 2,
          height: m.r * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 45% 40%, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 70%, transparent 100%)',
          opacity: 0.35 + 0.65 * breath,
          mixBlendMode: 'screen',
        }}
      />
    </>
  );
};

/** Gentle twinkles locked onto the stars painted in the artwork. */
const StarTwinkles: React.FC<{t: number}> = ({t}) => {
  const amt = config.background.twinkleAmount;
  const params = useMemo(() => {
    const rnd = seeded(42);
    return detectedStars.map((s) => ({...s, freq: 0.07 + rnd() * 0.2, phase: rnd()}));
  }, []);
  return (
    <>
      {params.map((s, i) => {
        const tw = twinkle(t, s.freq, s.phase, 8);
        const size = 10 + s.s * 2.4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x - size / 2,
              top: s.y - size / 2,
              width: size,
              height: size,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(245,243,239,0.35) 22%, rgba(245,243,239,0) 60%)',
              opacity: Math.min(1, tw * amt * (0.6 + s.b * 0.6)),
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </>
  );
};

/** The large four-point star beside her: a slow, soft shimmer of its rays. */
const HeroStar: React.FC<{t: number}> = ({t}) => {
  const h = config.background.heroStar;
  const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / 5.2) + 0.6);
  const pulse2 = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / 3.1) + 2.0);
  const len = h.size * (0.92 + 0.14 * pulse);
  const o = 0.35 + 0.4 * pulse * (0.7 + 0.3 * pulse2);
  const ray = (w: number, hgt: number): React.CSSProperties => ({
    position: 'absolute',
    left: h.x - w / 2,
    top: h.y - hgt / 2,
    width: w,
    height: hgt,
    background:
      w > hgt
        ? 'linear-gradient(to right, transparent, rgba(255,255,255,0.85) 50%, transparent)'
        : 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.85) 50%, transparent)',
    filter: 'blur(0.6px)',
    mixBlendMode: 'screen',
    opacity: o,
  });
  return (
    <>
      <div style={ray(len * 1.25, 2.2)} />
      <div style={ray(2.2, len * 1.6)} />
      <div
        style={{
          position: 'absolute',
          left: h.x - 26,
          top: h.y - 26,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(245,243,239,0.25) 30%, transparent 70%)',
          opacity: 0.4 + 0.5 * pulse,
          mixBlendMode: 'screen',
        }}
      />
    </>
  );
};
