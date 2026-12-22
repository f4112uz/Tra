# The Signal

A 40 s, 1080×1920, 60 fps looping short story, told as a motion graphic.
Finished film: `final/the-signal.mp4`. With narration: `final/the-signal-narrated.mp4` (script in `narration.txt`, see `../voiceover`).

Space sends Earth one word: COME. An astronaut follows it for 31 years, to a black hole, and finds a wreck already there:
the same ship, the same name on the helmet, and himself inside it. He sends a warning back in time, DON'T COME, but only one word gets through.
That word is the one the film opens on, so the ending causes the beginning and the loop is part of the plot.

## Clues planted before the twist

- The first message has a line of static above COME. That is where DON'T was.
- "One ship. One seat."
- The name JONAH is on the helmet before launch and on the wreck's pilot. HOPE is on both ships.
- Both helmets turn round with the same camera move: a sunrise in the visor the first time, a skull the second.
- The beeps are real Morse code. The opening keys C-O-M-E; the warning keys D-O-N-T C-O-M-E (no apostrophe).

## Files

- `src/film.js`: scenes, camera, captions and compositing (WebGL2)
- `src/shaders.js`: every image is drawn in GLSL, no stock assets. The black hole traces bent light paths; the skull is a ray-marched solid
- `src/type.js`: captions that swell from hairline to black; `src/timeline.js`: all timing, plus the Morse encoder
- `tools/audio.py`: the whole soundtrack, synthesised; `tools/glyphs.py`: regenerates `data/glyphs.json`

## Rendering

Needs Node with Playwright and Chromium, ffmpeg, and Python with numpy and scipy.

```bash
node render.mjs --shots 1.5,9.4,30.8                 # stills
node render.mjs                                      # all frames, as chunks in out/
python tools/audio.py out/audio.wav -6               # soundtrack (last value: drive in dB)
ffmpeg -f concat -safe 0 -i out/segs.txt -i out/audio.wav -vf hqdn3d=1.2:1.0:3.5:3.0 -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest out/the-signal.mp4
```

Contains a jump scare at 30 s (a skull, no gore).

Type: Big Shoulders Display (SIL Open Font License).
