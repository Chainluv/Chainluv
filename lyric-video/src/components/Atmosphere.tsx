import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {config} from '../config';
import {seeded, twinkle} from '../lib/math';

/**
 * Continues the moonlit sea below the artwork: a dark body of water with a faint,
 * widening path of moonlight that shimmers slowly. Kept dim so lyrics stay legible.
 */
export const SeaExtension: React.FC<{pushIn: number}> = ({pushIn}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const {layout, background: bg} = config;
  const k = layout.artWidth / config.assets.coverSize;
  // x of the moon's reflection in canvas space
  const colX = (width - layout.artWidth) / 2 + layout.artOffsetX + 1058 * k;
  const top = layout.artTop + layout.artFadeBottom[0] * k;

  const streaks = useMemo(() => {
    const rnd = seeded(2024);
    return Array.from({length: 70}, () => {
      const depth = Math.pow(rnd(), 0.8);
      const y = top + 30 + depth * (height - top - 60);
      const spread = 40 + depth * 150;
      return {
        x: colX + (rnd() * 2 - 1) * spread,
        y,
        w: 10 + rnd() * 30 * (0.5 + depth),
        freq: 0.18 + rnd() * 0.3,
        phase: rnd(),
        base: 0.05 + rnd() * 0.08,
        depth,
      };
    });
  }, [colX, top, height]);

  return (
    <AbsoluteFill style={{transform: `scale(${1 + (pushIn - 1) * 0.6})`, transformOrigin: '50% 30%'}}>
      {/* the soft path of moonlight */}
      <div
        style={{
          position: 'absolute',
          left: colX - 220,
          top,
          width: 440,
          height: height - top,
          background: `radial-gradient(40% 60% at 50% 0%, rgba(200,205,211,0.10), rgba(200,205,211,0.035) 55%, transparent 100%)`,
          opacity: 0.8 + 0.2 * Math.sin(t * 0.6),
        }}
      />
      {streaks.map((s, i) => {
        const a = s.base + twinkle(t * bg.ocean.speed, s.freq, s.phase, 6) * 0.22;
        const sway = 4 * Math.sin(t * 0.5 + s.y * 0.02);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x - s.w / 2 + sway,
              top: s.y,
              width: s.w,
              height: 2 + s.depth * 1.5,
              borderRadius: 3,
              background: 'radial-gradient(ellipse, rgba(230,232,235,0.9), rgba(230,232,235,0) 70%)',
              opacity: a * (1 - 0.35 * s.depth),
              filter: 'blur(0.5px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Soft dark gradient behind the lyric zone (and the platforms' caption area). */
export const ReadabilityGradient: React.FC = () => {
  const g = config.layout.lyricGradient;
  const {height} = useVideoConfig();
  const p = (y: number) => `${((y / height) * 100).toFixed(2)}%`;
  const mid = (g.from + g.to) / 2;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(to bottom,
          rgba(0,0,0,0) ${p(g.from)},
          rgba(0,0,0,${g.opacity * 0.85}) ${p(g.from + (mid - g.from) * 0.6)},
          rgba(0,0,0,${g.opacity}) ${p(mid)},
          rgba(0,0,0,${g.opacity * 0.9}) ${p(g.to)},
          rgba(0,0,0,${g.opacity * 0.8}) 100%)`,
      }}
    />
  );
};

/** Top shade so the title reads cleanly over the sky. */
export const TopShade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 14%, rgba(0,0,0,0) 26%)',
    }}
  />
);

/** Cinematic finish: vignette + fine animated film grain. Deterministic per frame. */
export const FilmFinish: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {vignette, grain} = config.background;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(130% 85% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      {grain > 0 ? (
        <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'overlay'}}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 97} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * The scene mirrored in the sea beneath the artwork: a heavily blurred, dim, slowly
 * swaying reflection that gives the lower frame tone and depth instead of flat black.
 */
export const SceneReflection: React.FC<{pushIn: number}> = ({pushIn}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const {layout} = config;
  const r = layout.reflection;
  const S = config.assets.coverSize;
  const k = layout.artWidth / S;
  const axis = layout.artTop + layout.artFadeBottom[0] * k;
  const left = (width - layout.artWidth) / 2 + layout.artOffsetX;
  const sway = 6 * Math.sin(t * 0.45);
  const stretch = 1.0 + 0.012 * Math.sin(t * 0.31);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: axis,
        height: r.lengthPx,
        overflow: 'hidden',
        opacity: r.opacity,
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 20%, rgba(0,0,0,0.6) 50%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, transparent 0%, #000 20%, rgba(0,0,0,0.6) 50%, transparent 100%)',
        transform: `scale(${1 + (pushIn - 1) * 0.6})`,
        transformOrigin: '50% 0%',
      }}
    >
      <Img
        src={staticFile(config.assets.cover)}
        style={{
          position: 'absolute',
          left: left + sway,
          // mirror the rows just above the fade line
          top: -(layout.artFadeBottom[0] * k) * 1,
          width: layout.artWidth,
          height: layout.artWidth,
          transform: `scaleY(${-stretch})`,
          transformOrigin: `50% ${layout.artFadeBottom[0] * k}px`,
          filter: `blur(${r.blurPx}px) brightness(0.75)`,
        }}
      />
    </div>
  );
};
