"""Checks every Episode 3 reading (words, speed) and exports the chosen ones to voice/ep03/ + lines.json (script words with measured times).
usage: pick_ep03.py check <files...>          prints what a speech recogniser hears
       pick_ep03.py export <dir> 01=1 02=2 ... (take per line; 03, 09, 13 and 15 are cut straight from the approved voice samples)"""
import sys,os,re,json,glob,numpy as np,librosa,soundfile as sf
from faster_whisper import WhisperModel
from ep03 import E
X={k:(w,x) for k,w,x in E}; HERE=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(HERE,'../../voice/ep03')
FROM={'03':('ref_endang',0),'09':('ref_endang',1),'13':('ref_rizky',0),'15':('ref_rizky',1)}
M=WhisperModel('m/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=4); NUM={'4':'empat','8':'delapan','2':'dua','9':'sembilan'}
norm=lambda s: re.sub(r'[^a-z]','',re.sub(r'^(e?ng+ak|gak|ga)\b','nggak',s.lower().strip()).replace('loh','lho'))
def hear(y):
    g,_=M.transcribe(y,language='id',beam_size=5,word_timestamps=True,condition_on_previous_text=False,initial_prompt='Kodenya: empat, delapan, dua, sembilan. Ya nggak, lah, Mas. SMS-nya sudah masuk, Bu.'); H=[]
    for w in (w for s in g for w in s.words):                      # "SMS" + "-nya" is one word in the script
        if w.word.strip().startswith('-') and H: H[-1]=(H[-1][0]+w.word.strip(),H[-1][1],w.end)
        else: H.append((w.word.strip(),w.start,w.end))
    return H
def span(y,sr): s=librosa.effects.split(y,top_db=38); return s[0][0]/sr,s[-1][1]/sr
def align(x,H,a,z):                                              # script words matched to heard words in order, gaps filled by letter count
    W=x.split(); S=[None]*len(W); q=0
    for i,t in enumerate(W):
        for h in range(q,min(q+3,len(H))):
            if norm(H[h][0])==norm(t): S[i]=[H[h][1],H[h][2]]; q=h+1; break
    miss=[w for w,s in zip(W,S) if s is None]
    for i in range(len(W)):
        if S[i] is None:
            n=i
            while n<len(W) and S[n] is None: n+=1
            lo=S[i-1][1] if i else a; hi=S[n][0] if n<len(W) else z; hi=max(hi,lo+.12*(n-i)); c=[len(norm(v))+1 for v in W[i:n]]; p=lo
            for u,v in zip(range(i,n),c): S[u]=[p,p+(hi-lo)*v/sum(c)]; p=S[u][1]
    S[0][0]=max(a,min(S[0][0],a+.12)); S[-1][1]=min(S[-1][1],z) if S[-1][1]>S[-1][0] else z
    return [[t,round(float(p),3),round(float(r),3)] for t,(p,r) in zip(W,S)],miss
if sys.argv[1]=='check':
    for f in sorted(sum([glob.glob(a) for a in sys.argv[2:]],[])):
        k=os.path.basename(f)[:2]; x=X[k][1]; y,_=librosa.load(f,sr=16000); a,z=span(y,16000); H=hear(y); ok=[norm(w) for w in x.split()]==[norm(h[0]) for h in H]
        print('OK ' if ok else 'BAD',os.path.basename(f),f'{z-a:.2f}s {len(x)/(z-a):.1f}/s','' if ok else 'heard: '+' '.join(h[0] for h in H),flush=True)
else:
    T=dict(a.split('=') for a in sys.argv[3:]); os.makedirs(D,exist_ok=True); out=[]; cut={}
    for r in ('ref_endang','ref_rizky'):                         # split the approved sample at its longest silence near the join
        y,sr=librosa.load(f'o/{r}.wav',sr=None); H=hear(librosa.resample(y,orig_sr=sr,target_sr=16000)); key='ya' if r=='ref_endang' else 'makasih'; t=next(h[1] for h in H if norm(h[0])==key); e=librosa.feature.rms(y=y,frame_length=1024,hop_length=240)[0]; c=np.arange(len(e))*240/sr; near=(c>t-.45)&(c<t+.12); cut[r]=float(c[near][e[near].argmin()]); print(r,'cut at',round(cut[r],2),[(h[0],round(h[1],2)) for h in H])
    for k,w,x in E:
        if k in FROM: r,part=FROM[k]; y,sr=librosa.load(f'o/{r}.wav',sr=None); c=int(cut[r]*sr); y=y[c:] if part else y[:c]
        else: y,sr=librosa.load(f'{sys.argv[2]}/{k}_{w}_t{T[k]}.wav',sr=None)
        a,z=span(y,sr); W,miss=align(x,hear(librosa.resample(y,orig_sr=sr,target_sr=16000)),a,z); f=f'{k}_{w}.wav'; sf.write(f'{D}/{f}',y,sr,subtype='PCM_16'); out.append(dict(id=k,who=w,file=f,span=[round(a,3),round(z,3)],words=W)); print(k,w,round(z-a,2),'s','NOT HEARD: '+' '.join(miss) if miss else 'all words heard')
    json.dump(out,open(f'{D}/lines.json','w'),ensure_ascii=False,indent=0)
