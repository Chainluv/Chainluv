import React, {useMemo} from 'react';
import {interpolateColors} from 'remotion';
import {config} from '../config';
import type {LyricPhraseData, LyricWord} from '../lib/data';
import {measure} from '../lib/fonts';
import {clamp01, easeInOut, progress} from '../lib/math';

const {type, colors, glow, animation: A} = config;

const fontFor = (w: {emphasis?: boolean}, size: number) =>
  `${w.emphasis ? 'italic ' : ''}${type.weight} ${size}px ${type.family}`;

/** Largest size (≤ the length-based size) at which every line fits maxLineWidth. */
const useFontSize = (phrase: LyricPhraseData) =>
  useMemo(() => {
    const longest = Math.max(...phrase.lines.map((l) => l.length));
    const over = Math.max(0, longest - type.shrinkAfterChars);
    let size = Math.max(type.minFontSize, type.maxFontSize - over * 1.1);
    const probe = 100;
    const widest = Math.max(
      ...phrase.lines.map((_, li) => {
        const ws = phrase.words.filter((w) => w.line === li);
        const space = measure(' ', fontFor({}, probe), 0);
        return (
          ws.reduce((acc, w) => acc + measure(w.text, fontFor(w, probe), type.letterSpacingEm * probe), 0) +
          space * (ws.length - 1)
        );
      }),
    );
    const fit = (type.maxLineWidth / widest) * probe;
    size = Math.min(size, fit);
    return Math.floor(size);
  }, [phrase]);

/**
 * One on-screen lyric phrase (≤ 2 lines). The phrase floats up into view, its words
 * glow from muted silver to pearl as they are sung, and it drifts away before the
 * next phrase arrives. `isFinal` gives the last phrase a slower dissolve into the sky.
 */
export const LyricPhrase: React.FC<{phrase: LyricPhraseData; t: number; isFinal?: boolean}> = ({
  phrase,
  t,
  isFinal,
}) => {
  const size = useFontSize(phrase);
  const sp = A.speed;
  const fadeOut = isFinal ? config.outro.finalDissolveSec : A.fadeOutSec * sp;
  // the final phrase lingers through its last note, then dissolves into the sky
  const end = isFinal ? phrase.words[phrase.words.length - 1].end + fadeOut : phrase.end;

  const pin = progress(t, phrase.start, phrase.start + A.fadeInSec * sp);
  const pout = progress(t, end - fadeOut, end, easeInOut);
  const opacity = pin * (1 - pout);
  if (opacity <= 0.001) return null;

  const rise = (1 - pin) * A.risePx - pout * A.risePx * (isFinal ? 1.6 : 0.7);
  const blur = (1 - pin) * A.blurPx + pout * A.blurPx * (isFinal ? 1.8 : 1);
  const extraTracking = isFinal ? pout * 0.08 : 0;

  const lines = phrase.lines.map((_, li) => phrase.words.filter((w) => w.line === li));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: config.layout.lyricCenterY,
        transform: `translateY(-50%) translateY(${rise}px)`,
        opacity,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        textAlign: 'center',
        fontFamily: type.family,
        fontWeight: type.weight,
        fontSize: size,
        lineHeight: type.lineHeight,
        letterSpacing: `${type.letterSpacingEm + extraTracking}em`,
        fontKerning: 'normal',
        fontFeatureSettings: '"liga" 1, "kern" 1',
      }}
    >
      {lines.map((ws, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ws.map((w, wi) => (
            <React.Fragment key={wi}>
              <Word word={w} t={t} />
              {wi < ws.length - 1 ? ' ' : null}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

/** A single word: muted silver until sung, then it softly illuminates to pearl white. */
const Word: React.FC<{word: LyricWord; t: number}> = ({word, t}) => {
  const litStart = word.start - A.wordLeadSec;
  const lit = progress(t, litStart, litStart + A.wordIlluminateSec * A.speed);
  // extra brightness while the word is actually being sung, relaxing afterwards
  const active =
    t < word.start - A.wordLeadSec
      ? 0
      : t <= word.end
        ? lit
        : 1 - clamp01((t - word.end) / 0.6);

  const color = interpolateColors(lit, [0, 1], [colors.muted, colors.pearl]);
  const g = glow.intensity;
  const glowAlpha = (0.16 * lit + 0.22 * active) * g;
  const shadow = [
    `0 0 ${glow.radius * (0.6 + 0.4 * active)}px rgba(245,243,239,${glowAlpha.toFixed(3)})`,
    `0 0 ${glow.radius * 2.2}px rgba(200,205,211,${(0.08 * lit * g).toFixed(3)})`,
    `0 2px 6px rgba(0,0,0,${glow.shadowOpacity})`,
  ].join(', ');

  const scale = word.emphasis ? 1 + (type.emphasisScale - 1) * lit : 1;
  const lift = (1 - lit) * 3;

  return (
    <span
      style={{
        display: 'inline-block',
        color,
        textShadow: shadow,
        fontStyle: word.emphasis ? type.emphasisStyle : 'normal',
        transform: `translateY(${lift}px) scale(${scale})`,
        transformOrigin: '50% 70%',
      }}
    >
      {word.text}
    </span>
  );
};
