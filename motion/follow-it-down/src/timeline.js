// Shared timing. 80 bpm -> 20 bars of 3 s -> 60 s. One unbroken dive: the world scrolls by S(t), the gauge reads depth(t).
export const T = 60, B = .75, BAR = 3;
export const LAND = 45, REVEAL = 48, ASCEND = 56.8, SPLASH = 59.25;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => x * x * (3 - 2 * x);
export const outC = x => 1 - (1 - x) ** 3, outQ = x => 1 - (1 - x) ** 5, inC = x => x ** 3, inQ = x => x ** 4;
export const ioC = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
export const spring = (x, f = 1.4, d = 6) => x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x);
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// where the dive pauses: [from, to, metres]
export const STOPS = [[0, 3.0, 0], [5.3, 8.4, 40], [9.9, 12.5, 332], [14.2, 16.7, 828], [18.0, 20.3, 1000], [21.3, 24.9, 1500], [26.0, 29.8, 2000], [31.1, 34.7, 3800], [36.1, 38.7, 8336], [39.6, 41.7, 8849], [45, 56.8, 10898]];
const TRAVEL = 2700, IDLE = 46, N = 240 * T; // px scrolled between stops; px/s while paused
const S_ = new Float64Array(N + 1);
for (let i = 1, v0 = IDLE; i <= 240 * LAND; i++) { const t = i / 240; let v = IDLE; for (let k = 0; k < STOPS.length - 1; k++) { const a = STOPS[k][1], b = STOPS[k + 1][0]; if (t > a && t < b) v += TRAVEL * (k === 9 ? 2.1 : 1) / (b - a) * 2 * Math.sin(Math.PI * (t - a) / (b - a)) ** 2; } v *= 1 - ss(seg(t, LAND - .4, LAND)); S_[i] = S_[i - 1] + (v0 + v) / 480; v0 = v; }
const BOTTOM = S_[240 * LAND], TOP = -IDLE * (T - SPLASH); // the way up is the way down, run backwards in 2.5 s
for (let i = 240 * LAND + 1; i <= N; i++) { const t = i / 240; S_[i] = t <= ASCEND ? BOTTOM : t < SPLASH ? lerp(BOTTOM, TOP, ss(seg(t, ASCEND, SPLASH) ** 1.15)) : IDLE * (t - T); }
const at = (A, t) => { const x = clamp(t, 0, T) * 240, i = Math.min(N - 1, Math.floor(x)); return lerp(A[i], A[i + 1], x - i); };
export const scroll = t => at(S_, t), speed = t => (scroll(Math.min(T, t + .004)) - scroll(Math.max(0, t - .004))) / (Math.min(T, t + .004) - Math.max(0, t - .004));
// on the way up: the moment of the dive that showed this same stretch of water
export function back(t) { if (t < ASCEND) return t; const s = scroll(t); if (s <= 0) return 0; let lo = 0, hi = LAND; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; scroll(m) < s ? lo = m : hi = m; } return (lo + hi) / 2; }
export function depth(t0) {
  const t = back(t0); if (t < 3) return 3 * ss(seg(t, .2, 3)); for (let k = 0; k < STOPS.length - 1; k++) { const [, a, d0] = STOPS[k], [b, c, d1] = STOPS[k + 1], from = k ? d0 : 3; if (t < b) return from + (d1 - from) * ss(seg(t, a, b)); if (t <= c) return d1; } return 10898;
}
