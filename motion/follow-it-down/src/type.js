// Type under pressure: letters start tall and narrow, and are crushed wide and flat as the dive gets deeper.
import { clamp, lerp, outC, inC } from './timeline.js';
let G; export const setGlyphs = g => { G = g.m; }; export const CAP = () => G[0].cap;
const at = (u, f) => { const i = Math.min(1, Math.floor(u)); return lerp(f(G[i]), f(G[i + 1]), u - i); };
const own = (c, u) => at(u, m => m.g[c].a), adv = (a, b, u, tab) => at(u, m => (tab && /[0-9]/.test(a) ? m.g['0'].a : m.g[a].a) + (b && !tab ? m.k[a + b] || 0 : 0));
export function glyph(ctx, c, u, fx, fy, x, y) {
  const i = Math.min(1, Math.floor(u)), f = u - i, a = G[i].g[c], b = G[i + 1].g[c]; let n = 0; const X = () => x + lerp(a.p[n], b.p[n++], f) * fx, Y = () => y - lerp(a.p[n], b.p[n++], f) * fy;
  ctx.beginPath(); for (const o of a.o) { if (o === 'M') ctx.moveTo(X(), Y()); else if (o === 'L') ctx.lineTo(X(), Y()); else if (o === 'Q') { const p = X(), q = Y(), r = X(), s = Y(); ctx.quadraticCurveTo(p, q, r, s); } else ctx.closePath(); } ctx.fill();
}
export const measure = (s, u, tr, tab) => { let w = 0; for (let k = 0; k < s.length; k++) w += adv(s[k], s[k + 1], u, tab) + tr; return w - tr; };
// find the width setting that makes a line of cap height `cap` exactly W wide (letters only stretch once the axis runs out)
export function fit(s, cap, W, tr = .02, tab) { const fy = cap / CAP(), want = W / fy; let lo = 0, hi = 2; if (measure(s, 0, tr, tab) >= want) hi = 0; else if (measure(s, 2, tr, tab) <= want) lo = 2; else for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; measure(s, m, tr, tab) < want ? lo = m : hi = m; } const u = (lo + hi) / 2; return { u, fy, fx: W / measure(s, u, tr, tab), tr, tab }; }
// never thinner than MINU: long lines get smaller instead
const MINU = .34; export function fitLine(s, cap, W, tr = .02) { const F = fit(s, cap, W, tr); if (F.u >= MINU && F.fx / F.fy > .97) return F; const fy = W / measure(s, MINU, tr); return { u: MINU, fy, fx: fy, tr }; }
// left-aligned line. In: letters drift up out of the dark one by one. Out: they are left behind.
export function line(ctx, s, F, x, y, { age = 9, out = 0, col, stag = .022, sway = 0, a = 1 }) {
  ctx.fillStyle = col; let q = x; for (let k = 0; k < s.length; k++) { const v = adv(s[k], s[k + 1], F.u, F.tab), p = outC(clamp((age - k * stag) / .55)), off = F.tab && /[0-9]/.test(s[k]) ? (v - own(s[k], F.u)) / 2 : 0; const al = a * clamp((age - k * stag) / .22) * (1 - out); if (s[k] !== ' ' && al > .004) { ctx.globalAlpha = al; glyph(ctx, s[k], F.u, F.fx, F.fy, q + off * F.fx, y + (1 - p) * F.fy * .55 + sway * Math.sin(k * .55 + age * 1.7) * 3); } q += (v + F.tr) * F.fx; } ctx.globalAlpha = 1; return q - x;
}
