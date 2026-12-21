import * as S from './shaders.js';
import { T, B, BAR, bar, BLINK_CUT, LOOP_CLOSE, STRIKES, COUNT, clamp, lerp, seg, ss, outC, outQ, inC, inQ, outE, ioC, ioQ, spring, countEase, countWhen, beat, mulberry } from './timeline.js';
import { setGlyphs, line } from './type.js';
const W = 1080, H = 1920, CX = 540, CY = 1080, R = 320, PI = Math.PI;
const hex = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
let gl, prog = {}, fsq, DATA, ov, ctx, tx = {}, fb = {}, geo = {};

// ------------------------------------------------------------------ GL plumbing
const vsCommon = s => s.replace(/^vec2 P\(\).*$/m, '').replace(/^float grain\(\).*$/m, '');
function mk(name, vs, fs) {
  const p = gl.createProgram();
  for (const [ty, src] of [[gl.VERTEX_SHADER, vs === S.FSQ ? vs : vsCommon(vs)], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + '\n' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type, a.size]; }
  prog[name] = { p, u };
}
let G = {}; // per-subframe globals
function use(name, un = {}) {
  const { p, u } = prog[name]; gl.useProgram(p); const all = { ...G, ...un }; let unit = 0;
  for (const k in u) { const [l, ty, n] = u[k]; const v = all[k]; if (v === undefined) throw new Error(name + ' missing ' + k);
    if (ty === gl.FLOAT) gl.uniform1f(l, v); else if (ty === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (ty === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (ty === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (ty === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); } }
  return p;
}
const quad = (name, un) => { use(name, un); gl.bindVertexArray(fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const buf = (d, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, usage); return b; };
function vao(p, attrs, idx) { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [n, b, size, stride, off, div] of attrs) { const l = gl.getAttribLocation(prog[p].p, n); if (l < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(l, 1); } if (idx) { const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; }
function target(depth) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, depth === 'acc' ? gl.RGBA32F : gl.RGBA16F, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth === true) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { t, f }; }

export async function init(canvas) {
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
  const [g, e] = await Promise.all(['glyphs', 'earth'].map(n => fetch(`data/${n}.json`).then(r => r.json()))); setGlyphs(g); DATA = e;
  for (const [n, v, f] of [['eye', S.FSQ, S.EYE], ['tunnel', S.FSQ, S.TUNNEL], ['heart', S.FSQ, S.HEART], ['earth', S.FSQ, S.EARTH], ['solar', S.FSQ, S.SOLAR], ['glow', S.FSQ, S.GLOW], ['cell', S.CELL_VS, S.CELL_FS], ['rib', S.RIB_VS, S.RIB_FS], ['gal', S.GAL_VS, S.GAL_FS], ['spr', S.SPR_VS, S.SPR_FS], ['copy', S.FSQ, S.COPY], ['type', S.FSQ, S.TYPE], ['final', S.FSQ, S.FINAL], ['sun', S.FSQ, S.SUN]]) mk(n, v, f);
  fsq = vao('copy', [['p', buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2, 2, 0]]);
  fb.scene = target(true); fb.acc = target('acc');
  ov = new OffscreenCanvas(W, H); ctx = ov.getContext('2d', { willReadFrequently: true });
  tx.ov = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx.ov); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  // land mask
  const lc = new OffscreenCanvas(4096, 2048), l = lc.getContext('2d'); l.fillStyle = '#000'; l.fillRect(0, 0, 4096, 2048); l.fillStyle = '#fff';
  for (const poly of DATA.polys) { // unwrap rings across the antimeridian, close Antarctica over the pole, draw wrapped copies
    const rings = poly.map(r => { const q = []; let off = 0; for (let i = 0; i < r.length; i += 2) { if (i) { const d = r[i] - r[i - 2]; if (d > 180) off -= 360; else if (d < -180) off += 360; } q.push([r[i] + off, r[i + 1]]); } const f = q[0], e = q[q.length - 1]; if (Math.abs(e[0] - f[0]) > 180) q.push([e[0], -90], [f[0], -90]); return q; });
    for (const o of [-360, 0, 360]) { l.beginPath(); for (const q of rings) { q.forEach(([lo, la], i) => { const x = (lo + o + 180) / 360 * 4096, y = (90 - la) / 180 * 2048; i ? l.lineTo(x, y) : l.moveTo(x, y); }); l.closePath(); } l.fill('evenodd'); } }
  tx.land = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx.land); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, lc.transferToImageBitmap()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  buildCells(); buildRibbon(); buildGalaxy(); buildSprites();
}

// ------------------------------------------------------------------ geometry
const NC = 300; let cells = [];
function buildCells() {
  // Evans & Fung (1972) red blood cell profile, revolved
  const prof = []; for (let i = 0; i <= 17; i++) { const s = i / 17, r = Math.sin(s * PI / 2); prof.push([r, .82 * Math.sqrt(Math.max(0, 1 - r * r)) * (.0518 * 2 + 2.0026 * r * r * .92 - 4.491 * r ** 4 * .235) ]); }
  const pts = [...prof.map(([r, z]) => [r, -z]), ...prof.slice(0, -1).reverse().map(([r, z]) => [r, z])], v = [], idx = [], M = 34;
  pts.forEach(([r, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(b[1] - a[1]), nz = b[0] - a[0]; [nx, nz] = [(b[1] - a[1]), -(b[0] - a[0])]; const l = Math.hypot(nx, nz) || 1; for (let j = 0; j <= M; j++) { const t = j / M * 2 * PI; v.push(r * Math.cos(t), r * Math.sin(t), z, nx / l * Math.cos(t), nx / l * Math.sin(t), nz / l, r); } });
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const vb = buf(new Float32Array(v)); geo.cellI = buf(new Float32Array(NC * 10), gl.DYNAMIC_DRAW); geo.cellN = idx.length;
  geo.cell = vao('cell', [['aPos', vb, 3, 7, 0], ['aNor', vb, 3, 7, 3], ['aProf', vb, 1, 7, 6], ['iPos', geo.cellI, 4, 10, 0, 1], ['iQ', geo.cellI, 4, 10, 4, 1], ['iMisc', geo.cellI, 2, 10, 8, 1]], new Uint16Array(idx));
  const r = mulberry(11); for (let i = 0; i < NC; i++) cells.push({ a: r() * 2 * PI, r: 2.0 + 4.6 * Math.sqrt(r()), z: r(), s: .72 + .4 * r(), ax: [r() - .5, r() - .5, r() - .5], w: .6 + 1.8 * r(), ph: r() * 6.28, on: r(), tone: (r() - .5) * .16, sp: .85 + .3 * r() });
}
function buildRibbon() { const N = 220, v = []; for (let i = 0; i <= N; i++) { const s = (i / N) ** 1.25; v.push(s, -1, s, 1); } geo.ribN = v.length / 2; geo.rib = vao('rib', [['aS', buf(new Float32Array(v)), 2, 2, 0]]); }
function buildGalaxy() {
  const r = mulberry(5), N = 62000, v = [], ga = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * PI * r());
  for (let i = 0; i < N; i++) { const bulge = r() < .16; const rad = bulge ? Math.abs(ga()) * .13 : .1 + 1.35 * r() ** 1.35; const arm = Math.floor(r() * 2) * PI; const sp = bulge ? r() * 2 * PI : arm + ga() * (.26 + .30 * r()) + (r() < .25 ? ga() * .9 : 0);
    const cls = r(), fib = 260; const ia = r() < .8 ? (Math.floor(r() * fib) + ga() * .13) / fib * 2 * PI : r() * 2 * PI; v.push(rad, sp, ga() * .045 * (bulge ? 1.6 : 1), r(), ia, r() ** .85, cls < .72 ? 0 : cls < .9 ? 1 : 2, 1.5 + 2.4 * r() ** 3 + (r() < .015 ? 4 : 0)); }
  geo.galN = N; const b = buf(new Float32Array(v)); geo.gal = vao('gal', [['aG', b, 4, 8, 0], ['aH', b, 4, 8, 4]]);
}
const SM = 3000; let sprA = new Float32Array(SM * 14), sprN = 0;
function buildSprites() { geo.sprI = buf(sprA, gl.DYNAMIC_DRAW); geo.spr = vao('spr', [['aQ', buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), 2, 2, 0], ['iA', geo.sprI, 4, 14, 0, 1], ['iB', geo.sprI, 4, 14, 4, 1], ['iCol', geo.sprI, 4, 14, 8, 1], ['iK', geo.sprI, 2, 14, 12, 1]]); }
const spr = (x, y, ux, uy, vx, vy, kind, par, col, a) => { if (sprN >= SM || a <= .003) return; sprA.set([x, y, ux, uy, vx, vy, 0, 0, col[0], col[1], col[2], a, kind, par], sprN++ * 14); };
const dot = (x, y, r, kind, par, col, a, rot = 0) => { const c = Math.cos(rot) * r, s = Math.sin(rot) * r; spr(x, y, c, s, -s, c, kind, par, col, a); };
function flushSprites() { if (!sprN) return; gl.bindBuffer(gl.ARRAY_BUFFER, geo.sprI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprA, 0, sprN * 14); use('spr'); gl.bindVertexArray(geo.spr); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sprN); sprN = 0; }

// ------------------------------------------------------------------ eye (scenes 1, 8, 9)
export function eyeState(t) {
  const c = t > 15 ? t - T : t; // seconds relative to the loop point
  // lids: 1=open. closing blink hides the loop; small natural blink at 27.2
  let open = 1;
  const blink = (t0, dn, hold, up) => { const x = t - t0; if (x < 0) return 1; if (x < dn) return 1 - ss(x / dn); if (x < dn + hold) return 0; const y = x - dn - hold; return y < up ? 1.0 * spring(y, 1.35, 9 / up * .45) : 1; };
  if (t >= LOOP_CLOSE) open = Math.min(open, 1 - ss(seg(t, LOOP_CLOSE, LOOP_CLOSE + .16)));
  if (t < 1.2) open = spring(t + .08, 1.25, 7.5);
  open = Math.min(open, t > 26 && t < 28 ? blink(27.24, .11, .03, .3) : 9);
  if (t > 24 && t < 26) { const cl = ioC(seg(t, BLINK_CUT - .42, BLINK_CUT - .02)); open = t < BLINK_CUT + .06 ? lerp(3.6, 0, cl) : 1.0 * spring(t - BLINK_CUT - .06, 1.2, 7.5); }
  if (t >= 29.92) open = spring(t - 29.92, 1.25, 7.5);
  // gaze: glance at the headline, then lock on to the viewer
  const look = (a, b) => ioC(seg(t, a, b)); let gx = 0, gy = 0;
  if (t < 5) { gy = -.15 * spring(t - .28, 1.6, 10) * (1 - look(1.42, 1.56)) ; gx = .16 * look(.62, .70) - .28 * look(.98, 1.06) + .12 * look(1.42, 1.54); }
  else { gy = -.16 * look(25.75, 25.85) * (1 - look(26.75, 26.87)) - .15 * look(27.5, 27.6) * (1 - look(29.0, 29.12)); gx = -.13 * look(25.75, 25.85) + .26 * look(26.25, 26.33) - .13 * look(26.75, 26.87) - .13 * look(27.5, 27.6) + .26 * look(28.2, 28.3) - .13 * look(29.0, 29.12); }
  const dive = seg(t, 2.42, 3.42); const zoomIn = t < 5 ? Math.exp(3.3 * dive ** 2.6) * (1 - .06 * Math.sin(PI * seg(t, 2.1, 2.62))) : 1;
  const push = t < 5 ? 1 + .05 * ss(seg(t, 0, 2.6)) : lerp(1.0, .985, 0) + .0 * c;
  let pup = .36 + .035 * beat(t) - .03 * Math.sin(t * PI * 2 / T * 4);
  if (t < 5) pup += .10 * ss(seg(t, 1.5, 2.6)) + .12 * dive; if (t > 25) pup += .16 * Math.exp(-(t - 25.1) * 2.2) * (t > 25.06 ? 1 : 0);
  return { z: 300 * push * zoomIn, open, gx: gx * (1 - dive), gy: gy * (1 - dive), pup, rot: .12 * Math.sin(t * PI * 2 / T), dive };
}
const irisZ = () => 300;
function drawEye(t, extra = {}) { const e = eyeState(t); quad('eye', { uZ: e.z, uPupil: e.pup, uOpen: e.open, uGaze: [e.gx, e.gy], uPortal: 0, uSpace: 0, uIrisA: 1, uRot: e.rot, ...extra }); }
function lashes(t) {
  const e = eyeState(t); if (e.z > 1200) return; const z = e.z, k = x => 1 - x * x / (2.25 * 2.25), U = x => lerp(.12 + .42 * k(x), .12 - .98 * k(x), e.open);
  ctx.fillStyle = '#1A0710'; const N = 17, o = clamp(e.open, 0, 1.15);
  for (let i = 0; i < N; i++) { const f = i / (N - 1) * 2 - 1, x = f * 2.0, y = U(x) - .005; const len = (.36 + .10 * Math.cos(f * 2.4) + .05 * Math.sin(i * 7.3)) * (.92 + .08 * o);
    const fan = f * 1.05, up = lerp(.95, -1, ss(clamp(o * 1.9))); const wob = .05 * Math.sin(t * 7 + i) * Math.abs(1 - o);
    const dx = Math.sin(fan) * len * 1.05 + wob, dy = up * Math.cos(fan * .8) * len; const mx = x + dx * .30, my = y + dy * .62, ex = x + dx * 1.12, ey = y + dy; const w = .036 - .010 * Math.abs(f);
    const X = v => CX + v * z, Y = v => CY + v * z; ctx.beginPath(); ctx.moveTo(X(x - w), Y(y + .02)); ctx.quadraticCurveTo(X(mx - w * .8), Y(my), X(ex), Y(ey)); ctx.quadraticCurveTo(X(mx + w * .8), Y(my), X(x + w), Y(y + .02)); ctx.closePath(); ctx.fill(); }
}

// ------------------------------------------------------------------ blood (scene 2)
const qAx = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(a / 2) / l; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
function blood(t) {
  const x = t - 2.6; const flow = x * 1.25 + 1.5 * (1 - Math.exp(-Math.max(0, x - .4) * 2)) + .12 * beat(t); // surge with each beat
  const ph = ((t % B) + B) % B; quad('tunnel', { uFlow: flow * 1.5, uBeat: Math.exp(-ph * 2.2), uWave: ph * 5.2 });
  const L = 52, sp = 9.5, d = new Float32Array(NC * 10); let n = 0; const dens = .12 + .88 * ss(seg(t, 3.0, 5.6));
  // hero cell: tumbles up from the glow, ends face-on exactly on the circle
  const h = ioC(seg(t, 3.5, 6.5)), hz = Math.exp(lerp(Math.log(40), Math.log(1400 / R), h)), un = 1 - ss(seg(t, 5.2, 6.55));
  const q = qMul(qAx(1, .35, .1, un * 5.2 + .0), qAx(.2, 1, 0, un * 3.4)); d.set([.9 * Math.sin(t * 1.9) * un, .7 * Math.cos(t * 1.4) * un, hz, 1 + .03 * beat(t), ...q, .14, 1], 0); n++;
  for (const c of cells) { if (c.on > dens) continue; let z = (c.z * L - flow * sp * c.sp) % L; if (z < 0) z += L; z += .5; const born = ss(seg(z, 50, 40)); if (z < .9) continue; const a = c.a + z * .035 + t * .16; const rr = c.r * (1 + 0 * z) * lerp(.35, 1, 1 - seg(z, 20, 52));
    const clear = 1; if (n >= NC) break; const hide = t > 6.2 ? 1 - ss(seg(t, 6.25, 6.6)) * (z < 6 ? 1 : 0) : 1; if (hide <= 0) continue;
    d.set([rr * Math.cos(a), rr * Math.sin(a) * 1.25, z, c.s * born * clear * hide, ...qAx(...c.ax, c.ph + t * c.w), c.tone, 1], n * 10); n++; }
  gl.bindBuffer(gl.ARRAY_BUFFER, geo.cellI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
  use('cell'); gl.bindVertexArray(geo.cell); gl.drawElementsInstanced(gl.TRIANGLES, geo.cellN, gl.UNSIGNED_SHORT, 0, n); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
}

// ------------------------------------------------------------------ heart (scene 3)
const H0 = bar(2) - .10;
function heart(t) {
  const x = t - H0, inn = spring(x - .02, 1.9, 7), out = ioC(seg(t, 9.42, 9.94)); const bt = beat(t);
  const m = clamp(inn, 0, 1.12) * (1 - out); const s = lerp(1, 1.02, m) * (1 + .115 * bt * (t > bar(2) ? 1 : .3)) * lerp(1, 1.0, out);
  const bn = (t - bar(2)) / B, fl = Math.floor(bn), band = 1.4 * (fl + outQ(clamp((bn - fl) * 1.25))) * .72 + .06 * bn;
  quad('heart', { uM: m, uS: s, uSq: [1 + .05 * bt, 1 - .035 * bt], uBand: band, uMask: x < 0 ? 0 : lerp(R * .985, 1500, outC(seg(x, 0, .55)) ** 1.15), uCell: 1 - ss(seg(x, .02, .22)) + ss(seg(t, 9.6, 9.95)) * .0, uDark: 0 });
}

// ------------------------------------------------------------------ earth (scenes 4, 5)
const toDir = (lo, la) => { const a = lo * PI / 180, b = la * PI / 180; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
let LV, BV, DV; const E0 = 10.0;
export function earthCam(t) { const lon = (-78 + 62 * (t - E0) / 3.33 * .82 + 46 * ioC(seg(t, 12.7, 14.2)) + 5 * (t - E0)) * PI / 180, lat = lerp(6, 12, ss(seg(t, 12.7, 14.4))) * PI / 180; const re = R * lerp(1.10, 1.17, ss(seg(t, 12.9, 14.2))) * (1 + .05 * Math.exp(-Math.max(0, t - E0) * 5) * (t > E0 ? 1 : 0)); return { lon, lat, re }; }
function proj(d, c, h = 1) { // world dir -> screen px + facing
  const a = c.lon, x = d[0] * Math.cos(a) - d[2] * Math.sin(a), z = d[0] * Math.sin(a) + d[2] * Math.cos(a), y = d[1]; const cl = Math.cos(c.lat), sl = Math.sin(c.lat); const ny = y * cl - z * sl, nz = y * sl + z * cl; return [G.uC[0] + x * c.re * h, G.uC[1] - ny * c.re * h, nz, x, ny]; }
const tang = (d, c) => { const l = Math.hypot(d[0], d[2]) || 1, e = [d[2] / l, 0, -d[0] / l], n = [-d[1] * d[0] / l, l, -d[1] * d[2] / l]; const f = v => { const a = c.lon, x = v[0] * Math.cos(a) - v[2] * Math.sin(a), z = v[0] * Math.sin(a) + v[2] * Math.cos(a), cl = Math.cos(c.lat), sl = Math.sin(c.lat); return [x * c.re, -(v[1] * cl - z * sl) * c.re]; }; return [f(e), f(n)]; };
function earth(t, o = {}) {
  if (!LV) { LV = DATA.light.map((p, i) => ({ d: toDir(...p), t: i < 1130 ? countWhen(i, 1320, COUNT.light) + (i % 7) * .012 : 11.3 + (i - 1130) * .0112, s: ((i * 7919) % 97) / 97 })); BV = DATA.births.map((p, i) => ({ d: toDir(...p), t: countWhen(i, 126, COUNT.birth) })); DV = DATA.deaths.map((p, i) => ({ d: toDir(...p), t: countWhen(i, 60, COUNT.death), s: ((i * 7919) % 97) / 97 })); }
  const c = { ...earthCam(t), ...(o.cam || {}) }; const fl = []; const mini = c.re / (R * 1.1);
  if (t < 13.6) for (const f of LV) { const a = t - f.t; if (a < 0 || a > .42) continue; const p = proj(f.d, c); if (p[2] < .05) continue; const fk = Math.exp(-a * 9) * (a > .07 && a < .11 ? .25 : 1) + (a > .16 ? .55 * Math.exp(-(a - .16) * 16) : 0); if (f.s > .55) fl.push([...f.d, fk * 1.3]); dot(p[0], p[1], (20 + 28 * f.s) * mini * (.5 + .5 * p[2]), 0, .3, hex(0xFFE98A), fk * .62); dot(p[0], p[1], (5 + 9 * f.s) * mini * (1 + a), 2, 0, hex(0xFFFDE8), clamp(fk * 1.5), f.s * 3); }
  fl.sort((a, b) => b[3] - a[3]); const u = new Float32Array(56); fl.slice(0, 14).forEach((f, i) => u.set(f, i * 4));
  const keep = sprA.slice(0, sprN * 14), kn = sprN; sprN = 0;
  let flash = 0; for (const s of STRIKES) { const a = t - s; if (a >= 0) flash = Math.max(flash, (s === 10 ? .9 : .13) * Math.exp(-a * (s === 10 ? 8 : 12))); /* one flash per strike, no strobing: stays under the 3-per-second photosensitivity limit */ }
  quad('earth', { uLand: tx.land, uRe: c.re, uLon: c.lon, uLat: c.lat, uDawn: ss(seg(t, 13.05, 13.95)), uDusk: ss(seg(t, 14.95, 15.6)) * (1 - ss(seg(t, 16.55, 17.1))), uBg: o.bg ?? 1, uMask: o.mask ?? 1e4, uFlash: flash, uFl: u, uA: 1 });
  sprA.set(keep); sprN = kn; flushSprites();
  // births: a ring opens and a light stays on
  if (t > 13.3 && t < 17.4) { const fade = 1 - ss(seg(t, 16.35, 16.8));
    for (const b of BV) { const a = t - b.t; if (a < 0) continue; const p = proj(b.d, c); if (p[2] < .04) continue; const [e, n] = tang(b.d, c); const r = .02 + .13 * outE(clamp(a / .8)), al = (1 - seg(a, .02, .62)) * .85; spr(p[0], p[1], e[0] * r, e[1] * r, n[0] * r, n[1] * r, 1, .13 * (1 - seg(a, 0, .8)) + .05, hex(0xFFFBE8), al * fade);
      const pop = clamp(spring(a, 2.4, 9), 0, 1.5), tw = .8 + .2 * Math.sin(t * 5 + b.t * 40); const dk = 1 - .62 * ss(seg(t, 14.95, 15.5)); dot(p[0], p[1], 21 * pop * mini, 0, .75, hex(0xFFE27A), .62 * tw * fade * dk); dot(p[0], p[1], 6 * pop * mini, 3, 1, hex(0xFFFDF2), fade * dk); }
    // deaths: lights let go of the ground and drift up
    for (const b of DV) { const a = t - b.t; if (a < 0) continue; const p = proj(b.d, c, 1); if (p[2] < -.1) continue; const k = a / 1.55, h = 430 * k ** 1.45 + 30 * k, sw = 16 * Math.sin(a * 2.4 + b.s * 9) * k; const al = clamp(spring(a, 1.4, 9)) * (1 - ss(clamp(k * .95))) * fade; dot(p[0] + sw, p[1] - h, 40, 0, .35, hex(0xFFB27A), .75 * al); dot(p[0] + sw, p[1] - h, 8 * (1 - .4 * k), 3, 1, hex(0xFFF1DC), al); for (let q = 1; q < 9; q++) dot(p[0] + sw * (1 - q * .09), p[1] - h + q * 13 * k * (1 + k), 4.6 - q * .42, 3, .6, hex(0xFFC9A0), al * (.5 - q * .05)); }
    flushSprites(); }
}
function bolts(t) { // hero strikes, drawn as tapered polygons
  STRIKES.forEach((s, i) => { const a = t - s; if (a < 0 || a > .30) return; const r = mulberry(100 + i * 13), al = a < .05 ? 1 : a < .085 ? .55 : Math.exp(-(a - .085) * 11); const c = earthCam(t); const ang = [-.25, .75, -1.05, .35, -.7][i]; const ex = CX + Math.sin(ang) * c.re * .72, ey = CY - Math.cos(ang) * c.re * .72; const sx = [420, 930, 60, 700, 220][i], sy = -40;
    const path = (x0, y0, x1, y1, n, amp) => { const p = [[x0, y0]]; for (let k = 1; k < n; k++) { const f = k / n; p.push([lerp(x0, x1, f) + (r() - .5) * amp * Math.sin(PI * Math.min(f * 1.3, 1) * .9 + .2), lerp(y0, y1, f) + (r() - .5) * amp * .35]); } p.push([x1, y1]); return p; };
    const draw = (p, w, col, tip = .2) => { ctx.fillStyle = col; ctx.beginPath(); const n = p.length, L = [], Q = []; p.forEach((q, k) => { const a0 = p[Math.max(0, k - 1)], b0 = p[Math.min(n - 1, k + 1)], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, ww = w * lerp(1, tip, k / (n - 1)); const nx = -(b0[1] - a0[1]) / l * ww, ny = (b0[0] - a0[0]) / l * ww; L.push([q[0] + nx, q[1] + ny]); Q.push([q[0] - nx, q[1] - ny]); }); [...L, ...Q.reverse()].forEach((q, k) => k ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.fill(); };
    const main = path(sx, sy, ex, ey, 11, 210); ctx.save(); ctx.globalAlpha = al; ctx.shadowColor = '#B9A8FF'; ctx.shadowBlur = 60; draw(main, i ? 12 : 17, '#FFF6B8'); ctx.shadowBlur = 0; draw(main, i ? 6 : 9, '#FFFFFF');
    for (let b = 0; b < 4; b++) { const k = 2 + Math.floor(r() * 7), q = main[k], dir = r() < .5 ? -1 : 1; draw(path(q[0], q[1], q[0] + dir * (120 + 190 * r()), q[1] + 130 + 170 * r(), 6, 90), 5, '#FFF6B8', .1); } ctx.restore(); });
}

// ------------------------------------------------------------------ solar system (scene 6)
// radius, period(s), phase, width, head, colour
const PL = [[.50, 1.15, 1.2, 5, 9, 0xF7D9B0], [.70, 1.75, 3.9, 8, 13, 0xFFB45C], [.93, 2.6, 0, 11, 16, 0x43E0D0], [1.14, 3.6, 5.0, 8, 12, 0xFF6A4A], [1.40, 5.6, 2.2, 16, 27, 0xFFE0B8], [1.68, 8.0, .4, 13, 23, 0xF2B66B]];
const E_LAND = 17.25; // when the shrinking Earth settles on its orbit
{ const w = 2 * PI / PL[2][1]; PL[2][2] = 1.15 - w * E_LAND; }
const TILT = .40;
const solarS = t => t < 18 ? lerp(3.1, 1, outQ(seg(t, 16.42, 17.6)) * .86 + .14 * ss(seg(t, 16.42, 18))) : Math.exp(-6.2 * inC(seg(t, 19.25, 20.02)));
function solar(t) {
  const sc = solarS(t), a = 1; const flow = 1500 * (t - 16.4) + 900 * ss(seg(t, 16.5, 18)) + 1500 * inC(seg(t, 18.4, 20)); const spd = ss(seg(t, 16.5, 17.5));
  quad('solar', { uS: sc, uA: a * (1 - ss(seg(t, 19.7, 20.05))), uSpeed: spd * (1 + .5 * seg(t, 19, 20)), uFlowY: flow, uCor: 1.1 * (1 - ss(seg(t, 16.6, 17.6))) + .10 * beat(t) });
  const rib = f => PL.forEach((p, i) => { const g = ss(seg(t, 16.75 + i * .07, 17.7 + i * .07)); if (g <= 0) return; use('rib', { uPl: [p[0], 2 * PI / p[1], p[2], p[3]], uRb: [2.5, 2.1 * g, TILT, 0], uS2: sc, uCol: hex(p[5]), uFront: f, uA2: g * (i === 2 ? 1 : .86) * (1 - ss(seg(t, 19.8, 20.02))) }); gl.bindVertexArray(geo.rib); gl.drawArrays(gl.TRIANGLE_STRIP, 0, geo.ribN); });
  const head = f => { PL.forEach((p, i) => { const th = p[2] + 2 * PI / p[1] * t, z = Math.sin(th); if (f ? z < 0 : z >= 0) return; const g = i === 2 ? (t >= E_LAND ? 1 : 0) : clamp(spring(t - 16.95 - i * .06, 1.6, 7), 0, 1.4); const x = G.uC[0] + p[0] * Math.cos(th) * R * sc, y = G.uC[1] + p[0] * z * TILT * R * sc, r = p[4] * (1 + .28 * z) * g * sc; if (i === 5) spr(x, y, r * 2.1, r * .5, -r * .16, r * .62, 1, .22, hex(0xFFE3B0), g); dot(x, y, r, 4, 0, hex(p[5]), g * (1 - ss(seg(t, 19.8, 20.02)))); if (i === 2) dot(x, y, r * 3.4, 0, 0, hex(0x9FFFF0), .35 * g); }); flushSprites(); };
  rib(0); head(0); // behind the sun -> redraw the sun's disc on top by painting only near-side parts afterwards
  if (sc > .02) { sunDisc(t, sc); } rib(1); head(1);
  // Earth itself falls into place from full frame
  if (t < E_LAND) { const k = seg(t, 16.38, E_LAND), e = ioC(k), th = PL[2][2] + 2 * PI / PL[2][1] * t; const c = earthCam(t); const re = Math.exp(lerp(Math.log(c.re), Math.log(PL[2][4] * 1.25), ioC(clamp(k * 1.02)))); const px = PL[2][0] * Math.cos(th) * R * sc, py = PL[2][0] * Math.sin(th) * TILT * R * sc; const old = G.uC; const m = ss(clamp((k - .18) / .82)); G.uC = [old[0] + px * m, old[1] + py * m]; earth(t, { bg: 1 - ss(seg(t, 16.38, 16.92)), cam: { re } }); G.uC = old; }
}
function sunDisc(t, sc) { // the solid disc again, so far-side ribbons pass behind it
  gl.enable(gl.SCISSOR_TEST); const r = Math.ceil(.32 * R * sc * 1.0) + 2; gl.scissor(Math.round(G.uC[0]) - r, Math.round(H - G.uC[1]) - r, 2 * r, 2 * r);
  quad('sun', { uS: sc }); gl.disable(gl.SCISSOR_TEST);
}

// ------------------------------------------------------------------ galaxy -> iris (scenes 7, 8)
const SUNP = [.52, .30]; let SV;
function galaxy(t) {
  const z = seg(t, 19.6, 21.0), gs = Math.exp(lerp(Math.log(26), Math.log(1.18), outC(z) * .92 + .08 * z)) * lerp(1, .86, ss(seg(t, 21, 24))); const mv = ss(seg(t, 19.7, 21.0)); const off = [-SUNP[0] * R * gs * (1 - mv), -SUNP[1] * R * gs * (1 - mv)];
  const inc = 1 - ioC(seg(t, 22.7, 24.0)), m = ss(seg(t, 23.05, 24.35)), rot = -.30 * (t - 19.5) - 2.4 * inC(seg(t, 22.4, 24.6)) , wind = -3.4 * inC(seg(t, 22.7, 24.3)); const A = ss(seg(t, 19.7, 20.12)); const pup = .36 + .035 * beat(t);
  quad('glow', { uGS: gs, uInc: inc, uRotG: rot + wind * .8, uA: A, uBgA: ss(seg(t, 19.6, 20.0)), uIris: ss(seg(t, 23.1, 24.0)), uOff: off });
  const ia = ss(seg(t, 23.72, 24.35)); if (ia > 0 && t < BLINK_CUT + .05) { const e = eyeState(t); quad('eye', { uZ: 300, uPupil: pup, uOpen: 9, uGaze: [0, 0], uPortal: 0, uSpace: 1, uIrisA: ia, uRot: e.rot }); }
  use('gal', { uGS: lerp(gs, 300 / 320, ss(seg(m, .5, 1))), uInc: inc, uRotG: rot, uM: m, uA: A * (1 - .72 * ss(seg(t, 23.9, 24.6))), uWind: wind, uPupil: pup, uOff: off }); gl.bindVertexArray(geo.gal); gl.drawArrays(gl.POINTS, 0, geo.galN);
  // new stars switching on with the counter
  if (!SV) { const r = mulberry(77); SV = Array.from({ length: 460 }, (_, i) => { const far = r() < .30; const rad = .30 + 1.05 * r() ** 1.1, a = Math.floor(r() * 2) * PI + (r() - .5) * .8; return { t: countWhen(i, 460, [COUNT.stars[0], COUNT.stars[1] + .35]) + r() * .1, far, rad, a, x: r() * W, y: r() * H, s: r() ** 2.2, rot: (r() - .5) * .3, c: r() }; }); }
  const fade = 1 - ss(seg(t, 23.0, 23.7)); if (fade > 0) { for (const s of SV) { const a = t - s.t; if (a < 0) continue; let x, y; if (s.far) { x = s.x; y = s.y; if (y > 180 && y < 640 && x > 60 && x < 1020) continue; } else { const an = s.a - 3.8 * Math.log(s.rad + .06) + rot + wind * 1.4 / (s.rad + .35) / 1; let px = Math.cos(an) * s.rad, py = Math.sin(an) * s.rad * lerp(1, .42, inc); const c = Math.cos(.42 * inc), n = Math.sin(.42 * inc); [px, py] = [c * px + n * py, -n * px + c * py]; x = G.uC[0] + off[0] + px * R * gs; y = G.uC[1] + off[1] + py * R * gs; }
      const pop = spring(a, 2.0, 8), tw = .72 + .28 * Math.sin(t * 6 + s.rot * 60), sz = (s.far ? 1 : .60) * (11 + 40 * s.s) * clamp(pop, 0, 1.6) * (1 + 1.1 * Math.exp(-a * 9)); const col = s.c < .5 ? hex(0xFFF6DC) : s.c < .8 ? hex(0xA9C4FF) : hex(0xFFB3D6); dot(x, y, sz, 2, .4, col, tw * fade, s.rot); dot(x, y, sz * 1.1, 0, 0, col, (s.far ? .30 : .10) * fade); if (s.s > .62 && a < .6) dot(x, y, 20 + 100 * outE(a / .6), 1, .05, col, (1 - a / .6) * .5 * fade); } flushSprites(); }
}

// ------------------------------------------------------------------ type + countdown ring
const CR = '#FFF1DC', INK = '#2A0716'; const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const cnt = (t, [a, b], n) => fmt(Math.max(1, n * countEase(seg(G.tf, a, b)))); const landed = (t, b) => t < b ? 0 : Math.exp(-(t - b) * 7);
function type(t) {
  const L = o => line(ctx, t, o); const block = (t0, t1, rows, col) => rows.forEach((r, i) => L({ t0: t0 + i * .07, t1: t1 - (rows.length - 1 - i) * .035, col, ...r }));
  if (t > 3.3 && t < 6.6) { const a = .62 * ss(seg(t, 3.35, 3.8)) * (1 - ss(seg(t, 6.2, 6.55))); const g = ctx.createRadialGradient(540, 420, 60, 540, 420, 720); g.addColorStop(0, `rgba(44,2,18,${a})`); g.addColorStop(.55, `rgba(44,2,18,${a * .62})`); g.addColorStop(1, 'rgba(44,2,18,0)'); ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1140); ctx.restore(); }
  for (const o of [0, T]) { const u = t - o; if (u > -1 && u < 2) [{ s: 'THE NEXT', cap: 72, y: 288 }, { s: '30', cap: 214, y: 528, tab: true }, { s: 'SECONDS', cap: 72, y: 626 }].forEach((r, i) => line(ctx, u, { t0: -.36 + i * .05, t1: 1.52 - (2 - i) * .035, col: CR, ...r })); }
  const two = (t0, t1, a, b, col) => block(t0, t1, [{ s: a, cap: 134, y: 420 }, { s: b, cap: 134, y: 590 }], col);
  two(1.58, 3.02, 'WILL NEVER', 'HAPPEN AGAIN', CR);
  block(3.45, 6.42, [{ s: 'YOUR BODY BUILDS', cap: 62, y: 282 }, { s: cnt(t, COUNT.cells, 72e6), cap: 156, y: 462, tab: true, kick: landed(t, COUNT.cells[1]) }, { s: 'NEW BLOOD CELLS', cap: 64, y: 578 }], CR);
  block(6.72, 8.24, [{ s: 'YOUR HEART BEATS', cap: 62, y: 282 }, { s: cnt(t, COUNT.heart, 36), cap: 186, y: 494, tab: true, kick: landed(t, COUNT.heart[1]) }, { s: 'TIMES', cap: 64, y: 584 }], INK);
  two(8.30, 9.80, "YOU'VE BEEN", 'HEARING THEM', INK);
  block(10.12, 13.02, [{ s: 'LIGHTNING FLASHES', cap: 58, y: 270 }, { s: cnt(t, COUNT.light, 1320), cap: 170, y: 464, tab: true, kick: landed(t, COUNT.light[1]) }, { s: 'TIMES ON EARTH', cap: 60, y: 580 }], '#FFF3A6');
  block(13.42, 15.02, [{ s: cnt(t, COUNT.birth, 126), cap: 186, y: 398, tab: true, kick: landed(t, COUNT.birth[1]) }, { s: 'BABIES TAKE THEIR', cap: 62, y: 484 }, { s: 'FIRST BREATH', cap: 78, y: 586 }], '#3A0A2E');
  block(15.10, 16.52, [{ s: cnt(t, COUNT.death, 60), cap: 186, y: 398, tab: true, kick: landed(t, COUNT.death[1]) * .4 }, { s: 'PEOPLE TAKE', cap: 62, y: 484 }, { s: 'THEIR LAST', cap: 78, y: 586 }], CR);
  block(16.98, 19.55, [{ s: 'YOU TRAVEL', cap: 62, y: 282 }, { s: cnt(t, COUNT.km, 6900) + ' KM', cap: 156, y: 462, tab: true, kick: landed(t, COUNT.km[1]) }], '#FFD45E');
  L({ s: 'THROUGH THE GALAXY', cap: 60, y: 576, t0: 17.12, t1: 18.50, col: '#FFD45E' }); L({ s: 'SITTING STILL', cap: 76, y: 592, t0: 18.48, t1: 19.58, col: CR });
  block(20.75, 23.05, [{ s: 'THE UNIVERSE LIGHTS', cap: 57, y: 270 }, { s: cnt(t, COUNT.stars, 1e5) + (t >= COUNT.stars[1] ? '+' : ''), cap: 160, y: 456, tab: true, kick: landed(t, COUNT.stars[1]) }, { s: 'NEW STARS', cap: 74, y: 586 }], CR);
  two(25.22, 27.12, 'ALL OF THAT', 'JUST HAPPENED', CR);
  two(27.42, 29.60, 'SO WHAT WILL', 'YOU DO WITH', CR);
}
function youAreHere(t) { // our whole solar system, reduced to one labelled star
  if (t < 19.66 || t > 21.2) return; const a = t - 20.0, z = seg(t, 19.6, 21.0), gs = Math.exp(lerp(Math.log(26), Math.log(1.18), outC(z) * .92 + .08 * z)), mv = ss(seg(t, 19.7, 21.0)); const x = G.uC[0] + SUNP[0] * R * gs * mv, y = G.uC[1] + SUNP[1] * R * gs * mv; const f = 1 - ss(seg(t, 20.85, 21.15));
  dot(x, y, 26 + 70 * Math.exp(-Math.max(0, a) * 7), 2, .3, hex(0xFFE9A8), ss(seg(t, 19.66, 19.84)) * f, .0); dot(x, y, 90, 0, 0, hex(0xFFB23E), .8 * ss(seg(t, 19.66, 19.84)) * f); if (a > 0 && a < .7) dot(x, y, 20 + 330 * outE(a / .7), 1, .035, hex(0xFFE9A8), 1 - a / .7); if (a > .12) dot(x, y, 34, 1, .12, hex(0xFFF1DC), ss(seg(a, .12, .25)) * f); flushSprites();
  if (a > .05) line(ctx, t, { s: 'YOU', cap: 46, W: 150, x, y: y + 100, t0: 20.05, t1: 21.05, col: CR });
}
function ring(t) {
  const col = t < 3.2 ? '#1A0710' : t < H0 + .12 ? CR : t < 10 ? INK : t < 13.5 ? '#FFF3A6' : t < 15.15 ? '#3A0A2E' : t < 25 ? CR : '#1A0710'; const eye = t < 3.2 || t > 25;
  let r = 398; const e = eyeState(t); if (t < 3.5) r = 376 * (1 + 1.6 * inC(seg(t, 2.42, 3.2))); if (t >= 3.2 && t < 5) r = 398 * lerp(.2, 1, spring(t - 3.35, 1.1, 5.5)); if (t > H0 && t < 16.4) r = lerp(398, 428, spring(t - H0, 1.4, 6)); if (t >= 16.4 && t < 20) r = lerp(428, 398, ss(seg(t, 16.4, 17.2))); if (t > 25) r = 376;
  let a = 1; if (t < 3.6) a = t < 2.9 ? 1 : t < 3.2 ? 1 - seg(t, 2.9, 3.15) : seg(t, 3.36, 3.6); if (t > 24.5 && t < 25.05) a = 1 - seg(t, 24.55, 24.7); if (t >= 25.05 && t < 25.6) a = seg(t, 25.3, 25.55); if (a <= 0) return;
  ctx.save(); ctx.fillStyle = col; const refill = t > LOOP_CLOSE ? outC(seg(t, LOOP_CLOSE + .04, 29.98)) : 0; r *= 1 + .010 * beat(t);
  if (eye) { const z = e.z, k = x => 1 - x * x / (2.25 * 2.25), U = x => lerp(.12 + .42 * k(x), .12 - .98 * k(x), e.open); ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 24; i++) { const X = i / 24 * W, x = (X - CX) / z; ctx.lineTo(X, CY + (U(x) + .02) * z); } ctx.lineTo(W, H); ctx.closePath(); ctx.clip(); } // the upper lid covers the clock
  for (let i = 0; i < 30; i++) { const an = PI / 2 + (i + .5) * 2 * PI / 30, age = t - (i + 1); const live = age < 0 || (refill * 30 > i); const p = live ? 0 : outC(clamp(age / .32)); const pop = age >= 0 && !(refill * 30 > i) ? Math.exp(-age * 9) : 0; const cur = age < 0 && age >= -1 && refill === 0 ? ss(clamp((1 + age) * 5)) : 0;
    const len = lerp(34 + cur * 20, 9, p) + pop * 30, w = lerp(9, 9, p) + cur * 4 + pop * 4; ctx.globalAlpha = a * lerp(1, .42, p); ctx.save(); ctx.translate(CX, CY); ctx.rotate(an + PI / 2); ctx.beginPath(); ctx.roundRect(-w / 2, -r - len / 2 - pop * 14, w, len, w / 2); ctx.fill(); ctx.restore(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ frame
export function samples(t) { const near = (a, b) => t > a && t < b; return near(-1, .35) || near(1.4, 1.95) || near(2.6, 3.9) || near(6.35, 7.3) || near(8.0, 8.65) || near(9.4, 10.6) || near(13.0, 13.9) || near(14.75, 15.5) || near(16.3, 20.9) || near(22.6, 25.6) || near(26.8, 27.9) || near(29.2, 31) ? 8 : 4; }
function sub(t, wgt, jit, seed, tf, first, calm) {
  let sh = 0, sx = 0, sy = 0; for (const s of STRIKES) { const a = t - s; if (a >= 0 && a < .6) sh += (s === 10 ? 22 : 9) * Math.exp(-a * 8) * 1; } if (sh) { sx = sh * Math.sin(t * 61); sy = sh * Math.cos(t * 47); }
  if (t > 18.5 && t < 20.3) { const k = 5 * ss(seg(t, 18.5, 19.9)) * (1 - ss(seg(t, 20, 20.3))); sx += k * Math.sin(t * 53); sy += k * Math.sin(t * 41); }
  G = { uJit: jit, uC: [CX + sx, CY + sy], uT: t, uSeed: seed, tf };
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.scene.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const draw2d = first || !calm; if (draw2d) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); }
  if (t < 3.5) { const portal = seg(t, 2.42, 2.85); if (t > 2.42) blood(t); drawEye(t, { uPortal: ss(portal) }); ctx.save(); if (t > 2.42) ctx.globalAlpha = 1 - seg(t, 2.8, 3.05); if (draw2d) lashes(t); ctx.restore(); }
  else if (t < 7.1) { if (t < H0 + .6) blood(t); if (t >= H0) heart(t); }
  else if (t < 10.0) heart(t);
  else if (t < 16.95) { if (t > 16.38) { solar(t); const k = 1 - ss(seg(t, 16.38, 16.9)); if (k > 0) { /* dusk sky dissolves outward from behind the globe */ } } else { if (t < 10.35) heart(9.99); earth(t, { mask: t < 10.4 ? lerp(R * 1.05, 1500, outC(seg(t, 10.0, 10.34))) : 1e4 }); if (draw2d) bolts(t); } }
  else if (t < 20.45) { solar(t); if (t > 19.6) galaxy(t); }
  else if (t < BLINK_CUT + .03) { galaxy(t); if (t > 24.4) { drawEye(t, { uSpace: 1, uIrisA: 0, uGaze: [0, 0] }); if (draw2d) lashes(t); } }
  else { drawEye(t); if (draw2d) lashes(t); }
  youAreHere(t); if (draw2d) { ring(t); type(t); }
  if (draw2d) gl.bindTexture(gl.TEXTURE_2D, tx.ov); if (draw2d) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, ov); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  quad('type', { uTx: tx.ov });
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.acc.f); gl.blendFunc(gl.ONE, gl.ONE); quad('copy', { uTx: fb.scene.t, uW: wgt });
}
export function render(t, n = samples(t), shutter = .55, fps = 60) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.acc.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const seed = Math.floor(t * 15 + 1e-6) % 97 + 1;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; let tt = t + u * shutter / fps; tt = ((tt % T) + T) % T; const jx = ((i * .618034 + .5) % 1) - .5, jy = ((i * .754878 + .5) % 1) - .5; sub(tt, 1 / n, n > 1 ? [jx, jy] : [0, 0], seed, t, i === 0, n < 6); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); G = { uJit: [0, 0], uC: [CX, CY], uT: t, uSeed: seed + 7 }; quad('final', { uTx: fb.acc.t, uVig: .16 }); gl.finish();
}
const px = new Uint8Array(W * H * 4);
export function pixels() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; } // bottom-up rows
