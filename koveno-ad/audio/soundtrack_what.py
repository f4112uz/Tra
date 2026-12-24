"""Original soundtrack for "What is Koveno?": calmer and warmer than the ad.

Synthesised from scratch, like the first one. Reads src/what/timeline.json.
Run: npm run sound:what  ->  public/soundtrack-what.wav
"""
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
from synth import *

T = json.load(open(f"{HERE}/../src/what/timeline.json"))
N = int(T["duration"] * SR)
fx, S, B = T["sfx"], T["scenes"], T["beat"]
BAR = 4 * B
GROOVE, BREAK, END = S["busy"][0], 13 * BAR, fx["lock"]      # 7.2, 31.2, 31.98
music, drums, sfx, vo = (np.zeros((2, N)) for _ in range(4))


def keys(n, d=1.8, bright=1.0):
    """Soft felt-piano tone."""
    t = tt(d); f = hz(n)
    x = sum(a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (1.7 + 1.5 * h)) for h, a in ((1, 1), (2, .42 * bright), (3, .16 * bright), (4, .07 * bright)))
    thud = filt(rng.standard_normal(len(t)), "low", 900) * np.exp(-t * 70) * 0.10
    return (x + thud) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.08)


def soft_kick():
    t = tt(0.34)
    return np.sin(2 * np.pi * np.cumsum(44 + 70 * np.exp(-t * 32)) / SR) * np.exp(-t * 10)


def rim():
    t = tt(0.09)
    return (np.sin(2 * np.pi * 820 * t) + .5 * np.sin(2 * np.pi * 1310 * t)) * np.exp(-t * 75) + .5 * filt(rng.standard_normal(len(t)), "band", [1800, 7000]) * np.exp(-t * 90)


def shaker(a=0.02):
    t = tt(0.1)
    return filt(rng.standard_normal(len(t)), "band", [5200, 12000]) * np.minimum(1, t / a) * np.exp(-t * 42)


def tok(n):
    """A stroke being set down: wooden, short, low."""
    t = tt(0.16); f = hz(n)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 32) + .35 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 60)


def glide(a, b, d):
    k = np.linspace(0, 1, int(d * SR)); f = hz(a + (b - a) * (3 * k ** 2 - 2 * k ** 3))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * k) ** .7


def lay(ch, at, d, cut, gain):
    p = pad(ch, d, cut); i = int(at * SR); music[:, i:i + p.shape[1]] += p[:, : N - i] * gain


D, G, Bm, A = (38, [54, 57, 61, 64]), (43, [59, 62, 66, 69]), (35, [57, 61, 62, 66]), (45, [57, 61, 64, 71])
SONG = [D, G, A, D, Bm, G, A, Bm, G, D, G, Bm, A]               # one chord a bar, 100 bpm

# --- the groove: sparse under the opening, in full when the line appears
for bar, (root, ch) in enumerate(SONG):
    at = bar * BAR; intro = at < GROOVE - .01; late = at >= S["many"][0]
    lay(ch, at, BAR + .12, 760 + 420 * min(1, bar / 6), .34 if intro else .44)
    if intro:
        put(music, bass(root, 2.0) * np.exp(-tt(2.0) * 1.4), at, .20)
        for k, n in enumerate((ch[0], ch[2], ch[3], ch[1] + 12)):
            put(music, keys(n + 12, 2.2, .7), at + k * B * (1 if bar else .5), .15, (-.3, .25, -.15, .35)[k])
        continue
    for s, o, l in ((0, 0, 1.0), (1.5, 0, .45), (2.5, 7, .4), (3.5, 12, .3)):
        put(music, bass(root + (o if root + o < 52 else o - 12), l * B), at + s * B, .30)
    for k in range(8):
        n = (ch[0], ch[2], ch[3], ch[1] + 12, ch[2], ch[3], ch[0] + 12, ch[3])[k]
        put(music, keys(n + 12, 1.1, 1.0), at + k * B / 2 + (.012 if k % 2 else 0), .13 if k % 2 else .165, (-.4, .3, -.2, .45)[k % 4])
    for b in range(4):
        q = at + b * B
        if b % 2 == 0: put(drums, soft_kick(), q, .52)
        elif late: put(drums, soft_kick(), q, .22)
        if b == 2: put(drums, soft_kick(), q + B * .75, .20)
        if b % 2: put(drums, rim(), q, .15, .1)
        put(drums, shaker(), q, .035, -.25); put(drums, shaker(.035), q + B / 2, .065, .25)

# --- opening
put(music, bass(26, 2.6) * np.exp(-tt(2.6) * 1.2), 0, .34)
put(sfx, whoosh(1.5), fx["pull"] - .1, .13)
put(sfx, keys(74, 1.4), fx["pull"] + 1.1, .10)
for k, n in enumerate((62, 66, 69)): put(sfx, tok(n), fx["split"] + .5 + k * .08, .20, (k - 1) * .4)
put(sfx, whoosh(.62), fx["line"] - .2, .12)

# --- how busy: history is read, then the forecast draws itself
put(sfx, whoosh(1.7), fx["read"] - .1, .07)
put(sfx, whoosh(1.5), fx["forecast"] - .1, .10)
for k in range(24): put(sfx, tick(k % 2 == 0), fx["hours"] + k * .038, .018 + .001 * k, -.6 + k * .05)
for k, n in enumerate((81, 86)): put(sfx, ping(n, .8), fx["peak"] + k * .07, .10, .2)

# --- how many: every stroke gets its own note
scale = [50, 54, 57, 59, 62, 66, 69, 71, 74]
for k, n in enumerate(scale): put(sfx, tok(n), fx["stand"] + .1 + k * .075, .22, -.6 + k * .12)
put(sfx, ping(74, .6), fx["count"], .09)
for k, at in enumerate(fx["scrub"]): put(sfx, tok((76, 78, 81, 81)[k]), at, .17, .3); put(sfx, tick(), at, .05, .3)
put(sfx, glide(62, 74, .62), fx["target"], .05, .3)
for k, at in enumerate(fx["more"]): put(sfx, tok((74, 78, 81)[k]), at, .22, .4 + k * .15); put(sfx, ping((86, 90, 93)[k], .5), at, .05, .4 + k * .15)

# --- who, when: a draft falls into place, the manager makes one change
put(sfx, whoosh(.8, False), S["who"][0] - .15, .08)
for d in range(7):
    for r in (0, 2, 4): put(sfx, tick((d + r) % 4 == 0), fx["draft"] + d * .07 + r * .03, .035, -.4 + d * .13)
for k, at in enumerate(fx["rules"]): put(sfx, ping((78, 81, 86)[k], .6), at, .075, .2)
put(sfx, click(), fx["grab"], .34); put(sfx, whoosh(.45), fx["grab"] + .06, .05)
put(sfx, click(), fx["place"], .42); put(sfx, tok(62), fx["place"], .22)
for k, n in enumerate((81, 86)): put(sfx, ping(n, .7), fx["place"] + .05 + k * .08, .08)

# --- three clocks
put(sfx, whoosh(1.1), fx["curl"], .09)
for k, at in enumerate(fx["cities"]): put(sfx, ping((74, 78, 81)[k], .8), at, .09, (k - 1) * .6)

# --- the band stops, the strokes come home, one chord
put(sfx, whoosh(END - BREAK + .1), BREAK - .1, .16)
put(music, bass(38, 3.6) * np.exp(-tt(3.6) * .8), END, .44); put(drums, soft_kick(), END, .60)
put(sfx, tok(50), END, .30); put(sfx, tok(62), END, .20)
put(sfx, filt(rng.standard_normal(int(2 * SR)), "high", 6000) * np.exp(-tt(2) * 2.6), END, .030)
for k, n in enumerate((62, 66, 69, 73, 76, 81)): put(music, keys(n, 3.4, .9), END + k * .045, .17, -.4 + k * .16)
lay([50, 57, 61, 64, 66], END, 2.5, 1300, .46)
lay([55, 59, 62, 66, 69], END + 2.4, 2.5, 1300, .42); put(music, bass(43, 2.4) * np.exp(-tt(2.4) * .8), END + 2.4, .26)
lay([50, 57, 61, 64, 66], END + 4.8, 2.8, 1100, .42); put(music, bass(38, 2.8) * np.exp(-tt(2.8) * .7), END + 4.8, .28)
for k, n in enumerate((69, 73, 76, 81, 78, 74, 78, 81, 81, 85, 88, 93)): put(music, keys(n, 2.2, .7), END + 1.2 + k * B * .75, .085, (-.35, .3, -.15, .4)[k % 4])
put(sfx, ping(86, .8), fx["offer"], .05)

speak(vo, T, "vo-what")

# --- a room for everything except the voice, then the mix
ir = rng.standard_normal((2, int(1.9 * SR))) * np.exp(-tt(1.9) * 3.4)
ir = np.stack([filt(filt(c, "low", 4200), "high", 260) for c in ir]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
wet = lambda x, g: x + g * fftconvolve(x, ir, axes=1)[:, :N]
music, sfx, drums = wet(music, .30), wet(sfx, .34), wet(drums, .10)

music *= 1 - .28 * np.clip(follow(drums, .002, .10) / .5, 0, 1)
duck = np.clip(follow(vo, .03, .28) / .22, 0, 1)
bed = 1.2 * (music * (1 - .66 * duck) + drums * (1 - .55 * duck) * .8 + sfx * (1 - .50 * duck))
mix = bed + vo * 1.18
mix[:, -int(.9 * SR):] *= np.linspace(1, 0, int(.9 * SR)) ** 1.6
mix = np.tanh(mix * 1.1) * .93
wavfile.write(f"{HERE}/../out_mix.wav", SR, (mix.T * 32767 * .97).astype(np.int16))
sp = duck > .5
print("voice over bed while speaking: %.1f dB" % (20 * np.log10(np.sqrt((vo[:, sp] ** 2).mean()) * 1.18 / np.sqrt((bed[:, sp] ** 2).mean()))))
for k, (a, b) in S.items(): print(k, a, b, "rms %.1f dB" % (20 * np.log10(np.sqrt((mix[:, int(a * SR):int(b * SR)] ** 2).mean()))))
