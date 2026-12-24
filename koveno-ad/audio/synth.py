"""Instruments, voice and mix helpers shared by the Koveno soundtracks."""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rng = np.random.default_rng(12)


def hz(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def put(bus, x, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = bus.shape[1]
    if i >= n: return
    x = x[: n - i]
    bus[0, i:i + len(x)] += x * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
    bus[1, i:i + len(x)] += x * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


def saw(f, d, ph=0.0):
    p = (tt(d) * f + ph) % 1.0
    return 2 * p - 1


def env(d, a, r):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, (d - t) / max(r, 1e-4)))


def pad(notes, d, cut=1400):
    L, R = np.zeros(int(d * SR)), np.zeros(int(d * SR))
    for n in notes:
        for det in (-0.09, -0.03, 0.04, 0.1):
            s = saw(hz(n + det), d, rng.random())
            L += s * (0.6 if det < 0 else 0.4); R += s * (0.4 if det < 0 else 0.6)
    e = env(d, 0.12, 0.25)
    return np.stack([filt(L, "low", cut) * e, filt(R, "low", cut) * e]) / (len(notes) * 4)


def pluck(n, d=0.5):
    t = tt(d); f = hz(n)
    mod = np.sin(2 * np.pi * f * 2 * t) * 1.6 * np.exp(-t * 14)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 7) * np.minimum(1, t / 0.003)


def bass(n, d):
    t = tt(d); f = hz(n)
    x = 0.8 * np.sin(2 * np.pi * f * t) + 0.35 * filt(saw(f, d), "low", 420)
    return x * env(d, 0.008, 0.05)


def kick():
    t = tt(0.38)
    ph = 2 * np.pi * np.cumsum(46 + 120 * np.exp(-t * 34)) / SR
    return np.sin(ph) * np.exp(-t * 9) + 0.25 * rng.standard_normal(len(t)) * np.exp(-t * 400)


def clap():
    t = tt(0.24); n = filt(rng.standard_normal(len(t)), "band", [1100, 5200])
    e = sum(np.where(t > o, np.exp(-(t - o) * k), 0) for o, k in ((0, 160), (0.011, 160), (0.023, 26)))
    return n * e


def hat(o=False):
    t = tt(0.16 if o else 0.05)
    return filt(rng.standard_normal(len(t)), "high", 8200) * np.exp(-t * (22 if o else 85))


def tick(hi=True):
    t = tt(0.07); f = 2350 if hi else 1750
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 95)


def ping(n, d=0.35):
    t = tt(d); f = hz(n)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 20)) * np.exp(-t * 13)


def click():
    t = tt(0.05)
    return filt(rng.standard_normal(len(t)), "band", [1500, 6000]) * np.exp(-t * 160) + 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 90)


def whoosh(d, up=True):
    n = rng.standard_normal(int(d * SR)); k = np.linspace(0, 1, len(n))
    lo, hi = filt(n, "low", 700), filt(n, "band", [1200, 6500])
    x = lo * (1 - k) + hi * k if up else hi * (1 - k) + lo * k
    return x * np.sin(np.pi * k ** (1.6 if up else 0.6)) ** 1.5


def speak(bus, T, folder):
    """Lays the voice-over lines down at the times in the timeline."""
    for k, v in T["vo"].items():
        sr, x = wavfile.read(f"{HERE}/{folder}/{k}.wav"); x = x.astype(np.float64) / 32768 if x.dtype == np.int16 else x.astype(np.float64)
        x = resample_poly(x, SR, sr); x = filt(x, "high", 85)
        x = x + 0.22 * filt(x, "high", 3800)                                   # a little air
        lvl = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)); x = np.tanh(x * 0.17 / lvl * 1.25) / 1.1
        put(bus, x, v["at"], 1.0)


def follow(x, a, r):
    x = np.abs(x).max(0); n = len(x); s = x[: n // 48 * 48].reshape(-1, 48).max(1); o = np.zeros_like(s); y = 0.0
    ca, cr = np.exp(-1 / (a * 1000)), np.exp(-1 / (r * 1000))
    for j, v in enumerate(s): y = max(v, y * cr) if v < y else v + (y - v) * ca; o[j] = y
    return np.interp(np.arange(n), np.arange(len(o)) * 48, o)
