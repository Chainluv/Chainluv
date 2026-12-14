import '@fontsource/playfair-display/500.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/500-italic.css';
import '@fontsource/playfair-display/600-italic.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';

const FACES = [
  '500 80px "Playfair Display"',
  '600 80px "Playfair Display"',
  'italic 500 80px "Playfair Display"',
  'italic 600 80px "Playfair Display"',
  '500 80px "Cormorant Garamond"',
  '600 80px "Cormorant Garamond"',
];

/** Blocks rendering until every font face is loaded, so text never renders in a fallback. */
export const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    Promise.all(FACES.map((f) => document.fonts.load(f, 'Moon & Star abc'))).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

let ctx: CanvasRenderingContext2D | null = null;
/** Measure a line of text in px (after fonts are loaded). */
export const measure = (text: string, font: string, letterSpacingPx: number) => {
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  ctx!.font = font;
  return ctx!.measureText(text).width + letterSpacingPx * text.length;
};
