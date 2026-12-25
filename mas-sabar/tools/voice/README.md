# Voices (VoxCPM2, free, Apache-2.0)

The three files in `o/` are the approved voices: `ref_sabar1`, `ref_bambang3`, `ref_ibu1`. Every new line is read in the same voice as these, so do not replace them.

1. Put the script lines in `ep.py`: `(number, who, text)`.
2. `python gen_ep.py 1` reads all lines. `python gen_ep.py 2 08,22` reads two lines again. About 30 s per line on 4 CPU cores, 7 GB RAM.
   With an acting note, Mas Sabar only: `python gen_all.py 17,27 p="fast pace, passive-aggressive call center agent, exaggerated fake politeness, sarcastic"`. It still sounds like him, and the letter `p` names the reading.
3. `python chk_ep.py 'ep/*_t1.wav'` writes down what a speech recogniser hears and the time of each word.
4. `python pick.py` takes the best reading per line and saves it in `voice/ep02/`. `python pick.py 08=2` forces reading 2 for line 08.
5. `python ../build_ep02_audio.py` builds the soundtrack and the timings used by the video.

Episode 3 uses its own three files, in the same order: `ep03.py` (script, reference voices, acting notes), `gen_ep03.py`, `pick_ep03.py`, then `../build_ep03_audio.py`. Bu Endang is `o/ref_endang.wav` and Rizky is `o/ref_rizky.wav`; the user picked them from six samples in `kandidat-ep03/`. `design_ep03.py` shows how to invent a new voice from a description.

Needs: Python with `torch==2.8.0` (CPU) and `voxcpm==2.0.3` for step 2, `faster-whisper` and `librosa` for steps 3 and 4. Models go in `m/` (`openbmb/VoxCPM2`, `deepdml/faster-whisper-large-v3-turbo-ct2`). Run from this folder after `mkdir -p ep`.

VoxCPM2's makers ask that AI-made audio is clearly labelled, so say it in the post.
