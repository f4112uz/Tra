"""Lines up the film with the voice-over: writes src/timeline.json.

Each line starts at a time chosen here. Word times come from audio/words.json
(made by voiceover.py), so captions and pictures follow the real recording.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{HERE}/words.json"))
SAY = {  # what the captions show, word for word
    "hr1": "“Ada waktu sebentar?”",
    "n1": "Kadang, tiga kata cukup untuk mengubah segalanya.",
    "hr2": "“Tinggal tanda tangan di sini, ya.”",
    "n3": "Tunggu. Kalau itu surat pengunduran diri, hak pesangonmu bisa hilang.",
    "n4": "Cek dulu hakmu di shockd.",
    "n5": "Masukkan gaji dan masa kerjamu. Lalu lihat sendiri bedanya.",
    "n6": "Ini yang ditawarkan. Dan ini, yang jadi hakmu.",
    "n8": "Gratis. Tanpa login. Dan gajimu tidak pernah keluar dari ponselmu.",
    "n9": "Butuh surat untuk berunding, CV baru, atau hitungan tabungan? Semuanya ada di sini.",
    "n10": "Kena layoff? Jangan panik. Ambil kendali.",
    "n11": "Shockd. Mulai dari tahu hakmu.",
}
# Pause before each line, in seconds, counted from the end of the one before.
GAP = {"hr1": 0.95, "n1": 0.55, "hr2": 1.35, "n3": 0.75, "n4": 1.05, "n5": 0.75, "n6": 0.6,
       "n8": 1.75, "n9": 0.7, "n10": 0.95, "n11": 0.75}

vo, t = {}, 0.0
for k, text in SAY.items():
    words, times = text.split(), W[k]["words"]
    assert len(words) == len(times), (k, len(words), len(times))
    at = t + GAP[k]
    vo[k] = {"at": round(at, 3), "end": round(at + W[k]["len"], 3),
             "words": [[w, round(at + s, 3)] for w, s in zip(words, times)]}
    t = at + W[k]["len"]
w = lambda k, i: vo[k]["words"][i][1]
strike = w("n3", 0)
phone = vo["n4"]["at"] - 1.2
cue = {
    "ping": w("hr1", 0) - 0.6,
    "letter": vo["n1"]["end"] - 0.1,
    "pen": w("hr2", 0) + 0.15,
    "strike": strike,
    "phone": phone,
    "land": phone + 1.15,
    "app": w("n5", 0) - 0.5,
    "salary": w("n5", 1) - 0.15,
    "years": w("n5", 3) - 0.05,
    "reason": w("n5", 5) - 0.1,
    "press": w("n5", 6) + 0.1,
    "rolls": w("n6", 0) - 0.25,
    "offer": w("n6", 0) - 0.1,
    "right": w("n6", 4) - 0.1,
    "calm": vo["n8"]["at"] - 0.55,
    "docs": vo["n9"]["at"] - 0.1,
    "doc1": w("n9", 1), "doc2": w("n9", 4), "doc3": w("n9", 7),
    "turn": vo["n10"]["at"] - 0.25,
    "end": vo["n11"]["at"] - 0.05,
    "line": w("n11", 1),
    "site": vo["n11"]["end"] + 0.15,
}
out = {"fps": 30, "duration": round((vo["n11"]["end"] + 2.9) * 30) / 30,
       "sun": {"wide": [18, 14], "tall": [32, 14]},
       "cue": {k: round(v, 3) for k, v in cue.items()}, "vo": vo}
old = f"{HERE}/../src/timeline.json"
if os.path.exists(old): out["sun"] = json.load(open(old))["sun"]
json.dump(out, open(old, "w"), indent=2, ensure_ascii=False)
print("duration", out["duration"]); print({k: round(v, 2) for k, v in cue.items()})
