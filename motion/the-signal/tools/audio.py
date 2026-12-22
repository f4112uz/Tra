"""Synthesised soundtrack for The Signal. Written into a circular 40 s buffer, so tails wrap and the loop is seamless.
usage: audio.py out.wav <drive dB> [--stems]"""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR, T = 48000, 40.0; N = int(SR*T); BEAT = 60/96; BAR = 4*BEAT; S16 = BEAT/4
rng = np.random.default_rng(8); tau = 2*np.pi
tt = lambda d: np.arange(int(d*SR))/SR
mtof = lambda m: 440*2**((m-69)/12)
seg = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)
ss = lambda x: x*x*(3-2*x)
class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def add(s, sig, t0, g=1.0, pan=0.0):
        if sig.ndim == 1:
            a = (pan+1)*np.pi/4; sig = np.stack([sig*np.cos(a), sig*np.sin(a)], 1)*1.2
        i = int(round(t0*SR)) % N; j = (np.arange(len(sig))+i) % N; np.add.at(s.b, j, sig*g) if len(sig) > N else s.b.__setitem__(j, s.b[j]+sig*g)
code, music, sfx, wet = Bus(), Bus(), Bus(), Bus()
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

# ---------------------------------------------------------------- the message, keyed in real Morse
CODE = {'C': '-.-.', 'O': '---', 'M': '--', 'E': '.', 'D': '-..', 'N': '-.', 'T': '-'}
def morse(text):
    on, ends, u = [], [], 0
    for w in text.split(' '):
        for c in w:
            for s in CODE[c]: n = 3 if s == '-' else 1; on.append((u, u+n)); u += n+1
            ends.append(u-1); u += 2
        u += 4
    return on, ends
def beep(t0, d, f, g, pan=0.0, dirty=.25, space=.5):
    t = tt(d+.012); x = np.sin(tau*f*t)+.28*np.sin(tau*2*f*t)+.10*np.sin(tau*3*f*t+1)+.05*np.sin(tau*5.02*f*t); x = np.tanh(x*(1+dirty))*np.minimum(1, t/.004)*np.clip((d+.012-t)/.010, 0, 1); x += dirty*.12*filt(rng.standard_normal(len(t)), 'bandpass', [1500, 5000])*np.minimum(1, t/.004); code.add(x, t0, g, pan); wet.add(x, t0, g*space, -pan)
def key(text, t0, u, f, g, **k):
    for a, b in morse(text)[0]: beep(t0+a*u, (b-a)*u, f, g, **k)
F = mtof(81)  # A5: the note the whole score hangs from
key('COME', .04, .08, F, .30, space=.55)
key('COME', 14.7, .06, F, .10, pan=.25, space=1.3); key('COME', 17.35, .06, F, .125, pan=-.25, space=1.3)
key('DONT COME', 32.35, .030, F, .24, dirty=.6, space=.35)
E9 = morse('DONT COME')[1]
for i, e in enumerate(E9): t0 = 32.35+e*.030; click(t0, .13, 1500, (-.4, 0, .3, .5, -.4, -.1, .2, .4)[i]); sfx.add(tone(.3, 190, 62, 30, .002, .07, 2), t0, .30)
E1 = morse('COME')[1]
for i, e in enumerate(E1): t0 = 3.86+e*.026; beep(t0, .09, F, .17, (-.5, -.15, .2, .5)[i], .5, .8); click(t0, .12, 1500); sfx.add(tone(.35, 210, 66, 28, .002, .08, 2), t0, .36)

# ---------------------------------------------------------------- static: the part of the message nobody could read
def static(t0, d, g, amp):
    n = int(d*SR); x = filt(rng.standard_normal((n, 2)), 'bandpass', [900, 6800]); t = np.arange(n)/SR; k = int(d*24)+2; gate = np.interp(t, np.arange(k)/24, rng.uniform(.15, 1, k)**2); crack = np.zeros((n, 2)); m = int(d*70); crack[rng.integers(0, n, m), rng.integers(0, 2, m)] = rng.uniform(-1, 1, m)*9; x = x*gate[:, None]+filt(crack, 'bandpass', [1200, 7000]); y = fade(x*amp(np.linspace(0, 1, n))[:, None]); sfx.add(y, t0, g); wet.add(y, t0, g*.2)
static(3.2, 3.75, .105, lambda u: ss(np.clip(u/.14, 0, 1))*ss(np.clip((1-u)/.08, 0, 1)))
static(35.85, 3.85, .15, lambda u: ss(np.clip(u/.22, 0, 1))*(1-.55*ss(np.clip((u-.35)/.3, 0, 1)))*ss(np.clip((1-u)/.14, 0, 1)))

# ---------------------------------------------------------------- harmony: A minor, always leaning on that A
def pad(notes, t0, d, cut, g, att=.4, rel=.9, trem=0):
    n = int((d+rel)*SR); t = np.arange(n)/SR; out = np.zeros((n, 2)); e = ss(np.clip(t/att, 0, 1))*np.where(t < d, 1, np.exp(-(t-d)/(rel*.28))); lfo = 1+.0018*np.sin(tau*4.3*t)
    for m in notes:
        for det, pan in ((-.08, -.8), (0, 0), (.08, .8)):
            f = mtof(m+det+rng.normal(0, .012)); ph = tau*np.cumsum(f*lfo)/SR+rng.uniform(0, tau); s = np.zeros(n)
            for h in range(1, 15):
                if f*h > cut*3.2: break
                s += np.sin(ph*h)/h**1.1/np.sqrt(1+(f*h/cut)**4)
            a = (pan+1)*np.pi/4; out[:, 0] += s*np.cos(a); out[:, 1] += s*np.sin(a)
    if trem: out *= (1-trem*(.5+.5*np.sin(tau*t/S16/2)))[:, None]
    out = fade(out*e[:, None]/len(notes)**.6); music.add(out, t0, g*.17); wet.add(out, t0, g*.07)
pad([45, 52, 57, 64], -.1, 3.75, 700, .85, .9, .8)                                   # Am: the dish
pad([41, 48, 57, 60], 3.75, 3.125, 620, .85, .5, .5)                                 # F: static
pad([48, 55, 60, 64, 71], 6.875, 3.0, 1500, .95, .4, .2)                             # Cmaj7: dawn
pad([41, 53, 57, 60, 64, 67], 10.0, 1.9, 1700, 1.0, .1, .2, .3); pad([43, 55, 59, 62, 67, 71], 11.875, 1.25, 2300, 1.1, .1, .15, .3)
pad([45, 57, 60, 64, 69, 71], 13.125, 1.5, 2200, 1.0, .1, .3)                        # Am9: space opens
pad([41, 53, 57, 60, 64, 69], 14.6, 1.9, 1500, .95, .2, .2, .35); pad([48, 55, 60, 64, 67, 72], 16.5, 1.6, 1700, .95, .1, .2, .35); pad([43, 55, 59, 62, 69], 18.1, 1.85, 1100, .9, .1, .15, .35)
pad([33, 45, 52, 57, 58], 20.0, 2.8, 900, 1.15, .02, .35)                            # A with a flat ninth: the hole
pad([33, 45, 51], 23.3, 4.2, 300, 1.0, 1.4, .6); pad([57, 58, 64], 25.6, 2.0, 520, .45, .9, .5); pad([45, 46, 51, 57], 27.5, 1.98, 520, .75, .8, .03)
pad([33, 45, 51, 58, 64], 30.0, 1.7, 1500, 1.0, .01, .5)                             # tritone and flat ninth: the face
pad([41, 53, 57, 60, 64], 31.95, 2.0, 900, .95, .5, .2, .3); pad([43, 55, 59, 62, 67], 33.95, 1.9, 1400, 1.0, .1, .2, .3)
pad([45, 57, 60, 64, 69, 76], 35.875, 1.85, 1700, 1.05, .1, .3); pad([41, 53, 57, 60, 67], 37.7, 1.5, 1200, .95, .2, .6); pad([40, 52, 59, 64], 39.1, .85, 900, .8, .3, .3)
# pulse: low string ostinato, eighths while travelling, heartbeats elsewhere
def sub(m, t0, d, g): t = tt(d); f = mtof(m); music.add(fade(np.tanh(1.6*(np.sin(tau*f*t)+.4*np.sin(tau*2*f*t)+.2*np.sin(tau*3*f*t)))*np.minimum(1, t/.012)*np.exp(-t/(d*.8)), .004, .05), t0, g)
def ost(root, t0, n, g0, g1, br=.5, pat=(0, 0, 12, 0, 7, 0, 12, 3), st=S16*2):
    for i in range(n): m = root+pat[i % len(pat)]; g = np.interp(i, [0, max(1, n-1)], [g0, g1])*(1.2 if i % 4 == 0 else .9); x = _ks(mtof(m), .7, br); music.add(x, t0+i*st, g, .25*(-1)**i); wet.add(x, t0+i*st, g*.25)
for i, r in enumerate((33, 33, 33, 33, 33, 33)): sub(r, i*BEAT, BEAT*.9, .16 if i % 2 else .22)
for i in range(5): sub(29, 3.75+i*BEAT, BEAT*.9, .18)
ost(48, 7.5, 7, .07, .11, .5); sub(36, 6.875, 1.25, .24); sub(36, 8.125, 1.25, .22)
for i in range(16): sub((29 if i < 9 else 31)+(12 if i % 4 == 2 else 0), 10+i*S16*1.25*0+i*S16*1.25, S16*1.2, .27)
ost(45, 13.125, 4, .12, .12, .9); ost(41, 14.375, 6, .12, .14, .9); ost(48, 16.25, 6, .13, .15, 1.0); ost(43, 18.125, 6, .14, .17, 1.2)
for t0, r in ((13.125, 33), (13.75, 33), (14.375, 29), (15.0, 29), (15.625, 29), (16.25, 36), (16.875, 36), (17.5, 36), (18.125, 31), (18.75, 31), (19.375, 31)): sub(r, t0, BEAT*.95, .25)
ost(53, 31.875+BEAT, 6, .08, .11, .6); ost(55, 33.75+BEAT/2, 6, .11, .15, .8); 
for i in range(6): sub(29 if i < 3 else 31, 31.875+i*BEAT, BEAT*.95, .24)
for i in range(3): sub(33, 35.875+i*BEAT, BEAT*.95, .24-.04*i)
def bell(m, t0, g, pan=0, r=.9): t = tt(r*3.2); f = mtof(m); x = fade(np.sin(tau*f*t)*np.exp(-t/r)+.4*np.sin(tau*f*2.76*t)*np.exp(-t/(r*.35))+.18*np.sin(tau*f*5.4*t)*np.exp(-t/(r*.14)), .001, .1); music.add(x, t0, g, pan); wet.add(x, t0, g*.6, -pan)
for m, t0, g, p in ((76, 6.95, .07, -.3), (79, 7.5, .06, .3), (83, 8.75, .08, 0), (81, 13.2, .10, 0), (76, 13.82, .07, .4), (84, 14.45, .07, -.4), (72, 37.75, .07, .3), (76, 38.4, .07, -.3), (81, 39.3, .08, 0)): bell(m, t0, g, p)
def hat(t0, g, p): x = filt(rng.standard_normal(int(.09*SR)), 'highpass', 7000)*env(int(.09*SR), .002, .018); music.add(x, t0, g*.10, p)
for i in range(int((20-13.125)/S16)): hat(13.125+i*S16, (1 if i % 4 == 2 else .45)*np.interp(i, [0, 40], [.5, 1.1]), .35*(-1)**i)
for i in range(24): hat(32.5+i*S16, .55 if i % 4 == 2 else .28, .3*(-1)**i)
for t0 in (13.75, 15.0, 16.25, 17.5, 18.75, 33.125, 34.375): n = int(.35*SR); x = filt(rng.standard_normal(n), 'bandpass', [700, 4200])*env(n, .001, .06); music.add(x, t0, .15); wet.add(x, t0, .16)

# ---------------------------------------------------------------- places
def bed(t0, d, f, w, g, a=.1, b=.1, lfo=None): x = sweep(d, lambda u: f*(1+.12*np.sin(tau*u*d*.23)), w, lambda u: ss(np.clip(u/a, 0, 1))*ss(np.clip((1-u)/b, 0, 1))*(1 if lfo is None else lfo(u*d))); sfx.add(x, t0, g)
bed(38.9, 4.9, 420, .8, .05, .22, .3)                                                 # night wind over the loop point
for i in range(26):                                                                   # crickets
    t0 = (39.4+i*.17) % 40
    if 3.0 < t0 < 39: continue
    t = tt(.10); sfx.add(np.sin(tau*4300*t)*(.5+.5*np.sin(tau*42*t))*np.sin(np.pi*t/.1), t0, .012, .7*(-1)**(i//3))
bed(23.0, 8.7, 95, .6, .30, .12, .08); bed(23.0, 6.5, 2600, .35, .016, .2, .05, lambda t: .4+.6*np.sin(tau*.31*t)**2)  # the dead ship: hull rumble, thin air
def groan(t0, d, f, g, pan): t = tt(d); w = f*(1+.07*np.sin(tau*.9*t+1)+.03*np.sin(tau*2.3*t)); ph = np.cumsum(w)/SR; x = sum(np.sin(tau*ph*k+k*k)/k**.8 for k in (1, 2.02, 2.97, 4.11, 5.43, 6.8))*np.sin(np.pi*t/d)**1.4; x = np.tanh(x*(1+.6*np.sin(tau*17*t)*np.sin(np.pi*t/d))); sfx.add(x, t0, g, pan); wet.add(x, t0, g*1.1, -pan)
groan(24.0, 1.7, 92, .055, -.6); groan(26.0, 1.4, 128, .045, .6); groan(28.7, 1.0, 74, .05, -.3)
def breath(t0, d, g, inhale, cut=1500):
    e = lambda u: np.sin(np.pi*np.clip(u, 0, 1)**(1.4 if inhale else .6))**1.5; x = sum(sweep(d, lambda u, f=f: f*(1+(.2 if inhale else -.22)*u)*(1.2 if inhale else .85), .17, e)*a for f, a in ((520, .7), (1150, 1), (2300, .4))); x = filt(x, 'lowpass', cut*2); sfx.add(x, t0, g); wet.add(x, t0, g*.2)
breath(7.2, .8, .13, True); breath(8.2, 1.0, .11, False); breath(9.2, .55, .13, True)  # inside a helmet
for t0, d, g, i in ((23.6, .75, .15, True), (24.55, .95, .13, False), (25.7, .65, .16, True), (26.45, .85, .14, False), (27.45, .55, .18, True), (28.1, .6, .16, False), (28.75, .42, .20, True), (29.2, .34, .20, False), (29.56, .36, .26, True)): breath(t0, d, g, i)

# ---------------------------------------------------------------- moments
whoosh(2.75, 1.25, 140, 3600, .46, (-.2, .2), .76, .9); boom(3.75, .50, 38, 2.0)                 # into the star
whoosh(6.45, .7, 500, 4200, .30, (-.6, .6), .55, .8); whoosh(7.95, 1.05, 160, 700, .22, (-.5, .5), .5, .6)
whoosh(9.15, .95, 180, 5200, .44, (0, 0), .86, .9)
# countdown on the control panel, then ignition
for i, t0 in enumerate((8.75, 9.375)): t = tt(.09); sfx.add(fade(np.sin(tau*mtof(93)*t)), t0, .06, .2)
n = int(4.9*SR); t = np.arange(n)/SR; br = np.cumsum(rng.standard_normal((n, 2)), 0); br = filt(filt(br, 'highpass', 30), 'lowpass', 240); br /= br.std(); cr = filt(rng.standard_normal((n, 2)), 'bandpass', [300, 3800]); cr /= cr.std(); k = int(4.9*46)+2; popg = np.interp(t, np.arange(k)/46, rng.uniform(0, 1, k)**2.2)
e = ss(np.clip(t/.35, 0, 1))*np.interp(t, [0, .7, 2.2, 3.1, 4.9], [1, 1, .85, .32, .0]); eng = (br*.30+cr*popg[:, None]*.34)*e[:, None]; sfx.add(eng, 10.0, .85); wet.add(eng, 10.0, .22)
boom(10.0, .62, 34, 2.6); boom(10.75, .40, 40, 1.8); whoosh(11.5, 1.9, 220, 2800, .30, (0, 0), .7, 1.0); reverse(12.0, 13.1, .30, 7000); boom(13.125, .50, 33, 3.0)
bed(13.2, 7.4, 120, .5, .20, .08, .12)                                                # the engine from inside
for t0, p, g in ((13.45, .7, .16), (14.95, -.7, .22), (16.3, .8, .26), (17.55, -.8, .20), (18.65, .8, .22)): whoosh(t0-.25, 1.15, 130, 1100, g, (p*.2, p), .55, .7)
for y in range(2, 32):                                                                 # one tick for every year that goes by
    u = np.linspace(0, 1, 4001); i = np.argmax(1+30*ss(u) >= y-1e-6); t0 = 14.45+u[i]*4.65; last = y == 31; click(t0, .30 if last else .085, 2600+30*y, .3*(-1)**y)
bell(69, 19.1, .13); bell(57, 19.1, .13)
# the hole opens
reverse(18.9, 19.985, .46, 6000); boom(20.0, .95, 27.5, 3.8, 90)
def brass(notes, t0, d, g, cut=1100):
    n = int(d*SR); t = np.arange(n)/SR; x = np.zeros((n, 2))
    for m in notes:
        for det, c in ((-.09, 0), (.07, 1), (0, 0), (.02, 1)): f = mtof(m+det); ph = tau*f*t+rng.uniform(0, tau); q = cut*(1+1.6*np.exp(-t/.25)); x[:, c] += sum(np.sin(ph*h)/h*1/np.sqrt(1+(f*h/q)**4) for h in range(1, 32) if f*h < 9000)
    x = np.tanh(x*.55)*(np.minimum(1, t/.03)*np.exp(-t/(d*.36)))[:, None]; x = fade(x, .002, .1); music.add(x, t0, g); wet.add(x, t0, g*.5)
brass((21, 33, 40), 20.0, 2.9, .30); brass((33, 45), 21.25, 1.7, .16, 800)
x = tt(3.1); d = sum(np.sin(tau*np.cumsum(mtof(m)*2**(-(x/3.1)**3*1.6))/SR) for m in (45, 45.12, 57, 63.9)); music.add(fade(d*ss(np.clip(x/1.2, 0, 1)), .01, .02), 20.0, .045)
whoosh(21.7, 1.42, 90, 2600, .62, (0, 0), .93, 1.0); sfx.add(tone(1.6, 70, 24, 2.2, .01, .6, 1.6), 23.1, .42)
# torch
click(23.45, .95, 1700); click(23.72, .95, 1900); t = tt(.09); sfx.add(filt(rng.standard_normal(len(t)), 'bandpass', [2000, 7000])*np.exp(-t/.02)*(np.sin(tau*60*t) > 0), 23.46, .10)
boom(25.62, .34, 36, 2.0); bell(70, 25.62, .055, -.3, 1.4); bell(76, 25.66, .05, .3, 1.4)
whoosh(26.75, .85, 110, 900, .34, (0, 0), .85, .7); boom(28.05, .30, 36, 1.8); bell(70, 28.68, .055, .3, 1.4); bell(76, 28.72, .05, -.3, 1.4)
for i, t0 in enumerate((23.75, 24.6, 25.4, 26.15, 26.85, 27.5, 28.05, 28.5, 28.87, 29.17, 29.4, 29.58)): g = np.interp(i, [0, 11], [.26, .56]); sfx.add(tone(.36, 120, 44, 28, .003, .085, 2.4), t0, g); sfx.add(tone(.3, 140, 52, 30, .003, .06, 2.2), t0+.13*(1-.35*i/11), g*.6)  # a pulse, speeding up
click(29.49, .9, 900)                                                                  # torch dies: near silence
# the face
boom(30.0, 1.15, 30, 3.2, 170); brass((21, 27, 33, 39, 46), 30.0, 2.3, .34, 2200)
n = int(1.9*SR); t = np.arange(n)/SR; scr = np.zeros((n, 2))
for i in range(22): m = rng.uniform(74, 97); f = mtof(m)*(1+.05*np.exp(-t/.08)*rng.uniform(-1, 1))*(1+.012*np.sin(tau*rng.uniform(5, 9)*t+i)); s = sum(np.sin(tau*np.cumsum(f)/SR*h+i)/h for h in (1, 2, 3, 4)); a = rng.uniform(0, np.pi/2); scr[:, 0] += s*np.cos(a); scr[:, 1] += s*np.sin(a)
scr *= (np.minimum(1, t/.006)*np.exp(-t/.42)*(1+.35*np.sin(tau*13*t)))[:, None]; scr = fade(scr, .001, .1); sfx.add(scr, 30.0, .036); wet.add(scr, 30.0, .034)   # string cluster
x = tt(.5); sfx.add(filt(rng.standard_normal(len(x)), 'bandpass', [2500, 9000])*np.exp(-x/.05), 30.0, .30); click(30.0, .30, 1700)
for i in range(7): click(30.10+.045*i+.01*rng.uniform(-1, 1), .11*(1-i/9), 700+rng.uniform(0, 500), .3*(-1)**i)        # teeth
whoosh(30.95, .95, 100, 2400, .50, (0, 0), .92, .9); boom(31.875, .55, 33, 2.4)
# the warning breaks up
n = int(1.8*SR); t = np.arange(n)/SR; g_ = (np.interp(t, np.arange(60)/30, rng.uniform(0, 1, 60)) > np.interp(t, [0, 1.8], [.05, 1.0])); x = np.tanh(2*np.sin(tau*np.cumsum(mtof(81)*(1-.35*(t/1.8)**2)*(1+.03*np.sign(np.sin(tau*23*t))))/SR))*uniform_filter1d(g_.astype(float), 180)*np.exp(-t/1.4); sfx.add(x, 35.9, .10); wet.add(x, 35.9, .09)
whoosh(35.85, 1.4, 2600, 260, .22, (.5, -.5), .3, .9); boom(36.75, .30, 38, 1.8)
key('COME', 36.85, .055, F, .17, dirty=.4, space=.6)
# and folds back into the star that started it
whoosh(38.75, 1.27, 300, 6500, .50, (.0, .35), .93, .8); r = tt(1.2); music.add(fade(sum(np.sin(tau*np.cumsum(mtof(57+v)*2**(1+(r/1.2)**2))/SR) for v in (0, 7, 12))*(r/1.2)**2.5, .01, .015), 38.8, .05); reverse(39.0, 39.99, .30, 8000)
# captions arrive with a soft breath of paper
for t0 in (.12, .67, 4.95, 7.0, 8.65, 10.97, 14.3, 20.45, 23.75, 25.62, 28.05, 30.32, 32.15, 32.9, 36.75): whoosh(t0-.04, .28, 600, 2600, .09, (-.3, .3), .35, .9)

# ---------------------------------------------------------------- mix
L = int(3.4*SR); t = np.arange(L)/SR; ir = rng.standard_normal((L, 2))*np.exp(-t/.70)[:, None]*np.minimum(1, t/.014)[:, None]; ir = filt(filt(ir, 'lowpass', 5600, 1), 'highpass', 190); ir /= np.sqrt((ir**2).sum(0))
tl = np.arange(N)/SR; hush = 1-.97*ss(seg(tl, 29.5, 29.56))*(tl < 29.997)                # the breath before the reveal
wb = wet.b*hush[:, None]; rev = np.stack([np.fft.irfft(np.fft.rfft(wb[:, c])*np.fft.rfft(ir[:, c], N), N) for c in (0, 1)], 1)*(1-.8*ss(seg(tl, 29.5, 29.7))*(tl < 29.997))[:, None]
circ = lambda x, kind, f, o=2: filt(np.concatenate([x[-SR*2:], x]), kind, f, o)[SR*2:]
duck = np.ones(N)
for t0, a in ((10, .5), (20, .55), (30, .6), (3.75, .4), (13.125, .4), (31.875, .4)): i = int(t0*SR); m = int(.6*SR); duck[i:i+m] = np.minimum(duck[i:i+m], 1-a*np.exp(-np.arange(m)/SR/.16))
music.b *= hush[:, None]*duck[:, None]; sf = np.tanh(sfx.b*.85)
st = dict(code=code.b*1.0, music=circ(music.b, 'highpass', 28)*1.25, sfx=sf, rev=rev*.60); mix = circ(sum(st.values()), 'highpass', 25)
lift = np.interp(tl, *zip((0, 1.15), (2.7, 1.15), (3.75, .95), (4.4, .72), (6.6, .72), (7.0, .95), (9.0, .95), (9.90, .95), (9.955, .30), (9.995, .30), (10.0, 1.30), (10.6, 1.15), (13.1, .85), (13.6, .78), (17, .85), (19.2, 1.0), (19.90, .95), (19.955, .28), (19.995, .28), (20.0, 1.40), (22.9, 1.0), (23.3, .50), (27.4, .54), (29.4, .78), (29.99, .8), (30.0, 1.75), (31.2, 1.35), (31.9, .85), (34, .80), (35.8, .95), (36.4, .72), (38.6, .80), (39.6, 1.05), (40, 1.15))); mix *= lift[:, None]
fq = np.fft.rfftfreq(N, 1/SR); eq = 10**(np.interp(np.log2(np.maximum(fq, 20)), np.log2([20, 60, 120, 250, 500, 1000, 3000, 8000, 16000]), [-2, -2.6, -2.4, -1.0, 1, 2.2, 3.2, 3.4, 2])/20)
mix = np.stack([np.fft.irfft(np.fft.rfft(mix[:, c])*eq, N) for c in (0, 1)], 1)
if '--stems' in sys.argv:
    for k, b in st.items(): print(f'{k:6s} rms/bar', ' '.join(f'{20*np.log10(b[int(i*BAR*SR):int((i+1)*BAR*SR)].std()+1e-9):6.1f}' for i in range(16)))
    print('mix    peak  ', ' '.join(f'{np.abs(mix[int(i*BAR*SR):int((i+1)*BAR*SR)]).max():6.2f}' for i in range(16)))
x = mix*10**(float(sys.argv[2])/20); pk = np.abs(x).max(); ceil = .70; need = np.minimum(1, ceil/np.maximum(np.abs(x).max(1), 1e-9)); w = int(.006*SR); gr = uniform_filter1d(minimum_filter1d(need, 2*w+1, mode='wrap'), 2*w+1, mode='wrap'); x = np.tanh(x*gr[:, None]*1.05)/np.tanh(1.05)*.97
wavfile.write(sys.argv[1], SR, (np.clip(x, -1, 1)*32767).astype(np.int16)); print('pre-peak', round(float(pk), 2), 'max GR dB', round(float(20*np.log10(gr.min())), 1))
