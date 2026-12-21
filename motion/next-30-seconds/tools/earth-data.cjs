// Real-world data: land outlines, birth places (city population x national birth rate), lightning hot spots.
const fs=require('fs'),out=process.argv[2];
const topo=require('world-atlas/land-50m.json'),{feature}=require('topojson-client');
const f=feature(topo,topo.objects.land);const polys=[];
for(const ft of (f.features||[f])){const g=ft.geometry;for(const p of (g.type==='Polygon'?[g.coordinates]:g.coordinates))polys.push(p.map(r=>r.flatMap(c=>[+c[0].toFixed(2),+c[1].toFixed(2)])));}
let s=7;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cbr={IN:16.5,CN:6.5,NG:34,PK:28,CD:42,ID:16.5,ET:32,US:10.7,BD:17.5,BR:12.5,EG:21,TZ:36,PH:16,MX:15,UG:35,KE:27,VN:14,RU:8.5,TR:12,IR:13.5,AF:35,SD:33,AO:38,MZ:37,NE:45,ML:41,CI:33,GH:27,CM:35,ZA:19,MG:31,YE:34,IQ:26,DZ:20,MA:17,CO:14,AR:11,FR:9.7,DE:8.2,GB:9.8,IT:6.6,ES:6.8,JP:6,KR:4.5,TH:8,MM:16.5,NP:19,UZ:26,SA:16,PE:17,VE:15,AU:11.5,CA:9.5,PL:7.5,UA:6};
const C=require('all-the-cities').filter(c=>c.population>20000).map(c=>({lo:c.loc.coordinates[0],la:c.loc.coordinates[1],w:c.population*(cbr[c.country]||(c.country?14:0))}));
const tot=C.reduce((a,c)=>a+c.w,0);const pick=()=>{let r=rnd()*tot;for(const c of C){r-=c.w;if(r<=0)return[+c.lo.toFixed(2),+c.la.toFixed(2)]}};
const births=Array.from({length:126},pick),deaths=Array.from({length:60},pick);
const hot=[[22,-1,9,9],[27,-3,6,4],[-71,9,5,3],[-75,6,6,3],[-58,-28,9,5],[-52,-12,12,5],[102,3,7,4],[113,-3,10,5],[91,25,6,3],[-84,30,9,5],[131,-14,8,4],[73,33,4,3],[10,6,8,5],[-88,14,7,3],[47,-19,5,2],[30,-26,6,2],[78,18,8,4],[-100,22,6,3],[15,-12,8,3],[106,16,6,3]];
const ht=hot.reduce((a,h)=>a+h[3],0),ga=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd());
const light=Array.from({length:1320},()=>{let r=rnd()*ht,h;for(h of hot){r-=h[3];if(r<=0)break}return[+(h[0]+ga()*h[2]).toFixed(2),+(h[1]+ga()*h[2]*.7).toFixed(2)]});
fs.writeFileSync(out,JSON.stringify({polys,births,deaths,light}));console.log(polys.length,'polys',C.length,'cities',births.slice(0,4),fs.statSync(out).size);
