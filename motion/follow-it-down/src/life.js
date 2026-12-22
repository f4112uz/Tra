// Everything we pass on the way down: signed-distance solids, ray-marched once per frame into a texture.
import { COMMON } from './water.js';
const LIB = `
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float capT(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return (length(q-d*h)-mix(r,s,h))*.9;}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+vec2(h2(i+g+.5),h2(i+g+37.5))*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`;
// map(p) -> (distance, material); shade(p, n, m, v) -> colour. p is in model space, y up, z toward the camera before uM.
const solid = (map, shade, { steps = 56, k = .85, z = 3, far = 6, eps = .0016 } = {}) => COMMON + `
uniform vec2 uRes,uExt; uniform vec3 uOff; uniform mat3 uM; uniform vec4 uA,uB; uniform vec3 uTopC,uFogC; uniform float uFog; out vec4 o;
` + LIB + map + `
vec3 nrm(vec3 p){vec2 e=vec2(${eps},-${eps});return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
` + shade + `
void main(){ vec2 s=(gl_FragCoord.xy/uRes*2.-1.)*uExt; float px=2.*uExt.x/uRes.x; vec3 ro=uM*vec3(s,${z.toFixed(1)})+uOff,rd=uM*vec3(0.,0.,-1.); float t=0.,mn=1e3,tm=0.; bool hit=false;
 for(int i=0;i<${steps};i++){ float d=map(ro+rd*t).x; if(d<mn){mn=d;tm=t;} if(d<px*.35){hit=true;break;} t+=max(d*${k},px*.3); if(t>${far.toFixed(1)})break; }
 float a=hit?1.:smoothstep(px*1.6,px*.35,mn); if(a<=0.){o=vec4(0);return;} vec3 p=ro+rd*(hit?t:tm); vec3 n=nrm(p); float m=map(p).y; vec3 c=shade(p,n,m,-rd); c=mix(c,uFogC,uFog); o=vec4(c,1.)*a; }`;

export const TURTLE = solid(`
vec2 map(vec3 p){ float d=ell(p-vec3(0.,-.02,0.),vec3(.58,.25,.46)); d=smax(d,-(p.y+.12),.10); d=smin(d,ell(p-vec3(-.02,-.055,0.),vec3(.63,.055,.51)),.05); vec2 r=vec2(d,1.);
 vec3 h=p-vec3(.52,-.02,0.); h.xz=rot(uA.z)*h.xz; h.xy=rot(uA.w)*h.xy; float hd=ell(h-vec3(.27,.055,0.),vec3(.165,.125,.115)); hd=smin(hd,ell(h-vec3(.40,.015,0.),vec3(.085,.075,.072)),.06); hd=smin(hd,cap(h,vec3(-.10,0.,0.),vec3(.20,.03,0.),.085),.09); hd=smax(hd,-ell(h-vec3(.50,-.030,0.),vec3(.17,.006+.055*uA.y,.15)),.012);
 vec2 k=vec2(hd,2.); k=un(k,vec2(length(vec3(h.xy,abs(h.z))-vec3(.315,.095,.088))-.026,3.));
 vec3 f=vec3(p.xy,abs(p.z))-vec3(.33,-.06,.30); f.yz=rot(uA.x*(1.+.0*f.z))*f.yz; f.xz=rot(-.55)*f.xz; float b=f.z; f.x+=.42*b*b-.10*b; f.y+=.18*uA.x*b*b; k.x=smin(k.x,ell(f-vec3(0.,0.,.36),vec3(.125,.030,.46)),.05);
 vec3 q=vec3(p.xy,abs(p.z))-vec3(-.46,-.08,.24); q.yz=rot(uA.x*.35)*q.yz; q.xz=rot(.75)*q.xz; k.x=smin(k.x,ell(q-vec3(0.,0.,.17),vec3(.085,.026,.22)),.05);
 return un(r,k); }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ vec3 w=n*uM; float up=dot(n,vec3(0.,1.,0.)); vec3 alb; if(m<1.5){ float e=vor(p.xz*vec2(4.4,4.8)+vec2(.5,20.)); float rays=vn2(vec2(atan(p.z,p.x)*14.,length(p.xz)*9.)); alb=mix(hx(0x3A2614),hx(0xA8662E),.15+.75*rays); alb=mix(hx(0xD8B070),alb,smoothstep(.015,.075,e)); alb*=.78+.35*smoothstep(.0,.35,e); if(p.y<-.10) alb=hx(0xE6DAAE); }
 else if(m<2.5){ float e=vor((abs(n.y)>.5?p.xz:p.xy)*17.); alb=mix(hx(0xD8D2A4),hx(0x5B6B4C),smoothstep(.03,.16,e)); } else return mix(vec3(.02),vec3(1.),smoothstep(.93,.97,dot(w,normalize(vec3(-.2,.6,.7)))));
 float li=.34+.66*sat(up*.75+.35); float cs=caus(p.xz*3.2+2.,uT*1.5)*sat(up); float rim=pow(1.-sat(dot(n,v)),2.5); vec3 lt=mix(uTopC,vec3(1.,.98,.88),.45); return alb*(lt*li*1.20+vec3(.08,.13,.15))+alb*cs*.8*lt+rim*uTopC*.30*sat(up+.5); }`);

export const DIVER = solid(`
vec2 map(vec3 p){ float d=cap(p,vec3(0.,.26,0.),vec3(0.,-.06,0.),.135); d=smin(d,ell(p-vec3(0.,.28,0.),vec3(.20,.10,.115)),.06); d=smin(d,ell(p-vec3(0.,-.14,0.),vec3(.135,.11,.11)),.06);
 d=smin(d,length((p-vec3(0.,.50,.03))/vec3(.92,1.08,1.))-.098,.05); float k=uA.x;
 vec3 e1=vec3(.27,.13,.10),h1=vec3(.36,.02,.32),e2=vec3(-.30,.10,.02),h2_=vec3(-.40,-.12,.16); d=smin(d,capT(p,vec3(.17,.31,0.),e1,.060,.050),.05); d=smin(d,capT(p,e1,h1,.050,.036),.03); d=smin(d,capT(p,vec3(-.17,.31,0.),e2,.060,.050),.05); d=smin(d,capT(p,e2,h2_,.050,.036),.03);
 vec3 k1=vec3(.10,-.46,.10+.10*k),a1=vec3(.11,-.80,-.10+.16*k),k2=vec3(-.10,-.46,.10-.10*k),a2=vec3(-.11,-.80,-.10-.16*k); d=smin(d,capT(p,vec3(.075,-.15,0.),k1,.082,.062),.05); d=smin(d,capT(p,k1,a1,.060,.042),.03); d=smin(d,capT(p,vec3(-.075,-.15,0.),k2,.082,.062),.05); d=smin(d,capT(p,k2,a2,.060,.042),.03); vec2 r=vec2(d,1.);
 vec3 q=p-a1; q.yz=rot(-.35-.30*k)*q.yz; float f=ell(q-vec3(0.,-.19,.0),vec3(.095,.24,.018)); q=p-a2; q.yz=rot(-.35+.30*k)*q.yz; f=min(f,ell(q-vec3(0.,-.19,.0),vec3(.095,.24,.018))); r=un(r,vec2(f,2.));
 float tk=cap(p,vec3(.085,.30,-.20),vec3(.085,-.08,-.20),.074); tk=min(tk,cap(p,vec3(-.085,.30,-.20),vec3(-.085,-.08,-.20),.074)); r=un(r,vec2(tk,2.)); r=un(r,vec2(cap(p,vec3(0.,.42,-.20),vec3(0.,.36,-.18),.030),4.));
 r=un(r,vec2(rbox(p-vec3(0.,.515,.115),vec3(.074,.044,.030),.018),3.)); r=un(r,vec2(ell(p-vec3(0.,.445,.135),vec3(.036,.030,.032)),4.)); float ho=length(vec2(length(p.xy-vec2(.06,.39))-.115,p.z-.085))-.011; r=un(r,vec2(ho,4.)); r=un(r,vec2(cap(p,h1+vec3(-.01,-.01,-.02),h1+vec3(.02,-.03,.13),.028),5.)); return r; }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ vec3 w=n*uM; float up=sat(w.y*.6+.4); vec3 alb=m<1.5?hx(0x2E4350):m<2.5?hx(0xF0B428):m<3.5?hx(0x0C2A38):m<4.5?hx(0x39454E):hx(0xDDE4E4); if(m<1.5){ alb=mix(alb,hx(0xE8552E),smoothstep(.012,.006,abs(abs(p.x)-.105))*step(-.1,p.y)*step(p.y,.36)); }
 float rim=pow(1.-sat(dot(n,v)),2.); vec3 c=alb*(uTopC*(.25+1.5*up)+vec3(.05,.08,.10)); c+=rim*uTopC*.95*sat(w.y+.6); vec3 T=vec3(.38,-.01,.47)-p; float td=length(T); c+=alb*vec3(1.,.95,.82)*sat(dot(n,T/td))*.10/(td*td+.03); if(m>2.5&&m<3.5) c+=vec3(.5,.8,.85)*pow(sat(dot(w,normalize(vec3(-.3,.5,.8)))),20.); return c; }`);

export const ANGLER = solid(`
vec3 lure(){return vec3(.06+.10*sin(uT*1.7),.42+.05*sin(uT*2.3),1.02+.05*cos(uT*1.3));}
vec2 map(vec3 p){ float op=uA.x; float d=ell(p-vec3(0.,.04,-.12),vec3(.56,.55,.64)); d=smin(d,ell(p-vec3(0.,.08,-.85),vec3(.12,.24,.36)),.35); d=smin(d,ell(p-vec3(0.,.30,.22),vec3(.40,.20,.26)),.12);
 float bump=0.; if(d<.12) bump=.045*(vn3(p*8.)-.5)+.020*(vn3(p*21.)-.5); d+=bump; vec3 j=p-vec3(0.,-.10,-.02); j.yz=rot(op*.80)*j.yz; float jw=ell(j-vec3(0.,-.20,.27),vec3(.50,.21,.46)); jw=smax(jw,-ell(j-vec3(0.,-.02,.32),vec3(.41,.20,.40)),.04)+bump*.8; d=smax(d,-ell(p-vec3(0.,-.10-.08*op,.46),vec3(.42,.12+.22*op,.52)),.05); d=smin(d,jw,.06); vec2 r=vec2(d,1.);
 float a=atan(p.x,p.z-.02); float cw=.20; float id=floor(a/cw); float ta=(id+.5)*cw; if(abs(ta)<1.45){ float L=.12+.17*h2(vec2(id+30.,2.)); vec3 b=vec3(sin(ta)*.455,.045+.02*cos(ta*3.),.02+cos(ta)*.455); vec3 tp=b*vec3(.95,1.,.95)+vec3(0.,-L,.02); r=un(r,vec2(capT(p,b+vec3(0.,.04,0.),tp,.030,.003),2.)); }
 a=atan(j.x,j.z-.05); id=floor(a/cw+.5); ta=id*cw; if(abs(ta)<1.45){ float L=.13+.20*h2(vec2(id+50.,7.)); vec3 b=vec3(sin(ta)*.455,-.07,.06+cos(ta)*.425); vec3 tp=b*vec3(.93,1.,.95)+vec3(0.,L,.03); r=un(r,vec2(capT(j,b-vec3(0.,.04,0.),tp,.032,.003),2.)); }
 r=un(r,vec2(length(vec3(abs(p.x),p.yz)-vec3(.335,.285,.335))-.062,3.)); vec3 l=lure(); float rod=1e3; vec3 A=vec3(0.,.44,.10),B=vec3(l.x*.2,1.16,.46),C=l+vec3(0.,.05,0.),q0=A; for(int i=1;i<=8;i++){ float u=float(i)/8.; vec3 q1=mix(mix(A,B,u),mix(B,C,u),u); rod=smin(rod,cap(p,q0,q1,mix(.032,.011,u)),.012); q0=q1; } r=un(r,vec2(rod,1.)); r=un(r,vec2(length(p-l)-.062,4.));
 vec3 f=vec3(abs(p.x),p.yz)-vec3(.50,-.10,-.30); f.xz=rot(.6+.25*sin(uT*5.))*f.xz; r=un(r,vec2(ell(f-vec3(.14,0.,0.),vec3(.18,.15,.018)),5.)); r=un(r,vec2(ell(p-vec3(0.,.08,-1.28),vec3(.02,.34,.24)),5.)); return r; }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ if(m>3.5&&m<4.5) return vec3(.95,1.4,1.3); vec3 L=lure()-p; float d=length(L); L/=d; float at=uA.y*1.9/(d*d*1.1+.22); float df=sat(dot(n,L)*.75+.25); float ao=sat(map(p+n*.10).x/.10)*.6+.4*sat(map(p+n*.28).x/.28);
 float mt=vn3(p*7.),mf=vn3(p*23.); vec3 alb=m<1.5?mix(hx(0x1E1614),hx(0x7A5C48),mt*.75+mf*.35):m<2.5?mix(hx(0xF4EBC8),hx(0x9A8458),sat(length(p.xz)*2.-1.2)*.0):m<3.5?hx(0xC8DCCB):hx(0x5A4238); vec3 mc=(p-vec3(0.,-.20,.36))/vec3(.41,.36,.50); float cav=smoothstep(1.12,.86,length(mc)); if(m<1.5) alb=mix(alb,hx(0x6E1016),cav); float sp=pow(sat(dot(reflect(-v,n),L)),20.); vec3 lc=vec3(.62,1.,.93); float rim=pow(1.-sat(dot(n,v)),2.6);
 if(m>1.5&&m<2.5) return alb*lc*at*(df*.55+.40)*(.45+.55*ao)+sp*.35*at; if(m>2.5&&m<3.5){ vec3 e=vec3(abs(p.x),p.yz)-vec3(.335,.285,.335); float pu=smoothstep(.034,.027,length(e.xy-vec2(-.010,.004))); return mix(alb*.75,vec3(.004),pu*step(0.,e.z))*lc*min(at,1.1)*(.35+.6*df)+sp*.5; }
 return alb*lc*at*df*ao*1.25*(1.-.45*cav)+sp*lc*at*.22*ao+rim*vec3(.05,.13,.16)*(.35+uA.y)*ao; }`, { steps: 64, k: .72, z: 2.6, far: 5 });

export const WHALE = solid(`
// p.y = along the body (nose at 0, tail at 9), p.x = belly(-) to back(+), p.z = side
float prof(float a){ float nx=1.-sat(a/1.05); float nose=pow(max(1.-nx*nx*nx,0.),.42); float body=mix(1.06,.90,smoothstep(1.6,3.2,a))+.16*smoothstep(3.,4.4,a); return max(nose*body*mix(1.,.13,smoothstep(4.4,8.9,a)),.015); }
vec2 map(vec3 p){ float a=p.y; float hh=prof(a); float under=smoothstep(3.5,2.7,a)*smoothstep(.0,.6,a); float cx=.16*under-.06*smoothstep(3.,5.,a); float tt=hh*mix(.72,.86,smoothstep(1.,4.,a)); vec2 q=vec2(p.x-cx,p.z); float n=mix(3.1,2.05,smoothstep(1.2,4.2,a)); float r=pow(pow(abs(q.x)/hh,n)+pow(abs(q.y)/tt,n),1./n); float d=(r-1.)*min(hh,tt)*.72; d=max(d,-a); d=smax(d,a-9.,.1);
 if(d<.25){ float wr=smoothstep(2.7,4.0,a)*smoothstep(8.8,6.8,a); float w1=abs(vn2(vec2(p.x*2.6+p.z*2.2+.6*vn2(p.xy*1.3),a*.95))-.5)*2.; float w2=abs(vn2(vec2(p.x*5.5+p.z*4.,a*2.1+4.))-.5)*2.; d+=wr*(.060*(w1-.5)+.024*(w2-.5)); d+=.016*(vn3(p*3.6)-.5)+.007*(vn3(p*11.)-.5); }
 float op=uA.x; float jw=ell(p-vec3(-.80-.16*op,2.0-.02*op,0.),vec3(.155,1.50,.20)); d=smin(d,jw,.10); d=smax(d,-(length(vec3(p.x+.66+.02*sin(a*2.),max(0.,abs(a-2.0)-1.30),p.z*.12))-.030),.05);
 vec3 e=vec3(p.x+.44,a-3.42,abs(p.z)-.71); float er=length(e.xy*vec2(1.,.85)); d+=.030*sin(min(er,.42)*62.)*smoothstep(.40,.14,er)*smoothstep(.09,.13,er)*.55; d-=.07*exp(-er*er*34.); d=smax(d,-(length(e-vec3(0.,0.,.14))-.125),.05); vec2 o_=vec2(d,1.); o_=un(o_,vec2(length(e-vec3(0.,0.,.012))-.100,2.));
 vec3 f=p-vec3(-.62,4.45,.62); f.xy=rot(-.50)*f.xy; f.yz=rot(.35)*f.yz; o_.x=smin(o_.x,ell(f-vec3(-.12,.46,.05),vec3(.30,.68,.075)),.16); vec3 k=p-vec3(0.,8.9,0.); o_.x=smin(o_.x,ell(vec3(k.x,k.y-.25*abs(k.z),abs(k.z)-.75),vec3(.08,.42,.95)),.2); o_.x=smin(o_.x,ell(p-vec3(.60,6.4,0.),vec3(.26,.62,.12)),.25); return o_; }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ vec3 w=n*uM; vec2 dv=vec2(uB.x-p.x,uB.y-p.y); float dd=length(dv); vec3 L=normalize(vec3(dv,1.5)); float gl=uA.y/(dd*dd*.42+.60); float gz=sat(dot(n,L)*.85+.15); float key=sat(dot(w,normalize(vec3(-.55,.62,.50)))); float rim=pow(1.-sat(dot(n,v)),2.4);
 if(m>1.5){ vec3 e=vec3(p.x+.44,p.y-3.42,p.z-.722); vec2 q=e.xy-uB.zw*.030; float ir=length(q); float fi=vn2(vec2(atan(q.y,q.x)*9.,ir*30.)); vec3 c=mix(hx(0x040507),mix(hx(0x3A2413),hx(0x9A6A3A),fi),smoothstep(.026,.034,ir*(1.+.15*abs(q.x)/.03))); c=mix(c,hx(0x0A0A0C),smoothstep(.050,.066,ir)); float hl=smoothstep(.015,.006,length(e.xy-vec2(-.026,-.030)))+.5*smoothstep(.007,.002,length(e.xy-vec2(.020,.022))); return c*(.35+1.5*gl)*uA.y+hl*vec3(.85,1.,1.)*min(1.,gl*1.8+.15); }
 float sc=0.; for(int i=0;i<7;i++){ float f=float(i); vec2 q=rot(f*1.37+.5)*(p.xy-vec2(-.35+.75*h2(vec2(f,3.)),.7+f*.36)); float ln=.22+.45*h2(vec2(f,9.)); for(int k=0;k<2;k++){ float x=q.x+.05*float(k)+.05*sin(q.y*3.+f); sc=max(sc,smoothstep(.011,.002,abs(x))*smoothstep(ln,ln*.6,abs(q.y))*smoothstep(.30,.55,vn2(vec2(q.y*9.,f*7.+float(k)*3.)))); } }
 for(int i=0;i<6;i++){ float f=float(i); vec2 q=p.xy-vec2(-.42+.5*h2(vec2(f,21.)),.40+.44*f+.2*h2(vec2(f,4.))); sc=max(sc,.7*smoothstep(.010,.002,abs(length(q)-.045-.035*h2(vec2(f,5.))))*smoothstep(.30,.50,vn2(vec2(atan(q.y,q.x)*2.,f)))); }
 vec3 alb=mix(hx(0x2E3A42),hx(0x6C7E86),fbm3(p*vec3(2.6,1.7,2.6))); alb*=.80+.40*vn3(p*13.); alb=mix(alb,hx(0xCDD8D8),sc*.62*smoothstep(3.6,2.8,p.y)); float lip=smoothstep(.16,.02,abs(p.x+.70))*smoothstep(3.3,2.9,p.y)*smoothstep(.55,.9,p.y); alb=mix(alb,hx(0xDDE2DC),lip*.55*(.6+.6*vn2(p.xy*vec2(9.,5.))));
 return alb*(vec3(.55,.90,1.)*gl*gz*1.25+vec3(.10,.17,.22)*key*uA.y+vec3(.012,.022,.030))+rim*vec3(.07,.17,.23)*uA.y*(.35+.65*key); }`, { steps: 64, k: .82, z: 2.4, far: 4.6, eps: .005 });

export const WRECK = solid(`
float hw(float s,float y){ float fl=mix(.62,1.,smoothstep(-1.2,.9,y)); return max(0.,1.02*(1.-exp(-max(s,0.)*1.25)))*fl; } // half-width of the hull, s metres aft of the stem
vec2 map(vec3 p){ float s=-p.z+.10*sat(p.y)-.05; float y=p.y; float w=hw(s,y); float rs=.034*(vn2(vec2(s*8.+p.x*2.,y*1.2))-.5)+.026*(vn2(vec2(s*21.+p.x*3.,y*2.2))-.5)+.012*(vn2(vec2(s*44.,y*6.))-.5); float d=(abs(p.x)-w)*.62+rs; d=max(d,-s*.7); d=smax(d,y-1.,.02); d=max(d,-y-2.6); d=max(d,s-5.); vec2 r=vec2(d,1.);
 float wd=hw(s,1.); float ed=abs(p.x)-wd+.03; if(s>-.1&&s<4.6){ float rl=1e3; for(int i=0;i<3;i++) rl=min(rl,length(vec2(ed*.7,y-1.10-.085*float(i)))-.0105); float sg=.21; float sid=mod(s,sg)-sg*.5; rl=min(rl,max(length(vec2(ed*.7,sid))-.011,max(y-1.28,.98-y))); rl=max(rl,.0-s); float gap=step(.80,vn2(vec2(s*1.3,abs(p.x)>0.&&p.x>0.?3.:8.))); r=un(r,vec2(rl+gap*.05,2.)); }
 vec3 a=vec3(abs(p.x)-hw(1.05,.42)-.035,y-.42,s-1.05); float an=cap(a,vec3(0.,.30,0.),vec3(0.,-.20,0.),.034); an=min(an,length(vec2(length(a.zy-vec2(0.,-.06))-.17,a.x))-.030+step(-.06,a.y)*.2); an=min(an,cap(a,vec3(0.,.28,-.10),vec3(0.,.28,.10),.026)); r=un(r,vec2(an,3.));
 r=un(r,vec2(min(capT(p,vec3(0.,1.02,-.55),vec3(0.,1.62,.16),.040,.024),capT(p,vec3(0.,1.0,-1.5),vec3(0.,1.6,-1.1),.05,.04)),2.)); r=un(r,vec2(capT(p,vec3(0.,1.,-3.),vec3(.1,2.6,-3.7),.055,.035),2.)); r=un(r,vec2(rbox(p-vec3(0.,1.05,-2.1),vec3(.22,.10,.16),.03),2.)); return r; }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ vec3 w=n*uM; float s=-p.z; float rust=fbm2(vec2(s*5.+p.x,p.y*2.2)); float dq=s*13.+p.x*4.; float drip=vn2(vec2(dq+.8*vn2(vec2(dq,p.y*3.)),p.y*.8)); float dr2=vn2(vec2(dq*2.7,p.y*1.7+3.)); vec3 alb=mix(hx(0x222C30),hx(0x8A4A26),smoothstep(.30,.70,rust*.55+drip*.5)); alb=mix(alb,hx(0xC8763A),smoothstep(.55,.85,drip*.6+dr2*.5)*.75); alb=mix(alb,hx(0x3E4A4A),smoothstep(.62,.80,fbm2(vec2(s*2.+9.,p.y*1.3)))*.6); alb*=.70+.6*vn2(vec2(dq*3.,p.y*9.)); if(m>1.5) alb=mix(hx(0x6C7F80),hx(0x9A5A30),vn3(p*9.)); if(m>2.5) alb=hx(0x7A8C8C);
 if(m<1.5){ float pl=smoothstep(.012,.004,abs(fract(p.y*3.1)-.5)/3.1); alb*=1.-.35*pl; vec2 q=vec2(mod(s,.36)-.18,p.y-.70); float ph=length(q); if(s>1.4){ alb=mix(alb,hx(0x9AA8A0),smoothstep(.058,.050,ph)); alb=mix(alb,vec3(.004),smoothstep(.040,.034,ph)); } }
 vec3 L=normalize(vec3(uB.xyz-p)); float dd=length(uB.xyz-p); float sp=uA.y*5.2/(1.+dd*dd*.42); float up=sat(w.y*.5+.5); vec3 c=alb*(vec3(.86,1.,.92)*sat(dot(n,L)*.85+.15)*sp+vec3(.050,.095,.110)*up*uA.y); c+=pow(1.-sat(dot(n,v)),3.)*vec3(.05,.10,.11)*.6; float fg=1.-exp(-max(0.,s-.4)*.42); return mix(c,uFogC,fg); }`, { steps: 72, k: .8, z: 5, far: 11, eps: .003 });

export const SNAIL = solid(`
vec2 map(vec3 p){ float wv=.16*sat((-p.x-.05)*1.1)*sin(p.x*3.6+uT*4.6); vec3 q=p-vec3(0.,0.,wv); float x=q.x; float d=ell(q-vec3(.34,.0,0.),vec3(.27,.205,.22)); d=smin(d,ell(q-vec3(.05,-.03,0.),vec3(.36,.18,.17)),.12); float t=sat((-x+.1)/1.25); float r=mix(.15,.012,pow(t,.75)); d=smin(d,(length(vec2(q.y,q.z*1.5))-r)*.8+max(0.,-x-1.12)+max(0.,x-.1),.10);
 vec2 o_=vec2(d,1.); float fh=.22*sat((-x+.02)*2.)*sat((x+1.22)*1.5); float fin=max(abs(q.z)-.008,max(abs(q.y)-r-fh*.55,max(-x-1.2,x-.0)))*.7; o_=un(o_,vec2(fin,2.)); vec3 f=vec3(q.xy,abs(q.z))-vec3(.22,-.10,.17); f.yz=rot(.7+.35*sin(uT*3.2))*f.yz; o_=un(o_,vec2(ell(f-vec3(-.10,0.,.12),vec3(.17,.012,.17)),2.)); o_=un(o_,vec2(length(vec3(q.xy,abs(q.z))-vec3(.44,.075,.155))-.031,3.)); o_.x=smax(o_.x,-ell(q-vec3(.60,-.055,0.),vec3(.06,.010,.10)),.012); return o_; }`, `
vec3 shade(vec3 p,vec3 n,float m,vec3 v){ vec3 w=n*uM; if(m>2.5) return vec3(.01,.012,.02)+smoothstep(.90,.97,dot(w,normalize(vec3(-.25,.55,.8))))*vec3(.8,.95,1.); float wr=.5+.5*dot(w,normalize(vec3(-.25,.55,.75))); float th=pow(1.-sat(dot(n,v)),1.6); vec3 c=mix(hx(0xC98A92),hx(0xFCE4DC),pow(wr,1.4)); c=mix(c,hx(0xE05A66),.30*smoothstep(.16,.0,length((p.xy-vec2(.16,-.05))/vec2(1.,.8)))); if(m>1.5){ float ry=.5+.5*sin(p.x*70.+p.y*18.); c=mix(hx(0xA8748A),hx(0xF3CFD0),.45+.30*ry)*.80; } return c*(.42+.62*wr)*uA.y+th*vec3(.55,.75,.95)*.42*uA.y; }`, { steps: 56, k: .75 });
