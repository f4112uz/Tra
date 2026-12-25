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
HEAD=[(255,190),(270,120),(340,70),(430,55),(540,75),(610,125),(640,200),(640,300),(628,345),(606,364),(592,366),(586,382),(579,400),(574.5,415),(571.3,421.5),(566,415),(561.5,409.5),(556,418),(546,431),(533,444),(516,456),(497,465.5),(480,472),(470,476),(455,482.8),(441,487),(428,490),(415,496),(380,496),(350,480),(320,445),(295,330),(262,260)]
def typing():
    im=key(ART+'/type.jpg',S)
    # the closed mouth is painted out here; the video draws it live
    m=poly([(357,431),(362,424),(385,419.5),(405,420.5),(424,427),(425,434),(404,447),(374,447)],im.shape,1.0)[:,:,None]; im[:,:,:3]=im[:,:,:3]*(1-m)+218*m
    yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]].astype(np.float32)/S
    for cx,cy,rx,ry,x0,x1,nose in ((344.3,313.3,28.7,33.8,309,369,378),(456.3,313.8,36.2,36.2,411,501,0)):  # clean closed lids; the open eye is drawn live
        r=np.hypot((xx-cx)/rx,(yy-cy)/ry); g=im[:,:,0].copy(); inside=np.clip((1-r)*rx*S+0.5,0,1)
        im[:,:,:3][(r<0.97)&(xx<(x1 if nose else 999))&((g>150)|(g<100))]=176  # flat lid; nose and eye-bag lines stay
        band=(yy>300)&(yy<318.5)&(xx>x0)&(xx<x1); im[:,:,:3]=np.where(band[:,:,None],(176*inside+218*(1-inside))[:,:,None],im[:,:,:3])
        low=(yy>=318.5)&(r<0.985)&(cv2.dilate((g>192).astype(np.uint8),np.ones((9,9),np.uint8))>0)&(g>150)&(xx<(x1+2 if nose else 999)); im[:,:,:3][low]=176
        if nose:
            n=(xx>=x1)&(xx<nose)&(yy>300)&(yy<316); im[:,:,:3][n&(g<112)]=132; im[:,:,:3][n&(xx<372.3)]=176
            im[:,:,:3][(xx>=x1)&(xx<374)&(yy>308)&(yy<330)&(r<1)&(g>185)]=176
    for a,b,c in ((330,362,328),(438,462,328)): im[300*S:c*S,a*S:b*S,:3]=176  # last traces of the pupils
    bm=np.maximum(poly([(302.5,281),(303,268),(312,256),(330,252.6),(366,252.6),(366.5,269),(335,271),(318,277),(306,281)],im.shape,0.2),poly([(409.5,267),(409.5,252.6),(440,251),(470,254.5),(492,264),(504,279),(496,280),(470,271),(440,269),(413,269)],im.shape,0.2))
    al=np.clip((205-im[:,:,0])/130,0,1)*(bm>0.5); brow=np.zeros_like(im); brow[:,:,:3]=52; brow[:,:,3]=al*255
    e=(cv2.dilate((bm>0.02).astype(np.uint8),np.ones((7,7),np.uint8))>0)&((bm>0.02)|(im[:,:,0]>205)); im[:,:,:3][e]=218
    H=HEAD
    h=poly(H,im.shape,0.25); head=im.copy(); head[:,:,3]*=h; body=im.copy(); body[:,:,3]*=1-h
    under(body,[(426,493),(445,470),(500,430),(545,390),(566,398),(563,411),(547,433),(516,458),(470,479)],144)
    under(body,[(558,404),(583,398),(581,412),(573,425)],106)
    A=[(330,962),(341,940),(347,925),(351.5,913.5),(361.8,899),(376,889.5),(398,876),(412,869.8),(421,870),(465,875.6),(511,881.4),(516,875.5),(552,866.4),(558,857),(567,849),(577,844),(612,838.5),(650,823),(690,804.5),(716,792),(735,786),(770,782),(860,780),(860,860),(840,900),(740,940),(610,965),(450,965),(440,1005),(400,1010),(345,995)]
    a=poly(A,im.shape,0.25); arm=im.copy()
    for x0,y0,x1,y1,c,lim in ((449,866,470,880,217,190),):  # lanyard and shadow pixels caught along the cut
        r=arm[y0*S:y1*S,x0*S:x1*S,:3]; r[r[:,:,0]<lim]=c
    arm[:,:,3]*=a; save('type_head',head); brow=brow[230*S:300*S,290*S:520*S].copy(); n_,l_,s_,_=cv2.connectedComponentsWithStats((np.clip(brow[:,:,3]*(1 if brow[:,:,3].max()>1.5 else 255),0,255)>8).astype(np.uint8)); brow[np.isin(l_,[i for i in range(1,n_) if s_[i][4]<=1000])]=0; save('type_brow',brow); save('type_body',body)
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
def pose(n, front, color=False, fill=(), hand=None):
    """body of another pose plus the part of the left arm that lies on the desk or in front of the face"""
    im=key(f'{ART}/{n}.jpg',S,color=color); b=im.copy(); b[:,:,3]*=1-poly(HEAD,im.shape,0.25)
    under(b,[(426,493),(445,470),(500,430),(545,390),(566,398),(563,411),(547,433),(516,458),(470,479)],144); under(b,[(558,404),(583,398),(581,412),(573,425)],106)
    for P,c in fill: under(b,P,c)
    save(n+'_body',b); m=poly(front,im.shape,0.25)
    if hand: m=np.maximum(m,poly(hand,im.shape,0.25))
    f=im.copy(); f[:,:,3]*=m
    if color: f[:,:,1]+=0.22*np.clip(f[:,:,2]-f[:,:,1],0,None)  # same amber as the bottle on the desk
    save(n+'_front',f)
    a=cv2.GaussianBlur(np.roll(f[:,:,3],(10*S,-6*S),(0,1)),(0,0),5*S); a[:812*S]=0; h=np.zeros_like(f); h[:,:,3]=cv2.GaussianBlur(a,(0,0),S)*0.42; save(n+'_shadow',h)
def poses():
    pose('diam',[(170,788),(341,788),(340,803),(332,826),(324.5,845),(325.5,868.5),(340,877),(352,884.5),(361,895.5),(352,915),(345,935),(342,950),(342,975),(305,985),(240,970),(195,930),(170,860)])
    pose('pasrah',[(175,788),(352,788),(347,815),(340,840),(336,862),(333.5,884),(322,900),(300,920),(265,932),(220,920),(190,870),(180,820)],
        hand=[(245,356),(309,362.5),(314,383),(320,402),(330,408.5),(334,418),(330.7,435),(347,460.5),(362,477.5),(372,486.5),(390,490.3),(410.5,491.6),(409.5,509),(380,520),(300,520),(245,470)],
        fill=[([(305,362),(322,362),(345,440),(372,476),(412,482),(412,497),(372,493),(340,463),(318,405)],175)])
    pose('minyak',[(372,391.5),(376,402),(374.5,415),(372.5,424),(368,432),(370.5,438),(368.5,450),(362.8,465),(366,469),(370,478),(370,486),(363,500),(357,518),(350.5,541),(345.5,565),(338.5,580),(330.5,592),(320,606),(316.5,619.5),(322,622),(326.5,632),(324.5,650),(320.5,672),(326.5,688),(330.5,705),(328.5,718),(323.5,740),(323,760),(330,790),(338,820),(340,845),(337.5,864),(320,888),(295,915),(255,930),(215,915),(190,880),(175,830),(195,700),(222,655),(232,610),(248,606),(215,545),(218,510),(265,440),(298,431),(328.5,430),(333.5,423),(341,420),(342,412),(345.5,404.5),(351,402),(357,391),(364,388.5)],color=True)
if __name__=='__main__': typing(); poses(); print(len(os.listdir(OUT)),'layers',sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'KB')
