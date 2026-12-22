// Captions: every letter is born as a hairline and swells to black, so a line breathes outward as it arrives.
import { clamp, lerp, outQ, inC } from './timeline.js';
let G; export const setGlyphs = g => { G = g.m; };
const CAP = .8, at = (u, f) => { const i = Math.min(1, Math.floor(u)); return lerp(f(G[i]), f(G[i + 1]), u - i); };
const adv = (a, b, u, tab) => at(u, m => (tab && /[0-9]/.test(a) ? m.g['0'].a : m.g[a].a) + (b && !tab ? m.k[a + b] || 0 : 0));
export function glyph(ctx, c, u, fs, x, y) {
  const i = Math.min(1, Math.floor(u)), f = u - i, a = G[i].g[c], b = G[i + 1].g[c]; let n = 0; const X = () => x + lerp(a.p[n], b.p[n++], f) * fs, Y = () => y - lerp(a.p[n], b.p[n++], f) * fs;
  ctx.beginPath(); for (const o of a.o) { if (o === 'M') ctx.moveTo(X(), Y()); else if (o === 'L') ctx.lineTo(X(), Y()); else if (o === 'Q') { const p = X(), q = Y(), r = X(), s = Y(); ctx.quadraticCurveTo(p, q, r, s); } else ctx.closePath(); } ctx.fill();
}
export const size = (s, W, cap, tr = .012, tab) => { let w = 0; for (let k = 0; k < s.length; k++) w += adv(s[k], s[k + 1], 2, tab) + tr; return Math.min(W / (w - tr), cap / CAP); };
// draws one line, returns its cap height. y = baseline
export function line(ctx, t, { s, fs, x = 540, y, t0, t1, col, stag = .024, tr = .012, tab, min = 0, dur = .55 }) {
  if (t < t0 || t > t1) return; const n = s.length, L = []; let w = 0; const od = .30;
  for (let k = 0; k < n; k++) { const a = t - t0 - k * stag, e = clamp((t - (t1 - od - .12) - (n - 1 - k) * .12 / n) / od); const p = outQ(clamp(a / dur)); const u = lerp(min, 2, p) * (1 - inC(e)); const v = adv(s[k], s[k + 1], u, tab) + tr; const own = at(u, m => m.g[s[k]].a); L.push({ u, w: v, off: tab && /[0-9]/.test(s[k]) ? (v - tr - own) / 2 : 0, a: clamp(a / .10) * (1 - clamp(e * 1.6 - .6)), d: (1 - p) * .10 }); w += v; }
  let q = x - (w - tr) * fs / 2; ctx.fillStyle = col; for (let k = 0; k < n; k++) { const l = L[k]; if (s[k] !== ' ' && l.a > 0) { ctx.globalAlpha = l.a; glyph(ctx, s[k], l.u, fs, q + l.off * fs, y + l.d * fs); } q += l.w * fs; } ctx.globalAlpha = 1;
}
// a stacked caption: every line justified to the same measure
export function caption(ctx, t, lines, t0, t1, col, { y = 250, W = 860, cap = 215, gap = 34, step = .16 } = {}) {
  let b = y; lines.forEach((l, i) => { const o = typeof l === 'string' ? { s: l } : l; const fs = size(o.s, W, o.cap || cap), h = fs * CAP; b += h; line(ctx, t, { ...o, fs, y: b, t0: t0 + (o.at ?? i * step), t1, col: o.col || col }); b += gap; });
}
