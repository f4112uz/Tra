import React from "react";
import { AbsoluteFill } from "remotion";
import { HOURS, NOON, required, WED } from "../data";
import { c, inOut, pop, lit, set, T, useTall } from "../theme";
import { Headline } from "../type";
import {
  Block,
  Crowd,
  type Extra,
  hop,
  knock,
  Label,
  landing,
  ramp,
  Set3D,
  Sign,
  type V3,
} from "../toys/kit";

const LAND = T.sfx.mathLand;
const NEED = required[WED];
const PASTEL = ["#ffffff", "#fff6ea"];

/** One line of agents per hour, exactly as many as that hour needs. */
export const Staffing: React.FC<{ t: number }> = ({ t }) => {
  const [s, e] = T.scenes.math;
  const tall = useTall();
  const size = tall ? 0.66 : 0.86;
  const gap = tall ? 0.6 : 0.8;
  const row = 1.2;
  const lane = (h: number) => (h - 5.5) * row;
  const spot = (h: number, i: number): [number, number] =>
    tall ? [-3 + i * gap, lane(h)] : [lane(h) * 1.04, 1.4 - i * gap];

  const people: Extra[] = [];
  NEED.forEach((n, h) => {
    const noon = h === NOON;
    for (let i = 0; i < n; i++) {
      const at = noon ? LAND + i * 0.012 : s + 0.22 + h * 0.085 + i * 0.03;
      const l = landing(t, at, noon ? 11 : 9, 0.3);
      if (!l.seen) {
        continue;
      }
      const [x, z] = spot(h, i);
      const cheer = noon
        ? hop(t, LAND + 0.72 + i * 0.035, 0.34) * 0.7
        : hop(t, LAND + 0.04 + Math.abs(h - NOON) * 0.035, 0.26) * 0.35;
      people.push({
        x,
        z,
        y: l.y + cheer,
        s: size * (noon ? 1.06 : 1),
        squash: l.squash,
        turn: tall ? 0.15 : 0,
        color: noon ? c.green : PASTEL[h % 2],
      });
    }
  });

  const zoom = ramp(t, LAND - 0.15, 1, 0, 1, inOut);
  const jolt = knock(t, LAND, 0.4);
  const drift = ramp(t, s - 0.26, e - s + 0.4, -1, 1, (n) => n);
  const nx = lane(NOON) * 1.04;
  const look: V3 = tall
    ? [0, 2.9 - zoom * 0.2, 0.2 - zoom * 0.6]
    : [nx * 0.16 * zoom, 2.35, -2.2];
  const eye: V3 = tall
    ? [drift * 1.2, 25 + jolt, 30 - zoom * 1.2]
    : [
        drift * 2.4 + nx * 0.16 * zoom,
        14.6 + jolt - zoom * 0.6,
        21.3 - zoom * 1.2,
      ];
  const sign = ramp(t, LAND + 0.1, 0.34, 0, 1, pop);
  return (
    <AbsoluteFill style={{ background: lit(set.math) }}>
      <Headline
        t={t}
        vo="5"
        rows={tall ? [3, 3, 3] : [5, 4]}
        size={tall ? 124 : 128}
        big={["agents"]}
        accent={{ Koveno: c.greenDeep }}
      />
      <Set3D
        eye={eye}
        look={look}
        fov={tall ? 31 : 27}
        sun={[-8, 15, 9]}
        reach={13}
        shade="#6b3600"
        shadeOpacity={0.2}
        roll={jolt * 0.02}
      >
        {NEED.map((n, h) => {
          const noon = h === NOON;
          const at = s - 0.24 + h * 0.03;
          const k = ramp(t, at, 0.34, 0.001, 1, pop);
          const count = noon
            ? t < LAND
              ? 0
              : n
            : Math.min(
                n,
                Math.max(0, Math.floor((t - s - 0.22 - h * 0.085) / 0.03) + 1),
              );
          const p: V3 = tall
            ? [-4.2, 0.5, lane(h)]
            : [lane(h) * 1.04, 0.5, 2.75];
          const lift = noon ? 0.12 * hop(t, LAND, 0.3) : 0;
          return (
            <group
              key={h}
              position={[p[0], p[1] + lift, p[2]]}
              scale={k}
              rotation={[-0.32, 0, 0]}
            >
              <Block
                size={[1.08, 0.98, 0.36]}
                r={0.14}
                color={noon && t >= LAND ? c.green : c.ink}
              >
                <Label
                  text={noon && t < LAND ? "?" : String(count)}
                  w={1}
                  h={0.66}
                  size={0.58}
                  weight={800}
                  color={c.white}
                  position={[0, 0.12, 0.185]}
                />
                <Label
                  text={`${HOURS[h]}:00`}
                  w={0.95}
                  h={0.28}
                  size={0.22}
                  weight={600}
                  color={c.white}
                  opacity={0.8}
                  position={[0, -0.3, 0.185]}
                />
              </Block>
            </group>
          );
        })}
        <Crowd people={people} max={160} />
        {sign > 0 ? (
          <group
            position={
              tall
                ? [1.1, 2.6 + 0.6 * sign, lane(NOON) - 0.9]
                : [nx, 0.7 + 0.55 * sign, 3.9]
            }
            rotation={[tall ? -0.55 : -0.4, 0, 0.03 * Math.sin(t * 4)]}
            scale={Math.max(0.001, sign) * (tall ? 1.05 : 0.98)}
          >
            <Sign
              top="84 tickets at noon"
              bottom="13 agents"
              w={4.9}
              h={1.9}
              color={c.white}
              ink={c.greenDeep}
            />
          </group>
        ) : null}
      </Set3D>
    </AbsoluteFill>
  );
};
