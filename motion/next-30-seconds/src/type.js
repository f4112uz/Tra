// Kinetic type: every line is justified to the same measure by morphing Archivo's width axis, glyph by glyph.
import { clamp, lerp, spring, inC, outC } from './timeline.js';
let G;
export const setGlyphs = g => { G = g; };
const adv = (M, i, a, b, tab) => { const m = M[i]; let w = /[0-9]/.test(a) && tab ? m.g['0'].a : m.g[a].a; if (b && !tab) w += m.k[a + b] || 0; return w; };
const width = (s, wg, u, tab, tr) => { const M = G.w[wg], i = Math.min(1, Math.floor(u)), f = u - i; let w = 0; for (let k = 0; k < s.length; k++) w += lerp(adv(M, i, s[k], s[k + 1], tab), adv(M, i + 1, s[k], s[k + 1], tab), f) + (k < s.length - 1 ? tr : 0); return w; };
export function layout(s, cap, W, wg = 900, tab = false, tr = .004) {
  const fs = cap / .686; let lo = 0, hi = 2; const want = W / fs;
  if (width(s, wg, 0, tab, tr) >= want) hi = 0; else if (width(s, wg, 2, tab, tr) <= want) lo = 2;
  else for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; width(s, wg, m, tab, tr) < want ? lo = m : hi = m; }
  const u = lo === 2 ? 2 : hi, w0 = width(s, wg, u, tab, tr); const sx = Math.min(1, want / w0);
  const M = G.w[wg], i = Math.min(1, Math.floor(u)), f = u - i, out = []; let x = -w0 * sx / 2;
  for (let k = 0; k < s.length; k++) { const a = lerp(adv(M, i, s[k], s[k + 1], tab), adv(M, i + 1, s[k], s[k + 1], tab), f); const own = lerp(M[i].g[s[k]].a, M[i + 1].g[s[k]].a, f);
    const off = tab && /[0-9]/.test(s[k]) ? (a - own) / 2 : 0; out.push({ c: s[k], x: (x + off * sx) * fs, w: own * fs * sx }); x += (a + tr) * sx; }
  return { g: out, u, fs, sx, w: w0 * sx * fs, wg };
}
export function glyph(ctx, L, c, x, y, sy = 1) {
  const M = G.w[L.wg], i = Math.min(1, Math.floor(L.u)), f = L.u - i, a = M[i].g[c], b = M[i + 1].g[c], kx = L.fs * L.sx, ky = -L.fs * sy; let n = 0;
  const X = () => { const v = lerp(a.p[n], b.p[n], f); n++; return x + v * kx; }, Y = () => { const v = lerp(a.p[n], b.p[n], f); n++; return y + v * ky; };
  ctx.beginPath();
  for (const o of a.o) { if (o === 'M') ctx.moveTo(X(), Y()); else if (o === 'L') ctx.lineTo(X(), Y()); else if (o === 'Q') ctx.quadraticCurveTo(X(), Y(), X(), Y()); else if (o === 'C') ctx.bezierCurveTo(X(), Y(), X(), Y(), X(), Y()); else ctx.closePath(); }
  ctx.fill();
}
// one masked line: letters rise out of the baseline while the line un-squeezes, leave by being pulled up through the cap line
export function line(ctx, t, { s, cap, W = 880, x = 540, y, t0, t1, col, wg = 900, tab = false, dir = 1, stag = .022, kick = 0 }) {
  if (t < t0 || t > t1 + .02) return;
  const n = s.length, open = .80 + .20 * spring(t - t0 - .05, 1.7, 7.5), ex = clamp((t - (t1 - .26)) / .26);
  const L = layout(s, cap, W * open * (1 - .10 * inC(ex)) , wg, tab);
  ctx.save(); ctx.beginPath(); ctx.rect(0, y - cap * 1.10 - 2 - kick * 12, 1080, cap * (s.includes(',') ? 1.41 : 1.30) + kick * 16); ctx.clip(); ctx.fillStyle = col;
  for (let k = 0; k < n; k++) { if (s[k] === ' ') continue; const mid = Math.abs(k - (n - 1) / 2) / Math.max(1, n / 2);
    const st = Math.min(stag * n, .26) * mid, a = t - t0 - st; if (a <= 0) continue;
    const p = spring(a, 1.55, 9.5), e = inC(clamp((ex * 1.35 - .35 * mid)));
    const yy = y + (1 - p) * cap * 1.25 * dir - e * cap * 1.45; glyph(ctx, L, s[k], x + L.g[k].x, yy, 1 + kick * .05); }
  ctx.restore();
}
