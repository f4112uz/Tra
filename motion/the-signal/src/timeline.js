// Shared timing. 96 bpm -> 16 bars of 2.5 s -> 40 s. Scene changes sit on beats.
export const T = 40, B = 60 / 96, BAR = 4 * B;
export const CUT = { msg: 3.75, helmet: 6.875, launch: 10, space: 13.125, hole: 20, wreck: 23.125, suit: 27.5, reveal: 30, warn: 31.875, fold: 39.0 };
export const LIFT = 10.75, YEARS = [14.45, 19.1];
// the message, in real Morse. A word is a list of [start, end, letter index] in units.
const CODE = { C: '-.-.', O: '---', M: '--', E: '.', D: '-..', N: '-.', T: '-' };
export function morse(text) { const on = [], ends = []; let u = 0; for (const w of text.split(' ')) { [...w].forEach((c, i) => { for (const s of CODE[c]) { const n = s === '-' ? 3 : 1; on.push([u, u + n]); u += n + 1; } ends.push(u - 1); u += 2; }); u += 4; } return { on, ends, len: u - 7 }; }
export const COME = morse('COME'), WARN = morse('DONT COME'); // the apostrophe is not keyed
export const U1 = .08, U9 = .030;          // seconds per unit: scene 1, scene 9
export const ARRIVE = .04, WARN0 = 32.35;   // first dash lands on the dish; warning starts being keyed
export const AHEAD = [14.7, 17.35];         // the signal, seen from the ship (unit .06)
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => x * x * (3 - 2 * x);
export const outC = x => 1 - (1 - x) ** 3, outQ = x => 1 - (1 - x) ** 5, inC = x => x ** 3, inQ = x => x ** 4;
export const ioC = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
export const spring = (x, f = 1.4, d = 6) => x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x);
export const yearAt = t => 1 + Math.floor(30 * ss(seg(t, ...YEARS)) + 1e-6);
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// torch: 0..1 brightness. It clicks on, stutters, dies as the pilot turns round, and comes back on the reveal.
export const torch = t => t < 23.45 ? 0 : t < 23.53 ? .55 : t < 23.72 ? .06 : t < 29.5 ? 1 : t < 29.56 ? 1 - seg(t, 29.5, 29.56) : t < 30 ? 0 : seg(t, 30, 30.03);
