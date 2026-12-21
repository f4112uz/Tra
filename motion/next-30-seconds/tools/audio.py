"""Synthesised soundtrack. Everything is written into a circular 30 s buffer, so tails wrap and the loop is seamless."""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR, T = 48000, 30.0; N = int(SR*T); BEAT = 60/72; BAR = 4*BEAT; S16 = BEAT/4
rng = np.random.default_rng(3); tau = 2*np.pi
tt = lambda d: np.arange(int(d*SR))/SR
mtof = lambda m: 440*2**((m-69)/12)
seg = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)
ss = lambda x: x*x*(3-2*x)
class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def add(s, sig, t0, g=1.0, pan=0.0):
        if sig.ndim == 1:
            a = (pan+1)*np.pi/4; sig = np.stack([sig*np.cos(a), sig*np.sin(a)], 1)*1.2
        i = int(round(t0*SR)) % N
        for k in range(0, len(sig), N):
            c = sig[k:k+N]; j = (np.arange(len(c))+i) % N; s.b[j] += c*g
heart, music, sfx, wet, bells = Bus(), Bus(), Bus(), Bus(), Bus()
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def env(n, a, r):  # fast attack / exp release over n samples
    t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/r)
def fade(x, a=.004, b=.02):
    n = len(x); e = np.ones(n); i, j = max(1, int(a*SR)), max(1, int(b*SR)); e[:i] = np.linspace(0, 1, i); e[-j:] *= np.linspace(1, 0, j); return x*(e if x.ndim == 1 else e[:, None])
def sweep(d, f, width=.8, amp=None, stereo=True):
    """noise through a moving band: f = array/func of normalised time -> Hz"""
    n = int(d*SR); u = np.linspace(0, 1, n); fc = f(u) if callable(f) else np.full(n, f); out = np.zeros((n, 2)); fr = np.fft.rfftfreq(n, 1/SR)
    for c in (0, 1):
        X = np.fft.rfft(rng.standard_normal(n))
        for b in np.arange(np.log2(40), np.log2(16000), .33):
            g = np.exp(-.5*((np.log2(fc)-b)/width)**2)
            if g.max() < .01: continue
            H = np.exp(-.5*((np.log2(np.maximum(fr, 1))-b)/.2)**2); y = np.fft.irfft(X*H, n); out[:, c] += y/(y.std()+1e-9)*g*.25
    if amp is not None: out *= amp(u)[:, None]
    return fade(out if stereo else out.mean(1))
def tone(d, f0, f1, k, a=.002, r=.1, drive=1.0):  # pitch-swept body
    t = tt(d); f = f1+(f0-f1)*np.exp(-t*k); x = np.sin(tau*np.cumsum(f)/SR)*env(len(t), a, r); return np.tanh(x*drive)/np.tanh(drive)
def lay(a, b):  # sum two sounds of different length
    n = max(len(a), len(b)); return np.pad(a, (0, n-len(a)))+np.pad(b, (0, n-len(b)))
count_when = lambda i, n, a, b: a+(b-a)*(1-(1-(i+1)/n)**(1/3.2))

# ---------------------------------------------------------------- heartbeat: 36 of them
def level(t):  # how close we are to the heart
    return np.interp(t, [0, 3, 3.4, 6.6, 6.7, 9.9, 10, 13, 13.4, 16.6, 17, 19.6, 20, 22, 24.9, 25, 29.9], [.75, .8, 1, 1, 1.2, 1.2, .8, .8, .55, .5, .9, 1, .6, .6, .75, 1.0, .9])
lub = lay(tone(.42, 150, 46, 26, .003, .105, 2.6), .60*tone(.2, 520, 150, 34, .002, .032, 2.2))
dub = lay(tone(.34, 180, 58, 32, .003, .075, 2.2), .50*tone(.15, 620, 190, 40, .002, .024, 2.2))
duck = np.ones(N)
for k in range(36):
    t0 = k*BEAT; g = level(t0); heart.add(lub, t0, .95*g); heart.add(dub, t0+.27, .55*g); wet.add(lub, t0, .16*g)
    m = int(.32*SR); j = (int(t0*SR)+np.arange(m)) % N; duck[j] = np.minimum(duck[j], 1-.42*np.exp(-np.arange(m)/SR/.10)*min(1, g))

# ---------------------------------------------------------------- the clock: one tick per second
for k in range(30):
    t = tt(.09); hi = k % 2 == 0; f = 2350 if hi else 1780
    x = (np.sin(tau*f*t)*np.exp(-t/.010)+.5*np.sin(tau*f*2.71*t)*np.exp(-t/.005))+.5*filt(rng.standard_normal(len(t)), 'bandpass', [2500, 7000])*np.exp(-t/.004)
    g = np.interp(k, [0, 3, 4, 9, 10, 24, 25, 29], [1, 1, .55, .6, .4, .4, .95, 1.05]); sfx.add(fade(x, .0005), k+0.0, .20*g, .35 if hi else -.35); wet.add(x, k, .05*g)

# ---------------------------------------------------------------- harmony
def pad(notes, t0, d, cut, g, att=.28, rel=.9, bright=1.0):
    n = int((d+rel)*SR); t = np.arange(n)/SR; out = np.zeros((n, 2)); e = ss(np.clip(t/att, 0, 1))*np.where(t < d, 1, np.exp(-(t-d)/(rel*.28))); lfo = 1+.0016*np.sin(tau*4.6*t)
    for i, m in enumerate(notes):
        for det, pan in ((-.07, -.8), (.0, 0), (.07, .8)):
            f = mtof(m+det+rng.normal(0, .01)); ph = tau*np.cumsum(f*lfo)/SR+rng.uniform(0, tau); s = np.zeros(n)
            for h in range(1, 15):
                if f*h > cut*3.2: break
                s += np.sin(ph*h)/h**1.15/np.sqrt(1+(f*h/cut)**4)
            a = (pan+1)*np.pi/4; out[:, 0] += s*np.cos(a); out[:, 1] += s*np.sin(a)
    out *= e[:, None]/(len(notes)**.6); music.add(out, t0, g*.17); wet.add(out, t0, g*.06)
H = BAR/2
pad([50, 57, 64], -.02, BAR, 420, .75, .6)                                   # Dm(9), held breath
pad([46, 53, 57, 62, 65], BAR, BAR, 620, .9)                         # Bbmaj7, inside the body
pad([53, 60, 64, 67, 69], 2*BAR, BAR, 1150, .95, .08)                        # Fmaj9, warm and close
pad([43, 50, 58, 62, 65], 3*BAR, BAR, 900, 1.0, .05)                         # Gm7, storm
pad([53, 60, 64, 69, 72, 79], 4*BAR, H, 1900, 1.0, .3)                       # Fmaj9, dawn
pad([50, 57, 60, 65, 76], 4*BAR+H, H, 800, .95, .25)                         # Dm9, dusk
pad([46, 53, 58, 62, 65, 72], 5*BAR, H, 1700, 1.05, .05); pad([48, 55, 60, 64, 67, 74], 5*BAR+H, H, 2300, 1.1, .05)
pad([50, 57, 62, 65, 69, 76], 6*BAR, BAR, 2600, 1.1, .04)                    # Dm9, wide open
pad([43, 50, 58, 62, 69, 74], 7*BAR, H, 1700, 1.05, .1)                      # Gm9, winding up
pad([57, 62, 64, 69], 7*BAR+H+.12, H-.1, 520, .55, .9); pad([46, 53, 57, 62], 8*BAR, H, 560, .7, .5); pad([48, 55, 58, 64], 8*BAR+H, H-.15, 640, .75, .4)  # unresolved -> loop
# sub bass
def sub(m, t0, d, g):
    t = tt(d); f = mtof(m); x = np.tanh(1.5*(np.sin(tau*f*t)+.38*np.sin(tau*2*f*t)+.18*np.sin(tau*3*f*t)))*np.minimum(1, t/.02)*np.exp(-t/(d*.9)); music.add(fade(x, .005, .06), t0, g)
for m, b, d in ((34, 1, BAR), (41, 2, BAR)): sub(m, b*BAR, d, .22)
for i in range(8): sub(31, 3*BAR+i*BEAT/2, BEAT/2, .26 if i % 2 == 0 else .16)
sub(41, 4*BAR, H, .22); sub(38, 4*BAR+H, H, .22)
for i in range(16): sub((34 if i < 8 else 36)+(12 if i % 4 == 2 else 0), 5*BAR+i*S16, S16*1.05, .30)
for i in range(8): sub(38, 6*BAR+i*BEAT/2, BEAT/2*1.05, .26 if i % 2 == 0 else .18)
sub(31, 7*BAR, H*.95, .28); sub(34, 8*BAR, H, .16); sub(36, 8*BAR+H, H*.9, .16)
# plucked sixteenths with a dotted-eighth echo
def pluck(m, d=.5, br=2.0):
    t = tt(d); f = mtof(m); md = br*np.exp(-t/.05); return fade((np.sin(tau*f*t+md*np.sin(tau*2*f*t))+.3*np.sin(tau*f*2*t)*np.exp(-t/.06))*np.exp(-t/.15), .002)
def arp(notes, t0, n, g0, g1, br=1.6, step=S16):
    for i in range(n):
        x = pluck(notes[i % len(notes)], br=br); g = np.interp(i, [0, n-1], [g0, g1])*(1.25 if i % 4 == 0 else .85); p = .55*np.sin(i*1.9)
        music.add(x, t0+i*step, g, p); wet.add(x, t0+i*step, g*.35, -p)
        for e in range(1, 4): music.add(x, t0+i*step+e*3*S16, g*.34**e*1.2, -p if e % 2 else p)
arp([62, 69, 74, 77, 81, 77, 74, 69], BAR+S16*4, 12, .03, .08, 1.0)
arp([65, 72, 77, 79, 84, 79, 77, 72], 2*BAR, 16, .08, .10)
arp([67, 70, 74, 79, 82, 79, 74, 70], 3*BAR+S16*2, 14, .11, .12, 2.6)
arp([77, 81, 84, 88], 4*BAR, 8, .06, .05, .7, BEAT/4); arp([74, 72, 69, 65], 4*BAR+H, 4, .06, .04, .5, BEAT/2)
arp([70, 74, 77, 82, 86, 82, 77, 74], 5*BAR, 8, .12, .14, 2.4); arp([72, 76, 79, 84, 88, 84, 79, 76], 5*BAR+H, 7, .14, .17, 3.0)
arp([74, 77, 81, 84, 88, 86, 84, 81], 6*BAR+S16*2, 14, .11, .10, 1.6); arp([79, 82, 86, 89, 91, 94, 98, 101], 7*BAR, 8, .10, .15, 2.4)
arp([69, 74, 76], 8*BAR+BEAT, 3, .035, .03, .4, BEAT)
# percussion
def shaker(g, t0, p=0, r=.022): x = filt(rng.standard_normal(int(.12*SR)), 'highpass', 6500)*env(int(.12*SR), .004, r); music.add(x, t0, g*.10, p)
for i in range(16):
    a = 1 if i % 4 == 2 else .5
    shaker(.55*a, 3*BAR+i*S16, .3); shaker(1.1*a, 5*BAR+i*S16, .3); shaker(.8*a, 6*BAR+i*S16, -.3)
    if i % 2: shaker(.7, 5*BAR+i*S16-S16/2, -.4, .012)
for b in (1, 3):
    for bb, g in ((5, .28), (6, .22), (3, .16)):
        x = filt(rng.standard_normal(int(.35*SR)), 'bandpass', [900, 5200])*env(int(.35*SR), .001, .055); music.add(x, bb*BAR+b*BEAT, g*.8); wet.add(x, bb*BAR+b*BEAT, g*.6)

# ---------------------------------------------------------------- sound design
def whoosh(t0, d, lo, hi, g, pan=(0, 0), pk=.6, w=.7):
    x = sweep(d, lambda u: lo*(hi/lo)**ss(np.clip(u/pk, 0, 1))*np.where(u > pk, (.45)**((u-pk)/(1-pk)), 1), w, lambda u: np.where(u < pk, (u/pk)**2.2, np.exp(-(u-pk)*5/(1-pk)))); p = np.linspace(pan[0], pan[1], len(x)); x[:, 0] *= np.sqrt(np.clip(1-p, 0, 2)); x[:, 1] *= np.sqrt(np.clip(1+p, 0, 2)); sfx.add(x, t0, g); wet.add(x, t0, g*.3)
def boom(t0, g, f=38, d=2.4): x = tone(d, 130, f, 9, .003, d*.24, 2.2); sfx.add(x, t0, g); n = filt(rng.standard_normal(int(.5*SR)), 'lowpass', 900)*env(int(.5*SR), .001, .06); sfx.add(n, t0, g*.5); wet.add(x+np.pad(n, (0, len(x)-len(n))), t0, g*.45)
def reverse(t0, end, g, f=5000): d = end-t0; sfx.add(sweep(d, lambda u: 700*(f/700)**u, 1.2, lambda u: u**3.2*np.where(u > .985, (1-u)/.015, 1)), t0, g)
def pop(t0, f, g, pan=0): x = tone(.14, f*.55, f*1.5, 34, .002, .028); sfx.add(x, t0, g, pan); wet.add(x, t0, g*.3, pan)
# type: a soft paper flick for every headline
for t0 in (-.36, 1.58, 3.45, 6.72, 8.30, 10.12, 13.42, 15.10, 16.98, 18.48, 20.75, 25.22, 27.42): whoosh(t0-.03, .26, 500, 2600, .13, (-.3, .3), .35, .9)
for t0 in (1.30, 2.78, 6.18, 8.02, 9.55, 12.78, 14.78, 16.28, 19.32, 22.8, 26.88, 29.36): whoosh(t0, .24, 2400, 800, .08, (.3, -.3), .5, .9)
# eyelids
for t0, g in ((29.62, .30), (29.93, .26), (27.24, .16), (25.0-.10, .5)): whoosh(t0, .20, 260, 1100, g, (0, 0), .4, .6); sfx.add(tone(.1, 210, 90, 40, .003, .025), t0+.12, g*.55)
# dive into the pupil, then under the surface
whoosh(2.30, 1.35, 130, 3800, .50, (-.2, .2), .74, .9); reverse(2.35, 3.32, .28); boom(BAR, .60, 36)
x = tt(1.0); sfx.add(np.sin(tau*np.cumsum(90*(7)**(x**2))/SR)*x**2*np.minimum(1, (1-x)/.02), 2.36, .16)
u = sweep(3.5, lambda u: 210+90*np.sin(tau*u*3.5/BEAT), .7, lambda u: ss(np.clip(u/.06, 0, 1))*ss(np.clip((1-u)/.08, 0, 1))); sfx.add(u, 3.25, .17)
for _ in range(46):
    t0 = rng.uniform(3.35, 6.45); d = rng.uniform(.04, .11); t = tt(d); f = rng.uniform(260, 900); sfx.add(np.sin(tau*np.cumsum(f*(1+t/d*rng.uniform(.5, 1.4)))/SR)*np.sin(np.pi*t/d)**1.5, t0, rng.uniform(.02, .075), rng.uniform(-.8, .8))
# counters: ticks follow the digits, a warm hit when they land
def counter(a, b, base, g, kind='tick', land=74):
    for i in range(44):
        t0 = count_when(i, 45, a, b); m = base+[0, 2, 5, 7, 9][i % 5]+12*(i//15); t = tt(.05); sfx.add(fade(np.sin(tau*mtof(m)*t)*np.exp(-t/.011)+.25*np.sin(tau*mtof(m)*3*t)*np.exp(-t/.004), .0008), t0, g*(.5+.5*i/44), .4*np.sin(i*2.3))
    for q, m in enumerate((land, land+7, land+12)): x = pluck(m, 1.1, 1.0)*1.0; bells.add(x, b+q*.012, .15, (-.3, 0, .3)[q])
    sfx.add(tone(.25, 240, 82, 30, .002, .05, 1.8), b, .22)
counter(3.55, 5.75, 74, .055); counter(6.75, 8.05, 77, .055, land=77); counter(10.2, 12.35, 79, .05, land=79); counter(17.05, 18.6, 82, .055, land=82); counter(20.85, 22.45, 86, .04, land=86)
# cell -> heart, heart -> globe
reverse(5.95, 6.56, .20, 3000); boom(2*BAR, .42, 44, 1.6); x = tt(.45); sfx.add(np.sin(tau*np.cumsum(180+150*(1-np.exp(-x*16))+36*np.exp(-x*7)*np.sin(tau*7*x))/SR)*np.exp(-x/.11), 6.58, .20)
reverse(9.05, 9.985, .52, 7000)
def thunder(t0, g, pan, big):
    n = int((3.6 if big else 1.5)*SR); t = np.arange(n)/SR; c = np.zeros(n)
    for k in range(26 if big else 10): i = int(rng.exponential(.045 if big else .02)*SR); m = min(n-i, int(.05*SR)); c[i:i+m] += rng.standard_normal(m)*np.exp(-np.arange(m)/SR/rng.uniform(.003, .014))*rng.uniform(.3, 1)
    crack = filt(c, 'highpass', 500)+.6*filt(c, 'lowpass', 1400); br = np.cumsum(rng.standard_normal(n)); br = filt(filt(br, 'highpass', 32), 'lowpass', 190); br /= br.std()+1e-9; wob = .55+.45*np.interp(t, np.arange(0, 4, .11), rng.uniform(0, 1, 37))
    x = crack*1.1+br*wob*env(n, .03, .85 if big else .35)*.42; buzz = np.sign(np.sin(tau*118*t+3*np.sin(tau*37*t)))*filt(rng.standard_normal(n), 'bandpass', [1800, 6500])*np.exp(-t/.075)*.5
    sfx.add(fade(x+buzz, .0008, .2), t0, g, pan); wet.add(x, t0, g*.5, -pan)
for (t0, p) in zip((10.0, 10.42, 11.25, 12.08, 12.5), (-.2, .6, -.8, .3, -.6)): thunder(t0, .62 if t0 == 10 else .24, p, t0 == 10)
boom(3*BAR, .75, 33, 2.8)
for i in range(0, 1320, 5):  # storm crackle at the real flash times
    t0 = count_when(i, 1320, 10.2, 12.35)+rng.uniform(0, .05) if i < 1130 else 11.3+(i-1130)*.0112; n = int(.018*SR); sfx.add(filt(rng.standard_normal(n), 'highpass', 3200)*np.exp(-np.arange(n)/SR/.0022), t0, rng.uniform(.015, .06), rng.uniform(-.9, .9))
# first breath ... last breath
def breath(t0, d, g, inhale):
    e = (lambda u: np.sin(np.pi*np.clip(u, 0, 1)**(1.5 if inhale else .55))**1.4); m = (1.25 if inhale else .82)
    x = sum(sweep(d, lambda u, f=f: f*(1+(.22 if inhale else -.25)*u)*m, .16, e)*a for f, a in ((620, .5), (1500, .8), (2700, .55), (5200, .25))); sfx.add(x, t0, g); wet.add(x, t0, g*.5)
breath(13.22, .95, .34, True); breath(15.22, 1.5, .30, False)
whoosh(12.95, 1.1, 300, 5200, .22, (.7, -.5), .55, 1.0)
def bell(m, t0, g, pan, d=1.8, r=.55):
    t = tt(d); f = mtof(m); x = np.sin(tau*f*t)*np.exp(-t/r)+.45*np.sin(tau*f*2.76*t)*np.exp(-t/(r*.35))+.22*np.sin(tau*f*5.4*t)*np.exp(-t/(r*.14)); bells.add(fade(x, .001, .1), t0, g, pan); wet.add(x, t0, g*.45, pan)
sc = [77, 79, 81, 84, 86, 89, 91, 93, 96, 98, 101]
for i in range(126): bell(sc[int(rng.integers(0, len(sc)))], count_when(i, 126, 13.5, 14.75), .030+.045*(i % 9 == 0), rng.uniform(-.85, .85), 1.2, .32)
for q, m in enumerate((77, 84, 88)): bell(m, 14.75, .10, (-.4, 0, .4)[q])
for i in range(0, 60, 3): bell([86, 84, 81, 79, 77, 74, 72, 69, 67, 65][min(9, i//6)], count_when(i, 60, 15.2, 16.0)+.02, .045, rng.uniform(-.7, .7), 2.2, .7)
bell(50, 15.12, .20, 0, 4.0, 1.5)
# eclipse and flight
whoosh(16.05, 1.35, 90, 1500, .60, (0, 0), .55, .9); boom(5*BAR+.0, .62, 35, 2.6)
wind = sweep(3.5, lambda u: 380*(5.5)**u*(1+.18*np.sin(tau*u*6)), .75, lambda u: ss(np.clip(u/.2, 0, 1))*(.45+.55*u**1.5)*np.where(u > .97, (1-u)/.03, 1)); sfx.add(wind, 16.5, .24)
for i, t0 in enumerate((17.15, 17.75, 18.3, 18.75, 19.1, 19.38, 19.6)): whoosh(t0, .55-.03*i, 420, 2400, .17+.02*i, (-.95, .95) if i % 2 else (.95, -.95), .5, .5)
n = 1.62; t = tt(n); r = sum(np.sin(tau*np.cumsum(mtof(50+iv)*2**(t/n*1.0))/SR*h)/h for iv in (0, 7, 12) for h in (1, 2, 3, 4)); music.add(fade(r*(t/n)**2.4, .01, .012), 18.35, .055); reverse(18.7, 19.97, .46, 9000)
# "you": one star in a galaxy
boom(6*BAR, .80, 34, 3.2); bell(98, 20.0, .20, 0, 3.5, 1.1); bell(93, 20.0, .12, .3, 3.5, 1.3); bell(86, 20.05, .12, -.3, 3.5, 1.3); pop(20.08, 900, .10)
sp = [86, 88, 91, 93, 96, 98, 100, 103, 105, 108]
for i in range(0, 460, 3): t0 = count_when(i, 460, 20.85, 22.8)+rng.uniform(0, .1); m = sp[int(rng.integers(0, len(sp)))]; bell(m, t0, rng.uniform(.012, .042), rng.uniform(-1, 1), .8, .16)
# galaxy winds up into an eye
d = 2.35; t = tt(d); rate = 5*(6.5)**(t/d); trem = .5+.5*np.sin(tau*np.cumsum(rate)/SR); x = sweep(d, lambda u: 500*(9)**u, .55, lambda u: u**1.7); m = min(len(x), len(trem)); x = x[:m]*trem[:m, None]; pn = np.sin(tau*np.cumsum(rate[:m]/2)/SR); x[:, 0] *= 1+.7*pn; x[:, 1] *= 1-.7*pn; sfx.add(fade(x, .01, .01), 22.62, .44)
r = sum(np.sin(tau*np.cumsum(mtof(55+iv)*2**((t/d)**1.4))/SR*h)/h for iv in (0, 7) for h in (1, 2, 3)); music.add(fade(r*(t/d)**2*trem[:len(t)], .01, .01), 22.62, .06); reverse(23.9, 24.97, .50, 8000)
boom(25.0, .50, 40, 2.0); bell(74, 25.12, .07, 0, 3.0, 1.0)
bell(81, 8*BAR+H, .05, -.3, 2.5, .9); bell(76, 8*BAR+3*BEAT, .05, .3, 2.5, .9); reverse(28.8, 29.95, .12, 3000)

# ---------------------------------------------------------------- mix
L = int(3.2*SR); t = np.arange(L)/SR; ir = np.stack([rng.standard_normal(L), rng.standard_normal(L)], 1)*np.exp(-t/.62)[:, None]*np.minimum(1, t/.012)[:, None]; ir = filt(filt(ir, 'lowpass', 6200, 1), 'highpass', 180); ir /= np.sqrt((ir**2).sum(0))
rev = np.stack([np.fft.irfft(np.fft.rfft(wet.b[:, c])*np.fft.rfft(ir[:, c], N), N) for c in (0, 1)], 1)  # circular convolution -> wraps
def circ(x, kind, f, o=2): return filt(np.concatenate([x[-SR*2:], x]), kind, f, o)[SR*2:]
mus = circ(music.b, 'highpass', 30)*duck[:, None]; # under water in bar 2, silence after the blink
tl = np.arange(N)/SR; uw = ss(seg(tl, 3.2, 3.4))*(1-ss(seg(tl, 6.45, 6.7))); lp = circ(mus, 'lowpass', 700); mus = mus*(1-uw[:, None])+lp*uw[:, None]*1.25
gap = 1-.90*np.exp(-((tl-19.965)/.030)**4)-.85*np.where((tl > 24.985) & (tl < 25.35), 1-ss(seg(tl, 25.1, 25.35)), 0); mus *= gap[:, None]
sf = np.tanh(sfx.b*.72*1.15)/1.15  # round off the big transients before the limiter
mix = heart.b*.80+mus*1.32+sf+bells.b*1.05*(.6+.4*duck[:, None])+rev*.62*(.55+.45*duck[:, None])
mix = circ(mix, 'highpass', 26)
mix *= (1+.42*np.maximum(1-ss(seg(tl, 2.2, 3.1)), ss(seg(tl, 25.2, 25.9))))[:, None]  # lift the hook and the close by the same amount
# master tilt (circular FFT EQ): trims boom, opens the range phone speakers can actually reproduce
fq = np.fft.rfftfreq(N, 1/SR); eq = 10**(np.interp(np.log2(np.maximum(fq, 20)), np.log2([20, 60, 120, 250, 500, 1000, 3000, 8000, 16000]), [-2, -3.2, -3, -1.5, 1, 2.8, 4.2, 4.8, 3])/20)
mix = np.stack([np.fft.irfft(np.fft.rfft(mix[:, c])*eq, N) for c in (0, 1)], 1)
if '--stems' in sys.argv:
    print('mix peak by beat', [round(float(np.abs(mix[int(i*BEAT*SR):int((i+1)*BEAT*SR)]).max()), 2) for i in range(36)])
    for n_, b_ in (('heart', heart.b*.82), ('music', mus*1.32), ('sfx', sf), ('bells', bells.b*.9), ('rev', rev*.62)): print(n_, 'peak by bar', [round(float(np.abs(b_[int(i*BAR*SR):int((i+1)*BAR*SR)]).max()), 2) for i in range(9)])
    for n_, b_ in (('heart', heart.b), ('music', mus*1.32), ('sfx', sfx.b), ('bells', bells.b), ('rev', rev)): print(n_, 'rms by bar', [round(float(20*np.log10(b_[int(i*BAR*SR):int((i+1)*BAR*SR)].std()+1e-9)), 1) for i in range(9)])
g = 10**(float(sys.argv[2])/20)  # drive into the limiter, dB
x = mix*g; pk = np.abs(x).max()
# look-ahead limiter (circular) then gentle saturation
from scipy.ndimage import minimum_filter1d, uniform_filter1d
ceil = .70; need = np.minimum(1, ceil/np.maximum(np.abs(x).max(1), 1e-9)); w = int(.006*SR); gr = uniform_filter1d(minimum_filter1d(need, 2*w+1, mode='wrap'), 2*w+1, mode='wrap'); x = x*gr[:, None]; x = np.tanh(x*1.05)/np.tanh(1.05*1.0)*.97
wavfile.write(sys.argv[1], SR, (np.clip(x, -1, 1)*32767).astype(np.int16)); print('pre-peak', round(float(pk), 2), 'max GR dB', round(float(20*np.log10(gr.min())), 1))
