import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {config} from '../config';
import {seeded, twinkle} from '../lib/math';

/**
 * The night sky that extends the square artwork to 9:16.
 * A deep monochrome gradient + procedurally placed stars (seeded → deterministic)
 * that twinkle softly. Moves with a slower parallax than the artwork.
 */
export const CelestialSky: React.FC<{pushIn: number}> = ({pushIn}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const bg = config.background;

  const stars = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({length: bg.extraStars}, () => {
      // concentrate stars in the open sky above the artwork; a few lower down
      const y = rnd() < 0.82 ? rnd() * 620 : 620 + rnd() * (height - 620);
      const big = rnd() < 0.08;
      return {
        x: rnd() * width,
        y,
        r: big ? 1.6 + rnd() * 1.2 : 0.6 + rnd() * 0.9,
        base: 0.25 + rnd() * 0.5,
        freq: 0.08 + rnd() * 0.22,
        phase: rnd(),
      };
    });
  }, [bg.extraStars, width, height]);

  const scale = 1 + (pushIn - 1) * bg.skyParallax;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 60% at 85% 18%, #15171b 0%, #0a0b0d 38%, ${config.colors.sky} 75%)`,
        transform: `scale(${scale})`,
        transformOrigin: '50% 35%',
      }}
    >
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="sky-star">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="35%" stopColor="#f5f3ef" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f5f3ef" stopOpacity="0" />
          </radialGradient>
        </defs>
        {stars.map((s, i) => {
          const tw = twinkle(t, s.freq, s.phase, 4);
          const o = s.base * (0.55 + 0.45 * tw * (bg.twinkleAmount / 0.55));
          return (
            <g key={i} opacity={Math.min(1, o)}>
              <circle cx={s.x} cy={s.y} r={s.r * 3.2} fill="url(#sky-star)" />
              <circle cx={s.x} cy={s.y} r={s.r * 0.55} fill="#fff" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
