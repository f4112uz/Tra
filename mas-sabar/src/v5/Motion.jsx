import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import T from '../ep01/timeline.json';
import {track, blinkAt, mouth, typing, wob, envAt} from '../v3/Motion';
import {Scene5} from './Flat';

/* 16 s movement test on old Episode 1 audio (from 3.4 s): wide shot, then a closer one. */
const T0 = 3.4, CUT = 11.45, KEYS = [[6.15, 7.9], [9.9, 11.4], [15.6, 17.0]];
export const Motion5 = () => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps + T0, two = t >= CUT, [open, wide] = mouth(T.lines, T.envSabar, t), tap = typing(KEYS, t);
  const talk = T.lines.some((l) => l.who === 'sabar' && t > l.start - 0.2 && t < l.end + 0.2) ? 1 : 0;
  const energy = talk * [-4, -3, -2, -1, 0, 1, 2].reduce((s, k) => s + envAt(T.envSabar, t + k * 0.05), 0) / 7, breath = Math.sin((t - T0) * 2 * Math.PI / 4.4);
  const look = track([[0, -0.3, 1], [8.0, 0.45, 0.16], [9.6, -0.3, 0.18], [CUT, -0.4, 0.01], [13.2, 0.35, 0.2], [15.4, -0.4, 0.18]], t);
  const close = Math.max(track([[0, 0, 1], [CUT, 0.08, 0.01]], t), blinkAt([[5.2, 0.09, 0.03, 0.16], [8.0, 0.09, 0.03, 0.16], [10.5, 0.09, 0.03, 0.16], [14.4, 0.5, 0.35, 0.6], [17.28, 0.09, 0.03, 0.16]], t));
  const head = track([[0, -0.6, 1], [8.05, 0.9, 0.7], [9.7, -0.6, 0.8], [13.25, 0.7, 0.8], [14.3, 1.5, 1.1], [15.5, -0.4, 0.9]], t);
  const cam = two ? {zoom: track([[0, 1.5, 1], [CUT, 1.62, 8]], t), fx: 566, fy: 1240} : {zoom: track([[0, 1.16, 1], [T0, 1.22, 8]], t), fx: 552, fy: track([[0, 1120, 1], [T0, 1150, 8]], t)};
  return <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><Scene5 {...cam} {...{breath, look, close, open, wide, tap}} lookY={0.03 * wob(t, 3)}
    tilt={head + 0.35 * wob(t, 0) - energy * 0.5} nod={energy * 2.6 + 0.5 * wob(t, 1) - breath * 0.5} arm={0.25 * wob(t * 2.2, 4) * (tap.some((v) => v > 0) ? 1 : 0.3)} /></svg></AbsoluteFill>;
};
