"""flat.py: layers and finger-tap frames for the outline-free drawing (coordinates = pixels of the 1024 px picture)."""
import cv2, numpy as np, os
from key import key
S=2; K=0.9; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); ART=ROOT+'/art/flat'; OUT=ROOT+'/public/flat'; os.makedirs(OUT,exist_ok=True)
def poly(P,sh,f=0.5):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(P,float)*S*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),f*S).astype(np.float32)/255
def under(img,P,c):
    m=poly(P,img.shape,0.3); a=img[:,:,3]/255; A=a+m*(1-a)
    for k in range(3): img[:,:,k]=np.where(A>0,(img[:,:,k]*a+c*m*(1-a))/np.maximum(A,1e-4),0)
    img[:,:,3]=A*255
def save(n,l): l=l.copy(); l[:,:,:3]*=K; cv2.imwrite(f'{OUT}/{n}.png',l.clip(0,255).astype(np.uint8))
def typing():
    im=key(ART+'/type.jpg',S)
    # the closed mouth is painted out here; the video draws it live
    m=poly([(357,431),(362,424),(385,419.5),(405,420.5),(424,427),(425,434),(404,447),(374,447)],im.shape,1.0)[:,:,None]; im[:,:,:3]=im[:,:,:3]*(1-m)+218*m
    H=[(255,190),(270,120),(340,70),(430,55),(540,75),(610,125),(640,200),(640,300),(628,345),(606,364),(592,366),(586,382),(579,400),(574.5,415),(571.3,421.5),(566,415),(561.5,409.5),(556,418),(546,431),(533,444),(516,456),(497,465.5),(480,472),(470,476),(455,482.8),(441,487),(428,490),(415,496),(380,496),(350,480),(320,445),(295,330),(262,260)]
    h=poly(H,im.shape,0.25); head=im.copy(); head[:,:,3]*=h; body=im.copy(); body[:,:,3]*=1-h
    under(body,[(426,493),(445,470),(500,430),(545,390),(566,398),(563,411),(547,433),(516,458),(470,479)],144)
    under(body,[(558,404),(583,398),(581,412),(573,425)],106)
    A=[(330,962),(341,940),(347,925),(351.5,913.5),(361.8,899),(376,889.5),(398,876),(412,869.8),(421,870),(465,875.6),(511,881.4),(516,875.5),(552,866.4),(558,857),(567,849),(577,844),(612,838.5),(650,823),(690,804.5),(716,792),(735,786),(770,782),(860,780),(860,860),(840,900),(740,940),(610,965),(450,965),(440,1005),(400,1010),(345,995)]
    a=poly(A,im.shape,0.25); arm=im.copy()
    for x0,y0,x1,y1,c,lim in ((449,866,470,880,217,190),):  # lanyard and shadow pixels caught along the cut
        r=arm[y0*S:y1*S,x0*S:x1*S,:3]; r[r[:,:,0]<lim]=c
    arm[:,:,3]*=a; save('type_head',head); save('type_body',body)
    x0,y0,x1,y1=320,770,860,1024
    sh=np.zeros_like(arm); al=cv2.GaussianBlur(np.roll(arm[:,:,3],(11*S,-7*S),(0,1)),(0,0),5*S); al[:812*S]=0; sh[:,:,3]=cv2.GaussianBlur(al,(0,0),S)*0.42; save('type_shadow',sh[y0*S:y1*S,(x0-30)*S:x1*S])
    arm=arm[y0*S:y1*S,x0*S:x1*S]
    F=[[(398,884),(367,905),(353,935),(345,960)],[(412,899),(386,920),(371,950),(361,982)],[(424,915),(401,935),(389,965),(381,994)],[(445,935),(422,955),(414,975),(407,997)]]
    yy,xx=np.mgrid[0:arm.shape[0],0:arm.shape[1]].astype(np.float32); px,py=xx/S+x0,yy/S+y0; D=[];T=[]
    for f in F:
        d=np.full(px.shape,1e9,np.float32); t=np.zeros_like(d); n=len(f)-1
        for i in range(n):
            ax,ay=f[i]; bx,by=f[i+1]; u=np.clip(((px-ax)*(bx-ax)+(py-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1); q=np.hypot(px-ax-u*(bx-ax),py-ay-u*(by-ay)); w=q<d; d=np.where(w,q,d); t=np.where(w,(i+u)/n,t)
        D.append(d);T.append(t)
    D=np.array(D); W=np.exp(-D/2.1); W/=W.sum(0)+1e-9; pm=arm.copy(); pm[:,:,:3]*=pm[:,:,3:]/255
    for k in range(4):
        fall=np.clip(1-(D[k]-12)/12,0,1); t=T[k]; w=W[k]*fall*(t*t*(3-2*t))
        for lv in range(1,8):
            L=9*lv/7; r=cv2.remap(pm,(xx+0.25*L*S*w).astype(np.float32),(yy+L*S*w).astype(np.float32),cv2.INTER_CUBIC,borderValue=0); q=np.maximum(r[:,:,3:],1e-3); r[:,:,:3]=r[:,:,:3]*255/q; save(f'arm_{k}_{lv}',r)
    save('arm_0_0',arm)
if __name__=='__main__': typing(); print(len(os.listdir(OUT)),'layers',sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'KB')
