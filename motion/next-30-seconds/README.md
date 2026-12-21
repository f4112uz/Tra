# The Next 30 Seconds

A 30 s, 1080×1920, 60 fps looping motion graphic about what really happens in the 30 seconds you spend watching it.
Finished film: `final/next-30-seconds.mp4`.

One circle never leaves the centre of the frame: iris → blood cell → heart → Earth → Sun → galaxy → the same iris.
It is cut to a 72 bpm heartbeat (36 beats in 30 s), and picture and sound both wrap, so it loops with no visible join:
the last line, "So what will you do with…", is finished by the first, "…the next 30 seconds".

## The numbers

| On screen | Rate used | Basis |
|---|---|---|
| 72,000,000 blood cells | 2.4 million / s | commonly cited adult average (some sources round to 2 million) |
| 36 heartbeats | 72 bpm | typical resting rate; it is also the tempo of the soundtrack |
| 1,320 lightning flashes | 44 / s | NASA satellite average (44 ± 5), cloud flashes included |
| 126 births, 60 deaths | 132 M and 63 M / year | Our World in Data / UN, 2024 |
| 6,900 km | 230 km / s | Sun's orbital speed around the galaxy |
| 100,000+ new stars | at least 3,300 / s | rough order-of-magnitude estimate, hence the "+" |

Births on the globe are placed by real city populations weighted by approximate national birth rates; lightning is scattered around real hot spots.

## Files

- `src/film.js`: scenes, camera and compositing (WebGL2); `src/shaders.js`: every image is drawn in GLSL, no stock assets
- `src/type.js`: headline type that morphs the font's width axis to fit each line
- `src/timeline.js`: all timing
- `tools/audio.py`: the whole soundtrack, synthesised
- `tools/glyphs.py`, `tools/earth-data.cjs`: regenerate `data/`

## Rendering

Needs Node with Playwright and Chromium, ffmpeg, and Python with numpy and scipy.

```bash
node render.mjs --shots 0,8,20                       # stills
node render.mjs                                      # all frames, as lossless-ish chunks in out/
python tools/audio.py out/audio.wav -7.6             # soundtrack (last value: drive in dB)
ffmpeg -f concat -safe 0 -i out/segs.txt -i out/audio.wav -vf hqdn3d=1.2:1.0:3.5:3.0 -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest out/next-30-seconds.mp4
```

Full-screen flashes are kept to one per lightning strike, under the three-per-second photosensitivity limit.

Type: Archivo (SIL Open Font License). Map: Natural Earth (public domain).
