"""Adds George to a finished film. The picture is copied untouched; only the sound is remixed.

  python narrate.py film.mp4 soundtrack.wav script.txt out.mp4

soundtrack.wav is the film's own soundtrack from its tools/audio.py. Under each line it dips just far enough for the
voice to be clear: a quiet passage barely moves, a loud one moves more, and the bass moves half as much as the rest.
"""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from voice import speak, SR

CLEAR, LEAST, MOST = 11.0, 3.0, 12.0        # dB: voice above soundtrack in the speech band, smallest dip, largest dip
VOICE, CEIL, LOUD = -14.0, 10 ** (-1.9 / 20), -14.0      # dB rms of the spoken parts; peak ceiling; finished loudness in LUFS
db = lambda x: 20 * np.log10(np.maximum(x, 1e-6))
flt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
rms = lambda x: np.sqrt(np.mean(x ** 2))

def polish(v):
    """Rumble out, a little warmth and presence, even level, and a small room so it sits in the film."""
    v = flt(v, 'highpass', 75); v = v + .22 * flt(v, 'bandpass', [130, 260]) + .30 * flt(v, 'bandpass', [2400, 5200])
    e = np.sqrt(uniform_filter1d(v ** 2, int(.030 * SR)) + 1e-9); over = np.maximum(db(e) - (db(e.max()) - 14), 0); v = v * 10 ** (-over * .5 / 20)
    r = np.random.default_rng(3); n = int(.45 * SR); t = np.arange(n) / SR; out = np.stack([v, v], 1)
    for c in (0, 1):
        ir = r.standard_normal(n) * np.exp(-t / .085) * np.minimum(1, t / .006); ir = flt(flt(ir, 'lowpass', 4500, 1), 'highpass', 250); ir /= np.sqrt((ir ** 2).sum())
        m = len(v) + n; out[:, c] += .13 * np.fft.irfft(np.fft.rfft(v, m) * np.fft.rfft(ir, m), m)[:len(v)]
    return out

film, bed, script, out = sys.argv[1:5]
bed, sr = sf.read(bed, always_2d=True); assert sr == SR; N = len(bed)
y, cues = speak(script, N / SR); v = polish(y)
said = np.zeros(N, bool)
for c in cues: said[round(c['start'] * SR):round((c['end'] - .1) * SR)] = True
v *= 10 ** ((VOICE - db(rms(v[said]))) / 20)

band = lambda x: sosfiltfilt(butter(2, [300, 4000], 'bandpass', fs=SR, output='sos'), x, axis=0)
vb, bb, dip = band(v), band(bed), np.zeros(N)
for c in cues:
    i, j = round(c['start'] * SR), round((c['end'] - .1) * SR); gap = db(rms(vb[i:j])) - db(rms(bb[i:j]))
    c['dip'] = round(float(np.clip(CLEAR - gap, LEAST, MOST)), 1); c['clear'] = round(float(gap + c['dip']), 1)
    a, b = max(0, i - int(.12 * SR)), min(N, j + int(.10 * SR)); dip[a:b] = np.maximum(dip[a:b], c['dip'])
w = int(.16 * SR); dip = uniform_filter1d(uniform_filter1d(dip, w, mode='wrap'), w, mode='wrap')      # eased in and out, continuous over the loop
low = sosfiltfilt(butter(2, 180, 'lowpass', fs=SR, output='sos'), np.concatenate([bed[-SR:], bed, bed[:SR]]), axis=0)[SR:-SR]
mix = low * 10 ** (-dip * .5 / 20)[:, None] + (bed - low) * 10 ** (-dip / 20)[:, None] + v
need = np.minimum(1, CEIL / np.maximum(np.abs(mix).max(1), 1e-9)); w = int(.005 * SR); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1, mode='wrap'), 2 * w + 1, mode='wrap'); mix *= g[:, None]
for c in cues: print(f"{c['start']:6.2f}  dip {c['dip']:4.1f} dB  voice clear by {c['clear']:4.1f} dB  {c['text']}")
print('limiter at most %.1f dB, peak %.1f dBFS' % (-db(g.min()), db(np.abs(mix).max())))
with tempfile.TemporaryDirectory() as d:
    sf.write(d + '/mix.wav', mix, SR, 'PCM_24')
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', d + '/mix.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    trim = min(0, LOUD - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])); sf.write(d + '/mix.wav', mix * 10 ** (trim / 20), SR, 'PCM_24'); print('trimmed by %.1f dB to %.0f LUFS' % (trim, LOUD))
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', film, '-i', d + '/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', str(N / SR), '-movflags', '+faststart', out], check=True)
pathlib.Path(out).with_suffix('.cues.json').write_text(json.dumps(cues, indent=1)) if '--cues' in sys.argv else None
