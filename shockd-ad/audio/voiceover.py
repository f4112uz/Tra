"""Voice-over for the Shockd film, made with VoxCPM2 (Apache 2.0, runs offline).

Two voices: a narrator, and HR. Both were designed from a written description,
so no real person's voice is copied. voices/*.wav hold the two voices; every
line continues from one of them, which keeps the speaker the same throughout.

Setup:  pip install torch==2.8.0 torchaudio==2.8.0 torchcodec==0.7.0 voxcpm faster-whisper
        Download https://huggingface.co/openbmb/VoxCPM2 into a folder (5 GB)
Run:    python3 audio/voiceover.py <model folder> [seed] [line,line]
Then:   python3 audio/timing.py   (moves captions and pictures to the new recording)

Takes about a minute a line on a 4-core computer. Another seed gives another take.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from voxcpm import VoxCPM

HERE = os.path.dirname(os.path.abspath(__file__))
SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 1
ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None

SAMPLE = "Kadang, tiga kata cukup untuk mengubah segalanya. Tunggu. Kalau itu surat pengunduran diri, hak pesangonmu bisa hilang."
# Spelled the way it should sound: "shocked" is the brand name, "sivi" is CV.
LINES = {
    "hr1": ("hr", "Ada waktu sebentar?"),
    "n1": ("narrator", "Kadang, tiga kata cukup untuk mengubah segalanya."),
    "hr2": ("hr", "Tinggal tanda tangan di sini, ya."),
    "n3": ("narrator", "Tunggu. Kalau itu surat pengunduran diri, hak pesangonmu bisa hilang."),
    "n4": ("narrator", "Cek dulu hakmu, di Shocked."),
    "n5": ("narrator", "Masukkan gaji dan masa kerjamu. Lalu lihat sendiri bedanya."),
    "n6": ("narrator", "Ini yang ditawarkan. Dan ini, yang jadi hakmu."),
    "n8": ("narrator", "Gratis. Tanpa login. Dan gajimu tidak pernah keluar dari ponselmu."),
    "n9": ("narrator", "Butuh surat untuk berunding, sivi baru, atau hitungan tabungan? Semuanya ada di sini."),
    "n10": ("narrator", "Kena layoff? Jangan panik. Ambil kendali."),
    "n11": ("narrator", "Shocked. Mulai dari tahu hakmu."),
}


def trim(x, sr):
    """Cuts silence from both ends, leaving a breath."""
    e = np.sqrt(np.convolve(x**2, np.ones(sr // 100) / (sr // 100), "same"))
    on = np.where(e > 0.012)[0]
    return x[max(0, on[0] - int(0.03 * sr)) : on[-1] + int(0.14 * sr)]


def starts(model, x, sr, text):
    """When each word begins, as heard by speech recognition."""
    y = resample_poly(x, 16000, sr).astype("float32")
    y = np.pad(y, (3200, 8000))
    heard = [w for s in model.transcribe(y, language="id", word_timestamps=True, beam_size=5, initial_prompt=text)[0] for w in s.words]
    if len(heard) != len(text.split()):
        raise SystemExit(f"expected: {text}\nheard: {[w.word for w in heard]}")
    return [round(max(0.0, float(w.start) - 0.2), 3) for w in heard]


if __name__ == "__main__":
    torch.set_num_threads(os.cpu_count() or 4)
    voice = VoxCPM.from_pretrained(sys.argv[1], load_denoiser=False, optimize=False, device="cpu")
    ears = WhisperModel("small", device="cpu", compute_type="int8")
    sr = voice.tts_model.sample_rate
    path = f"{HERE}/words.json"
    words = json.load(open(path)) if os.path.exists(path) else {}
    os.makedirs(f"{HERE}/vo", exist_ok=True)
    for name, (who, text) in LINES.items():
        if ONLY and name not in ONLY:
            continue
        torch.manual_seed(SEED)
        x = voice.generate(text=text, prompt_wav_path=f"{HERE}/voices/{who}.wav", prompt_text=SAMPLE, cfg_value=2.0, inference_timesteps=12)
        x = trim(np.asarray(x, dtype=np.float64), sr)
        sf.write(f"{HERE}/vo/{name}.wav", x, sr, subtype="PCM_16")
        words[name] = {"len": round(len(x) / sr, 3), "words": starts(ears, x, sr, text)}
        print(name, words[name]["len"], text)
    json.dump(words, open(path, "w"), indent=1)
