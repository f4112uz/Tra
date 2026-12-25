import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import T from '../ep01/timeline.json';
import {track, blinkAt, mouth, typing, wob, envAt} from '../v3/Motion';
import {Scene5} from './Flat';

/* 16 s movement test of all four poses on old Episode 1 audio (from 3.4 s). */
const T0 = 3.4, KEYS = [[4.6, 5.6], [6.15, 6.9]];
const SHOTS = [
  {t: T0, pose: 'type', zoom: 1.16, fx: 552, fy: 1120}, {t: 7.2, pose: 'diam', zoom: 1.42, fx: 556, fy: 1215}, {t: 11.2, pose: 'minyak', zoom: 1.42, fx: 545, fy: 1225}, {t: 14.3, pose: 'pasrah', zoom: 1.56, fx: 548, fy: 1240},
];
export const Motion5 = () => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps + T0, S = [...SHOTS].reverse().find((s) => t >= s.t), age = t - S.t, sniff = S.pose === 'minyak', [open, wide] = mouth(T.lines, T.envSabar, t), tap = S.pose === 'type' ? typing(KEYS, t) : [0, 0, 0, 0];
  const talk = T.lines.some((l) => l.who === 'sabar' && t > l.start - 0.2 && t < l.end + 0.2) ? 1 : 0, energy = talk * [-4, -3, -2, -1, 0, 1, 2].reduce((s, k) => s + envAt(T.envSabar, t + k * 0.05), 0) / 7;
  const breath = sniff ? track([[0, -0.6, 1], [11.7, 2.6, 1.0], [13.0, -0.8, 1.1]], t) : Math.sin((t - T0) * 2 * Math.PI / 4.4);
  const look = track([[0, -0.3, 1], [8.3, 0.4, 0.16], [10.2, -0.1, 0.18], [14.3, -0.4, 0.01], [15.3, 0.3, 0.2], [18.0, -0.3, 0.18]], t);
  const close = Math.max(track([[0, 0, 1], [11.2, 0.1, 0.01], [11.35, 1, 0.35], [13.4, 0.1, 0.5]], t), blinkAt([[5.2, 0.09, 0.03, 0.16], [8.3, 0.09, 0.03, 0.16], [10.6, 0.09, 0.03, 0.16], [16.0, 0.3, 0.2, 0.4], [18.0, 0.09, 0.03, 0.16]], t));
  const head = track([[0, -0.6, 1], [8.35, 0.8, 0.7], [10.2, -0.3, 0.8], [11.5, 1.4, 0.9], [13.2, 0, 0.9]], t), brow = track([[0, 0, 1], [11.6, 0.8, 0.6], [13.4, 0, 0.5], [15.35, 0.7, 0.25], [17.0, 0, 0.6]], t);
  return <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><Scene5 pose={S.pose} zoom={S.zoom * (1 + age * 0.008)} fx={S.fx} fy={S.fy} {...{breath, look, close, open, wide, tap, brow}} lookY={0.03 * wob(t, 3)}
    tilt={head + 0.35 * wob(t, 0) - energy * 0.5} nod={energy * 2.6 + 0.5 * wob(t, 1) - breath * 0.5} arm={S.pose === 'type' ? 0.25 * wob(t * 2.2, 4) * (tap.some((v) => v > 0) ? 1 : 0.3) : 0} /></svg></AbsoluteFill>;
};
