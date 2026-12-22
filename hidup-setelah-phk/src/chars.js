// Fudufada & friends. Body curve, proportions, colours and the face drawing are ported 1:1 from the
// character kit (lib_e2.py): a bullet-shaped body, no neck, the face sits directly on the torso.
import * as THREE from 'three';
import { Batch, P, mat, toon, solid, css } from './geo.js';
import { KIND } from './mat.js';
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
const shade = (c, k = .7) => new THREE.Color(c).multiplyScalar(k).getHex();
const inkBelly = (b, pts, c, lift = 3, w = 6) => { onBelly(b, grow(pts, Math.min(w, 2.6)), shade(c, .55), lift); onBelly(b, pts, c, lift + 2.5); };
function patch(b, rows, c, lift) { // rows [y, halfwidth]
  const N = 10, p = [], idx = [];
  rows.forEach(([y, h]) => { for (let i = 0; i <= N; i++) { const x = -h + 2 * h * i / N; p.push(x * K, y * K, (surf(x, y) + lift) * K); } });
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, d = a + N + 1; idx.push(a, d + 1, d, a, a + 1, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); b.geo(g, c, null, 0);
}
const HEART = Array.from({ length: 24 }, (_, i) => { const t = i * TAU / 24; return [2.3 * 16 * Math.sin(t) ** 3, 160 + 2.3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });

function buildBody(s) {
  const b = new Batch(), hairs = new Set([s.hc, P.HAIR]), sh = s.shirt, pa = s.dress ? sh : (s.pants ?? P.NAVY), sk = s.skin, NECK = s.hijab ? 252 : 284;
  const top = s.hijab ?? sk; b.auto = (c) => (c === sk ? 'skin' : hairs.has(c) ? 'hair' : c === P.INK ? 'gloss' : 'cloth');
  b.lathe([
    ...bodyRows(77, 148, 1, () => pa), ...(s.dress ? [] : [{ y: 147 * K, r: rAt(148) * 1.03 * K, c: 0x3A2418 }, { y: 158 * K, r: rAt(158) * 1.03 * K, c: 0x3A2418 }]),
    { y: 158.5 * K, r: rAt(158) * 1.05 * K, c: shade(sh, .8) }, { y: 166 * K, r: rAt(166) * 1.045 * K, c: sh }, ...bodyRows(170, NECK - 9, 1.035, () => sh), { y: (NECK - 8) * K, r: rAt(NECK) * 1.05 * K, c: shade(sh, .82) }, { y: (NECK - 1) * K, r: rAt(NECK) * 1.075 * K, c: shade(sh, .82) }, { y: (NECK + 5) * K, r: rAt(NECK) * 1.065 * K, c: shade(sh, .6) },
    ...bodyRows(NECK + 4, 550, s.hijab ? 1.02 : 1, () => top),
  ], 36, DEP);
  if (s.sarung) b.lathe([[38, .5, 0], [40, 1, 0], [58, 1.02, 1], [70, 1.03, 0], [92, 1.05, 1], [104, 1.05, 0], [126, 1.05, 1], [138, 1.05, 0], [152, 1.03, 0]].map(([y, k, i]) => ({ y: y * K, r: (y > 120 ? rAt(y) : 138) * k * K, c: i ? s.sarung[1] : s.sarung[0] })), 24, DEP);
  if (s.sarung) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2; b.box(s.sarung[2], 7 * K, 104 * K, 5 * K, Math.sin(a) * 142.5 * K, 44 * K, Math.cos(a) * 142.5 * DEP * K, { ry: a }); }
  b.ball(s.nose ?? new THREE.Color(sk).lerp(new THREE.Color(0xD9694F), .35).getHex(), 23 * K, 19 * K, 20 * K, 0, 396 * K, (surf(0, 396) + 9) * K, { k: 'skin', seg: 18 });
  const cap = (c, k, y, tilt, o = {}) => b.at(mat(0, y * K, 0, tilt), () => b.lathe(PROF.filter(([q]) => q >= y).map(([q, r]) => ({ y: (q - y) * K * (o.sy || 1), r: Math.max(r * k, 0) * K, c })), 22, DEP * 1.04));
  if (s.hair === 'bun') { b.ball(s.hc, 56 * K, 50 * K, 50 * K, 0, 585 * K, -14 * K); cap(s.hc, 1.075, 450, -.34); }
  if (s.hair === 'short') cap(s.hc, 1.075, 462, -.3);
  if (s.hair === 'spike') { cap(s.hc, 1.045, 470, -.28); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; b.cone(s.hc, 20 * K, 60 * K, Math.sin(a) * 46 * K, 528 * K, Math.cos(a) * 38 * K, { rz: -Math.sin(a) * .5, rx: Math.cos(a) * .5, seg: 6 }); } }
  if (s.hair === 'bob') { cap(s.hc, 1.1, 452, -.3, { sy: 1.12 }); b.lathe([[288, 1.08], [300, 1.24], [360, 1.27], [430, 1.24], [500, 1.16], [548, .8]].map(([y, k]) => ({ y: y * K, r: Math.max(rAt(Math.min(y, 505)), 60) * k * K, c: s.hc })), 20, DEP * 1.08, 1.02, TAU - 1.02); }
  if (s.hair === 'pony') { cap(s.hc, 1.08, 452, -.34); b.ball(s.hc, 34 * K, 62 * K, 34 * K, 0, 470 * K, -128 * K, { rx: .3 }); b.ball(P.PINK, 22 * K, 14 * K, 20 * K, 0, 522 * K, -112 * K); }
  if (s.curlers) for (const [x, y, z] of [[-74, 512, 52], [0, 548, 44], [74, 512, 52]]) { b.cyl(P.PINK, 24 * K, 24 * K, 66 * K, x * K, (y - 33) * K, z * K, { rz: PI / 2, seg: 10 }); for (const q of [-14, 14]) b.cyl(P.INK, 25 * K, 25 * K, 4 * K, (x + q) * K, (y - 2) * K, z * K, { rz: PI / 2, seg: 10 }); }
  if (s.hijab) { b.ball(s.hijab, 108 * K, 40 * K, 84 * K, 0, 262 * K, 14 * K); b.ball(s.hijab, 20 * K, 16 * K, 14 * K, 40 * K, 268 * K, 96 * K); }
  if (s.peci) b.lathe([[500, 98], [502, 103], [560, 93], [566, 86], [568, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: 0x24242C })), 22, DEP);
  if (s.helmet) { b.lathe([[455, 134], [470, 139], [500, 138], [545, 118], [580, 78], [596, 30], [598, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: y === 470 ? P.WHITE : s.helmet })), 30, .92, 0, PI * 2, { k: 'paint' }); b.lathe([[345, 128], [350, 138], [420, 141], [456, 138]].map(([y, r]) => ({ y: y * K, r: r * K, c: s.helmet })), 24, .92, 1.0, TAU - 1.0, { k: 'paint' }); }
  if (s.scap) { b.lathe([[500, 104], [502, 107], [540, 92], [566, 54], [574, 0]].map(([y, r]) => ({ y: y * K, r: r * K, c: s.scap })), 20, DEP * 1.05); b.ball(s.scap, 74 * K, 7 * K, 62 * K, 0, 506 * K, 92 * K, { rx: .16 }); onBelly(b, ngon(0, 528, 15), P.YEL, 14, 1.04); }
  if (s.band) b.lathe([[492, 1.02], [493, 1.055], [518, 1.055], [519, 1.02]].map(([y, k]) => ({ y: y * K, r: rAt(y) * k * K, c: P.RED })), 22, DEP);
  if (s.tie) { inkBelly(b, [[-26, 278], [26, 278], [15, 248], [-15, 248]], P.RED, 5); inkBelly(b, [[-14, 247], [14, 247], [27, 174], [0, 148], [-27, 174]], P.RED, 5); }
  if (s.apron) { const R = [[104, 100], [124, 101], [150, 103], [188, 104], [192, 74], [230, 68], [268, 62]]; patch(b, R.map(([y, h], i) => [y + (i === 0 ? -2.5 : i === 6 ? 2.5 : 0), h + 3]), 0xC05A78, 9); patch(b, R, P.PINK, 11); onBelly(b, grow(HEART, 2), 0x8E1820, 13); onBelly(b, HEART, P.RED, 14); }
  if (s.buttons) for (const y of [180, 212, 244]) onBelly(b, ngon(0, y, 6), s.buttons, 5);
  if (s.flowers) for (const [x, y] of [[-70, 180], [0, 215], [70, 180], [-30, 130], [40, 130], [-95, 235], [95, 235]]) { for (let q = 0; q < 5; q++) onBelly(b, ngon(x + 9 * Math.cos(q * 1.26), y + 9 * Math.sin(q * 1.26), 7, 7, 8), P.WHITE, 4); onBelly(b, ngon(x, y, 5, 5, 8), P.YEL, 6); }
  if (s.batik) for (const [x, y] of [[-88, 180], [-50, 215], [0, 185], [50, 215], [88, 180], [-90, 248], [90, 248], [0, 245]]) { onBelly(b, [[x, y + 15], [x + 13, y], [x, y - 15], [x - 13, y]], s.batik, 4); onBelly(b, ngon(x, y, 4, 4, 8), s.shirt, 6); }
  if (s.stripe) { const y = 214; b.lathe([[y - 12, 1.03], [y - 11, 1.035], [y + 11, 1.035], [y + 12, 1.03]].map(([q, k]) => ({ y: q * K, r: rAt(q) * k * K, c: s.stripe })), 24, DEP); }
  if (s.glasses) for (const d of [-1, 1]) { b.torus(s.glasses, 40 * K, 4.2 * K, d * 47 * K, 432 * K, (surf(47, 432) + 22) * K, { ry: d * .24, k: 'gloss', seg: 26 }); b.tube(s.glasses, [[d * 84 * K, 434 * K, (surf(84, 434) + 10) * K], [d * 112 * K, 436 * K, 30 * K]], 3.5 * K, { k: 'gloss' }); } if (s.glasses) b.tube(s.glasses, [[-9 * K, 438 * K, (surf(0, 438) + 27) * K], [9 * K, 438 * K, (surf(0, 438) + 27) * K]], 3.6 * K, { k: 'gloss' });
  if (s.pocket) { inkBelly(b, [[34, 246], [80, 246], [80, 212], [34, 212]], s.pocket, 4, 4); }
  if (s.jacket) { onBelly(b, [[-3, 282], [3, 282], [3, 166], [-3, 166]], P.STEEL, 8); inkBelly(b, [[30, 250], [86, 250], [86, 226], [30, 226]], P.WHITE, 5, 3); }
  return b;
}
function hairTuft(messy) {
  const b = new Batch('hair'), T = messy ? [[-1.25, 84], [-.95, 62], [-.7, 74], [-.3, 108], [0, 66], [.15, 80], [.5, 102], [.8, 60], [1.1, 88]] : [[-.8, 60], [-.55, 72], [-.28, 88], [-.05, 58], [.17, 82], [.42, 54], [.62, 64]];
  T.forEach(([a, l], i) => {
    const x0 = a * 52, y0 = -Math.abs(a) * 9 - 6, z = [13, -13, 5, -6, 14, -14][i % 6], at = (t) => [bez(x0, x0 + a * 20, x0 + a * 40 + 14, x0 + a * 46 + 34, t) * K, bez(y0 - 8, y0 + l * .6, y0 + l * 1.05, y0 + l * .84, t) * K, z * (.6 + t * .8) * K], N = 8;
    const M = 7, pos = [], ix = []; for (let j = 0; j <= N; j++) { const p = at(j / N), q = at(Math.min(1.02, (j + 1) / N)), o = at(Math.max(0, (j - 1) / N)), d = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), u = new THREE.Vector3(0, 0, 1).cross(d).normalize(), v = d.clone().cross(u), r = 11 * Math.pow(1 - j / N * .97, .62) * K; for (let m = 0; m < M; m++) { const w = m * TAU / M, c_ = Math.cos(w) * r, s_ = Math.sin(w) * r; pos.push(p[0] + u.x * c_ + v.x * s_, p[1] + u.y * c_ + v.y * s_, p[2] + u.z * c_ + v.z * s_); } }
    for (let j = 0; j < N; j++) for (let m = 0; m < M; m++) { const a_ = j * M + m, b_ = j * M + (m + 1) % M; ix.push(a_, b_, b_ + M, a_, b_ + M, a_ + M); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); b.geo(g, P.HAIR);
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
  const line = '#4A2018', E = (cx, cy, rx, ry, fill) => { x.beginPath(); x.ellipse(cx, cy, Math.max(rx, .1), Math.max(ry, .1), 0, 0, TAU); x.fillStyle = fill; x.fill(); }, soft = (cx, cy, r, c0, sy = 1) => { x.save(); x.translate(cx, cy); x.scale(1, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, c0); g.addColorStop(1, c0.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };
  const S = (w, c = line) => { x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, hole = (path, y0, y1, teeth, tongue) => { x.save(); path(); const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#2A060A'); g.addColorStop(1, '#7E1E28'); x.fillStyle = g; x.fill(); x.clip(); if (tongue) { E(0, y1 + 2, 30, (y1 - y0) * .42, '#D9606C'); soft(-6, y1 - 6, 18, 'rgba(255,190,190,.5)', .5); } if (teeth) { x.fillStyle = '#F6F1E6'; x.beginPath(); x.roundRect(-34, y0 - 8, 68, 8 + teeth, 7); x.fill(); x.strokeStyle = 'rgba(120,100,90,.28)'; x.lineWidth = 1.6; for (const q of [-17, 0, 17]) { x.beginPath(); x.moveTo(q, y0); x.lineTo(q, y0 + teeth); x.stroke(); } } x.restore(); path(); S(5, 'rgba(110,40,30,.85)'); };
  x.lineCap = x.lineJoin = 'round';
  if (s.hijab !== undefined) { E(0, 16, 101, 110, css(s.skin)); x.beginPath(); x.ellipse(0, 16, 101, 110, 0, 0, TAU); S(7, 'rgba(40,20,20,.28)'); }
  for (const d of [-1, 1]) { soft(d * 46, 8, 52, 'rgba(120,50,30,.2)', 1.05); soft(d * 78, 52, s.blush ? 34 : 26, s.blush ? 'rgba(226,80,80,.5)' : 'rgba(214,84,62,.26)', .75); }
  if (f.stubble) { soft(0, 86, 92, 'rgba(60,45,40,.3)', .8); x.fillStyle = 'rgba(50,36,30,.55)'; for (const [a, b] of STUB) { x.beginPath(); x.arc(a, b, 1.8, 0, TAU); x.fill(); } }
  const drop = (X, Y, h) => { x.beginPath(); x.moveTo(X, Y - h * 1.5); x.quadraticCurveTo(X + h * .9, Y, X, Y + h * .8); x.quadraticCurveTo(X - h * .9, Y, X, Y - h * 1.5); x.fillStyle = 'rgba(150,205,250,.9)'; x.fill(); E(X - h * .2, Y, h * .16, h * .3, '#fff'); };
  if (f.tear > 0) drop(66, 44 + (f.tear % 1) * 95, 13); if (f.sweat > 0) drop(-90, -30 + (f.sweat % 1) * 60, 12);
  if (f.jaw > 0) { const h = 150 * f.jaw + 30; hole(() => { x.beginPath(); x.roundRect(-52, 60, 104, h, 46); }, 60, 60 + h, 18, f.jaw > .7); return; }
  const y = 80;
  if (s.must) { x.beginPath(); x.moveTo(-44, 74); x.quadraticCurveTo(-20, 50, 0, 61); x.quadraticCurveTo(20, 50, 44, 74); x.quadraticCurveTo(20, 74, 0, 70); x.quadraticCurveTo(-20, 74, -44, 74); x.fillStyle = css(s.must); x.fill(); x.strokeStyle = 'rgba(40,30,30,.35)'; x.lineWidth = 1.5; for (let i = -38; i < 40; i += 6) { x.beginPath(); x.moveTo(i, 72); x.lineTo(i * .8, 60 + Math.abs(i) * .12); x.stroke(); } }
  const lip = () => soft(0, y + 22, 26, 'rgba(255,220,190,.35)', .4);
  if (f.talk > 0) { const h = 7 + 20 * f.talk, cy = y + (s.must ? 8 : 0); hole(() => { x.beginPath(); x.ellipse(0, cy, 26, h, 0, 0, TAU); }, cy - h, cy + h, Math.min(9, h * .6), h > 14); }
  else if (f.mouth === 'smile') { x.beginPath(); x.arc(0, y - 24, 40, .42, PI - .42); S(7); for (const d of [-1, 1]) soft(d * 39, y - 8, 9, 'rgba(100,40,25,.45)'); lip(); }
  else if (f.mouth === 'grin') hole(() => { x.beginPath(); x.moveTo(-43, y - 15); x.quadraticCurveTo(0, y - 9, 43, y - 15); x.quadraticCurveTo(36, y + 27, 0, y + 28); x.quadraticCurveTo(-36, y + 27, -43, y - 15); x.closePath(); }, y - 14, y + 28, 15, 1);
  else if (f.mouth === 'sad') { x.beginPath(); x.arc(0, y + 30, 34, PI + .45, -.45); S(7); lip(); }
  else if (f.mouth === 'flat') { x.beginPath(); x.moveTo(-26, y + 1); x.quadraticCurveTo(0, y - 3, 26, y + 1); S(7); lip(); }
  else if (f.mouth === 'wavy') { x.beginPath(); x.moveTo(-36, y); for (let i = 0; i < 19; i++) x.lineTo(-36 + i * 4, y + 6 * Math.sin(i * 1.05)); S(7); lip(); }
  else if (f.mouth === 'o') hole(() => { x.beginPath(); x.ellipse(0, y + 4, 17, 21, 0, 0, TAU); }, y - 17, y + 25, 0, 1);
}

// ---- noodle limbs: one small dynamic mesh per character ---------------------------------------
const RS = 9, RG = 8, TV = (RS + 1) * (RG + 1), sph = new THREE.SphereGeometry(1, 10, 7), SV = sph.attributes.position.count;
const cup = (up) => { const g = new THREE.SphereGeometry(1, 16, 6, 0, TAU, up ? 0 : PI / 2, PI / 2); return g; }, EYE = [ // template, how it is painted
  { g: new THREE.SphereGeometry(1, 14, 9), n: 'rim' }, { g: new THREE.SphereGeometry(1, 20, 14), n: 'white' }, { g: new THREE.SphereGeometry(1, 14, 8), n: 'iris' }, { g: new THREE.SphereGeometry(1, 14, 8), n: 'pupil' }, { g: new THREE.SphereGeometry(1, 8, 6), n: 'glint' }, { g: cup(1), n: 'lidU' }, { g: cup(0), n: 'lidL' }, { g: new THREE.TorusGeometry(1, .05, 6, 22).rotateX(PI / 2), n: 'lashU' }, { g: new THREE.TorusGeometry(1, .05, 6, 22).rotateX(PI / 2), n: 'lashL' }, { g: new THREE.SphereGeometry(1, 12, 8), n: 'brow' },
]; let ev = 0; const EO = {}; for (const e of EYE) { EO[e.n] = [ev, e.g.attributes.position, e.g.attributes.normal, e.g.index]; ev += e.g.attributes.position.count; }
const EV0 = 4 * TV + 4 * SV, LV = EV0 + 2 * ev; let limbIdx;
function limbIndex() {
  if (limbIdx) return limbIdx; const I = [];
  for (let t = 0; t < 4; t++) for (let r = 0; r < RS; r++) for (let g = 0; g < RG; g++) { const a = t * TV + r * (RG + 1) + g, d = a + RG + 1; I.push(a, a + 1, d + 1, a, d + 1, d); }
  for (let s = 0; s < 4; s++) { const o = 4 * TV + s * SV; for (let i = 0; i < sph.index.count; i++) I.push(o + sph.index.getX(i)); }
  for (let q = 0; q < 2; q++) for (const n in EO) { const [o, , , ix] = EO[n]; for (let i = 0; i < ix.count; i++) I.push(EV0 + q * ev + o + ix.getX(i)); }
  return (limbIdx = new THREE.Uint16BufferAttribute(I, 1));
}
const SA = Array.from({ length: RG + 1 }, (_, i) => [Math.cos(i * TAU / RG), Math.sin(i * TAU / RG)]);

const DEF = { eyes: 'open', mouth: 'smile', px: 0, py: 0, blink: 0, talk: 0, brow: 0, tear: 0, sweat: 0, stubble: 0, jaw: 0, tearing: 0, sweating: 0 };
let bsG, bsM; function blobShadow() { // soft contact shadow so nobody floats
  if (!bsG) { bsG = new THREE.PlaneGeometry(1.35, 1.15).rotateX(-PI / 2); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); bsM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); } const m = new THREE.Mesh(bsG, bsM); m.renderOrder = 1; m.position.y = .03; return m;
}
export class Toon {
  constructor(spec) {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in);
    this.cv = document.createElement('canvas'); this.cv.width = FW * FS; this.cv.height = Math.round((FY1 - FY0) * FS); this.cx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.face = new THREE.Mesh(faceGeometry(), toon({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.face.renderOrder = 2; this.face.receiveShadow = true;
    this.in.add(this.face);
    this.pos = new Float32Array(LV * 3); this.nrm = new Float32Array(LV * 3); this.col = new Float32Array(LV * 3); this.mts = new Uint8Array(LV * 3);
    const g = (this.lg = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nrm, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('mt', new THREE.BufferAttribute(this.mts, 3)); g.setIndex(limbIndex()); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 2.2);
    this.limbs = solid(g); this.in.add(this.limbs);
    this.f = { ...DEF }; this.t = Math.random() * 9; this.ph0 = Math.random() * 6; this.spd = 0; this.ph = 0; this.pose = 'idle'; this.talking = 0; this.hy = 0; this.hv = 0; this.squash = 0;
    this.e = { u: -.95, l: -.95, r: 0, s: 1, p: 1, b: 0, by: 0 }; this.shadow = blobShadow(); this.g.add(this.shadow);
    this.c = { L: [-165, 150, 10], R: [165, 150, 10], FL: [-56, 14, 0], FR: [56, 14, 0], bL: 1, bR: -1, y: 0, rx: 0, rz: 0, sy: 1 };
    this.cachedBodies = {}; this.wear(spec);
  }
  wear(spec) {
    this.s = { skin: P.SKIN, shirt: P.TEAL, slv: 1, shoe: P.INK, scale: 1, ...spec }; const s = this.s, key = s.id || JSON.stringify(spec);
    if (this.body) this.in.remove(this.body); if (this.hairM) { this.in.remove(this.hairM); this.hairM = null; }
    this.body = this.cachedBodies[key] || (this.cachedBodies[key] = buildBody(s).mesh()); this.in.add(this.body);
    if (s.hair === 'tuft') { this.hairs = this.hairs || [hairTuft(0), hairTuft(1)]; this.setMessy(this.messy); }
    this.g.scale.setScalar(s.scale);
    const C = new THREE.Color(), put = (i, h, k) => { C.set(h); this.col[i * 3] = C.r; this.col[i * 3 + 1] = C.g; this.col[i * 3 + 2] = C.b; const T = KIND[k || (h === s.skin ? 'skin' : 'cloth')]; this.mts[i * 3] = T[0] * 255; this.mts[i * 3 + 1] = T[1] * 255; this.mts[i * 3 + 2] = T[2]; };
    const lid = new THREE.Color(s.skin).multiplyScalar(.86).getHex(), bc = s.brow ?? P.HAIR, EC = { rim: [new THREE.Color(s.skin).multiplyScalar(.5).getHex(), 'skin'], white: [0xF7F4EE, 'glass0'], iris: [0x4A2A16, 'glass0'], pupil: [0x0B0809, 'glass0'], glint: [0xFFFFFF, 'spark'], lidU: [lid, 'skin'], lidL: [lid, 'skin'], lashU: [0x1C1210, 'plain'], lashL: [0x3A2018, 'plain'], brow: [bc, 'hair'] };
    for (let q = 0; q < 2; q++) for (const n in EO) { const [o, a] = EO[n]; for (let i = 0; i < a.count; i++) put(EV0 + q * ev + o + i, ...EC[n]); }
    for (let t = 0; t < 4; t++) for (let r = 0; r <= RS; r++) for (let q = 0; q <= RG; q++) { const k = r / RS; put(t * TV + r * (RG + 1) + q, t < 2 ? (k <= s.slv ? s.shirt : s.skin) : (s.dress || s.sarung || (s.shorts && k > .35) ? s.skin : (s.pants ?? P.NAVY))); }
    for (let i = 0; i < SV * 4; i++) put(4 * TV + i, i < SV * 2 ? s.skin : s.shoe, i < SV * 2 ? 'skin' : 'gloss'); this.lg.attributes.color.needsUpdate = this.lg.attributes.mt.needsUpdate = true; this.key = ''; Object.assign(this.f, s.face || {}); this.baseFace = { ...DEF, ...(s.face || {}) };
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
  part(q, n, cx, cy, cz, rx, ry, rz, pitch = 0, roll = 0, yaw = 0) { // place one eye piece; pitch about x, then roll about z, then yaw about y
    const [o, a, nn] = EO[n], b = EV0 + q * ev + o, P_ = this.pos, N = this.nrm, sp = Math.sin(pitch), cp = Math.cos(pitch), sr = Math.sin(roll), cr = Math.cos(roll), sy = Math.sin(yaw), cy_ = Math.cos(yaw);
    for (let i = 0; i < a.count; i++) { const j = (b + i) * 3; let x = a.getX(i), y = a.getY(i), z = a.getZ(i), u = nn.getX(i), v = nn.getY(i), w = nn.getZ(i), t = y * cp - z * sp; z = y * sp + z * cp; y = t; t = v * cp - w * sp; w = v * sp + w * cp; v = t; x *= rx; y *= ry; z *= rz; u /= rx || 1; v /= ry || 1; w /= rz || 1; t = x * cr - y * sr; y = x * sr + y * cr; x = t; t = u * cr - v * sr; v = u * sr + v * cr; u = t; t = x * cy_ + z * sy; z = z * cy_ - x * sy; x = t; t = u * cy_ + w * sy; w = w * cy_ - u * sy; u = t; const l = Math.hypot(u, v, w) || 1; P_[j] = (cx + x) * K; P_[j + 1] = (cy + y) * K; P_[j + 2] = (cz + z) * K; N[j] = u / l; N[j + 1] = v / l; N[j + 2] = w / l; }
  }
  eyes(dt) {
    const f = this.f, e = this.e, k = 1 - Math.exp(-dt * 30), wide = f.eyes === 'wide', shut = f.eyes === 'closed' || f.blink, hap = f.eyes === 'happy', T = { u: shut ? 1.0 : hap ? -.5 : f.eyes === 'half' ? -.06 : f.eyes === 'sad' ? -.14 : -1.0, l: shut ? -.5 : hap ? .95 : f.eyes === 'half' ? -.6 : -1.15, r: f.eyes === 'sad' ? .3 : 0, s: wide ? 1.5 : 1, p: wide ? .72 : 1, b: f.brow, by: wide ? 24 : hap ? 5 : 0 }; for (const n in T) e[n] += (T[n] - e[n]) * k;
    const px = clamp(f.px + Math.sin(this.t * .53 + this.ph0) * .1 * (wide ? 0 : 1), -1, 1), py = clamp(f.py, -1, 1), rx = 31 * e.s, ry = 35 * e.s, rz = 27 * (1 + (e.s - 1) * .6), y0 = 432;
    for (const q of [0, 1]) {
      const d = q ? 1 : -1, cx = d * (46 + (e.s - 1) * 4), yaw = d * .26, zc = surf(46, 432) - 8, dx = Math.sin(yaw), dz = Math.cos(yaw); this.part(q, 'rim', cx, y0, zc - 5, rx * 1.1, ry * 1.09, rz, 0, 0, yaw); this.part(q, 'white', cx, y0, zc, rx, ry, rz, 0, 0, yaw);
      const gx = px * .5 - d * .1, gy = -py * .42 - (f.eyes === 'half' ? .16 : 0), gz = Math.sqrt(Math.max(.1, 1 - gx * gx - gy * gy)), at = (k2) => { const x = gx * rx * k2, z = gz * rz * k2; return [cx + x * dz + z * dx, y0 + gy * ry * k2, zc + z * dz - x * dx]; }, ay = Math.atan2(gx * rx, gz * rz * 1.4) + yaw, ax = -gy * .9; let c = at(.93); const pr = 17 * e.p * (1 + (e.s - 1) * .2); this.part(q, 'iris', c[0], c[1], c[2], pr, pr * 1.05, 4.2, 0, 0, ay); c = at(.965); this.part(q, 'pupil', c[0], c[1], c[2], pr * .66, pr * .7, 4.2, 0, 0, ay); c = at(1.0); this.part(q, 'glint', c[0] - 5 * e.p, c[1] + 7 * e.p, c[2] + 3.4, 3.8, 4.2, 2, 0, 0, ay); void ax;
      const L = [rx * 1.09, ry * 1.07, rz * 1.17]; this.part(q, 'lidU', cx, y0, zc, ...L, e.u, d * -e.r, yaw); this.part(q, 'lidL', cx, y0, zc, ...L.map((v) => v * .99), -e.l, 0, yaw); this.part(q, 'lashU', cx, y0, zc, ...L.map((v) => v * (this.s.lash ? 1.06 : 1.01)), e.u, d * -e.r, yaw); this.part(q, 'lashL', cx, y0, zc, ...L, -e.l, 0, yaw);
      const by = y0 + 55 + e.by + 0; this.part(q, 'brow', d * 48, by, surf(48, by) + 6, 26, 7.5, 8, 0, -d * e.b * .5 + d * -.08, d * .3);
    }
  }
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
    const f = this.f; f.blink = ((this.t + this.ph0 * 3) % 3.7) < .13 ? 1 : 0; if (this.talking > 0) { this.talking -= dt; f.talk = clamp(Math.sin(this.t * 17) * .7 + .2) + .02; } else f.talk = 0;
    if (f.tearing) f.tear = (this.t * .9) % 1 + .001; else f.tear = 0; if (f.sweating) f.sweat = (this.t * .8) % 1 + .001; else f.sweat = 0; if (this.g.visible) this.eyes(dt); this.shadow.visible = !['ride', 'pillion', 'lie', 'sit', 'chess', 'drive'].includes(this.pose);
    const key = [f.mouth, Math.round(f.talk * 3), Math.round(f.tear * 12), Math.round(f.sweat * 12), f.stubble, Math.round(f.jaw * 12)].join();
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
    const b = new Batch('cloth'), k = K, dark = 0xD8961E;
    for (const s of [-1, 1]) { b.cyl(0xE58A1F, 4.5 * k, 4.5 * k, 32 * k, s * 18 * k, 0, 0, { seg: 6 }); b.ball(0xE58A1F, 9 * k, 4 * k, 17 * k, s * 18 * k, 3 * k, 8 * k, { seg: 8 }); }
    b.ball(P.YEL, 70 * k, 70 * k, 70 * k, 0, 85 * k, 0, { seg: 28 }); b.geo(new THREE.ConeGeometry(1, 1, 4), P.YEL, mat(0, 76 * k, -82 * k, -1.95, 0, 0, 24 * k, 78 * k, 14 * k));
    b.cone(0xF08A24, 17 * k, 52 * k, 0, 62 * k, 86 * k, { rx: PI / 2, k: 'gloss', seg: 16 });
    if (o.cap !== 0) { b.at(mat(0, 122 * k, -4 * k, -.12), () => { b.lathe([[0, 62], [22, 60], [44, 42], [56, 20], [60, 0]].map(([y, r]) => ({ y: y * k, r: r * k, c: P.PINK })), 26, 1, 0, PI * 2, { k: 'gloss' }); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; b.ball(P.PINK, 16 * k, 13 * k, 16 * k, Math.sin(a) * 60 * k, 0, Math.cos(a) * 60 * k, { seg: 8 }); } for (const [a, y, r] of [[0, 40, 44], [.9, 26, 56], [-.9, 26, 56], [2.2, 36, 48], [-2.2, 36, 48], [3.1, 24, 57], [0, 57, 12]]) b.ball(P.WHITE, 8 * k, 6 * k, 8 * k, Math.sin(a) * r * k, y * k, Math.cos(a) * r * k, { seg: 7 }); }); }
    if (o.tie) { b.ext(P.RED, [[-14, 64], [14, 64], [8, 50], [-8, 50]].map((p) => p.map((q) => q * k)), 6 * k, mat(0, 0, 66 * k)); b.ext(P.RED, [[-7, 50], [7, 50], [14, 18], [0, 6], [-14, 18]].map((p) => p.map((q) => q * k)), 6 * k, mat(0, 0, 62 * k)); }
    this.in.add(b.mesh());
    const eye = new Batch(), hap = new Batch();
    for (const s of [-1, 1]) {
      const a = s * .62, cx = Math.sin(a) * 60 * k, cz = Math.cos(a) * 60 * k; const M = mat(cx, 104 * k, cz, 0, a);
      eye.at(M, () => { eye.ball(P.WHITE, 21 * k, 23 * k, 13 * k, 0, 0, 0, { k: 'gloss', seg: 20 }); eye.ball(P.INK, 9 * k, 9 * k, 4 * k, -s * 3 * k, -7 * k, 11.5 * k, { seg: 12, k: 'gloss' }); eye.ball(P.WHITE, 2.6 * k, 2.6 * k, 2 * k, -s * 3 * k - 3 * k, -4 * k, 15 * k, { seg: 8, k: 'gloss' }); eye.box(0x2A1C10, 44 * k, 4 * k, 15 * k, 0, 1 * k, 3 * k); eye.geo(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, PI / 2), dark, mat(0, 3 * k, 0, 0, 0, 0, 23 * k, 24 * k, 15.5 * k)); });
      hap.at(M, () => hap.torus(P.INK, 15 * k, 4 * k, 0, 0, 2 * k, { arc: PI }));
    }
    this.eye = eye.mesh(); this.hap = hap.mesh(); this.in.add(this.eye, this.hap);
    this.w = [-1, 1].map((s) => { const m = new Batch().ball(dark, 10 * k, 24 * k, 36 * k, s * 6 * k, -18 * k, -6 * k).mesh(); m.position.set(s * 62 * k, 96 * k, -4 * k); m.userData.s = s; this.in.add(m); return m; });
    const sh = new Batch(); sh.box(P.INK, 118 * k, 34 * k, 10 * k, 0, 88 * k, 66 * k); sh.box(P.WHITE, 8 * k, 20 * k, 2 * k, -34 * k, 96 * k, 72.5 * k, { rz: -.6 }); sh.box(P.WHITE, 8 * k, 20 * k, 2 * k, 26 * k, 96 * k, 72.5 * k, { rz: -.6 }); this.shades = sh.mesh(); this.shades.visible = false; this.in.add(this.shades);
    const fm = new Batch(); for (const [x, y, z, r] of [[-50, 34, 30, 30], [-15, 22, 52, 34], [30, 26, 46, 32], [60, 42, 10, 26], [-66, 58, 0, 22], [0, 30, -50, 34], [44, 30, -40, 30]]) fm.ball(P.WHITE, r * k, r * k, r * k, x * k, y * k, z * k, { seg: 10 }); this.foam = fm.mesh(); this.foam.visible = false; this.in.add(this.foam);
  }
  update(dt) {
    this.t += dt; const t = this.t; this.flap = Math.max(0, this.flap - dt); const fl = this.flap > 0 ? Math.abs(Math.sin(t * 26)) * 1.1 : Math.max(0, Math.sin(t * .7) - .96) * 6;
    for (const w of this.w) w.rotation.z = w.userData.s * fl; this.hopT = Math.max(0, this.hopT - dt); const h = this.hopT > 0 ? Math.abs(Math.sin(t * 13)) : 0;
    this.in.position.y = h * .12 + (this.fly || 0); this.in.scale.y = 1 + Math.sin(t * 2.6) * .015; this.in.rotation.z = Math.sin(t * 1.3) * .03; this.eye.visible = !this.happy && !this.shades.visible; this.hap.visible = !!this.happy && !this.shades.visible;
  }
  cuit() { this.flap = .5; this.hopT = .5; }
}
export function chicken(kind = 'ayam') {
  const b = new Batch('cloth'), k = K * 1.15, [col, wing, bk] = { ayam: [P.WHITE, 0xE4DED4, P.YEL], jago: [0xB5522B, 0x7A2F1C, P.YEL], bebek: [0xF7F1DC, 0xE2D7B2, 0xF08A24] }[kind];
  for (const s of [-1, 1]) { b.cyl(0xE58A1F, 4 * k, 4 * k, 34 * k, s * 18 * k, 0, 0, { seg: 5 }); b.ball(col === P.WHITE ? wing : wing, 9 * k, 24 * k, 34 * k, s * 66 * k, 80 * k, -8 * k, { seg: 9 }); b.ball(P.WHITE, 19 * k, 21 * k, 9 * k, s * 34 * k, 106 * k, 52 * k, { ry: s * .6, seg: 10 }); b.ball(P.INK, 7 * k, 7 * k, 4 * k, s * 36 * k, 103 * k, 61 * k, { ry: s * .6, seg: 6 }); }
  b.ball(col, 70 * k, 68 * k, 72 * k, 0, 85 * k, 0, { seg: 16 }); b.cone(bk, 15 * k, 42 * k, 0, 68 * k, 84 * k, { rx: PI / 2, seg: 8 }); b.ball(P.RED, 9 * k, 15 * k, 8 * k, 0, 58 * k, 76 * k, { seg: 7 });
  for (const [z, y] of [[-14, 148], [12, 156], [36, 146]]) b.ball(P.RED, 9 * k, 17 * k, 16 * k, 0, y * k, z * k, { seg: 8 }); for (const s of [-1, 0, 1]) b.ball(wing, 9 * k, 40 * k, 16 * k, s * 14 * k, 118 * k, -78 * k, { rx: -.5, seg: 8 });
  const m = b.mesh(), g = new THREE.Group(); g.add(m, blobShadow()); g.children[1].scale.setScalar(.62); g.userData.m = m; return g;
}
export function cat(col = 0xF08A24) {
  const b = new Batch('cloth'), k = K; b.ball(col, 46 * k, 42 * k, 84 * k, 0, 62 * k, 0); b.ball(col, 46 * k, 42 * k, 40 * k, 0, 104 * k, 78 * k); for (const s of [-1, 1]) { b.cone(col, 16 * k, 30 * k, s * 24 * k, 132 * k, 76 * k, { seg: 4 }); for (const z of [-46, 46]) b.cyl(col, 11 * k, 11 * k, 40 * k, s * 22 * k, 0, z * k, { seg: 7 }); b.torus(P.INK, 9 * k, 2.6 * k, s * 18 * k, 106 * k, 115 * k, { arc: PI }); } b.ball(P.PINK, 7 * k, 5 * k, 5 * k, 0, 96 * k, 118 * k, { seg: 6 }); for (const z of [-30, 0, 30]) b.torus(0xC96A12, 43 * k, 5 * k, 0, 62 * k, z * k, { arc: PI }); b.tube(col, [[0, 70 * k, -76 * k], [0, 90 * k, -120 * k], [10 * k, 140 * k, -124 * k]], 10 * k); return b.mesh();
}
