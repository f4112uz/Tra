import React from "react";
import { AbsoluteFill } from "remotion";
import {
  c,
  display,
  inOut,
  outExpo,
  pop,
  sans,
  lit,
  set,
  T,
  useTall,
} from "../theme";
import { Headline, Shout } from "../type";
import {
  Agent,
  Block,
  blink,
  canvasTexture,
  Confetti,
  Contact,
  hop,
  KBlock,
  knock,
  landing,
  ramp,
  Set3D,
  Slab,
  type V3,
} from "../toys/kit";
import { CREW } from "./Noon";

const FALL = T.sfx.gapFlash;
const HIT = T.sfx.drop;

const CELLS: [string, string][] = [
  ["Ayu", "08-16|OFF??|08-16|08-16|swap?"],
  ["Tunde", "08-16|10-18|08-16|#REF!|08-16"],
  ["Riya", "10-18|10-18|dentist|10-18|10-18"],
  ["Sofia", "12-20|12-20|ask Liam|12-20|OFF??"],
  ["Liam", "08-16|swap?|08-16|08-16|10-18"],
  ["Omar", "#REF!|12-20|12-20|OFF??|12-20"],
];

const sheetFace = (w: number, h: number) =>
  canvasTexture(`sheet${w}${h}`, w * 190, h * 190, (g) => {
    const W = g.canvas.width;
    const H = g.canvas.height;
    const head = 150;
    g.fillStyle = "#1f8f4e";
    g.fillRect(0, 0, W, head);
    g.fillStyle = "#fff";
    g.font = `700 74px "${sans}"`;
    g.textBaseline = "middle";
    g.fillText("roster_FINAL_v7 (2).xlsx", 60, head / 2 + 4);
    const cols = ["", "Mon", "Tue", "Wed", "Thu", "Fri"];
    const cw = W / 6;
    const rh = (H - head) / 7;
    g.strokeStyle = "#d5dad7";
    g.lineWidth = 4;
    g.textAlign = "center";
    [cols, ...CELLS.map(([n, r]) => [n, ...r.split("|")])].forEach((row, r) =>
      row.forEach((txt, i) => {
        const x = i * cw;
        const y = head + r * rh;
        const bad = /[?#]|ask|dentist/.test(txt);
        g.fillStyle =
          r === 0 || i === 0
            ? "#eef1ef"
            : bad
              ? txt.startsWith("#")
                ? "#ffd0ca"
                : "#ffedb0"
              : "#fff";
        g.fillRect(x, y, cw, rh);
        g.strokeRect(x, y, cw, rh);
        g.fillStyle =
          r === 0 ? "#6c7a72" : txt.startsWith("#") ? "#d22d1f" : c.ink;
        g.font = `${r === 0 || i === 0 ? 700 : 500} ${Math.min(62, cw * 0.2)}px "${sans}"`;
        g.fillText(txt, x + cw / 2, y + rh / 2 + 3);
      }),
    );
  });

const stampFace = () =>
  canvasTexture("stamp", 1200, 420, (g) => {
    g.strokeStyle = g.fillStyle = "#0b8f45";
    g.lineWidth = 26;
    g.beginPath();
    g.roundRect(30, 30, 1140, 360, 60);
    g.stroke();
    g.font = `900 226px "${display}"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("COVERED", 600, 226);
  });

const ring = () =>
  canvasTexture("ring", 512, 512, (g) => {
    g.strokeStyle = "#fff";
    g.lineWidth = 44;
    g.lineCap = "round";
    g.setLineDash([78, 78 * 0.795]);
    g.beginPath();
    g.arc(256, 256, 223, 0, Math.PI * 2);
    g.stroke();
  });

const useSpots = (tall: boolean) => {
  const missing: V3[] = tall
    ? [
        [0, 0, 1.6],
        [-1.15, 0, -0.2],
        [1.15, 0, -0.2],
      ]
    : [-1.32, 0, 1.32].map((x) => [x, 0, 0] as V3);
  const people: V3[] = [];
  for (let i = 0; i < 5; i++) {
    for (const side of [-1, 1]) {
      people.push(
        tall
          ? [side * (2.36 + (i % 2) * 1.02), 0, 2.6 - i * 1.35]
          : [side * (2.76 + i * 1.2), 0, 0],
      );
    }
  }
  return { missing, people, home: [0, 0, tall ? 0.2 : 0] as V3 };
};

/** Spreadsheet says covered, noon says otherwise, Koveno lands in the hole. */
export const Gap: React.FC<{ t: number }> = ({ t }) => {
  const s = T.scenes.sheet[0];
  const e = T.scenes.reveal[1];
  const tall = useTall();
  const { missing, people, home } = useSpots(tall);

  const W = tall ? 7.2 : 10.4;
  const H = tall ? 6.8 : 4.75;
  const board = tall ? 3.4 : 2;

  const pull = ramp(t, s, 0.6);
  const slam = knock(t, FALL + 0.34, 0.24) + knock(t, HIT, 0.5);
  const stampHit = 4.86;
  const inch = ramp(t, FALL + 0.3, HIT - FALL - 0.3, 0, 1, inOut);
  const back = ramp(t, HIT, 0.5);
  const base: V3 = tall ? [0, 9.7, 27.4] : [0, 5.3, 21];
  const look: V3 = tall ? [0, 4.4, 0] : [0, 3.3, 0];
  const close: V3 = [0, H * 0.5, board + 2.4];
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const eye: V3 = [
    knock(t, stampHit, 0.06),
    mix(close[1], base[1], pull) + slam * 0.5 - (inch - back) * 0.6,
    mix(close[2], base[2], pull) -
      (inch - back) * 0.6 -
      0.9 * ramp(t, HIT + 0.3, 1.7, 0, 1, inOut),
  ];
  const aim: V3 = [0, mix(H * 0.5, look[1], pull) + slam * 0.12, 0];

  const f = Math.max(0, t - FALL);
  const topple =
    f < 0.34 ? (f / 0.34) ** 2.4 : 1 - 0.05 * hop(t, FALL + 0.34, 0.16);
  const gone = ramp(t, 6.22, 0.42, 0, 1, (n) => n * n);
  const lean =
    -0.05 +
    0.05 * Math.min(1, topple * 4) +
    0.02 * Math.sin(t * 2) * (t < FALL ? 1 : 0);

  const press =
    ramp(t, stampHit - 0.26, 0.26, 0, 1, (n) => n * n) -
    ramp(t, stampHit + 0.09, 0.3, 0, 1, outExpo);
  const away = ramp(t, stampHit + 0.16, 0.34, 0, 1, (n) => n * n);
  const stampAt: V3 = tall ? [0.4, 2.7, 0] : [1.8, 2, 0];

  const kFall = landing(t, HIT, 15, 0.34);
  const kOut = ramp(t, e - 0.32, 0.3, 0, 1, (n) => n * n * n);
  const flood = ramp(t, HIT, 0.5, 0, 150);
  const red = t >= FALL;
  return (
    <AbsoluteFill
      style={{ background: red ? lit(set.gap, 0.16) : lit(set.sheet) }}
    >
      {t >= HIT ? (
        <AbsoluteFill
          style={{
            background: lit(set.reveal),
            clipPath: `ellipse(${flood}% ${flood * (tall ? 0.6 : 1.4)}% at 50% ${tall ? 63 : 74}%)`,
          }}
        />
      ) : null}
      <Headline
        t={t}
        vo="2"
        rows={tall ? [3, 2, 2] : [4, 3]}
        size={tall ? 150 : 138}
        out={FALL - 0.08}
        big={["covered"]}
      />
      <Shout
        t={t}
        at={FALL + 0.12}
        out={HIT - 0.04}
        text={tall ? "3 agents\nshort." : "3 agents short."}
        size={tall ? 250 : 236}
        top={tall ? 300 : 90}
      />
      <Headline
        t={t}
        vo="3"
        from={0}
        to={2}
        rows={[2]}
        size={tall ? 118 : 104}
        top={tall ? 330 : 56}
      />
      <Name
        t={t}
        at={T.vo["3"].words[2][1] as number}
        size={tall ? 292 : 330}
        top={tall ? 420 : 128}
      />
      <Set3D
        eye={eye}
        look={aim}
        fov={tall ? 34 : 26}
        roll={slam * 0.05}
        reach={13}
        shade={red && t < HIT ? "#5a0000" : "#2c3a2a"}
        shadeOpacity={red && t < HIT ? 0.34 : 0.24}
      >
        {t < 6.7 ? (
          <group
            position={[0, 0.02, board + gone * 24]}
            rotation={[lean + (topple * Math.PI) / 2, 0, 0]}
          >
            <Slab
              w={W}
              h={H}
              d={0.3}
              r={0.34}
              bevel={0.06}
              color="#ffffff"
              position={[0, H / 2, 0]}
            >
              <mesh position={[0, 0, 0.153]}>
                <planeGeometry args={[W - 0.42, H - 0.42]} />
                <meshBasicMaterial
                  map={sheetFace(W - 0.42, H - 0.42)}
                  toneMapped={false}
                />
              </mesh>
              {t >= stampHit ? (
                <mesh
                  position={[stampAt[0], stampAt[1] - H / 2, 0.16]}
                  rotation={[0, 0, 0.16]}
                  renderOrder={3}
                >
                  <planeGeometry args={tall ? [5.6, 1.96] : [5.4, 1.89]} />
                  <meshBasicMaterial
                    map={stampFace()}
                    transparent
                    depthWrite={false}
                    toneMapped={false}
                  />
                </mesh>
              ) : null}
            </Slab>
          </group>
        ) : null}
        {t > stampHit - 0.5 && t < stampHit + 0.6 ? (
          <group
            position={[
              stampAt[0] + away * 9,
              stampAt[1] + 0.1 + away * 1.5,
              board + 0.45 + (1 - press) * 4.6,
            ]}
            rotation={[0, 0, 0.16]}
          >
            <Block size={[5.6, 2, 0.5]} r={0.16} color={c.coral} />
            <Block
              size={[1.1, 1.1, 1.5]}
              r={0.4}
              color={c.ink}
              position={[0, 0, 0.9]}
            />
            <mesh position={[0, 0, 1.9]} castShadow>
              <sphereGeometry args={[0.8, 32, 24]} />
              <meshStandardMaterial color={c.ink} roughness={0.35} />
            </mesh>
          </group>
        ) : null}
        {red
          ? people.map((p, i) => {
              const far = Math.hypot(p[0], p[2]);
              const at = FALL + 0.02 + far * 0.018;
              const k = ramp(t, at, 0.3, 0, 1, pop);
              const jump =
                hop(t, HIT + 0.02 + far * 0.02, 0.46) * (2.1 - far * 0.13);
              const face = Math.atan2(
                home[0] - p[0],
                home[2] + (tall ? 5 : 6) - p[2],
              );
              const turn = ramp(t, HIT + 0.55, 0.35, 0, 1, inOut);
              const glance =
                ramp(t, FALL + 0.5, 0.25, 0, 1, inOut) *
                (1 - ramp(t, HIT + 0.4, 0.2));
              return (
                <Agent
                  key={i}
                  position={[p[0], 0, p[2]]}
                  scale={Math.max(0.001, k)}
                  lift={jump}
                  squash={
                    t > HIT + 0.48 + far * 0.02
                      ? Math.exp(-(t - HIT - 0.48 - far * 0.02) * 14)
                      : 0
                  }
                  rotation={[
                    0,
                    face * turn + (p[0] < 0 ? 0.75 : -0.75) * glance,
                    0,
                  ]}
                  color={
                    t < HIT
                      ? CREW[i] === c.coral
                        ? c.yellow
                        : CREW[i]
                      : CREW[i]
                  }
                  eyes={(t < HIT + 0.5 ? 1.45 : 1) * blink(t, i)}
                />
              );
            })
          : null}
        {red && t < HIT + 0.1
          ? missing.map((p, i) => (
              <mesh
                key={i}
                position={[p[0], 0.03, p[2]]}
                rotation={[-Math.PI / 2, 0, t * 0.9]}
                scale={
                  ramp(t, FALL + 0.24 + i * 0.07, 0.3, 0.001, 1, pop) *
                  (1 + 0.06 * Math.sin(t * 12))
                }
              >
                <planeGeometry args={[1.42, 1.42]} />
                <meshBasicMaterial
                  map={ring()}
                  transparent
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            ))
          : null}
        {t > HIT - 0.36 ? (
          <group position={home}>
            <Contact
              w={5.4}
              d={2.6}
              strength={0.5 * Math.max(0, 1 - kFall.y / 9) * (1 - kOut)}
            />
            <group
              position={[
                0,
                1.7 * (1 - 0.14 * kFall.squash) + kFall.y * 0.98 + kOut * 11,
                0,
              ]}
              rotation={[
                0,
                ramp(t, HIT + 0.42, 0.7, 0, Math.PI * 2, inOut) +
                  0.16 * Math.sin((t - HIT) * 1.5),
                0,
              ]}
              scale={[1 + 0.12 * kFall.squash, 1 - 0.14 * kFall.squash, 1]}
            >
              <KBlock />
            </group>
          </group>
        ) : null}
        <Confetti
          t={t}
          at={HIT}
          origin={[home[0], 0.4, home[2] + 0.6]}
          n={54}
          power={13}
          spread={8}
          size={0.24}
        />
      </Set3D>
    </AbsoluteFill>
  );
};

/** The name, one springy letter at a time. */
const Name: React.FC<{ t: number; at: number; size: number; top: number }> = ({
  t,
  at,
  size,
  top,
}) =>
  t < at - 0.1 ? null : (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        fontFamily: display,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.035em",
        color: c.greenDeep,
      }}
    >
      {"Koveno".split("").map((ch, i) => {
        const k = ramp(t, at - 0.08 + i * 0.045, 0.34, 0, 1, pop);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              translate: `0px ${(1 - k) * size * 0.5}px`,
              scale: String(0.3 + 0.7 * k),
              opacity: k > 0 ? 1 : 0,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
