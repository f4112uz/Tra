"""Build the Ep03 "Kode Rahasia" soundtrack + timeline. Usage: python3 tools/build_ep03_audio.py
Same method as Episode 2: voice/ep03/*.wav + lines.json in, public/audio/ep03.wav and src/ep03/timeline.json out."""
from sound import *
# pause before each line, in seconds. The long ones are the comedy.
GAP = {'01': .75, '02': .3, '03': .3, '04': 2.4, '05': .3, '06': .5, '07': .8, '08': .45, '09': .35, '10': 2.7, '11': .45, '12': 1.1, '13': 2.55, '14': 1.5, '15': .35}
CALM = 17
TIGHT = {'13': .24, '14': .2}                                                   # longest silence allowed inside these lines
def tighten(x, words, most):
    h = int(.01*SR); e = np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0, len(x)-h, h)]); q = e < np.percentile(e, 95)*.045; cuts = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if (j-i)*.01 > most and i > 5 and j < len(q)-5: cuts.append((i*.01+most*.6, j*.01-most*.4))
        i = max(j, i+1)
    gone = lambda t: sum(max(0, min(t, b)-a) for a, b in cuts); f = int(.008*SR); y = []; p = 0
    for a, b in cuts+[(len(x)/SR, None)]: c = x[int(p*SR):int(a*SR)].copy(); c[:f] *= np.linspace(0, 1, f) if p else 1; c[-f:] *= np.linspace(1, 0, f) if b else 1; y.append(c); p = b
    return np.concatenate(y), [(w, a-gone(a), b-gone(b)) for w, a, b in words], sum(b-a for a, b in cuts)
SRC = json.load(open(f'{ROOT}/voice/ep03/lines.json')); t = 0; lines = []; notes = []; take = {}
for l in SRC:
    i, (a, b) = l['id'], l['span']; a = max(0, a-.05); x = load(f"{ROOT}/voice/ep03/{l['file']}")[int(a*SR):int((b+.10)*SR)]; W = [(w, p-a, q-a) for w, p, q in l['words']]; k = 1; cut = 0
    if l['who'] == 'sabar': x, W, k, cut = quicker(x, W, b-a)
    else:                                                                       # callers: a rushed reading is slowed a little, to CALM letters per second at most 12%
        k = max(.88, min(1, CALM/(len(' '.join(w for w, _, _ in W))/(b-a)))); x = x if k > .995 else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={k:.4f}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float); W = [(w, p/k, q/k) for w, p, q in W]
    if i in TIGHT: x, W, c = tighten(x, W, TIGHT[i]); cut += c
    d = len(x)/SR; f = int(.012*SR); x[:f] *= np.linspace(0, 1, f); x[-3*f:] *= np.linspace(1, 0, 3*f); t += GAP[i]; take[i] = norm(x, .15) if l['who'] == 'sabar' else phone(x)
    notes.append(f'x{k:.2f} -{cut:.2f}s'); lines.append(dict(id=i, who=l['who'], start=round(t, 3), end=round(t+d, 3), words=[dict(t=w, s=round(t+p, 3), e=round(t+q, 3)) for w, p, q in W])); t += d
L = {l['id']: l for l in lines}; S = {i: l['start'] for i, l in L.items()}; E = {i: l['end'] for i, l in L.items()}; word = lambda i, k: next(w for w in L[i]['words'] if w['t'].lower().startswith(k))
black = E['15']+1.2; total = black+2.9; N = int(total*SR)+1; dry, caller, fx = np.zeros(N), np.zeros(N), np.zeros(N)
def put(buf, x, at, g=1.0): i = int(at*SR); j = min(N, i+len(x)); buf[i:j] += x[:j-i]*g
for l in lines: put(dry if l['who'] == 'sabar' else caller, take[l['id']], l['start'], 1 if l['who'] == 'sabar' else .92)
ev = {'sms': .22}
def bell(f, d): return np.sin(2*np.pi*f*t_(d))*np.exp(-t_(d)*13)*np.minimum(1, t_(d)*400)
put(caller, bell(1320, .3), ev['sms'], .16); put(caller, bell(1760, .4), ev['sms']+.11, .16)                                     # her phone: the code arrives
# typing: [time, finger]. He stops dead at the second number. The picture uses the same list.
taps = []; stop = word('03', 'delapan')['s']+.1
for a, b in ((.1, E['01']+.05), (E['02']-.15, stop)):
    q = a
    while q+.29 < b+.29 and q < b: taps.append([round(q, 3), int(rng.choice([f for f in range(4) if not taps or f != taps[-1][1]]))]); q += .17
for q, _ in taps: put(fx, key(), q+.12, .20)
ev['cancel'] = E['06']+.12; taps.append([round(ev['cancel']-.12, 3), 1]); put(fx, key(), ev['cancel'], .5); put(fx, tone([392, 494], .09), ev['cancel']+.1, .05); put(fx, tone([294, 349], .15), ev['cancel']+.21, .05)
ev['hangup'] = E['12']+.5; put(fx, click(1500, .04), ev['hangup'], .6); put(fx, click(2400), ev['hangup']+.07, .35)
ev['stok'] = ev['hangup']+.25; ev['ring'] = ev['hangup']+.75; put(fx, ring(), ev['ring'], .75); ev['pickup'] = S['13']-.3; put(fx, click(1800, .03), ev['pickup'], .5)
for i, g in (('03', .05), ('14', .05)):                                                                                              # each number drops into its box
    for w in L[i]['words'][-4:]: put(fx, bp(rng.normal(size=int(.03*SR)), 500, 1500)*np.exp(-t_(.03)*160), w['s'], g*3)
ev['old'] = E['14']+.12; put(fx, tone([294, 349], .15), ev['old'], .05); ev['black'] = black; put(fx, click(900, .05), black, .5)
os.makedirs(f'{ROOT}/src/ep03', exist_ok=True); master(dry, caller, fx, room(N, black), f'{ROOT}/public/audio/ep03.wav')
json.dump(dict(fps=FPS, duration=round(total, 3), lines=lines, taps=taps, events={k: round(v, 3) for k, v in ev.items()}, envSabar=envelope(dry)), open(f'{ROOT}/src/ep03/timeline.json', 'w'), ensure_ascii=False)
print('duration', round(total, 2), 's |', {k: round(v, 2) for k, v in ev.items()})
for l, n in zip(lines, notes): print(f"{l['start']:6.2f} {l['end']:6.2f} {l['who']:8}{' '.join(w['t'] for w in l['words'])}  {n}")
