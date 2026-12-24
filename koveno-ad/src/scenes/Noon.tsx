import React from "react";
import { AbsoluteFill } from "remotion";
import { Quaternion, Euler } from "three";
import tallRun from "../baked/queue-tall.json";
import wideRun from "../baked/queue-wide.json";
import { c, inOut, outExpo, pop, lit, set, T, useTall } from "../theme";
import { Headline } from "../type";
import {
  Agent,
  Block,
  blink,
  Bubble,
  hop,
  knock,
  Label,
  landing,
  ramp,
  Set3D,
  Slab,
  type V3,
} from "../toys/kit";

const SAYS = [
  "Hello??",
  "Where's my order?",
  "Anyone there?",
  "It's broken",
  "Refund please",
  "Still waiting...",
  "Help!",
  "I got charged twice",
  "Any update?",
  "Can't log in",
  "??",
  "Is this live?",
  "Wrong size",
  "Hi, anyone?",
];
export const CREW = [
  c.green,
  c.sky,
  c.coral,
  c.grape,
  c.green,
  c.coral,
  c.grape,
  c.green,
  c.sky,
  c.coral,
];

/** The same camera opens and closes the story. */
const useLens = (tall: boolean) =>
  tall
    ? { eye: [0, 13.4, 25.6] as V3, look: [0, 3.5, 0] as V3, fov: 34 }
    : { eye: [0, 5.9, 20] as V3, look: [0, 2.75, 0] as V3, fov: 26 };

const Clock: React.FC<{
  time: string;
  colon: number;
  shake?: number;
  hopY?: number;
}> = ({ time, colon, shake = 0, hopY = 0 }) => {
  const [hh, mm] = time.split(":");
  return (
    <group position={[0, hopY, -1.4]} rotation={[0, 0, shake]}>
      {[-1, 1].map((x) => (
        <Block
          key={x}
          size={[0.8, 0.7, 0.9]}
          r={0.2}
          color={c.ink}
          position={[x * 2.2, 0.35, 0]}
        />
      ))}
      <Slab
        w={6.9}
        h={3}
        d={1.15}
        r={0.75}
        bevel={0.14}
        color={c.white}
        position={[0, 2.05, 0]}
      >
        <Label
          text={hh}
          w={2.9}
          h={2.4}
          size={2.35}
          weight={800}
          position={[-1.5, 0.1, 0.585]}
        />
        <Label
          text={mm}
          w={2.9}
          h={2.4}
          size={2.35}
          weight={800}
          position={[1.5, 0.1, 0.585]}
        />
        <Label
          text=":"
          w={0.6}
          h={2.4}
          size={2.1}
          weight={800}
          position={[0, 0.2, 0.585]}
          opacity={colon}
        />
      </Slab>
      <Block
        size={[1.5, 0.4, 0.7]}
        r={0.16}
        color={c.coral}
        position={[0, 3.68, 0]}
      />
    </group>
  );
};

export const Queue: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const lens = useLens(tall);
  const run = tall ? tallRun : wideRun;
  const frame = Math.max(0, Math.round(t * T.fps));
  const hits = T.sfx.tickets.filter((h) => h <= t);
  const jolt = hits.reduce(
    (a, h, i) => a + knock(t, h, i % 2 ? 0.05 : -0.05),
    0,
  );
  const push = ramp(t, 0, 3.5, 0, 1, inOut);
  const eye: V3 = [
    jolt * 0.6,
    lens.eye[1] + jolt - push * 0.7,
    lens.eye[2] - push * 1.6,
  ];
  const panic = 1 + 0.55 * ramp(t, 1.66, 0.2);
  // The last message flies at the lens, and its white becomes the spreadsheet.
  const near = ramp(t, 3.16, 0.32, 0, 1, (n) => n * n * n);
  const pitch = Math.atan2(eye[1] - lens.look[1], eye[2]);
  const far = tall ? 13 : 10;
  const dist = far + (0.75 - far) * near;
  return (
    <AbsoluteFill style={{ background: lit(set.queue) }}>
      <Headline
        t={t}
        vo="1"
        rows={tall ? [2, 3, 3] : [5, 3]}
        size={tall ? 152 : 158}
        big={["blew"]}
      />
      <Set3D
        eye={eye}
        look={lens.look}
        fov={lens.fov}
        roll={jolt * 0.05}
        reach={13}
      >
        <Clock time="12:00" colon={t % 1 < 0.5 ? 1 : 0.15} shake={jolt * 0.5} />
        {run.map((o, i) => {
          const f = frame - o.from;
          if (f < 0) {
            return null;
          }
          const at = Math.min(f, o.frames.length / 7 - 1) * 7;
          const [x, y, z, qx, qy, qz, qw] = o.frames.slice(at, at + 7);
          const rot = new Euler().setFromQuaternion(
            new Quaternion(qx, qy, qz, qw),
          );
          return o.kind === "agent" ? (
            <Agent
              key={i}
              position={[x, y, z]}
              rotation={rot}
              color={CREW[i]}
              eyes={panic * blink(t, i)}
            />
          ) : (
            <Bubble
              key={i}
              text={SAYS[(o.i * 5) % SAYS.length]}
              color={o.i % 5 === 3 ? c.coral : c.white}
              ink={o.i % 5 === 3 ? c.white : c.ink}
              position={[x, y, z]}
              rotation={rot}
            />
          );
        })}
        {t > 3.16 ? (
          <Bubble
            text=""
            position={[
              eye[0] * near,
              eye[1] - Math.sin(pitch) * dist + (1 - near) * 3.4,
              eye[2] - Math.cos(pitch) * dist,
            ]}
            rotation={[-pitch, 0, (1 - near) * 0.9]}
          />
        ) : null}
      </Set3D>
      <AbsoluteFill
        style={{ background: "#fbfbfa", opacity: ramp(t, 3.4, 0.07) }}
      />
    </AbsoluteFill>
  );
};

const ASKS = ["Where's my order?", "Can't log in", "Any update?"];

export const Calm: React.FC<{ t: number }> = ({ t }) => {
  const [s, e] = T.scenes.calm;
  const tall = useTall();
  const lens = useLens(tall);
  const k = ramp(t, s - 0.3, e - s + 0.3, 0, 1, (n) => n);
  const spots: V3[] = tall
    ? [
        [-2.05, 0.55, 5],
        [0, 0.55, 7.2],
        [2.05, 0.55, 5],
      ]
    : [
        [-4.2, 0.6, 4.2],
        [0, 0.6, 4.6],
        [4.2, 0.6, 4.2],
      ];
  return (
    <AbsoluteFill style={{ background: lit(set.calm) }}>
      <Headline
        t={t}
        vo="8"
        rows={[2, 2]}
        size={tall ? 178 : 158}
        accent={{ surprises: c.greenDeep }}
      />
      <Set3D
        eye={[
          Math.sin(k * 1.4 - 0.7) * 1.6,
          lens.eye[1] - 0.5,
          lens.eye[2] - 1 + k * 0.8,
        ]}
        look={lens.look}
        fov={lens.fov}
        reach={13}
      >
        <Clock time="12:04" colon={t % 1 < 0.5 ? 1 : 0.15} />
        {/* Thirteen this time: the ten from the opening plus the three added. */}
        {Array.from({ length: 13 }, (_, i) => {
          const back = i < 7;
          const x = back
            ? (i - 3) * (tall ? 1.26 : 1.6)
            : (i - 9.5) * (tall ? 1.3 : 1.6);
          const cheer = T.sfx.answered.reduce(
            (a, h, j) =>
              a +
              hop(t, h + Math.abs(x - spots[j][0]) * 0.03, 0.3) *
                (Math.abs(x - spots[j][0]) < 2 ? 0.5 : 0),
            0,
          );
          return (
            <Agent
              key={i}
              position={[x, 0, back ? 0.6 : 2.3]}
              lift={cheer}
              rotation={[
                0,
                0.14 * Math.sin(t * 1.7 + i),
                0.02 * Math.sin(t * 2.6 + i * 1.3),
              ]}
              color={[c.green, c.sky, c.coral, c.grape][i % 4]}
              eyes={blink(t, i)}
            />
          );
        })}
        {spots.map((p, i) => {
          const done = T.sfx.answered[i];
          const l = landing(t, s + 0.16 + i * 0.13, 8, 0.36);
          const flip = ramp(t, done - 0.14, 0.4, 0, 1, inOut);
          const ok = flip > 0.5;
          return l.seen ? (
            <Bubble
              key={i}
              text={ok ? "Sorted ✓" : ASKS[i]}
              color={ok ? c.green : c.white}
              ink={ok ? c.white : c.ink}
              position={[
                p[0],
                p[1] + 0.25 + l.y + hop(t, done - 0.14, 0.4) * 0.8,
                p[2],
              ]}
              rotation={[
                (ok ? flip - 1 : flip) * Math.PI - 0.12,
                -p[0] * 0.03,
                0,
              ]}
              scale={
                (tall ? 1 : 0.98) *
                (1 +
                  0.12 *
                    (ramp(t, done, 0.12, 0, 1, pop) -
                      ramp(t, done + 0.1, 0.3, 0, 1, outExpo)))
              }
            />
          ) : null;
        })}
      </Set3D>
    </AbsoluteFill>
  );
};
