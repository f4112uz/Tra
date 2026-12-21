// All GLSL for the film. Pixel space is y-down (1080x1920) so it lines up with the 2D type layer.
export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uJit; uniform vec2 uC; uniform float uT; uniform float uSeed;
#define PI 3.14159265
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return(w>>22u)^w;}
float h2i(ivec2 p){return float(pcg(uint(p.x)+pcg(uint(p.y))))/4294967295.;}
float h1(float x){return h2i(ivec2(int(floor(x)),17));}
float h2(vec2 p){return h2i(ivec2(floor(p)));}
float h3(vec3 p){ivec3 q=ivec3(floor(p));return float(pcg(uint(q.x)+pcg(uint(q.y)+pcg(uint(q.z)))))/4294967295.;}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){return .55*vn3(p)+.28*vn3(p*2.1+7.3)+.17*vn3(p*4.3+3.1);}
vec2 P(){return vec2(gl_FragCoord.x,1920.-gl_FragCoord.y)+uJit;}
float grain(){ivec2 f=ivec2(gl_FragCoord.xy);float s=uSeed*131.;return h2i(f+ivec2(int(s),0))+h2i(f+ivec2(0,int(s)+977))-1.;}
vec3 ramp(float v,vec3 a,vec3 b,vec3 c){return mix(mix(a,b,smoothstep(0.,.5,v)),c,smoothstep(.5,1.,v));}
vec3 hx(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float sat(float x){return clamp(x,0.,1.);}
`;
export const FSQ = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export const EYE = COMMON + `
uniform float uZ,uPupil,uOpen,uPortal,uSpace,uIrisA,uRot; uniform vec2 uGaze; out vec4 o;
float rrect(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 p=(P()-uC)/uZ; float px=1./uZ,g=grain();
 float k=1.-(p.x*p.x)/(2.25*2.25);
 float cl=.12+.42*k, U=mix(cl,.12-.98*k,uOpen), L=mix(cl,.12+.93*k,uOpen);
 float inside=smoothstep(-px,px,p.y-U)*smoothstep(-px,px,L-p.y);
 // ---- eyeball
 vec2 q=p-uGaze; float r=length(q); vec2 d=q/max(r,1e-4);
 float cr=cos(uRot),sr=sin(uRot); d=mat2(cr,-sr,sr,cr)*d;
 float lid=sat((p.y-U)/.55), side=sat(1.-abs(p.x)/2.3);
 float sv=.18+.75*smoothstep(0.,1.,lid)*mix(.55,1.,side)+.16*g;
 vec3 scl=ramp(sv,hx(0xC9604A),hx(0xF7C7A6),hx(0xFFF4E2));
 float f1=vn3(vec3(d*7.,r*1.3)),f2=vn3(vec3(d*21.,r*2.2+5.)),f3=vn3(vec3(d*46.,r*3.+9.));
 float t=(r-uPupil)/(1.-uPupil), fib=.5*f2+.32*f3+.18*f1;
 float tt=t+(fib-.5)*.42+(f1-.5)*.16;
 vec3 ir=mix(hx(0xFF8A1E),hx(0xFFC64A),smoothstep(-.05,.18,tt));
 ir=mix(ir,hx(0x2FD3B0),smoothstep(.24,.42,tt));
 ir=mix(ir,hx(0x0C8C8A),smoothstep(.5,.78,tt));
 ir=mix(ir,hx(0x0A3F55),smoothstep(.78,1.02,tt+.05*g));
 float streak=smoothstep(.56,.82,f2*.6+f3*.4+.05*g);
 ir=mix(ir,mix(hx(0xFFE9A8),hx(0x9CF5DC),smoothstep(.2,.5,t)),streak*.75*smoothstep(1.,.55,t));
 float dark=smoothstep(.52,.3,f1*.5+f2*.5+.06*g); ir*=1.-.42*dark*smoothstep(0.,.3,t);
 ir=mix(ir,ir*1.28+.05,smoothstep(.15,.95,dot(normalize(q+1e-4),normalize(vec2(.35,.9)))*r+.12*g)*.8); // caustic
 float lidSh=smoothstep(.62,0.,p.y-U+.1*g)*(1.-uSpace); ir*=1.-.62*lidSh;
 ir=mix(ir,hx(0x08202E),smoothstep(.9,1.,r+.03*g)*.85);
 float irA=smoothstep(1.+px*1.5,1.-px*1.5,r)*uIrisA;
 float pe=uPupil+(f2-.5)*.022; float pu0=smoothstep(pe+px*1.5,pe-px*1.5,r);
 vec3 ball=mix(scl,hx(0x0A3040),smoothstep(1.09,.98,r)*.55*(1.-uSpace));
 float ballA=1.-uSpace;
 vec4 c=vec4(ball*ballA,ballA);
 ir=mix(ir,hx(0x0B0714),pu0); c=mix(c,vec4(ir,1.),irA); c*=1.-uPortal*pu0;
 // phone-shaped catch-light: what this eye is looking at
 vec2 hq=q-vec2(-.37,-.36); hq=mat2(.985,-.174,.174,.985)*hq; hq.x+=hq.y*hq.y*.35;
 float hl=smoothstep(px*2.,-px*2.,rrect(hq,vec2(.115,.205),.045))*irA*(1.-uPortal);
 c=mix(c,vec4(hx(0xFFFBF0),1.),hl*.96);
 float h2_=smoothstep(px*2.,-px*2.,length(q-vec2(.4,.42))-.06)*irA*(1.-uPortal); c=mix(c,vec4(hx(0xFFFBF0),1.),h2_*.8);
 // ---- lids
 float up=step(p.y,(U+L)*.5);
 float cy=U-.27-.2*k*mix(.45,1.,uOpen);            // crease
 float below=smoothstep(-.012,.012,p.y-cy);
 float sU=mix(.80-.55*sat((cy-p.y)/1.9)+.0*g, .30+.62*sat((p.y-cy)/max(U-cy,.05)),below);
 float dl=p.y-L; float sL=.34+.6*smoothstep(0.,.5,dl)-.45*smoothstep(.45,2.4,dl);
 float sk=mix(sL,sU,up)+.17*g;
 vec3 skin=ramp(sk,hx(0xA31A1E),hx(0xEE3B22),hx(0xFF6A3C));
 float wl=smoothstep(.055,.035,dl)*(1.-up); skin=mix(skin,hx(0xFFB08C),wl*.9*smoothstep(0.,.3,uOpen));
 float lw=.022+.05*smoothstep(0.,1.,k)*mix(.55,1.,uOpen);
 float line=smoothstep(lw+px,lw-px,U-p.y)*up; skin=mix(skin,hx(0x1A0710),line);
 c=mix(vec4(skin,1.),c,inside);
 o=c;
}`;

export const TUNNEL = COMMON + `
uniform float uFlow,uBeat,uWave; out vec4 o;
void main(){
 vec2 p=(P()-uC)/320.; float r=length(p)+1e-3; vec2 d=p/r; float g=grain();
 float z=1.15/r; float tw=.35*sin(z*.6+uT*.7); float c=cos(tw),s=sin(tw); d=mat2(c,-s,s,c)*d;
 float n=fbm3(vec3(d*2.6,z*1.1+uFlow));
 float ridge=abs(fract((n*3.2)+z*.12+uFlow*.11)-.5)*2.;
 float v=.30+.36*smoothstep(3.6,.2,r)+.30*(smoothstep(.2,.95,ridge)-.5)*smoothstep(.15,.9,r);
 v+=.22*exp(-pow((r-uWave)*1.7,2.))*uBeat;
 vec3 col=ramp(v+.13*g,hx(0x3A0416),hx(0xA80C2B),hx(0xF23A35));
 float core=exp(-r*r*2.4)*(.85+.25*uBeat); col=mix(col,hx(0xFF8A5A),sat(core+.10*g*core));
 col=mix(col,hx(0xFFD9A8),sat(exp(-r*r*11.)*.9));
 col=mix(col,hx(0x25020F),smoothstep(1.9,4.4,r+.25*g));
 o=vec4(col,1.);
}`;

export const CELL_VS = COMMON + `
in vec3 aPos; in vec3 aNor; in float aProf;
in vec4 iPos; in vec4 iQ; in vec2 iMisc; // xyz+scale, quaternion, (tone, alpha)
out vec3 vN; out float vZ; out float vProf; out vec2 vM;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 w=qr(iQ,aPos)*iPos.w+iPos.xyz;vN=qr(iQ,aNor);vZ=w.z;vProf=aProf;vM=iMisc;
 float f=1400.;float A=(80.+.2)/(80.-.2),B=-2.*80.*.2/(80.-.2);
 vec2 s=vec2((uC.x-uJit.x)/540.-1.,1.-(uC.y-uJit.y)/960.);
 gl_Position=vec4(f*w.x/540.+s.x*w.z,-f*w.y/960.+s.y*w.z,A*w.z+B,w.z);}`;
export const CELL_FS = COMMON + `
in vec3 vN; in float vZ; in float vProf; in vec2 vM; out vec4 o;
void main(){vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float g=grain();
 vec3 l=normalize(vec3(-.45,-.7,-.62)); float df=dot(n,l);
 float v=.42+.46*df-.20*smoothstep(.62,.0,vProf)+.11*g+vM.x;
 float rim=pow(1.-abs(n.z),2.6);
 vec3 c=ramp(v,hx(0x5E0620),hx(0xE0203A),hx(0xFF8A6B));
 c=mix(c,hx(0xFFC9A6),smoothstep(.80,.98,df+.06*g)*.85);
 c=mix(c,hx(0xFF5B4A),rim*.45*smoothstep(-.3,.6,n.x));
 float fog=smoothstep(9.,46.,vZ); c=mix(c,hx(0xF5563F),fog*.8);
 o=vec4(c,1.);}`;

export const HEART = COMMON + `
uniform float uM,uS,uBand,uMask,uCell,uDark; uniform vec2 uSq; out vec4 o;
float dot2(vec2 v){return dot(v,v);}
float sdH(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-.35355;
 return sqrt(min(dot2(p-vec2(0,1)),dot2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
float shape(vec2 p){float c=length(p)-1.;float s=1.74;vec2 q=vec2(p.x,-p.y)/s+vec2(0,.545);float h=(sdH(q)-.035)*s;return mix(c,h,uM);}
void main(){
 vec2 P0=P()-uC; vec2 p=P0/320.; float g=grain();
 vec2 h=p/(uS*uSq); float d=shape(h)*uS; float px=1./320.;
 float mask=smoothstep(2.,-2.,length(P0)-uMask);
 if(mask<=0.){o=vec4(0);return;}
 // concentric echoes: one new band leaves the heart on every beat
 float far=shape(p/1.0); float w=.40; float b=far/w-uBand; float id=floor(b),fr=fract(b);
 float A=mod(id,2.); float fd=sat((far)/3.0);
 vec3 c1=mix(hx(0xFF9C8C),hx(0xFFDCC2),smoothstep(0.,.75,fd)), c2=mix(hx(0xFF7F78),hx(0xFFCDB2),smoothstep(0.,.8,fd));
 float aa=px/w*1.2; float sh=smoothstep(.55,0.,fr+.20*g);
 vec3 bg=mix(c1,c2,A); bg=mix(bg,bg*vec3(1.,.80,.78),sh*.60*(1.-fd*.6));
 float e=smoothstep(aa,0.,fr); bg=mix(bg,mix(c2,c1,A),e*.5);
 // cast shadow
 float ds=shape((p-vec2(.10,.17))/(uS*uSq))*uS; bg=mix(bg,hx(0xC23A48),smoothstep(.16,-.12,ds+.10*g)*.45);
 // body
 float eps=.01; vec2 gr=vec2(shape(h+vec2(eps,0))-shape(h-vec2(eps,0)),shape(h+vec2(0,eps))-shape(h-vec2(0,eps)))/(2.*eps);
 float di=sat(-d/uS/.55); float sl=pow(1.-di,1.5); vec2 nn=mix(h*.75,gr,.55*smoothstep(0.,.35,di+.15)); nn=mix(h*.8,gr,smoothstep(.55,0.,di))*sl;
 float nz=sqrt(max(0.,1.-dot(nn,nn)*.92)); vec3 N=normalize(vec3(nn,nz+.05));
 float df=dot(N,normalize(vec3(-.5,-.68,.62)));
 float v=.17+.66*df+.13*g; vec3 body=ramp(v,hx(0x7A0526),hx(0xE3172F),hx(0xFF6047));
 body=mix(body,hx(0xFF9A7A),smoothstep(.22,.0,abs(di-.10))*smoothstep(.3,1.,dot(nn,normalize(vec2(.6,.75))))*.22);
 vec2 hp=(h-vec2(-.42,-.50)); hp=mat2(.83,.56,-.56,.83)*hp; float hl=smoothstep(1.,.86,length(hp/vec2(.21,.105))); body=mix(body,hx(0xFFE9DA),hl*.92*uM);
 // blood-cell dressing for the match cut
 float rr=length(h); float dv=.5+.35*dot(h,normalize(vec2(-.5,-.7)))*(rr>.62?1.:-1.)*smoothstep(.0,.25,abs(rr-.62)+.05)+.12*g;
 vec3 cell=ramp(dv,hx(0x7A0A26),hx(0xE0203A),hx(0xFF8A6B)); body=mix(body,cell,uCell);
 float bA=smoothstep(px,-px,d);
 vec3 c=mix(bg,body,bA);
 c=mix(c,hx(0x0D0A3C),uDark);
 o=vec4(c,1.)*mask;
}`;

export const EARTH = COMMON + `
uniform sampler2D uLand; uniform float uRe,uLon,uLat,uDawn,uDusk,uBg,uMask,uFlash,uA; uniform vec4 uFl[14]; out vec4 o;
void main(){
 vec2 P0=P()-uC; float g=grain(); vec2 q=P0/uRe; float r=length(q); float px=1.5/uRe;
 float mask=smoothstep(3.,-3.,length(P0)-uMask); if(mask<=0.){o=vec4(0);return;}
 vec4 c=vec4(0);
 if(uBg>0.){
  vec2 u=P0/960.; float rad=length(P0)/uRe;
  float n1=.62-.30*u.y-.35*length(u)+.12*g; vec3 night=ramp(n1,hx(0x07052A),hx(0x1A1160),hx(0x3B27A8));
  night=mix(night,hx(0x5B46E8),exp(-max(rad-1.,0.)*3.2)*.65);
  float n2=.44+.55*dot(u,normalize(vec2(.8,.45)))+.30*exp(-max(rad-1.,0.)*1.6)+.12*g; vec3 dawn=ramp(n2,hx(0xF0525A),hx(0xFF9A62),hx(0xFFD79A));
  float n3=.30+.5*u.y+.32*exp(-max(rad-1.,0.)*1.9)+.12*g; vec3 dusk=ramp(n3,hx(0x2A1147),hx(0x7A2A6B),hx(0xF08A7A));
  float sw=smoothstep(-.25,.25,uDawn*3.2-1.6+u.x*1.1+u.y*.35+.05*g);
  vec3 bg=mix(night,dawn,sw); bg=mix(bg,dusk,uDusk);
  // stars
  vec2 sc=P0/54.; vec2 id=floor(sc); vec2 of=vec2(h2(id+.5),h2(id+40.5))*.7+.15; float st=h2(id+91.5);
  float sd=length(fract(sc)-of)*54.; float star=smoothstep(2.3,.8,sd)*step(.72,st)*(.5+.5*sin(uT*3.+st*50.));
  bg+=star*.65*mix(1.-sw,.7,uDusk);
  bg=mix(bg,hx(0xE9E4FF),uFlash);
  c=vec4(bg,1.)*uBg;
 }
 if(r<1.+px*3.){
  float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(q.x,-q.y,z);
  float cl=cos(uLat),sl=sin(uLat); vec3 w=vec3(n.x,n.y*cl+n.z*sl,-n.y*sl+n.z*cl);
  float la=asin(clamp(w.y,-1.,1.)),lo=atan(w.x,w.z)+uLon; vec2 uv=vec2(fract(lo/(2.*PI)+.5),.5-la/PI);
  vec4 tx=textureLod(uLand,uv,uRe<140.?2.:.6); float land=smoothstep(.42,.58,tx.r); float soft=textureLod(uLand,uv,5.2).r;
  float co=cos(lo),so=sin(lo); vec3 dir=vec3(cos(la)*so,sin(la),cos(la)*co);
  vec3 LN=normalize(vec3(-.55,.62,.42)),LD=normalize(vec3(.72,.38,.50));
  float dn=dot(n,LN),dd=dot(n,LD);
  float vN=.12+.62*sat(dn)+.12*g; float vD=.10+.80*sat(dd*.85+.15)+.13*g;
  vec3 oN=ramp(vN+soft*.14,hx(0x0D0840),hx(0x241A8C),hx(0x4A45DC)), lN=ramp(vN+.06,hx(0x3A1C8E),hx(0x8A55F0),hx(0xD0B0FF));
  vec3 oD=ramp(vD+soft*.16,hx(0x123A6B),hx(0x157F9C),hx(0x5FD6C8)), lD=ramp(vD,hx(0x6B2A5A),hx(0xF0744E),hx(0xFFE08A));
  vec3 oU=ramp(vD+soft*.14,hx(0x1D1048),hx(0x3E2A86),hx(0xB0568E)), lU=ramp(vD,hx(0x2A1147),hx(0x8A2F72),hx(0xFFA07A));
  float sw=smoothstep(-.35,.35,uDawn*3.2-1.6+q.x*.55+.08*g);
  vec3 oc=mix(mix(oN,oD,sw),oU,uDusk),lc=mix(mix(lN,lD,sw),lU,uDusk);
  float cst=smoothstep(.06,.0,abs(tx.r-.5)-.30)*.0; vec3 e=mix(oc,lc,land);
  // clouds
  float cf=fbm3(dir*vec3(3.1,5.2,3.1)+vec3(uT*.05,2.,0.)); float cf2=fbm3(dir*9.+4.);
  float cv=smoothstep(.585,.70,cf*.75+cf2*.28+.03*g);
  float cs=mix(vN*.9+.16,vD*1.05+.12,sw); vec3 cc=mix(ramp(cs,hx(0x2A1C86),hx(0x7C6BF0),hx(0xD9D2FF)),ramp(cs,hx(0xB04A68),hx(0xFFB48C),hx(0xFFF6E4)),sw); cc=mix(cc,ramp(cs,hx(0x3B1A5E),hx(0xB04A7C),hx(0xFFC09A)),uDusk);
  e=mix(e,cc,cv*mix(.72,.62,sw));
  // storms lit from inside
  for(int i=0;i<14;i++){ if(uFl[i].w<=0.) continue; float dt=dot(dir,uFl[i].xyz); float gl=exp((dt-1.)*150.); e+=uFl[i].w*gl*mix(vec3(.55,.45,.9),vec3(1.,.95,.75),cv)*(.55+.75*cv);}
  float fr=pow(1.-z,2.6); e=mix(e,mix(mix(hx(0x8F86FF),hx(0xFFE9C2),sw),hx(0xFFB08A),uDusk),fr*.75*mix(sat(dn+.45),sat(dd+.35),max(sw,uDusk)));
  e=mix(e,hx(0xF4F0FF),uFlash*.55);
  float a=smoothstep(1.+px,1.-px,r)*uA; c=mix(c,vec4(e,1.),a);
 }
 o=c*mask;
}`;

export const SOLAR = COMMON + `
uniform float uS,uA,uSpeed,uFlowY,uCor; out vec4 o;
void main(){
 vec2 P0=P()-uC; float g=grain(); vec2 u=P0/960.; vec2 p=P0/320./uS; float r=length(p);
 float v=.55-.42*length(u*vec2(1.1,.8))+.10*g; vec3 c=ramp(v,hx(0x031417),hx(0x06363B),hx(0x0E6A68));
 // wake of the sun
 float wk=exp(-pow(p.x/(.34+.10*max(p.y,0.)),2.))*smoothstep(0.,.5,p.y)*exp(-max(p.y,0.)*.42)*sat(uS);
 float wn=vn3(vec3(p.x*5.,p.y*.8-uFlowY*.012,3.)); c=mix(c,hx(0xFF8A2A),sat(wk*(.42+.5*wn)+.10*g*wk));
 // streaking stars
 for(int L=0;L<3;L++){ float fl=float(L); float cw=46.+fl*34.; float X=P0.x+2000.+fl*17.; float id=floor(X/cw); float h=h1(id+fl*71.);
  float len=mix(3.,150.+130.*fl,uSpeed)*(0.4+h); float per=900.+700.*h1(id*3.1+fl); float y=mod(P0.y+3000.-uFlowY*(.35+.45*fl)*(.6+.8*h)+h*5000.,per);
  float fx=fract(X/cw)*cw-cw*(.2+.6*h1(id+9.)); float w=1.2+fl*.7; float s=smoothstep(w+.8,w-.8,abs(fx))*smoothstep(0.,len*.9,y)*smoothstep(len+w,len,y);
  c+=s*mix(.18,.42,h)*mix(hx(0x9BE8DC),hx(0xFFE9C4),h1(id+5.)); }
 // corona + sun
 float a=atan(p.y,p.x); float ray=vn3(vec3(cos(a)*3.,sin(a)*3.,uT*.5)); float R=.32;
 float cor=exp(-max(r-R,0.)*(4.4-1.5*ray)); float c1=1.-exp(-cor*(.95+uCor*1.1)); c=mix(c,hx(0xFFA02E),sat(c1+.12*g*cor)); c=mix(c,hx(0xFFE9B0),pow(cor,5.)*(.75+.2*uCor));
 if(r<R*1.05){ vec2 q=p/R; float z=sqrt(max(0.,1.-dot(q,q))); vec3 n=vec3(q,z); float gn=fbm3(vec3(q*2.6,z*2.+uT*.25)); 
  float sv=.36+.44*dot(n,normalize(vec3(-.45,-.6,.66)))+.55*(gn-.5)+.12*g; vec3 s=ramp(sv,hx(0xF4511E),hx(0xFF9A1F),hx(0xFFE070)); float e=1.4/(320.*uS*R); c=mix(c,s,smoothstep(1.+e,1.-e,length(q))); }
 o=vec4(c,1.)*uA;
}`;

export const RIB_VS = COMMON + `
in vec2 aS; uniform vec4 uPl; uniform vec4 uRb; uniform float uS2; out float vS; out float vD; out float vE;
// uPl: radius, omega, phase, width  uRb: speed, length(s), tilt, head px
vec3 pos(float s){float th=uPl.z+uPl.y*(uT-s);return vec3(uPl.x*cos(th),uPl.x*sin(th)*uRb.z+uRb.x*s,sin(th));}
void main(){float s=aS.x*uRb.y;vec3 a=pos(s),b=pos(s+.004);vec2 t=normalize(b.xy-a.xy+1e-6);vec2 n=vec2(-t.y,t.x);
 float w=uPl.w*pow(1.-aS.x,.75)*(1.+.28*a.z)*uS2;vec2 P_=uC-uJit+a.xy*320.*uS2+n*aS.y*(w+.7);vS=aS.x;vD=a.z;vE=aS.y;
 gl_Position=vec4(P_.x/540.-1.,1.-P_.y/960.,0.,1.);}`;
export const RIB_FS = COMMON + `
in float vS;in float vD;in float vE;uniform vec3 uCol;uniform float uFront,uA2;out vec4 o;
void main(){if(uFront>0.5?vD<0.:vD>=0.)discard;float g=grain();float a=pow(1.-vS,1.15);a=sat(a+.30*g*(1.-a)*step(.03,a));
 vec3 c=mix(uCol*.62,uCol,sat(.55+.5*vD+.35*vE+.12*g));a*=smoothstep(1.,.72,abs(vE))*uA2;o=vec4(c*a,a);}`;

export const GLOW = COMMON + `
uniform float uGS,uInc,uRotG,uA,uBgA,uIris; uniform vec2 uOff; out vec4 o;
void main(){
 vec2 P0=P()-uC; float g=grain(); vec2 u=P0/960.;
 float v=.50-.40*length(u)+.22*(fbm3(vec3(P0/420.,2.))-.5)+.11*g; vec3 bg=ramp(v,hx(0x05041A),hx(0x100E4E),hx(0x2A2CA8));
 vec2 sc=P0/40.; vec2 id=floor(sc); vec2 of=vec2(h2(id+.5),h2(id+40.5))*.7+.15; float st=h2(id+91.5);
 float sd=length(fract(sc)-of)*40.; bg+=smoothstep(2.,.6,sd)*step(.66,st)*(.25+.5*h2(id+7.5))*(.7+.3*sin(uT*2.+st*60.))*vec3(.8,.85,1.);
 vec2 p=(P0-uOff)/(320.*uGS); float ct=cos(-.42*uInc),sn=sin(-.42*uInc); p=mat2(ct,-sn,sn,ct)*p; p.y/=mix(1.,.42,uInc);
 float r=length(p)+1e-4,a=atan(p.y,p.x); float ph=a*2.+7.6*log(r+.06)-uRotG*2.; float n=vn3(vec3(p*4.,1.)),n2=vn3(vec3(p*11.,4.));
 float arm=pow(.5+.5*cos(ph+1.6*(n-.5)),2.2); float ds=exp(-r*2.05)*smoothstep(1.55,.9,r);
 float dn=ds*(.35+1.55*arm)*(.55+.75*n2); float dust=smoothstep(.6,.9,.5+.5*cos(ph+1.15))*smoothstep(.12,.3,r)*.5; dn*=1.-dust*(.5+n2*.6);
 float gv=dn*1.55+.10*g*sat(dn*5.);
 vec3 gc=ramp(gv,hx(0x1B2BC8),hx(0x9A4BEA),hx(0xFFC4A8)); float core=exp(-r*r*26.); gc=mix(gc,hx(0xFFDFA8),sat(core*1.1+smoothstep(.28,.04,r)*.4));
 float ga=sat(dn*2.1+core)*(1.-uIris); vec3 c=mix(bg,gc,ga*sat(uA));
 o=vec4(c,1.)*uBgA;
}`;

export const GAL_VS = COMMON + `
in vec4 aG; in vec4 aH; uniform float uGS,uInc,uRotG,uM,uA,uWind,uPupil; uniform vec2 uOff; out vec4 vC; out float vSz;
void main(){ // aG: radius, arm angle, scatter, seed   aH: iris angle, iris radius, class, size
 float r=aG.x; float a=aG.y-3.8*log(r+.06)+uRotG+uWind*(1.4/(r+.35)); vec2 p=vec2(cos(a),sin(a))*r;
 p.y*=mix(1.,.42,uInc); float ct=cos(.42*uInc),sn=sin(.42*uInc); p=mat2(ct,-sn,sn,ct)*p; p.y+=aG.z*uInc*.5;
 float m=smoothstep(0.,1.,sat(uM*1.5-aG.w*.5)); float ia=aH.x+uRotG*.15; float ir=uPupil+(1.-uPupil)*aH.y; vec2 q=vec2(cos(ia),sin(ia))*ir;
 // travel along an arc, not a straight line
 float ra=length(p),aa=atan(p.y,p.x); float da=mod(ia-aa+PI,2.*PI)-PI; float rr=mix(ra,ir,m),an=aa+da*m; vec2 f=mix(p*uGS,vec2(cos(an),sin(an))*rr*mix(uGS,1.,m),smoothstep(0.,.02,uM));
 vec2 s=uC+uOff+f*320.-uJit; gl_Position=vec4(s.x/540.-1.,1.-s.y/960.,0.,1.);
 float tw=.75+.25*sin(uT*(2.+5.*aG.w)+aG.w*80.); float mid=sin(PI*sat(uM)); float sz=aH.w*(1.+.75*mid)*clamp(sqrt(uGS),.6,3.2); gl_PointSize=sz+1.; vSz=sz;
 vec3 g0=aH.z<.5?mix(hx(0x6C8CFF),hx(0xC9D6FF),aG.w):(aH.z<1.5?hx(0xFFC9A0):hx(0xFF7BC0)); g0=mix(hx(0xFFF0CF),g0,smoothstep(.05,.42,r));
 float t=aH.y; vec3 ic=mix(hx(0xFF9A2A),hx(0xFFD068),smoothstep(0.,.2,t)); ic=mix(ic,hx(0x5FF0CC),smoothstep(.24,.42,t)); ic=mix(ic,hx(0x12A39C),smoothstep(.55,.95,t));
 float al=sat(mix(mix(.045,.40,smoothstep(.10,.75,r)),.80,m)+.35*mid)*tw*uA; vC=vec4(mix(g0,ic,m),al);
}`;
export const GAL_FS = COMMON + `
in vec4 vC;in float vSz;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*(vSz+1.);float a=smoothstep(vSz*.5+.5,vSz*.5-.8,d)*vC.a;o=vec4(vC.rgb*a,a*.55);}`;

export const SPR_VS = COMMON + `
in vec2 aQ; in vec4 iA; in vec4 iB; in vec4 iCol; in vec2 iK; // center.xy axisU.xy | axisV.xy kind param | premult rgba-ish
out vec2 vQ;out vec4 vCol;flat out vec2 vK;out vec2 vPx;
void main(){vec2 s=iA.xy-uJit+iA.zw*aQ.x+iB.xy*aQ.y;vQ=aQ;vCol=iCol;vK=iK;vPx=vec2(length(iA.zw),length(iB.xy));gl_Position=vec4(s.x/540.-1.,1.-s.y/960.,0.,1.);}`;
export const SPR_FS = COMMON + `
in vec2 vQ;in vec4 vCol;flat in vec2 vK;in vec2 vPx;out vec4 o;
void main(){float r=length(vQ);float a=0.;float g=grain();float ad=vK.y; vec3 c=vCol.rgb; float e=1.5/max(min(vPx.x,vPx.y),1.);
 if(vK.x<.5){a=exp(-r*r*5.)-.0067;a=max(a,0.);}                                       // glow
 else if(vK.x<1.5){float w=ad;a=smoothstep(1.,1.-e-.02,r)*smoothstep(1.-w-e-.02,1.-w,r);ad=.35;}   // ripple ring
 else if(vK.x<2.5){vec2 q=abs(vQ);float s=pow(q.x,.52)+pow(q.y,.52);a=smoothstep(1.,.86,s);}  // four-point star
 else if(vK.x<3.5){a=smoothstep(1.,1.-e*1.3,r);}                                      // disc
 else {a=smoothstep(1.,1.-e*1.3,r);float v=.5-.5*dot(vQ,normalize(vec2(-vK.y,1.)))*-1.;v=.62+.5*dot(vQ,vec2(-.45,-.75))+.12*g;c=ramp(v,vCol.rgb*.38,vCol.rgb,mix(vCol.rgb,vec3(1),.55));ad=1.;} // planet
 a*=vCol.a;o=vec4(c*a,a*ad);}`;

export const COPY = `#version 300 es
precision highp float;uniform sampler2D uTx;uniform float uW;out vec4 o;
void main(){vec4 c=texelFetch(uTx,ivec2(gl_FragCoord.xy),0);vec3 k=max(c.rgb,0.);o=vec4(k*k*uW,uW);}`;
export const TYPE = `#version 300 es
precision highp float;uniform sampler2D uTx;out vec4 o;
void main(){o=texelFetch(uTx,ivec2(gl_FragCoord.x,1919.-gl_FragCoord.y),0);}`;
export const FINAL = COMMON + `
uniform sampler2D uTx;uniform float uVig;out vec4 o;
void main(){vec3 c=sqrt(max(texelFetch(uTx,ivec2(gl_FragCoord.xy),0).rgb,0.));vec2 u=(P()-vec2(540.,960.))/vec2(1080.,1920.);
 c*=1.-uVig*smoothstep(.35,.95,length(u)*1.25);c+=grain()*.018;o=vec4(c,1.);}`;

export const SUN = COMMON + `
uniform float uS;out vec4 o;
void main(){vec2 p=(P()-uC)/320./uS;float g=grain();vec2 q=p/.32;float l=length(q);if(l>1.05){o=vec4(0);return;}float z=sqrt(max(0.,1.-l*l));vec3 n=vec3(q,z);float gn=fbm3(vec3(q*2.6,z*2.+uT*.25));
 float sv=.36+.44*dot(n,normalize(vec3(-.45,-.6,.66)))+.55*(gn-.5)+.12*g;vec3 s=ramp(sv,hx(0xF4511E),hx(0xFF9A1F),hx(0xFFE070));float e=1.4/(320.*uS*.32);float a=smoothstep(1.+e,1.-e,l);o=vec4(s*a,a);}`;
