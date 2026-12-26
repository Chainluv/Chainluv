# How to Create a Threads Account Directly From Instagram

Two finished 1080x1920, 30 fps, 44.3 s videos. Only the first 5.3 s differ.

- `Instagram-to-Threads_MAIN.mp4` / `.srt`
- `Instagram-to-Threads_ALT-OPENING.mp4` / `.srt`

## Edit and rebuild (from `source/`)

Needs Node with Playwright, ffmpeg, and Python with numpy and scipy.

- `scene.js`: all visuals. `CAM` = camera moves, `TAPS` = touch indicators, `BOX` = callouts, `NOTES` = tip cards, `ST` = step titles, `introA` / `introB` = the two openings.
- `data.js`: subtitle words and timings.
- `audio.py`: voice placement, music bed and sound effects. Writes `mixA.wav` and `mixB.wav`.
- `lockup.png`, `mark.png`: the supplied logo, taken from the channel thumbnail.
- `ft/`: stills and splash frames from the screen recording, with private details removed.

```
node cap.js A frA all          # main version (use B for the alternate opening)
python3 audio.py
ffmpeg -framerate 30 -i frA/%05d.png -i mixA.wav -c:v libx264 -crf 15 -pix_fmt yuv420p \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -movflags +faststart -t 44.3 out.mp4
```
