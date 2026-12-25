"""Bu Endang reads the four numbers slowly (reading c is the one in the video)."""
import torch,numpy as np,soundfile as sf,time
torch.set_num_threads(4)
from voxcpm import VoxCPM
from ep03 import REF
m=VoxCPM.from_pretrained('m/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate; r,said=REF['endang']
for t,(x,n) in {'a':("Empat. Delapan. Dua. Sembilan.",None),'b':("Empat... delapan... dua... sembilan.",None),'c':("Empat, delapan, dua, sembilan.","reading a code number aloud slowly and clearly, one digit at a time, proud, cheerful")}.items():
    torch.manual_seed(ord(t)); np.random.seed(3); T=time.time()
    a=m.generate(text=f'({n}){x}',reference_wav_path=r,cfg_value=2.0,inference_timesteps=10,max_len=130) if n else m.generate(text=x,prompt_wav_path=r,prompt_text=said,reference_wav_path=r,cfg_value=2.0,inference_timesteps=10,max_len=130)
    sf.write(f'e3v/num_{t}.wav',a,sr); print('NUM',t,round(len(a)/sr,1),'s in',round(time.time()-T),flush=True)
