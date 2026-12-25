"""clean.py in.png out.png : cut from green, upscale 3x with crisp smooth edges (toggle filter), keep only real colour."""
import cv2, numpy as np, sys
def toggle(x,it,k):
    el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
    for _ in range(it):
        lo,hi=cv2.erode(x,el),cv2.dilate(x,el); t=np.where(x-lo<hi-x,lo,hi); x=cv2.GaussianBlur(np.where(hi-lo>10,t,x),(0,0),1.1)
    return x
def clean(src,dst,color=False,S=3,sat=False):
    im=cv2.imread(src).astype(np.float32); b,g,r=cv2.split(im); green=g-np.maximum(b,r); bg=np.median(green[:40,:40])
    a=1-np.clip((green-4)/(bg*0.8-4),0,1); gr=(b+r)/2; mid=[gr,gr,gr]
    if sat:
        c=np.maximum(np.maximum(b,g),r)-np.minimum(np.minimum(b,g),r); a=1-np.clip((c-14)/36,0,1); gr=np.minimum(np.minimum(b,g),r); mid=[gr,gr,gr]
    if color:
        amber=np.clip((r-b-45)/30,0,1); amber=cv2.dilate(amber,np.ones((3,3))); mid=[gr*(1-amber)+c*amber for c in (b,g,r)]
    # push the drawing colour outwards so no green survives in the edge
    solid=(a>0.92).astype(np.float32); out=[]
    for c in mid:
        w=cv2.GaussianBlur(solid,(0,0),1.6)+1e-4; f=cv2.GaussianBlur(c*solid,(0,0),1.6)/w; out.append(np.where(solid>0,c,np.minimum(f,60)))
    up=lambda x,i=cv2.INTER_CUBIC: cv2.resize(x,None,fx=S,fy=S,interpolation=i)
    A=toggle(cv2.GaussianBlur(up(a)*255,(0,0),2.2),4,5); C=[toggle(cv2.GaussianBlur(up(c),(0,0),0.9),4,5) for c in out]
    o=np.dstack(C+[A]).clip(0,255).astype(np.uint8); cv2.imwrite(dst,o); return o
if __name__=='__main__':
    o=clean(sys.argv[1],sys.argv[2],len(sys.argv)>3)
