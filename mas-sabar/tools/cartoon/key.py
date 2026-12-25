"""key.py: cuts a greyscale drawing out of flat green and enlarges it 2x (outline-free art)."""
import cv2, numpy as np
def key(src, S=2, color=False):
    im=cv2.imread(src).astype(np.float32); im=cv2.bilateralFilter(im,5,10,2)  # calm the JPEG noise in flat areas
    im=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4).clip(0,255); b,g,r=cv2.split(im)
    green=g-np.maximum(b,r); full=np.median(green[:60,:60]); a=1-np.clip((green-0.06*full)/(0.80*full),0,1)
    A=np.clip((cv2.GaussianBlur(a,(0,0),1.5*S)-0.5)*3.2+0.42,0,1)  # smooth outline without stair steps
    grey=(b+r)/2; grey=np.where(a<0.98,0,grey)  # colour of edge pixels comes from just inside the drawing
    solid=(a>=0.98).astype(np.float32); solid=cv2.erode(solid,np.ones((3,3),np.uint8)); cols=[]
    if color:  # keep only the amber of the little bottle
        am=cv2.dilate(cv2.GaussianBlur((r-b>38).astype(np.float32),(0,0),1.5),np.ones((5,5),np.uint8)); chans=[grey*(1-am)+np.where(a<0.98,0,c)*am for c in (b,g,r)]
    for c in (chans if color else (grey,)):
        w=cv2.GaussianBlur(solid,(0,0),2.2)+1e-5; f=cv2.GaussianBlur(c*solid,(0,0),2.2)/w; w2=cv2.GaussianBlur(solid,(0,0),6)+1e-5; f2=cv2.GaussianBlur(c*solid,(0,0),6)/w2
        cols.append(np.where(solid>0,c,np.where(w>0.02,f,f2)))
    if not color: cols=cols*3
    return np.dstack(cols+[A*255]).clip(0,255).astype(np.float32)
