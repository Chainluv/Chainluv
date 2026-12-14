import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {config} from './config';
import {Artwork} from './components/Artwork';
import {CelestialSky} from './components/CelestialSky';
import {FilmFinish, ReadabilityGradient, SceneReflection, SeaExtension, TopShade} from './components/Atmosphere';
import {Credits} from './components/Credits';
import {LyricPhrase} from './components/LyricPhrase';
import {lyrics} from './lib/data';
import {useFontsReady} from './lib/fonts';
import {easeInOut, progress} from './lib/math';

/**
 * Main composition. Layer order (back → front):
 *   sky → sea extension → artwork (+ twinkles, moon, ocean) → readability gradients
 *   → title/credits → lyrics → vignette & grain → end dim
 * Everything is a pure function of the frame number, so renders are deterministic.
 */
export const LyricVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fontsReady = useFontsReady();
  const t = frame / fps;
  const total = durationInFrames / fps;
  const bg = config.background;

  const pushIn = bg.pushInFrom + (bg.pushInTo - bg.pushInFrom) * easeInOut(Math.min(1, t / total));
  const driftY = bg.driftPx * easeInOut(Math.min(1, t / total));

  // opening title: visible from the very first frames, gone early in the first lyric
  const intro = config.intro;
  const introIn = progress(t, -0.35, intro.fadeInSec);
  const introOut = progress(t, intro.holdUntilSec, intro.holdUntilSec + intro.fadeOutSec, easeInOut);
  // closing credit
  const out = config.outro;
  const outroIn = progress(t, out.creditsInSec, out.creditsInSec + out.creditsFadeSec, easeInOut);
  const endDim = out.endDim * progress(t, total - out.endDimSec, total, easeInOut);

  return (
    <AbsoluteFill style={{backgroundColor: config.colors.sky, overflow: 'hidden'}}>
      <Audio src={staticFile(config.assets.audio)} volume={1} />
      <CelestialSky pushIn={pushIn} />
      <SceneReflection pushIn={pushIn} />
      <SeaExtension pushIn={pushIn} />
      <Artwork pushIn={pushIn} driftY={driftY} />
      <TopShade />
      <ReadabilityGradient />
      {fontsReady ? (
        <>
          <Credits appear={introIn} leave={introOut} />
          <Credits appear={outroIn} leave={0} />
          {lyrics.map((p, i) =>
            t >= p.start - 0.1 && t <= p.end + 2 ? (
              <LyricPhrase key={p.id} phrase={p} t={t} isFinal={i === lyrics.length - 1} />
            ) : null,
          )}
        </>
      ) : null}
      <FilmFinish />
      {endDim > 0 ? <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${endDim})`}} /> : null}
    </AbsoluteFill>
  );
};
