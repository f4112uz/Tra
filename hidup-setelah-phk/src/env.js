// Sky, sun and moon, the colour script of the day, haze, clouds, rain, wet streets, thunder and lamps.
import * as THREE from 'three';
import { canvasTex } from './geo.js';
import { U, noiseTex, noiseAt } from './mat.js';
import { PI, clamp, lerp, smooth, damp, rng } from './util.js';

const C = (h, m = 1) => new THREE.Color(h).multiplyScalar(m), OUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
// hour, zenith, horizon, sun colour, sun power, sky fill, ground fill, fill power, glare in the sky, exposure
const KEY = [
  [0, 0x0A1438, 0x2A2F62, 0x9DB4FF, .7, 0x6A80D8, 0x3A2F58, 1.15, 0, 1.45], [4.7, 0x101840, 0x3A3A68, 0x9DB4FF, .6, 0x6A80D8, 0x3A2F58, 1.15, 0, 1.45],
  [5.7, 0x3A66C4, 0xFFA684, 0xFFB070, 2.2, 0x9AA4E4, 0x7A5A60, 1.45, .75, 1.3], [6.9, 0x2B7FE0, 0xFFE0BC, 0xFFD6A0, 4.2, 0xB4CCF8, 0x9A8068, 1.55, .5, 1.2],
  [9.5, 0x1A6CDC, 0xBFE4F8, 0xFFEFD6, 5.2, 0xB0D2FF, 0xA89070, 1.6, .3, 1.12], [14.8, 0x1D6EDA, 0xCBE8F4, 0xFFEAC8, 5.2, 0xB0D2FF, 0xA89070, 1.6, .32, 1.12],
  [16.5, 0x2F70CC, 0xFFD8AC, 0xFFC27A, 5.0, 0xB0BEF0, 0xA08068, 1.5, .6, 1.12], [17.6, 0x4650B0, 0xFFA070, 0xFF8C48, 4.4, 0x8E98E0, 0x7A5C70, 1.4, 1, 1.16],
  [18.25, 0x3A2F86, 0xF56A86, 0xFF6E58, 1.6, 0x8A7CDC, 0x5C4468, 1.4, .7, 1.36], [19.1, 0x14194A, 0x6A4480, 0x9DB4FF, .6, 0x7480D8, 0x403458, 1.25, 0, 1.45], [20.3, 0x0A1438, 0x2A2F62, 0x9DB4FF, .7, 0x6A80D8, 0x3A2F58, 1.15, 0, 1.45], [24.01, 0x0A1438, 0x2A2F62, 0x9DB4FF, .7, 0x6A80D8, 0x3A2F58, 1.15, 0, 1.45],
].map((k) => ({ h: k[0], top: C(k[1]), hor: C(k[2], 1.08), sun: C(k[3]), si: k[4], sky: C(k[5]), gnd: C(k[6]), fi: k[7], gl: k[8], ex: k[9] }));

export class Env {
  constructor(scene) {
    this.scene = scene; this.rain = 0; this.rainTo = 0; this.wet = 0; this.night = 0; this.flash = 0; this.black = 0; this.interior = null; this.hour = 9; this.exposure = 1; this.lampOn = 0; this.horizon = new THREE.Color(1, 1, 1);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.camera.near = 1; s.camera.far = 150; s.bias = -.0005; s.normalBias = .05; this.span(26);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xcccccc, 2); scene.add(this.sun, this.sun.target, this.hemi);
    this.hero = new THREE.PointLight(0xFFD8B0, 0, 9, 1.2); scene.add(this.hero); this.lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xFFB868, 0, 16, 1.5); scene.add(l); return l; });
    this.lampPos = []; // registered by the world: {x,y,z,p}
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...{ uTop: U.uTop, uHor: U.uHor, uSunD: U.uSunD, uSunC: U.uSunC, uNoise: U.uNoise, uT: U.uT, uLow: U.uLow }, md: { value: new THREE.Vector3(.4, .5, .45).normalize() }, st: { value: 0 }, cv: { value: 0 }, cl: { value: C(0xffffff) } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
      fragmentShader: `varying vec3 d; uniform sampler2D uNoise; uniform vec3 uTop,uHor,uSunD,uSunC,md,cl; uniform float st,cv,uT,uLow;
        float den(vec2 p){ return texture2D(uNoise,p*.021+uT*.00035).r*.55+texture2D(uNoise,p*.06-uT*.0004).b*.3+texture2D(uNoise,p*.19).r*.15; }
        void main(){ vec3 n=normalize(d); float y=max(n.y,0.); float s=max(dot(n,uSunD),0.); float az=dot(normalize(n.xz+1e-4),normalize(uSunD.xz+1e-4))*.5+.5; vec3 hz=mix(mix(uHor,uTop,.45)*vec3(1.,.96,1.05),uHor,mix(1.,az*az,uLow)); vec3 c=mix(hz,uTop,pow(y,.5));
          c+=uSunC*(pow(s,4.)*.16+pow(s,28.)*.34+pow(s,300.)*1.4)+uSunC*smoothstep(.99955,.9998,s)*26.;
          vec2 g=vec2(atan(n.x,n.z)*46.,n.y*70.),id=floor(g),f=fract(g)-.5; vec4 r=texelFetch(uNoise,ivec2(mod(id,256.)),0); c+=st*step(.84,r.a)*smoothstep(.12*r.r,0.,length(f+(r.gb-.5)*.6))*(.7+.4*sin(uT*2.+r.a*90.))*smoothstep(.02,.25,n.y);
          float m=dot(n,md); c+=st*(vec3(1.5,1.42,1.2)*smoothstep(.99935,.9995,m)*(.75+.35*texture2D(uNoise,n.xy*3.).r)+vec3(.16,.19,.3)*pow(max(m,0.),180.));
          if(n.y>.0){ vec2 p=n.xz/(n.y+.1)*2.2; float a=den(p),b=den(p+uSunD.xz*.9), lo=mix(.53,.2,cv), k=smoothstep(lo,lo+mix(.2,.35,cv),a), li=clamp((a-b)*4.+.55,0.,1.); vec3 cc=mix(mix(uTop,uHor,.55)*mix(.8,.45,cv),cl,li)+uSunC*pow(s,8.)*.6*(1.-k*.6); c=mix(c,cc,k*smoothstep(.0,.16,n.y)*.92); }
          gl_FragColor=vec4(c,1.);
          ${OUT}
        }`,
    })); this.sky.renderOrder = -10; this.sky.frustumCulled = false; scene.add(this.sky); this.paper = new THREE.Color(.012, .011, .014); this._rain();
  }
  span(r) { if (this._sp === r) return; this._sp = r; const c = this.sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
  _rain() {
    const N = 900, p = [], c = [], idx = [], r = rng(9);
    for (let i = 0; i < N; i++) { const o = [r() * 26 - 13, r() * 13, r() * 26 - 13]; for (const q of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(...o); c.push(q[0], q[1], i / N); } const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); const R = (this.ru = { t: { value: 0 }, a: { value: 0 }, f: { value: new THREE.Vector3() }, col: { value: C(0x9CC4F2) } });
    this.rainM = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: R, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 q; uniform float t,a; uniform vec3 f; varying float v; void main(){ vec3 p=position; p.y=mod(p.y-t*(17.+q.z*5.)-f.y,13.)+f.y-3.; p.x=mod(p.x-f.x+13.,26.)-13.+f.x+(p.y-f.y)*.07; p.z=mod(p.z-f.z+13.,26.)-13.+f.z; p.y+=q.y*1.05; p.x+=q.y*.07; vec4 m=viewMatrix*vec4(p,1.); m.x+=q.x*(.0035+.0007*-m.z); v=q.y; gl_Position=q.z<a?projectionMatrix*m:vec4(9.,9.,9.,1.); }`,
      fragmentShader: `uniform vec3 col; varying float v; void main(){ gl_FragColor=vec4(col,.34*v*(1.-v)*3.);\n${OUT}\n}` })); this.rainM.frustumCulled = false; this.rainM.renderOrder = 6; this.scene.add(this.rainM);
    const p2 = [], c2 = [], i2 = []; for (let i = 0; i < 130; i++) { for (const q of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p2.push(r(), 0, r()); c2.push(q[0], q[1], i / 130); } const b = i * 4; i2.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g2.setAttribute('q', new THREE.Float32BufferAttribute(c2, 3)); g2.setIndex(i2);
    this.splM = new THREE.Mesh(g2, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: R, // little crowns where drops land
      vertexShader: `attribute vec3 q; uniform float t,a; uniform vec3 f; varying vec3 v; float h(float n){ return fract(sin(n*91.17)*4375.5); } void main(){ float c=t*3.4+q.z*17.3; float id=floor(c), k=fract(c); float s=q.z*90.; vec3 p=vec3(h(id+s*1.7)*20.-10.+floor(f.x), f.y+.02, h(id*1.3+s*2.9)*20.-10.+floor(f.z)); vec4 m=viewMatrix*vec4(p,1.); m.x+=q.x*(.03+k*.07); m.y+=(q.y*.5+.5)*(.05+.13*k); v=vec3(q.xy,k); gl_Position=q.z<a?projectionMatrix*m:vec4(9.,9.,9.,1.); }`,
      fragmentShader: `varying vec3 v; uniform vec3 col; void main(){ float y=v.y*.5+.5; float e=abs(abs(v.x)-(.35+y*.5)); float al=smoothstep(.22,.0,e)*(1.-y)*(1.-v.z); if(al<.02) discard; gl_FragColor=vec4(col*1.3,al*.5);\n${OUT}\n}` })); this.splM.frustumCulled = false; this.splM.renderOrder = 5; this.scene.add(this.splM);
  }
  inPuddle(x, z) { if (this.wet < .35) return false; return noiseAt(x * .045, z * .045) > .66 - this.wet * .13; } // same pattern the street shader draws
  thunder() { this.flash = 1; }
  update(dt, hour, focus, cam) {
    this.hour = hour; this.rain = damp(this.rain, this.rainTo, .5, dt); if (Math.abs(this.rain - this.rainTo) < .004) this.rain = this.rainTo;
    this.wet = clamp(this.wet + (this.rain > .15 ? dt * .06 : -dt * .01)); this.flash = Math.max(0, this.flash - dt * 2.2);
    let i = 0; while (i < KEY.length - 2 && hour >= KEY[i + 1].h) i++; const a = KEY[i], b = KEY[i + 1], k = smooth((hour - a.h) / (b.h - a.h)), M = (n) => a[n].clone().lerp(b[n], k), Q = (n) => lerp(a[n], b[n], k);
    const rn = this.rain, q = this.interior; this.night = 1 - smooth((hour - 5) / .9) * (1 - smooth((hour - 17.5) / 1.1)); const lampOn = Math.max(this.night, rn * .5) * (1 - this.black); this.lampOn = lampOn;
    const grey = (c, v, w) => { const l = c.r * .3 + c.g * .5 + c.b * .2; return c.lerp(new THREE.Color(l * v, l * v * 1.04, l * v * 1.12), w); }, top = grey(M('top'), .9, rn * .85), hor = grey(M('hor'), .5, rn * .85), fl = this.flash > .55 || (this.flash > .2 && this.flash < .34) ? .8 : 0; if (fl) { top.lerp(C(0xBFD0FF), .5); hor.lerp(C(0xDDE6FF), .5); }
    // the real sun: rises over the east end of the street, sets into the sea in the south-west
    const sa = (hour - 6) / 12 * PI, up = hour > 5.3 && hour < 18.6, sd = new THREE.Vector3(Math.cos(sa) * .95, Math.max(-.08, Math.sin(sa)), .34 + .22 * (1 - Math.max(0, Math.sin(sa)))).normalize(); U.uSunD.value.copy(up ? sd : new THREE.Vector3(.4, .5, .45).normalize()); U.uSunC.value.copy(M('sun')).multiplyScalar(up ? Q('gl') * 1.5 * (1 - rn * .92) : .02);
    const Sk = this.sky.material.uniforms; Sk.st.value = this.night * (1 - rn); Sk.cv.value = rn; Sk.cl.value.copy(hor).lerp(M('sun').multiplyScalar(1.1), .55 * (1 - rn)).multiplyScalar(lerp(1.15, .75, rn) * (1 - this.night * .55)); this.sky.position.copy(cam.position);
    U.uLow.value = up ? smooth(1 - Math.max(0, Math.sin(sa)) * 1.7) * (1 - rn) : 0; U.uT.value += dt; U.uWet.value = q ? 0 : smooth(this.wet * 1.25); U.uRain.value = q ? 0 : rn; U.uNight.value = lampOn; U.uDark.value = this.black; U.uWind.value = 1 + rn * 2.4; U.uFog.value = q ? 0 : lerp(lerp(.0032, .0042, this.night), .0095, rn);
    this.horizon = hor; const paper = q && q.paper; this.sky.visible = !paper; this.scene.background = paper ? this.paper : null; if (q) { const n = q.lamp ? 0 : this.night; U.uTop.value.setRGB(.5, .44, .36).multiplyScalar(lerp(1, .3, n)); U.uHor.value.setRGB(.6, .5, .4).multiplyScalar(lerp(1, .3, n)); U.uGnd.value.setRGB(.2, .14, .1); U.uSunC.value.setRGB(0, 0, 0); } else { U.uTop.value.copy(top); U.uHor.value.copy(hor); U.uGnd.value.copy(M('gnd')).multiplyScalar(.35); }
    this.exposure = damp(this.exposure, (q ? 1.02 : Q('ex')) * (1 + rn * .12), 3, dt); if (dt > .5 || !this.exInit) { this.exInit = 1; this.exposure = q ? 1.02 : Q('ex'); }
    const L = this.sun, d = q ? new THREE.Vector3(-4, 11, 9) : this.night > .72 || !up ? new THREE.Vector3(6, 13, 9) : new THREE.Vector3(sd.x, Math.max(.2, sd.y), sd.z); this.span(q ? 6 : 26); const dir = new THREE.Vector3(); cam.getWorldDirection(dir); dir.y = 0; dir.normalize(); const off = q ? 0 : 13, tx = 52 / 2048 * 8, sx = Math.round((focus.x + dir.x * off) / tx) * tx, sz = Math.round((focus.z + dir.z * off) / tx) * tx; L.target.position.set(sx, focus.y || 0, sz); L.position.copy(L.target.position).add(d.normalize().multiplyScalar(70));
    if (q) { const n = q.lamp ? 0 : this.night; L.color.set(0xFFE6C4); L.intensity = lerp(2.6, .7, n) * (q.dim ?? 1); this.hemi.color.set(q.lamp && this.night > .4 ? 0xFFD9A4 : 0xFFF2E0); this.hemi.groundColor.set(0x8A6A50); this.hemi.intensity = lerp(1.7, .8, n) * (q.dim ?? 1); }
    else { L.color.copy(M('sun')); L.intensity = Q('si') * (1 - rn * .82) * (1 - this.black * .35 * this.night) + fl * 2.4; this.hemi.color.copy(grey(M('sky'), 1, rn * .7)); this.hemi.groundColor.copy(M('gnd')); this.hemi.intensity = Q('fi') * (1 - rn * .1) * (1 - this.black * .3 * this.night) + fl * 1.6; }
    if ((this.lt = (this.lt || 0) - dt) <= 0 || !this.LP) { this.lt = .25; this.LP = this.lampPos.map((z) => [Math.hypot(z.x - focus.x, z.z - focus.z), z]).sort((x, y) => x[0] - y[0]).slice(0, 3); }
    this.lamps.forEach((l, j) => { const z = this.LP[j]; if (!z || q) { l.intensity = 0; return; } const on = z[1].candle ? this.black * this.night * (.85 + .15 * Math.sin(U.uT.value * 11 + j)) : lampOn; l.position.set(z[1].x, z[1].y, z[1].z); l.color.set(z[1].c || 0xFFB868); l.intensity = on * (z[1].p || 9) * 2.1 * clamp((22 - z[0]) / 6); });
    this.hero.position.set(focus.x - dir.x * 2.4 + 1, (focus.y || 0) + 2.8, focus.z - dir.z * 2.4); this.hero.intensity = q ? 0 : this.night * 3.2; this.ru.t.value += dt; this.ru.a.value = q ? 0 : rn; this.ru.f.value.copy(focus); this.rainM.visible = this.splM.visible = rn > .02 && !q; this.ru.col.value.copy(hor).lerp(C(0xffffff), .35).multiplyScalar(1.1);
  }
}
export const glowTex = () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,205,130,.8)'); g.addColorStop(.35, 'rgba(255,180,95,.34)'); g.addColorStop(1, 'rgba(255,150,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
void noiseTex;
