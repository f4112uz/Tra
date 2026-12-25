import sys,time,json,os,torch,soundfile as sf,numpy as np
torch.set_num_threads(4)
from voxcpm import VoxCPM
from ep import E
m=VoxCPM.from_pretrained('m/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate
S="Selamat malam, dengan Sabar. Ada yang bisa dibantu? Baik, Pak. Matinya dari kapan, ya?"; B="Mas, ini WiFi di rumah saya mati. Dari habis magrib. Anak saya jadi nggak bisa ngerjain tugas."; I="Mas, WiFi saya mati. Dari tadi sore nggak bisa dipakai. Tolong dicek, ya."
if not os.path.exists('o/ref_ibu1.wav'):
    torch.manual_seed(1); a=m.generate(text="(A woman in her forties, slightly impatient ordinary mother talking on the phone, natural pace, Indonesian accent)"+I,cfg_value=2.0,inference_timesteps=10); sf.write('o/ref_ibu1.wav',a,sr)
R={'sabar':('o/ref_sabar1.wav',S),'bambang':('o/ref_bambang3.wav',B),'ibu':('o/ref_ibu1.wav',I)}
take=int(sys.argv[1]); only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None
SAY={'22':'Owalah. Ya sudah. Makasih ya, Mas.','30':'Lho, kok tau?' if take==4 else 'Kok tau?'}
for k,w,x in E:
    x=SAY.get(k,x) if take>1 else x
    if only and k not in only: continue
    r,t=R[w]; torch.manual_seed(100*take+int(k)); np.random.seed(int(k)); T=time.time()
    a=m.generate(text=x,prompt_wav_path=r,prompt_text=t,reference_wav_path=r,cfg_value=2.0,inference_timesteps=10,max_len=120); sf.write(f'ep/{k}_{w}_t{take}.wav',a,sr); print('LINE',k,w,round(len(a)/sr,1),'s in',round(time.time()-T),flush=True)
print('GEN DONE')
