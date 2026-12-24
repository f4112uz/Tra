import React from "react";
import { AbsoluteFill } from "remotion";
import { Color } from "three";
import { DAYS, HOURS, NOON, tickets, WED } from "../data";
import { c, inOut, outExpo, pop, lit, set, T, useTall } from "../theme";
import { Headline } from "../type";
import {
  Block,
  Contact,
  hop,
  knock,
  Label,
  ramp,
  roundedBox,
  Set3D,
  Sign,
  Slab,
  type V3,
} from "../toys/kit";

const CSV = T.sfx.csvDrop;
const GROW = T.sfx.chartDraw;
const PEAK_AT = 12.09;
const MAX = tickets[WED][NOON];

/** A CSV goes in, a week of demand comes up out of the board. */
export const Forecast: React.FC<{ t: number }> = ({ t }) => {
  const [s, e] = T.scenes.forecast;
  const tall = useTall();
  const top = tall ? 3.5 : 3.3;
  // Hours run across in the wide frame and away from you in the tall one.
  const at = (d: number, h: number): [number, number] =>
    tall
      ? [(d - 3) * 1.05, (h - 5.5) * 0.82]
      : [(h - 5.5) * 1.12 + 0.6, (d - 3) * 1.05];
  const [bw, bd] = tall ? [8.7, 11] : [15.6, 8.5];
  const [cw, cd] = tall ? [0.74, 0.6] : [0.78, 0.74];

  const drift = ramp(t, s - 0.26, e - s + 0.4, -1, 1, (n) => n);
  const zoom = ramp(t, PEAK_AT - 0.35, 0.9, 0, 1, inOut);
  const jolt = knock(t, CSV, 0.34);
  const az = (tall ? 0.18 : 0.24) * -drift;
  const el = tall ? 0.72 : 0.5;
  const dist = (tall ? 37 : 28.6) - zoom * 2.2;
  const look: V3 = tall ? [0, 3.7, 0] : [0, 3, 0];
  const eye: V3 = [
    Math.sin(az) * Math.cos(el) * dist,
    look[1] + Math.sin(el) * dist + jolt * 0.6,
    Math.cos(az) * Math.cos(el) * dist,
  ];

  const rise = ramp(t, s - 0.2, 0.5, 0, 1, pop);
  const dip = -0.26 * Math.max(0, 1 - Math.abs(t - CSV - 0.06) / 0.12);
  const cIn = ramp(t, s + 0.05, 0.45, 0, 1, pop);
  const fall = ramp(t, CSV - 0.22, 0.22, 0, 1, (n) => n * n);
  const sink = ramp(t, CSV, 0.24, 0, 1, (n) => n);
  const lift = -0.35 * (1 - ramp(t, CSV - 0.45, 0.22, 1, 0, outExpo)) * -1;
  const [px, pz] = at(WED, NOON);
  const tag = ramp(t, PEAK_AT, 0.32, 0, 1, pop);
  return (
    <AbsoluteFill style={{ background: lit(set.forecast) }}>
      <Headline
        t={t}
        vo="4"
        to={5}
        rows={tall ? [3, 2] : [5]}
        size={tall ? 158 : 150}
        out={10.4}
      />
      <Headline
        t={t}
        vo="4"
        from={6}
        rows={tall ? [3, 1, 3] : [7]}
        size={tall ? 134 : 106}
        top={tall ? undefined : 78}
        accent={{ hour: c.greenDeep }}
      />
      <Set3D
        eye={eye}
        look={look}
        fov={tall ? 30 : 26}
        sun={[-9, 15, 8]}
        reach={13}
        shade="#0c3b63"
        shadeOpacity={0.2}
        roll={jolt * 0.03}
      >
        <group position={[0, dip, 0]} scale={[rise, 1, rise]}>
          <Slab
            w={bw}
            h={bd}
            d={0.6}
            r={0.8}
            bevel={0.12}
            color={c.white}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.3, 0]}
          />
          {t > CSV && t < CSV + 0.7 ? (
            <mesh
              position={[0, 0.69, 0]}
              rotation-x={-Math.PI / 2}
              renderOrder={3}
            >
              <ringGeometry
                args={[
                  ramp(t, CSV, 0.6, 0.6, tall ? 4 : 3.8),
                  ramp(t, CSV, 0.6, 1.1, tall ? 4.1 : 3.95),
                  64,
                ]}
              />
              <meshBasicMaterial
                color={c.green}
                transparent
                opacity={ramp(t, CSV, 0.65, 0.9, 0)}
              />
            </mesh>
          ) : null}
          {DAYS.map((day, d) => {
            const [x, z] = tall
              ? [at(d, 0)[0], bd / 2 - 0.42]
              : [-bw / 2 + 0.86, at(d, 0)[1]];
            return (
              <Label
                key={day}
                text={day}
                w={1.1}
                h={0.62}
                size={0.46}
                color={d === WED && t > PEAK_AT ? c.coral : "#58706a"}
                position={[x, 0.612, z]}
                rotation={[-Math.PI / 2, 0, 0]}
                opacity={ramp(t, GROW - 0.2 + d * 0.04, 0.2)}
              />
            );
          })}
          {tickets.flatMap((row, d) =>
            row.map((n, h) => {
              const start = GROW + (h * 7 + d) * 0.0165;
              const k = ramp(t, start, 0.34, 0, 1, pop);
              const [sx, sz] = at(d, h);
              if (k <= 0) {
                // An empty socket waiting for its bar.
                const open = ramp(
                  t,
                  s + 0.1 + (h * 7 + d) * 0.006,
                  0.25,
                  0.001,
                  1,
                  pop,
                );
                return (
                  <mesh
                    key={`${d}-${h}`}
                    geometry={roundedBox(cw * 0.92, 0.1, cd * 0.92, 0.05)}
                    position={[sx, 0.595, sz]}
                    scale={open}
                    receiveShadow
                  >
                    <meshStandardMaterial color="#d3ece0" roughness={0.7} />
                  </mesh>
                );
              }
              const peak = d === WED && h === NOON;
              const height = 0.35 + (n / MAX) ** 1.5 * top;
              const [x, z] = at(d, h);
              const color = peak
                ? new Color(c.green)
                    .lerp(new Color(c.coral), ramp(t, PEAK_AT - 0.08, 0.14))
                    .getStyle()
                : new Color("#c5f3d6")
                    .lerp(
                      new Color("#12a150"),
                      Math.max(0, (n / MAX - 0.18) / 0.82) ** 1.3,
                    )
                    .getStyle();
              const bump = peak ? 1 + 0.16 * hop(t, PEAK_AT - 0.06, 0.34) : 1;
              return (
                <group
                  key={`${d}-${h}`}
                  position={[x, 0.6, z]}
                  scale={[1, Math.max(0.01, k * bump), 1]}
                >
                  <Block
                    size={[cw, height, cd]}
                    r={0.12}
                    color={color}
                    position={[0, height / 2, 0]}
                  />
                </group>
              );
            }),
          )}
          {HOURS.map((h, i) =>
            i % 2 === 0 ? (
              <Label
                key={h}
                text={`${h}:00`}
                w={1.4}
                h={0.5}
                size={0.36}
                color="#58706a"
                position={
                  tall
                    ? [-bw / 2 + 0.36, 0.612, at(0, i)[1]]
                    : [at(0, i)[0], 0.612, bd / 2 - 0.36]
                }
                rotation={[-Math.PI / 2, 0, tall ? Math.PI / 2 : 0]}
                opacity={ramp(t, GROW + i * 0.05, 0.2)}
              />
            ) : null,
          )}
        </group>
        {sink < 1 ? (
          <group
            position={[
              0,
              (tall ? 4.9 : 4.2) +
                lift * 0.9 -
                fall * (tall ? 2.35 : 1.65) -
                sink * 2 +
                0.1 * Math.sin(t * 5),
              0,
            ]}
            rotation={[
              -0.1 * (1 - fall),
              (1 - cIn) * 2.4 + 0.25 * Math.sin(t * 2.4) * (1 - fall),
              0,
            ]}
            scale={[
              cIn * (tall ? 1.15 : 1),
              Math.max(0.001, cIn * (tall ? 1.15 : 1) * (1 - sink)),
              cIn * (tall ? 1.15 : 1),
            ]}
          >
            <Slab w={3.3} h={4} d={0.42} r={0.34} color={c.white}>
              <Slab
                w={3.38}
                h={1.56}
                d={0.5}
                r={0.34}
                color={c.green}
                position={[0, 1.25, 0]}
              />
              <Label
                text="CSV"
                w={2.9}
                h={1.3}
                size={1.12}
                weight={900}
                color={c.white}
                position={[0, 1.24, 0.257]}
              />
              <Label
                text="tickets_export"
                w={2.8}
                h={0.5}
                size={0.4}
                position={[0, 0.02, 0.217]}
              />
              {[0, 1, 2].map((i) => (
                <Block
                  key={i}
                  size={[i === 2 ? 1.5 : 2.5, 0.2, 0.06]}
                  r={0.03}
                  color="#d9e2dd"
                  cast={false}
                  position={[i === 2 ? -0.5 : 0, -0.6 - i * 0.42, 0.21]}
                />
              ))}
            </Slab>
          </group>
        ) : null}
        {tag > 0 ? (
          <group
            position={[px, 0.6 + 0.35 + top + 0.4 + 0.95 * tag, pz]}
            rotation={[tall ? -0.25 : -0.12, az, 0]}
            scale={Math.max(0.001, tag) * (tall ? 1.05 : 1)}
          >
            <Sign
              top="Wed 12:00"
              bottom="84 tickets"
              w={4}
              h={1.7}
              color={c.coral}
              ink={c.white}
            />
            <mesh position={[0, -0.95, 0]} rotation-x={Math.PI} castShadow>
              <coneGeometry args={[0.22, 0.36, 4]} />
              <meshStandardMaterial color={c.coral} roughness={0.4} />
            </mesh>
          </group>
        ) : null}
        <Contact
          w={bw * 1.15}
          d={bd * 1.2}
          color="#0c3b63"
          strength={0.35 * rise}
        />
      </Set3D>
    </AbsoluteFill>
  );
};
