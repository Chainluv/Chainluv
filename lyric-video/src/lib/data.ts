import lyricsJson from '../../public/lyrics.json';
import starsJson from '../../public/generated/stars.json';

export type LyricWord = {
  text: string;
  start: number;
  end: number;
  /** 0 = first line, 1 = second line */
  line: number;
  /** Render in italic and allow a subtle scale when lit. */
  emphasis?: boolean;
  source?: string;
};

export type LyricPhraseData = {
  id: number;
  text: string;
  lines: string[];
  /** On-screen window: fade-in begins at start, fade-out completes at end. */
  start: number;
  end: number;
  words: LyricWord[];
};

export type Star = {x: number; y: number; b: number; s: number};

export const lyrics = (lyricsJson as {phrases: LyricPhraseData[]}).phrases;
export const detectedStars = (starsJson as {stars: Star[]}).stars;
