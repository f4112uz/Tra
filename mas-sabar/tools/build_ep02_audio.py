"""Build the Ep02 "WiFi Mati" soundtrack + timeline. Usage: python3 tools/build_ep02_audio.py
Places the VoxCPM2 takes (voice/ep02/*.wav, described in voice/ep02/lines.json) with the pauses from the script,
synthesises the sound effects, and writes public/audio/ep02.wav and src/ep02/timeline.json."""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); rng = np.random.default_rng(7)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d*SR))/SR
def norm(x, rms): a = x[np.abs(x) > .05*np.abs(x).max()]; return x*(rms/np.sqrt((a**2).mean()))
def loud(x):                                                                    # EBU-style: 0.4 s blocks, blocks more than 10 dB under the average are ignored
    h = int(.4*SR); x = np.pad(x, (0, max(0, h-len(x)+1))); r = np.array([(x[i:i+h]**2).mean() for i in range(0, len(x)-h+1, h//4)]); r = r[r > r.mean()*.1]; return np.sqrt(r.mean())
def phone(x):                                                                   # caller = telephone band, evened out like a phone line does, soft clip, same loudness in every line
    x = norm(bp(x, 300, 3700), .15); e = np.sqrt(np.maximum(lp(x**2, 9, 1), 1e-9)); x = x*np.minimum(1.6, (np.maximum(e, .04)/.15)**-.45); x = np.tanh(x*1.4); return x*(.125/loud(x))

# Mas Sabar's pace: every line is brought up to this many letters per second (pitch is kept). Never slowed down, never more than 16% faster than recorded.
# Breaths between his sentences are cut down to BREATH seconds first.
PACE, FASTEST, BREATH = 16, 1.16, .3
def tempo(x, k): return x if k <= 1.005 else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={k:.4f}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float)
def quicker(x, words, end):                                                     # x starts at 0; returns the faster sound, its word times and its length
    h = int(.02*SR); e = np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0, len(x)-h, h)]); q = e < np.percentile(e, 95)*.045; cuts = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if (j-i)*.02 > BREATH and i > 3 and j < len(q)-3: cuts.append((i*.02+BREATH/2, j*.02-BREATH/2))
        i = max(j, i+1)
    gone = lambda t: sum(max(0, min(t, b)-a) for a, b in cuts); y = []; p = 0; f = int(.01*SR)
    for a, b in cuts+[(len(x)/SR, None)]:
        c = x[int(p*SR):int(a*SR)].copy(); c[:f] *= np.linspace(0, 1, f) if p else 1; c[-f:] *= np.linspace(1, 0, f) if b else 1; y.append(c); p = b
    k = min(FASTEST, max(1, PACE*(end-gone(end))/len(' '.join(w[0] for w in words)))); return tempo(np.concatenate(y), k), [(w, (a-gone(a))/k, (b-gone(b))/k) for w, a, b in words], k, sum(b-a for a, b in cuts)
HOLD = {'12': (.75, .72)}   # extra silence inside a line (cut point after its start, seconds): room for the thump before "Aduh"
# pause before each line, in seconds. The long ones are the comedy.
GAP = {'01': .55, '02': .35, '03': .3, '04': .3, '05': .3, '06': .35, '07': .3, '08': .85, '09': .35, '10': .35, '11': .4, '12': .6, '13': .5, '14': .4, '15': 3.0, '16': .45,
       '17': 2.0, '18': .65, '19': 1.5, '20': .75, '21': .3, '22': .55, '23': .35, '24': .85, '25': .6, '26': .6, '27': 2.0, '28': 6.9, '29': .75, '30': .8}
SRC = json.load(open(f'{ROOT}/voice/ep02/lines.json')); t = 0; lines = []; notes = []; take = {}
for l in SRC:
    a, b = l['span']; a = max(0, a-.05); x = load(f"{ROOT}/voice/ep02/{l['file']}")[int(a*SR):int((b+.10)*SR)]; l['words'] = [(w, p-a, q-a) for w, p, q in l['words']]; k = 1; cut = 0
    if l['who'] == 'sabar': x, l['words'], k, cut = quicker(x, l['words'], b-a)
    a, b = 0, len(x)/SR; f = int(.012*SR); x[:f] *= np.linspace(0, 1, f); x[-3*f:] *= np.linspace(1, 0, 3*f); l['note'] = f'x{k:.2f} -{cut:.2f}s' if l['who'] == 'sabar' else ''
    if l['id'] in HOLD:
        c, d = HOLD[l['id']]; i = int((c-a)*SR); x = np.concatenate([x[:i], np.zeros(int(d*SR)), x[i:]]); l['words'] = [(w, p+d*(p > c), q+d*(p > c)) for w, p, q in l['words']]; b += d
    t += GAP[l['id']]; take[l['id']] = norm(x, .15) if l['who'] == 'sabar' else phone(x)
    notes.append(l['note']); lines.append(dict(id=l['id'], who=l['who'], start=round(t, 3), end=round(t+b-a, 3), words=[dict(t=w, s=round(t+p-a, 3), e=round(t+q-a, 3)) for w, p, q in l['words']])); t += b-a
S = {l['id']: l['start'] for l in lines}; E = {l['id']: l['end'] for l in lines}
black = E['30']+1.7; total = black+2.6; N = int(total*SR)+1; dry, caller, fx = np.zeros(N), np.zeros(N), np.zeros(N)
def put(buf, x, at, g=1.0): i = int(at*SR); j = min(N, i+len(x)); buf[i:j] += x[:j-i]*g
for l in lines: put(dry if l['who'] == 'sabar' else caller, take[l['id']], l['start'], 1 if l['who'] == 'sabar' else .92)

ev = {}; word = lambda i, k: next(w for w in next(l for l in lines if l['id'] == i)['words'] if w['t'].lower().startswith(k))
def click(f=2300, d=.02): return bp(rng.normal(size=int(d*SR)), f*.6, f*1.6)*np.exp(-t_(d)*220)
def key(): d = .034; return (bp(rng.normal(size=int(d*SR)), 1300, 6000)*np.exp(-t_(d)*150) + .6*np.sin(2*np.pi*190*t_(d))*np.exp(-t_(d)*120))*rng.uniform(.75, 1.1)
def tone(fs, d): x = t_(d); return sum(np.sin(2*np.pi*f*x) for f in fs)/len(fs)*np.minimum(1, np.minimum(x, d-x)/.008)
def ring(): x = t_(.42); r = (np.sin(2*np.pi*950*x)+np.sin(2*np.pi*1180*x))*(.5+.5*np.tanh(6*np.sin(2*np.pi*22*x)))*np.minimum(1, np.minimum(x, .42-x)*60); return np.concatenate([r, np.zeros(int(.16*SR)), r])*.2
# typing: the same 0.17 s steps the hand uses in the picture, so every click lands on a key press
bump = word('12', 'aduh')['s']-.42
KEYS = [(E['03']-.4, E['04']+.1), (S['06']+.1, E['06']+.1), (S['10']+.1, S['11']+.3), (E['11']+.05, bump+.2)]; KEYS = [(round(a, 3), round(b, 3)) for a, b in KEYS if b-a > .5]
for a, b in KEYS:
    j = 0
    while a+j*.17+.29 < b: put(fx, key(), a+j*.17+.12, .20); j += 1
put(fx, click(1800, .03), .35, .5); put(fx, click(2600), .42, .3)                                         # picks up the call
th = np.sin(2*np.pi*np.cumsum(np.linspace(150, 70, int(.16*SR)))/SR)*np.exp(-t_(.16)*22)[:int(.16*SR)]     # he walks into something
cl = np.zeros(int(.5*SR))
for at, g in ((0, 1), (.09, .6), (.15, .8), (.27, .4)): q = click(1500, .05); cl[int(at*SR):int(at*SR)+len(q)] += q*g
put(caller, np.tanh(bp(np.concatenate([th*1.1, np.zeros(int(.34*SR))])+np.pad(cl, (0, max(0, int(.16*SR)+int(.34*SR)-len(cl))))[:int(.16*SR)+int(.34*SR)]*.9, 250, 3700)*2), bump, .34)
ev['bump'] = bump
ev['beep'] = E['26']+.45; put(caller, tone([697, 1209], .17), ev['beep'], .16)
ev['hangup'] = E['27']+.55; put(fx, click(1500, .04), ev['hangup'], .6); put(fx, click(2400), ev['hangup']+.07, .35)
ev['minyak'] = ev['hangup']+.5; ev['sniff1'] = ev['minyak']+.75; ev['sniff2'] = ev['minyak']+1.55
for k, d in (('sniff1', .5), ('sniff2', .75)): x = t_(d); put(fx, bp(rng.normal(size=len(x)), 1100, 4200)*np.sin(np.pi*x/d)**1.5*(.7+.3*x/d), ev[k], .10)
ev['rating'] = ev['minyak']+1.05; put(fx, tone([392, 494], .10), ev['rating'], .05); put(fx, tone([330, 392], .16), ev['rating']+.13, .05)
ev['stok'] = ev['rating']+1.3; ev['ring'] = S['28']-1.55; put(fx, ring(), ev['ring'], .75); ev['pickup'] = S['28']-.35; put(fx, click(1800, .03), ev['pickup'], .5); ev['black'] = black
put(fx, click(900, .05), black, .5)
# room tone: air conditioner + one tired lamp; it is what makes the silences feel long
x = t_(N/SR+.01)[:N]; amb = lp(rng.normal(size=N), 240)*.045 + .0045*np.sin(2*np.pi*100*x) + .0018*np.sin(2*np.pi*200*x)*(1+.4*np.sin(2*np.pi*.23*x)); g = np.ones(N); g[int(black*SR):] = 0; amb *= np.clip(lp(g, 14, 1), 0, 1)
ir = rng.normal(size=int(.22*SR))*np.exp(-t_(.22)*26); ir = lp(ir, 3800); ir /= np.sqrt((ir**2).sum())
mix = dry + .07*fftconvolve(dry, ir)[:N] + caller + fx + amb; mix = np.tanh(mix*1.1)/1.1; f = int(.2*SR); mix[-f:] *= np.linspace(1, 0, f); os.makedirs(f'{ROOT}/out/tmp', exist_ok=True); tmp = f'{ROOT}/out/tmp/ep02-mix.wav'
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; gain = -15-float(json.loads(m[m.rindex('{'):])['input_i'])
# one fixed gain for the whole episode (automatic levelling would lift the silences), then catch the peaks
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=disabled,aresample=48000', '-ar', '48000', '-ac', '2', f'{ROOT}/public/audio/ep02.wav'], check=True)
FPS = 30; nf = int(np.ceil(total*FPS)); hop = SR//FPS
def envl(b): e = np.array([np.sqrt((b[i*hop:(i+1)*hop]**2).mean()) if (i+1)*hop <= N else 0 for i in range(nf)]); return [round(float(v), 2) for v in np.clip(e/.24, 0, 1)]
json.dump(dict(fps=FPS, duration=round(total, 3), lines=lines, keys=KEYS, events={k: round(v, 3) for k, v in ev.items()}, envSabar=envl(dry)), open(f'{ROOT}/src/ep02/timeline.json', 'w'), ensure_ascii=False)
print('duration', round(total, 2), 's |', {k: round(v, 2) for k, v in ev.items()}, '| typing', KEYS)
for l, n in zip(lines, notes): print(f"{l['start']:6.2f} {l['end']:6.2f} {l['who']:8}{' '.join(w['t'] for w in l['words'])}  {n}")
