import React from 'react';
import {config} from '../config';
import {easeInOut, easeOut, progress} from '../lib/math';

/**
 * Song title + artist, echoing the cover: an italic display title whose letters
 * surface one after another, over widely tracked small capitals.
 * Used for the opening card and the closing credit. `appear`/`leave` are 0..1.
 */
export const Credits: React.FC<{appear: number; leave: number}> = ({appear, leave}) => {
  const {type, colors, layout, song} = config;
  const o = 1 - leave;
  if (appear <= 0.001 || o <= 0.001) return null;
  const letters = Array.from(song.title);
  const artistIn = progress(appear, 0.45, 1, easeInOut);
  const lineIn = progress(appear, 0.35, 0.9, easeInOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: layout.titleCenterY,
        transform: `translateY(-50%) translateY(${-leave * 14}px)`,
        textAlign: 'center',
        opacity: o,
        filter: leave > 0.01 ? `blur(${leave * 7}px)` : undefined,
      }}
    >
      <div
        style={{
          fontFamily: type.family,
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 84,
          lineHeight: 1.05,
          whiteSpace: 'pre',
        }}
      >
        {letters.map((ch, j) => {
          const d = (j / letters.length) * 0.5;
          const p = progress(appear, d, d + 0.5, easeOut);
          return (
            <span
              key={j}
              style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${(1 - p) * 14}px)`,
                filter: p < 0.99 ? `blur(${(1 - p) * 6}px)` : undefined,
                color: colors.pearl,
                textShadow: `0 0 ${18 + 20 * Math.sin(Math.PI * p)}px rgba(245,243,239,${(0.22 + 0.35 * Math.sin(Math.PI * p)).toFixed(3)}), 0 2px 10px rgba(0,0,0,0.6)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          margin: '20px auto 16px',
          width: 90 * lineIn,
          height: 1,
          background: `linear-gradient(to right, transparent, ${colors.silver}, transparent)`,
          opacity: 0.75,
        }}
      />
      <div
        style={{
          fontFamily: type.capsFamily,
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: `${0.46 + (1 - artistIn) * 0.2}em`,
          paddingLeft: '0.46em',
          textTransform: 'uppercase',
          color: colors.silver,
          opacity: artistIn,
          textShadow: '0 0 12px rgba(200,205,211,0.25), 0 1px 4px rgba(0,0,0,0.7)',
        }}
      >
        {song.artist}
      </div>
    </div>
  );
};
