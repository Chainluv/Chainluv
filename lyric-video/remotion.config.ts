import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setAudioCodec('aac');
Config.setAudioBitrate('320k');
Config.setX264Preset('slow');
Config.setConcurrency(4);
Config.setOverwriteOutput(true);

// Use a locally installed Chrome Headless Shell when one is available (e.g. offline or
// sandboxed machines); otherwise Remotion downloads its own on first render.
// Override with: REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render
import fs from 'node:fs';
const localShell = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell/chrome-headless-shell-linux64/chrome-headless-shell',
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].find((p) => p && fs.existsSync(p));
if (localShell) Config.setBrowserExecutable(localShell);
