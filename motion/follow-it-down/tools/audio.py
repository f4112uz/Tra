"""Synthesised soundtrack for Follow It Down. Written into a circular 60 s buffer, so tails wrap and the loop is seamless.
Depth is audible: each landmark's sonar ping is lower than the last, and the music loses its treble on the way down.
usage: audio.py out.wav <drive dB> [--stems]"""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR, T = 48000, 60.0; N = int(SR*T); BEAT = .75; BAR = 3.0; E8 = BEAT/2
rng = np.random.default_rng(8); tau = 2*np.pi
tt = lambda d: np.arange(int(d*SR))/SR
mtof = lambda m: 440*2**((m-69)/12)
seg = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)
ss = lambda x: x*x*(3-2*x)
# loudness of the dive, by hand: (seconds, gain)
LIFT = ((0, 1.1), (1.2, 1.0), (2.8, .95), (4.2, 1.05), (5.4, .85), (8.4, .78), (9.2, .95), (10, .76), (13.3, .92), (14.3, .70), (17.3, .88), (18, .92), (20.5, .72), (21.5, .62), (23.2, .80), (23.95, .90), (24.06, 1.0), (24.085, 1.75), (24.6, 1.35), (25.4, .85), (26.3, 1.0), (29.5, .95), (31, .72), (34.5, .70), (35.4, .85), (36.2, .62), (38.5, .70), (39.6, 1.05), (41.4, .75), (42, .85), (44.7, .95), (45.3, .8), (47.9, .75), (47.996, .8), (48.0, 1.75), (48.6, 1.3), (49.3, .95), (52, .82), (54, .85), (56.6, 1.0), (56.95, 1.1), (58.4, .80), (59.15, .72), (59.2, .95), (60, 1.1))
class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def add(s, sig, t0, g=1.0, pan=0.0):
        if sig.ndim == 1:
            a = (pan+1)*np.pi/4; sig = np.stack([sig*np.cos(a), sig*np.sin(a)], 1)*1.2
        i = int(round(t0*SR)) % N; j = (np.arange(len(sig))+i) % N; np.add.at(s.b, j, sig*g) if len(sig) > N else s.b.__setitem__(j, s.b[j]+sig*g)
music, sfx, wet = Bus(), Bus(), Bus()
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def env(n, a, r): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/r)
def fade(x, a=.004, b=.02):
    n = len(x); e = np.ones(n); i, j = max(1, int(a*SR)), max(1, int(b*SR)); e[:i] = np.linspace(0, 1, i); e[-j:] *= np.linspace(1, 0, j); return x*(e if x.ndim == 1 else e[:, None])
def sweep(d, f, width=.8, amp=None):
    n = int(d*SR); u = np.linspace(0, 1, n); fc = np.broadcast_to(f(u) if callable(f) else f, n); out = np.zeros((n, 2)); fr = np.fft.rfftfreq(n, 1/SR)
    for c in (0, 1):
        X = np.fft.rfft(rng.standard_normal(n))
        for b in np.arange(np.log2(40), np.log2(16000), .33):
            g = np.exp(-.5*((np.log2(fc)-b)/width)**2)
            if g.max() < .01: continue
            y = np.fft.irfft(X*np.exp(-.5*((np.log2(np.maximum(fr, 1))-b)/.2)**2), n); out[:, c] += y/(y.std()+1e-9)*g*.25
    if amp is not None: out *= amp(u)[:, None]
    return fade(out)
def tone(d, f0, f1, k, a=.002, r=.1, drive=1.0): t = tt(d); f = f1+(f0-f1)*np.exp(-t*k); return np.tanh(np.sin(tau*np.cumsum(f)/SR)*env(len(t), a, r)*drive)/np.tanh(drive)
def whoosh(t0, d, lo, hi, g, pan=(0, 0), pk=.6, w=.7):
    x = sweep(d, lambda u: lo*(hi/lo)**ss(np.clip(u/pk, 0, 1))*np.where(u > pk, .45**((u-pk)/(1-pk)), 1), w, lambda u: np.where(u < pk, (u/pk)**2.2, np.exp(-(u-pk)*5/(1-pk)))); p = np.linspace(*pan, len(x)); x[:, 0] *= np.sqrt(np.clip(1-p, 0, 2)); x[:, 1] *= np.sqrt(np.clip(1+p, 0, 2)); sfx.add(x, t0, g); wet.add(x, t0, g*.3)
def boom(t0, g, f=36, d=2.6, sweep0=130): x = tone(d, sweep0, f, 9, .003, d*.24, 2.2); n = filt(rng.standard_normal(len(x)), 'lowpass', 900)*env(len(x), .001, .06); sfx.add(x+n*.5, t0, g); wet.add(x+n, t0, g*.45)
def reverse(t0, end, g, f=5000, p=3.2): sfx.add(sweep(end-t0, lambda u: 500*(f/500)**u, 1.2, lambda u: u**p*np.where(u > .988, (1-u)/.012, 1)), t0, g)
def click(t0, g, f=2100, pan=0): t = tt(.05); x = (np.sin(tau*f*t)*np.exp(-t/.004)+filt(rng.standard_normal(len(t)), 'highpass', 1800)*np.exp(-t/.0025)+.7*np.sin(tau*340*t)*np.exp(-t/.010)); sfx.add(x, t0, g, pan); wet.add(x, t0, g*.3, pan)
ks = lambda f, d, br=.5: _ks(f, d, br)
def _ks(f, d, br):  # damped string for low, tense plucks
    n = int(d*SR); t = np.arange(n)/SR; x = sum(np.sin(tau*f*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*(1.6+h*1.5/br))/h for h in range(1, 14)); return fade(x*np.minimum(1, t/.002), .001, .05)

def pad(notes, t0, d, cut, g, att=.4, rel=.9, trem=0):
    n = int((d+rel)*SR); t = np.arange(n)/SR; out = np.zeros((n, 2)); e = ss(np.clip(t/att, 0, 1))*np.where(t < d, 1, np.exp(-(t-d)/(rel*.28))); lfo = 1+.0018*np.sin(tau*4.3*t)
    for m in notes:
        for det, pan in ((-.08, -.8), (0, 0), (.08, .8)):
            f = mtof(m+det+rng.normal(0, .012)); ph = tau*np.cumsum(f*lfo)/SR+rng.uniform(0, tau); s = np.zeros(n)
            for h in range(1, 15):
                if f*h > cut*3.2: break
                s += np.sin(ph*h)/h**1.1/np.sqrt(1+(f*h/cut)**4)
            a = (pan+1)*np.pi/4; out[:, 0] += s*np.cos(a); out[:, 1] += s*np.sin(a)
    if trem: out *= (1-trem*(.5+.5*np.sin(tau*t/(BEAT/6))))[:, None]
    out = fade(out*e[:, None]/len(notes)**.6); music.add(out, t0, g*.17); wet.add(out, t0, g*.07)

def sub(m, t0, d, g): t = tt(d); f = mtof(m); music.add(fade(np.tanh(1.6*(np.sin(tau*f*t)+.4*np.sin(tau*2*f*t)+.2*np.sin(tau*3*f*t)))*np.minimum(1, t/.02)*np.exp(-t/(d*.8)), .004, .05), t0, g)
def bell(m, t0, g, pan=0, r=.9): t = tt(r*3.2); f = mtof(m); x = fade(np.sin(tau*f*t)*np.exp(-t/r)+.4*np.sin(tau*f*2.76*t)*np.exp(-t/(r*.35))+.18*np.sin(tau*f*5.4*t)*np.exp(-t/(r*.14)), .001, .1); music.add(x, t0, g, pan); wet.add(x, t0, g*.6, -pan)
def keys(m, t0, g, pan=0, d=2.6): x = _ks(mtof(m), d, .9); x = filt(x, 'lowpass', 2600, 1); music.add(x, t0, g, pan); wet.add(x, t0, g*.7, -pan)

# ---------------------------------------------------------------- the dive itself (mirrors src/timeline.js)
STOPS = [(0, 3.0), (5.3, 8.4), (9.9, 12.5), (14.2, 16.7), (18.0, 20.3), (21.3, 24.9), (26.0, 29.8), (31.1, 34.7), (36.1, 38.7), (39.6, 41.7), (45, 56.8)]
R = 1000; tg = np.arange(int(T*R)+1)/R; v = np.where(tg < 45, 46.0, 0)
for k in range(10): a, b = STOPS[k][1], STOPS[k+1][0]; m = (tg > a) & (tg < b); v[m] += 2700*(2.1 if k == 9 else 1)/(b-a)*2*np.sin(np.pi*(tg[m]-a)/(b-a))**2
v *= np.where(tg < 45, 1-ss(seg(tg, 44.6, 45)), 0); Sx = np.concatenate([[0], np.cumsum((v[1:]+v[:-1])/2/R)]); BOT = Sx[45*R]; up = tg > 56.8; Sx[up] = np.where(tg[up] < 59.25, BOT+(-34.5-BOT)*ss(seg(tg[up], 56.8, 59.25)**1.15), 46*(tg[up]-60))
back = lambda s: np.interp(s, Sx[:45*R], tg[:45*R])                                    # which moment of the dive a scroll position belongs to

# ---------------------------------------------------------------- water
def bed(t0, d, f, w, g, a=.1, b=.1, lfo=None): x = sweep(d, lambda u: f*(1+.12*np.sin(tau*u*d*.23)), w, lambda u: ss(np.clip(u/a, 0, 1))*ss(np.clip((1-u)/b, 0, 1))*(1 if lfo is None else lfo(u*d))); sfx.add(x, t0, g)
bed(59.0, 8.5, 620, .9, .16, .08, .5, lambda t: .75+.25*np.sin(tau*.33*t)); bed(3.0, 16.0, 210, .7, .16, .2, .4); bed(14, 32, 85, .6, .22, .3, .06); bed(35.5, 10.2, 52, .4, .30, .4, .05)
def bubble(t0, f, g, pan): d = .05+30/f; t = tt(d); x = np.sin(tau*np.cumsum(f*(1+1.1*(t/d)**2))/SR)*np.sin(np.pi*np.clip(t/d, 0, 1)**.45)*np.exp(-t/(d*.45)); sfx.add(x, t0, g, pan); wet.add(x, t0, g*.35, -pan)
def bubbles(t0, d, n, f0, f1, g, k=1.6):
    for _ in range(n): u = rng.uniform(0, 1)**k; bubble(t0+u*d, np.exp(rng.uniform(np.log(f0), np.log(f1))), g*rng.uniform(.3, 1)*(1-.6*u), rng.uniform(-.8, .8))
def crinkle(t0, d, g, dens, lo=2200, hi=9500, pan=0):                                     # thin plastic: a power-law crackle of tiny snaps
    n = int((d+.1)*SR); x = np.zeros((n, 2)); m = int(d*300*dens); u = rng.uniform(0, 1, m*3); keep = rng.uniform(0, 1, m*3) < np.sin(np.pi*u)**.7*(.35+.65*np.sin(tau*u*d*1.9+rng.uniform(0, 6))**2)
    for q in u[keep]:
        l = int(rng.uniform(.0006, .006)*SR); i = int(q*d*SR); s = rng.standard_normal(l)*np.exp(-np.arange(l)/l*4)*min(4, rng.pareto(1.7)+.15); p = np.clip(pan+rng.uniform(-.5, .5), -1, 1); x[i:i+l, 0] += s*np.sqrt((1-p)/2); x[i:i+l, 1] += s*np.sqrt((1+p)/2)
    x = filt(x, 'bandpass', [lo, hi]); sfx.add(x, t0, g); wet.add(x, t0, g*.18)
# splash: heard at the end of the climb, ringing on over the first frame
n = int(1.5*SR); t = np.arange(n)/SR; sp = sweep(1.5, lambda u: 5200*(.07**np.clip(u*1.7, 0, 1)), 1.3, lambda u: np.minimum(1, u/.012)*np.exp(-u*5.2)); sfx.add(sp, 59.17, .24); wet.add(sp, 59.17, .14); boom(59.18, .32, 44, 1.4, 160)
bubbles(59.25, 3.4, 120, 260, 2100, .13); bubbles(2.6, 3.0, 26, 300, 1500, .06)

# ---------------------------------------------------------------- one ping per landmark, stepping down the scale
PING = [(5.3, 86), (9.9, 83), (14.2, 81), (18.0, 78), (21.3, 74), (26.0, 71), (31.1, 69), (36.1, 66), (39.6, 62), (45.0, 57)]
def ping(m, t0, g, r=.55, echo=3):
    f = mtof(m); t = tt(r*5); x = np.sin(tau*f*t+.35*np.sin(tau*f*2*t)*np.exp(-t/.05))*np.minimum(1, t/.003)*np.exp(-t/r)
    for e in range(echo): sfx.add(x, t0+e*.42, g*.34**e, (0, -.7, .7)[e % 3]); wet.add(x, t0+e*.42, g*.9*.34**e, (0, .7, -.7)[e % 3])
for t0, m in PING: ping(m, t0+.12 if t0 < 45 else 45.9, .26 if t0 < 45 else .20, .55 if t0 < 45 else .8, 3 if t0 < 45 else 4)
for t0, m in PING[:9]:                                                                  # and back up again, all in two seconds
    s = np.interp(t0+.3, tg, Sx); i = np.argmax((tg > 56.8) & (Sx <= s)); ping(m+12, tg[i], .16, .16, 2); whoosh(tg[i]-.10, .32, 400, 3800, .20, (-.8, .8), .4, .8)
# the ruler: a tick each time a long mark goes by
mk = np.floor(Sx/480); idx = np.nonzero(np.diff(mk))[0]
last = -1
for i in idx:
    t0 = tg[i]
    if t0-last < .030 or t0 > 59.3: continue
    last = t0; click(t0, np.interp(abs(v[i]) if t0 < 56 else 9000, [0, 2600, 9000], [.02, .055, .07]), 1700+(1100 if t0 > 56 else 0), .35)

# ---------------------------------------------------------------- harmony: bright D major that loses its light, one step at a time
pad([38, 50, 57, 61, 64, 66, 69], -.7, 3.6, 2200, 1.15, .7, .5)                          # Dmaj9: sun through water
pad([35, 47, 54, 57, 61, 62, 66], 3.0, 2.9, 1700, 1.1, .3, .5); pad([31, 43, 50, 54, 57, 62], 6.0, 3.0, 1700, 1.1, .4, .5)
pad([42, 49, 52, 57, 61, 64], 9.0, 3.1, 1300, 1.05, .5, .5); pad([40, 47, 55, 59, 62, 66], 12.1, 2.9, 1100, 1.05, .5, .5); pad([33, 45, 52, 55, 59], 15.0, 2.9, 850, 1.0, .5, .5)
pad([34, 46, 53, 57, 62, 64, 69], 18.0, 3.1, 1500, 1.15, .6, .7)                         # Bbmaj7#11: everything glows
pad([26, 38, 45, 51], 21.2, 2.8, 420, 1.1, .5, .02, .25); pad([62, 63, 68], 22.2, 1.78, 900, .5, 1.2, .02, .6)  # a semitone: something is wrong
pad([26, 38, 45, 50], 25.7, 4.6, 380, 1.45, 1.0, 1.0); pad([53, 57, 60], 27.0, 2.6, 600, .55, 1.0, .8)          # the whale
pad([24, 36, 43, 48, 52], 31.0, 4.0, 480, .95, .6, .7)                                   # the wreck
pad([23, 35, 42, 50], 35.4, 4.0, 340, 1.2, .8, .6); pad([22, 34, 41, 53, 58], 39.4, 2.4, 620, 1.35, .4, .5)     # trench, mountain
pad([21, 33, 40, 45, 46], 41.8, 3.1, 460, 1.25, 1.4, .05, .3)
pad([35, 47, 54, 62, 66, 73], 49.05, 2.3, 1500, .95, .5, .6); pad([31, 43, 50, 55, 59, 66], 51.4, 2.7, 1500, 1.0, .5, .5)
pad([28, 40, 47, 55, 59, 66], 54.15, 1.55, 1500, 1.05, .4, .3); pad([33, 45, 52, 57, 59, 64], 55.65, 1.25, 1800, 1.15, .3, .1)
# the four-note figure: music box on the way in, a bare piano once we know what it was
FIG = [(0, 81), (BEAT, 78), (2*BEAT, 76), (3*BEAT, 74)]
for o, m in FIG: bell(m, .0+o, .10, -.3+.2*o, .8); bell(m-3 if m != 76 else 73, 3.0+o, .085, .3-.2*o, .8)
for i, m in enumerate((79, 74, 78, 71, 74, 69, 73, 66)): bell(m, 6.0+i*E8, .06, .4*(-1)**i, .6)
for i, m in enumerate((76, 73, 69, 64, 73, 69, 66, 61)): bell(m, 9.1+i*E8, .048, .4*(-1)**i, .6)
for i, m in enumerate((74, 71, 67, 62, 71, 66)): bell(m, 12.3+i*E8, .042, .4*(-1)**i, .6)
for i, m in enumerate((81, 76, 86, 81, 77, 88, 84, 81, 93, 88, 84, 76)): bell(m, 18.0+i*E8*.62, .055*(1-.03*i), .6*(-1)**i, .9)
for t0, m, g in ((49.05, 78, .30), (49.8, 74, .27), (50.55, 73, .27), (51.4, 71, .30), (52.15, 74, .26), (52.9, 71, .25), (53.65, 69, .25), (54.2, 67, .28), (54.95, 71, .26), (55.7, 69, .28), (56.25, 73, .27)): keys(m, t0, g, .1); keys(m-12, t0+.01, g*.4, -.2)
for t0, m in ((49.05, 35), (51.4, 31), (54.2, 28), (55.7, 33)): sub(m, t0, 2.2, .26); keys(m+12, t0, .30, 0, 3)
for i in range(8): sub((38, 38, 35, 35, 31, 31, 42, 40)[i], i*1.5, 1.4, .17)
for t0, m in ((13.5, 28), (15.0, 33), (16.5, 33), (18.0, 34), (19.5, 34)): sub(m, t0, 1.4, .20)

# ---------------------------------------------------------------- the ones we pass
crinkle(.6, 1.6, .030, .3); crinkle(6.85, 1.2, .085, .8, pan=.25); crinkle(12.9, .8, .025, .3); crinkle(29.9, .8, .04, .4); crinkle(41.9, 1.8, .04, .4)   # turtle nibbles; the clue nobody notices
def breath(t0, d, g, inhale):
    e = lambda u: np.sin(np.pi*np.clip(u, 0, 1)**(1.3 if inhale else .5))**1.3; x = sum(sweep(d, lambda u, f=f: f*(1+(.25 if inhale else -.2)*u), .2, e)*a for f, a in ((700, .6), (1700, 1), (3600, .7 if inhale else .3))); sfx.add(x, t0, g, ); wet.add(x, t0, g*.15)
breath(10.0, .75, .20, True); breath(10.95, .9, .09, False); bubbles(10.95, 1.1, 34, 180, 900, .16, 1.1); breath(12.15, .6, .16, True); bubbles(12.8, .8, 16, 200, 900, .10, 1.1)
t = tt(2.2); glass = sum(np.sin(tau*mtof(m)*t+i)*(1+.2*np.sin(tau*(3+i)*t)) for i, m in enumerate((90, 93, 97)))*np.sin(np.pi*t/2.2)**2; music.add(glass, 14.3, .010); wet.add(glass, 14.3, .02)
for i in range(16): t0 = 17.7+i*.17+rng.uniform(-.05, .05); f = mtof(rng.choice([86, 89, 93, 98, 101, 105])); t = tt(.5); x = np.sin(tau*f*t)*np.sin(np.pi*np.clip(t/.5, 0, 1)**.6)**2; sfx.add(x, t0, .020, rng.uniform(-.9, .9)); wet.add(x, t0, .05)
# anglerfish
t = tt(2.5); sfx.add(fade(np.sin(tau*(1480+10*np.sin(tau*5*t))*t)*ss(seg(t, 0, 1.8))*(.7+.3*np.sin(tau*7*t)), .01, .02), 21.6, .020, .4)
for i, t0 in enumerate((21.75, 22.5, 23.1, 23.5, 23.78)): sfx.add(tone(.42, 95, 40, 24, .004, .10, 2.2), t0, .30+.06*i); sfx.add(tone(.36, 105, 46, 26, .004, .07, 2), t0+.16-.02*i, .18+.05*i)
def groan(t0, d, f, g, pan, bend=.07): t = tt(d); w = f*(1+bend*np.sin(tau*.9*t+1)+.03*np.sin(tau*2.3*t)); ph = np.cumsum(w)/SR; x = sum(np.sin(tau*ph*k+k*k)/k**.8 for k in (1, 2.02, 2.97, 4.11, 5.43, 6.8))*np.sin(np.pi*t/d)**1.4; x = np.tanh(x*(1+.6*np.sin(tau*17*t)*np.sin(np.pi*t/d))); sfx.add(x, t0, g, pan); wet.add(x, t0, g*1.1, -pan)
groan(23.2, .75, 64, .16, .4, .2); reverse(22.9, 23.96, .42, 3500); whoosh(23.55, .62, 90, 2400, .60, (.6, 0), .70, .9)
def snap(t0, g):                                                                         # teeth
    for i, dt in enumerate((0, .008, .019, .033)): click(t0+dt, g*(1-.2*i), 900+500*i, .3*(-1)**i)
    x = tt(.4); sfx.add(filt(rng.standard_normal(len(x)), 'bandpass', [500, 4500])*np.exp(-x/.030), t0, g*.8); wet.add(filt(rng.standard_normal(len(x)), 'bandpass', [500, 4500])*np.exp(-x/.05), t0, g*.5)
boom(24.09, 1.05, 32, 2.4, 170); snap(24.09, .80)
t = tt(.10); sfx.add(np.sign(np.sin(tau*118*t))*filt(rng.standard_normal(len(t)), 'highpass', 1500)*np.exp(-t/.04), 24.28, .20)
# sperm whale: the mass of it, and a real coda rhythm (one, one, three quick)
whoosh(25.9, 3.9, 60, 260, .42, (.5, .1), .5, .7); groan(27.2, 2.2, 41, .15, .4, .12); boom(26.35, .42, 30, 3.0, 70)
def wclick(t0, g, p):
    x = tt(.16); y = np.zeros(len(x))
    for k in range(4): i = int(k*.0062*SR); y[i:] += (np.exp(-(x[:len(x)-i])/.0011)*np.sin(tau*2300*x[:len(x)-i])+.6*np.exp(-x[:len(x)-i]/.006)*np.sin(tau*420*x[:len(x)-i]))*.55**k
    sfx.add(y, t0, g, p); wet.add(y, t0, g*1.5, -p)
for c0, g in ((26.5, .42), (27.95, .60), (29.25, .34)):
    for dt in (0, .26, .52, .64, .76): wclick(c0+dt, g, .35)
# Titanic: steel, and a drowned music box still playing the hymn (Bethany, 1856)
groan(30.9, 1.5, 88, .085, .6); groan(33.2, 1.6, 62, .10, .3); groan(34.6, 1.1, 118, .06, -.3)
t0 = 31.35
for m, d in ((76, .62), (74, .31), (72, .46), (72, .31), (69, .46), (69, .72), (67, .3)):
    t = tt(2.2); f = mtof(m)*(1+.006*np.sin(tau*.8*(t+t0))); x = np.sin(tau*np.cumsum(f)/SR)*np.exp(-t/.55)+.3*np.sin(tau*np.cumsum(f*3.01)/SR)*np.exp(-t/.16); music.add(fade(x, .002, .1), t0, .085, .15); wet.add(x, t0, .15, -.2); t0 += d
# snailfish: small, unbothered
for dt, m in ((0, 78), (.375, 83), (.56, 81), (1.125, 78), (1.5, 74), (1.69, 78)): bell(m, 36.5+dt, .055, .35, .5)
for i in range(7): bubble(36.6+i*.31, 700+90*i, .07, .5)
# upside-down mountain
boom(39.62, .40, 27.5, 3.0, 80); whoosh(38.75, 1.1, 60, 420, .36, (0, 0), .8, .8)
# the squeeze
for t0, f, g, p in ((41.95, 146, .16, -.6), (42.7, 98, .16, .6), (43.35, 172, .17, -.2), (43.9, 121, .18, .5), (44.3, 205, .17, -.5)): groan(t0, .95, f, g, p, .16)
for i, t0 in enumerate((42.0, 42.75, 43.5, 44.1, 44.55)): sfx.add(tone(.5, 88, 34, 22, .004, .13, 2.4), t0, .42+.06*i); sfx.add(tone(.4, 96, 38, 24, .004, .09, 2), t0+.19, .26+.04*i)
for t0 in (43.05, 43.6, 44.02, 44.38, 44.62, 44.8): click(t0, .22, 520+rng.uniform(0, 600), rng.uniform(-.7, .7))
reverse(43.4, 44.86, .30, 2200)
# touchdown: almost nothing
x = tone(1.4, 62, 34, 9, .012, .26, 1.4); sfx.add(x, 45.5, .30); wet.add(x, 45.5, .3); bed(45.4, 2.8, 900, .8, .030, .05, .7); bed(45.2, 3.0, 48, .4, .16, .3, .1)
# lights
def relay(t0, g): click(t0, g, 620); click(t0+.013, g*.7, 1500); sfx.add(tone(.5, 210, 58, 38, .001, .10, 2.6), t0, g*.95); wet.add(tone(.5, 210, 58, 38, .001, .10, 2.6), t0, g*.8)
relay(48.0, 1.0); relay(48.15, .85); boom(48.0, .55, 40, 2.0, 120)
t = tt(8.9); hum = sum(np.sin(tau*60*h*t+h)*a for h, a in ((1, .5), (2, 1), (3, .25), (4, .45), (6, .3), (8, .12)))*ss(seg(t, 0, .12))*(1-ss(seg(t, 8.4, 8.9)))*(1-.55*ss(seg(t, .8, 2.4))); sfx.add(hum, 48.0, .035)
crinkle(48.62, 1.95, .40, 1.5); crinkle(50.4, .9, .15, .8); whoosh(48.75, 1.4, 160, 900, .28, (-.4, .4), .5, .7); x = tone(.7, 80, 40, 14, .006, .14, 1.5); sfx.add(x, 50.33, .34); crinkle(51.6, 5.0, .035, .3)
# one bag, then another, then all of them
for i in range(17): t0 = 54.0+2.5*i/17+.1; crinkle(t0, .35, .05+.010*i, .7, pan=((i*.618) % 1)*1.6-.8); sfx.add(tone(.4, 130, 48, 26, .004, .07, 2), t0, .07+.017*i)
# up
reverse(55.7, 56.95, .38, 5000); boom(56.88, .72, 36, 1.8, 140); whoosh(56.7, 2.65, 120, 6800, .33, (0, 0), .90, 1.1); r = tt(2.4); music.add(fade(sum(np.sin(tau*np.cumsum(mtof(45+q)*2**(2.2*(r/2.4)**1.5))/SR)*(1 if q else .8) for q in (0, 7, 12, 16, 19))*(r/2.4)**1.6*np.where(r > 2.32, (2.4-r)/.08, 1), .01, .02), 56.8, .050)
n = int(2.3*SR); rm = np.cumsum(rng.standard_normal((n, 2)), 0); rm = filt(filt(rm, 'highpass', 32), 'lowpass', 160); rm /= rm.std(); u = np.linspace(0, 1, n); sfx.add(fade(rm*(ss(np.clip(u/.2, 0, 1))*(1-ss(np.clip((u-.8)/.2, 0, 1))))[:, None]), 56.85, .15)
# travel: each drop is a breath of falling water
for k in range(10): a, b = STOPS[k][1], STOPS[k+1][0]; d = b-a; dp = k/9; whoosh(a-.1, d+.5, 900*(.28**dp), 190*(.45**dp), .34 if k else .46, (-.4, .4) if k % 2 else (.4, -.4), .52, .8); x = tt(d); f0 = mtof(62-2.2*k); sfx.add(np.sin(tau*np.cumsum(f0*2**(-ss(x/d)*.9))/SR)*np.sin(np.pi*x/d)**1.6, a, .055)
for t0 in (.27, 5.55, 10.05, 14.3, 18.15, 21.6, 26.2, 31.3, 36.2, 39.7, 42.1, 45.3, 49.05, 51.45, 54.2, 57.3): whoosh(t0-.04, .30, 500, 1900, .07, (-.3, .3), .35, .9)

# ---------------------------------------------------------------- mix
L = int(4.2*SR); t = np.arange(L)/SR; ir = rng.standard_normal((L, 2))*np.exp(-t/.95)[:, None]*np.minimum(1, t/.018)[:, None]; ir = filt(filt(ir, 'lowpass', 4200, 1), 'highpass', 170); ir /= np.sqrt((ir**2).sum(0))
tl = np.arange(N)/SR; hush = 1-.96*ss(seg(tl, 44.80, 44.95))*(1-ss(seg(tl, 45.35, 45.6))); hush = np.minimum(hush, 1-.97*ss(seg(tl, 47.72, 47.86))*(tl < 47.997)); hush = np.minimum(hush, 1-.9*ss(seg(tl, 23.95, 24.0))*(tl < 24.085))
wb = wet.b*hush[:, None]; rev = np.stack([np.fft.irfft(np.fft.rfft(wb[:, c])*np.fft.rfft(ir[:, c], N), N) for c in (0, 1)], 1)
kill = lambda a, b, e: 1-.85*ss(seg(tl, a, b))*(1-ss(seg(tl, e, e+.02)))
rev *= (kill(44.8, 45.1, 45.4)*kill(47.6, 47.95, 48.0))[:, None]
circ = lambda x, kind, f, o=2: filt(np.concatenate([x[-SR*2:], x]), kind, f, o)[SR*2:]
clear = np.interp(tl, [0, 4, 9, 15, 18, 20.5, 22, 30, 44, 47.98, 48.0, 57, 58.6, 59.2, 60], [1, .95, .8, .6, .8, .7, .45, .42, .30, .2, .95, .95, .8, 1, 1])[:, None]  # water takes the treble first
mus = circ(music.b, 'highpass', 26); mus = mus*clear+circ(mus, 'lowpass', 520, 1)*(1-clear)
duck = np.ones(N)
for t0, a in ((24.09, .7), (48.0, .5), (56.88, .35), (59.18, .4)): i = int(t0*SR); m = int(.6*SR); duck[i:i+m] = np.minimum(duck[i:i+m], 1-a*np.exp(-np.arange(m)/SR/.18))
st = dict(music=mus*(hush*duck)[:, None]*.66, sfx=np.tanh(sfx.b*hush[:, None]*.85), rev=rev*.62); mix = circ(sum(st.values()), 'highpass', 24)
lift = np.interp(tl, *zip(*LIFT)); mix *= lift[:, None]
fq = np.fft.rfftfreq(N, 1/SR); eq = 10**(np.interp(np.log2(np.maximum(fq, 20)), np.log2([20, 60, 120, 250, 500, 1000, 3000, 8000, 16000]), [-3, -2.6, -2.0, -.8, .8, 2.0, 3.2, 3.4, 2])/20)
mix = np.stack([np.fft.irfft(np.fft.rfft(mix[:, c])*eq, N) for c in (0, 1)], 1)
if '--stems' in sys.argv:
    for k, b in st.items(): print(f'{k:6s} rms/bar', ' '.join(f'{20*np.log10(b[int(i*BAR*SR):int((i+1)*BAR*SR)].std()+1e-9):6.1f}' for i in range(20)))
    print('mix    peak  ', ' '.join(f'{np.abs(mix[int(i*BAR*SR):int((i+1)*BAR*SR)]).max():6.2f}' for i in range(20)))
x = mix*10**(float(sys.argv[2])/20); pk = np.abs(x).max(); ceil = .70; need = np.minimum(1, ceil/np.maximum(np.abs(x).max(1), 1e-9)); w = int(.006*SR); gr = uniform_filter1d(minimum_filter1d(need, 2*w+1, mode='wrap'), 2*w+1, mode='wrap'); x = np.tanh(x*gr[:, None]*1.05)/np.tanh(1.05)*.82
wavfile.write(sys.argv[1], SR, (np.clip(x, -1, 1)*32767).astype(np.int16)); print('pre-peak', round(float(pk), 2), 'max GR dB', round(float(20*np.log10(gr.min())), 1))
