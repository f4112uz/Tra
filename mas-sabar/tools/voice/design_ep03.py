"""New voices for Episode 3, made from a description (no real person is copied). usage: design_ep03.py <outdir> endang:1:a rizky:2:b ...   (who:seed:description)"""
X={'endang':"Tenang, Mas. Saya orangnya hati-hati. Empat, delapan, dua, sembilan. Ya nggak, lah, Mas. Kode kan rahasia.",
'rizky':"Selamat malam, Kakak! Dari kantor pusat. Boleh dibacakan kodenya? Makasih, Kakak! Ramah sekali!"}
D={'endang':{'a':"A cheerful woman in her fifties, warm and proud, confident chatty mother talking on the phone, natural brisk pace, Indonesian accent",
'b':"A woman in her late fifties, slightly husky warm voice, sweet and innocent, smiling, relaxed natural pace, Indonesian accent",
'c':"An energetic middle-aged woman, bright clear voice, very sure of herself, lively neighbourhood auntie, quick pace, Indonesian accent"},
'rizky':{'a':"A young man in his twenties, extremely friendly and enthusiastic telemarketer, big smile in his voice, energetic, quick pace, Indonesian accent",
'b':"A young man, smooth charming radio host voice, warm, over-friendly, excited, Indonesian accent",
'c':"An adult man in his thirties, clearly male medium-low voice, smooth salesman, very friendly and overly sweet, smiling, quick pace, Indonesian accent"}}
if __name__=='__main__':
    import sys,time,torch,soundfile as sf,numpy as np; from voxcpm import VoxCPM; torch.set_num_threads(4)
    m=VoxCPM.from_pretrained('m/VoxCPM2',load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate
    for w,seed,d in [a.split(':') for a in sys.argv[2:]]:
        torch.manual_seed(int(seed)); np.random.seed(int(seed)); T=time.time(); a=m.generate(text=f'({D[w][d]}){X[w]}',cfg_value=2.0,inference_timesteps=10,max_len=300)
        sf.write(f'{sys.argv[1]}/{w}_{d}{seed}.wav',a,sr); print('REF',w,d,seed,round(len(a)/sr,1),'s audio in',round(time.time()-T),flush=True)
    print('DESIGN DONE')
