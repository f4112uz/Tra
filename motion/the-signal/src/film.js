import * as S from './shaders.js';
import { T, B, CUT, LIFT, YEARS, COME, WARN, U1, U9, ARRIVE, WARN0, AHEAD, torch, yearAt, clamp, lerp, seg, ss, outC, outQ, inC, inQ, ioC, spring, mulberry } from './timeline.js';
import { setGlyphs, line, caption, glyph, size } from './type.js';
const W = 1080, H = 1920, PI = Math.PI, hex = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
let gl, prog = {}, fsq, ov, ctx, tx = {}, fb = {}, geo = {}, G = {};

// ------------------------------------------------------------------ GL plumbing
function mk(name, vs, fs) {
  const p = gl.createProgram();
  for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + '\n' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
  prog[name] = { p, u };
}
function use(name, un = {}) {
  const { p, u } = prog[name]; gl.useProgram(p); const all = { ...G, ...un }; let unit = 0;
  for (const k in u) { const [l, ty] = u[k], v = all[k]; if (v === undefined) throw new Error(name + ' missing ' + k);
    if (ty === gl.FLOAT) gl.uniform1f(l, v); else if (ty === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (ty === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (ty === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); } }
}
const quad = (name, un) => { use(name, un); gl.bindVertexArray(fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const tex = (w, h, f, filt = gl.NEAREST) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filt); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
const target = (f, w = W, h = H, n = 1) => { const ts = Array.from({ length: n }, () => tex(w, h, f)), F = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { t: ts[0], ts, f: F }; };
const canvasTex = (w, h, draw) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; draw(x); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c.transferToImageBitmap()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; };
const PIX = { C: '01110 10001 10000 10000 10000 10001 01110', O: '01110 10001 10001 10001 10001 10001 01110', M: '10001 11011 10101 10101 10001 10001 10001', E: '11111 10000 10000 11110 10000 10000 11111', D: '11110 10001 10001 10001 10001 10001 11110', N: '10001 11001 10101 10101 10011 10001 10001', T: '11111 00100 00100 00100 00100 00100 00100', "'": '11 11 01 10 00 00 00' };
let COLS = {}; // right-hand column of every letter, so typing can stop exactly after it

export async function init(canvas) {
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
  setGlyphs(await fetch('data/glyphs.json').then(r => r.json()));
  for (const n of ['DISH', 'DOTS', 'SHIP', 'FLAME', 'SKY', 'PLANET', 'SUIT', 'LENS', 'HOLE', 'WIPE', 'FILL', 'COPY', 'TYPE', 'FINAL']) mk(n, S.FSQ, S[n]); mk('SPR', S.SPR_VS, S.SPR_FS);
  const buf = (d, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u); return b; };
  const attr = (p, n, b, size, stride, off, div) => { const l = gl.getAttribLocation(prog[p].p, n); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(l, 1); };
  for (const n in prog) gl.bindAttribLocation(prog[n].p, 0, n === 'SPR' ? 'aQ' : 'p');
  fsq = gl.createVertexArray(); gl.bindVertexArray(fsq); const fb0 = buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.bindBuffer(gl.ARRAY_BUFFER, fb0); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  geo.sprI = buf(sprA, gl.DYNAMIC_DRAW); geo.spr = gl.createVertexArray(); gl.bindVertexArray(geo.spr); attr('SPR', 'aQ', buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), 2, 2, 0); attr('SPR', 'iA', geo.sprI, 4, 12, 0, 1); attr('SPR', 'iB', geo.sprI, 4, 12, 4, 1); attr('SPR', 'iCol', geo.sprI, 4, 12, 8, 1); gl.bindVertexArray(null);
  fb.scene = target(gl.RGBA16F); fb.b = target(gl.RGBA16F); fb.acc = target(gl.RGBA32F); tx.ov = tex(W, H, gl.RGBA8); ov = new OffscreenCanvas(W, H); ctx = ov.getContext('2d', { willReadFrequently: true });
  // the message as the source emits it, once round the loop
  const md = new Uint8Array(4096), reach = Math.hypot(STAR[0] - 470, STAR[1] - 1235) / 900; for (const [a, b] of COME.on) for (let i = 0; i < 4096; i++) for (const o of [-T, 0]) { const t = i / 4096 * T + o + reach - ARRIVE; if (t >= a * U1 && t < b * U1) md[i] = 255; }
  tx.morse = tex(4096, 1, gl.R8, gl.LINEAR); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4096, 1, gl.RED, gl.UNSIGNED_BYTE, md); tx.morseData = md;
  // dot-matrix words: red = DON'T, green = COME, drawn at 2x from a 5x7 face
  const wd = new Uint8Array(60 * 32 * 2); for (const [s, row, ch, gap] of [["DON'T", 0, 0, 2], ['COME', 18, 1, 4]]) { let x = Math.floor((60 - [...s].reduce((q, c) => q + PIX[c].split(' ')[0].length * 2 + gap, -gap)) / 2); COLS[s] = []; for (const c of s) { const r = PIX[c].split(' '), n = r[0].length; r.forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') for (let a = 0; a < 4; a++) wd[((row + j * 2 + (a >> 1)) * 60 + x + i * 2 + (a & 1)) * 2 + ch] = 255; })); x += n * 2; if (c !== "'") COLS[s].push((x + .5) / 60); x += gap; } }
  tx.words = tex(60, 32, gl.RG8); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 60, 32, gl.RG, gl.UNSIGNED_BYTE, wd);
  tx.name = canvasTex(400, 1360, x => [...'HOPE'].forEach((c, i) => { const fs = 330; x.save(); x.translate(200, 300 + i * 338); x.scale(1.75, 1); glyph(x, c, 2, fs, -size1(c) * fs / 2, 0); x.restore(); }));
  tx.tag = canvasTex(1520, 576, x => { const fs = size('JONAH', 1360, 480); line(x, 9, { s: 'JONAH', fs, x: 760, y: 288 + fs * .4, t0: 0, t1: 99, col: '#fff' }); });
}
const size1 = c => 1 / size(c, 1, 1e9, 0);
function lens() { // trace the light paths round the black hole once per session
  if (fb.lens) return; const N = 1500; const f0 = gl.getParameter(gl.FRAMEBUFFER_BINDING); fb.lens = target(gl.RGBA32F, N, N, 2); gl.viewport(0, 0, N, N); gl.disable(gl.BLEND); quad('LENS', { uRes: [N, N], uInc: .155 }); gl.enable(gl.BLEND); gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, f0);
}
const SM = 1600; let sprA = new Float32Array(SM * 12), sprN = 0; // sprites: kind 0 = additive glow, 1 = ring, 2 = solid disc
const spr = (x, y, ux, uy, vx, vy, kind, col, a) => { if (sprN < SM && a > .003) sprA.set([x, y, ux, uy, vx, vy, kind, 0, ...col, a], sprN++ * 12); };
const dot = (x, y, r, kind, col, a) => spr(x, y, r, 0, 0, r, kind, col, a);
function flush() { if (!sprN) return; gl.bindBuffer(gl.ARRAY_BUFFER, geo.sprI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprA, 0, sprN * 12); use('SPR'); gl.bindVertexArray(geo.spr); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sprN); sprN = 0; }

// ------------------------------------------------------------------ scenes
const STAR = [790, 690], RED = hex(0xFF5A30), CREAM = '#F5EDDC', HOT = '#FF5A36';
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), osc = (t, f, p = 0) => Math.sin(2 * PI * (t * f + p));
const pulse = t => Math.exp(-((t % B) + B) % B * 5);

function dish(t) { // t may run past the loop point: t-40
  const u = t > 20 ? t - T : t, z = inC(seg(u, 2.7, 3.75)), back = 1 - outC(seg(u, -.95, 0)); const tilt = 1500 * z + 700 * back; const e = ss(seg(u, 2.6, 3.7));
  const i = Math.floor(((u + T) % T) / T * 4096) & 4095, mo = tx.morseData[i] / 255;
  quad('DISH', { uTilt: tilt, uMo: mo, uGlow: lerp(1, 2.2, e), uMorse: tx.morse, uStar: star(t) });
}
function star(t) { const u = t > 20 ? t - T : t, e = ss(seg(u, 2.6, 3.7)); return [lerp(STAR[0], 540, e), lerp(STAR[1], 1000, e)]; }

function message(t) {
  if (t < 20) quad('DOTS', { uWords: tx.words, uShowA: 0, uShowB: typed(t, 3.86, .026, COME, 'COME', 0), uNoise: ss(seg(t, 3.2, 3.6)), uDis: 0, uCol: 1 - outC(seg(t, 3.2, 4.05)), uHeat: 0, uA: 1, uBgA: ss(seg(t, 3.25, 3.7)), uPulse: pulse(t), uStar: star(t) });
  else { const col = inC(seg(t, CUT.fold, 39.93)); const dis = ss(seg(t, 35.95, 37.5));
    quad('DOTS', { uWords: tx.words, uShowA: typed(t, WARN0, U9, WARN, "DON'T", 0), uShowB: typed(t, WARN0, U9, WARN, 'COME', 4), uNoise: ss(seg(t, 35.9, 37.0)), uDis: dis * 1.15, uCol: col, uHeat: (1 - ss(seg(t, 36.4, 37.8))), uA: ss(seg(t, 31.62, 31.9)) * (1 - seg(t, 39.9, 39.995)), uBgA: 1 - ss(seg(t, 39.1, 39.75)), uPulse: pulse(t), uStar: STAR }); }
}
function typed(t, t0, u, W_, word, off) { let v = 0; COLS[word].forEach((c, i) => { const e = t0 + W_.ends[off + i] * u; if (t >= e) v = c; }); return v; }

const DAWN = { uSh: hex(0x3A2140), uMi: hex(0xC9806A), uHi: hex(0xFFF0D2), uRimC: hex(0xFFB26A) };
function helmet(t) {
  quad('SKY', { uAlt: 90 - 40 * seg(t, 6.6, 10), uSmoke: 0, uSpace: 0, uVoid: 0, uPad: [-900, 0] });
  const turn = ioC(seg(t, 7.95, 8.95)), z = inQ(seg(t, 9.2, 10.02)); const R = lerp(332 * (1 + .03 * seg(t, 6.8, 9.4)), 2500, z);
  const yaw = lerp(PI + .16 * Math.cos((t - 6.8) * .9), -.04 + .05 * osc(t, .2), turn), c = [540 + 8 * osc(t, .21), 1130 + 6 * osc(t, .33)]; const f = [c[0] + .115 * R, c[1] - .30 * R]; // the rocket's reflection
  const uC = [c[0] - (f[0] - 540) * z, c[1] - (f[1] - 1130) * z]; suit(uC, R, yaw, .02, { ...DAWN, uKey: [-.55, -.45, .7], uGold: 1, uSkull: 0, uSpotI: 0, uSpot: [0, 0], uAmb: 1, uGlare: lerp(-1.5, 1.9, seg(t, 8.45, 9.6)), uKeyI: 1 });
}
const suit = (uC, uR, uYaw, uPitch, o) => quad('SUIT', { uC, uR, uYaw, uPitch, uTag: tx.tag, uBg: 0, ...o });

const alt = t => { const a = Math.max(0, t - LIFT); return a < 2.6 ? 760 * a ** 2.7 : 760 * 2.6 ** 2.7 + (a - 2.6) * 5600; };
function shipState(t) { // position, scale, tilt and roll from the pad to the edge of the hole
  const rise = ss(seg(t, LIFT, 12.9)), sp = ss(seg(t, 12.9, 14.9)), far = ss(seg(t, 19.2, 20.7)), fall = inC(seg(t, 21.2, 22.9));
  let y = lerp(1310, 1190, rise); y = lerp(y, 1270, sp); y = lerp(y, 1540, far); y = lerp(y, 1010, fall); const sc = lerp(lerp(lerp(330, 235, sp), 105, far), 3, fall);
  const sh = 7 * ss(seg(t, 10.0, 10.5)) * (1 - ss(seg(t, 12.4, 13.4))); const x = lerp(500, 540, rise) + 34 * osc(t, .17) * sp * (1 - far) + sh * osc(t, 13.1);
  return { pos: [x, y + sh * osc(t, 17.3, .3)], sc, ro: (.075 * osc(t, .17, .25) * sp) * (1 - far) + .5 * fall, roll: lerp(.0, 2 * PI, ss(seg(t, 13.2, 19.4))) };
}
function ship(t, o) { const s = shipState(t); quad('SHIP', { uPos: s.pos, uSc: s.sc, uRo: s.ro, uRoll: s.roll, uDmg: 0, uRimI: 1, uSpotI: 0, uSpotR: 1, uAmbI: 1, uSpot: [0, 0], uName: tx.name, ...o }); }
function flame(t) { const s = shipState(t), on = ss(seg(t, 10.02, 10.35)), cr = ss(seg(t, 12.8, 14.2)); if (on > 0) quad('FLAME', { uPos: s.pos, uSc: s.sc, uLen: lerp(lerp(.25, 1.35, on), .62, cr) * (1 + .06 * osc(t, 11) + .04 * osc(t, 23)), uA: on * (1 - ss(seg(t, 20.8, 21.4))) }); }

const P = (t0, t1, x0, x1, R, kind, spin, c0, c1, c2, front) => ({ t0, t1, x0, x1, R, kind, spin, c: [c0, c1, c2].map(hex), front });
const WORLDS = [
  P(12.9, 14.9, 830, 1010, 250, 0, .1, 0x3A3F4E, 0x8D8F96, 0xE2DDD2), P(14.2, 16.2, 160, -40, 330, 1, .25, 0x5A1C12, 0xC25A2C, 0xF2B480),
  P(15.2, 17.5, 900, 1060, 450, 2, .5, 0x7A3A26, 0xD79A66, 0xF7E6C6), P(16.6, 18.6, 190, -20, 300, 3, .45, 0x7A5A34, 0xD9B06C, 0xFBECC0), P(17.7, 19.4, 850, 1090, 250, 2.6, .3, 0x163E7A, 0x3F86C8, 0xBFE6F4) ];
function worlds(t) { for (const w of WORLDS) { if (t < w.t0 || t > w.t1) continue; const u = seg(t, w.t0, w.t1), k = lerp(u, u * u, .45), R = w.R * lerp(.45, 1.25, k), m = w.R * 2.4; quad('PLANET', { uPos: [lerp(w.x0, w.x1, k), lerp(-m * .55, H + m * 1.05, k)], uR: R, uKind: Math.round(w.kind), uSpin: t * w.spin + w.t0, uA: 1, uC0: w.c[0], uC1: w.c[1], uC2: w.c[2] }); } }
function ahead(t, a) { // the signal, still calling
  let on = 0; for (const s of AHEAD) for (const [p, q] of COME.on) if (t >= s + p * .06 && t < s + q * .06) on = 1; const x = 540, y = 760, k = a * (.38 + .62 * on);
  dot(x, y, 5.5, 2, [1, .86, .76], a); dot(x, y, 100, 0, RED, .75 * k); spr(x, y, 160, 0, 0, 3.2, 0, RED, k); spr(x, y, 0, 160, 3.2, 0, 0, RED, k); flush();
}
function climb(t) {
  const sp = ss(seg(t, 12.5, 13.5)), v = ss(seg(t, 18.4, 19.8)); quad('SKY', { uAlt: alt(t), uSmoke: outC(seg(t, 10.05, 12.6)) * .95, uSpace: sp, uVoid: v, uPad: [500, 0] });
  if (t > 12.8) worlds(t); if (t > 13.4 && t < 20.2) ahead(t, ss(seg(t, 13.5, 14.3)) * (1 - ss(seg(t, 19.7, 20.1))));
  if (t > 19.55) hole(t);
  const cold = { uSh: hex(0x0A1024), uMi: hex(0x4A5C80), uHi: hex(0xF4F1EA), uRimC: hex(0x8FC4FF) }, warm = { uSh: hex(0x07060C), uMi: hex(0x3A1C18), uHi: hex(0xFFB070), uRimC: hex(0xFF9A4A) }; const k2 = ss(seg(t, 19.8, 20.8));
  const L = {}; for (const k in DAWN) L[k] = mix(mix(DAWN[k], cold[k], sp), warm[k], k2);
  if (t < 22.95) { flame(t); ship(t, { ...L, uL: mix(mix([.75, -.1, .45], [.62, -.35, .5], sp), [.05, -.8, .15], k2), uRimI: lerp(.7, 1.3, k2) }); }
}
function hole(t) {
  lens(); const o = ss(seg(t, 19.7, 20.9)), g = seg(t, 20, 22.5), z = inQ(seg(t, 22.15, 23.12)); const sc = Math.exp(lerp(Math.log(9), Math.log(790), outC(seg(t, 19.6, 21.0)))) * (1 + .10 * g) * Math.exp(2.3 * z);
  quad('HOLE', { uLA: fb.lens.ts[0], uLB: fb.lens.ts[1], uC: [540, lerp(760, 1010, o)], uSc: sc, uA: ss(seg(t, 19.6, 19.95)), uDim: 1 - ss(seg(t, 22.75, 23.1)), uRo: -.16 + .05 * g, uExp: 1.05 });
}

const NIGHT = { uSh: hex(0x05070E), uMi: hex(0x1C2C40), uHi: hex(0x7F9BB0), uRimC: hex(0xFF8A4A) }; let dust = [];
{ const r = mulberry(21); for (let i = 0; i < 150; i++) dust.push([r() * W, r() * H, r(), r(), r()]); }
function motes(t, spot, rad, I, col = [1, .93, .80]) { for (const [x, y, a, b, c] of dust) { const X = (x + (a - .5) * 60 * t + W * 9) % W, Y = (y + (b - .5) * 46 * t + H * 9) % H; const d = Math.hypot(X - spot[0], Y - spot[1]) / rad, l = Math.exp(-d * d * 1.4) * I; dot(X, Y, 3 + 16 * c * c, 0, col, l * (.25 + .45 * a)); } flush(); }
const path = (t, k) => { let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const [a, x, y] = k[i], [b, p, q] = k[i + 1], e = ss(seg(t, a, b)); return [lerp(x, p, e), lerp(y, q, e)]; };
function wreck(t) {
  const u = t - CUT.wreck, z = inC(seg(t, 26.75, 27.52)); quad('FILL', { uCol: [.012, .014, .028, 1] }); lens();
  quad('HOLE', { uLA: fb.lens.ts[0], uLB: fb.lens.ts[1], uC: [150 - 20 * u, 1690 + 8 * u], uSc: 640, uA: ss(seg(t, 23.15, 24.3)), uDim: .30 * (1 - z), uRo: -.35, uExp: 1 });
  const ro = -.36 + .022 * u, base = [600 - 9 * u, 1190], c = Math.cos(ro), s = Math.sin(ro), ph = [.44 * -s * -1 * -1, 0]; // porthole sits at (0,-.44) in ship space
  const sc = 640 * Math.exp(1.9 * z), at = (x, y, S, o) => [o[0] + S * (x * c + y * s), o[1] + S * (-x * s + y * c)]; const w0 = at(0, -.44, 640, base), tgt = [540, 1120], m = ss(z); const q = at(0, -.44, sc, [0, 0]); const pos = [lerp(w0[0], tgt[0], m) - q[0], lerp(w0[1], tgt[1], m) - q[1]];
  const on = torch(t), pt = (x, y) => at(x, y, sc, pos), a = pt(.02, -.86), b = pt(.0, -.44), n = pt(.0, .10); const spot = path(t, [[23.3, a[0] + 330, a[1] - 60], [24.2, ...b], [24.75, b[0] + 12, b[1] + 22], [25.65, ...n], [26.7, n[0], n[1] - 10], [27.3, ...b]]);
  quad('SHIP', { uPos: pos, uSc: sc, uRo: ro, uRoll: 0, uDmg: 1, uRimI: 1.0 * (1 - z), uSpotI: on * 1.12, uSpotR: lerp(330, 520, z), uAmbI: .30 * ss(seg(t, 23.2, 24)), uL: [-.75, .62, .1], uSpot: spot, uName: tx.name, ...NIGHT });
  for (const [x, y, a1, b1, c1] of dust.slice(0, 26)) { const X = (x + 20 * (a1 - .5) * u), Y = y + 24 * (b1 - .5) * u, r = 5 + 26 * c1 * c1, an = a1 * 6 + u * (b1 - .5), d = Math.hypot(X - spot[0], Y - spot[1]) / 360, l = .05 + on * Math.exp(-d * d) * .8; spr(X, Y, r * Math.cos(an), r * Math.sin(an), -r * .4 * Math.sin(an), r * .4 * Math.cos(an), 2, [.62 * l, .56 * l, .50 * l], 1 - z); } flush();
  motes(t, spot, 330, on * .55); if (z > 0) quad('FILL', { uCol: [.008, .010, .02, ss(seg(t, 27.25, 27.5))] });
}
function pilot(t) {
  quad('FILL', { uCol: [.010, .013, .026, 1] }); const u = t - CUT.suit, on = torch(t), hit = t >= 30 ? Math.exp(-(t - 30) * 5) : 0, z = inQ(seg(t, 31.05, 31.9));
  const turn = ioC(seg(t, 28.95, 29.98)), yaw = lerp(PI + .12 - .05 * u, .10 - .05 * Math.max(0, t - 30), turn); const R = lerp(332 * (1 + .015 * u) * (1 + .10 * outC(seg(t, 30, 30.25))), 5200, z);
  const c = [540 + 6 * osc(t, .19) + 16 * hit * osc(t, 15), 1130 + 6 * osc(t, .27) + 12 * hit * osc(t, 19)], e = [c[0] - .17 * R, c[1] - .02 * R], uC = [c[0] - (e[0] - 540) * z, c[1] - (e[1] - 1100) * z];
  const spot = t < 29.5 ? path(t, [[27.5, 160, 760], [28.35, 540, 1120], [29.5, 560, 1110]]) : [540 + 40 * osc(t, .3), 1090];
  suit(uC, R, yaw, t < 30 ? lerp(.05, -.16, turn) : lerp(-.16, .07, spring(t - 30, 1.1, 4.2)), { ...NIGHT, uKey: [-.7, .35, .35], uGold: 0, uSkull: t >= 30 ? 1 : 0, uSpotI: on * ss(seg(t, 27.5, 27.85)), uSpot: spot, uAmb: .34, uGlare: 3, uKeyI: .55 });
  motes(t, spot, 420, on * .5 * (1 - z)); if (z > 0) quad('FILL', { uCol: [.012, .014, .028, ss(seg(t, 31.55, 31.86))] });
}

// ------------------------------------------------------------------ words
function type(t) {
  const h = o => ({ col: HOT, ...o });
  caption(ctx, t, ['SPACE SENT US', h({ s: 'ONE WORD.', at: .55 })], .12, 3.12, CREAM, { y: 175 });
  caption(ctx, t, ['THE REST', 'WAS STATIC.'], 4.95, 6.85, CREAM, { y: 215 });
  caption(ctx, t, ['SOMEONE HAD', 'TO ANSWER.'], 7.0, 8.55, CREAM, { y: 200 });
  caption(ctx, t, ['I SAID YES.'], 8.65, 9.85, CREAM, { y: 330 });
  caption(ctx, t, ['ONE SHIP.', { s: 'ONE SEAT.', at: .625 }], 10.35, 12.75, CREAM, { y: 175 });
  if (t > 14.2 && t < 19.75) { const n = yearAt(G.tf); line(ctx, t, { s: 'YEAR', fs: 150, y: 300, t0: 14.3, t1: 19.7, col: CREAM, tr: .05 }); line(ctx, t, { s: String(n), fs: 420, y: 670, t0: 14.42, t1: 19.7, col: n === 31 ? HOT : CREAM, tab: true, stag: .0 }); }
  caption(ctx, t, ['IT LED ME', { s: 'TO THIS.', at: .4 }], 20.45, 22.6, CREAM, { y: 150 });
  caption(ctx, t, ['SOMEONE GOT', 'HERE FIRST.'], 23.75, 25.45, CREAM, { y: 175 });
  caption(ctx, t, [h({ s: 'IN MY SHIP.' })], 25.62, 27.3, CREAM, { y: 300 });
  caption(ctx, t, ['WEARING', h({ s: 'MY NAME.' })], 28.05, 29.52, CREAM, { y: 175, cap: 205 });
  caption(ctx, t, [h({ s: 'IT WAS ME.' })], 30.32, 31.6, CREAM, { y: 300, cap: 260 });
  caption(ctx, t, ['SO I SENT A WARNING', h({ s: 'BACK IN TIME.', at: .75 })], 32.15, 35.85, CREAM, { y: 300 });
  caption(ctx, t, ['ONLY ONE WORD', 'GOT THROUGH.'], 36.75, 39.35, CREAM, { y: 270 });
}

// ------------------------------------------------------------------ frame
const WIPES = [[6.62, 7.12, [540, 1216], helmet, 30], [9.86, 10.16, [540, 1130], climb, 30]];
export function samples(t) { const near = (a, b) => t > a && t < b; return near(-1, .1) || near(2.9, 4.1) || near(6.55, 7.2) || near(8.1, 8.8) || near(9.4, 10.3) || near(11.2, 13.4) || near(19.5, 20.6) || near(22.2, 23.2) || near(26.8, 27.6) || near(29.1, 30.4) || near(31.2, 32) || near(39.1, 41) ? 8 : 4; }
function scene(t) {
  if (t < 3.72) { dish(t); if (t > 3.2) message(t); } else if (t < 7.12) message(t); else if (t < 10.16) helmet(t); else if (t < CUT.wreck) climb(t); else if (t < CUT.suit) wreck(t); else if (t < CUT.warn) { pilot(t); if (t > 31.62) message(t); } else { if (t > 39.05) dish(t); message(t); }
}
function sub(t, wgt, jit, seed, tf, first, calm) {
  G = { uJit: jit, uT: t, uSeed: seed, tf }; const bind = f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  const wp = WIPES.find(w => t > w[0] && t < w[1]); if (wp) { bind(fb.b); wp[3](t); bind(fb.scene); if (wp[3] === climb) helmet(t); else message(t); quad('WIPE', { uTx: fb.b.t, uFrom: wp[2], uProg: seg(t, wp[0], wp[1]), uCell: wp[4] }); } else { bind(fb.scene); scene(t); }
  if (first || !calm) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); type(t); gl.bindTexture(gl.TEXTURE_2D, tx.ov); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, ov); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  quad('TYPE', { uTx: tx.ov }); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.acc.f); gl.blendFunc(gl.ONE, gl.ONE); quad('COPY', { uTx: fb.scene.t, uW: wgt });
}
export function render(t, n = samples(t), shutter = .55, fps = 60) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.acc.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const seed = Math.floor(t * 15 + 1e-6) % 97 + 1;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; const tt = (((t + u * shutter / fps) % T) + T) % T; const jx = ((i * .618034 + .5) % 1) - .5, jy = ((i * .754878 + .5) % 1) - .5; sub(tt, 1 / n, n > 1 ? [jx, jy] : [0, 0], seed, t, i === 0, n < 6); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); G = { uJit: [0, 0], uT: t, uSeed: seed + 7 }; quad('FINAL', { uTx: fb.acc.t }); gl.finish();
}
const px = new Uint8Array(W * H * 4);
export function pixels() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; } // bottom-up rows
