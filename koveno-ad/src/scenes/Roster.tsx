import React from "react";
import { AbsoluteFill } from "remotion";
import { DAYS, FIXES, type Shift, WALL, WED } from "../data";
import { c, inOut, pop, lit, set, T, useTall } from "../theme";
import { Headline } from "../type";
import {
  Agent,
  Block,
  blink,
  Confetti,
  Contact,
  hop,
  knock,
  Label,
  landing,
  ramp,
  roundedBox,
  Set3D,
  Sign,
  Slab,
  type V3,
} from "../toys/kit";

const {
  generateClick: GO,
  gapShow: GAP,
  fixClicks: FIX,
  covered: DONE,
} = T.sfx;
const SHIFT: Record<Shift, [string, string]> = {
  Morning: [c.yellow, c.ink],
  Mid: [c.sky, c.white],
  Evening: [c.grape, c.white],
};

/** The roster is a wall of shifts. A gap is a hole you can see, then fill. */
export const Roster: React.FC<{ t: number }> = ({ t }) => {
  const [s, e] = T.scenes.roster;
  const tall = useTall();
  // The tall frame shows the working week so names stay readable.
  const days = tall ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
  const bw = tall ? 1.62 : 2.02;
  const bh = tall ? 1.1 : 0.8;
  const x = (i: number) => (i - (days.length - 1) / 2) * (bw + 0.06);
  const y = (r: number) => 0.72 + bh / 2 + r * (bh + 0.03);
  const wx = x(WED);

  const zoom =
    ramp(t, GAP - 0.2, 0.6, 0, 1, inOut) -
    ramp(t, DONE + 0.02, 0.6, 0, 1, inOut);
  const jolt =
    FIX.reduce((a, f) => a + knock(t, f, 0.16), 0) + knock(t, GO, 0.08);
  const drift = ramp(t, s - 0.26, e - s + 0.4, -1, 1, (n) => n);
  const look: V3 = tall
    ? [wx * zoom * 0.3, 4.6, 0]
    : [wx * zoom * 0.08, 3.2, 0];
  const eye: V3 = tall
    ? [drift * 2.6, 7.6 + jolt, 28 - zoom * 1]
    : [drift * 2.6 + wx * zoom * 0.08, 5.2 + jolt, 22.8 - zoom * 1.5];

  const press = ramp(t, GO - 0.1, 0.1, 0, 1, inOut) - ramp(t, GO + 0.03, 0.2);
  const btnIn = ramp(t, s - 0.2, 0.3, 0.001, 1, pop);
  const btnOut = ramp(t, GO + 0.12, 0.22, 0, 1, (n) => n * n);
  const alarm = t >= GAP && t < DONE ? 0.5 + 0.5 * Math.cos((t - GAP) * 14) : 0;
  const sign =
    ramp(t, GAP + 0.04, 0.3, 0, 1, pop) - ramp(t, FIX[0] - 0.1, 0.14);
  const ok = ramp(t, DONE + 0.04, 0.34, 0, 1, pop);
  return (
    <AbsoluteFill style={{ background: lit(set.roster) }}>
      <Headline
        t={t}
        vo="6"
        to={4}
        rows={tall ? [2, 2] : [4]}
        size={tall ? 176 : 168}
        out={17.84}
      />
      <Headline
        t={t}
        vo="6"
        from={5}
        rows={tall ? [4, 3, 3] : [4, 6]}
        size={tall ? 113 : 132}
        accent={{ gaps: c.coral, fix: c.greenDeep }}
        big={["gaps", "fix"]}
      />
      <Set3D
        eye={eye}
        look={look}
        fov={tall ? 34 : 26}
        sun={[-7, 13, 11]}
        reach={13}
        shade="#1f1147"
        shadeOpacity={0.22}
        roll={jolt * 0.03}
      >
        <Contact
          w={x(days.length - 1) * 2 + bw + 2.4}
          d={3.6}
          color="#1f1147"
          strength={0.5}
        />
        {days.map((d, i) => {
          const wed = d === WED;
          const dayIn = ramp(t, s - 0.2 + i * 0.03, 0.3, 0.001, 1, pop);
          const cheer =
            hop(t, DONE + 0.06 + Math.abs(i - WED) * 0.05, 0.34) * 0.55;
          const flash =
            ramp(t, DONE + 0.02 + Math.abs(i - WED) * 0.05, 0.1) -
            ramp(t, DONE + 0.2 + Math.abs(i - WED) * 0.05, 0.5);
          const quiet =
            t >= GAP && t < DONE && !wed ? 0.5 * ramp(t, GAP, 0.2) : 0;
          return (
            <group key={d}>
              <Block
                size={[bw, 0.62, 1.5]}
                r={0.14}
                color={
                  wed && t >= GAP && t < DONE
                    ? c.coral
                    : wed && t >= DONE
                      ? c.green
                      : c.ink
                }
                position={[x(i), 0.33, 0]}
                scale={dayIn}
              >
                <Label
                  text={DAYS[d]}
                  w={bw * 0.9}
                  h={0.5}
                  size={tall ? 0.44 : 0.4}
                  color={c.white}
                  position={[0, 0, 0.756]}
                />
              </Block>
              {WALL[d].map(([name, shift], r) => {
                const l = landing(
                  t,
                  GO + 0.2 + r * 0.165 + i * 0.045,
                  13,
                  0.34,
                );
                const [color, ink] = SHIFT[shift];
                return l.seen ? (
                  <Block
                    key={r}
                    size={[bw, bh, 1.2]}
                    r={0.16}
                    color={color}
                    glow={0.35 * flash}
                    position={[
                      x(i),
                      y(r) + l.y * 0.9 + cheer * (0.4 + r * 0.2),
                      -quiet * 0.9,
                    ]}
                    scale={[1 + 0.05 * l.squash, 1 - 0.07 * l.squash, 1]}
                  >
                    <Label
                      text={name}
                      w={bw * 0.92}
                      h={bh * 0.8}
                      size={tall ? 0.5 : 0.48}
                      color={ink}
                      position={[0, 0, 0.606]}
                    />
                  </Block>
                ) : null;
              })}
              {wed
                ? FIXES.map((name, j) => {
                    const r = 2 + j;
                    const l = landing(t, FIX[j], 8, 0.26);
                    return (
                      <group key={name}>
                        {t >= GAP && t < FIX[j] ? (
                          <mesh
                            geometry={roundedBox(
                              bw * 0.98,
                              bh * 0.96,
                              1.1,
                              0.16,
                            )}
                            position={[x(i), y(r), 0]}
                            scale={ramp(t, GAP + j * 0.05, 0.26, 0.001, 1, pop)}
                            renderOrder={4}
                          >
                            <meshStandardMaterial
                              color={c.coral}
                              transparent
                              opacity={0.26 + 0.34 * alarm}
                              emissive={c.coral}
                              emissiveIntensity={0.5}
                              depthWrite={false}
                            />
                          </mesh>
                        ) : null}
                        {l.seen ? (
                          <Block
                            size={[bw, bh, 1.2]}
                            r={0.16}
                            color={c.green}
                            position={[
                              x(i),
                              y(r) + l.y + cheer * (0.4 + r * 0.2),
                              0,
                            ]}
                            scale={[1 + 0.07 * l.squash, 1 - 0.1 * l.squash, 1]}
                          >
                            <Label
                              text={name}
                              w={bw * 0.92}
                              h={bh * 0.8}
                              size={tall ? 0.5 : 0.48}
                              color={c.white}
                              position={[0, 0, 0.606]}
                            />
                          </Block>
                        ) : null}
                      </group>
                    );
                  })
                : null}
            </group>
          );
        })}
        {btnOut < 1 ? (
          <group
            position={[0, 0.9 - btnOut * 3, 4.6]}
            rotation={[-0.12, 0, 0]}
            scale={btnIn}
          >
            <Block
              size={[tall ? 6.2 : 6.8, 1.5, 0.7]}
              r={0.32}
              color={c.ink}
              position={[0, 0, -0.35]}
            />
            <Block
              size={[tall ? 5.7 : 6.3, 1.15, 0.7]}
              r={0.3}
              color={c.green}
              position={[0, 0, 0.16 - press * 0.34]}
            >
              <Label
                text="Generate roster"
                w={5.4}
                h={0.9}
                size={0.66}
                weight={800}
                color={c.white}
                position={[0, 0, 0.356]}
              />
            </Block>
          </group>
        ) : null}
        {sign > 0.01 ? (
          <group
            position={[wx, y(3), 0.95]}
            rotation={[0, 0, 0.06 * Math.sin(t * 22) * alarm]}
            scale={Math.max(0.001, sign)}
          >
            <Slab w={bw * 1.16} h={bh * 2.15} d={0.4} r={0.3} color={c.coral}>
              <Label
                text="3"
                w={bw}
                h={bh * 1.5}
                size={bh * 1.35}
                weight={900}
                color={c.white}
                position={[0, bh * 0.28, 0.206]}
              />
              <Label
                text="short"
                w={bw}
                h={bh * 0.7}
                size={bh * 0.52}
                weight={800}
                color={c.white}
                position={[0, -bh * 0.62, 0.206]}
              />
            </Slab>
          </group>
        ) : null}
        {ok > 0 ? (
          <group
            position={[wx, y(0) + bh * 0.5 + 0.08 * Math.sin(t * 4), 1.5]}
            scale={Math.max(0.001, ok)}
          >
            <Sign
              top="Covered ✓"
              w={3.7}
              h={1.2}
              color={c.green}
              ink={c.white}
            />
          </group>
        ) : null}
        <Confetti
          t={t}
          at={DONE + 0.03}
          origin={[wx, y(4), 0.8]}
          n={48}
          power={9}
          spread={5.5}
        />
        {[-1, 1].map((side, i) => {
          // Beside the wall in the wide frame, up on top of it in the tall one.
          const l = landing(t, GO + 1.12 + i * 0.1, 8, 0.32);
          const px = side * (x(days.length - 1) + (tall ? 0 : 1.68));
          const wave = hop(t, DONE + 0.16, 0.34) * 0.55;
          const glance = ramp(t, GAP + 0.08, 0.2, 0, 1, inOut);
          return l.seen ? (
            <Agent
              key={side}
              position={[px, tall ? y(4) + bh / 2 : 0, tall ? 0 : 1.4]}
              lift={
                l.y +
                (tall ? wave * 1.2 : 0) +
                hop(t, DONE + 0.2, 0.4) * 0.7 +
                hop(t, DONE + 0.62, 0.32) * 0.5
              }
              squash={l.squash}
              rotation={[0, -side * 0.75 * glance, 0]}
              color={i ? c.coral : c.green}
              contact={!tall}
              scale={tall ? 0.8 : 1}
              eyes={(t > GAP && t < DONE ? 1.5 : 1) * blink(t, i + 3)}
            />
          ) : null;
        })}
      </Set3D>
    </AbsoluteFill>
  );
};
