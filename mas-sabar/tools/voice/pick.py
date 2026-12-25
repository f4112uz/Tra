"""Choose the best take per line and export it to the project: voice/ep02/*.wav + lines.json (script words with measured times)"""
import json,sys,os,shutil,re,glob,numpy as np,librosa,soundfile as sf
from ep import E
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../voice/ep02'); J=json.load(open('ep/chk.json')); force=dict(a.split('=') for a in sys.argv[1:]); out=[]; pk={}
norm=lambda s: re.sub(r'[^a-z]','',s.lower())
for k,w,x in E:
    C=[b for b in J if b.startswith(k+'_')]; 
    if not C: print('MISSING',k); continue
    med={'sabar':12.5,'bambang':14,'ibu':14}[w]; b=f'{k}_{w}_t{force[k]}' if k in force else min(C,key=lambda b:(not J[b]['ok'],abs(np.log(J[b]['rate']/med)),b)); j=J[b]; y,sr=librosa.load(f'ep/{b}.wav',sr=None); a,z=j['span']
    W=x.split(); H=j['words']; S=[None]*len(W); q=0
    for i,t in enumerate(W):                                  # match script words to heard words, in order
        for h in range(q,min(q+3,len(H))):
            if norm(H[h][0])==norm(t): S[i]=[H[h][1],H[h][2]]; q=h+1; break
    for i in range(len(W)):                                   # fill gaps by letter count between known neighbours
        if S[i] is None:
            n=i
            while n<len(W) and S[n] is None: n+=1
            lo=S[i-1][1] if i else a; hi=S[n][0] if n<len(W) else z; hi=max(hi,lo+.12*(n-i)); c=[len(norm(v))+1 for v in W[i:n]]; p=lo
            for u,v in zip(range(i,n),c): S[u]=[p,p+(hi-lo)*v/sum(c)]; p=S[u][1]
    S[0][0]=max(a,min(S[0][0],a+.12)); S[-1][1]=max(S[-1][0]+.08,min(S[-1][1],z)) if S[-1][1]>z else S[-1][1]
    f=f'{k}_{w}.wav'; os.makedirs(D,exist_ok=True); sf.write(f'{D}/{f}',y,sr,subtype='PCM_16'); out.append(dict(id=k,who=w,file=f,span=[a,z],words=[[t,round(p,3),round(q_,3)] for t,(p,q_) in zip(W,S)])); print(b,'ok' if j['ok'] else 'CHECK',j['rate'],round(z-a,2),'' if j['ok'] else j['heard'])
json.dump(out,open(f'{D}/lines.json','w'),ensure_ascii=False,indent=0)
