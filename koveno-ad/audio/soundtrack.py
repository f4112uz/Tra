"""Original soundtrack for the Koveno ad: music, effects and voice mix.

Everything here is synthesised from scratch, so there is nothing to license.
Reads src/timeline.json so sound and picture share one set of timings.
Run: python3 audio/soundtrack.py  ->  public/soundtrack.wav
"""
import json
import numpy as np
from scipy.io import wavfile
from synth import *

T = json.load(open(f"{HERE}/../src/timeline.json"))
N = int(T["duration"] * SR)
fx = T["sfx"]
DROP, CALM, END = 7.0, T["scenes"]["calm"][0], T["scenes"]["end"][0]

music, drums, sfx, vo = (np.zeros((2, N)) for _ in range(4))

# --- 0:00 to 0:07  noon pressure: a clock, a drone and a rising queue
for i in range(int(DROP / 0.5) - 1):
    put(sfx, tick(i % 2 == 0), i * 0.5, 0.20, -0.25 if i % 2 else 0.25)
d = 6.8; t = tt(d)
drone = (filt(saw(hz(33), d), "low", 240) + 0.5 * filt(saw(hz(33.12), d), "low", 240) + 0.35 * np.sin(2 * np.pi * hz(46) * t) * np.linspace(0, 1, len(t)))
put(music, drone * np.linspace(0.35, 1, len(t)) * env(d, 0.4, 0.05), 0, 0.26)
for i, at in enumerate(np.arange(3.5, 6.75, 0.25)):
    put(music, bass(33, 0.2), at, 0.18 + 0.016 * i)
r = whoosh(1.7) * 0.9 + 0.12 * np.sin(2 * np.pi * np.cumsum(np.linspace(180, 900, int(1.7 * SR))) / SR) * np.linspace(0, 1, int(1.7 * SR)) ** 2
put(sfx, r * np.linspace(0, 1, len(r)), 5.15, 0.42)
for i, at in enumerate(fx["tickets"]):
    put(sfx, ping([81, 82, 81, 84, 82, 87][i % 6]), at, 0.13, (-1) ** i * 0.6)
put(sfx, bass(30, 0.7) * np.exp(-tt(0.7) * 4), fx["gapFlash"], 0.55)
put(sfx, ping(63, 0.6), fx["gapFlash"], 0.2); put(sfx, ping(64, 0.6), fx["gapFlash"], 0.2)

# --- 0:07 to 0:24.5  the drop and the groove (120 bpm, two beats a second)
prog = [(41, [60, 64, 67, 69]), (43, [59, 62, 67, 71]), (45, [60, 64, 67, 71]), (40, [59, 62, 64, 67])]
bar = 0
for at in np.arange(DROP, CALM, 2.0):
    root, ch = prog[bar % 4]; ln = min(2.0, CALM - at)
    p = pad(ch, ln, 1300 + 160 * bar); i = int(at * SR); music[:, i:i + p.shape[1]] += p[:, : N - i] * 0.55
    for s, o, l in ((0, 0, .42), (.75, 0, .2), (1.0, 12, .2), (1.25, 0, .2), (1.75, 7, .2)):
        if s < ln: put(music, bass(root + o - 12, min(l, ln - s)), at + s, 0.40)
    if bar > 0:
        arp = [ch[0], ch[2], ch[3], ch[1] + 12, ch[2], ch[3], ch[0] + 12, ch[2]]
        for k, n in enumerate(arp):
            if k * .25 < ln:
                for e in range(3): put(music, pluck(n + 12), at + k * .25 + e * .375, 0.115 * 0.42 ** e, [-.35, .5, -.6][e])
    bar += 1
for b, at in enumerate(np.arange(DROP, CALM, 0.5)):
    put(drums, kick(), at, 0.62)
    if at >= 9:
        if b % 2: put(drums, clap(), at, 0.30)
        put(drums, hat(), at, 0.10, .2); put(drums, hat(True), at + .25, 0.12, .2)
        if at >= 13: put(drums, hat(), at + .125, 0.05, -.3); put(drums, hat(), at + .375, 0.06, -.3)
boom = tt(1.6); put(sfx, np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-boom * 9)) / SR) * np.exp(-boom * 2.6), DROP, 0.75)
put(sfx, filt(rng.standard_normal(int(1.8 * SR)), "high", 4500) * np.exp(-tt(1.8) * 3), DROP, 0.12)

# --- interface sounds
put(sfx, whoosh(0.45, False), fx["csvDrop"] - 0.4, 0.22); put(sfx, click(), fx["csvDrop"], 0.5); put(sfx, ping(76), fx["csvDrop"] + .05, 0.12)
put(sfx, whoosh(1.3), fx["chartDraw"], 0.12)
for k in range(13): put(sfx, tick(k % 2 == 0), 13.97 + k * 0.064, 0.07 + .004 * k)
put(sfx, ping(79, .7), fx["mathLand"], 0.2); put(sfx, ping(84, .7), fx["mathLand"] + .06, 0.16)
for at in [fx["generateClick"], *fx["fixClicks"], fx["publishClick"]]: put(sfx, click(), at, 0.6)
for k in range(12): put(sfx, ping([72, 74, 76, 79, 81, 84][k % 6], .15), fx["generateClick"] + .12 + k * .06, 0.06, -.6 + k * .1)
put(sfx, ping(63, .4), fx["gapShow"], 0.16); put(sfx, ping(62, .4), fx["gapShow"] + .12, 0.16)
for k, n in enumerate((72, 76, 79, 84)): put(sfx, ping(n, .6), fx["covered"] + k * .055, 0.15)
for k, at in enumerate(fx["phones"]): put(sfx, whoosh(.25, False), at - .12, 0.10, (k - 1) * .6); put(sfx, ping(79 + [0, 4, 7][k], .5), at, 0.16, (k - 1) * .6)
for a in ("reveal", "math", "roster", "publish", "end"): put(sfx, whoosh(0.4), T["scenes"][a][0] - 0.32, 0.12)

# --- 0:24.5 to 0:27  noon again, but calm
for i in range(5): put(sfx, tick(i % 2 == 0), CALM + i * 0.5, 0.15, -0.25 if i % 2 else 0.25)
for at, ch in ((CALM, [53, 60, 64, 69]), (CALM + 1.25, [55, 59, 62, 67])):
    p = pad(ch, 1.3, 1100); i = int(at * SR); music[:, i:i + p.shape[1]] += p * 0.6
for k, at in enumerate(fx["answered"]): put(sfx, ping(76 + [0, 3, 8][k], .5), at, 0.12, (k - 1) * .5)

# --- 0:27  resolve
i = int(END * SR); p = pad([48, 55, 60, 64, 67, 74], 3.0, 2000) * np.exp(-tt(3.0) * 0.75); music[:, i:i + p.shape[1]] += p[:, : N - i] * 0.95
put(music, bass(36, 2.6) * np.exp(-tt(2.6) * 1.1), END, 0.5); put(drums, kick(), END, 0.7)
put(sfx, filt(rng.standard_normal(int(1.8 * SR)), "high", 5000) * np.exp(-tt(1.8) * 3), END, 0.08)
for k, n in enumerate((84, 88, 91, 96)):
    for e in range(4): put(music, pluck(n), END + k * .125 + e * .375, 0.12 * .5 ** e, [-.4, .4, -.6, .6][e])

# --- voice
speak(vo, T, "vo")

# --- mix: the kick ducks the music, the voice ducks everything
music *= 1 - 0.45 * np.clip(follow(drums, .002, .09) / .6, 0, 1)
duck = np.clip(follow(vo, .03, .22) / .22, 0, 1)
mix = music * (1 - .70 * duck) + drums * (1 - .60 * duck) * .8 + sfx * (1 - .55 * duck) + vo * 1.18
mix[:, -int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR)) ** 1.5
mix = np.tanh(mix * 1.15) * .93
wavfile.write(f"{HERE}/../out_mix.wav", SR, (mix.T * 32767 * .97).astype(np.int16))
bed = music * (1 - .70 * duck) + drums * (1 - .60 * duck) * .8 + sfx * (1 - .55 * duck)
sp = duck > .5
print("voice over bed while speaking: %.1f dB" % (20 * np.log10(np.sqrt((vo[:, sp] ** 2).mean()) * 1.18 / np.sqrt((bed[:, sp] ** 2).mean()))))
for a, b in T["scenes"].values(): print(a, b, "rms %.1f dB" % (20 * np.log10(np.sqrt((mix[:, int(a * SR):int(b * SR)] ** 2).mean()))))
