"""Mas Sabar's lines with an acting note. usage: gen_all.py <ids> <take>=<note> [<take>=<note> ...]   (take = one character)"""
import sys,torch,numpy as np,soundfile as sf,time
torch.set_num_threads(4)
from voxcpm import VoxCPM
from ep import E
only=set(sys.argv[1].split(',')); N=[a.split('=',1) for a in sys.argv[2:]]
m=VoxCPM.from_pretrained('m/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate
for k,w,x in [(k,w,x) for k,w,x in E if w=='sabar' and k in only]:
  for take,note in N:
    torch.manual_seed(ord(take)*100+int(k)); np.random.seed(int(k)); T=time.time(); a=m.generate(text=f'({note}){x}',reference_wav_path='o/ref_sabar1.wav',cfg_value=2.0,inference_timesteps=10,max_len=140); sf.write(f'ep/{k}_{w}_t{take}.wav',a,sr); print('LINE',k,take,round(len(a)/sr,2),'s in',round(time.time()-T),flush=True)
print('GEN DONE')
