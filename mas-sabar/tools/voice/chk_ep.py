import sys,glob,os,json,re,numpy as np,librosa
from faster_whisper import WhisperModel
from ep import E
X={k:x for k,_,x in E}; m=WhisperModel('m/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=4)
n=lambda s: re.sub(r'[^a-z ]','',re.sub(r'\b(eng|ng)?gak\b','nggak',s.lower()).replace('wi-fi','wifi').replace('-',' ').replace('maghrib','magrib').replace('terimakasih','terima kasih').replace('lho','lo').replace('oh','o').replace('5','lima').replace('tahu','tau').replace('owalah','oalah')).split()
J=json.load(open('ep/chk.json')) if os.path.exists('ep/chk.json') else {}
for f in sorted(glob.glob(sys.argv[1])):
    b=os.path.basename(f)[:-4]
    if b in J and J[b].get('text')==X[b[:2]]: continue
    y,_=librosa.load(f,sr=16000); g,_=m.transcribe(y,language='id',beam_size=1,word_timestamps=True,condition_on_previous_text=False,initial_prompt='Percakapan telepon layanan WiFi: Mas Sabar, Pak Bambang, modem, colokan.'); g=list(g); h=' '.join(s.text.strip() for s in g)
    s=librosa.effects.split(y,top_db=38); sp=[round(float(s[0][0])/16000,2),round(float(s[-1][1])/16000,2)]; ok=n(X[b[:2]])==n(h); J[b]={'text':X[b[:2]],'ok':ok,'heard':h,'span':sp,'len':round(len(y)/16000,2),'rate':round(len(X[b[:2]])/(sp[1]-sp[0]),1),'words':[[w.word.strip(),round(w.start,2),round(w.end,2)] for q in g for w in q.words]}
    print('OK ' if ok else 'BAD',b,J[b]['len'],sp,J[b]['rate'],'' if ok else f'want: {X[b[:2]]} | heard: {h}',flush=True); json.dump(J,open('ep/chk.json','w'))
print('CHK DONE')
