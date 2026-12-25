"""Cuts the cartoon drawing into layers (768 px drawing, 3x layers) and makes the finger-tap frames."""
import cv2, numpy as np, os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); ART=ROOT+'/art/cartoon'; TMP=ROOT+'/out/tmp'; os.makedirs(TMP,exist_ok=True)
from clean import clean
S=3; OUT=ROOT+'/public/cartoon'; os.makedirs(OUT,exist_ok=True)
def poly(P,sh,f=0.7):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(P,float)*S*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),f*S).astype(np.float32)/255
def under(img,P,c):  # paint a shape behind the existing pixels
    m=poly(P,img.shape,0.3); a=img[:,:,3]/255; A=a+m*(1-a); 
    for k in range(3): img[:,:,k]=np.where(A>0,(img[:,:,k]*a+c*m*(1-a))/np.maximum(A,1e-4),0)
    img[:,:,3]=A*255
def smooth(P,n=14):  # closed catmull-rom so cuts are curves
    P=np.array(P,float); o=[]
    for i in range(len(P)):
        a,b,c,d=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
K=0.9  # night light
def save(n,l): l=l.copy(); l[:,:,:3]*=K; cv2.imwrite(f'{OUT}/{n}.png',l.clip(0,255).astype(np.uint8))
def typing():
    im=clean(ART+'/type.png',TMP+'/type_3x.png').astype(np.float32)
    H=smooth([(212,20),(300,10),(400,20),(470,110),(471,200),(471,240),(464,268),(455,288),(446,304),(436,317.5),(427,318),(419.5,314.5),(402,331),(382,344),(362,353),(342,363),(322,369.5),(300,371),(280,368),(262,358),(246,337),(236,306),(222,250),(212,190),(203,100)])
    m=poly(H,im.shape,0.25); head=im.copy(); head[:,:,3]*=m; body=im.copy(); body[:,:,3]*=1-m
    under(body,[(318,372),(345,335),(400,300),(430,290),(437,318),(436,340),(380,368),(340,364)],175)
    under(body,[(428,298),(450,296),(450,322),(434,322)],158)
    A=smooth([(261,684),(271,670),(284,660),(300,653.6),(320,653.8),(345,653),(370,655),(389,656),(398,650),(412,645.5),(420,644.5),(470,625),(515,603.5),(540,591),(560,586.6),(580,590.5),(597,603),(607,622),(610.5,640),(608,658),(598,671),(585,680),(560,689),(530,696),(480,703.5),(434,711),(412,718.5),(400,715),(372,719),(345,734),(326,742),(316,752),(296,752),(276,744),(262,734),(253,718)],6)
    a=poly(A,im.shape,0.25); arm=im.copy(); arm[:,:,3]*=a
    for n,l in (('type_head',head),('type_body',body)): save(n,l)
    x0,y0,x1,y1=240,570,640,768; arm=arm[y0*S:y1*S,x0*S:x1*S]
    F=[[(312,664),(285,680),(270,700),(262,716)],[(316,678),(293,697),(280,715),(272,733)],[(325,694),(305,708),(294,725),(288,742)],[(335,706),(322,715),(314,728),(310,745)]]
    yy,xx=np.mgrid[0:arm.shape[0],0:arm.shape[1]].astype(np.float32); px,py=xx/S+x0,yy/S+y0; D=[];T=[]
    for f in F:
        d=np.full(px.shape,1e9,np.float32); t=np.zeros_like(d); n=len(f)-1
        for i in range(n):
            ax,ay=f[i]; bx,by=f[i+1]; u=np.clip(((px-ax)*(bx-ax)+(py-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1); q=np.hypot(px-ax-u*(bx-ax),py-ay-u*(by-ay)); w=q<d; d=np.where(w,q,d); t=np.where(w,(i+u)/n,t)
        D.append(d);T.append(t)
    D=np.array(D); W=np.exp(-D/1.6); W/=W.sum(0)+1e-9
    pm=arm.copy(); pm[:,:,:3]*=pm[:,:,3:]/255
    for k in range(4):
        fall=np.clip(1-(D[k]-9)/9,0,1); t=T[k]; w=W[k]*fall*(t*t*(3-2*t))
        for lv in range(1,6):
            L=6.5*lv/5; r=cv2.remap(pm,(xx+0.25*L*S*w).astype(np.float32),(yy+L*S*w).astype(np.float32),cv2.INTER_CUBIC,borderValue=0); a=np.maximum(r[:,:,3:],1e-3); r[:,:,:3]=r[:,:,:3]*255/a; save(f'arm_{k}_{lv}',r)
    save('arm_0_0',arm)
def solid(im,box,v,edge):  # flat fill inside dark shapes, outline kept
    x0,y0,x1,y1=[int(q*S) for q in box]; g=im[y0:y1,x0:x1,0]; m=(g<150).astype(np.uint8); d=cv2.distanceTransform(m,cv2.DIST_L2,5); w=np.clip((d-edge*S)/1.5+.5,0,1)
    for k in range(3): im[y0:y1,x0:x1,k]=im[y0:y1,x0:x1,k]*(1-w)+v*w
def chin():
    global K; K=0.9*214/225
    im=clean(ART+'/chin.png',TMP+'/chin_3x.png',sat=True).astype(np.float32)
    solid(im,(268,286,362,316),68,1.9); solid(im,(249,181,310,203),66,2); solid(im,(337,181,408,214.5),66,2)
    b=im.copy(); b[:,:,3]*=poly([(0,0),(768,0),(768,634),(0,634)],im.shape,0.2); save('chin_body',b)
    L=[(112,588),(112,630),(118,643),(130,654.5),(150,664.5),(175,672),(210,677),(240,678),(255,682),(274,685),(287,689),(405,689),(409.5,683),(414.5,676),(412,667),(396,655.5),(376,647),(352,639.5),(300,639),(297.5,633),(262,619.5),(240,612),(222,601),(200,594),(180,588)]
    R=[(494,592),(510,621),(521,641),(538,667.5),(556,680),(578,684.5),(601,680),(617.5,665),(625.5,644),(629,620),(631,592)]
    m=np.maximum(poly(L,im.shape,0.2),poly(R,im.shape,0.2)); c=im.copy(); c[:,:,3]*=m; save('chin_arms',c)
def minyak():
    global K; K=0.9*214/225
    im=clean(ART+'/minyak.png',TMP+'/minyak_3x.png',color=True).astype(np.float32); ty=clean(ART+'/type.png',TMP+'/type_3x.png').astype(np.float32)
    im[586*S:604*S,329*S:381*S]=ty[586*S-43:604*S-43,329*S-17:381*S-17]  # correct name on the badge
    m=poly([(291,347),(297,348.5),(301,356),(307,365.5),(307,367),(299,367),(291,361)],im.shape,0.2)[:,:,None]  # headset mic: grey, not brown
    g=im[:,:,:3].min(2,keepdims=True); im[:,:,:3]=im[:,:,:3]*(1-m)+np.minimum(g,70)*m
    C=smooth([(637.5,630),(636,643),(632.5,656),(628,668.5),(622.5,680),(616,690.5),(600,690),(606,660),(612,630)],8); inner=poly(C,im.shape,0.2)[:,:,None]
    im[:,:,:3]=im[:,:,:3]*(1-inner)+172*inner
    line=np.zeros(im.shape[:2],np.uint8); cv2.polylines(line,[np.round(np.array(C[:40])*S*16).astype(np.int32)],False,255,int(2.2*S),cv2.LINE_AA,4); l=line[:,:,None]/255.; im[:,:,:3]=im[:,:,:3]*(1-l)+10*l
    b=im.copy(); b[:,:,3]*=poly([(0,0),(768,0),(768,690),(0,690)],im.shape,0.2); save('minyak_body',b)
    P=[(452,586),(478,625.5),(497,650),(526,684),(540,699),(558,712.5),(578,717.5),(600,711.5),(615,699),(624,683),(629.5,669),(634,656.5),(637.5,643.5),(640,620),(640,586)]
    a=im.copy(); a[:,:,3]*=poly(P,im.shape,0.2); save('minyak_arm',a)
    print('lid',im[238*S,270*S,:3]*K,im[235*S,350*S,:3]*K)
if __name__=='__main__': typing(); chin(); minyak()
