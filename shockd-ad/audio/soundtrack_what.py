"""Original soundtrack for "Apa itu shockd?": the ad's instruments, a lighter walk.

Reads src/what/timeline.json, so every torn page is heard where it is seen.
Run: npm run sound:what  ->  public/soundtrack-what.wav
"""
import json
from functools import partial
import numpy as np
from synth import *

T = json.load(open(f"{HERE}/../src/what/timeline.json"))
N = int(T["duration"] * SR)
Q, V, B = T["cue"], T["vo"], T["beat"]
music, drums, sfx, vo = (np.zeros((2, N)) for _ in range(4))
lay = partial(strings, music)
TEAR = [Q[f"tear{i}"] for i in range(11)]
said = lambda k, i: V[k]["words"][i][1]


def rip(d=.42):
    """A page torn off its strip: the grains crowd together, then it is free."""
    n = int(d * SR); k = np.linspace(0, 1, n)
    grains = filt((rng.random(n) > .9985 - .0075 * k) * rng.standard_normal(n), "band", [1400, 9500]) * 5
    air = filt(rng.standard_normal(n), "band", [1100, 5200]) * (.25 + .5 * k)
    return (grains + air) * np.minimum(1, k / .12) * np.minimum(1, (1 - k) / .06)


def flap(d=.5):
    """The same page flying away."""
    t = tt(d); return filt(rng.standard_normal(len(t)), "band", [500, 3200]) * (.55 + .45 * np.sin(TAU * 17 * t)) * np.sin(np.pi * np.linspace(0, 1, len(t)) ** .6) ** 1.4


def scratch(d):
    """Pen on paper, in strokes."""
    t = tt(d); return filt(rng.standard_normal(len(t)), "band", [2600, 7800]) * np.abs(np.sin(np.pi * 5.5 * t / d)) ** .7 * env(d, .03, .08)


for i, a in enumerate(TEAR):
    side = .3 if i % 2 else -.1
    put(sfx, rip(), a + .03, .20, side); put(sfx, flap(), a + .40, .10, side); put(sfx, tok(48), a + .02, .10, side)

# --- 1. an ordinary Friday, then three pages that come too fast
START = TEAR[3]
put(music, sub(38, 3.4, .5) * np.minimum(1, tt(3.4) / .5), 0, .15)
lay([50, 57, 60], 0, TEAR[0] + .7, 560, .32, 1.0, 1.0)
for a, n in ((.12, 69), (.12, 57), (1.35, 65)): put(music, keys(n, 3.0, .7), a, .09, (n % 5 - 2) * .15)
lay([46, 53, 57, 62], TEAR[0], TEAR[1] - TEAR[0] + .3, 620, .38, .1, .6)
lay([43, 53, 58, 62], TEAR[1], TEAR[2] - TEAR[1] + .3, 660, .38, .1, .6)
lay([45, 55, 58, 62], TEAR[2], START - TEAR[2] + .1, 700, .36, .1, .8)               # left hanging, like the question
for a, root, n in ((TEAR[0], 34, 65), (TEAR[1], 31, 67), (TEAR[2], 33, 70)):
    put(music, sub(root, 2.6, 1.0), a + .02, .34); put(music, keys(n, 2.8, .8), a + .02, .12); put(music, keys(n - 12, 2.8, .6), a + .02, .10)
put(sfx, whoosh(.8), START - .72, .09)

# --- 2. the name starts the clock: a chord for every page, a new page on the beat
F, C, Dm, Bb = (41, [53, 57, 60, 64]), (36, [55, 60, 64, 67]), (38, [53, 57, 60, 65]), (34, [53, 58, 62, 65])
Gm, Am, Csus = (43, [55, 58, 62, 65]), (45, [55, 60, 64, 69]), (36, [55, 60, 65, 67])
HUSH, WAKE, END = V["hr1"]["at"] - .3, Q["means"], TEAR[10]
ROOM = TEAR[9]
PLAN = [(TEAR[3], [F, C]), (TEAR[4], [Bb, Dm]), (HUSH, [Gm, Csus]), (WAKE, [F, Bb]), (TEAR[5], [Dm, C, Bb]), (TEAR[6], [F, C, Bb]),
        (TEAR[7], [Bb, C, Dm]), (TEAR[8], [F, Bb]), (Q["phone"], [C, Dm, Am]), (ROOM, [Bb, F, Gm, Csus]), (END, [])]
grid = lambda t: START + round((t - START) / (B / 2)) * B / 2
for (a, chords), (z, _) in zip(PLAN[:-1], PLAN[1:]):
    a, z = grid(a), grid(z)
    beats = round((z - a) / B * 2) / 2; bars = max(1, round(beats / 4))
    hush = abs(a - grid(HUSH)) < .01; room = a >= grid(ROOM) - .01; full = a >= grid(WAKE) - .01 and not room
    lift = min(1, max(0, (a - START) / 24))
    for bar in range(bars):
        at = a + bar * 4 * B; stop = z if bar == bars - 1 else at + 4 * B
        root, ch = chords[min(bar, len(chords) - 1)] if bars <= len(chords) else chords[bar % len(chords)]
        lay(ch, at, stop - at + .45, (560 if hush else 760) + 600 * lift, .40 if hush else .36 + .08 * lift, .5 if hush else .2, .5)
        put(music, sub(root - (12 if root > 40 else 0), min(3.2, stop - at + .4), .9), at, .30)
        for h in range(int(round((stop - at) / B * 2))):
            q = at + h * B / 2; k = h % 8
            if hush:
                if k == 0: put(music, keys(ch[2] + 12, 3, .6), q, .08, .2)
                continue
            if room and k % 2: continue
            n = (ch[0], ch[2], ch[1] + 12, ch[3], ch[2], ch[1] + 12, ch[3], ch[2] + 12)[k]
            put(music, keys(n + 12, 1.9, .8 + .3 * lift), q + (.012 if k % 2 else 0), .10 if k % 2 else .13, (-.4, .3, -.2, .45)[k % 4])
            if k in (3, 5) and full: put(music, sub(root + (0 if k == 3 else 7) - (12 if root > 40 else 0), .9, 2.4), q, .20)
            if room: continue
            if h % 4 == 0: put(drums, soft_kick(), q, .42 if full else .28)
            if full:
                if h % 8 == 5: put(drums, soft_kick(), q, .16)
                put(drums, brush(.006 if h % 4 == 2 else .02), q, .10 if h % 4 == 2 else .045, -.15 if h % 4 == 2 else .2)
for k, n in enumerate((77, 81, 84, 89)): put(sfx, ping(n, 1.1), START + .14 + k * .07, .05, .2)          # the bolt in the logo

# --- 3. what is on each page
put(sfx, ping(70, .8), Q["means"], .05, .2)
put(sfx, whoosh(.4), Q["reply"] - .12, .05, .2); put(sfx, tok(65), Q["reply"] + .10, .16, .2); put(sfx, ping(81, .7), Q["reply"] + .12, .045, .2)
for k, c in enumerate(("sum1", "sum2", "sum3")): put(sfx, tok((65, 69, 72)[k]), Q[c], .17, .3); put(sfx, tick(k % 2 == 0), Q[c], .035, .3)
for k in range(14): put(sfx, tick(k % 2 == 0), Q["total"] + .55 * (k / 14) ** 1.5, .016, .3)
for k, n in enumerate((72, 77, 84)): put(sfx, ping(n, 1.0), Q["total"] + .05 + k * .06, .055, .3)
for k in range(6): put(sfx, paper(.13, k % 2 == 0, .4), Q["write"] + k * .19, .035, .2)
put(sfx, scratch(.95), Q["sign"], .10, .35); put(sfx, tok(60), Q["sign"] + 1.02, .08, .4)
MONTHS = [Q["deal"] + k * B / 2 for k in range(4)] + [Q["lean2"] + k * B / 2 for k in range(2)]
put(sfx, click(), Q["lean2"] - .22, .26, .3)
for k, a in enumerate(MONTHS):
    pan = -.6 + k * .24
    put(sfx, paper(.34), a - .24, .10, pan); put(sfx, tok((60, 65, 67, 69, 72, 77)[k]), a + .06, .22, pan)
    if k > 3: put(sfx, ping((84, 89)[k - 4], .9), a + .07, .05, pan)
put(sfx, paper(.8, False), TEAR[8] + .05, .08, -.4)
for k in range(8): put(sfx, tok((57, 60, 62, 65, 67, 69, 72, 77)[k]), Q["tidy"] + .28 + k * .055, .09, .3)
put(sfx, whoosh(1.1), Q["phone"] - .4, .10, .1)
for k in range(6): put(sfx, tick(k % 2 == 0), said("n11", 0) - .05 + k * .10, .035, .3)
put(sfx, ping(84, .8), said("n11", 2), .05, .3)
put(sfx, whoosh(1.0, False), ROOM - .7, .08)
for k in range(5): put(sfx, paper(.6), Q["notes"] - .22 + k * .16, .075, (-.6, .6, -.6, .6, -.5)[k])
for k in range(16): put(sfx, tick(False), said("n10", 2) + .9 * k / 16, .012, .2)

# --- 4. the name again, and room to breathe
put(sfx, whoosh(.7), END - .62, .09)
put(music, sub(29, 4, .7), END, .42); put(drums, soft_kick(), END, .46)
for k, n in enumerate((53, 60, 65, 69, 72, 76)): put(music, keys(n, 4.4, .9), END + k * .05, .14, -.4 + k * .16)
half = END + 4 * B
lay([53, 57, 60, 64, 67], END, 4 * B + .5, 1400, .48, .08, .8); lay([53, 58, 62, 65], half, 4 * B + .5, 1300, .42, .3, .8)
put(music, sub(34, 3, .8), half, .30)
last = half + 4 * B
lay([53, 57, 60, 64, 67], last, max(1.2, T["duration"] - last), 1300, .44, .3, 1.4); put(music, sub(29, 3.4, .7), last, .32)
for k, n in enumerate((72, 76, 79, 84, 82, 77, 74, 77, 81, 84, 88)):
    a = END + 2 * B + k * B * .75
    if a < T["duration"] - 1: put(music, keys(n, 2.8, .7), a, .08, (-.35, .3, -.15, .4)[k % 4])
put(sfx, ping(89, 1.0), Q["site"] + .1, .04)

speak(vo, T, "vo-what")
finish(music, drums, sfx, vo, [0, TEAR[0], START, HUSH, WAKE, TEAR[5], TEAR[6], TEAR[7], TEAR[8], Q["phone"], ROOM, END, T["duration"]], level=.80)
