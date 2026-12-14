import React from 'react';
import {config} from '../config';
import {easeInOut, progress} from '../lib/math';

/**
 * Song title + artist, set to echo the cover: an elegant italic title over widely
 * tracked small capitals. Used for the opening card and the closing credit.
 * `appear`/`leave` are 0..1 progress values supplied by the caller.
 */
export const Credits: React.FC<{appear: number; leave: number; scale?: number}> = ({appear, leave, scale = 1}) => {
  const {type, colors, layout, song} = config;
  const artistIn = progress(appear, 0.3, 1, easeInOut);
  const o = appear * (1 - leave);
  if (o <= 0.001) return null;
  const blur = (1 - appear) * 5 + leave * 6;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: layout.titleCenterY,
        transform: `translateY(-50%) translateY(${(1 - appear) * 12 - leave * 10}px) scale(${scale})`,
        textAlign: 'center',
        fontFamily: type.family,
        opacity: o,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      <div
        style={{
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 92,
          lineHeight: 1,
          letterSpacing: `${0.01 + (1 - appear) * 0.05}em`,
          color: colors.pearl,
          textShadow: `0 0 22px rgba(245,243,239,0.28), 0 0 48px rgba(200,205,211,0.12), 0 2px 8px rgba(0,0,0,0.6)`,
        }}
      >
        {song.title}
      </div>
      <div
        style={{
          margin: '22px auto 18px',
          width: 70 * artistIn,
          height: 1,
          background: `linear-gradient(to right, transparent, ${colors.silver}, transparent)`,
          opacity: 0.7,
        }}
      />
      <div
        style={{
          fontWeight: 500,
          fontSize: 27,
          letterSpacing: '0.46em',
          // keep visual centring despite trailing tracking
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
