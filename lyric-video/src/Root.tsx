import React from 'react';
import {Composition} from 'remotion';
import {config} from './config';
import {LyricVideo} from './LyricVideo';

export const RemotionRoot: React.FC = () => {
  const {width, height, fps, durationSec} = config.video;
  return (
    <Composition
      id="LyricVideo"
      component={LyricVideo}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={Math.round(durationSec * fps)}
    />
  );
};
