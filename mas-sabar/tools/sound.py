"""Shared by every episode: phone line, Mas Sabar's pace, keyboard, clicks, ringing, room tone, loudness."""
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
def click(f=2300, d=.02): return bp(rng.normal(size=int(d*SR)), f*.6, f*1.6)*np.exp(-t_(d)*220)
def key(): d = .034; return (bp(rng.normal(size=int(d*SR)), 1300, 6000)*np.exp(-t_(d)*150) + .6*np.sin(2*np.pi*190*t_(d))*np.exp(-t_(d)*120))*rng.uniform(.75, 1.1)
def tone(fs, d): x = t_(d); return sum(np.sin(2*np.pi*f*x) for f in fs)/len(fs)*np.minimum(1, np.minimum(x, d-x)/.008)
def ring(): x = t_(.42); r = (np.sin(2*np.pi*950*x)+np.sin(2*np.pi*1180*x))*(.5+.5*np.tanh(6*np.sin(2*np.pi*22*x)))*np.minimum(1, np.minimum(x, .42-x)*60); return np.concatenate([r, np.zeros(int(.16*SR)), r])*.2
def room(N, black):                                                             # air conditioner + one tired lamp; it is what makes the silences feel long
    x = t_(N/SR+.01)[:N]; amb = lp(rng.normal(size=N), 240)*.045 + .0045*np.sin(2*np.pi*100*x) + .0018*np.sin(2*np.pi*200*x)*(1+.4*np.sin(2*np.pi*.23*x)); g = np.ones(N); g[int(black*SR):] = 0; return amb*np.clip(lp(g, 14, 1), 0, 1)
def master(dry, caller, fx, amb, out):                                          # mix, one fixed gain for the whole episode (automatic levelling would lift the silences), then catch the peaks
    N = len(dry); ir = rng.normal(size=int(.22*SR))*np.exp(-t_(.22)*26); ir = lp(ir, 3800); ir /= np.sqrt((ir**2).sum())
    mix = dry + .07*fftconvolve(dry, ir)[:N] + caller + fx + amb; mix = np.tanh(mix*1.1)/1.1; f = int(.2*SR); mix[-f:] *= np.linspace(1, 0, f); os.makedirs(f'{ROOT}/out/tmp', exist_ok=True); tmp = f'{ROOT}/out/tmp/mix-{os.path.basename(out)}'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1)*32767).astype(np.int16).tobytes())
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; gain = -15-float(json.loads(m[m.rindex('{'):])['input_i'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=disabled,aresample=48000', '-ar', '48000', '-ac', '2', out], check=True)
FPS = 30
def envelope(b): hop = SR//FPS; e = np.array([np.sqrt((b[i*hop:(i+1)*hop]**2).mean()) if (i+1)*hop <= len(b) else 0 for i in range(int(np.ceil((len(b)-1)/SR*FPS)))]); return [round(float(v), 2) for v in np.clip(e/.24, 0, 1)]
