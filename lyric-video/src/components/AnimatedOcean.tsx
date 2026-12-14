import React, {useMemo} from 'react';
import {staticFile} from 'remotion';
import {config} from '../config';
import {seeded, twinkle} from '../lib/math';

const S = config.assets.coverSize;
// Region of the cover that contains visible water (cover px). The feathered mask
// (public/generated/ocean-mask.png) limits the effect to the sea itself.
const X0 = 840;
const Y0 = 686;
const Y1 = 910;
const STRIP = 4;
// The moon's reflection column on the water
const COL_X = 1055;
const COL_HALF = 70;

/**
 * Slow, realistic water: the painted sea is re-drawn in thin horizontal strips that
 * sway with layered sine waves (larger motion nearer the viewer, as with perspective),
 * plus soft moonlight glints that shimmer on the reflection path.
 */
export const AnimatedOcean: React.FC<{t: number}> = ({t}) => {
  const o = config.background.ocean;
  const tt = t * o.speed;
  const cover = staticFile(config.assets.cover);
  const mask = `url(${staticFile(config.assets.oceanMask)})`;

  const strips = useMemo(() => {
    const out: number[] = [];
    for (let y = Y0; y < Y1; y += STRIP) out.push(y);
    return out;
  }, []);

  const glints = useMemo(() => {
    const rnd = seeded(99);
    return Array.from({length: o.glints}, () => {
      const depth = rnd();
      const y = 698 + depth * 190;
      const spread = COL_HALF * (0.45 + depth * 0.9);
      return {
        x: COL_X + (rnd() * 2 - 1) * spread,
        y,
        w: 8 + rnd() * 18 * (0.6 + depth),
        freq: 0.35 + rnd() * 0.5,
        phase: rnd(),
      };
    });
  }, [o.glints]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskSize: `${S}px ${S}px`,
        maskSize: `${S}px ${S}px`,
      }}
    >
      {strips.map((y) => {
        const depth = (y - Y0) / (Y1 - Y0); // 0 at horizon → 1 nearest
        const amp = o.rippleStrength * (0.25 + depth * 0.95);
        const dx =
          amp * Math.sin(2 * Math.PI * (tt * 0.23) + y * 0.115) +
          amp * 0.55 * Math.sin(2 * Math.PI * (tt * 0.137) - y * 0.047 + 1.7);
        const dy = 0.6 * Math.sin(2 * Math.PI * (tt * 0.18) + y * 0.09);
        return (
          <div
            key={y}
            style={{
              position: 'absolute',
              left: X0,
              top: y,
              width: S - X0,
              height: STRIP + 0.75,
              backgroundImage: `url(${cover})`,
              backgroundSize: `${S}px ${S}px`,
              backgroundPosition: `${-X0 - dx}px ${-y - dy}px`,
            }}
          />
        );
      })}
      {glints.map((g, i) => {
        const a = twinkle(tt, g.freq, g.phase, 10);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: g.x - g.w / 2,
              top: g.y - 1.5,
              width: g.w,
              height: 3,
              borderRadius: 3,
              background: 'radial-gradient(ellipse, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)',
              opacity: a * 0.85,
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </div>
  );
};
