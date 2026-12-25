"""Build Ep01 soundtrack + timeline. Usage: python3 tools/build_audio.py
Cuts the ElevenLabs takes into lines, places them with comedy beats, synthesises
all sound effects, and writes public/audio/ep01.wav and src/ep01/timeline.json."""
import json, subprocess, wave, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)

def load(name, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f'{ROOT}/voice/{name}.mp3']
    if af: cmd += ['-af', af]
    raw = subprocess.run(cmd + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def bp(x, lo, hi, o=4): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d*SR))/SR
def norm(x, rms):
    a = x[np.abs(x) > .02]
    return x*(rms/np.sqrt((a**2).mean()))
def phone(x, lo=300, hi=3900, drive=1.4):      # caller = telephone band + soft clip
    y = bp(x, lo, hi, 2); y = norm(y, .16); return np.tanh(y*drive)/(drive*.86)

SPEED = {'sabar': 1.04, 'ibu': 1.08, 'bocah': 1.0}      # atempo keeps pitch
VO = {'sabar': norm(load('sabar', 'atempo=1.04'), .15), 'ibu': phone(load('ibu', 'atempo=1.08')),
      'bocah': phone(load('bocah', 'asetrate=44100*1.07,aresample=44100,atempo=1/1.07'), 220, 5200, 1.1)}

W = lambda s: [(w.split('|')[0], float(w.split('|')[1]), float(w.split('|')[2])) for w in s.split()]
# id, speaker, gap before, cut start, cut end, words|start|end (times from the TTS alignment)
L = [
('I1','ibu',.18,.06,3.42,W('MAS!|.16|.80 Kartu|.96|1.24 ATM|1.28|1.68 saya|1.76|1.92 ditolak|2.12|2.56 TUJUH|2.64|2.80 mesin!|2.92|3.32')),
('S1','sabar',.38,.10,2.62,W('Baik,|.16|.44 Bu.|.48|.92 Dengan|1.12|1.36 Sabar|1.44|1.92 di|2.0|2.08 sini.|2.12|2.6')),
('I2','ibu',.12,4.48,6.15,W('Saya|4.613|4.8 nggak|4.84|4.96 bisa|5.04|5.2 sabar!|5.36|6.08')),
('S2','sabar',.55,3.92,6.70,W('Betul,|4.24|4.52 Bu.|4.56|4.96 Yang|5.12|5.28 Sabar,|5.36|6.0 saya.|6.16|6.6')),
('I3','ibu',.35,7.18,12.30,W('Saya|7.333|7.52 keliling|7.6|8.08 dari|8.12|8.32 subuh!|8.4|8.88 Mesinnya|9.04|9.36 rusak|9.44|9.68 semua!|9.76|10.52 Bank|10.72|10.88 macam|10.96|11.28 apa|11.44|11.68 ini!|11.76|12.24')),
('S3','sabar',.35,7.64,10.52,W('Mohon|7.68|7.84 maaf,|7.92|8.24 Bu.|8.32|8.6 Boleh|8.8|8.96 dibacakan|9.04|9.52 nomor|9.6|9.76 di|9.84|9.92 kartunya?|10.04|10.44')),
('I4','ibu',.30,13.19,16.56,W('Nggak|13.351|13.44 ada|13.56|13.68 nomornya.|13.8|14.68 Adanya|14.88|15.2 gambar|15.32|15.44 dinosaurus.|15.52|16.5')),
('S4','sabar',1.65,11.47,12.92,W('Dinosaurus,|11.653|12.56 Bu?|12.64|12.867')),
('I5','ibu',.40,17.76,19.18,W('Lagi|17.84|18.0 main|18.08|18.24 basket.|18.32|19.08')),
('S5','sabar',3.75,13.60,16.12,W('Di|13.68|13.76 bawah|13.8|14.0 dinosaurusnya,|14.08|15.24 ada|15.28|15.44 tulisan?|15.52|16.133')),
('I6','ibu',.22,20.14,24.30,W('Ada.|20.24|20.96 Zona|21.12|21.36 Ceria!|21.44|22.16 Main|22.32|22.56 terus,|22.64|23.2 hepi|23.28|23.6 terus!|23.68|24.26')),
('S6','sabar',1.45,16.80,19.36,W('Ibu…|16.88|17.72 itu|17.76|18.0 kartu|18.12|18.28 game|18.32|18.56 center.|18.88|19.32')),
('I7','ibu',.30,25.30,28.68,W('Lho,|25.427|25.867 tapi|25.893|26.08 ada|26.16|26.24 saldonya,|26.32|27.0 Mas!|27.04|27.48 Empat|27.52|27.76 puluh|27.84|27.92 ribu!|28.08|28.6')),
('S7','sabar',.60,19.94,22.42,W('Itu|20.0|20.2 saldo|20.24|20.56 untuk|20.64|20.8 main|20.88|20.96 capit|21.04|21.28 boneka,|21.44|21.8 Bu.|21.84|22.4')),
('S8','sabar',.45,22.74,25.62,W('Kartu|22.8|23.08 ATM-nya,|23.12|24.133 terakhir|24.187|24.48 Ibu|24.52|24.64 pegang|24.72|24.96 di|25.0|25.04 mana?|25.12|25.56')),
('I8','ibu',.40,29.62,32.92,W('Oh!|29.76|30.28 Saya|30.32|30.48 kasih|30.56|30.8 cucu|30.84|31.04 saya.|31.12|31.72 Dia|31.84|32.0 lagi|32.08|32.24 di|32.32|32.4 mal.|32.48|32.84')),
('S9','sabar',1.10,26.15,28.44,W('Cucunya…|26.23|27.147 tahu|27.173|27.36 PIN|27.44|27.52 Ibu?|27.68|28.42')),
('I9','ibu',.22,33.80,36.30,W('Tahu,|33.907|34.28 dong!|34.32|34.84 Kan|34.88|35.04 tanggal|35.16|35.28 lahir|35.36|35.6 dia!|35.68|36.2')),
('S10','sabar',7.05,28.57,30.45,W('Kartunya|28.64|29.04 saya|29.08|29.2 blokir|29.28|29.6 sekarang|29.64|29.92 ya,|30.0|30.16 Bu.|30.24|30.36')),
('I10','ibu',.06,37.20,39.39,W('JANGAN!|37.347|38.107 Nanti|38.133|38.32 dia|38.4|38.56 nangis!|38.6|39.36')),
('S11','sabar',3.15,31.03,34.98,W('Bank|31.36|31.52 Maju|31.56|31.76 Mundur,|31.84|32.72 dengan|32.8|32.96 Sabar.|33.16|34.0 Ada|34.05|34.16 yang|34.2|34.24 bisa|34.293|34.4 dibantu?|34.453|34.95')),
('B1','bocah',.35,.06,4.98,W('Om,|.16|.76 mesinnya|.96|1.44 rusak.|1.68|2.44 Padahal|2.64|3.12 tadi|3.2|3.36 aku|3.44|3.6 menang|3.68|3.92 terus.|4.0|4.88')),
('S12','sabar',1.30,35.40,36.50,W('Menang|35.547|35.68 berapa,|35.76|36.107 Dek?|36.133|36.48')),
('B2','bocah',.45,5.88,7.19,W('Lima|5.92|6.08 juta!|6.32|7.18')),
]
TAIL, END = 2.7, 3.9          # frozen-smile beat, end card
t = 0; lines = []; starts = {}
for id_, who, gap, a, b, words in L:
    k = SPEED[who]; a, b, words = a/k, b/k, [(w, x/k, y/k) for w, x, y in words]
    t += gap; s = t; starts[id_] = s
    lines.append(dict(id=id_, who=who, start=round(s,3), end=round(s+b-a,3),
                      words=[dict(t=w, s=round(s+x-a,3), e=round(s+y-a,3)) for w, x, y in words], _cut=(a,b)))
    t = s + b - a
speech_end = t; endcard = t + TAIL; total = endcard + END
N = int(total*SR)+1; dry = np.zeros(N); fx = np.zeros(N); caller = np.zeros(N)
def put(buf, x, at, g=1.0):
    i = int(at*SR); j = min(N, i+len(x)); 
    if i < N: buf[i:j] += x[:j-i]*g
E_ = {l['id']: l['end'] for l in lines}
for l in lines:
    a, b = l.pop('_cut'); x = VO[l['who']][int(a*SR):int(b*SR)].copy()
    f = int(.012*SR); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
    put(dry if l['who']=='sabar' else caller, x, l['start'], 1.0 if l['who']=='sabar' else .92)

# ---- synthesised effects ----
def tone(f, d, dec=8, h=(1,)): 
    x = t_(d); return sum(a*np.sin(2*np.pi*f*(i+1)*x) for i, a in enumerate(h))*np.exp(-dec*x)
def ring():
    x = t_(.42); r = (np.sin(2*np.pi*950*x)+np.sin(2*np.pi*1180*x))*(.5+.5*np.sign(np.sin(2*np.pi*22*x)))
    r *= np.minimum(1, (0.42-x)*30); return np.concatenate([r, np.zeros(int(.14*SR)), r])*.3
def key():
    d = .028; return bp(rng.normal(size=int(d*SR)), 1400, 6500, 2)*np.exp(-t_(d)[:int(d*SR)]*170)
def ding(): 
    y = np.zeros(int(.9*SR)); a = tone(1318, .9, 7, (1,.3)); b = tone(1760, .75, 7, (1,.3)); y[:len(a)] += a; k=int(.11*SR); y[k:k+len(b)] += b[:len(y)-k]; return y*.35
def whoosh(d=.3): 
    x = t_(d); return lp(rng.normal(size=len(x)), 1800)*np.sin(np.pi*x/d)**2*.5
def blip(f0, f1, d=.16): 
    x = t_(d); f = np.linspace(f0, f1, len(x)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*9)*.35
def saron(f, d=1.4): return tone(f, d, 3.4, (1,.0,.32,.0,.14))*.4 + tone(f*2.76, d, 9)*.12   # metallophone bar
def pluck(f): return tone(f, .3, 16, (1,.5,.25))*.5
def cash(d): 
    y = np.zeros(int(d*SR)); 
    for k in np.arange(0, d-.03, 1/19): put_local(y, bp(rng.normal(size=int(.022*SR)), 700, 4200, 2)*np.hanning(int(.022*SR)), k)
    return y*.8
def put_local(y, x, at): i=int(at*SR); y[i:i+len(x)] += x[:max(0,len(y)-i)]
def chip():                                    # tiny arcade jingle
    seq = [523,659,784,1047,784,1047,1319,1568]; y = []
    for f in seq: x = t_(.085); y.append(np.sign(np.sin(2*np.pi*f*x))*np.exp(-x*7)*.22)
    return lp(np.concatenate(y), 6500)
def typing(d, rate=11):
    y = np.zeros(int(d*SR)+2000); k = 0
    while k < d-.05: put_local(y, key(), k); k += rng.uniform(.5,1.5)/rate
    return y

ev = {}
ev['twitch1'] = E_['I4']+.95;  put(fx, pluck(311), ev['twitch1'], .55); put(fx, pluck(294), ev['twitch1']+.16, .5)
ev['ticket_in'] = E_['I5']+.55; ev['ticket_out'] = starts['S5']-.45
put(fx, whoosh(.22), ev['ticket_in']-.08, .35)
ev['ticket_type'] = ev['ticket_in']+.35; put(fx, typing(1.75, 13), ev['ticket_type'], .5)
put(fx, tone(660,.25,14,(1,.4)), ev['ticket_type']+2.0, .25)
w6 = {w['t']: w['s'] for w in next(l for l in lines if l['id']=='I6')['words']}
ev['card_in'] = w6['Zona']-.06; ev['card_out'] = E_['I6']+.35
put(fx, chip(), ev['card_in'], .42); put(fx, chip(), ev['card_in']+1.6, .30)
ev['twitch2'] = E_['I6']+.95; put(fx, pluck(294), ev['twitch2'], .5)
ev['cctv_in'] = E_['I9']+.55; ev['cctv_out'] = ev['cctv_in']+3.4
put(fx, whoosh(.22), ev['cctv_in']-.08, .3); put(fx, ding(), ev['cctv_in']+.25, .8); put(fx, cash(.95), ev['cctv_in']+.6, .55)
ev['notif1'] = ev['cctv_in']+.25; ev['notif2'] = ev['cctv_in']+1.75
put(fx, ding(), ev['notif2'], .8); put(fx, cash(.95), ev['notif2']+.35, .55)
ev['minyak_in'] = ev['cctv_out']+.15; ev['minyak_out'] = starts['S10']-.30
for k in range(5): put(fx, bp(rng.normal(size=int(.2*SR)), 900, 3000, 2)*np.hanning(int(.2*SR)), ev['minyak_in']+.75+k*.33, .22)
put(fx, tone(1900,.05,40), ev['minyak_in']+.42, .4)                                   # cap pop
ev['later_in'] = E_['I10']+.12; ev['later_out'] = ev['later_in']+1.4
for i, f in enumerate([392, 415, 587]): put(fx, saron(f), ev['later_in']+.05+i*.17, .5)
ev['ring2'] = ev['later_out']+.1; put(fx, ring(), ev['ring2'], .55)
ev['twitch3'] = E_['B2']+.75; put(fx, pluck(294), ev['twitch3'], .5); put(fx, pluck(277), ev['twitch3']+.55, .5)
ev['endcard'] = endcard
for i, f in enumerate([294, 311, 440, 415, 587]): put(fx, saron(f, 2.2), endcard+.1+i*.19, .55)
ev['endfill'] = endcard+1.5; put(fx, blip(420, 1250, .5), ev['endfill'], .55)

# patience meter: value from time t (seconds)
pat = [(0,100),(E_['I2'],92),(E_['I3'],81),(E_['I4'],64),(E_['I5'],52),(E_['I6'],41),(E_['I7'],33),(E_['I8'],24),(E_['I9'],12),
       (ev['minyak_in']+2.2,30),(E_['I10'],15),(E_['B1'],7),(E_['B2'],1)]
for (a, v), (_, p) in zip(pat[1:], pat[:-1]): put(fx, blip(300, 720, .34) if v > p else blip(620, 330, .16), a, .42 if v > p else .30)

# room tone: AC hum + distant agents murmuring; ducks away on black / end card
x = t_(N/SR+.01)[:N]; amb = lp(rng.normal(size=N), 260)*.05 + .004*np.sin(2*np.pi*100*x)
mur = bp(rng.normal(size=N), 260, 1300, 2); env = lp(np.abs(rng.normal(size=N)), 3.2); env = np.clip((env-env.mean())/env.std()*.5+.6, 0, 2)
amb += mur*env*.014
gate = np.ones(N)
for a, b in [(ev['later_in'], ev['later_out']), (endcard, total)]: gate[int(a*SR):int(b*SR)] = .12
amb *= lp(gate, 18, 1)
ir = rng.normal(size=int(.22*SR))*np.exp(-t_(.22)*26); ir = lp(ir, 3800); ir /= np.sqrt((ir**2).sum())
mix = dry + .10*fftconvolve(dry, ir)[:N] + caller + fx*.8 + amb
mix = np.tanh(mix*1.15)/1.1; f = int(.35*SR); mix[-f:] *= np.linspace(1,0,f)
tmp = f'{ROOT}/out/tmp/mix.wav'
with wave.open(tmp, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-ac','2',f'{ROOT}/public/audio/ep01.wav'], check=True)

# per-frame loudness of each voice (30 fps) drives mouth opening and the caller waveform
FPS = 30; nf = int(np.ceil(total*FPS)); hop = SR//FPS
def envl(b):
    e = np.array([np.sqrt((b[i*hop:(i+1)*hop]**2).mean()) if i*hop < N else 0 for i in range(nf)]); return [round(float(v),2) for v in np.clip(e/.24, 0, 1)]
json.dump(dict(fps=FPS, frames=nf, duration=round(total,3), lines=lines, events={k: round(v,3) for k,v in ev.items()},
               patience=[[round(a,3),v] for a,v in pat], envSabar=envl(dry), envCaller=envl(caller)), open(f'{ROOT}/src/ep01/timeline.json','w'), ensure_ascii=False)
print('duration', round(total,2), 's; frames', nf); print({k: round(v,2) for k,v in ev.items()})
for l in lines: print(f"{l['start']:6.2f} {l['end']:6.2f} {l['who']:6} {' '.join(w['t'] for w in l['words'])}")
