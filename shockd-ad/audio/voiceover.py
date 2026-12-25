"""Voice-over for the Shockd films, made with VoxCPM2 (Apache 2.0, runs offline).

Two voices: a narrator, and HR. Both were designed from a written description,
so no real person's voice is copied. voices/*.wav hold the two voices; every
line continues from one of them, which keeps the speaker the same throughout.

Setup:  pip install torch==2.8.0 torchaudio==2.8.0 torchcodec==0.7.0 voxcpm faster-whisper
        Download https://huggingface.co/openbmb/VoxCPM2 into a folder (5 GB)
Run:    python3 audio/voiceover.py <model folder> [--film what] [--seed 2] [--only n1,n2]
Then:   python3 audio/timing.py, or timing_what.py   (moves captions and pictures to the new recording)

Takes about a minute a line on a 4-core computer. Another seed gives another take.
"""
import argparse
import json
import os

import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from voxcpm import VoxCPM

HERE = os.path.dirname(os.path.abspath(__file__))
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
# "Apa itu shockd?" The name in n3 and n12 was cut in from n11 above, so that it
# sounds the same in both films. "pe ha ka" is PHK.
WHAT = {
    "n1": ("narrator", "Suatu hari, kamu kena layoff."),
    "n2": ("narrator", "Kaget. Bingung. Harus mulai dari mana?"),
    "n3": ("narrator", "Karena itu, ada Shocked."),
    "n4": ("narrator", "Panduan gratis untuk pekerja Indonesia yang kena pe ha ka, dari hari pertama."),
    "hr1": ("hr", "Kamu resign aja, ya. Biar nama baikmu tetap bersih."),
    "n5": ("narrator", "Kami jelaskan artinya, dan siapkan balasannya."),
    "n6": ("narrator", "Hitung semua hakmu, sampai sisa cuti."),
    "n7": ("narrator", "Tulis surat untuk berunding."),
    "n8": ("narrator", "Lihat berapa bulan tabunganmu bertahan."),
    "n9": ("narrator", "Rapikan CV, lalu mulai melamar."),
    "n11": ("narrator", "Semua alatnya gratis. Tanpa login."),
    "n10": ("narrator", "Dan kalau mau cerita, ada ruangnya. Anonim."),
    "n12": ("narrator", "Shocked. Kaget boleh. Bingung jangan."),
}
FILMS = {"ad": (LINES, "vo", "words.json"), "what": (WHAT, "vo-what", "words-what.json")}


def trim(x, sr):
    """Cuts silence from both ends, leaving a breath."""
    e = np.sqrt(np.convolve(x**2, np.ones(sr // 100) / (sr // 100), "same"))
    on = np.where(e > 0.012)[0]
    return x[max(0, on[0] - int(0.03 * sr)) : on[-1] + int(0.14 * sr)]


def starts(model, x, sr, text):
    """When each word begins, as heard by speech recognition."""
    text = text.replace("pe ha ka", "PHK")
    y = resample_poly(x, 16000, sr).astype("float32")
    y = np.pad(y, (3200, 8000))
    heard = [w for s in model.transcribe(y, language="id", word_timestamps=True, beam_size=5, initial_prompt=text)[0] for w in s.words]
    if len(heard) != len(text.split()):
        raise SystemExit(f"expected: {text}\nheard: {[w.word for w in heard]}")
    loud = np.sqrt(np.convolve(y**2, np.ones(160) / 160, "same")) > 0.012
    out = []
    for w in heard:  # a word after a pause starts where the sound does
        a, b = int(w.start * 16000), int(w.end * 16000)
        on = np.where(loud[a:b])[0]
        out.append(round(max(0.0, (a + (int(on[0]) if len(on) else 0)) / 16000 - 0.2), 3))
    return out


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("model")
    args.add_argument("--film", choices=FILMS, default="ad")
    args.add_argument("--seed", type=int, default=1)
    args.add_argument("--only", type=lambda s: s.split(","))
    args = args.parse_args()
    lines, folder, timings = FILMS[args.film]
    torch.set_num_threads(os.cpu_count() or 4)
    voice = VoxCPM.from_pretrained(args.model, load_denoiser=False, optimize=False, device="cpu")
    ears = WhisperModel("small", device="cpu", compute_type="int8")
    sr = voice.tts_model.sample_rate
    path = f"{HERE}/{timings}"
    words = json.load(open(path)) if os.path.exists(path) else {}
    os.makedirs(f"{HERE}/{folder}", exist_ok=True)
    for name, (who, text) in lines.items():
        if args.only and name not in args.only:
            continue
        torch.manual_seed(args.seed)
        x = voice.generate(text=text, prompt_wav_path=f"{HERE}/voices/{who}.wav", prompt_text=SAMPLE, cfg_value=2.0, inference_timesteps=12)
        x = trim(np.asarray(x, dtype=np.float64), sr)
        sf.write(f"{HERE}/{folder}/{name}.wav", x, sr, subtype="PCM_16")
        words[name] = {"len": round(len(x) / sr, 3), "words": starts(ears, x, sr, text)}
        print(name, words[name]["len"], text)
    json.dump(words, open(path, "w"), indent=1)
