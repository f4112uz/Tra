# Cartoon look (v4)

1. `art/ref/*.png`: our own v3 drawing of Mas Sabar on a green background (stills `V3-Ref*`).
2. `gen.py jobs.json`: redraws them as cartoon art with FLUX.2-klein-4B (Apache 2.0), run locally. Set `KLEIN_DIR` to the downloaded model folder. About 3-4 minutes a picture on 4 CPU cores. Needs `torch`, `diffusers`, `transformers`. Results: `art/cartoon/*.png`.
3. `prep.py` (uses `clean.py`): removes the green, enlarges 3x with clean lines, cuts head / body / arm layers and makes the finger-tap frames in `public/cartoon/`. Needs `opencv-python-headless`, `numpy`.
4. `src/v4/Cartoon.jsx` puts the layers in the office and redraws eyelids, pupils and mouth live. `src/v4/Motion.jsx` is the movement test.

`alt-bold-outline.png` is the first version with heavier outlines (not used).
