// Fudufada & friends. Body curve, proportions, colours and the face drawing are ported 1:1 from the
// character kit (lib_e2.py): a bullet-shaped body, no neck, the face sits directly on the torso.
import * as THREE from 'three';
import { Batch, P, mat, toonMat, toon, inkMat, inked, css } from './geo.js';
import { PI, TAU, clamp, lerp, damp, rng, angDiff } from './util.js';

export const K = 1 / 320, DEP = .82; // kit pixels -> world units, body depth
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const PROF = [];
for (let i = 0; i <= 5; i++) { const t = .5 - i * .1; PROF.push([bez(120, 62, 62, 120, t), bez(138, 134, -134, -138, t)]); }
for (let i = 1; i <= 8; i++) { const t = i / 8; PROF.push([bez(120, 250, 330, 410, t), bez(138, 142, 128, 122, t)]); }
for (let i = 1; i <= 9; i++) { const t = i / 9; PROF.push([bez(410, 505, 550, 550, t), bez(122, 114, 62, 0, t)]); }
export function rAt(y) { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, b] = [PROF[i - 1], PROF[i]]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0] || 1))); } return 0; }
const surf = (x, y, k = 1) => { const r = rAt(y) * k; return DEP * Math.sqrt(Math.max(0, r * r - x * x)); };

function bodyRows(y0, y1, k, colAt, extra = []) {
  const ys = new Set([y0, y1, ...extra]); PROF.forEach(([y]) => y > y0 && y < y1 && ys.add(y));
  return [...ys].sort((a, b) => a - b).map((y) => ({ y: y * K, r: rAt(y) * k * K, c: colAt(y) }));
}
// flat polygon wrapped onto the belly (tie, heart, buttons, flowers)
function onBelly(b, pts, c, lift = 3, k = 1) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])))), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * K, y * K, (surf(x, y, k) + lift) * K); }
  g.computeVertexNormals(); b.geo(g, c, null, 0);
}
const ngon = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i * TAU / n), y + ry * Math.sin(i * TAU / n)]);
const grow = (pts, d) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * d, y + (y - cy) / l * d]; }); };
const inkBelly = (b, pts, c, lift = 3, w = 6) => { onBelly(b, grow(pts, w), P.INK, lift); onBelly(b, pts, c, lift + 2.5); };
function patch(b, rows, c, lift) { // rows [y, halfwidth]
  const N = 10, p = [], idx = [];
  rows.forEach(([y, h]) => { for (let i = 0; i <= N; i++) { const x = -h + 2 * h * i / N; p.push(x * K, y * K, (surf(x, y) + lift) * K); } });
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, d = a + N + 1; idx.push(a, d + 1, d, a, a + 1, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); b.geo(g, c, null, 0);
}
const HEART = Array.from({ length: 24 }, (_, i) => { const t = i * TAU / 24; return [2.3 * 16 * Math.sin(t) ** 3, 160 + 2.3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });

function buildBody(s) {
  const b = new Batch(), sh = s.shirt, pa = s.dress ? sh : (s.pants ?? P.NAVY), sk = s.skin, NECK = s.hijab ? 252 : 284;
  const top = s.hijab ?? sk;
  b.lathe([
    ...bodyRows(77, 148, 1, () => pa), ...(s.dress ? [] : [{ y: 148 * K, r: rAt(148) * 1.012 * K, c: P.INK }, { y: 154 * K, r: rAt(154) * 1.012 * K, c: P.INK }]),
    ...bodyRows(155, NECK - 4, 1.015, () => sh), { y: (NECK - 3) * K, r: rAt(NECK) * 1.03 * K, c: P.INK }, { y: (NECK + 3) * K, r: rAt(NECK) * 1.03 * K, c: P.INK },
    ...bodyRows(NECK + 4, 550, s.hijab ? 1.02 : 1, () => top),
  ], 24, DEP);
  if (s.sarung) b.lathe([[38, .5, 0], [40, 1, 0], [58, 1.02, 1], [70, 1.03, 0], [92, 1.05, 1], [104, 1.05, 0], [126, 1.05, 1], [138, 1.05, 0], [152, 1.03, 0]].map(([y, k, i]) => ({ y: y * K, r: (y > 120 ? rAt(y) : 138) * k * K, c: i ? s.sarung[1] : s.sarung[0] })), 24, DEP);
  if (s.sarung) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2; b.box(s.sarung[2], 7 * K, 104 * K, 5 * K, Math.sin(a) * 142.5 * K, 44 * K, Math.cos(a) * 142.5 * DEP * K, { ry: a, ol: 0 }); }
  b.ball(s.nose ?? new THREE.Color(sk).lerp(new THREE.Color(0xD9694F), .35).getHex(), 23 * K, 19 * K, 20 * K, 0, 396 * K, (surf(0, 396) + 8) * K, { ol: .7 });
  const cap = (c, k, y, tilt, o = {}) => b.at(mat(0, y * K, 0, tilt), () => b.lathe(PROF.filter(([q]) => q >= y).map(([q, r]) => ({ y: (q - y) * K * (o.sy || 1), r: Math.max(r * k, 0) * K, c })), 22, DEP * 1.04));
  if (s.hair === 'bun') { b.ball(s.hc, 56 * K, 50 * K, 50 * K, 0, 585 * K, -14 * K); cap(s.hc, 1.075, 450, -.34); }
  if (s.hair === 'short') cap(s.hc, 1.075, 462, -.3);
  if (s.hair === 'spike') { cap(s.hc, 1.045, 470, -.28); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; b.cone(s.hc, 20 * K, 60 * K, Math.sin(a) * 46 * K, 528 * K, Math.cos(a) * 38 * K, { rz: -Math.sin(a) * .5, rx: Math.cos(a) * .5, seg: 6, ol: .6 }); } }
  if (s.hair === 'bob') { cap(s.hc, 1.1, 452, -.3, { sy: 1.12 }); b.lathe([[288, 1.08], [300, 1.24], [360, 1.27], [430, 1.24], [500, 1.16], [548, .8]].map(([y, k]) => ({ y: y * K, r: Math.max(rAt(Math.min(y, 505)), 60) * k * K, c: s.hc })), 20, DEP * 1.08, 1.02, TAU - 1.02); }
  if (s.hair === 'pony') { cap(s.hc, 1.08, 452, -.34); b.ball(s.hc, 34 * K, 62 * K, 34 * K, 0, 470 * K, -128 * K, { rx: .3 }); b.ball(P.PINK, 22 * K, 14 * K, 20 * K, 0, 522 * K, -112 * K); }
  if (s.curlers) for (const [x, y, z] of [[-74, 512, 52], [0, 548, 44], [74, 512, 52]]) { b.cyl(P.PINK, 24 * K, 24 * K, 66 * K, x * K, (y - 33) * K, z * K, { rz: PI / 2, seg: 10 }); for (const q of [-14, 14]) b.cyl(P.INK, 25 * K, 25 * K, 4 * K, (x + q) * K, (y - 2) * K, z * K, { rz: PI / 2, seg: 10, ol: 0 }); }
  if (s.hijab) { b.ball(s.hijab, 108 * K, 40 * K, 84 * K, 0, 262 * K, 14 * K); b.ball(s.hijab, 20 * K, 16 * K, 14 * K, 40 * K, 268 * K, 96 * K); }
  if (s.peci) b.lathe([[500, 98], [502, 103], [560, 93], [566, 86], [568, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: 0x24242C })), 22, DEP);
  if (s.helmet) { b.lathe([[455, 134], [470, 139], [500, 138], [545, 118], [580, 78], [596, 30], [598, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: y === 470 ? P.WHITE : s.helmet })), 22, .92); b.lathe([[345, 128], [350, 138], [420, 141], [456, 138]].map(([y, r]) => ({ y: y * K, r: r * K, c: s.helmet })), 18, .92, 1.0, TAU - 1.0); }
  if (s.scap) { b.lathe([[500, 104], [502, 107], [540, 92], [566, 54], [574, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: s.scap })), 20, DEP * 1.05); b.ball(s.scap, 74 * K, 7 * K, 62 * K, 0, 506 * K, 92 * K, { rx: .16 }); onBelly(b, ngon(0, 528, 15), P.YEL, 14, 1.04); }
  if (s.band) b.lathe([[492, 1.02], [493, 1.055], [518, 1.055], [519, 1.02]].map(([y, k]) => ({ y: y * K, r: rAt(y) * k * K, c: P.RED })), 22, DEP);
  if (s.tie) { inkBelly(b, [[-26, 278], [26, 278], [15, 248], [-15, 248]], P.RED, 5); inkBelly(b, [[-14, 247], [14, 247], [27, 174], [0, 148], [-27, 174]], P.RED, 5); }
  if (s.apron) { const R = [[104, 100], [124, 101], [150, 103], [188, 104], [192, 74], [230, 68], [268, 62]]; patch(b, R.map(([y, h], i) => [y + (i === 0 ? -5 : i === 6 ? 5 : 0), h + 6]), P.INK, 7); patch(b, R, P.PINK, 10); onBelly(b, grow(HEART, 4), P.INK, 12); onBelly(b, HEART, P.RED, 14); }
  if (s.buttons) for (const y of [180, 212, 244]) onBelly(b, ngon(0, y, 6), s.buttons, 5);
  if (s.flowers) for (const [x, y] of [[-70, 180], [0, 215], [70, 180], [-30, 130], [40, 130], [-95, 235], [95, 235]]) { for (let q = 0; q < 5; q++) onBelly(b, ngon(x + 9 * Math.cos(q * 1.26), y + 9 * Math.sin(q * 1.26), 7, 7, 8), P.WHITE, 4); onBelly(b, ngon(x, y, 5, 5, 8), P.YEL, 6); }
  if (s.batik) for (const [x, y] of [[-88, 180], [-50, 215], [0, 185], [50, 215], [88, 180], [-90, 248], [90, 248], [0, 245]]) { onBelly(b, [[x, y + 15], [x + 13, y], [x, y - 15], [x - 13, y]], s.batik, 4); onBelly(b, ngon(x, y, 4, 4, 8), s.shirt, 6); }
  if (s.stripe) { const y = 214; b.lathe([[y - 12, 1.03], [y - 11, 1.035], [y + 11, 1.035], [y + 12, 1.03]].map(([q, k]) => ({ y: q * K, r: rAt(q) * k * K, c: s.stripe })), 24, DEP); }
  if (s.pocket) { inkBelly(b, [[34, 246], [80, 246], [80, 212], [34, 212]], s.pocket, 4, 4); }
  if (s.jacket) { onBelly(b, [[-3, 282], [3, 282], [3, 154], [-3, 154]], P.INK, 6); inkBelly(b, [[30, 250], [86, 250], [86, 226], [30, 226]], P.WHITE, 5, 3); }
  return b;
}
function hairTuft(messy) {
  const b = new Batch(), T = messy ? [[-1.2, 80], [-.75, 70], [-.3, 104], [.1, 74], [.5, 98], [1.1, 84]] : [[-.75, 62], [-.3, 84], [.15, 78], [.6, 60]];
  T.forEach(([a, l], i) => {
    const x0 = a * 52, y0 = -Math.abs(a) * 9 - 6, z = (i % 2 ? 1 : -1) * 13, at = (t) => [bez(x0, x0 + a * 20, x0 + a * 40 + 14, x0 + a * 46 + 34, t) * K, bez(y0 - 8, y0 + l * .6, y0 + l * 1.05, y0 + l * .84, t) * K, z * (.6 + t * .6) * K];
    b.tube(P.HAIR, [0, .2, .4, .6, .8, 1].map(at), 8.5 * K, { n: 12, seg: 7, ol: .35 }); const e = at(1); b.ball(P.HAIR, 8.5 * K, 8.5 * K, 8.5 * K, ...e, { seg: 7, ol: .35 });
  });
  return b.mesh({ receive: false });
}

// ---- face (canvas port of face() in the kit) -------------------------------------------------
const FW = 260, FY0 = 165, FY1 = 548, FS = 1.45;
let faceGeo;
function faceGeometry() {
  if (faceGeo) return faceGeo; const p = [], uv = [], n = [], idx = [], A = 18, R = 20;
  for (let r = 0; r <= R; r++) for (let a = 0; a <= A; a++) {
    const y = lerp(FY0, FY1 - 6, r / R), th = lerp(-1.42, 1.42, a / A), rr = rAt(y) + 1.2, x = rr * Math.sin(th), z = rr * Math.cos(th) * DEP + 1.4;
    p.push(x * K, y * K, z * K); uv.push((x + FW / 2) / FW, (y - FY0) / (FY1 - FY0)); const v = new THREE.Vector3(Math.sin(th), .0, Math.cos(th) / DEP).normalize(); n.push(v.x, v.y, v.z);
  }
  for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) { const i = r * (A + 1) + a, d = i + A + 1; idx.push(i, i + 1, d + 1, i, d + 1, d); }
  faceGeo = new THREE.BufferGeometry(); faceGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); faceGeo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); faceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); faceGeo.setIndex(idx); return faceGeo;
}
const STUB = (() => { const r = rng(4); return Array.from({ length: 46 }, () => { const a = .12 + r() * 2.9, q = .72 + r() * .28; return [Math.cos(a) * 92 * q, 38 + Math.sin(a) * 82 * q]; }); })();
export function drawFace(x, f, s) { // origin between the eyes, y down, kit pixels
  const ink = css(P.INK), lip = css(s.brow ?? P.HAIR), E = (cx, cy, rx, ry, fill, w, st = ink) => { x.beginPath(); x.ellipse(cx, cy, Math.max(rx, .1), Math.max(ry, .1), 0, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { x.strokeStyle = st; x.lineWidth = w; x.stroke(); } };
  const A = (cx, cy, r, a, b, w, fill, st = ink) => { x.beginPath(); x.arc(cx, cy, r, a, b); if (fill) { x.closePath(); x.fillStyle = fill; x.fill(); } x.strokeStyle = st; x.lineWidth = w; x.stroke(); };
  x.lineCap = x.lineJoin = 'round';
  if (s.hijab !== undefined) E(0, 14, 104, 112, css(s.skin), 9);
  if (f.stubble) { x.fillStyle = 'rgb(115,84,69)'; for (const [a, b] of STUB) { x.beginPath(); x.arc(a, b, 2.6, 0, TAU); x.fill(); } }
  for (const d of [-1, 1]) {
    const cx = d * 46;
    if (f.eyes === 'closed' || f.blink) A(cx, -6, 24, .35, PI - .35, 8);
    else if (f.eyes === 'happy') A(cx, 12, 24, PI + .3, -.3, 9);
    else {
      const wide = f.eyes === 'wide', R = wide ? [46, 54] : [30, 34], pr = wide ? 8 : 13, low = f.eyes === 'half' || f.eyes === 'sad';
      E(cx, 0, R[0], R[1], '#fff', 7); E(cx + f.px * (R[0] - pr - 4), f.py * (R[1] - pr - 4) + (low ? 8 : 0), pr, pr, ink);
      if (low) { x.save(); x.beginPath(); x.ellipse(cx, 0, R[0] + 3, R[1] + 3, 0, 0, TAU); x.clip(); x.translate(cx, 0); x.rotate(f.eyes === 'sad' ? d * .3 : 0); x.fillStyle = css(new THREE.Color(s.skin).lerp(new THREE.Color(P.INK), .1).getHex()); x.fillRect(-60, -70, 120, 66); x.beginPath(); x.moveTo(-60, -4); x.lineTo(60, -4); x.lineWidth = 7; x.strokeStyle = ink; x.stroke(); x.restore(); }
    }
    const by = -56 - (f.eyes === 'wide' ? 22 : 0); x.beginPath(); x.moveTo(cx - 24, by - d * f.brow * 12); x.lineTo(cx + 24, by + d * f.brow * 12); x.strokeStyle = lip; x.lineWidth = 12; x.stroke();
    if (s.glasses) E(cx, 0, 38, 40, null, 7, css(s.glasses));
    if (s.lash) for (const q of [-.5, 0, .5]) { x.beginPath(); x.moveTo(cx + d * (22 + q * 8), -26 + q * 14); x.lineTo(cx + d * (38 + q * 6), -36 + q * 20); x.lineWidth = 6; x.strokeStyle = ink; x.stroke(); }
  }
  if (s.blush) for (const d of [-1, 1]) E(d * 74, 48, 15, 10, 'rgba(232,90,90,.35)');
  if (f.tear > 0) { const k = f.tear % 1; E(64, 34 + k * 95, 9, 14, '#6FB7F2', 5); }
  if (f.sweat > 0) { const k = f.sweat % 1; E(-88, -40 + k * 60, 8, 13, '#6FB7F2', 5); }
  if (f.jaw > 0) { // PHK jaw drop: the mouth stretches down like an elevator
    const h = 150 * f.jaw + 30; x.beginPath(); x.roundRect(-52, 60, 104, h, 46); x.fillStyle = '#7A1F2B'; x.fill(); x.lineWidth = 12; x.strokeStyle = ink; x.stroke(); x.fillStyle = '#fff'; x.fillRect(-34, 66, 68, 15); if (f.jaw > .7) E(0, 60 + h - 34, 32, 22, css(P.PINK), 8); return;
  }
  const y = 80;
  if (s.must) { x.beginPath(); x.moveTo(-40, 72); x.quadraticCurveTo(-20, 52, 0, 62); x.quadraticCurveTo(20, 52, 40, 72); x.strokeStyle = css(s.must); x.lineWidth = 13; x.stroke(); }
  if (f.talk > 0) E(0, y + (s.must ? 8 : 0), 24, 6 + 20 * f.talk, '#7A1F2B', 7);
  else if (f.mouth === 'smile') A(0, y - 22, 36, .35, PI - .35, 8);
  else if (f.mouth === 'grin') A(0, y - 14, 40, 0, PI, 7, '#fff');
  else if (f.mouth === 'sad') A(0, y + 28, 32, PI + .4, -.4, 8);
  else if (f.mouth === 'flat') { x.beginPath(); x.moveTo(-26, y); x.lineTo(26, y); x.lineWidth = 8; x.strokeStyle = ink; x.stroke(); }
  else if (f.mouth === 'wavy') { x.beginPath(); x.moveTo(-36, y); for (let i = 0; i < 19; i++) x.lineTo(-36 + i * 4, y + 7 * Math.sin(i * 1.05)); x.lineWidth = 8; x.strokeStyle = ink; x.stroke(); }
  else if (f.mouth === 'o') E(0, y + 4, 16, 20, '#7A1F2B', 7);
}

// ---- noodle limbs: one small dynamic mesh per character ---------------------------------------
const RS = 9, RG = 8, TV = (RS + 1) * (RG + 1), sph = new THREE.SphereGeometry(1, 10, 7), SV = sph.attributes.position.count;
const LV = 4 * TV + 4 * SV; let limbIdx;
function limbIndex() {
  if (limbIdx) return limbIdx; const I = [];
  for (let t = 0; t < 4; t++) for (let r = 0; r < RS; r++) for (let g = 0; g < RG; g++) { const a = t * TV + r * (RG + 1) + g, d = a + RG + 1; I.push(a, a + 1, d + 1, a, d + 1, d); }
  for (let s = 0; s < 4; s++) { const o = 4 * TV + s * SV; for (let i = 0; i < sph.index.count; i++) I.push(o + sph.index.getX(i)); }
  return (limbIdx = new THREE.Uint16BufferAttribute(I, 1));
}
const SA = Array.from({ length: RG + 1 }, (_, i) => [Math.cos(i * TAU / RG), Math.sin(i * TAU / RG)]);

const DEF = { eyes: 'open', mouth: 'smile', px: 0, py: 0, blink: 0, talk: 0, brow: 0, tear: 0, sweat: 0, stubble: 0, jaw: 0, tearing: 0, sweating: 0 };
export class Toon {
  constructor(spec) {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in);
    this.cv = document.createElement('canvas'); this.cv.width = FW * FS; this.cv.height = Math.round((FY1 - FY0) * FS); this.cx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.face = new THREE.Mesh(faceGeometry(), toon({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); this.face.renderOrder = 2; this.face.receiveShadow = true;
    this.in.add(this.face);
    this.pos = new Float32Array(LV * 3); this.nrm = new Float32Array(LV * 3); this.col = new Float32Array(LV * 3);
    const g = (this.lg = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nrm, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('outl', g.attributes.normal); g.setIndex(limbIndex()); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 2.2);
    this.limbs = inked(g); this.in.add(this.limbs);
    this.f = { ...DEF }; this.t = Math.random() * 9; this.spd = 0; this.ph = 0; this.pose = 'idle'; this.talking = 0; this.hy = 0; this.hv = 0; this.squash = 0;
    this.c = { L: [-165, 150, 10], R: [165, 150, 10], FL: [-56, 14, 0], FR: [56, 14, 0], bL: 1, bR: -1, y: 0, rx: 0, rz: 0, sy: 1 };
    this.cachedBodies = {}; this.wear(spec);
  }
  wear(spec) {
    this.s = { skin: P.SKIN, shirt: P.TEAL, slv: 1, shoe: P.INK, scale: 1, ...spec }; const s = this.s, key = s.id || JSON.stringify(spec);
    if (this.body) this.in.remove(this.body); if (this.hairM) { this.in.remove(this.hairM); this.hairM = null; }
    this.body = this.cachedBodies[key] || (this.cachedBodies[key] = buildBody(s).mesh()); this.in.add(this.body);
    if (s.hair === 'tuft') { this.hairs = this.hairs || [hairTuft(0), hairTuft(1)]; this.setMessy(this.messy); }
    this.g.scale.setScalar(s.scale);
    const C = new THREE.Color(), put = (i, h) => { C.set(h); this.col[i * 3] = C.r; this.col[i * 3 + 1] = C.g; this.col[i * 3 + 2] = C.b; };
    for (let t = 0; t < 4; t++) for (let r = 0; r <= RS; r++) for (let q = 0; q <= RG; q++) { const k = r / RS; put(t * TV + r * (RG + 1) + q, t < 2 ? (k <= s.slv ? s.shirt : s.skin) : (s.dress || s.sarung || (s.shorts && k > .35) ? s.skin : (s.pants ?? P.NAVY))); }
    for (let i = 0; i < SV * 4; i++) put(4 * TV + i, i < SV * 2 ? s.skin : s.shoe); this.lg.attributes.color.needsUpdate = true; this.key = ''; Object.assign(this.f, s.face || {}); this.baseFace = { ...DEF, ...(s.face || {}) };
  }
  setMessy(m) { this.messy = m; if (!this.hairs) return; if (this.hairM) this.in.remove(this.hairM); this.hairM = this.hairs[m ? 1 : 0]; this.hairM.position.set(0, 548 * K, 0); this.in.add(this.hairM); }
  mood(f) { Object.assign(this.f, f); }
  resetFace() { Object.assign(this.f, this.baseFace); }
  tube(o, p0, c, p1, rad) {
    const P_ = this.pos, N = this.nrm;
    for (let r = 0; r <= RS; r++) {
      const t = r / RS, u = 1 - t, a = u * u * u, m = 3 * u * t, d = t * t * t, da = -3 * u * u, dm = 3 * (1 - 2 * t), dd = 3 * t * t;
      const x = a * p0[0] + m * c[0] + d * p1[0], y = a * p0[1] + m * c[1] + d * p1[1], z = a * p0[2] + m * c[2] + d * p1[2];
      let tx = da * p0[0] + dm * c[0] + dd * p1[0], ty = da * p0[1] + dm * c[1] + dd * p1[1], tz = da * p0[2] + dm * c[2] + dd * p1[2]; let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      let ax = -ty, ay = tx, az = 0; if (Math.abs(tz) > .94) { ax = 0; ay = -tz; az = ty; } l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; // side
      const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
      for (let g = 0; g <= RG; g++) { const i = (o + r * (RG + 1) + g) * 3, [q, s] = SA[g], nx = ax * q + bx * s, ny = ay * q + by * s, nz = az * q + bz * s; N[i] = nx; N[i + 1] = ny; N[i + 2] = nz; P_[i] = (x + nx * rad) * K; P_[i + 1] = (y + ny * rad) * K; P_[i + 2] = (z + nz * rad) * K; }
    }
  }
  blob(k, x, y, z, rx, ry, rz, pitch = 0) { const o = 4 * TV + k * SV, p = sph.attributes.position, s = Math.sin(pitch), c = Math.cos(pitch); for (let i = 0; i < SV; i++) { const a = p.getX(i), b = p.getY(i) * ry, d = p.getZ(i) * rz, j = (o + i) * 3, yy = b * c - d * s, zz = b * s + d * c; this.pos[j] = (x + a * rx) * K; this.pos[j + 1] = (y + yy) * K; this.pos[j + 2] = (z + zz) * K; const nb = p.getY(i) / ry * rx, nd = p.getZ(i) / rz * rx, l = Math.hypot(a, nb, nd) || 1; this.nrm[j] = a / l; this.nrm[j + 1] = (nb * c - nd * s) / l; this.nrm[j + 2] = (nb * s + nd * c) / l; } }
  target() {
    const t = this.t, S = Math.sin, sp = this.spd, o = { L: [-165, 150, 12], R: [165, 150, 12], FL: [-56, 14, 0], FR: [56, 14, 0], bL: 1, bR: -1, y: 0, rx: 0, rz: 0, sy: 1 + .012 * S(t * 3), fp: 0 };
    if (sp > .15) { // walk / run
      const a = this.ph, run = clamp((sp - 2.6) / 2), st = 62 + 40 * run, sad = this.gloom || 0;
      o.FL = [-50, 14 + Math.max(0, Math.cos(a)) * (34 + 26 * run), S(a) * st]; o.FR = [50, 14 + Math.max(0, -Math.cos(a)) * (34 + 26 * run), -S(a) * st];
      const sw = 78 * (1 - sad * .7), hy = lerp(165, 225, run); o.L = [-158 + 20 * run, hy, -S(a) * sw]; o.R = [158 - 20 * run, hy, S(a) * sw]; o.y = Math.abs(S(a)) * (14 + 14 * run); o.rx = .05 + .13 * run + sad * .1; o.rz = S(a) * .045; o.sy = 1 - .03 * Math.cos(a * 2);
    }
    switch (this.pose) {
      case 'wave': o.R = [190, 430 + S(t * 11) * 30, 20]; o.bR = 1; break;
      case 'cheer': { const j = Math.abs(S(t * 6.5)); o.L = [-190, 520 + S(t * 13) * 20, 10]; o.R = [190, 520 - S(t * 13) * 20, 10]; o.bL = -1; o.bR = 1; o.y = j * 90; o.FL = [-60 - 20 * j, 14 - 10 * j, 0]; o.FR = [60 + 20 * j, 14 - 10 * j, 0]; break; }
      case 'panic': o.L = [-126, 405 + S(t * 40) * 5, 74]; o.R = [126, 405 + S(t * 43) * 5, 74]; break;
      case 'carry': o.L = [-88, 235, 150]; o.R = [88, 235, 150]; o.rx -= .04; break;
      case 'phone': o.R = [92, 300, 142]; o.L = [-150, 160, 30]; o.bR = -1; break;
      case 'talk': o.L = [-150, 190 + S(t * 7) * 34, 74]; o.R = [150, 205 + S(t * 6 + 1) * 40, 84]; break;
      case 'think': o.R = [60, 338, 138]; o.L = [40, 205, 128]; o.bL = -1; break;
      case 'hips': o.L = [-150, 180, 6]; o.R = [150, 180, 6]; o.bL = 1.5; o.bR = -1.5; break;
      case 'sweep': { const w = S(t * 4.2); o.L = [-60 + w * 50, 230, 118]; o.R = [54 + w * 70, 150, 128]; o.bL = -1; o.bR = 1; o.rz = w * .07; o.rx = .1; break; }
      case 'water': { o.R = [120, 220 + S(t * 2.4) * 16, 135]; o.L = [-165, 150, 0]; break; }
      case 'stir': { const a = t * 4; o.R = [96 + Math.cos(a) * 26, 215, 140 + S(a) * 22]; o.L = [-140, 175, 70]; break; }
      case 'sit': o.y = -62; o.FL = [-62, 76, 104]; o.FR = [62, 76, 104]; o.L = [-128, 172, 92]; o.R = [128, 172, 92]; o.fp = -.5; break;
      case 'floor': o.y = -96; o.FL = [-104, 116, 84]; o.FR = [104, 116, 84]; o.L = [-120, 170, 96]; o.R = [120, 170, 96]; break;
      case 'chess': o.y = -96; o.FL = [-104, 116, 84]; o.FR = [104, 116, 84]; o.L = [-60, 320, 128]; o.R = [110, 180 + (S(t * .9) > .8 ? 34 : 0), 130]; o.bL = -1; break;
      case 'type': o.y = -96; o.FL = [-104, 116, 84]; o.FR = [104, 116, 84]; o.L = [-52, 205 + S(t * 19) * 7, 152]; o.R = [52, 205 - S(t * 23) * 7, 152]; break;
      case 'ride': o.y = 0; o.FL = [-78, -96, 70]; o.FR = [78, -96, 70]; o.L = [-118, 142, 172]; o.R = [118, 142, 172]; o.rx = .12; o.fp = 0; break;
      case 'pillion': o.y = 0; o.FL = [-84, -86, 50]; o.FR = [84, -86, 50]; o.L = [-118, 215, 108]; o.R = [118, 215, 108]; break;
      case 'lie': o.FL = [-54, 20, 6]; o.FR = [54, 20, 6]; o.L = [-60, 250, 112]; o.R = [60, 236, 112]; o.sy = 1 + .02 * S(t * 1.6); break;
      case 'desk': o.y = 0; o.L = [-88, 238, 128]; o.R = [88, 238, 128]; break;
      case 'umbrella': o.R = [104, 262, 104]; break;
      case 'scrub': o.R = [98 + S(t * 13) * 26, 190 + Math.cos(t * 13) * 20, 158]; o.L = [-96, 170, 150]; o.rx = .22; break;
      case 'hug': o.L = [-150, 270, 150]; o.R = [150, 270, 150]; o.rx = .08; break;
      case 'bow': o.rx = .42; o.L = [-60, 200, 128]; o.R = [60, 200, 128]; break;
      case 'kite': o.L = [-50, 340, 130]; o.R = [70, 380 + S(t * 3) * 20, 120]; o.rx = -.14; break;
      case 'eat': o.L = [-70, 236, 142]; o.R = [66, 300 + Math.max(0, S(t * 5)) * 62, 138]; break;
      case 'slump': o.y = -10; o.rx = .24; o.L = [-128, 120, 56]; o.R = [128, 120, 56]; break;
    }
    if (this.talking && ['idle', 'walk'].includes(this.pose)) { o.L = [-152, 184 + S(t * 7) * 26, 64]; o.R = [152, 196 + S(t * 6 + 1) * 34, 74]; }
    if (this.tweak) this.tweak(o, t);
    return o;
  }
  update(dt) {
    this.t += dt; this.ph += dt * (5.2 + this.spd * 1.9) * (this.spd > .15 ? 1 : 0); const o = this.target(), c = this.c, k = 1 - Math.exp(-(this.spd > .15 ? 26 : 14) * dt);
    for (const q of ['L', 'R', 'FL', 'FR']) for (let i = 0; i < 3; i++) c[q][i] += (o[q][i] - c[q][i]) * k;
    for (const q of ['bL', 'bR', 'y', 'rx', 'rz', 'sy']) c[q] += (o[q] - c[q]) * k;
    // squash spring (used for hops, bumps, surprise)
    this.hv += (-this.squash * 220 - this.hv * 14) * dt; this.squash += this.hv * dt; const sy = c.sy * (1 + clamp(this.squash, -.4, .4));
    this.in.position.y = c.y * K; this.in.rotation.set(c.rx, 0, c.rz); this.in.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    const arm = (o_, sx, h, bend) => { const dx = h[0] - sx, dy = h[1] - 270, dz = h[2], L = Math.hypot(dx, dy, dz) + .01, b = bend * Math.max(0, 170 - L * .6), pl = Math.hypot(dx, dy) + .01; const ctrl = [(sx + h[0]) / 2 + dy / pl * b, (270 + h[1]) / 2 - dx / pl * b, h[2] / 2 - 12 * Math.abs(bend)]; this.tube(o_, [sx, 270, 0], ctrl, h, 16.5); };
    arm(0, -112, c.L, c.bL); arm(TV, 112, c.R, c.bR);
    const leg = (o_, x, f) => this.tube(o_, [x, 110, 0], [(x + f[0]) / 2, (110 + f[1]) / 2 + Math.abs(f[2]) * .22, f[2] * .62 + 8], [f[0], f[1] + 6, f[2] - 4], 18);
    leg(2 * TV, -56, c.FL); leg(3 * TV, 56, c.FR);
    this.blob(0, ...c.L, 27, 27, 27); this.blob(1, ...c.R, 27, 27, 27); const lp = (f) => (this.spd > .15 ? clamp((f[1] - 14) / 60) * .7 : 0) + (o.fp || 0);
    this.blob(2, c.FL[0], c.FL[1] + 6, c.FL[2] + 13, 27, 21, 44, lp(c.FL)); this.blob(3, c.FR[0], c.FR[1] + 6, c.FR[2] + 13, 27, 21, 44, lp(c.FR));
    this.lg.attributes.position.needsUpdate = this.lg.attributes.normal.needsUpdate = true;
    if (this.hairM) { this.hairM.rotation.z = Math.sin(this.t * 2.1) * .04 - c.rz * 1.6 + this.squash * .8; this.hairM.rotation.x = -Math.min(this.spd, 5) * .05 + Math.sin(this.ph * 2) * .05 * (this.spd > .15 ? 1 : 0); }
    // face
    const f = this.f; f.blink = (this.t % 3.1) < .12 ? 1 : 0; if (this.talking > 0) { this.talking -= dt; f.talk = clamp(Math.sin(this.t * 17) * .7 + .2) + .02; } else f.talk = 0;
    if (f.tearing) f.tear = (this.t * .9) % 1 + .001; else f.tear = 0; if (f.sweating) f.sweat = (this.t * .8) % 1 + .001; else f.sweat = 0;
    const key = [f.eyes, f.mouth, Math.round(f.px * 5), Math.round(f.py * 5), f.blink, Math.round(f.talk * 3), Math.round(f.brow * 5), Math.round(f.tear * 12), Math.round(f.sweat * 12), f.stubble, Math.round(f.jaw * 12)].join();
    if (key !== this.key && this.g.visible) { this.key = key; const x = this.cx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height); x.setTransform(FS, 0, 0, FS, FW / 2 * FS, (FY1 - 432) * FS); const jaw = f.jaw; drawFace(x, { ...f, jaw }, this.s); this.tex.needsUpdate = true; }
  }
  hop(v = 2.4) { this.hv += v; }
  turn(to, dt, l = 10) { this.g.rotation.y += angDiff(this.g.rotation.y, to) * (1 - Math.exp(-l * dt)); }
  lookAt(x, z, dt, l) { this.turn(Math.atan2(x - this.g.position.x, z - this.g.position.z), dt, l); }
  handWorld(which, v) { const h = this.c[which]; v.set(h[0] * K, h[1] * K, h[2] * K); return this.in.localToWorld(v); }
}

// ---- wardrobe -------------------------------------------------------------------------------
const FU = { hair: 'tuft', skin: P.SKIN };
export const FIT = {
  home: { id: 'home', ...FU, shirt: P.YEL, pants: P.BLUE },
  office: { id: 'office', ...FU, shirt: P.OFFICE, pants: P.NAVY, tie: 1 },
  apron: { id: 'apron', ...FU, shirt: P.YEL, pants: P.BLUE, apron: 1 },
  ojek: { id: 'ojek', skin: P.SKIN, shirt: 0x3FA85F, pants: P.NAVY, helmet: 0x3FA85F, jacket: 1 },
  run: { id: 'run', ...FU, shirt: P.RED, pants: P.INK, band: 1, shoe: 0xFFFFFF },
};
const HH = 0x4A2C2A;
export const CAST = {
  tini: { id: 'tini', skin: 0xE0A274, shirt: 0xE58C5B, dress: 1, hijab: 0x2FA7A0, brow: 0x4A2C2A, shoe: 0xC9553F, flowers: 1, blush: 1 },
  rt: { id: 'rt', skin: 0xC98D5E, shirt: 0x8A4B2F, batik: 0xF7C548, sarung: [0x34556E, 0x4F7D96, 0xE9D2B0], peci: 1, must: 0x8C8A88, brow: 0x6B6966, hair: 'short', hc: 0x8C8A88, shoe: 0x8A5A35, slv: .55 },
  yono: { id: 'yono', skin: 0xB97C50, shirt: 0x3FA85F, pants: 0x5B6272, jacket: 1, hair: 'short', hc: 0x24201E, brow: 0x24201E, face: { stubble: 1, mouth: 'grin' }, shoe: 0x5B6272 },
  sari: { id: 'sari', skin: 0xE8AE80, shirt: 0x7FC4D8, pants: 0x7FC4D8, pocket: P.WHITE, hair: 'pony', hc: 0x2B2024, brow: 0x2B2024, lash: 1, shoe: P.WHITE, slv: .5, face: { eyes: 'half' } },
  dito: { id: 'dito', skin: 0xC98D5E, shirt: P.WHITE, pants: P.RED, shorts: 1, scap: P.RED, slv: .45, tie: 1, scale: .64, hair: 'short', hc: 0x24201E, brow: 0x24201E, face: { mouth: 'grin' } },
  sebelah: { id: 'sebelah', skin: P.SKIN, shirt: 0xE8719C, dress: 1, hair: 'bun', hc: HH, brow: HH, curlers: 1, flowers: 1, shoe: 0x9A5BB5, face: { eyes: 'half', mouth: 'flat' } },
  nenek: { id: 'nenek', skin: P.SKIN, shirt: 0x9A5BB5, dress: 1, hair: 'bun', hc: 0xD8D6DC, brow: 0xB5B2BA, glasses: 0x7A3B8F, shoe: P.WHITE, scale: .92, face: { eyes: 'happy', mouth: 'grin' } },
  hrd: { id: 'hrd', skin: P.SKIN, shirt: P.PURPLE, hair: 'bob', hc: HH, brow: HH, glasses: 0x7A3B8F, buttons: P.YEL, face: { mouth: 'flat' } },
  ibu: { id: 'ibu', skin: 0xE0A274, shirt: 0x9FCB7A, dress: 1, hijab: 0xF3BFD0, brow: 0x6B5A52, flowers: 1, blush: 1, shoe: 0x8A5A35, face: { eyes: 'happy', mouth: 'smile' } },
  bapak1: { id: 'bapak1', skin: 0xC98D5E, shirt: 0x5E8FD6, stripe: P.WHITE, pants: 0x8A5A35, hair: 'short', hc: 0x24201E, brow: 0x24201E, slv: .5 },
  mbak1: { id: 'mbak1', skin: 0xE8AE80, shirt: 0xF08A24, pants: 0x34405E, hair: 'bob', hc: 0x7A3B2A, brow: 0x7A3B2A, lash: 1 },
  mas1: { id: 'mas1', skin: 0xE0A274, shirt: 0x6C5BB5, stripe: P.YEL, pants: 0x24242C, hair: 'spike', hc: 0x24201E, brow: 0x24201E, slv: .5, glasses: 0x24242C },
};

// ---- THE BIRD (pink shower cap, permanently unimpressed) -------------------------------------
export class Bird {
  constructor(o = {}) {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); this.t = Math.random() * 5; this.flap = 0; this.happy = 0; this.hopT = 0;
    const b = new Batch(), k = K, dark = 0xE9AE2B;
    for (const s of [-1, 1]) { b.cyl(0xE58A1F, 4.5 * k, 4.5 * k, 32 * k, s * 18 * k, 0, 0, { seg: 6 }); b.ball(0xE58A1F, 9 * k, 4 * k, 17 * k, s * 18 * k, 3 * k, 8 * k, { seg: 8 }); }
    b.ball(P.YEL, 70 * k, 70 * k, 70 * k, 0, 85 * k, 0, { seg: 20 }); b.geo(new THREE.ConeGeometry(1, 1, 4), P.YEL, mat(0, 76 * k, -82 * k, -1.95, 0, 0, 24 * k, 78 * k, 14 * k));
    b.cone(0xF08A24, 17 * k, 52 * k, 0, 62 * k, 86 * k, { rx: PI / 2 });
    if (o.cap !== 0) { b.at(mat(0, 122 * k, -4 * k, -.12), () => { b.lathe([[0, 62], [22, 60], [44, 42], [56, 20], [60, 0]].map(([y, r]) => ({ y: y * k, r: r * k, c: P.PINK })), 18); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; b.ball(P.PINK, 16 * k, 13 * k, 16 * k, Math.sin(a) * 60 * k, 0, Math.cos(a) * 60 * k, { seg: 8 }); } for (const [a, y, r] of [[0, 40, 44], [.9, 26, 56], [-.9, 26, 56], [2.2, 36, 48], [-2.2, 36, 48], [3.1, 24, 57], [0, 57, 12]]) b.ball(P.WHITE, 8 * k, 6 * k, 8 * k, Math.sin(a) * r * k, y * k, Math.cos(a) * r * k, { seg: 7, ol: 0 }); }); }
    if (o.tie) { b.ext(P.RED, [[-14, 64], [14, 64], [8, 50], [-8, 50]].map((p) => p.map((q) => q * k)), 6 * k, mat(0, 0, 66 * k)); b.ext(P.RED, [[-7, 50], [7, 50], [14, 18], [0, 6], [-14, 18]].map((p) => p.map((q) => q * k)), 6 * k, mat(0, 0, 62 * k)); }
    this.in.add(b.mesh());
    const eye = new Batch(), hap = new Batch();
    for (const s of [-1, 1]) {
      const a = s * .62, cx = Math.sin(a) * 60 * k, cz = Math.cos(a) * 60 * k; const M = mat(cx, 104 * k, cz, 0, a);
      eye.at(M, () => { eye.ball(P.WHITE, 21 * k, 23 * k, 10 * k, 0, 0, 0, { ol: .8 }); eye.ball(P.INK, 8 * k, 8 * k, 4 * k, -s * 3 * k, -6 * k, 9 * k, { seg: 8, ol: 0 }); eye.box(P.INK, 44 * k, 6 * k, 14 * k, 0, 0, 3 * k, { ol: 0 }); eye.geo(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, PI / 2), dark, mat(0, 3 * k, 0, 0, 0, 0, 22.5 * k, 23 * k, 12 * k), .5); });
      hap.at(M, () => hap.torus(P.INK, 15 * k, 4 * k, 0, 0, 2 * k, { arc: PI, ol: 0 }));
    }
    this.eye = eye.mesh(); this.hap = hap.mesh(); this.in.add(this.eye, this.hap);
    this.w = [-1, 1].map((s) => { const m = new Batch().ball(dark, 10 * k, 24 * k, 36 * k, s * 6 * k, -18 * k, -6 * k).mesh(); m.position.set(s * 62 * k, 96 * k, -4 * k); m.userData.s = s; this.in.add(m); return m; });
    const sh = new Batch(); sh.box(P.INK, 118 * k, 34 * k, 10 * k, 0, 88 * k, 66 * k); sh.box(P.WHITE, 8 * k, 20 * k, 2 * k, -34 * k, 96 * k, 72.5 * k, { rz: -.6, ol: 0 }); sh.box(P.WHITE, 8 * k, 20 * k, 2 * k, 26 * k, 96 * k, 72.5 * k, { rz: -.6, ol: 0 }); this.shades = sh.mesh(); this.shades.visible = false; this.in.add(this.shades);
    const fm = new Batch(); for (const [x, y, z, r] of [[-50, 34, 30, 30], [-15, 22, 52, 34], [30, 26, 46, 32], [60, 42, 10, 26], [-66, 58, 0, 22], [0, 30, -50, 34], [44, 30, -40, 30]]) fm.ball(P.WHITE, r * k, r * k, r * k, x * k, y * k, z * k, { seg: 10, ol: .4 }); this.foam = fm.mesh(); this.foam.visible = false; this.in.add(this.foam);
  }
  update(dt) {
    this.t += dt; const t = this.t; this.flap = Math.max(0, this.flap - dt); const fl = this.flap > 0 ? Math.abs(Math.sin(t * 26)) * 1.1 : Math.max(0, Math.sin(t * .7) - .96) * 6;
    for (const w of this.w) w.rotation.z = w.userData.s * fl; this.hopT = Math.max(0, this.hopT - dt); const h = this.hopT > 0 ? Math.abs(Math.sin(t * 13)) : 0;
    this.in.position.y = h * .12 + (this.fly || 0); this.in.scale.y = 1 + Math.sin(t * 2.6) * .015; this.in.rotation.z = Math.sin(t * 1.3) * .03; this.eye.visible = !this.happy && !this.shades.visible; this.hap.visible = !!this.happy && !this.shades.visible;
  }
  cuit() { this.flap = .5; this.hopT = .5; }
}
export function chicken(kind = 'ayam') {
  const b = new Batch(), k = K * 1.15, [col, wing, bk] = { ayam: [P.WHITE, 0xE4DED4, P.YEL], jago: [0xB5522B, 0x7A2F1C, P.YEL], bebek: [0xF7F1DC, 0xE2D7B2, 0xF08A24] }[kind];
  for (const s of [-1, 1]) { b.cyl(0xE58A1F, 4 * k, 4 * k, 34 * k, s * 18 * k, 0, 0, { seg: 5 }); b.ball(col === P.WHITE ? wing : wing, 9 * k, 24 * k, 34 * k, s * 66 * k, 80 * k, -8 * k, { seg: 9 }); b.ball(P.WHITE, 19 * k, 21 * k, 9 * k, s * 34 * k, 106 * k, 52 * k, { ry: s * .6, seg: 10, ol: .7 }); b.ball(P.INK, 7 * k, 7 * k, 4 * k, s * 36 * k, 103 * k, 61 * k, { ry: s * .6, seg: 6, ol: 0 }); }
  b.ball(col, 70 * k, 68 * k, 72 * k, 0, 85 * k, 0, { seg: 16 }); b.cone(bk, 15 * k, 42 * k, 0, 68 * k, 84 * k, { rx: PI / 2, seg: 8 }); b.ball(P.RED, 9 * k, 15 * k, 8 * k, 0, 58 * k, 76 * k, { seg: 7 });
  for (const [z, y] of [[-14, 148], [12, 156], [36, 146]]) b.ball(P.RED, 9 * k, 17 * k, 16 * k, 0, y * k, z * k, { seg: 8 }); for (const s of [-1, 0, 1]) b.ball(wing, 9 * k, 40 * k, 16 * k, s * 14 * k, 118 * k, -78 * k, { rx: -.5, seg: 8 });
  const m = b.mesh(), g = new THREE.Group(); g.add(m); g.userData.m = m; return g;
}
export function cat(col = 0xF08A24) {
  const b = new Batch(), k = K; b.ball(col, 46 * k, 42 * k, 84 * k, 0, 62 * k, 0); b.ball(col, 46 * k, 42 * k, 40 * k, 0, 104 * k, 78 * k); for (const s of [-1, 1]) { b.cone(col, 16 * k, 30 * k, s * 24 * k, 132 * k, 76 * k, { seg: 4 }); for (const z of [-46, 46]) b.cyl(col, 11 * k, 11 * k, 40 * k, s * 22 * k, 0, z * k, { seg: 7 }); b.torus(P.INK, 9 * k, 2.6 * k, s * 18 * k, 106 * k, 115 * k, { arc: PI, ol: 0 }); } b.ball(P.PINK, 7 * k, 5 * k, 5 * k, 0, 96 * k, 118 * k, { seg: 6, ol: 0 }); for (const z of [-30, 0, 30]) b.torus(0xC96A12, 43 * k, 5 * k, 0, 62 * k, z * k, { ol: 0, arc: PI }); b.tube(col, [[0, 70 * k, -76 * k], [0, 90 * k, -120 * k], [10 * k, 140 * k, -124 * k]], 10 * k); return b.mesh();
}
