import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import T from '../ep01/timeline.json';
import {viseme} from '../Ep01';
import {Scene3} from './Look';

/* Movement helpers. Nothing snaps: every value eases, the eyes lead and the head follows. */
const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
/* track: [[time, value, seconds to get there], ...] */
export const track = (K, t) => K.reduce((v, [a, b, d]) => v + (b - v) * smooth((t - a) / d), K[0][1]);
export const wob = (t, s) => Math.sin(t * 0.83 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.11 + s * 3.7) * 0.2;
/* blink: [time, close, hold, open] */
export const blinkAt = (B, t) => B.reduce((m, [a, c, h, o]) => Math.max(m, t < a || t > a + c + h + o ? 0 : t < a + c ? smooth((t - a) / c) : t < a + c + h ? 1 : 1 - smooth((t - a - c - h) / o)), 0);
export const envAt = (E, t) => { const f = t * T.fps, i = Math.floor(f), k = f - i; return (E[i] || 0) * (1 - k) + (E[i + 1] || 0) * k; };
/* mouth: average of the shapes around this moment, so it glides from one sound to the next */
export const mouth = (lines, E, t) => { let o = 0, w = 0, n = 0; for (let k = -3; k <= 3; k++) { const q = t + 0.02 + k * 0.022, g = Math.exp(-k * k / 5), l = lines.find((x) => x.who === 'sabar' && q >= x.start - 0.05 && q <= x.end + 0.08); const [a, b] = l ? viseme(l, q, envAt(E, q)) : [0, 1]; o += a * g; w += b * g; n += g; } return [o / n, w / n]; };
export const typing = (S, t) => [0, 1, 2, 3].map((f) => S.reduce((m, [a, b]) => { if (t < a || t > b) return m; const step = 0.17, i = Math.floor((t - a) / step), pick = (j) => (Math.abs(Math.sin(j * 12.9898 + a) * 43758.5453) % 1) * 4 | 0; let v = 0; for (const j of [i - 1, i]) if (j >= 0 && pick(j) === f) { const p = (t - a - j * step) / (step * 1.7); if (p > 0 && p < 1) v = Math.max(v, Math.sin(p * Math.PI)); } return Math.max(m, v); }, 0));

const T0 = 3.4;
export const MotionTest = () => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps + T0, [open, wide] = mouth(T.lines, T.envSabar, t);
  const energy = [-4, -3, -2, -1, 0, 1, 2].reduce((s, k) => s + envAt(T.envSabar, t + k * 0.05), 0) / 7 * (T.lines.some((l) => l.who === 'sabar' && t > l.start - 0.2 && t < l.end + 0.2) ? 1 : 0);
  const look = track([[0, -0.62, 1], [8.0, 0.3, 0.16], [9.6, -0.55, 0.18], [13.3, 0.34, 0.22], [17.4, -0.5, 0.18]], t), turn = track([[0, -0.4, 1], [8.08, 0.5, 0.7], [9.7, -0.4, 0.8], [13.4, 0.5, 0.9], [17.5, -0.2, 0.8]], t);
  const m = track([[0, 0, 1], [11.5, 1, 1.25]], t) + 0.012 * wob(t, 2) * smooth((t - 12.8) / 1), sink = track([[0, 0, 1], [11.9, 1, 1.4]], t);
  return (
    <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><Scene3 zoom={track([[0, 1.16, 1], [T0, 1.24, 16]], t)} fx={552} fy={track([[0, 1120, 1], [T0, 1170, 16]], t)}
      m={Math.max(0, m)} to="chin" breath={Math.sin((t - T0) * 2 * Math.PI / 4.4)} tap={typing([[6.15, 7.9], [9.9, 11.35]], t)} open={open} wide={wide}
      look={look + 0.02 * wob(t, 5)} lookY={track([[0, 0.35, 1], [8.0, -0.05, 0.16], [9.6, 0.35, 0.18], [13.3, -0.05, 0.22], [17.4, 0.3, 0.18]], t)} turn={turn}
      lid={track([[0, 0.52, 1], [11.6, 0.6, 1.2]], t)} blink={blinkAt([[5.2, 0.09, 0.03, 0.16], [8.02, 0.09, 0.03, 0.16], [10.6, 0.09, 0.03, 0.16], [14.5, 0.5, 0.3, 0.6], [17.36, 0.09, 0.03, 0.16]], t)}
      brow={0.25 * energy} nod={sink * 5 + energy * 5 + wob(t, 1) * 1.2} tilt={-3 + turn * 1.6 + wob(t, 0) * 0.5} /></svg></AbsoluteFill>
  );
};
