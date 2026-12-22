"""Narration for the films: Kokoro, voice "George" (British male).

  python voice.py script.txt out.wav [--length 60]

script.txt has one line per sentence: "<start> | <text>" or "<start>-<latest end> | <text>", in seconds.
With a latest end, the line is read up to 15% faster if that is what it takes to fit. A line starting with # is ignored.
Writes a 48 kHz mono WAV with every sentence at its start time, plus out.json with the real start and end of each.
Stops if a sentence misses its end or would run into the next one.
"""
import argparse, json, pathlib, urllib.request
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

VOICE, LANG, SPEED, FASTEST, SR = 'bm_george', 'en-gb', .92, 1.15, 48000
URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
MODELS = pathlib.Path(__file__).parent / 'models'

def model(name):
    p = MODELS / name
    if not p.exists():
        MODELS.mkdir(exist_ok=True); part = p.with_suffix('.part')
        print('downloading', name); urllib.request.urlretrieve(URL + name, part); part.rename(p)
    return str(p)

def say(k, text, speed):
    x, sr = k.create(text, voice=VOICE, speed=speed, lang=LANG); x = resample_poly(x, SR // sr, 1)
    on = np.flatnonzero(np.abs(x) > .01); x = x[max(on[0] - 480, 0):on[-1] + 4800].copy()      # start on the voice, keep the tail
    x[-2400:] *= np.linspace(1, 0, 2400); return x

def speak(script, length=None):
    """Returns the narration as a mono track and its cues."""
    k = Kokoro(model('kokoro-v1.0.onnx'), model('voices-v1.0.bin')); cues, clips = [], []
    for l in pathlib.Path(script).read_text().splitlines():
        if not l.strip() or l.startswith('#'): continue
        when, text = l.split('|', 1); t, _, by = when.strip().partition('-'); t, by, speed = float(t), float(by or 1e9), SPEED
        x = say(k, text.strip(), speed)
        for _ in range(3):
            if t + len(x) / SR <= by or speed >= FASTEST: break
            speed = min(FASTEST, speed * len(x) / SR / (by - t) * 1.01); x = say(k, text.strip(), speed)
        clips.append(x); cues.append({'start': t, 'end': round(t + len(x) / SR, 3), 'by': by, 'speed': round(speed, 2), 'text': text.strip()})
    ends = [min(c['by'], n) for c, n in zip(cues, [c['start'] for c in cues[1:]] + [length or cues[-1]['end']])]
    for c, e in zip(cues, ends): print(f"{c['start']:7.2f} -> {c['end']:6.2f}  x{c['speed']:.2f}  {'LATE by %.2f s  ' % (c['end'] - e) if c['end'] > e else ''}{c['text']}")
    if any(c['end'] > e for c, e in zip(cues, ends)): raise SystemExit('Move or shorten the lines marked LATE.')
    y = np.zeros(round(SR * (length or cues[-1]['end'])) + 1)
    for c, x in zip(cues, clips): i = round(c['start'] * SR); y[i:i + len(x)] += x[:len(y) - i]; c.pop('by')
    return y[:-1] * .7 / np.abs(y).max(), cues

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('script'); a.add_argument('out'); a.add_argument('--length', type=float); a = a.parse_args()
    y, cues = speak(a.script, a.length); sf.write(a.out, y, SR); pathlib.Path(a.out).with_suffix('.json').write_text(json.dumps(cues, indent=1))
