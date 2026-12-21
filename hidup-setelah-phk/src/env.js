// Sky, sun/moon, day-night colour script, rain, puddles, thunder, clouds and the lamps that wake up at dusk.
import * as THREE from 'three';
import { Batch, P, fogU, canvasTex, toon } from './geo.js';
import { PI, TAU, clamp, lerp, smooth, damp, rng } from './util.js';

const C = (h) => new THREE.Color(h);
// hour, zenith, horizon, sun colour, sun power, sky fill, ground fill, fill power
const KEY = [
  [0, 0x141A38, 0x2B3358, 0x8FA6E8, .75, 0x8C9CE0, 0x4A4A70, 1.35], [4.6, 0x1B2246, 0x3A4270, 0x8FA6E8, .7, 0x8C9CE0, 0x4A4A70, 1.35],
  [5.6, 0x6A7FC0, 0xF7B58C, 0xFFC08A, 1.2, 0xE8C8D8, 0x9A7F80, 1.6], [6.8, 0x8CCBEE, 0xFFE3B8, 0xFFE0A8, 1.75, 0xEAF3FA, 0xD0B898, 1.9],
  [9, 0x6EC0F0, 0xCFEAF5, 0xFFF4DE, 1.95, 0xF4FAFF, 0xD8C6A8, 2.0], [15, 0x78C2EC, 0xDDEFF2, 0xFFEFC8, 1.95, 0xF4F8FF, 0xD8C6A8, 2.0],
  [16.8, 0x86A9DC, 0xFFD79A, 0xFFC878, 1.85, 0xFBE6D0, 0xD0A888, 1.8], [17.9, 0x6E5A9A, 0xF58E5A, 0xFF9A5A, 1.35, 0xE8B4B0, 0x9A7078, 1.6],
  [18.7, 0x2E2F62, 0x9A5A80, 0xA890D8, .7, 0xA0A0DC, 0x5C5478, 1.45], [20, 0x161C3C, 0x303A62, 0x8FA6E8, .75, 0x8C9CE0, 0x4A4A70, 1.35], [24.01, 0x141A38, 0x2B3358, 0x8FA6E8, .75, 0x8C9CE0, 0x4A4A70, 1.35],
].map((k) => ({ h: k[0], top: C(k[1]), hor: C(k[2]), sun: C(k[3]), si: k[4], sky: C(k[5]), gnd: C(k[6]), fi: k[7] }));

export class Env {
  constructor(scene) {
    this.scene = scene; this.rain = 0; this.rainTo = 0; this.wet = 0; this.night = 0; this.flash = 0; this.black = 0; this.interior = null; this.hour = 9; this.wind = 0;
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(1024, 1024); s.camera.left = s.camera.bottom = -13; s.camera.right = s.camera.top = 13; s.camera.near = 1; s.camera.far = 60; s.bias = -.0006; s.normalBias = .035;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xcccccc, 2); scene.add(this.sun, this.sun.target, this.hemi);
    this.hero = new THREE.PointLight(0xFFE2C0, 0, 9, .9); scene.add(this.hero); this.lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xFFC46B, 0, 11, 1.1); scene.add(l); return l; });
    this.lampPos = []; // registered by the world: {x,y,z,p}
    scene.fog = new THREE.Fog(0xffffff, 30, 95);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C(0) }, hor: { value: C(0) }, sd: { value: new THREE.Vector3(0, 1, 0) }, md: { value: new THREE.Vector3(0, 1, 0) }, st: { value: 0 }, sunA: { value: 1 }, sc: { value: C(0xF7C548) }, t: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,hor,sd,md,sc; uniform float st,sunA,t;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        void main(){ vec3 n=normalize(d); vec3 c=mix(hor,top,smoothstep(-.02,.5,n.y));
          float s=dot(n,sd); c=mix(c,vec3(.0125,.0125,.0176),step(.9966,s)*sunA); c=mix(c,sc,step(.9972,s)*sunA); c+=sc*.16*sunA*smoothstep(.93,1.,s)*(1.-step(.9966,s));
          vec2 g=vec2(atan(n.x,n.z)*26.,n.y*42.); vec2 id=floor(g); vec2 f=fract(g)-.5; float r=h(id); float tw=.6+.4*sin(t*2.+r*40.);
          c+=st*step(.86,r)*smoothstep(.13*r,.0,length(f+(vec2(h(id+3.),h(id+7.))-.5)*.6))*tw*smoothstep(0.,.12,n.y);
          float m=dot(n,md), m2=dot(n,normalize(md+vec3(.022,.012,0.))); float mo=step(.9974,m); c=mix(c,vec3(.93,.86,.62),mo*st); c=mix(c,vec3(.72,.66,.48),mo*st*step(m2,.9973)*.5);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    })); this.sky.renderOrder = -10; scene.add(this.sky);
    // clouds
    const R = rng(5); this.cmat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); this.clouds = Array.from({ length: 7 }, (_, i) => { const b = new Batch(); for (let j = 0; j < 5; j++) b.ball(P.WHITE, 3 + R() * 2.4, 2 + R() * 1.2, 2.4, (j - 2) * 2.9, R() * 1.1 + (j === 2 ? 1 : 0), R(), { ol: 0, seg: 12 }); const m = new THREE.Mesh(b.geom(), this.cmat); m.position.set(-84 + i * 28, 20 + R() * 17, -84 - R() * 16); scene.add(m); return m; });
    this.paper = new THREE.Color(P.CREAM); this._rain(); this._puddles();
  }
  _rain() {
    const N = 520, p = [], c = [], idx = [], r = rng(9);
    for (let i = 0; i < N; i++) { const o = [r() * 26 - 13, r() * 13, r() * 26 - 13]; for (const q of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(...o); c.push(q[0], q[1], i / N); } const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); const U = (this.ru = { t: { value: 0 }, a: { value: 0 }, f: { value: new THREE.Vector3() }, col: { value: C(0x9CC4F2) } });
    this.rainM = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 q; uniform float t,a; uniform vec3 f; varying float v; void main(){ vec3 p=position; p.y=mod(p.y-t*(15.+q.z*5.),13.); p.x=mod(p.x-f.x+13.,26.)-13.+f.x+p.y*.06; p.z=mod(p.z-f.z+13.,26.)-13.+f.z; p.y+=q.y*.85; p.x+=q.y*.05; v=step(q.z,a); vec4 m=viewMatrix*vec4(p,1.); m.x+=q.x*.0016*-m.z*step(.0,1.); gl_Position=v>.5?projectionMatrix*m:vec4(9.,9.,9.,1.); }`,
      fragmentShader: `uniform vec3 col; void main(){ gl_FragColor=vec4(col,.62);
      #include <colorspace_fragment>
      }` })); this.rainM.frustumCulled = false; this.rainM.renderOrder = 6; this.scene.add(this.rainM);
    const p2 = [], c2 = [], i2 = []; for (let i = 0; i < 90; i++) { for (const q of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p2.push(r(), 0, r()); c2.push(q[0], q[1], r()); c2[c2.length - 1] = i / 90; } const b = i * 4; i2.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g2.setAttribute('q', new THREE.Float32BufferAttribute(c2, 3)); g2.setIndex(i2);
    this.splM = new THREE.Mesh(g2, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec3 q; uniform float t,a; uniform vec3 f; varying vec3 v; float h(float n){ return fract(sin(n*91.17)*4375.5); } void main(){ float c=t*2.6+q.z*17.3; float id=floor(c), k=fract(c); float s=q.z*90.; vec3 p=vec3(h(id+s*1.7)*20.-10.+floor(f.x), .05, h(id*1.3+s*2.9)*18.-10.+floor(f.z)); p.xz+=q.xy*(.04+k*.24); v=vec3(q.xy,k); gl_Position=q.z<a?projectionMatrix*viewMatrix*vec4(p,1.):vec4(9.,9.,9.,1.); }`,
      fragmentShader: `varying vec3 v; void main(){ float r=length(v.xy); float a=smoothstep(1.,.86,r)*smoothstep(.58,.74,r)*(1.-v.z); if(a<.02) discard; gl_FragColor=vec4(.85,.93,1.,a*.9); }` })); this.splM.frustumCulled = false; this.splM.renderOrder = 5; this.scene.add(this.splM);
  }
  _puddles() {
    const g = new THREE.CircleGeometry(1, 22).rotateX(-PI / 2), ink = new THREE.MeshBasicMaterial({ color: P.INK }); this.pmat = new THREE.MeshBasicMaterial({ color: P.WATER, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); ink.polygonOffset = true; ink.polygonOffsetFactor = -2;
    this.pud = [[-20, 1.2, .9], [-14.6, 2.4, .7], [-7, .6, 1.1], [-3.6, -6, .7], [1.4, 1.8, 1.2], [6.5, .4, .7], [12.4, 1.6, 1.1], [18.5, .3, .8], [-11, 6.6, 1.4], [4, 8, 1.2], [15, 6, 1.5], [22, 7.8, 1], [-22, 7, 1.1]].map(([x, z, r]) => { const o = new THREE.Group(), a = new THREE.Mesh(g, ink), b = new THREE.Mesh(g, this.pmat); a.scale.set(r * 1.5 + .05, 1, r * .72 + .05); b.scale.set(r * 1.5, 1, r * .72); a.position.y = .035; b.position.y = .045; o.add(a, b); o.position.set(x, z > 4 ? -.06 : 0, z); o.userData = { x, z, r }; o.visible = false; this.scene.add(o); return o; });
  }
  inPuddle(x, z) { if (this.wet < .4) return false; return this.pud.some((p) => { const u = p.userData; return ((x - u.x) / (u.r * 1.5)) ** 2 + ((z - u.z) / (u.r * .72)) ** 2 < this.wet; }); }
  thunder() { this.flash = 1; }
  update(dt, hour, focus, cam) {
    this.hour = hour; this.rain = damp(this.rain, this.rainTo, .5, dt); if (Math.abs(this.rain - this.rainTo) < .004) this.rain = this.rainTo;
    this.wet = clamp(this.wet + (this.rain > .15 ? dt * .06 : -dt * .012)); this.flash = Math.max(0, this.flash - dt * 2.2);
    let i = 0; while (i < KEY.length - 2 && hour >= KEY[i + 1].h) i++; const a = KEY[i], b = KEY[i + 1], k = smooth((hour - a.h) / (b.h - a.h)), M = (n) => a[n].clone().lerp(b[n], k), N = (n) => lerp(a[n], b[n], k);
    const rn = this.rain, day = smooth((hour - 5.2) / 1.4) * (1 - smooth((hour - 17.6) / 1.3)); this.night = 1 - smooth((hour - 5) / .9) * (1 - smooth((hour - 17.5) / 1));
    const lampOn = Math.max(this.night, rn * .55) * (1 - this.black); this.lampOn = lampOn;
    const grey = (c, v, q) => { const l = (c.r + c.g + c.b) / 3; return c.lerp(new THREE.Color(l * v, l * v * 1.04, l * v * 1.16), q); };
    const top = grey(M('top'), .62, rn * .85), hor = grey(M('hor'), .66, rn * .85), fl = this.flash > .55 || (this.flash > .2 && this.flash < .34) ? .8 : 0;
    if (fl) { top.lerp(C(0xffffff), .5); hor.lerp(C(0xffffff), .5); }
    const U = this.sky.material.uniforms, sa = (hour - 6) / 12 * PI; U.top.value.copy(top); U.hor.value.copy(hor); U.st.value = this.night * (1 - rn); U.t.value += dt; U.sunA.value = (hour > 5.4 && hour < 18.5 ? 1 : 0) * (1 - smooth(rn * 1.6));
    U.sd.value.set(-Math.cos(sa) * .62, Math.max(-.2, Math.sin(sa) * .42 + .03), -.78).normalize(); U.sc.value.set(hour > 16.6 ? 0xF9A14A : hour < 7 ? 0xFBC06A : 0xF7C548);
    const ma = ((hour + 6) % 24) / 12 * PI; U.md.value.set(-Math.cos(ma) * .5, .2 + Math.sin(ma) * .16, -.8).normalize();
    const paper = this.interior && this.interior.paper; this.sky.visible = !paper; for (const c of this.clouds) c.visible = !paper; this.scene.background = paper ? this.paper : null;
    this.sky.position.copy(cam.position); this.scene.fog.color.copy(hor); fogU.fogColor.value.copy(hor); this.scene.fog.near = lerp(34, 20, rn); this.scene.fog.far = lerp(120, 70, rn); fogU.fogNear.value = this.scene.fog.near + 12; fogU.fogFar.value = this.scene.fog.far;
    this.cmat.color.copy(hor).lerp(C(0xffffff), .72 * day * (1 - rn * .7) + .06); for (const c of this.clouds) { c.position.x += dt * (.5 + rn * 1.5); if (c.position.x > 95) c.position.x = -95; }
    // light: sun swings east -> west but always comes from the camera side so faces stay readable
    const L = this.sun, d = this.interior ? new THREE.Vector3(-4, 11, 9) : this.night > .6 ? new THREE.Vector3(7, 14, 9) : new THREE.Vector3(-Math.cos(sa) * 13, 5 + Math.sin(sa) * 11, 9);
    const sx = Math.round(focus.x * 3) / 3, sz = Math.round(focus.z * 3) / 3; L.target.position.set(sx, 0, sz - 1); L.position.copy(L.target.position).add(d.normalize().multiplyScalar(26));
    if (this.interior) { const q = this.interior, n = q.lamp ? 0 : this.night; L.color.set(0xFFF6E6); L.intensity = lerp(1.5, .5, n) * (q.dim ?? 1); this.hemi.color.set(q.lamp && this.night > .4 ? 0xFFE9C4 : 0xffffff); this.hemi.groundColor.set(0xE0CDB4); this.hemi.intensity = lerp(2.15, 1.0, n) * (q.dim ?? 1); }
    else { L.color.copy(M('sun')); L.intensity = N('si') * (1 - rn * .8) * (1 - this.black * .35 * this.night) + fl * 1.5; this.hemi.color.copy(grey(M('sky'), .95, rn * .7)); this.hemi.groundColor.copy(M('gnd')); this.hemi.intensity = N('fi') * (1 - rn * .16) * (1 - this.black * .3 * this.night) + fl * 1.6; }
    const LP = this.lampPos.map((q) => [Math.hypot(q.x - focus.x, q.z - focus.z), q]).sort((x, y) => x[0] - y[0]);
    this.lamps.forEach((l, j) => { const q = LP[j]; if (!q || this.interior) { l.intensity = 0; return; } const on = q[1].candle ? this.black * this.night * (.85 + .15 * Math.sin(U.t.value * 11 + j)) : lampOn; l.position.set(q[1].x, q[1].y, q[1].z); l.color.set(q[1].c || 0xFFC46B); l.intensity = on * (q[1].p || 9) * clamp((16 - q[0]) / 5); });
    this.hero.position.set(focus.x + 1.2, 2.6, focus.z + 3.4); this.hero.intensity = this.interior ? 0 : this.night * 4; this.ru.t.value += dt; this.ru.a.value = this.interior ? 0 : rn; this.ru.f.value.copy(focus); this.rainM.visible = this.splM.visible = rn > .02 && !this.interior; this.ru.col.value.set(this.night > .5 ? 0x7C97C8 : 0xA9CDEE);
    for (const p of this.pud) { const s = smooth(this.wet * 1.3 - .1); p.visible = s > .02 && !this.noPuddle; p.scale.set(s, 1, s); } this.pmat.color.copy(hor).lerp(C(P.WATER), .55);
  }
}
export const glowTex = () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,205,120,.75)'); g.addColorStop(.5, 'rgba(255,190,100,.28)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
