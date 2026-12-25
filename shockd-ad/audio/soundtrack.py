"""Original soundtrack for the Shockd film, synthesised from scratch.

Reads src/timeline.json, so sound follows picture.
Run: npm run sound  ->  public/soundtrack.wav
"""
import json
from functools import partial
import numpy as np
from synth import *

T = json.load(open(f"{HERE}/../src/timeline.json"))
N = int(T["duration"] * SR)
Q = T["cue"]
B = 60 / 88                                                   # one beat
music, drums, sfx, vo = (np.zeros((2, N)) for _ in range(4))


lay = partial(strings, music)


def buzz(d):
    """A phone humming against a wooden table."""
    t = tt(d); x = np.sign(np.sin(TAU * 158 * t)) * .4 + np.sin(TAU * 158 * t)
    x = filt(x, "low", 900) + .25 * filt(x * rng.standard_normal(len(t)), "band", [300, 1800])
    return x * env(d, .015, .06) * (.8 + .2 * np.sin(TAU * 23 * t))


# --- 1. a normal morning, one note short of comfortable
S = Q["strike"]
put(music, sub(38, 4, .5) * np.minimum(1, tt(4) / .5), 0, .15)
lay([50, 57, 60], 0, Q["letter"] + .6, 520, .34, 1.2, 1.4)
for at, n, g in ((.05, 69, .07), (.05, 57, .09), (Q["ping"] + 2.3, 64, .11), (Q["ping"] + 3.1, 65, .10), (Q["ping"] + 3.9, 60, .12), (Q["ping"] + 5.2, 69, .10)):
    if at < Q["letter"]: put(music, keys(n, 3.2, .7), at, g, (n % 5 - 2) * .15)
for k in (0, .27): put(sfx, buzz(.2), Q["ping"] + k, .20, .3)
put(sfx, ping(81, .5), Q["ping"] + .03, .035, .3)

# --- 2. the letter: the harmony leans in and the pulse tightens
put(sfx, paper(1.15), Q["letter"] + .12, .15, .3)
put(sfx, tok(45), Q["letter"] + 1.08, .12, .3)
lay([46, 53, 57, 60], Q["letter"], S - Q["letter"] + .02, 640, .42, .8, .04)
lay([64, 65], Q["pen"] - .3, S - Q["pen"] + .32, 1500, .16, 1.4, .03)
at, gap = Q["letter"] + .6, .86
while at < S - .12:
    k = (at - Q["letter"]) / (S - Q["letter"]); put(music, sub(34, .5, 6), at, .20 + .18 * k); put(sfx, tick(False), at, .018 + .02 * k); at += gap; gap = max(.3, gap * .90)
put(sfx, whoosh(.9), S - .92, .10)

# --- 3. the strike: everything stops
for b in (music,): b[:, int(S * SR):int((S + .03) * SR)] *= np.linspace(1, 0, int((S + .03) * SR) - int(S * SR)); b[:, int((S + .03) * SR):] = 0
t = tt(1.6)
crack = filt(rng.standard_normal(len(t)), "high", 1800) * np.exp(-t * 46) + .5 * filt(rng.standard_normal(len(t)), "band", [500, 2600]) * np.exp(-t * 20)
put(sfx, crack, S, .30, .15); put(sfx, np.sin(TAU * np.cumsum(38 + 120 * np.exp(-t * 16)) / SR) * np.exp(-t * 3.4), S, .52)
for k, n in enumerate((65, 72, 77, 84)): put(sfx, ping(n, 1.6), S + .01 + k * .012, .055, (k - 1.5) * .3); put(music, keys(n, 3, .8), S + .02, .07, (k - 1.5) * .3)
put(sfx, paper(.5, False), S + .04, .08, .4)

# --- 4. then warmth: F major, a slow walk that opens up scene by scene
F, C, Dm, Bb = (41, [53, 57, 60, 64]), (36, [55, 60, 64, 67]), (38, [53, 57, 60, 65]), (34, [53, 58, 62, 65])
Gm, Am = (43, [55, 58, 62, 65]), (45, [55, 60, 64, 69])
lay([53, 60, 64], S + .9, Q["phone"] - S + .3, 620, .30, 1.4, 1.0)
G0 = Q["land"]; END = Q["end"]; BAR = 4 * B
SONG = [F, C, Dm, Bb, F, Am, Bb, C, Dm, Bb, F, C, Gm, Bb, F, C]
bars = int(np.ceil((END - G0) / BAR))
for bar in range(bars):
    at = G0 + bar * BAR; root, ch = SONG[bar % len(SONG)]; left = END - at
    if left < .3: break
    d = min(BAR, left); lift = min(1, bar / 7); full = Q["rolls"] - .1 <= at < Q["calm"] - .4 or at >= Q["docs"] - .8
    lay(ch, at, d + .5, 700 + 700 * lift, .36 + .10 * lift, .25, .5)
    for s, o in ((0, 0), (1.5, 12), (2.5, 7)):
        if s * B < left: put(music, sub(root + o - (12 if root + o > 48 else 0), 1.1, 2.0), at + s * B, .26)
    for k in range(8):
        q = at + k * B / 2
        if q >= END - .1: break
        if not full and k % 2 and bar < 3: continue
        n = (ch[0], ch[2], ch[3], ch[1] + 12, ch[2], ch[3], ch[0] + 12, ch[3])[k]
        put(music, keys(n + 12, 1.9, .8 + .3 * lift), q + (.014 if k % 2 else 0), (.105 if k % 2 else .135), (-.4, .3, -.2, .45)[k % 4])
    if full:
        for b in range(4):
            q = at + b * B
            if q > END - .3: break
            if b % 2 == 0: put(drums, soft_kick(), q, .44)
            if b == 2: put(drums, soft_kick(), q + B * .5, .18)
            put(drums, brush(), q + B / 2, .06, .2)
            if b % 2: put(drums, brush(.006), q, .10, -.15)

# --- the phone comes between you and the line
put(sfx, whoosh(.85), Q["phone"] - .08, .13, -.3); put(sfx, paper(.8, True, .6), Q["phone"] + .32, .08, .2)
put(sfx, tok(53), Q["land"] - .02, .26, .2)
for k, n in enumerate((77, 81, 84)): put(sfx, ping(n, .9), Q["land"] + .02 + k * .06, .06, .2)

# --- the calculator
for a, n in ((Q["salary"], 12), (Q["years"], 7)):
    for k in range(n): put(sfx, tick(k % 3 != 1), a + .055 * (k + 1) * (1 if n == 12 else 1.27), .030, .3)
put(sfx, tick(), Q["reason"], .05, .3)
put(sfx, click(), Q["press"], .32, .3); put(sfx, ping(84, .5), Q["press"] + .04, .05, .3)
for k in range(16): put(sfx, tick(k % 2 == 0), Q["press"] + .18 + .8 * (k / 16) ** 1.6, .016, .3)


# --- two rolls of paper: every month of wages that unrolls is a note
def opened(at, months, dur):
    """When each fold is passed, using the same curve as the picture."""
    u = np.linspace(0, 1, 4000); x = 3 * u * (1 - u) ** 2 * .25 + 3 * u ** 2 * (1 - u) * .3 + u ** 3; y = 3 * u * (1 - u) ** 2 * .25 + 3 * u ** 2 * (1 - u) + u ** 3
    return [at + dur * float(np.interp(m / months, y, x)) for m in range(1, int(months) + 1)]


put(sfx, whoosh(1.2), Q["rolls"] - .5, .07)
put(sfx, paper(.7, False), Q["offer"], .12, -.2)
for a in opened(Q["offer"], 1.5, .65): put(sfx, tok(60), a, .16, -.2)
put(sfx, paper(2.0, False, 1.4), Q["right"], .17, .1)
scale = (65, 67, 69, 72, 74, 77, 81)
for k, a in enumerate(opened(Q["right"], 7, 2.2)):
    put(sfx, tok(scale[k]), a, .20, -.3 + k * .12); put(sfx, ping(scale[k] + 12, .8), a, .045, -.3 + k * .12)

# --- it all goes back into the phone, and stays there
put(sfx, paper(.8, True), Q["calm"] - .35, .13); put(sfx, whoosh(.8, False), Q["calm"] - .35, .08)
put(sfx, click(), Q["calm"] + .42, .26, .2); put(sfx, tok(65), Q["calm"] + .42, .14, .2)

# --- three sheets, then one turn of the phone
for k, a in enumerate((Q["doc1"], Q["doc2"], Q["doc3"])):
    put(sfx, paper(.75), a - .28, .12, (-.4, 0, .4)[k]); put(sfx, tok((65, 69, 72)[k]), a + .32, .13, (-.4, 0, .4)[k])
put(sfx, whoosh(1.1), Q["turn"] - .1, .11); put(sfx, paper(.8, False), Q["turn"] - .2, .08)

# --- the name
put(sfx, whoosh(.7), END - .62, .10)
put(music, sub(29, 4, .7), END, .42); put(drums, soft_kick(), END, .5)
for k, n in enumerate((53, 60, 65, 69, 72, 76)): put(music, keys(n, 4.4, .9), END + k * .05, .15, -.4 + k * .16)
lay([53, 57, 60, 64, 67], END, T["duration"] - END, 1500, .52, .08, 1.6)
for k, n in enumerate((72, 76, 79, 84, 81, 77, 84)):
    a = END + 1.1 + k * B * .75
    if a < T["duration"] - 1: put(music, keys(n, 2.8, .7), a, .075, (-.35, .3, -.15, .4)[k % 4])
put(sfx, ping(89, 1.0), Q["site"] + .1, .04)

speak(vo, T, "vo")
marks = [0, Q["letter"], Q["strike"], Q["phone"], Q["rolls"], Q["calm"], Q["docs"], Q["turn"], Q["end"], T["duration"]]
finish(music, drums, sfx, vo, marks)
