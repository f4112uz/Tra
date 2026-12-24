import React from "react";
import * as THREE from "three";
import { DAYS } from "../data";
import { c, inOut, linear, useTall } from "../theme";
import {
  type Bar,
  Bars,
  FINISH,
  Ground,
  mix,
  ramp,
  type Shot,
  soften,
  Studio,
  useOnce,
  useProject,
} from "../studio/kit";
import { Headline, Paper } from "../type";
import { QUIET, W } from "./cues";

const { read: READ, forecast: AHEAD, hours: HOURS, peak: PEAK } = W.sfx;
const DAY = 3.4;
const R = 0.09;
const LOAD = [0.94, 0.9, 1, 0.88, 0.84, 0.55, 0.48];
const END = 20.4;

/** One day of tickets: quiet nights, a peak at noon, a second push at three. */
const day = (h: number) =>
  0.86 * Math.exp(-(((h - 11.8) / 2.9) ** 2)) +
  0.62 * Math.exp(-(((h - 16) / 2.6) ** 2));
const TOP = day(12);
/** x = 0 is Monday 00:00 of the week ahead. */
const height = (x: number) => {
  const d = Math.floor(x / DAY);
  const h = (x / DAY - d) * 24;
  const load =
    LOAD[((d % 7) + 7) % 7] * (d < 0 ? 0.93 + 0.05 * Math.sin(d * 2.4) : 1);
  return (day(h) / TOP) * load * 2.7;
};
const smooth = (k: number) => {
  const n = Math.min(1, Math.max(0, k));
  return n * n * (3 - 2 * n);
};

/** One line all the way through: what happened in graphite, what comes next in green. */
const Curve: React.FC<{
  wave: (x: number) => number;
  past: (x: number) => number;
}> = ({ wave, past }) => {
  const N = 900;
  const M = 18;
  const [geo, mat] = useOnce(() => {
    const g = new THREE.BufferGeometry();
    const count = (N + 1) * (M + 1);
    for (const name of ["position", "normal", "color"]) {
      g.setAttribute(
        name,
        new THREE.BufferAttribute(new Float32Array(count * 3), 3),
      );
    }
    const idx: number[] = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j;
        const b = a + M + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    g.setIndex(idx);
    const m = new THREE.MeshPhysicalMaterial({
      ...FINISH.emerald,
      color: "#ffffff",
      vertexColors: true,
      side: THREE.DoubleSide,
    });
    return [g, soften(m)] as const;
  });
  const P = geo.attributes.position;
  const Q = geo.attributes.normal;
  const C = geo.attributes.color;
  const green = new THREE.Color(FINISH.emerald.color as string);
  const dark = new THREE.Color(FINISH.graphite.color as string);
  const col = new THREE.Color();
  const y = (x: number) => R + height(x) * wave(x);
  for (let i = 0; i <= N; i++) {
    const x = mix(-END, END, i / N);
    const slope = (y(x + 0.01) - y(x - 0.01)) / 0.02;
    const len = Math.hypot(1, slope);
    const nx = -slope / len;
    const ny = 1 / len;
    col.copy(green).lerp(dark, past(x));
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2;
      const u = Math.cos(a);
      const v = Math.sin(a);
      const n = i * (M + 1) + j;
      P.setXYZ(n, x + nx * u * R, y(x) + ny * u * R, v * R);
      Q.setXYZ(n, nx * u, ny * u, v);
      C.setXYZ(n, col.r, col.g, col.b);
    }
  }
  P.needsUpdate = Q.needsUpdate = C.needsUpdate = true;
  return (
    <mesh geometry={geo} material={mat} frustumCulled={false} castShadow />
  );
};

export const Busy: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [, e] = W.scenes.busy;
  const front =
    t < AHEAD
      ? mix(-13, 0, ramp(t, READ - 0.2, AHEAD - READ + 0.2, 0, 1, inOut))
      : mix(0, END + 3, ramp(t, AHEAD, 1.7, 0, 1, inOut));
  const drop = 1 - ramp(t, e - 0.3, 0.26, 0, 1, (n) => n * n);
  const wave = (x: number) =>
    (t < READ - 0.2 ? 0 : smooth((front - x) / 2.6)) * drop;
  const past = (x: number) =>
    x < 0 ? smooth((front - x) / 1.4 + 0.2) * (t < READ - 0.2 ? 0 : 1) : 0;

  const go = ramp(t, READ - 0.5, 3.6, 0, 1, inOut);
  // The tall frame holds two days at a time: rest on the past, then follow the line.
  const pan = ramp(t, READ + 1.15, 2.3, 0, 1, inOut);
  const drift = ramp(t, W.scenes.busy[0], e - W.scenes.busy[0], 0, 1, linear);
  const az = mix(0, tall ? 0.42 : 0.44, go) + 0.06 * drift;
  const el = mix(0.035, 0.24, go);
  const dist = tall ? mix(76, 47, go) : mix(44, 33.5, go);
  const look: [number, number, number] = tall
    ? [mix(-6.4, 7.6, pan), mix(3.6, 3.9, go), 0]
    : [mix(-3, 6.2, go), mix(3.35, 3.2, go), 0];
  const shot: Shot = {
    eye: [
      look[0] + Math.sin(az) * Math.cos(el) * dist,
      look[1] + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist,
    ],
    look,
    fov: 20,
  };
  const project = useProject(shot);

  const bars: Bar[] = [];
  for (let d = 0; d < 6; d++) {
    for (let h = 7; h <= 20; h++) {
      const x = (d + h / 24) * DAY;
      const k = ramp(t, HOURS + 0.05 + (d * 14 + h) * 0.0085, 0.5);
      bars.push({ x, h: Math.max(0, height(x) - 0.05) * k * wave(x) });
    }
  }
  const noon = (2 + 12 / 24) * DAY;
  const tip = project([noon, height(noon) + R * 2, 0]);
  const note = ramp(t, PEAK, 0.5) * (1 - ramp(t, e - 0.34, 0.14, 0, 1, linear));
  const lead = tall ? 74 : 64;
  const names = [...(tall ? [-4] : []), -3, -2, -1, 0, 1, 2, 3, 4];
  return (
    <Paper>
      <Studio {...shot} reach={17} aim={[look[0], 0, 0]}>
        <Ground />
        <Curve wave={wave} past={past} />
        <Bars bars={bars} r={0.046} finish="porcelain" max={90} />
      </Studio>
      {names.map((d) => {
        const p = project([(d + 0.5) * DAY, 0, 0.75]);
        const o =
          ramp(
            t,
            d < 0 ? READ + 0.5 + (d + 3) * 0.3 : AHEAD + 0.35 + d * 0.13,
            0.4,
            0,
            1,
            linear,
          ) *
          (1 - ramp(t, e - 0.34, 0.14, 0, 1, linear));
        return o > 0 ? (
          <div
            key={d}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              translate: "-50% 0",
              fontWeight: 500,
              fontSize: tall ? 34 : 28,
              letterSpacing: "-0.01em",
              color: d === 2 && t > PEAK ? c.green : QUIET,
              opacity: o,
            }}
          >
            {DAYS[(d + 7) % 7]}
          </div>
        ) : null;
      })}
      {note > 0 ? (
        <div
          style={{
            position: "absolute",
            left: tip.x,
            top: tip.y - 8,
            opacity: note,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -1,
              bottom: 0,
              width: 2,
              height: lead * note,
              background: c.green,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: lead + 10,
              translate: "-14% 0",
              whiteSpace: "nowrap",
              letterSpacing: "-0.03em",
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: tall ? 54 : 50,
                lineHeight: 1.05,
                color: c.green,
              }}
            >
              84 tickets
            </div>
            <div
              style={{
                fontWeight: 500,
                fontSize: tall ? 34 : 30,
                color: QUIET,
              }}
            >
              next Wednesday, 12:00
            </div>
          </div>
        </div>
      ) : null}
      <Headline
        t={t}
        parts={[
          { vo: "4", rows: tall ? [2, 3] : [5] },
          {
            vo: "5",
            rows: tall ? [3, 4, 4, 2] : [5, 4, 4],
            size: tall ? 66 : 60,
            weight: 500,
            gap: tall ? 30 : 24,
          },
        ]}
        size={tall ? 140 : 128}
        out={e - 0.3}
      />
    </Paper>
  );
};
