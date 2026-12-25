"""Lines up "Apa itu shockd?" with its voice-over: writes src/what/timeline.json.

The opening is free. The beat starts when the logo appears, and from then on
pages are torn off on it, so picture, voice and music share one clock.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{HERE}/words-what.json"))
SAY = {  # what is shown, word for word
    "n1": "Suatu hari, kamu kena layoff.",
    "n2": "Kaget. Bingung. Harus mulai dari mana?",
    "n3": "Karena itu, ada shockd.",
    "n4": "Panduan gratis untuk pekerja Indonesia yang kena PHK, dari hari pertama.",
    "hr1": "“Kamu resign aja, ya. Biar nama baikmu tetap bersih.”",
    "n5": "Kami jelaskan artinya, dan siapkan balasannya.",
    "n6": "Hitung semua hakmu, sampai sisa cuti.",
    "n7": "Tulis surat untuk berunding.",
    "n8": "Lihat berapa bulan tabunganmu bertahan.",
    "n9": "Rapikan CV, lalu mulai melamar.",
    "n11": "Semua alatnya gratis. Tanpa login.",
    "n10": "Dan kalau mau cerita, ada ruangnya. Anonim.",
    "n12": "shockd. Kaget boleh. Bingung jangan.",
}
BEAT = 60 / 92
vo, cue = {}, {}


def say(k, at):
    words, times = SAY[k].split(), W[k]["words"]
    assert len(words) == len(times), (k, len(words), len(times))
    vo[k] = {"at": round(at, 3), "end": round(at + W[k]["len"], 3), "words": [[w, round(at + s, 3)] for w, s in zip(words, times)]}
    return at + W[k]["len"]


w = lambda k, i: vo[k]["words"][i][1]
end = say("n1", 0.75)
cue["tear0"] = w("n1", 4) + 0.12
end = say("n2", end + 0.55)
cue["tear1"], cue["tear2"] = w("n2", 0) - 0.02, w("n2", 1) - 0.02
end = say("n3", end + 0.7)
cue["tear3"] = G = w("n3", 3) - 0.06                      # the name starts the clock
snap = lambda t, div=2: G + round((t - G) / (BEAT / div)) * BEAT / div
up = lambda t, div=1: G + -(-(t - G) // (BEAT / div)) * BEAT / div
end = say("n4", end + 0.65)
cue["tear4"] = snap(w("n4", 8) - 0.1)
cue["lean"] = end + 0.1
end = say("hr1", end + 0.75)
end = say("n5", end + 0.6)
cue["means"], cue["reply"] = w("n5", 2) - 0.1, w("n5", 5) - 0.1


def day(name, k, wait, after=0.42):
    cue[name] = up(end + wait)
    return say(k, cue[name] + after)


end = day("tear5", "n6", 1.0)
cue["sum1"], cue["sum2"], cue["sum3"] = w("n6", 0) + 0.05, w("n6", 2), w("n6", 4)
cue["total"] = vo["n6"]["end"] - 0.15
end = day("tear6", "n7", 1.35)
cue["write"], cue["sign"] = cue["tear6"] + 0.4, cue["tear6"] + 1.6
end = max(end, cue["sign"] + 0.95)
end = day("tear7", "n8", 0.45)
cue["deal"] = snap(w("n8", 1), 2)                         # one month a half beat
cue["lean2"] = cue["deal"] + 4 * BEAT / 2 + BEAT / 2      # then two more, from spending less
end = max(end, cue["lean2"] + BEAT)
end = day("tear8", "n9", 1.0)
cue["tidy"] = w("n9", 0) + 0.25
cue["phone"] = up(end + 0.55)
end = say("n11", cue["phone"] + 0.55)
end = day("tear9", "n10", 0.7, 0.35)
cue["notes"] = w("n10", 3)
cue["tear10"] = up(end + 0.5)
end = say("n12", cue["tear10"] + 0.42)
cue["site"] = end + 0.15
duration = round((end + 3.1) * 30) / 30
out = {"fps": 30, "duration": duration, "beat": BEAT, "cue": {k: round(v, 3) for k, v in cue.items()}, "vo": vo}
json.dump(out, open(f"{HERE}/../src/what/timeline.json", "w"), indent=2, ensure_ascii=False)
print("duration", duration)
print({k: round(v, 2) for k, v in cue.items()})
