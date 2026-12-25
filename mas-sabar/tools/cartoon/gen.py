"""python gen.py jobs.json : [{"out","prompt","refs":[..],"w","h","steps","seed"}]  text encoder first, then the image model."""
import sys, json, hashlib, gc, os, time, torch
from PIL import Image
from diffusers import Flux2KleinPipeline
R=os.environ['KLEIN_DIR']; C=os.environ.get('EMB_DIR','out/tmp/emb'); os.makedirs(C,exist_ok=True)
torch.set_num_threads(4); J=json.load(open(sys.argv[1])); t=time.time()
key=lambda p: f"{C}/{hashlib.md5(p.encode()).hexdigest()}.pt"
need=[j['prompt'] for j in J if not os.path.exists(key(j['prompt']))]
if need:
    p=Flux2KleinPipeline.from_pretrained(R,transformer=None,vae=None,torch_dtype=torch.bfloat16)
    with torch.inference_mode():
        for q in dict.fromkeys(need):
            r=p.encode_prompt(q,device='cpu'); torch.save((r[0] if isinstance(r,tuple) else r).clone(),key(q)); print('encoded',round(time.time()-t),flush=True)
    del p; gc.collect()
p=Flux2KleinPipeline.from_pretrained(R,text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16)
p.set_progress_bar_config(disable=True); print('model ready',round(time.time()-t),flush=True)
for j in J:
    s=time.time(); im=[Image.open(x).convert('RGB') for x in j.get('refs',[])] or None
    cb=lambda pipe,i,ts,kw: (print('  step',i,round(time.time()-s),flush=True),kw)[1]
    with torch.inference_mode():
        o=p(image=im,prompt_embeds=torch.load(key(j['prompt'])),width=j.get('w',1024),height=j.get('h',1024),num_inference_steps=j.get('steps',4),guidance_scale=1.0,generator=torch.Generator().manual_seed(j.get('seed',1)),callback_on_step_end=cb).images[0]
    o.save(j['out']); print('done',j['out'],round(time.time()-s),flush=True)
