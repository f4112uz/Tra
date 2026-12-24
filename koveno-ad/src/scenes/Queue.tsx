import React from "react";
import { Easing } from "remotion";
import { T, useTall } from "../theme";
import {
  Bars,
  mix,
  ramp,
  settle,
  type Shot,
  Studio,
  type V3,
} from "../studio/kit";
import { Headline, Paper } from "../type";

const pull = Easing.bezier(0.55, 0, 0.45, 1);

/** Opens close on one stroke. Every ticket sound adds another until they leave the frame. */
export const Queue: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const hits = [-2, ...T.sfx.tickets];
  const n = hits.length;
  const gap = tall ? 0.3 : 0.66;
  const r = tall ? 0.105 : 0.225;
  const max = tall ? 9.6 : 10.5;
  const x = (i: number) => (i - (n - 1) / 2) * gap;
  const bars = hits.map((h, i) => {
    const k = i / (n - 1);
    const target = (tall ? 0.42 : 0.62) + max * k ** (tall ? 3.7 : 3.1);
    // Once the surge starts, everything already standing keeps creeping up.
    const swell = 1 + 0.16 * ramp(t, 2.2, 1.3, 0, 1, (v) => v * v) * k;
    return {
      x: x(i),
      h: target * swell * settle(t, h - 0.05, mix(0.5, 0.24, k)),
    };
  });
  const k = ramp(t, -0.4, 3.9, 0, 1, pull);
  const near = tall ? 11 : 8.4;
  const far = tall ? 33.5 : 30;
  const dist = near * (far / near) ** k;
  const look: V3 = [
    mix(x(0) + (tall ? 0.62 : 1.5), 0, k ** 0.8),
    mix(tall ? 0.95 : 0.72, tall ? 4.1 : 3.3, k),
    0,
  ];
  const az = mix(-0.42, -0.21, k);
  const el = mix(0.2, 0.05, k);
  const shot: Shot = {
    eye: [
      look[0] + Math.sin(az) * Math.cos(el) * dist,
      look[1] + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist,
    ],
    look,
    fov: tall ? 26 : 20,
  };
  return (
    <Paper>
      <Studio {...shot} reach={15}>
        <Bars bars={bars} r={r} finish="graphite" max={30} />
      </Studio>
      <Headline
        t={t}
        parts={[
          { vo: "1", to: 2, rows: [2], early: true },
          { vo: "1", from: 2, rows: [3, 3] },
        ]}
        size={tall ? 118 : 128}
      />
    </Paper>
  );
};
