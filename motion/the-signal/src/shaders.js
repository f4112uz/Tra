// GLSL for "The Signal". Pixel space is y-down, 1080x1920.
export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uJit; uniform float uT; uniform float uSeed;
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
float sat(float x){return clamp(x,0.,1.);}
vec3 ramp(float v,vec3 a,vec3 b,vec3 c){return mix(mix(a,b,smoothstep(0.,.5,v)),c,smoothstep(.5,1.,v));}
vec3 hx(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
// layered star field; m is a pixel-space position so callers can pan it
vec3 stars(vec2 m,float cell,float dens,float amp){vec2 s=m/cell,id=floor(s);vec2 o=vec2(h2(id+.5),h2(id+40.5))*.7+.15;float h=h2(id+91.5);
 float d=length(fract(s)-o)*cell;float r=.7+1.5*pow(h2(id+13.5),6.);return smoothstep(r+.9,r-.5,d)*step(1.-dens,h)*amp*(.35+.65*h2(id+7.5))*(.75+.25*sin(uT*(1.5+3.*h2(id+3.5))+h*60.))*mix(vec3(.72,.86,1.),vec3(1.,.88,.72),h2(id+21.5));}
`;
export const FSQ = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// The rocket is a solid of revolution, so it can roll and take light from any side.
const SHIP_FN = `
float prof(float y){if(y<-1.||y>.98)return -1.;float a=sat((y+1.)/.58);float r=.26*pow(sin(a*PI*.5),.72);r*=1.-.24*smoothstep(.45,.86,y);if(y>.86)r=mix(.115,.17,sat((y-.86)/.12));return r;}
`;

// ---------------------------------------------------------------- scene 1: the dish
export const DISH = COMMON + `
uniform float uTilt,uMo,uGlow; uniform sampler2D uMorse; uniform vec2 uStar; out vec4 o;
void main(){
 vec2 p=P(); float g=grain(); vec2 w=p-vec2(0.,uTilt); vec2 sk=p-vec2(0.,uTilt*.25);
 float h=w.y/1920.;
 vec3 c=ramp(sat((h+.35)/1.15)+.06*g,hx(0x04050F),hx(0x0A1A34),hx(0x14506A));
 c=mix(c,hx(0xD9774A),pow(sat(1.-abs(w.y-1600.)/420.),2.2)*(.62+.10*g)); c=mix(c,hx(0xFFC07A),pow(sat(1.-abs(w.y-1610.)/150.),2.)*.55);
 float mw=exp(-pow(dot(sk-vec2(560.,560.),normalize(vec2(.55,.84)))/190.,2.)); float mn=fbm3(vec3(sk/210.,2.));
 c+=mw*smoothstep(.35,.8,mn+.08*g)*vec3(.10,.16,.22)*sat(1.2-h);
 float sf=sat(1.25-h*.95); c+=(stars(sk,34.,.34,.75)+stars(sk+500.,61.,.45,1.)+mw*stars(sk+90.,17.,.34,.55))*sf;
 // the source, and the message rolling down from it as dots and dashes of light
 vec2 S=uStar; vec2 F=vec2(470.,1235.)+vec2(0.,uTilt); vec2 ax=normalize(S-F); vec2 q=p-S; float d=length(q);
 float cone=smoothstep(.86,.985,dot(normalize(q+1e-3),-ax)); float reach=length(S-F);
 float sig=texture(uMorse,vec2(fract((uT-d/900.)/40.),.5)).r; float fall=smoothstep(0.,70.,d)*smoothstep(reach-20.,reach-150.,d);
 c=mix(c,hx(0xFF6A3C),sat(cone*sig*fall*(.50+.25*g))*sat(1.-uTilt/900.));
 float st=exp(-d*d/90.)*1.2+exp(-d/26.)*.7+exp(-d/95.)*.28; vec2 aq=abs(q); float sp=exp(-aq.x/70.)*exp(-aq.y/2.2)+exp(-aq.y/70.)*exp(-aq.x/2.2);
 c+=(st+sp*.9)*(.30+.95*uMo)*uGlow*hx(0xFF5A30); c+=exp(-d*d/40.)*(.5+.6*uMo)*uGlow*vec3(1.,.9,.8);
 // hills
 float h1_=1585.+70.*vn3(vec3(w.x/310.,1.,0.))+26.*vn3(vec3(w.x/90.,4.,0.))-30.; float a1=smoothstep(-1.,1.,w.y-h1_);
 c=mix(c,ramp(.30+.35*sat((w.y-h1_)/160.)+.10*g,hx(0x0B1626),hx(0x173445),hx(0x3B5A60)),a1*.92);
 float h2_=1672.+60.*vn3(vec3(w.x/420.,8.,0.))+14.*vn3(vec3(w.x/60.,2.,0.)); float a2=smoothstep(-1.,1.,w.y-h2_);
 c=mix(c,ramp(.55-.9*sat((w.y-h2_)/260.)+.12*g,hx(0x04060E),hx(0x0A1420),hx(0x14283A)),a2);
 // pedestal
 vec2 C=vec2(470.,1235.); vec2 m=w-vec2(500.,1395.); float hw=mix(26.,96.,sat(m.y/300.)); float pd=max(abs(m.x)-hw,max(-m.y,m.y-330.));
 float pa=smoothstep(1.,-1.,pd); float px=m.x/hw; float pv=.40-.42*px+.10*g; vec3 pc=ramp(pv,hx(0x070C18),hx(0x1B3346),hx(0x7FA3A8)); pc*=1.-.35*step(.93,fract(m.y/54.)); c=mix(c,pc,pa);
 // bowl: outside
 vec2 N=normalize(vec2(790.,690.)-C); mat2 M=mat2(vec2(-N.y,N.x),-N); vec2 e=vec2(dot(w-C,vec2(-N.y,N.x)),dot(w-C,-N)); // e.y>0 is behind the rim
 float A=338.,Bf=132.,Bb=206.; float back=length(e/vec2(A,Bb)); float ba=smoothstep(1.+1.5/A,1.-1.5/A,back)*smoothstep(-1.,1.,e.y);
 float bv=.52-.62*e.x/A-.35*e.y/Bb+.12*g; vec3 bc=ramp(bv,hx(0x060A16),hx(0x1D3A50),hx(0xC9D6CC)); float rb=abs(fract(atan(e.x/A,(e.y+40.)/Bb)*3.2)-.5); bc*=1.-.30*smoothstep(.06,.02,rb); c=mix(c,bc,ba);
 // bowl: inside
 vec2 u=e/vec2(A,Bf); float r=length(u); float ia=smoothstep(1.+2./A,1.-2./A,r);
 vec3 n=normalize(vec3(-u*1.15,1.)); float iv=.36+.46*dot(n,normalize(vec3(.75,-.25,.55)))-.22*u.x*0.+.11*g; vec3 ic=ramp(iv,hx(0x10243A),hx(0x4E7F8E),hx(0xF3E9D6));
 float an=atan(u.y,u.x); float ln=smoothstep(.035,.0,abs(fract(an/PI*9.)-.5)*r*.35)+smoothstep(.012,.0,abs(fract(r*3.)-.5)*.10+.004); ic*=1.-.30*sat(ln);
 float hit=texture(uMorse,vec2(fract((uT-reach/900.)/40.),.5)).r; ic=mix(ic,hx(0xFF7A4A),hit*(.42+.30*(1.-r))*sat(1.-uTilt/500.)); c=mix(c,ic,ia);
 float rim=smoothstep(5.,2.5,abs(length(e/vec2(A,Bf))-1.)*Bf*mix(1.,2.2,abs(u.x))); c=mix(c,mix(hx(0xF7EEDC),hx(0xFF8A5A),hit*.7),rim*.85*step(r,1.12));
 // feed on three struts
 vec2 T=C+N*250.; for(int i=0;i<3;i++){float a=float(i)*2.094+.55; vec2 q0=vec2(cos(a)*A*.96,sin(a)*Bf*.96); vec2 R=C+vec2(-N.y,N.x)*q0.x-N*q0.y; float s=seg(w,R,T); c=mix(c,i==1?hx(0x0A1422):hx(0xE9E0CE),smoothstep(3.4,1.8,s)*.95);}
 float fd=length((w-T)*vec2(1.,1.)); c=mix(c,hx(0xF3E9D6),smoothstep(19.,17.,fd)); c=mix(c,hx(0xFF4B2B),smoothstep(11.,9.,fd)); c+=hx(0xFF6A3C)*exp(-fd/40.)*hit*.8;
 // one small person, for scale
 vec2 k=w-vec2(838.,1668.); float bd=min(length(k-vec2(0.,-56.))-8.5,max(abs(k.x)-mix(6.,11.,sat((k.y+46.)/40.)),max(-k.y-46.,k.y-8.))); c=mix(c,hx(0x03050B),smoothstep(1.,-1.,bd)); 
 vec2 lq=k-vec2(17.,-14.); c+=hx(0xFFB45A)*(exp(-dot(lq,lq)/30.)*1.2+exp(-length(lq)/34.)*.42);
 o=vec4(c,1.);
}`;

// ---------------------------------------------------------------- scenes 2 and 9: the message
export const DOTS = COMMON + `
uniform sampler2D uWords; uniform float uShowA,uShowB,uNoise,uDis,uCol,uHeat,uA,uBgA,uPulse; uniform vec2 uStar; out vec4 o;
void main(){
 vec2 p=P(); float g=grain(); float k=1.-uCol; vec2 q=uStar+(p-uStar)/max(k,.004); q=mix(q,uStar+rot(uCol*1.6)*(q-uStar),1.);
 const float S=16.; vec2 G=(q-vec2(60.,0.))/S; vec2 id=floor(G); vec2 f=fract(G)-.5;
 float d=length(f)*S*max(k,.004);
 // word block: 60 x 32 cells centred on the frame; A = DON'T (rows 0-13), B = COME (rows 18-31)
 vec2 c0=id-vec2(0.,51.); float t8=uT*9.; float n0=h3(vec3(id,floor(t8))),n1=h3(vec3(id,floor(t8)+1.)); float n=mix(n0,n1,smoothstep(0.,1.,fract(t8)));
 float slip=(h3(vec3(id.y,floor(uT*7.),5.))-.5)*uDis*(1.-uDis*.3)*9.; vec2 cs=c0+vec2(step(c0.y,15.)*floor(slip),0.);
 vec2 wv=texelFetch(uWords,ivec2(clamp(cs,vec2(0.),vec2(59.,31.))),0).rg; float inb=step(0.,c0.y)*step(c0.y,31.); float a=wv.r*inb,b=wv.g*inb;
 float th=h2(id+3.5); float aOn=a*step(c0.x,uShowA*60.)*smoothstep(uDis*1.25-.12,uDis*1.25+.04,th+.12*sin(uT*9.+th*40.)*uDis);
 float bOn=b*step(c0.x,uShowB*60.);
 float na=step(-1.,c0.y)*step(c0.y,14.)*step(3.,c0.x)*step(c0.x,56.); float ns=pow(n,1.9)*na*uNoise*(.65+.35*vn3(vec3(id*.22,uT*3.)));
 float v=max(aOn,bOn)*(.90+.10*n); float L=max(v,ns*.78);
 float R=S*max(k,.004)*mix(.105,.44,L); float m=smoothstep(R+.8,R-.8,d);
 vec3 hot=mix(hx(0xF7F0DF),hx(0xFF4B2B),uHeat), dim=mix(hx(0x17324A),hx(0x3A1418),uHeat); vec3 st=mix(hx(0x6D93A0),hx(0xB0453A),uHeat);
 vec3 col=mix(dim,mix(st,hot,step(ns*.78,v+.001)),smoothstep(.03,.35,L)); float fadeE=smoothstep(1.02,.35,length((p-vec2(540.,960.))/vec2(760.,1180.)));
 vec3 bg=ramp(.42*fadeE+.05*g,hx(0x03040B),mix(hx(0x081426),hx(0x19070C),uHeat),mix(hx(0x0F2A40),hx(0x3A0E12),uHeat));
 // soft bloom behind lit letters
 vec2 bc=q-vec2(540.,1216.); float hb=exp(-pow(bc.x/430.,2.)-pow(bc.y/170.,2.))*uShowB; vec2 ac=q-vec2(540.,928.); float ha=exp(-pow(ac.x/470.,2.)-pow(ac.y/170.,2.))*uShowA*(1.-sat(uDis));
 float gl=(hb+ha)*(.24+.22*uPulse)*k; vec3 cc=mix(bg*uBgA,mix(hx(0x7FB8C4),hx(0xFF3A20),uHeat),gl*(.75+.25*g));
 float keep=mix(L>.08?1.:.75*fadeE,L>.08?1.:0.,smoothstep(0.,.25,uCol)); cc=mix(cc,col,m*keep);
 float al=max(uBgA,max(m*keep,gl)); o=vec4(cc,al)*uA; if(uBgA>=1.)o.a=uA;
}`;

// ---------------------------------------------------------------- the ship (launch, journey, arrival, wreck)
export const SHIP = COMMON + SHIP_FN + `
uniform vec2 uPos; uniform float uSc,uRo,uRoll,uDmg,uRimI,uSpotI,uSpotR,uAmbI; uniform vec3 uL,uSh,uMi,uHi,uRimC; uniform vec2 uSpot; uniform sampler2D uName; out vec4 o;
void main(){
 vec2 P0=P(); vec2 p=rot(uRo)*(P0-uPos)/uSc; float px=1.2/uSc; float g=grain();
 if(abs(p.x)>.62||abs(p.y)>1.1){o=vec4(0);return;}
 float A=0.; vec3 col=vec3(0); vec3 n=vec3(0,0,1); vec3 alb=vec3(0); float cavity=0.; float edge=0.;
 float jag=(vn3(vec3(p*9.,3.))-.5)*.16+(vn3(vec3(p*27.,8.))-.5)*.06; float cut=uDmg>0.?smoothstep(px,-px,p.y-(.80+.30*p.x+jag)):1.;
 // side fins (behind the hull)
 for(int s=0;s<2;s++){ float sg=s==0?1.:-1.; float cr=cos(uRoll+(s==0?0.:0.)); vec2 q=vec2(p.x*sg/max(.35,abs(cr)),p.y); if(uDmg>0.&&s==1) continue;
  float d=max(max(q.y-(.86+.22*q.x),(.30+1.05*(q.x-.16))-q.y),max(q.x-.54,.10-q.x)); if(uDmg>0.) d=max(d,q.x-.44-jag);
  float a=smoothstep(px,-px,d); if(a>0.){A=max(A,a);n=normalize(vec3(sg*.55,-.12,.75));alb=mix(alb,hx(0xD93A24),a);} }
 float r=prof(p.y); float dr=clamp((max(prof(p.y+.01),0.)-max(prof(p.y-.01),0.))/.02,-2.5,2.5); if(p.y<-.97) dr=2.5*step(p.y,-.97); if(p.y>.95) dr=0.;
 if(r>0.){ float d=(abs(p.x)-r)/sqrt(1.+dr*dr); float a=smoothstep(px,-px,d);
  if(a>0.){ float nx=clamp(p.x/r,-1.,1.); float nz=sqrt(max(0.,1.-nx*nx)); vec3 hn=normalize(vec3(nx,-clamp(dr,-2.,2.),nz)); float u=asin(nx)+uRoll; float y=p.y;
   vec3 h=hx(0xF1E8D8); float nose=smoothstep(px,-px,y+.60); h=mix(h,hx(0xD93A24),nose); h=mix(h,hx(0xD93A24),smoothstep(px,-px,abs(y-.505)-.022)); h=mix(h,hx(0x2A3140),smoothstep(-px,px,y-.80));
   float lw=max(px*.9,.0022); float ln=max(smoothstep(lw+px,lw,abs(y+.60)),max(smoothstep(lw+px,lw,abs(y+.285)),smoothstep(lw+px,lw,abs(y-.455)))); ln=max(ln,smoothstep(lw+px,lw,abs(fract(u/1.5708)-.5)*1.5708*r)*step(-.6,y)*step(y,.8)); h*=1.-.42*ln;
   float riv=smoothstep(.007,.004,length(vec2((fract(u*9.)-.5)/9.*.26,abs(y+.285)-.014)))+smoothstep(.007,.004,length(vec2((fract(u*9.)-.5)/9.*.26,abs(y-.455)-.014))); h*=1.-.30*sat(riv)*step(120.,uSc);
   // porthole
   float uu=mod(u+PI,2.*PI)-PI; vec2 pq=vec2(uu*.26,y+.44); float pr=length(pq); h=mix(h,hx(0x8C97A0),smoothstep(px,-px,pr-.080)); float gls=smoothstep(px,-px,pr-.060); h=mix(h,uDmg>0.?hx(0x04060A):mix(hx(0x2F8FA3),hx(0xBFF5EE),smoothstep(.05,-.05,pq.x+pq.y)),gls);
   // HOPE, stacked down the hull
   vec2 tq=vec2(uu*.26/.20+.5,(y+.255)/.68); if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){float tx=texture(uName,tq).r; if(uDmg>0.) tx*=smoothstep(.25,.40,vn3(vec3(p*34.,2.))+.10); h=mix(h,hx(0x16233C),tx);}
   if(uDmg>0.){ float sc=fbm3(vec3(p*5.,4.)); h*=mix(1.,.38,smoothstep(.50,.72,sc)*.9); float scr=smoothstep(.93,.98,vn3(vec3(p.x*8.+p.y*60.,p.y*4.-p.x*30.,1.))); h=mix(h,h*.45,scr*.6);
     float hole=smoothstep(.0,.03,fbm3(vec3(p*vec2(7.,5.),11.))*.9-.42-.55*length((p-vec2(.13,.62))*vec2(1.6,1.1))); float hw=smoothstep(.0,.03,fbm3(vec3(p*vec2(7.,5.),11.))*.9-.39-.55*length((p-vec2(.13,.62))*vec2(1.6,1.1))); h=mix(h,hx(0x4A2A1C),hw); cavity=hole*a; }
   n=mix(n,hn,a); alb=mix(alb,h,a); A=max(A,a); edge=pow(1.-nz,2.4)*a; } }
 // centre fin, edge-on
 float cd=max(abs(p.x-sin(uRoll)*.2)-.016,max(.52-p.y,p.y-1.0)); float ca=smoothstep(px,-px,cd)*(uDmg>0.?0.:1.); if(ca>0.){alb=mix(alb,hx(0xB02A1A),ca);n=normalize(vec3(.4,0.,.9));A=max(A,ca);}
 A*=cut; if(A<=0.){o=vec4(0);return;}
 vec2 nr=n.xy*rot(uRo); vec3 N=vec3(nr,n.z); // back to screen space
 float df=dot(N,normalize(uL)); float v=.5+.52*df+.12*g; vec3 lit=alb*ramp(v,uSh,uMi,uHi)*uAmbI;
 vec2 rd=normalize(uL.xy+1e-4); float rm=edge*sat(dot(normalize(N.xy+1e-4),rd)); lit+=uRimC*rm*uRimI;
 float ds=length((P0-uSpot)/uSpotR); float sp=smoothstep(1.,.55,ds+.05*g)*uSpotI; vec3 sl=normalize(vec3((uSpot-P0)/uSpotR*.6+vec2(-.25,-.3),1.)); float sdif=sat(dot(N,sl)); lit+=alb*mix(hx(0xFFF3D8),vec3(1.),.3)*sp*(.18+.95*pow(sdif,1.3))*(1.+.12*g);
 lit=mix(lit,vec3(.012,.012,.02)+hx(0x5A2A18)*.25*sp*smoothstep(.45,.6,fract(p.y*14.)),cavity);
 o=vec4(lit,1.)*A;
}`;

export const FLAME = COMMON + `
uniform vec2 uPos; uniform float uSc,uLen,uA; out vec4 o;
void main(){ vec2 p=(P()-uPos)/uSc; float g=grain(); float y=(p.y-.92)/uLen; if(y<-.05||y>1.25||abs(p.x)>.7){o=vec4(0);return;}
 float n=fbm3(vec3(p.x*7.,p.y*3.2-uT*13.,uT*2.)); float w=mix(.13,.24,sat(y*2.))*(1.-.75*y*y)*(.80+.45*n); float r=abs(p.x)/max(w,.001);
 float b=smoothstep(1.05,.2,r)*smoothstep(1.15,.35,y+.35*(n-.5))*smoothstep(-.05,.0,y); vec3 c=ramp(b*1.1+.12*g,hx(0xFF3A14),hx(0xFF9A2E),hx(0xFFF3CF)); float core=smoothstep(.55,.0,r)*smoothstep(.75,.0,y); c=mix(c,vec3(1.,.98,.92),core);
 float halo=exp(-length(vec2(p.x*1.4,(p.y-1.1)*.8))*3.6)*.42*smoothstep(.7,.25,abs(p.x))*smoothstep(-.05,.12,y)*smoothstep(1.25,.7,y); float a=sat(b*1.3); o=vec4(c*a+hx(0xFF7A2A)*halo*(1.-a),a)*uA; }`;

// ---------------------------------------------------------------- launch and climb: dawn sky -> smoke -> clouds -> space
export const SKY = COMMON + `
uniform float uAlt,uSmoke,uSpace,uVoid; uniform vec2 uPad; out vec4 o;
void main(){ vec2 p=P(); float g=grain(); float wy=p.y-uAlt; // world: ground line at 1640
 float h=sat((1700.-wy)/7200.); vec3 c=mix(hx(0xFFC27A),hx(0xF2703E),smoothstep(0.,.13,h+.02*g)); c=mix(c,hx(0xB23A4C),smoothstep(.10,.30,h+.02*g)); c=mix(c,hx(0x3A2358),smoothstep(.26,.52,h+.02*g)); c=mix(c,hx(0x0A0F2A),smoothstep(.48,.80,h+.02*g)); c=mix(c,hx(0x04050F),smoothstep(.78,1.,h));
 float sf=smoothstep(.45,.9,h); vec3 sp=ramp(.30+.35*(fbm3(vec3((p+vec2(0.,-uAlt*.05))/460.,3.))-.5)+.05*g,hx(0x03040C),hx(0x0A1230),hx(0x1B2A5A)); sp=mix(sp,hx(0x020308),uVoid); c=mix(c,sp,uSpace);
 float fa=max(sf,uSpace)*(1.-.72*uVoid); c+=(stars(p-vec2(0.,uAlt*.06),38.,.35,.9)+stars(p-vec2(300.,uAlt*.10),71.,.45,1.1)+stars(p-vec2(120.,uAlt*.17),140.,.5,1.3))*fa;
 vec2 su=p-vec2(800.,1330.+uAlt*.35); float sd=length(su); c=mix(c,hx(0xFFF0C0),smoothstep(122.,119.,sd)*(1.-sf)); c+=hx(0xFFB45A)*exp(-max(sd-120.,0.)/190.)*.45*(1.-sf);
 // cloud decks streaming past
 for(int i=0;i<3;i++){ float fi=float(i); float cy=-900.-fi*1500.; float yy=wy-cy; if(abs(yy)>620.) continue; float n=fbm3(vec3(p.x/250.+fi*9.,yy/170.,fi*3.+uT*.1)); float a=smoothstep(.50,.66,n+.06*g)*smoothstep(600.,120.,abs(yy)); float v=.62-.5*(fbm3(vec3(p.x/250.+fi*9.,(yy+46.)/170.,fi*3.+uT*.1))-n)*4.*-1.+.1*g; vec3 cc=ramp(v,mix(hx(0xA8405A),hx(0x4A3070),fi*.5),mix(hx(0xFF9A6A),hx(0xA060A0),fi*.5),mix(hx(0xFFE3B8),hx(0xF0B8D0),fi*.5)); c=mix(c,cc,a*.88*(1.-uSpace)); }
 // ground + tower
 float gy=1640.; float ga=smoothstep(-1.,1.,wy-gy-8.*vn3(vec3(p.x/70.,1.,1.))); c=mix(c,ramp(.4-.6*sat((wy-gy)/300.)+.1*g,hx(0x1A0A1C),hx(0x4A1A2C),hx(0x9A3A34)),ga);
 vec2 t=vec2(p.x-uPad.x-210.,wy); float tw=max(abs(t.x)-44.,max(780.-t.y,t.y-gy)); float lat=min(min(abs(abs(t.x)-40.),abs(fract((t.y+t.x)/84.)-.5)*60.),min(abs(fract((t.y-t.x)/84.)-.5)*60.,abs(fract(t.y/84.)-.5)*84.)); c=mix(c,hx(0x240C20),smoothstep(1.,-1.,tw)*smoothstep(5.,3.,lat)*.95);
 // exhaust smoke
 if(uSmoke>0.){ vec2 q=vec2(p.x-uPad.x,wy-gy); float sp_=mix(90.,1100.,uSmoke); float b=0.,sh=0.; for(int i=0;i<13;i++){ float fi=float(i); float s=i==0?0.:(mod(fi,2.)*2.-1.); float dx=s*sp_*(.10+.90*fract(fi*.618)); float gr=.35+.65*sat(uSmoke*2.2-fract(fi*.37)); float rr=(90.+150.*fract(fi*.414))*gr*(1.+uSmoke*.5); vec2 e=q-vec2(dx,30.-rr*.55-60.*uSmoke*fract(fi*.77)); float n=fbm3(vec3(e/85.+fi*4.,uT*.7+fi)); float dd=length(e)/rr+(n-.5)*.75; float a=smoothstep(1.,.86,dd); if(a>0.){ float v=.52+.44*dot(e/rr,normalize(vec2(.55,-.75)))+.35*(n-.5)+.11*g; b=max(b,a); sh=mix(sh,v,a);} }
  float glow=exp(-length(q*vec2(1.,1.4)-vec2(0.,-40.))/230.)*(1.-uSmoke*.6); c=mix(c,mix(ramp(sh,hx(0x6A2440),hx(0xF08A5A),hx(0xFFE9C8)),hx(0xFFD070),sat(glow)),b); }
 o=vec4(c,1.);
}`;

export const PLANET = COMMON + `
uniform vec2 uPos; uniform float uR,uKind,uSpin,uA; uniform vec3 uC0,uC1,uC2; out vec4 o;
void main(){ vec2 q=(P()-uPos)/uR; float g=grain(); float r=length(q); float px=1.3/uR; vec4 c=vec4(0);
 vec2 rq=rot(-.38)*q; float rr=length(vec2(rq.x,rq.y/.26)); float ring=uKind>2.5&&uKind<3.5?smoothstep(1.32,1.36,rr)*smoothstep(2.25,2.2,rr)*(.55+.45*sin(rr*46.))*(1.-.8*smoothstep(.03,.0,abs(rr-1.86)-.03)):0.;
 if(r>2.4){o=vec4(0);return;}
 vec3 rc=ramp(.55+.3*sin(rr*23.)+.12*g,uC0,uC1,uC2)*1.05; float back=ring*step(rq.y,0.); c=mix(c,vec4(rc,1.),back*.9);
 if(r<1.+px*2.){ float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(q,z); vec2 b=rot(-.38)*q; vec3 m=vec3(b,z); float lo=atan(m.x,m.z)+uSpin; vec3 s=vec3(sin(lo)*sqrt(max(0.,1.-m.y*m.y)),m.y,cos(lo)*sqrt(max(0.,1.-m.y*m.y))); float t;
  if(uKind<.5){ float k=0.; for(int i=0;i<3;i++){float f=3.+float(i)*4.; vec3 cc=s*f; vec3 id=floor(cc); vec3 fr=fract(cc)-.5; float h=h3(id); float dd=length(fr)/(.15+.28*h); k+=(smoothstep(1.,.85,dd)*-.22+smoothstep(.12,.0,abs(dd-1.))*.14)*step(.45,h);} t=.55+k+.5*(fbm3(s*2.4)-.5);} // cratered
  else if(uKind<1.5) t=.5+1.0*(fbm3(s*2.8+3.)-.5)+.35*(fbm3(s*9.)-.5)+smoothstep(.86,.95,abs(s.y))*.8; // rusty
  else { float w=fbm3(vec3(s.x*2.2,s.y*7.,s.z*2.2)); float bn=s.y*(uKind<2.5?15.:9.)+w*(uKind<2.5?2.6:1.1); t=.5+.36*sin(bn)+.22*sin(bn*2.7+1.); if(uKind<2.5){vec2 sp=vec2(mod(lo-1.2+PI,2.*PI)-PI,(s.y-.32)*2.1); t=mix(t,.02,smoothstep(.36,.24,length(sp))*.9);} } // banded
  float df=dot(n,normalize(vec3(.62,-.30,.42))); float v=smoothstep(-.18,.95,df+.13*g); vec3 alb=ramp(t+.05*g,uC0,uC1,uC2); vec3 col=alb*mix(vec3(.045,.05,.10),vec3(1.10,1.02,.94),v); col+=uC2*pow(1.-z,3.)*.35*sat(df+.3); if(uKind>2.5) col+=alb*vec3(.10,.12,.17)*(1.-v)+uC1*pow(1.-z,2.2)*.42*(1.-v); // ringed worlds get light bounced off the rings, so the night side stays readable
  float a=smoothstep(1.+px,1.-px,r); c=mix(c,vec4(col,1.),a); }
 c=mix(c,vec4(rc*mix(1.,.35,step(r,1.)*0.),1.),ring*step(0.,rq.y)*.95); o=c*uA; }`;

// ---------------------------------------------------------------- astronaut: turning helmet, and what is inside it
export const SUIT = COMMON + SHIP_FN + `
uniform vec2 uC; uniform float uR,uYaw,uPitch,uSkull,uGold,uSpotI,uAmb,uGlare,uBg,uKeyI; uniform vec2 uSpot; uniform vec3 uKey,uSh,uMi,uHi,uRimC; uniform sampler2D uTag; out vec4 o;
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap3(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
vec3 rt(vec3 p,float a){p.xz=rot(a)*p.xz;return p;}
float skull(vec3 p){ // y up, z toward the face
 vec3 s=vec3(abs(p.x),p.yz);
 float d=ell(s-vec3(0.,.17,-.06),vec3(.455,.42,.52));
 d=smax(d,-ell(s-vec3(.62,.02,.20),vec3(.21,.24,.30)),.10);             // temples
 d=smin(d,ell(s-vec3(0.,-.12,.20),vec3(.27,.25,.24)),.12);              // face mass
 d=smin(d,ell(s-vec3(.268,-.125,.20),vec3(.098,.060,.27)),.09);         // cheekbones
 d=smin(d,ell(s-vec3(.165,.135,.355),vec3(.185,.05,.085)),.13);         // brow
 d=smin(d,rbox(s-vec3(0.,-.335,.245),vec3(.155,.085,.145),.07),.07);    // upper jaw
 d=smax(d,-ell(s-vec3(.168,.005,.46),vec3(.130,.118,.34)),.03);          // sockets
 d=smax(d,-ell(s-vec3(.032,-.175,.47),vec3(.050,.092,.16)),.02);        // nose
 d=smax(d,-ell(s-vec3(.27,-.31,.33),vec3(.09,.11,.12)),.06);            // hollow cheeks
 float a=atan(s.x,s.z-.10); float ta=(floor(a/.17)+.5)*.17; float R=.285; vec3 tc=vec3(sin(ta)*R,0.,.10+cos(ta)*R*1.02);
 if(a<1.15){ d=smin(d,rbox(rt(s-tc-vec3(0.,-.435,0.),ta),vec3(.0215,.056,.026),.015),.006); }
 // jaw: one bone swept round a U, slightly open
 float jw=cap3(s,vec3(0.,-.635,.355),vec3(.10,-.63,.325),.058); jw=smin(jw,cap3(s,vec3(.10,-.63,.325),vec3(.205,-.585,.12),.052),.05); jw=smin(jw,cap3(s,vec3(.205,-.585,.12),vec3(.238,-.50,.0),.046),.05); jw=smin(jw,cap3(s,vec3(.238,-.50,.0),vec3(.252,-.17,-.03),.040),.06); jw=smin(jw,ell(s-vec3(0.,-.665,.375),vec3(.085,.045,.05)),.06);
 if(a<1.05) jw=smin(jw,rbox(rt(s-tc*vec3(.95,1.,.97)-vec3(0.,-.565,0.),ta),vec3(.0205,.050,.024),.014),.006);
 return min(d,jw);
}
vec3 env(vec3 r,float g){ // what the gold visor sees before launch: sunrise, pad, rocket
 float el=asin(clamp(-r.y,-1.,1.)),az=atan(r.x,r.z); vec3 c=mix(hx(0xFFD890),hx(0xF0703A),smoothstep(-.05,.45,el)); c=mix(c,hx(0x6A2A5A),smoothstep(.35,1.0,el)); c=mix(c,hx(0x2A0F22),smoothstep(-.02,-.06,el+.02*sin(az*9.))); c=mix(c,hx(0x5A2028),smoothstep(-.35,-1.2,el));
 c=mix(c,hx(0xFFF6DC),smoothstep(.13,.115,length(vec2(az+.62,el-.16)))); vec2 q=vec2(az-.10,-(el-.40))/.46; float pr=prof(q.y); float sh=pr>0.?smoothstep(.015,-.015,abs(q.x)-pr):0.; float fn=smoothstep(.02,-.02,max(max(q.y-(.86+.22*abs(q.x)),(.30+1.05*(abs(q.x)-.16))-q.y),abs(q.x)-.54)); c=mix(c,mix(hx(0x3A1830),hx(0xFFE9CC),smoothstep(.05,-.2,q.x)*.85),max(sh,fn)); return c; }
void main(){
 vec2 P0=P(); vec2 p=(P0-uC)/uR; float px=1.3/uR; float g=grain(); vec4 c=vec4(0);
 float ds=length((P0-uSpot)/vec2(620.,680.)); float spot=smoothstep(1.,.25,ds+.04*g)*uSpotI;
 // ---- torso
 vec2 b=p-vec2(0.,2.25); vec2 bh=vec2(1.42,1.12); vec2 bq=abs(b)-bh+.62; float bd=length(max(bq,0.))+min(max(bq.x,bq.y),0.)-.62;
 if(bd<.05){ float dep=sat(-bd/.62); vec2 gd=normalize(vec2(b.x*.55,min(b.y+.35,0.)*1.2)+1e-4); vec3 n=normalize(vec3(gd*pow(1.-dep,1.4),.35+dep)); float fold=fbm3(vec3(p.x*2.1+sin(p.y*3.)*.4,p.y*3.4,2.)); n=normalize(n+vec3((fold-.5)*.7,(vn3(vec3(p*vec2(3.,7.),5.))-.5)*.4,0.));
  float v=.42+.55*dot(n,normalize(uKey))+.12*g; vec3 alb=hx(0xE9E0D0); alb=mix(alb,hx(0xD93A24),smoothstep(px*2.,-px*2.,abs(abs(p.x)-1.12)-.055)); alb*=1.-.35*smoothstep(.012,.0,abs(abs(p.x)-.62)); vec3 col=alb*ramp(v,uSh,uMi,uHi)*uAmb+alb*hx(0xFFF1D6)*spot*(.10+.8*sat(dot(n,normalize(vec3(.15,.2,1.)))));
  float fr=smoothstep(-.1,.35,cos(uYaw)); vec2 cb=vec2(p.x-sin(uYaw)*.9,p.y-1.86); float bx=max(abs(cb.x)-.40,abs(cb.y)-.24); float ba=smoothstep(px,-px,bx)*fr; vec3 bc=ramp(.55-.8*cb.y+.1*g,hx(0x2A3140),hx(0x5A6470),hx(0x9AA4A8))*(uAmb*.55+spot*.7); vec2 lc=vec2(fract(cb.x*5.+.5)-.5,(cb.y+.08)*5.); bc=mix(bc,mix(hx(0x4A1010),hx(0xFF5030),step(.5,uGold)),smoothstep(.17,.13,length(lc))*step(abs(cb.x),.3)); bc=mix(bc,hx(0x10141C),smoothstep(px,-px,max(abs(cb.x)-.30,abs(cb.y-.10)-.05))); col=mix(col,bc,ba);
  c=vec4(col,1.)*smoothstep(px,-px,bd); }
 // ---- neck ring
 vec2 nq=(p-vec2(0.,.99))/vec2(.80,.25); float nr=length(nq); if(nr<1.1){ float a=smoothstep(1.+px*3.,1.-px*3.,nr); float v=.45-.55*nq.x*sign(uKey.x)*-1.+.45*(-nq.y)*.3+.10*g; vec3 rc=ramp(v,hx(0x2A2E3A),hx(0x8A929A),hx(0xF3E9D6)); rc=mix(rc,hx(0xD93A24),smoothstep(.08,.05,abs(nr-.78))); c=mix(c,vec4(rc*(uAmb*.8+spot*.9),1.),a);}
 // ---- helmet
 float r=length(p); if(r<1.+px*2.){ float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(p,z); float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);
  vec3 a1=vec3(n.x,n.y*cp-n.z*sp,n.y*sp+n.z*cp); vec3 ob=vec3(a1.x*cy-a1.z*sy,a1.y,a1.x*sy+a1.z*cy); // object space
  float az=atan(ob.x,ob.z),el=asin(clamp(-ob.y,-1.,1.)); float vf=pow(abs(az)/1.06,2.7)+pow(abs(el+.03)/.66,2.7); float vpx=px*3.2; float vis=smoothstep(1.+vpx,1.-vpx,vf)*step(-.2,ob.z);
  float df=dot(n,normalize(uKey)); float v=.44+.56*df+.12*g; vec3 alb=hx(0xF1E8D8); alb=mix(alb,hx(0xD93A24),smoothstep(px*2.,-px*2.,abs(ob.x)-.135)*step(.0,el+step(ob.z,0.)*.55)); float gk=smoothstep(1.52,1.44,vf)*step(-.3,ob.z); alb=mix(alb,hx(0x2A2E3A),gk); alb*=1.-.4*smoothstep(.10,.0,abs(vf-1.62))*step(-.3,ob.z);
  float ea=acos(clamp(abs(ob.x),0.,1.)); alb=mix(alb,hx(0xB9BDB8),smoothstep(.34,.33,ea)); alb*=1.-.45*smoothstep(.025,.0,abs(ea-.34)); alb=mix(alb,hx(0x3A4250),smoothstep(.16,.15,ea));
  float ab=atan(-ob.x,-ob.z); vec2 tg=vec2(ab/.95+.5,(-el+.08)/.36+.5); if(ob.z<0.&&tg.x>0.&&tg.x<1.&&tg.y>0.&&tg.y<1.) alb=mix(alb,hx(0x16233C),texture(uTag,tg).r);
  vec3 col=alb*ramp(v,uSh,uMi,uHi)*uAmb+alb*hx(0xFFF1D6)*spot*(.08+.80*pow(sat(dot(n,normalize(vec3((uSpot-P0)/900.,1.)))),1.5)); float fz=pow(1.-z,2.5); col+=uRimC*fz*sat(dot(normalize(p+1e-4),normalize(uKey.xy))*1.2+.1)*uKeyI;
  if(vis>0.){ vec3 rf=vec3(2.*n.z*n.x,2.*n.z*n.y,2.*n.z*n.z-1.); vec3 vc;
   vec3 gold=env(vec3(rf.x*cy-rf.z*sy*0.,rf.y,max(rf.z,-.9)),g)*mix(hx(0xE8A24A),vec3(1.),.62); gold=mix(gold,gold*.35,fz*.8);
   vec3 dark=ramp(.22+.25*df+.08*g,hx(0x02030A),hx(0x070C18),hx(0x14202E));
   if(uSkull>0.&&uGold<1.){ vec3 ro=vec3(p,1.6),rd=vec3(0,0,-1); // orthographic rays, y down
     float t=.55,hit=0.; vec3 q; for(int i=0;i<44;i++){ q=ro+rd*t; vec3 m1=vec3(q.x,q.y*cp-q.z*sp,q.y*sp+q.z*cp); vec3 m=vec3(m1.x*cy-m1.z*sy,-m1.y,m1.x*sy+m1.z*cy); vec3 s=(m-vec3(0.,.052,-.05))/.95; float d=skull(s)*.95; if(d<.002){hit=1.;break;} t+=d*.85; if(t>2.6)break; }
     if(hit>0.){ vec3 e=vec3(.004,0.,0.); vec3 m1=vec3(q.x,q.y*cp-q.z*sp,q.y*sp+q.z*cp); vec3 m=vec3(m1.x*cy-m1.z*sy,-m1.y,m1.x*sy+m1.z*cy); vec3 s=(m-vec3(0.,.052,-.05))/.95; float d0=skull(s);
      vec3 nn=normalize(vec3(skull(s+e.xyy)-d0,skull(s+e.yxy)-d0,skull(s+e.yyx)-d0)); vec3 L=normalize(vec3((uSpot.x-uC.x)/uR*.55,-(uSpot.y-uC.y)/uR*.55,1.05)); float dl=sat(dot(nn,L)); float sh=1.; float tt=.03; for(int i=0;i<9;i++){float dd=skull(s+L*tt); sh=min(sh,sat(9.*dd/tt+.12)); tt+=clamp(dd,.02,.09);} float ao=sat(.35+skull(s+nn*.07)/.07*.65)*sat(.4+skull(s+nn*.16)/.16*.6);
      float bn=fbm3(s*7.); vec3 bone=ramp(.42+.55*(bn-.5)+.10*g,hx(0x8A6A48),hx(0xD9C49A),hx(0xF7ECCB)); float cr=smoothstep(.016,.0,abs(vn3(s*vec3(5.,4.,5.)+2.)-.5))*smoothstep(.1,.3,s.y); bone*=1.-.45*cr; vec3 aa=vec3(abs(s.x),s.yz); float pit=smoothstep(.40,.27,aa.z)*smoothstep(1.15,.80,length((aa.xy-vec2(.168,.005))/vec2(.130,.118))); pit=max(pit,smoothstep(.40,.30,aa.z)*smoothstep(1.3,.8,length((aa.xy-vec2(.032,-.175))/vec2(.055,.095)))); vec3 lit=bone*(dl*sh*1.25+.035)*ao*(1.-.975*pit)*vec3(1.,.95,.86); lit+=hx(0x2A5A78)*pow(1.-sat(dot(nn,vec3(0.,0.,1.))),3.)*.35*ao; dark=mix(dark,lit*uSkull,1.); }
     else dark=mix(dark,hx(0x05070E),.6); }
   vc=mix(dark,gold,uGold);
   // cracks in the glass, and the torch sliding across it
   if(uGold<.5){ vec2 k=vec2(az,el)-vec2(.52,.33); float ka=atan(k.y,k.x),kr=length(k); float cr=0.; for(int i=0;i<6;i++){ float fi=float(i); float an=fi*1.047+.5*h1(fi+4.)+.22*(vn3(vec3(kr*7.,fi,1.))-.5); float da=abs(mod(ka-an+PI,2.*PI)-PI)*kr; cr=max(cr,smoothstep(.0085,.002,da)*smoothstep(.75*h1(fi+9.)+.18,.0,kr)); } cr=max(cr,smoothstep(.007,.002,abs(kr-.12-.03*vn3(vec3(ka*3.,1.,2.))))*step(.45,vn3(vec3(ka*2.,4.,1.)))); vc+=vec3(.75,.85,.9)*cr*(.10+.65*uSpotI);
     vec2 gq=vec2(az-uGlare,el-.18)*rot(.5); float gs=exp(-pow(gq.x/.13,2.))*smoothstep(.72,.3,abs(gq.y)); vc=mix(vc,hx(0xF3F6F2),sat(gs*.95)*uSpotI*smoothstep(1.4,.5,abs(uGlare))); vc+=hx(0x9FC4CC)*fz*.35*(uSpotI+.15); }
   else { float gs=exp(-pow((az*.8+el*.5-uGlare)/.07,2.)); vc+=vec3(1.,.93,.8)*gs*.55; vc+=vec3(1.,.9,.7)*smoothstep(.16,.02,length(vec2(az+.52,el-.36)*vec2(1.,2.1)))*.55; }
   col=mix(col,vc,vis); }
  float a=smoothstep(1.+px,1.-px,r); c=mix(c,vec4(col,1.),a); }
 o=c;
}`;

// ---------------------------------------------------------------- black hole: light paths are traced once, then shaded every frame
export const LENS = `#version 300 es
precision highp float; layout(location=0) out vec4 a; layout(location=1) out vec4 b; uniform vec2 uRes; uniform float uInc;
void main(){ vec2 s=(gl_FragCoord.xy/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)*13.5; float ci=cos(uInc),si=sin(uInc); // y up
 vec3 F=-vec3(0.,si,ci),Rr=vec3(1.,0.,0.),U=vec3(0.,ci,-si); vec3 p=-F*32.+Rr*s.x+U*s.y,v=F; vec3 h=cross(p,v); float h2=dot(h,h); vec4 A=vec4(1e3); int k=0; bool cap=false;
 for(int i=0;i<620;i++){ float r2=dot(p,p),r=sqrt(r2); if(r<1.01){cap=true;break;} if(r>40.&&dot(p,v)>0.)break; float dt=clamp(.055*r,.02,.6); vec3 ac=-1.5*h2*p/(r2*r2*r); vec3 v2=v+ac*dt*.5; vec3 q=p+v2*dt; float rq=length(q); vec3 aq=-1.5*h2*q/(pow(rq,5.)); v=v2+aq*dt*.5;
  if(p.y*q.y<0.&&k<2){ float f=p.y/(p.y-q.y); vec3 c=mix(p,q,f); float rc=length(c.xz); if(rc>2.4&&rc<11.5){ if(k==0)A.xy=c.xz; else A.zw=c.xz; k++; } } p=q; }
 a=A; b=vec4(normalize(v),cap?0.:1.); }`;
export const HOLE = COMMON + `
uniform sampler2D uLA,uLB; uniform vec2 uC; uniform float uSc,uA,uDim,uRo,uExp; out vec4 o;
vec4 disk(vec2 x,float g){ float r=length(x); if(r>100.)return vec4(0); float ph=atan(x.y,x.x); float w=4.6*pow(r,-1.5); float a=ph-w*uT*1.15; float n=vn3(vec3(cos(a)*r*.55,sin(a)*r*.55,r*2.6))*.55+vn3(vec3(cos(a)*r*1.4+9.,sin(a)*r*1.4,r*6.5))*.30+vn3(vec3(cos(a)*r*3.+2.,sin(a)*r*3.,r*13.))*.15;
 float e=smoothstep(2.45,3.1,r)*smoothstep(11.2,6.,r); float dens=e*smoothstep(.26,.70,n+.05*g+.12*(1.-r/11.)); float dop=1.+.62*(-x.y*0.+(-sin(ph))*0.+cos(ph))*pow(3./max(r,3.),.5); // approaching side is brighter
 float I=dens*pow(3./r,1.35)*pow(dop,2.6)*1.9; return vec4(ramp(I*.78,hx(0x8A1C08),hx(0xFF7A1E),hx(0xFFEBC0))*min(I*1.5+.12,1.6)*dens,sat(dens*1.25)); }
void main(){ vec2 p=rot(uRo)*(P()-uC)/uSc; float g=grain(); vec2 uv=vec2(p.x,-p.y)*.5+.5; vec3 c=vec3(0); float inb=step(0.,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.);
 vec4 A=vec4(1e3); vec4 B=vec4(0,0,-1,1); if(inb>0.){ ivec2 s=textureSize(uLA,0); ivec2 t=ivec2(uv*vec2(s)); A=texelFetch(uLA,t,0); B=texelFetch(uLB,t,0);} 
 vec2 sd=B.w>0.&&inb>0.?B.xy/max(abs(B.z),.25)*1500.:vec2(p.x,-p.y)*0.; vec2 sp=(P()-uC)+(inb>0.?vec2(sd.x,-sd.y)*.35:vec2(0)); vec3 st=(stars(sp,36.,.32,.85)+stars(sp+400.,69.,.45,1.1))*B.w*step(1.18,length(p)*0.+1.19); c=ramp(.26*exp(-length(p)*.9)+.03*g,hx(0x020309),hx(0x0C0A1C),hx(0x2A1420))+st;  c*=mix(1.,B.w,inb);
 vec4 d2=disk(A.zw,g); c=mix(c,d2.rgb,d2.a); vec4 d1=disk(A.xy,g); c=mix(c,d1.rgb,d1.a);
 float r=length(p*vec2(1.,1.7)); c+=hx(0xFF6A1E)*exp(-max(r-.05,0.)*3.3)*.20*(1.+.35*g)*B.w; c=c*uExp; o=vec4(c*uDim,1.)*uA; }`;

// ---------------------------------------------------------------- utility
export const SPR_VS = COMMON.replace(/^vec2 P\(\).*$/m, '').replace(/^float grain\(\).*$/m, '') + `
in vec2 aQ; in vec4 iA; in vec4 iB; in vec4 iCol; out vec2 vQ; out vec4 vCol; flat out float vK; out float vR;
void main(){vec2 s=iA.xy-uJit+iA.zw*aQ.x+iB.xy*aQ.y;vQ=aQ;vCol=iCol;vK=iB.z;vR=min(length(iA.zw),length(iB.xy));gl_Position=vec4(s.x/540.-1.,1.-s.y/960.,0.,1.);}`;
export const SPR_FS = COMMON + `
in vec2 vQ;in vec4 vCol;flat in float vK;in float vR;out vec4 o;
void main(){float r=length(vQ);float a;float ad=0.;float e=1.5/max(vR,1.); if(vK<.5)a=max(exp(-r*r*5.)-.0067,0.); else if(vK<1.5){a=smoothstep(1.,1.-e,r)*smoothstep(1.-e*3.,1.-e*2.,r);} else {a=smoothstep(1.,1.-e,r);ad=1.;} a*=vCol.a;o=vec4(vCol.rgb*a,a*ad);}`;
// halftone wipe: scene B arrives through a grid of growing dots that spreads from a point
export const WIPE = COMMON + `
uniform sampler2D uTx;uniform vec2 uFrom;uniform float uProg,uCell;out vec4 o;
void main(){vec2 p=P();vec2 id=floor(p/uCell)+.5;float d=length(id*uCell-uFrom)/2100.;float k=sat((uProg*1.75-d)/.75);k=k*k*(3.-2.*k);float r=length(p-id*uCell);float R=k*uCell*.76;float m=smoothstep(R+1.,R-1.,r)*step(.001,k);o=texelFetch(uTx,ivec2(gl_FragCoord.xy),0);o=vec4(o.rgb,1.)*m;}`;
export const FILL = `#version 300 es
precision highp float;uniform vec4 uCol;out vec4 o;void main(){o=vec4(uCol.rgb*uCol.a,uCol.a);}`;
export const COPY = `#version 300 es
precision highp float;uniform sampler2D uTx;uniform float uW;out vec4 o;
void main(){vec3 k=max(texelFetch(uTx,ivec2(gl_FragCoord.xy),0).rgb,0.);k=min(k,1.35);o=vec4(k*k*uW,uW);}`;
export const TYPE = `#version 300 es
precision highp float;uniform sampler2D uTx;out vec4 o;
void main(){o=texelFetch(uTx,ivec2(gl_FragCoord.x,1919.-gl_FragCoord.y),0);}`;
export const FINAL = COMMON + `
uniform sampler2D uTx;out vec4 o;
void main(){vec3 c=sqrt(max(texelFetch(uTx,ivec2(gl_FragCoord.xy),0).rgb,0.));c=mix(c,1.-exp(-c*1.15)*1.0,smoothstep(.75,1.4,max(c.r,max(c.g,c.b)))*.35);vec2 u=(P()-vec2(540.,960.))/vec2(1080.,1920.);
 c*=1.-.24*smoothstep(.35,.95,length(u)*1.25);c+=grain()*.020;o=vec4(c,1.);}`;
