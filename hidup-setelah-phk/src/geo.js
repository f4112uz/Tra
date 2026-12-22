// Geometry batching. A Batch collects primitives, each with a colour and a material kind, into one mesh.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PI, TAU } from './util.js';
import { KIND, uber, cityMat, twoMat } from './mat.js';

export const P = {
  CREAM: 0xF5F0E8, INK: 0x1E1E24, RED: 0xD8242F, TEAL: 0x1A8C80, YEL: 0xF2B735, BLUE: 0x2F5FC4, WHITE: 0xF4F1EA,
  SKIN: 0xE0A072, HAIR: 0x2E211B, PINK: 0xF08CA4, GREY: 0x8C8A88, NAVY: 0x2C3858, WOOD: 0xA8744A, WOOD2: 0xC08A58, WOOD3: 0x7A4E2E,
  OFFICE: 0xCBDCF2, PURPLE: 0x5E4DAA, GRASS: 0x6E9E4E, LEAF: 0x4E8C3E, LEAF2: 0x3A7336, TILE: 0xD5ECE9, WATER: 0x8CC8F5, STEEL: 0xB9C2CC, SLATE: 0x4A505E,
};
const AUTO = new Map([[P.WOOD, 'wood'], [P.WOOD2, 'wood'], [P.WOOD3, 'wood'], [0xA0714A, 'bark'], [0x8A5A35, 'bark'], [P.STEEL, 'metal'], [P.SLATE, 'metal'], [P.LEAF, 'leaf'], [P.LEAF2, 'leaf'], [0x7CC070, 'leaf'], [0x9DB36A, 'leaf'], [P.GRASS, 'grass'], [P.INK, 'rubber'], [P.SKIN, 'skin'], [P.HAIR, 'hair']]);
for (const c of [0xF4E2C2, 0x2F8F86, 0xF6EAD0, 0xF3C6D3, 0xF6D58A, 0xCFE6C8, 0x5E9A62, 0xF5E9D2, 0xEFE0C6, 0xF0EBE0]) AUTO.set(c, 'wall'); for (const c of [0xD8CDBB, 0xB9AE9C, 0xE6DCCB]) AUTO.set(c, 'tile'); for (const c of [0xC9A24E, 0xD9B04C, 0xC9973A]) AUTO.set(c, 'wood'); for (const c of [0x6FAE55, 0x3B8049]) AUTO.set(c, 'leaf'); for (const c of [0x9FD07E, 0x86BF6A, 0xD9BE94]) AUTO.set(c, 'grass');
export const ROOFS = [0xB4482F, 0xA03F28, 0xBE6438, 0x8E4530]; for (const c of ROOFS) AUTO.set(c, 'roof');

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color(), _n3 = new THREE.Matrix3();
export function mat(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { return new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)); }
const cache = {}, unit = (k, f) => cache[k] || (cache[k] = f()), cols = new Map();
const lin = (c) => { let v = cols.get(c); if (!v) { _c.set(c); cols.set(c, (v = [_c.r, _c.g, _c.b].map((q) => Math.round(Math.min(1, q) * 255)))); } return v; };
export class Batch {
  constructor(kind) { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.M = null; this.kind = kind || null; this.auto = null; this.lod = 1; }
  sg(n, m) { return this.lod === 1 ? n : Math.max(m, Math.round(n * this.lod)); }
  use(k) { this.kind = k; return this; }
  mt(color, k) { return KIND[k || (this.auto && this.auto(color)) || this.kind || AUTO.get(color) || 'plain']; }
  at(m, fn) { const old = this.M; this.M = old ? old.clone().multiply(m) : m; fn(this); this.M = old; return this; }
  geo(g, color, m, k) {
    m = m || mat(); if (this.M) m = this.M.clone().multiply(m); const P_ = g.attributes.position, N = g.attributes.normal, base = this.p.length / 3, nm = _n3.getNormalMatrix(m), [r, gg, b] = lin(color), T = Array.isArray(k) ? k : k === 'copy' ? [0, 0, 0] : this.mt(color, k), t0 = T[0] * 255, t1 = T[1] * 255, t2 = T[2], flip = m.determinant() < 0;
    for (let i = 0; i < P_.count; i++) { _v.fromBufferAttribute(P_, i).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(r, gg, b); this.m.push(t0, t1, t2); }
    if (k === 'copy') { const c = g.attributes.color, q = g.attributes.mt, o = base * 3; for (let i = 0; i < P_.count * 3; i++) { this.c[o + i] = c.array[i]; this.m[o + i] = q.array[i]; } }
    const I = g.index, cnt = I ? I.count : P_.count; for (let i = 0; i < cnt; i += 3) { const a = I ? I.getX(i) : i, b_ = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; if (flip) this.i.push(base + a, base + c, base + b_); else this.i.push(base + a, base + b_, base + c); } return this;
  }
  // y is the BOTTOM for box/rbox/cyl/cone, centre for ball
  box(c, w, h, d, x = 0, y = 0, z = 0, o = {}) { return this.geo(unit('box', () => new THREE.BoxGeometry(1, 1, 1)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, w, h, d), o.k); }
  rbox(c, w, h, d, r, x = 0, y = 0, z = 0, o = {}) { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); if (this.lod < .6) return this.box(c, w, h, d, x, y, z, o); return this.geo(unit(['rb', w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz), o.k); }
  cyl(c, rt, rb, h, x = 0, y = 0, z = 0, o = {}) { const s = this.sg(o.seg || 12, 5), k = rt / Math.max(rb, 1e-4); return this.geo(unit(`cy${k.toFixed(3)},${s}`, () => new THREE.CylinderGeometry(k, 1, 1, s)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, rb, h, rb * (o.dz || 1)), o.k); }
  cone(c, r, h, x, y, z, o = {}) { return this.geo(unit('co' + (o.seg || 12), () => new THREE.ConeGeometry(1, 1, o.seg || 12)), c, mat(x, y + h / 2, z, o.rx, o.ry, o.rz, r, h, r * (o.dz || 1)), o.k); }
  ball(c, rx, ry, rz, x = 0, y = 0, z = 0, o = {}) { return this.geo(unit('sp' + this.sg(o.seg || 14, 5), () => { const q = this.sg(o.seg || 14, 5); return new THREE.SphereGeometry(1, q, Math.max(4, Math.round(q * .7))); }), c, mat(x, y, z, o.rx, o.ry, o.rz, rx, ry, rz), o.k); }
  torus(c, r, t, x, y, z, o = {}) { return this.geo(unit(`to${(t / r).toFixed(3)},${o.arc || 0},${this.sg(o.seg || 20, 8)},${this.lod}`, () => new THREE.TorusGeometry(1, t / r, this.sg(8, 4), this.sg(o.seg || 20, 8), o.arc || PI * 2)), c, mat(x, y, z, o.rx, o.ry, o.rz, r, r, r), o.k); }
  tube(c, pts, r, o = {}) { const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))) : new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])); return this.geo(new THREE.TubeGeometry(cv, pts.length > 2 ? this.sg(o.n || 10, 3) : 1, r, this.sg(o.seg || 6, 4)), c, null, o.k); }
  ext(c, pts, d, m, o = {}) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!o.bev, bevelSize: o.bev || 0, bevelThickness: o.bev || 0, bevelSegments: 2 }); return this.geo(g, c, m, o.k); }
  disc(c, rx, rz, x, y, z, o = {}) { return this.geo(unit('disc', () => new THREE.CircleGeometry(1, 20).rotateX(-PI / 2)), c, mat(x, y, z, o.rx, o.ry, o.rz, rx, 1, rz), o.k); }
  quad(c, w, d, x, y, z, o = {}) { return this.geo(unit('quad', () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)), c, mat(x, y, z, o.rx, o.ry, o.rz, w, 1, d), o.k); }
  tri(c, pts, k) { const b = this.p.length / 3, T = this.mt(c, k), [r, g, bl] = lin(c), v = pts.map((p) => { const q = new THREE.Vector3(...p); return this.M ? q.applyMatrix4(this.M) : q; }); const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); v.forEach((q) => { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(r, g, bl); this.m.push(T[0] * 255, T[1] * 255, T[2]); }); for (let i = 1; i < v.length - 1; i++) this.i.push(b, b + i, b + i + 1); return this; }
  // smooth skin through cross-sections along z: [z, halfWidth, yBottom, yTop, squareness] – car bodies, boats
  loft(c, S, o = {}) {
    const N = this.sg(o.n || 20, 10), g = new THREE.BufferGeometry(), p = [], ix = [], se = (v, e) => Math.sign(v) * Math.abs(v) ** e; S.forEach(([z, w, y0, y1, e = .45, top = 1]) => { for (let i = 0; i < N; i++) { const a = i * TAU / N + PI / N, s = se(Math.sin(a), e), q = se(Math.cos(a), e), ww = w * (s > 0 ? top + (1 - top) * (1 - s) : 1); p.push(q * ww, (y0 + y1) / 2 + s * (y1 - y0) / 2, z); } });
    for (let r = 0; r < S.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; ix.push(a, b, b + N, a, b + N, a + N); } for (const [r, f] of [[0, 1], [S.length - 1, 0]]) { const m = p.length / 3; p.push(0, (S[r][2] + S[r][3]) / 2, S[r][0]); for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; f ? ix.push(m, b, a) : ix.push(m, a, b); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return this.geo(g, c, null, o.k);
  }
  // surface of revolution; rows {y,r,c} colour applies to strip i..i+1; a0..a1 measured from +z (front)
  lathe(rows, seg = 28, dep = 1, a0 = 0, a1 = PI * 2, o = {}) {
    const m = this.M, nm = m && new THREE.Matrix3().getNormalMatrix(m), nr = rows.map((_, i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)], dy = b.y - a.y, dr = b.r - a.r, l = Math.hypot(dy, dr) || 1; return [dy / l, -dr / l]; });
    for (let i = 0; i < rows.length - 1; i++) {
      const base = this.p.length / 3, [r, g, b] = lin(rows[i].c), T = this.mt(rows[i].c, rows[i].k || o.k);
      for (const j of [i, i + 1]) for (let s = 0; s <= seg; s++) { const a = a0 + (a1 - a0) * s / seg, sn = Math.sin(a), cs = Math.cos(a); _v.set(rows[j].r * sn, rows[j].y, rows[j].r * cs * dep); if (m) _v.applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z); _v.set(nr[j][0] * sn, nr[j][1], nr[j][0] * cs / dep).normalize(); if (nm) _v.applyMatrix3(nm).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(r, g, b); this.m.push(T[0] * 255, T[1] * 255, T[2]); }
      for (let s = 0; s < seg; s++) { const a = base + s, d = a + seg + 1; this.i.push(a, a + 1, d + 1, a, d + 1, d); }
    } return this;
  }
  geom() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.c), 3, true)); g.setAttribute('mt', new THREE.BufferAttribute(new Uint8Array(this.m), 3)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  }
  mesh({ cast = true, receive = true, two = false } = {}) { return solid(this.geom(), cast, receive, two); }
}
export function solid(g, cast = true, receive = true, two = false) { const m = new THREE.Mesh(g, two ? twoMat : cityMat); m.castShadow = cast; m.receiveShadow = receive; return m; }
export const make = (fn, o) => { const b = new Batch(); fn(b); return b.mesh(o); };
export const toon = (o = {}) => uber({ fix: KIND.plain, ...o });

export const FONT = '"Poppins","Nunito",system-ui,"Segoe UI",Roboto,sans-serif', COND = '"Avenir Next Condensed","HelveticaNeue-CondensedBlack","Roboto Condensed","sans-serif-condensed","Arial Narrow",Impact,system-ui,sans-serif';
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const css = (h) => '#' + h.toString(16).padStart(6, '0');

// ---- every painted sign in town lives in one atlas ----------------------------------------------
const AW = 2048, AH = 2688, atlas = { c: null, y: 0, sh: [], seen: new Map() }, S_ = 78; let signMat, neonMat;
function slot(W, H) {
  if (!atlas.c) { atlas.c = document.createElement('canvas'); atlas.c.width = AW; atlas.c.height = AH; atlas.g = atlas.c.getContext('2d'); atlas.t = new THREE.CanvasTexture(atlas.c); atlas.t.colorSpace = THREE.SRGBColorSpace; atlas.t.anisotropy = 8; signMat = uber({ map: atlas.t, fix: [.55, 0, 21] }); neonMat = uber({ map: atlas.t, fix: [.5, 0, 22] }); }
  let b = null; for (const s of atlas.sh) if (s.h >= H + 4 && s.h < H * 1.35 + 12 && s.x + W + 4 <= AW && (!b || s.h < b.h)) b = s; if (!b) { b = { x: 0, y: atlas.y, h: Math.ceil((H + 4) / 8) * 8 }; atlas.y += b.h; atlas.sh.push(b); if (atlas.y > AH) { console.warn('sign atlas full'); b.y = 0; } } const r = [b.x + 2, b.y + 2]; b.x += W + 4; return r;
}
export const atlasUse = () => atlas.y;
// painted sign: lines = [[text,size,color],...] size relative to height
export function paint(w, h, lines, o = {}) {
  const ck = JSON.stringify([w, h, lines, o.bg, o.bg2, o.res, o.glow]); if (!o.paint && atlas.seen.has(ck)) return atlas.seen.get(ck); const s = Math.min(o.res || S_, 760 / w), W = Math.round(w * s), H = Math.round(h * s), [ax, ay] = slot(W, H), x = atlas.g; if (!x.setTransform) return [0, 0, 1, 1]; x.save(); x.translate(ax, ay); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.fillStyle = css(o.bg ?? P.WHITE); x.fillRect(0, 0, W, H); if (o.bg2) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, css(o.bg)); g.addColorStop(1, css(o.bg2)); x.fillStyle = g; x.fillRect(0, 0, W, H); } if (o.band) { x.fillStyle = css(o.band); x.fillRect(0, 0, W, H * (o.bandH || .3)); } if (o.paint) o.paint(x, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle'; const F = o.font || COND, tot = lines.reduce((a, l) => a + l[1] * 1.12, 0); let y = H * (o.y0 ?? (1 - tot) / 2); for (const [t, z, c] of lines) { let f = z * H; x.font = `800 ${f}px ${F}`; const m = x.measureText(t).width; if (m > W * .92) { f *= W * .92 / m; x.font = `800 ${f}px ${F}`; } x.fillStyle = css(c ?? P.INK); if (o.glow) { x.shadowColor = css(c ?? P.INK); x.shadowBlur = f * .25; } x.fillText(t, W / 2, y + z * H * .58); x.shadowBlur = 0; y += z * H * 1.12; }
  if (o.border !== 0) { x.strokeStyle = 'rgba(20,20,26,.55)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, W - 3, H - 3); } if (!o.clean) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,40,20,.0)'); g.addColorStop(1, 'rgba(60,40,20,.22)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.restore(); atlas.t.needsUpdate = true; const uv = [ax / AW, 1 - (ay + H) / AH, (ax + W) / AW, 1 - ay / AH]; atlas.seen.set(ck, uv); return uv;
}
const fixUV = (g, [u0, v0, u1, v1]) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) > .5 ? u1 : u0, a.getY(i) > .5 ? v1 : v0); return g; };
export function sign(w, h, lines, o = {}) { const r = paint(w, h, lines, o), m = new THREE.Mesh(fixUV(new THREE.PlaneGeometry(w, h), r), o.neon ? neonMat : signMat); m.receiveShadow = true; return m; }
export class Signs { // many signs, one draw call
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  add(w, h, lines, x, y, z, ry, o = {}) { const [u0, v0, u1, v1] = o.uv || paint(w, h, lines, o), b = this.p.length / 3, c = Math.cos(ry), s = Math.sin(ry); for (const [a, d, u, v] of [[-.5, -.5, u0, v0], [.5, -.5, u1, v0], [.5, .5, u1, v1], [-.5, .5, u0, v1]]) { this.p.push(x + a * w * c, y + d * h, z - a * w * s); this.n.push(s, 0, c); this.u.push(u, v); } this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); return [u0, v0, u1, v1]; }
  mesh(neon) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); if (!atlas.c) slot(4, 4); const m = new THREE.Mesh(g, neon ? neonMat : signMat); m.receiveShadow = true; return m; }
}
