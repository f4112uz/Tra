"""Voice-over for the Koveno ad, made with Kokoro (Apache 2.0, runs offline).

Setup:  pip install kokoro-onnx soundfile
        Download kokoro-v1.0.onnx and voices-v1.0.bin from
        https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
Run:    python3 audio/voiceover.py <folder with the two model files> [voice]

If a line changes length, update its start and word times in src/timeline.json.
"""
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer

MODELS = sys.argv[1]
VOICE = sys.argv[2] if len(sys.argv) > 2 else "af_heart"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vo")

# How the name is said: ko-VEH-no. For ko-VEE-no use "koʊvˈiːnoʊ".
KOVENO = "koʊvˈɛnoʊ"

LINES = [  # text, speed
    ("It's noon. And the queue just blew up.", 1.05),
    ("But the roster said you were covered.", 1.05),
    ("This is KOVENO.", 0.98),
    ("Drop in your ticket history, and see next week's demand, hour by hour.", 1.1),
    ("KOVENO works out how many agents every hour needs.", 1.08),
    ("It builds the roster, and shows you the gaps while you can still fix them.", 1.1),
    ("Hit publish. Everyone sees their shifts, in their own time.", 1.08),
    ("Same noon. No surprises.", 1.0),
    ("KOVENO. Free for up to ten agents.", 1.0),
]

kokoro = Kokoro(f"{MODELS}/kokoro-v1.0.onnx", f"{MODELS}/voices-v1.0.bin")
tokens = Tokenizer()
stand_in = tokens.phonemize("Zanzibar", "en-us").strip()

for n, (text, speed) in enumerate(LINES, 1):
    # A stand-in word keeps the sentence melody, then the name is swapped in.
    sounds = tokens.phonemize(text.replace("KOVENO", "Zanzibar"), "en-us").replace(stand_in, KOVENO)
    audio, rate = kokoro.create(sounds, voice=VOICE, speed=speed, is_phonemes=True)
    loud = np.where(np.abs(audio) > 0.008)[0]
    audio = audio[max(0, loud[0] - int(0.02 * rate)) : loud[-1] + int(0.12 * rate)]
    sf.write(f"{OUT}/{n}.wav", audio, rate)
    print(n, f"{len(audio) / rate:.2f}s", text)
