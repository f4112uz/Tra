import React from "react";
import { AbsoluteFill } from "remotion";
import { PHONES } from "../data";
import { c, display, inOut, pop, sans, lit, set, T, useTall } from "../theme";
import { Headline } from "../type";
import {
  Agent,
  blink,
  canvasTexture,
  Confetti,
  Contact,
  hop,
  knock,
  Label,
  ramp,
  Set3D,
  Slab,
  type V3,
} from "../toys/kit";

const HIT = T.sfx.publishClick;
const TINT = [c.coral, c.grape, c.sky];

const screen = (i: number) =>
  canvasTexture(`phone${i}`, 760, 1560, (g) => {
    const p = PHONES[i];
    const mid = 380;
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 760, 1560);
    g.fillStyle = TINT[i];
    g.fillRect(0, 0, 760, 560);
    g.textAlign = "center";
    g.fillStyle = "#fff";
    g.font = `800 150px "${display}"`;
    g.fillText(p.name, mid, 290);
    g.font = `600 78px "${sans}"`;
    g.fillText(p.city, mid, 420);
    g.fillStyle = "#64766d";
    g.font = `600 70px "${sans}"`;
    g.fillText("Wednesday", mid, 730);
    g.fillStyle = c.ink;
    g.font = `900 226px "${display}"`;
    g.fillText(p.hours[0], mid, 960);
    g.font = `800 112px "${display}"`;
    g.fillText(`to ${p.hours[1]}`, mid, 1120);
    g.fillStyle = "#dcf7e6";
    g.beginPath();
    g.roundRect(110, 1240, 540, 150, 75);
    g.fill();
    g.fillStyle = c.greenDeep;
    g.font = `700 70px "${sans}"`;
    g.fillText("Your time", mid, 1340);
  });

/** One jump on the button, and the same shift lands in three time zones. */
export const Publish: React.FC<{ t: number }> = ({ t }) => {
  const [s, e] = T.scenes.publish;
  const tall = useTall();
  const px = tall ? 2.95 : 4.9;
  const drift = ramp(t, s - 0.26, e - s + 0.4, -1, 1, (n) => n);
  const jolt =
    knock(t, HIT, 0.4) + T.sfx.phones.reduce((a, p) => a + knock(t, p, 0.1), 0);
  const swing = ramp(t, HIT + 0.2, 0.55, 0, 1, inOut);
  const eye: V3 = tall
    ? [drift * 1.6, 11 - swing * 4 + jolt, 24 + swing * 3]
    : [drift * 2.4, 8.4 - swing * 3.2 + jolt, 16.5 + swing * 4];
  const look: V3 = tall
    ? [0, 2.6 + swing * 1.5, 0]
    : [0, 2.2 + swing * 1.05, 0];

  // Wind up, leap, stamp on the button, then hop off beside the first phone.
  const leap = ramp(t, HIT - 0.42, 0.42, 0, 1, (n) => n);
  const off = ramp(t, HIT + 0.24, 0.42, 0, 1, (n) => n);
  const crouch = 0.9 * Math.max(0, 1 - Math.abs(t - HIT + 0.46) / 0.12);
  const down = ramp(t, HIT - 0.02, 0.05) - ramp(t, HIT + 0.14, 0.3, 0, 1, pop);
  const cap = tall ? 0.82 : 1;
  const capTop = (1.62 - down * 0.52) * cap;
  const start: V3 = [tall ? -2.9 : -5, 0, tall ? 3.2 : 1.2];
  const rest: V3 = tall ? [-px, 0, 5.4] : [-px + 1.55, 0, 1.5];
  const jumper: V3 =
    t < HIT
      ? [
          start[0] * (1 - leap),
          1.62 * cap * leap + 4 * leap * (1 - leap) * (tall ? 2.6 : 1.7),
          start[2] * (1 - leap),
        ]
      : [
          rest[0] * off,
          capTop * (1 - off) + 4 * off * (1 - off) * 1.3,
          rest[2] * off,
        ];
  const sink = ramp(t, HIT + 0.3, 0.3, 0, 1, (n) => n * n);
  return (
    <AbsoluteFill style={{ background: lit(set.publish) }}>
      <Headline
        t={t}
        vo="7"
        to={2}
        rows={tall ? [1, 1] : [2]}
        size={tall ? 230 : 210}
        out={21.74}
        big={["publish"]}
      />
      <Headline
        t={t}
        vo="7"
        from={2}
        rows={tall ? [2, 3, 3] : [4, 4]}
        size={tall ? 146 : 140}
        accent={{ own: c.greenDeep, time: c.greenDeep }}
      />
      <Set3D
        eye={eye}
        look={look}
        fov={tall ? 33 : 26}
        sun={[-7, 14, 10]}
        reach={12}
        shade="#07452a"
        shadeOpacity={0.22}
        roll={jolt * 0.03}
      >
        {sink < 1 ? (
          <group
            position={[0, -sink * 2.6, 0]}
            scale={ramp(t, s - 0.24, 0.36, 0.001, tall ? 0.82 : 1, pop)}
          >
            <Contact w={9} d={9} color="#07452a" strength={0.4 * (1 - sink)} />
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[3, 3.25, 0.9, 72]} />
              <meshStandardMaterial color={c.ink} roughness={0.45} />
            </mesh>
            <mesh
              position={[0, 1.12 - down * 0.52, 0]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[2.55, 2.62, 1, 72]} />
              <meshStandardMaterial color={c.green} roughness={0.3} />
            </mesh>
            <Label
              text="Publish"
              w={4.6}
              h={1.5}
              size={1.24}
              weight={900}
              color={c.white}
              position={[0, 1.628 - down * 0.52, 0.55]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </group>
        ) : null}
        <Agent
          position={[jumper[0], 0, jumper[2]]}
          lift={jumper[1]}
          contact={t < HIT - 0.42 || off >= 1}
          squash={
            crouch +
            (t > HIT ? Math.exp(-(t - HIT) * 12) : 0) +
            (off >= 1 ? Math.exp(-(t - HIT - 0.66) * 14) : 0)
          }
          rotation={[0, t < HIT ? 0.7 * (1 - leap) : 0, 0]}
          color={TINT[0]}
          eyes={blink(t, 1)}
        />
        {PHONES.map((_, i) => {
          const at = T.sfx.phones[i];
          const k = ramp(t, at - 0.12, 0.42, 0, 1, pop);
          const buzz =
            0.035 *
            Math.sin(t * 70) *
            Math.max(0, 1 - Math.abs(t - at - 0.36) / 0.16);
          const x = (i - 1) * px - (tall ? 0 : 0.55);
          const h = tall ? 5.4 : 4.7;
          const w = h * 0.5;
          const mate = ramp(t, at + 0.12, 0.3, 0, 1, pop);
          return (
            <group key={i}>
              {k > 0 ? (
                <group
                  position={[
                    x,
                    -h * 0.62 * (1 - k) + h / 2 + 0.05 - (1 - k) * h * 0.5,
                    0,
                  ]}
                  rotation={[-0.06, (1 - i) * 0.16 + (1 - k) * 1.4, buzz]}
                >
                  <Slab w={w} h={h} d={0.36} r={0.42} color={c.ink} rough={0.3}>
                    <mesh position={[0, 0, 0.183]}>
                      <planeGeometry args={[w - 0.26, h - 0.3]} />
                      <meshBasicMaterial map={screen(i)} toneMapped={false} />
                    </mesh>
                  </Slab>
                </group>
              ) : null}
              {i > 0 && mate > 0 ? (
                <Agent
                  position={tall ? [x, 0, 5.4] : [x + 2.1, 0, 1.5]}
                  scale={Math.max(0.001, mate)}
                  lift={hop(t, at + 0.36, 0.34) * 0.5}
                  color={TINT[i]}
                  eyes={blink(t, i * 2)}
                  rotation={[0, 0.12 * Math.sin(t * 2 + i), 0]}
                />
              ) : null}
            </group>
          );
        })}
        <Confetti
          t={t}
          at={HIT}
          origin={[0, 1.4, 0]}
          n={44}
          power={11}
          spread={7}
        />
      </Set3D>
    </AbsoluteFill>
  );
};
