// Geometry batching + the "kit" look: flat toon colour with thick ink outlines (inverted hull).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PI } from './util.js';

export const P = {
  CREAM: 0xF5F0E8, INK: 0x1E1E24, RED: 0xE0232E, TEAL: 0x1F9E8F, YEL: 0xF7C548, BLUE: 0x3F6FD8, WHITE: 0xFFFFFF,
  SKIN: 0xEDB486, HAIR: 0x3A2A22, PINK: 0xF49AB0, GREY: 0x8C8A88, NAVY: 0x34405E, WOOD: 0xB98255, WOOD2: 0xD09A6B, WOOD3: 0x8A5A35,
  OFFICE: 0xDCE8F7, PURPLE: 0x6C5BB5, GRASS: 0x8CC884, LEAF: 0x5DA866, LEAF2: 0x4E9C5E, TILE: 0xD5ECE9, WATER: 0x8CC8F5, STEEL: 0xB9C2CC, SLATE: 0x5B6272,
};
const grad = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 110, 200, 255, 255]), 8, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
export const toonMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
export const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
export const fogU = { fogColor: { value: new THREE.Color() }, fogNear: { value: 30 }, fogFar: { value: 120 }, uW: { value: 0.026 } };
export const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: fogU,
  vertexShader: `attribute vec3 outl; uniform float uW; varying float vD;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalMatrix*outl; vD = -mv.z;
      mv.xyz += n*uW*clamp(vD*.1,.35,2.6); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 fogColor; uniform float fogNear, fogFar; varying float vD;
    void main(){ gl_FragColor = vec4(mix(vec3(.0125,.0125,.0176), fogColor, smoothstep(fogNear,fogFar,vD)),1.);
    #include <colorspace_fragment>
    }`,
});

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color();
export function mat(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
}
const cache = {};
const unit = (k, f) => cache[k] || (cache[k] = f());
// group vertices that share a position, remember the distinct face normals there
function prep(g) {
  if (g.userData.grp) return g.userData.grp;
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), of = [], groups = [];
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3);
    let gi = map.get(k); if (gi === undefined) { gi = groups.length; groups.push([]); map.set(k, gi); }
    of.push(gi); const L = groups[gi], a = [n.getX(i), n.getY(i), n.getZ(i)];
    if (!L.some((b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > .98)) L.push(a);
  }
  return (g.userData.grp = { of, groups });
}
export class Batch {
  constructor() { this.p = []; this.n = []; this.o = []; this.c = []; this.i = []; this.M = null; }
  at(m, fn) { const old = this.M; this.M = old ? old.clone().multiply(m) : m; fn(this); this.M = old; return this; }
  geo(g, color, m, ol = 1) {
    m = m || mat(); if (this.M) m = this.M.clone().multiply(m);
    const P_ = g.attributes.position, N = g.attributes.normal, base = this.p.length / 3, nm = new THREE.Matrix3().getNormalMatrix(m), { of, groups } = prep(g);
    const on = groups.map((L) => {
      const T = L.map((a) => new THREE.Vector3(...a).applyMatrix3(nm).normalize()), s = new THREE.Vector3(); T.forEach((t) => s.add(t));
      if (s.lengthSq() < 1e-6) return s.copy(T[0]); s.normalize();
      let d = 1; T.forEach((t) => (d = Math.min(d, t.dot(s)))); return s.multiplyScalar(ol / Math.max(.56, d));
    });
    _c.set(color); const r = _c.r, gg = _c.g, b = _c.b, flip = m.determinant() < 0;
    for (let i = 0; i < P_.count; i++) {
      _v.fromBufferAttribute(P_, i).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(_v.x, _v.y, _v.z);
      const o = on[of[i]]; this.o.push(o.x, o.y, o.z); this.c.push(r, gg, b);
    }
    const I = g.index, cnt = I ? I.count : P_.count;
    for (let i = 0; i < cnt; i += 3) { const a = I ? I.getX(i) : i, b_ = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; if (flip) this.i.push(base + a, base + c, base + b_); else this.i.push(base + a, base + b_, base + c); }
    return this;
  }
  // y is the BOTTOM for box/rbox/cyl/cone, centre for ball
  box(c, w, h, d, x = 0, y = 0, z = 0, o = {}) { return this.geo(unit('box', () => new THREE.BoxGeometry(1, 1, 1)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, w, h, d), o.ol); }
  rbox(c, w, h, d, r, x = 0, y = 0, z = 0, o = {}) { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); return this.geo(unit(['rb', w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz), o.ol); }
  cyl(c, rt, rb, h, x = 0, y = 0, z = 0, o = {}) { const s = o.seg || 14, k = rt / Math.max(rb, 1e-4); return this.geo(unit(`cy${k.toFixed(3)},${s}`, () => new THREE.CylinderGeometry(k, 1, 1, s)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, rb, h, rb * (o.dz || 1)), o.ol); }
  cone(c, r, h, x, y, z, o = {}) { return this.geo(unit('co' + (o.seg || 12), () => new THREE.ConeGeometry(1, 1, o.seg || 12)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, r, h, r * (o.dz || 1)), o.ol); }
  ball(c, rx, ry, rz, x = 0, y = 0, z = 0, o = {}) { return this.geo(unit('sp' + (o.seg || 14), () => new THREE.SphereGeometry(1, o.seg || 14, Math.round((o.seg || 14) * .7))), c, mat(x, y, z, o.rx, o.ry, o.rz, rx, ry, rz), o.ol); }
  torus(c, r, t, x, y, z, o = {}) { return this.geo(unit(`to${(t / r).toFixed(3)},${o.arc || 0}`, () => new THREE.TorusGeometry(1, t / r, 7, 18, o.arc || PI * 2)), c, mat(x, y, z, o.rx, o.ry, o.rz, r, r, r), o.ol); }
  tube(c, pts, r, o = {}) { const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))) : new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])); return this.geo(new THREE.TubeGeometry(cv, o.n || (pts.length > 2 ? 10 : 1), r, o.seg || 6), c, null, o.ol); }
  ext(c, pts, d, m, o = {}) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); return this.geo(g, c, m, o.ol); }
  disc(c, rx, rz, x, y, z, o = {}) { return this.geo(unit('disc', () => new THREE.CircleGeometry(1, 20).rotateX(-PI / 2)), c, mat(x, y, z, o.rx, o.ry, o.rz, rx, 1, rz), o.ol ?? 0); }
  // surface of revolution; rows {y,r,c} colour applies to strip i..i+1; a0..a1 measured from +z (front)
  lathe(rows, seg = 22, dep = 1, a0 = 0, a1 = PI * 2, o = {}) {
    const m = this.M, nm = m && new THREE.Matrix3().getNormalMatrix(m), nr = rows.map((_, i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)], dy = b.y - a.y, dr = b.r - a.r, l = Math.hypot(dy, dr) || 1; return [dy / l, -dr / l]; });
    for (let i = 0; i < rows.length - 1; i++) {
      const base = this.p.length / 3; _c.set(rows[i].c); const { r, g, b } = _c;
      for (const j of [i, i + 1]) for (let s = 0; s <= seg; s++) {
        const a = a0 + (a1 - a0) * s / seg, sn = Math.sin(a), cs = Math.cos(a);
        _v.set(rows[j].r * sn, rows[j].y, rows[j].r * cs * dep); if (m) _v.applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z);
        _v.set(nr[j][0] * sn, nr[j][1], nr[j][0] * cs / dep).normalize(); if (nm) _v.applyMatrix3(nm).normalize(); this.n.push(_v.x, _v.y, _v.z);
        const w = o.ol ?? 1; this.o.push(_v.x * w, _v.y * w, _v.z * w); this.c.push(r, g, b);
      }
      for (let s = 0; s < seg; s++) { const a = base + s, d = a + seg + 1; this.i.push(a, a + 1, d + 1, a, d + 1, d); }
    }
    return this;
  }
  geom() {
    const g = new THREE.BufferGeometry(), f = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    f('position', this.p); f('normal', this.n); f('outl', this.o); f('color', this.c);
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    return g;
  }
  mesh({ cast = true, receive = true, ink = true } = {}) { return inked(this.geom(), cast, receive, ink); }
}
export function inked(g, cast = true, receive = true, ink = true) {
  const m = new THREE.Mesh(g, toonMat); m.castShadow = cast; m.receiveShadow = receive;
  if (ink) { const o = new THREE.Mesh(g, inkMat); m.add(o); m.ink = o; }
  return m;
}
export const make = (fn, o) => { const b = new Batch(); fn(b); return b.mesh(o); };

export const FONT = '"Poppins","Nunito","Baloo 2",ui-rounded,"SF Pro Rounded",system-ui,"Segoe UI",Roboto,sans-serif';
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const css = (h) => '#' + h.toString(16).padStart(6, '0');
// painted sign: lines = [[text,size,color],...] size relative to height
export function sign(w, h, lines, o = {}) {
  const S = 128, W = Math.round(w * S), H = Math.round(h * S);
  const tex = canvasTex(W, H, (x) => {
    x.fillStyle = css(o.bg ?? P.WHITE); x.fillRect(0, 0, W, H);
    if (o.band) { x.fillStyle = css(o.band); x.fillRect(0, 0, W, H * (o.bandH || .3)); }
    if (o.paint) o.paint(x, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const tot = lines.reduce((a, l) => a + l[1] * 1.12, 0); let y = H * (o.y0 ?? (1 - tot) / 2);
    for (const [t, s, c] of lines) {
      let f = s * H; x.font = `800 ${f}px ${FONT}`; const m = x.measureText(t).width; if (m > W * .92) { f *= W * .92 / m; x.font = `800 ${f}px ${FONT}`; }
      x.fillStyle = css(c ?? P.INK); x.fillText(t, W / 2, y + s * H * .58); y += s * H * 1.12;
    }
    if (o.border !== 0) { x.strokeStyle = css(P.INK); x.lineWidth = o.border || 7; x.strokeRect(2, 2, W - 4, H - 4); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: tex })); m.receiveShadow = true; return m;
}
