# How to Turn OFF Instagram Read Receipts (2026)

`Turn-Off-Instagram-Read-Receipts.mp4`: 1080x1920, 30 fps, 39.5 s, with matching `.srt`.

## Edit and rebuild (from `source/`)

Needs Node with Playwright, ffmpeg, and Python with numpy and scipy.

- `scene.js`: all visuals. `CLIPS` = which recording frames play when, `CAM` = camera moves, `TAPS` = touch indicators, `BOX` = callouts, `ST` = step titles.
- `data.js`: subtitle words and timings. `base.js`, `lib.js`: shared channel styling.
- `audio.py`: voice placement, music bed and sound effects. Writes `mix.wav`.
- `ft/`: frames from the screen recording, limited to the parts used, with the status bar blanked.

```
node cap.js frames all
python3 audio.py
ffmpeg -framerate 30 -i frames/%05d.png -i mix.wav -c:v libx264 -crf 15 -pix_fmt yuv420p \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -movflags +faststart -t 39.5 out.mp4
```
