"""Narration for the films: Kokoro, voice "George" (British male).

  python voice.py script.txt out.wav [--length 60]

script.txt has one line per sentence, "<start seconds> | <text>". A line starting with # is ignored.
Writes a 48 kHz mono WAV with every sentence at its start time, plus out.json with the real start and end of each,
for timing captions and ducking the music. Stops if a sentence would run into the next one.
"""
import argparse, json, pathlib, urllib.request
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

VOICE, LANG, SPEED, SR = 'bm_george', 'en-gb', .92, 48000
URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
MODELS = pathlib.Path(__file__).parent / 'models'

def model(name):
    p = MODELS / name
    if not p.exists():
        MODELS.mkdir(exist_ok=True); part = p.with_suffix('.part')
        print('downloading', name); urllib.request.urlretrieve(URL + name, part); part.rename(p)
    return str(p)

def main():
    a = argparse.ArgumentParser(); a.add_argument('script'); a.add_argument('out'); a.add_argument('--length', type=float); a = a.parse_args()
    lines = [l.split('|', 1) for l in pathlib.Path(a.script).read_text().splitlines() if l.strip() and not l.startswith('#')]
    lines = sorted((float(t), s.strip()) for t, s in lines)
    k = Kokoro(model('kokoro-v1.0.onnx'), model('voices-v1.0.bin')); cues, clips = [], []
    for t, s in lines:
        x, sr = k.create(s, voice=VOICE, speed=SPEED, lang=LANG); x = resample_poly(x, SR // sr, 1)
        on = np.flatnonzero(np.abs(x) > .01); x = x[max(on[0] - 480, 0):on[-1] + 4800]          # start on the voice, keep the tail
        x[-2400:] *= np.linspace(1, 0, 2400); clips.append(x); cues.append({'start': t, 'end': round(t + len(x) / SR, 3), 'text': s})
    ends = [c['start'] for c in cues[1:]] + [a.length or cues[-1]['end']]
    for c, e in zip(cues, ends): print(f"{c['start']:7.2f} -> {c['end']:6.2f}  {'OVERRUNS by %.2f s  ' % (c['end'] - e) if c['end'] > e else ''}{c['text']}")
    if any(c['end'] > e for c, e in zip(cues, ends)): raise SystemExit('Move or shorten the lines marked OVERRUNS.')
    y = np.zeros(round(SR * ends[-1]) + 1)
    for c, x in zip(cues, clips): i = round(c['start'] * SR); y[i:i + len(x)] += x[:len(y) - i]
    y = y[:-1] * .7 / np.abs(y).max(); sf.write(a.out, y, SR); pathlib.Path(a.out).with_suffix('.json').write_text(json.dumps(cues, indent=1))

main()
