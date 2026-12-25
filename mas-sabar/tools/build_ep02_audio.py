"""Build the Ep02 "WiFi Mati" soundtrack + timeline. Usage: python3 tools/build_ep02_audio.py
Places the VoxCPM2 takes (voice/ep02/*.wav, described in voice/ep02/lines.json) with the pauses from the script,
synthesises the sound effects, and writes public/audio/ep02.wav and src/ep02/timeline.json."""
from sound import *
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
master(dry, caller, fx, room(N, black), f'{ROOT}/public/audio/ep02.wav')
json.dump(dict(fps=FPS, duration=round(total, 3), lines=lines, keys=KEYS, events={k: round(v, 3) for k, v in ev.items()}, envSabar=envelope(dry)), open(f'{ROOT}/src/ep02/timeline.json', 'w'), ensure_ascii=False)
print('duration', round(total, 2), 's |', {k: round(v, 2) for k, v in ev.items()}, '| typing', KEYS)
for l, n in zip(lines, notes): print(f"{l['start']:6.2f} {l['end']:6.2f} {l['who']:8}{' '.join(w['t'] for w in l['words'])}  {n}")
