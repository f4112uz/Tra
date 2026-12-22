// Water, light, seabed, plastic. Pixel space is y-down, 1080x1920.
export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uJit; uniform float uT; uniform float uSeed;
#define PI 3.14159265
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return(w>>22u)^w;}
float h2i(ivec2 p){return float(pcg(uint(p.x)+pcg(uint(p.y))))/4294967295.;}
float h2(vec2 p){return h2i(ivec2(floor(p)));}
float h3(vec3 p){ivec3 q=ivec3(floor(p));return float(pcg(uint(q.x)+pcg(uint(q.y)+pcg(uint(q.z)))))/4294967295.;}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){return .55*vn2(p)+.28*vn2(p*2.1+7.3)+.17*vn2(p*4.3+3.1);}
float fbm3(vec3 p){return .55*vn3(p)+.28*vn3(p*2.1+7.3)+.17*vn3(p*4.3+3.1);}
vec2 P(){return vec2(gl_FragCoord.x,1920.-gl_FragCoord.y)+uJit;}
float grain(){ivec2 f=ivec2(gl_FragCoord.xy);float s=uSeed*131.;return h2i(f+ivec2(int(s),0))+h2i(f+ivec2(0,int(s)+977))-1.;}
float sat(float x){return clamp(x,0.,1.);}
vec3 ramp(float v,vec3 a,vec3 b,vec3 c){return mix(mix(a,b,smoothstep(0.,.5,v)),c,smoothstep(.5,1.,v));}
vec3 hx(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// moving net of light, the kind you see on a pool floor
float caus(vec2 p,float t){float v=1.;for(int i=0;i<3;i++){float f=float(i);p=rot(.9)*p*1.35+vec2(t*.18,-t*.13)*(1.+f*.4)+3.1;vec2 q=p+.55*vec2(sin(p.y*1.7+t),cos(p.x*1.5-t*.8));v=min(v,abs(vn2(q)-.5)*2.);}return pow(1.-v,6.);}
`;
export const FSQ = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
// half-resolution backdrop, once per frame
export const BACK = COMMON + `
uniform vec3 uTop,uBot; uniform float uRay,uSurf,uWall,uS,uFloor,uLamp,uSun; out vec4 o;
float wallx(float y,float side,float k){float s=y+uS*k;return 110.*fbm2(vec2(s/260.,side*9.+k*3.))+46.*fbm2(vec2(s/70.,side*5.+k))+150.*vn2(vec2(s/900.,side*3.+k*7.));}
void main(){ vec2 p=vec2(gl_FragCoord.x,960.-gl_FragCoord.y)*2.; float g=grain(); float y=p.y/1920.; vec3 c=mix(uTop,uBot,pow(y,.85));
 vec2 sc=vec2(790.,-160.); c+=uSun*exp(-length((p-sc)/vec2(620.,900.))*2.4)*vec3(.62,.80,.70);
 if(uRay>.003){ vec2 q=p-vec2(1420.,-900.); float a=atan(q.x,q.y)+20.; float r=vn2(vec2(a*21.+uT*.10,uT*.23))*(.22+.78*vn2(vec2(a*43.-uT*.17,uT*.31+4.)))+.45*vn2(vec2(a*7.-uT*.05,9.)); c+=uRay*pow(r,1.7)*1.6*smoothstep(2850.,700.,length(q))*vec3(.52,.92,.86); }
 if(p.y<uSurf){ float dy=uSurf-p.y; float z=520./(dy+10.); vec2 w=vec2((p.x-640.)*z*.0085,z*3.4+uT*.35); float n=fbm2(w*vec2(1.,1.)*1.6+vec2(uT*.25,0.)); float n2=caus(w*.9,uT*1.1); float k=smoothstep(0.,300.,dy); float win=exp(-length(vec2((p.x-790.)/430.,(dy-420.)/300.))*1.5);
  vec3 s=mix(mix(uTop*.80,hx(0x066A92),.62),hx(0x9DF0E6),sat(n*.62-.16+win*1.0)); s+=n2*(.10+.62*win)*vec3(.72,1.,.92); s+=smoothstep(.62,.95,win)*vec3(.55,.72,.70); c=mix(c,s,k*.95); }
 // trench walls, two depths, catching what light there is on the edge
 for(int i=0;i<2;i++){ if(uWall<=0.) break; float k=i==0?.45:.85; float off=mix(-420.,i==0?46.:-60.,uWall); for(int sd=0;sd<2;sd++){ float x=sd==0?p.x:1080.-p.x; if(x>420.) continue; float s=p.y+uS*k; float jag=22.*vn2(vec2(s/31.,k*9.+float(sd)*5.))+10.*vn2(vec2(s/12.,k*4.)); float e=wallx(p.y,float(sd),k)+off+jag; float d=e-x; float a=smoothstep(-2.5,2.5,d); if(a>0.){ vec2 u=vec2(x*1.25+.25*s,s)/92.+float(i)*20.+float(sd)*7.; vec2 lv=vec2(.09,-.11);
   #define RK(q) (abs(vn2(q)-.5)*1.2+.5*abs(vn2((q)*2.13+5.)-.5)*1.2+.25*vn2((q)*4.6+9.)+.13*vn2((q)*9.7+2.))
   float n=RK(u),nx=RK(u+lv); float rel=(nx-n)*2.4; float ed=exp(-d/60.); float v=.20+rel*(.35+.65*ed)+.42*ed-.0009*d+.07*g; vec3 rc=ramp(v,hx(0x01030A),i==0?hx(0x07182A):hx(0x0B2434),i==0?hx(0x173E54):hx(0x3A7482)); rc=mix(rc,ramp(v+.15,hx(0x07090C),hx(0x4A4438),hx(0xC8B890))*exp(-length((p-vec2(540.,1150.))/vec2(640.,720.))*1.5),uLamp*.8); c=mix(c,rc,a); } } }
 if(p.y>uFloor-40.){ float hz=uFloor+22.*(vn2(vec2(p.x/210.,3.))-.5)+9.*vn2(vec2(p.x/47.,8.)); float dy=p.y-hz; float a=smoothstep(-2.,3.,dy); if(a>0.){ float z=640./(dy+60.); vec2 w=vec2((p.x-540.)*z/300.,z*2.6); float n=fbm2(w*vec2(2.2,3.)),nn=fbm2(w*vec2(2.2,3.)+vec2(.10,.16)); float rp=sin(w.y*9.+3.*fbm2(w*1.4)*3.); float peb=smoothstep(.80,.88,vn2(w*vec2(9.,11.)+4.)); float v=.46+(nn-n)*2.6+.07*rp*sat(1.4-z*.2)+.16*peb+.10*g;
   vec3 dk=ramp(v,hx(0x02060C),hx(0x0A1B26),hx(0x214652))*(.55+.45*sat(1.-dy/700.)); float pool=exp(-pow(length((p-vec2(540.,1470.))/vec2(720.,430.)),2.2)); vec3 lt=ramp(v,hx(0x2E261C),hx(0x9C8764),hx(0xF1E0B8))*(pool*1.05+.03); float sh=exp(-pow(length((p-vec2(560.,1412.))/vec2(250.,46.)),2.)); lt*=1.-.72*sh; dk*=1.-.45*sh; c=mix(c,mix(dk,lt,uLamp),a); } }
 if(uLamp>0.){ for(int i=0;i<2;i++){ vec2 a=vec2(i==0?-190.:1270.,i==0?640.:560.); vec2 d=p-a; vec2 ax=normalize(vec2(540.,1240.)-a); float l=dot(d,ax),w=abs(dot(d,vec2(-ax.y,ax.x)))/(l*.30+24.); float dust=.72+.55*fbm2(p/vec2(150.,90.)+vec2(uT*.12,-uT*.05)); c+=uLamp*(i==0?1.:.7)*exp(-w*w*2.6)*step(0.,l)*exp(-l/900.)*dust*vec3(.30,.335,.31)*(p.y<uFloor?1.:.25); } }
 // the lamp also lights the water itself
 c+=uLamp*exp(-pow(length((p-vec2(540.,1060.))/vec2(700.,820.)),2.)*1.6)*vec3(.07,.09,.085)*(p.y<uFloor?1.:.3);
 o=vec4(c+g*.012*(.3+length(c)),1.); }`;
export const PUT = `#version 300 es
in vec2 p;uniform vec2 uJit;uniform vec2 uPos,uHalf,uUV;uniform float uAng;out vec2 vU,vE;void main(){vE=p*.5+.5;vU=vE*uUV;float c=cos(uAng),s=sin(uAng);vec2 q=vec2(p.x*uHalf.x,-p.y*uHalf.y);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);vec2 a=uPos+q-uJit;gl_Position=vec4(a.x/540.-1.,1.-a.y/960.,0.,1.);}`;
export const PUT_FS = `#version 300 es
precision highp float;in vec2 vU,vE;uniform sampler2D uTx;uniform vec4 uTint;uniform vec4 uMul;uniform vec3 uFade;out vec4 o;
void main(){vec4 c=texture(uTx,vU);c.rgb=c.rgb*uMul.rgb;c.rgb=mix(c.rgb,uTint.rgb*c.a,uTint.a);float e=uFade.x>0.?smoothstep(0.,uFade.x,min(min(vE.x,1.-vE.x),min(vE.y,1.-vE.y))):1.;if(uFade.y>0.)e*=smoothstep(0.,uFade.y,vE.y);if(uFade.z>0.)e*=smoothstep(0.,uFade.z,1.-vE.y);o=c*uMul.a*e;}`;

// ---------------------------------------------------------------- the thing we follow. One mesh, two readings: a drifting bell, or a carrier bag.
const NOFRAG = COMMON.replace(/^vec2 P\(\).*$/m, '').replace(/^float grain\(\).*$/m, '');
export const BAG_VS = NOFRAG + `
in vec3 aM; // x: across/around, y: along, z: part (0 = body, 1..4 = handles, 5.. = shreds or tentacles)
uniform vec2 uPos; uniform float uSc,uAng,uYaw,uOpen,uPulse,uJelly,uPh,uDrag; out vec3 vN; out vec2 vUV; flat out float vPart; out vec3 vM;
vec3 flatBag(float ca,float sa,float v){ float sx=clamp(asin(clamp(ca,-1.,1.))*2./PI*1.12,-1.,1.),sz=clamp(sa*2.4,-1.,1.); float x=sx*(.80-.03*sin(v*PI)); float dip=.24*(1.-smoothstep(.10,.37,abs(x)))*pow(v,5.); return vec3(x,-.92+1.62*v-dip,sz); }
vec3 body(float u,float v){ float a=u*2.*PI; float ca=cos(a),sa=sin(a);
 float fl=v*v; float R=1.+uPulse*sin(uT*3.1+uPh-v*2.3)*(.35+.65*v); float phi=v*1.80; float r=sin(phi)*.98*R; float y=-cos(phi)*.90-.05+.10*uPulse*sin(uT*3.1+uPh-.6);
 float fold=(.060*sin(a*8.+uPh)+.030*sin(a*13.-uT*.6+uPh*2.))*fl*fl+.018*sin(a*5.+v*6.+uT*.9)*v; r*=1.+fold; y+=fl*fl*.055*sin(a*8.+uT*1.3+uPh);
 vec3 j=vec3(r*ca,y,r*sa*.80); if(uJelly<.5){ vec3 q=vec3(ca*1.3,v*2.0,sa*1.3)+vec3(uPh,uT*.22,0.); j+=.060*(vec3(vn3(q*1.4),vn3(q*1.4+9.),vn3(q*1.4+17.))-.5)*sin(min(v*2.,1.)*1.57); }
 vec3 b=flatBag(ca,sa,v); float puff=.20*sin(PI*sat(v*.92+.06))+.05; vec3 q=vec3(b.xy*1.7,b.z*.7+3.); b.z=b.z*puff+.20*(vn3(q*1.2+uT*.10)-.5); b.x+=.05*(vn3(q*1.6+5.)-.5)+.02*b.z*sin(v*5.); b.y+=.05*(vn3(vec3(b.x*2.6,1.,sa))-.5)*(1.-v);
 return mix(j,b,uOpen); }
float sideOf(float k){return k<1.5||k>3.5?1.:-1.;} float faceOf(float k){return k<2.5?1.:-1.;}
vec3 strapM(float s,float w,float k){ float hw=.205*mix(1.,.74,smoothstep(0.,.55,w)); return vec3(sideOf(k)*(.545-.035*smoothstep(0.,.8,w))+s*hw,.70+.80*w,faceOf(k)); }
vec3 strip(float s,float w,float k){ float side=sideOf(k),fr=faceOf(k); float ub=mix(.105,.098,uOpen)-side*s*mix(.060,.057,uOpen); vec3 a=body(fract((side>0.?fr*ub:.5-fr*ub)+1.),1.); float L=1.9;
 vec3 e=vec3(side*.50+s*.105,a.y+L*w,mix(a.z,0.,smoothstep(.3,1.,w)*.8)); vec3 j=mix(a,e,smoothstep(0.,.5,w)); j.y=a.y+L*w*(1.-.12*w); float wv=w*w*.8; j.x+=wv*(.24*sin(uT*1.9-w*4.2+k*1.7+uPh)+.12*sin(uT*3.1-w*7.+k)); j.z+=wv*.3*cos(uT*1.6-w*4.+k*2.1); float fr2=sin(w*30.+k*2.+uT*1.5)*s*smoothstep(.08,.3,w); j.x+=.035*fr2-uDrag*w*w*.5; j.z+=.10*fr2; j.y+=.03*fr2;
 vec3 m=strapM(s,w,k); vec3 b=vec3(m.x,m.y,0.); b.z=mix(fr*.15,fr*.02,smoothstep(.55,1.,w))+fr*.05*sin(w*3.)+.10*(vn3(vec3(m.xy*2.2,k))-.5); float bend=w*w; b.x+=bend*(.10*sin(uT*.55+side)+.05*side); b.y-=.07*bend*(1.+sin(uT*.55+side)); b.z+=.35*bend*sin(uT*.4+side*2.); vec3 c=mix(j,b,uOpen); return c+(a-mix(a,b,uOpen))*(1.-smoothstep(0.,.30,w)); }
vec3 thread(float s,float w,float k){ float in_=uJelly>.5&&k>14.5?1.:0.; float h=fract(k*.618+.13); vec3 a=body(h,in_>.5?.35:.985); float L=(uJelly>.5?mix(1.6,3.4,fract(k*.37)):mix(1.0,2.3,fract(k*.37)))*(1.-smoothstep(0.,.45,uOpen)); vec3 c=a; c.xz*=mix(1.,.72-in_*.35,w); c.y=a.y+L*w; float wv=pow(w,1.3)*.36; c.x+=wv*(sin(uT*1.7-w*5.+k*2.4+uPh)+.5*sin(uT*2.9-w*9.+k))-uDrag*w*w*.6; c.z+=wv*cos(uT*1.5-w*5.+k*1.3); float wd=uJelly>.5?mix(.020,.006,w)+in_*.05*(1.-w)*(1.+.6*sin(w*30.+k)):mix(.020,.008,w); c.x+=s*wd; return c; }
vec3 pos(float a,float b,float k){ return k<.5?body(a,b):k<4.5?strip(a,b,k):thread(a,b,k); }
void main(){ float k=aM.z; vec3 q=pos(aM.x,aM.y,k); float e=.012; vec3 da=pos(aM.x+e,aM.y,k)-q,db=pos(aM.x,min(aM.y+e,1.),k)-pos(aM.x,min(aM.y+e,1.)-e,k); vec3 n=cross(da,db); n=length(n)>1e-9?normalize(n):vec3(0.,-1.,0.);
 vM=k<.5?flatBag(cos(aM.x*2.*PI),sin(aM.x*2.*PI),aM.y):k<4.5?strapM(aM.x,aM.y,k):vec3(aM.xy*3.,k);
 q.xz=rot(uYaw)*q.xz; n.xz=rot(uYaw)*n.xz; q.xy=rot(-uAng)*q.xy; n.xy=rot(-uAng)*n.xy; vN=n; vUV=aM.xy; vPart=k; vec2 s=uPos+q.xy*uSc*(1.+q.z*.10)-uJit; gl_Position=vec4(s.x/540.-1.,1.-s.y/960.,-q.z*.2,1.); }`;
// the plastic's creases never change, so they are worked out once, in the bag's own flat coordinates (front | back)
export const BAKE = COMMON + `
uniform vec2 uRes; out vec4 o;
float gn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
 #define GR(d) dot(vec2(cos(h2(i+d+.5)*6.2832),sin(h2(i+d+.5)*6.2832)),f-d)
 return mix(mix(GR(vec2(0)),GR(vec2(1,0)),u.x),mix(GR(vec2(0,1)),GR(vec2(1,1)),u.x),u.y);}
float tri(float x){return abs(fract(x)-.5);}
float crease(vec2 q){ vec2 w=vec2(gn(q*.6+3.),gn(q*.6+11.)); float d=abs(gn(q*vec2(1.35,.50)+w*.4))*.75; float h=0.,a=.30; vec2 p=q*.34+w*.30; for(int i=0;i<5;i++){ p=rot(1.13+.7*float(i))*p+1.7; h+=a*tri(p.x+.55*gn(p*.8+float(i)*7.))*smoothstep(-.25,.35,gn(p*.9+float(i)*3.+20.)); a*=.60; p*=1.42; } return d+h; }
void main(){ vec2 u=gl_FragCoord.xy/uRes; float bk=step(.5,u.x); vec2 m=vec2((fract(u.x*2.)-.5)*1.72,u.y*2.5-.95); float e=.02; vec2 q=m*vec2(2.3,2.0)+vec2(bk*13.,0.); float c0=crease(q); o=vec4(vec2(crease(q+vec2(e,0.))-c0,crease(q+vec2(0.,e))-c0)/e,smoothstep(.07,.0,c0),1.); }`;
export const BAG_FS = COMMON + `
in vec3 vN; in vec2 vUV; flat in float vPart; in vec3 vM; uniform float uJelly,uLamp,uPrint,uA,uOpen,uPh,uGlow; uniform vec3 uAmb,uRim; uniform sampler2D uLogo,uCrease; out vec4 o;
void main(){ vec3 n=normalize(vN); if(n.z<0.) n=-n; float str=step(.5,vPart)*step(vPart,4.5); float fine=0.,cr=0.;
 if(uJelly<.5&&vPart<4.5){ vec4 k=texture(uCrease,vec2((vM.x/1.72+.5)*.5+(vM.z>0.?0.:.5),(vM.y+.95)/2.5)); vec2 g=k.xy; if(uOpen>.5) g=-g; n=normalize(n+vec3(-g*mix(.14,1.0,uLamp),0.)); cr=k.z; }
 float nv=sat(abs(n.z)); float fr=pow(1.-nv,1.7); vec3 c; float a;
 if(uJelly>.5){ float rad=pow(abs(sin(vUV.x*PI*16.)),18.)*.5*smoothstep(.1,.9,vUV.y); a=.10+.62*fr+(vPart<.5?rad*.35+.30*smoothstep(.90,1.,vUV.y):.55); float pu=.72+.28*sin(uT*3.1+uPh-vUV.y*3.); c=mix(uAmb,uRim,sat(fr*1.1+rad+(vPart>4.5?.35:0.)))*pu*(1.+uGlow*(.6+.9*smoothstep(.75,1.,vUV.y))); a*=vPart>4.5?mix(.75,.10,vUV.y):1.; }
 else { float up=sat(-n.y*.6+.5); float v=vUV.y; float rib=pow(abs(sin(vUV.x*PI*8.)),24.)*smoothstep(.12,.7,v)*(vPart<.5?1.:0.);
  // adrift: a milky bell with a bright, frilled hem
  float hem=vPart<.5?smoothstep(.93,.995,v):0.; a=vPart<.5?.13+.14*sat(1.-v*1.6)+.52*fr+.16*rib+.34*hem+.10*cr:str>.5?(.30+.34*fr+.30*smoothstep(.72,1.,abs(vUV.x)))*(1.-.62*v):.42*(1.-.75*v);
  c=mix(uAmb*.85,uRim,sat(fr*.9+.5*rib+.75*hem+.4*pow(up,3.)*(1.-v)+(vPart>4.5?.4:0.)+.35*str*smoothstep(.6,1.,abs(vUV.x))+.25*cr)); c+=uRim*pow(sat(dot(n,normalize(vec3(.25,-.62,.72)))),26.)*.40;
  // what the lamp shows: thin white carrier-bag film
  float df=sat(dot(n,normalize(vec3(-.42,-.50,.76)))*.62+.38); float s2=pow(sat(dot(n,normalize(vec3(-.30,-.38,.88)))),30.); vec3 lc=mix(vec3(.30,.34,.36),vec3(.97,.97,.94),pow(df,1.7)); lc+=cr*.13+s2*.30; float seam=vPart<.5?smoothstep(.030,.018,abs(v-.045)):smoothstep(.022,.012,abs(v-.955))*str; lc-=seam*.12; float gus=vPart<.5?smoothstep(.012,.003,abs(abs(vM.x)-.52-.02*sin(vM.y*3.)))*.16*smoothstep(-.9,-.5,vM.y):0.; lc-=gus; float la=.70+.20*fr+.10*s2+.08*cr;
  float red=0.; if(vPart<.5&&vM.z>0.){ vec2 t=vec2(.5-vM.x/1.36,(vM.y+.76)/1.30); if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.) red=texture(uLogo,t).r; }
  lc=mix(lc,vec3(.86,.05,.07)*(.42+.72*pow(df,1.5))+s2*.16,red*.96); la=mix(la,.95,red); c=mix(c,lc,uLamp); a=mix(a,la,uLamp); c=mix(c,c*vec3(1.,.55,.55),red*uPrint*(1.-uLamp)); a+=red*uPrint*.05*(1.-uLamp); }
 a=sat(a)*uA; o=vec4(c*a,a); }`;

export const SPR_VS = NOFRAG + `
in vec2 aQ; in vec4 iA; in vec4 iB; in vec4 iCol; out vec2 vQ; out vec4 vCol; flat out float vK; out float vR;
void main(){vec2 s=iA.xy-uJit+iA.zw*aQ.x+iB.xy*aQ.y;vQ=aQ;vCol=iCol;vK=iB.z;vR=min(length(iA.zw),length(iB.xy));gl_Position=vec4(s.x/540.-1.,1.-s.y/960.,0.,1.);}`;
export const SPR_FS = COMMON + `
in vec2 vQ;in vec4 vCol;flat in float vK;in float vR;out vec4 o;
void main(){float r=length(vQ);float a;float ad=0.;float e=1.5/max(vR,1.); if(vK<.5)a=max(exp(-r*r*5.)-.0067,0.); else if(vK<1.5){a=smoothstep(1.,1.-e*1.5,r)*(.10+.9*smoothstep(.62,.97,r))+.9*smoothstep(.22,.08,length(vQ-vec2(-.35,-.4)));} else if(vK<2.5){a=smoothstep(1.,1.-e,r);ad=1.;} else {a=smoothstep(1.,1.-e,max(abs(vQ.x),abs(vQ.y)));ad=1.;} a*=vCol.a;o=vec4(vCol.rgb*a,a*ad);}`;
export const FILL = `#version 300 es
precision highp float;uniform vec4 uCol;out vec4 o;void main(){o=vec4(uCol.rgb*uCol.a,uCol.a);}`;
export const COPY = `#version 300 es
precision highp float;uniform sampler2D uTx;uniform float uW;out vec4 o;
void main(){vec3 k=max(texelFetch(uTx,ivec2(gl_FragCoord.xy),0).rgb,0.);k=min(k,1.4);o=vec4(k*k*uW,uW);}`;
export const FINAL = COMMON + `
uniform sampler2D uTx,uOv;uniform float uVig,uDep;out vec4 o;
void main(){vec3 c=sqrt(max(texelFetch(uTx,ivec2(gl_FragCoord.xy),0).rgb,0.));float m=max(c.r,max(c.g,c.b));c=mix(c,1.-exp(-c*1.2),smoothstep(.75,1.4,m)*.4);vec2 u=(P()-vec2(540.,960.))/vec2(1080.,1920.);c*=1.-uVig*smoothstep(.30,.95,length(u)*1.25);
 c*=mix(vec3(1.),vec3(.16,.60,.74),uDep*smoothstep(980.,300.,P().y)); vec4 t=texelFetch(uOv,ivec2(gl_FragCoord.x,1919.-gl_FragCoord.y),0);c=c*(1.-t.a)+t.rgb;c+=grain()*.018;o=vec4(c,1.);}`;
