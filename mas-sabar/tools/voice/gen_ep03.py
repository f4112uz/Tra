"""Reads Episode 3 lines in the approved voices. usage: gen_ep03.py <outdir> 02=1,2 04=1,p,q ...   (a digit = plain reading, a letter = acting note from ep03.py)"""
import sys,os,time,torch,numpy as np,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
from ep03 import E,REF,NOTE
D=sys.argv[1]; os.makedirs(D,exist_ok=True); X={k:(w,x) for k,w,x in E}
m=VoxCPM.from_pretrained('m/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate
for k,T in [a.split('=') for a in sys.argv[2:]]:
    w,x=X[k]; r,said=REF[w]
    for t in T.split(','):
        torch.manual_seed(ord(t)*100+int(k)); np.random.seed(int(k)); s=time.time()
        a=m.generate(text=f'({NOTE[t]}){x}',reference_wav_path=r,cfg_value=2.0,inference_timesteps=10,max_len=130) if t in NOTE else m.generate(text=x,prompt_wav_path=r,prompt_text=said,reference_wav_path=r,cfg_value=2.0,inference_timesteps=10,max_len=130)
        sf.write(f'{D}/{k}_{w}_t{t}.wav',a,sr); print('LINE',k,w,t,round(len(a)/sr,1),'s in',round(time.time()-s),flush=True)
print('GEN DONE')
