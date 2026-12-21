// Shared timing. 72 bpm -> 36 heartbeats in 30 s -> 9 bars of 4. Every scene is one bar.
export const T = 30, BPM = 72, B = 60 / BPM, BAR = 4 * B;
export const bar = n => n * BAR;                       // bar(0)=0 ... bar(9)=30
export const BLINK_CUT = 25.0, LOOP_CLOSE = 29.62;     // mid-film blink; closing blink that hides the loop
export const STRIKES = [10.0, 10.42, 11.25, 12.08, 12.5]; // big bolts (s)
export const COUNT = {                                  // when each on-screen counter runs
  cells: [3.55, 5.75], heart: [6.75, 8.05], light: [10.2, 12.35], birth: [13.5, 14.75], death: [15.2, 16.0], km: [17.05, 18.6], stars: [20.85, 22.45],
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => x * x * (3 - 2 * x);
export const outC = x => 1 - (1 - x) ** 3, outQ = x => 1 - (1 - x) ** 5, inC = x => x ** 3, inQ = x => x ** 4;
export const outE = x => x >= 1 ? 1 : 1 - 2 ** (-10 * x);
export const ioC = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
export const ioQ = x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2;
export const spring = (x, f = 2.2, d = 6) => x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x) ; // x in seconds
export const countEase = x => x >= 1 ? 1 : 1 - (1 - x) ** 3.2;
// inverse of countEase: when does item i of n pop?
export const countWhen = (i, n, [a, b]) => a + (b - a) * (1 - (1 - (i + 1) / n) ** (1 / 3.2));
const bump = (x, a, w) => x < a ? 0 : (x - a < w ? ss((x - a) / w) : Math.exp(-(x - a - w) * 9));
export const beat = t => { const p = ((t % B) + B) % B; return clamp(bump(p, 0, .07) + .55 * bump(p, .27, .07), 0, 1.2); };
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
