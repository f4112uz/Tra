import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Corners, Gate } from "../stage";
import {
  c,
  inOut,
  linear,
  ramp,
  SITE,
  track,
  useTall,
  type Key,
} from "../theme";
import { arrive, Caption } from "../type";
import { Sheet, type Pose } from "../world/paper";
import { Table, useOnce, type View } from "../world/Table";
import { Pen, Phone } from "../world/things";
import { Leaf, Pad, TEAR, THICK } from "./Pad";
import {
  CARD,
  cerita,
  cover,
  cv,
  drawMenu,
  hitung,
  ink,
  kamus,
  live,
  menu,
  month,
  NOTE,
  note,
  PAGE,
  plain,
  surat,
  tabungan,
  W,
} from "./pages";

const Q = W.cue;
const V = W.vo;

const TEARS = [
  Q.tear0,
  Q.tear1,
  Q.tear2,
  Q.tear3,
  Q.tear4,
  Q.tear5,
  Q.tear6,
  Q.tear7,
  Q.tear8,
  Q.tear9,
  Q.tear10,
];

/** The phone lies further down the same table, in the same light. */
const PHONE_AT = { wide: 34, tall: 41 };

type Shot = { from: View; keys: Key<View>[] };
const VIEWS: Record<"wide" | "tall", Shot> = {
  wide: {
    from: { x: -9, z: 0.6, dist: 61, tilt: 21, turn: -6 },
    keys: [
      {
        at: 0,
        dur: Q.tear2,
        to: { x: -9.2, z: 0.4, dist: 55, tilt: 17, turn: -3 },
      },
      {
        at: Q.tear3 - 0.2,
        dur: 1.6,
        to: { x: -9, z: 0.2, dist: 50, tilt: 11, turn: 0 },
      },
      {
        at: Q.lean,
        dur: 1.5,
        to: { x: -0.3, z: 0.5, dist: 44.5, tilt: 9, turn: 1 },
      },
      {
        at: V.n5.at - 0.75,
        dur: 1.4,
        to: { x: -9, z: 0.4, dist: 50, tilt: 10, turn: 1 },
      },
      {
        at: Q.tear5,
        dur: Q.tear6 - Q.tear5,
        to: { x: -8.8, z: 0.5, dist: 48, tilt: 10, turn: -1 },
      },
      {
        at: Q.tear6,
        dur: Q.tear7 - Q.tear6 - 0.2,
        to: { x: -8.6, z: 0.8, dist: 47.5, tilt: 13, turn: 2 },
      },
      {
        at: Q.deal - 0.9,
        dur: 1.5,
        to: { x: -14.6, z: 4.5, dist: 77, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear8 - 0.1,
        dur: 1.5,
        to: { x: -8.9, z: 0.4, dist: 49, tilt: 10, turn: -1 },
      },
      {
        at: Q.phone - 0.35,
        dur: 1.5,
        to: { x: -8.6, z: PHONE_AT.wide + 0.1, dist: 41, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear9 - 0.75,
        dur: 1.7,
        to: { x: -12.4, z: 0.6, dist: 69, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear10 - 0.1,
        dur: 1.8,
        to: { x: -9.2, z: 0.2, dist: 50, tilt: 9, turn: 0 },
      },
    ],
  },
  tall: {
    from: { x: 0.4, z: -2.2, dist: 88, tilt: 21, turn: -6 },
    keys: [
      {
        at: 0,
        dur: Q.tear2,
        to: { x: 0.2, z: -2.6, dist: 80, tilt: 17, turn: -3 },
      },
      {
        at: Q.tear3 - 0.2,
        dur: 1.6,
        to: { x: 0, z: -3.2, dist: 74, tilt: 11, turn: 0 },
      },
      {
        at: Q.lean,
        dur: 1.5,
        to: { x: 0, z: -1.4, dist: 69, tilt: 9, turn: 1 },
      },
      {
        at: V.n5.at - 0.75,
        dur: 1.4,
        to: { x: 0, z: -3.2, dist: 73, tilt: 10, turn: 1 },
      },
      {
        at: Q.tear5,
        dur: Q.tear6 - Q.tear5,
        to: { x: 0, z: -3.2, dist: 70.5, tilt: 10, turn: -1 },
      },
      {
        at: Q.tear6,
        dur: Q.tear7 - Q.tear6 - 0.2,
        to: { x: 0.2, z: -2.8, dist: 70.5, tilt: 13, turn: 2 },
      },
      {
        at: Q.deal - 0.9,
        dur: 1.5,
        to: { x: 0, z: 4.6, dist: 114, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear8 - 0.1,
        dur: 1.5,
        to: { x: 0, z: -3.2, dist: 72, tilt: 10, turn: -1 },
      },
      {
        at: Q.phone - 0.35,
        dur: 1.5,
        to: { x: 0, z: PHONE_AT.tall - 3.2, dist: 56, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear9 - 0.75,
        dur: 1.7,
        to: { x: 0, z: -2.8, dist: 98, tilt: 12, turn: 0 },
      },
      {
        at: Q.tear10 - 0.1,
        dur: 1.8,
        to: { x: 0, z: -4.1, dist: 82, tilt: 9, turn: 0 },
      },
    ],
  },
};

/** Where each month lands: one row when wide, two rows of three when tall. */
const spot = (i: number, tall: boolean): Pose =>
  tall
    ? {
        x: ((i % 3) - 1) * 7.3,
        z: 15.4 + Math.floor(i / 3) * 8.5,
        rot: [0.02, -0.015, 0.01, -0.02, 0.015, -0.01][i],
      }
    : {
        x: -37.4 + i * 8.3,
        z: 15.2,
        rot: [0.025, -0.015, 0.01, -0.02, 0.018, -0.012][i],
      };

const AROUND: Record<"wide" | "tall", Pose[]> = {
  wide: [
    { x: -12.6, z: -8, rot: 0.1 },
    { x: 12.4, z: -6.2, rot: -0.09 },
    { x: -13.2, z: 0.6, rot: -0.06 },
    { x: 12.8, z: 3.2, rot: 0.07 },
    { x: -12.2, z: 9.4, rot: 0.05 },
  ],
  tall: [
    { x: -9.6, z: -8.2, rot: 0.1 },
    { x: 9.8, z: -3.2, rot: -0.09 },
    { x: -10, z: 3.4, rot: -0.06 },
    { x: 7.4, z: 13.6, rot: 0.07 },
    { x: -4.8, z: 14.2, rot: -0.04 },
  ],
};

/** Each torn page lets the window light sweep by one row of panes: a day. */
const sweep = (t: number) =>
  TEARS.reduce((n, at) => n + ramp(t, at + 0.05, 1, 0, 1, inOut), 0) * 26;

const World: React.FC<{ t: number; view: View; tall: boolean }> = ({
  t,
  view,
  tall,
}) => {
  const [still, days, screen, months, notes] = useOnce(() => [
    plain(),
    Array.from({ length: 8 }, live),
    menu(),
    [0, 1, 2, 3, 4, 5].map((i) => month(i + 1, i > 3)),
    [0, 1, 2, 3, 4].map(note),
  ]);
  // --- the block of paper, page by page
  const pages = [
    still.fri,
    still.sat,
    still.sun,
    still.ask,
    ...days.map((d) => d.texture),
  ];
  const paint = [
    () => cover(days[0], t, Q.tear3),
    () => kamus(days[1], t),
    () => hitung(days[2], t),
    () => surat(days[3], t),
    () => tabungan(days[4], t),
    () => cv(days[5], t),
    () => cerita(days[6], t),
    () => cover(days[7], t, Q.tear10),
  ];
  const now = TEARS.filter((at) => t >= at).length;
  const flying = TEARS.map((at, i) => ({ i, t: t - at })).filter(
    (p) => p.t >= 0 && p.t < TEAR,
  );
  for (const i of [now, ...flying.map((p) => p.i)]) {
    paint[i - 4]?.();
  }
  if (t > Q.phone - 0.3 && t < Q.tear9 + 1) {
    drawMenu(screen, t);
  }

  const go = sweep(t);
  const light = tall ? [-33, 6] : [-43, 6];

  // --- the pen signs, this time for you
  const come = ramp(t, Q.sign - 0.75, 0.75);
  const sign = ramp(t, Q.sign, 0.95, 0, 1, linear);
  const leave = ramp(t, Q.sign + 1.02, 0.6, 0, 1, inOut);
  const [px, pz] = ink(sign);

  return (
    <Table
      view={view}
      reach={tall ? 34 : 42}
      t={t}
      light={{
        x: light[0] + go * 0.202 + t * 0.06,
        z: light[1] + go * 0.992 - t * 0.05,
        warm: ramp(t, 0, W.duration, 0.2, 1, linear),
      }}
    >
      <Pad top={pages[now]} />
      {flying.map((p, n) => (
        <Leaf
          key={p.i}
          map={pages[p.i]}
          t={p.t}
          side={p.i % 2 ? 1 : -1}
          order={flying.length - n}
        />
      ))}
      {t > Q.sign - 0.75 && leave < 1 ? (
        <Pen
          x={px - PAGE.w / 2 + (1 - come) * 16 + leave * 26}
          y={
            THICK +
            0.02 +
            (1 - come) * 7 +
            Math.sin(Math.PI * Math.min(1, leave)) * 4
          }
          z={pz - PAGE.h / 2 + (1 - come) * 12 + leave * 14}
          lean={0.92}
          turn={-0.62}
        />
      ) : null}
      {t > Q.deal - 0.4 && t < Q.tear8 + 1.4
        ? months.map((map, i) => {
            const at =
              i < 4
                ? Q.deal + (i * W.beat) / 2
                : Q.lean2 + ((i - 4) * W.beat) / 2;
            const k = ramp(t, at - 0.3, 0.8);
            const off = ramp(t, Q.tear8 + i * 0.05, 0.75, 0, 1, inOut);
            const p = spot(i, tall);
            return k <= 0 ? null : (
              <Sheet
                key={i}
                w={CARD.w}
                h={CARD.h}
                map={map}
                pose={{
                  x: p.x + (1 - k) * (tall ? 6 : 34) - off * (tall ? 40 : 70),
                  z: p.z + (1 - k) * (tall ? 34 : 16) + off * 6,
                  rot: p.rot - (1 - k) * 0.7 + off * 0.5,
                }}
                air={(1 - k) * 2.2 + Math.sin(Math.PI * off) * 1.4}
                curl={[0.3, 0.22]}
              />
            );
          })
        : null}
      {t > Q.notes - 0.6 && t < Q.tear10 + 1.3
        ? notes.map((map, i) => {
            const k = ramp(t, Q.notes - 0.25 + i * 0.16, 1);
            const off = ramp(t, Q.tear10 - 0.05 + i * 0.04, 0.8, 0, 1, inOut);
            const p = AROUND[tall ? "tall" : "wide"][i];
            const side = p.x < 0 ? -1 : 1;
            return k <= 0 ? null : (
              <Sheet
                key={i}
                w={NOTE.w}
                h={NOTE.h}
                map={map}
                y={0.03 + (i % 2) * 0.05}
                pose={{
                  x: p.x + side * ((1 - k) * 34 + off * 46),
                  z: p.z + (1 - k) * 5 - off * 6,
                  rot: p.rot + side * (1 - k) * -0.4,
                }}
                air={(1 - k) * 2}
                curl={[0.4, 0.3]}
              />
            );
          })
        : null}
      {t > Q.phone - 0.5 && t < Q.tear9 + 0.8 ? (
        <Phone
          x={0}
          z={PHONE_AT[tall ? "tall" : "wide"]}
          rot={ramp(t, Q.phone - 0.35, Q.tear9 - Q.phone, 0.06, -0.015)}
          screen={screen.texture}
          bright={0.98}
        />
      ) : null}
    </Table>
  );
};

const Words: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const big = tall ? 112 : 112;
  const mid = tall ? 92 : 88;
  const all = { t, voice: V };
  return (
    <>
      <Caption
        {...all}
        size={big}
        out={V.n2.at - 0.42}
        parts={[{ vo: "n1", rows: [2, 3] }]}
      />
      <Caption
        {...all}
        size={big}
        out={V.n3.at - 0.42}
        parts={[
          ...(tall
            ? [{ vo: "n2", to: 2, rows: [2] }]
            : [
                { vo: "n2", to: 1, rows: [1] },
                { vo: "n2", from: 1, to: 2, rows: [1] },
              ]),
          {
            vo: "n2",
            from: 2,
            rows: tall ? [4] : [2, 2],
            size: tall ? 88 : 80,
            gap: 18,
          },
        ]}
      />
      <Caption
        {...all}
        size={big}
        out={V.n4.at - 0.42}
        parts={[{ vo: "n3", rows: [2, 2] }]}
      />
      <Caption
        {...all}
        size={tall ? 84 : mid}
        top={tall ? 176 : undefined}
        out={Q.lean}
        parts={[
          { vo: "n4", to: 8, rows: [2, 3, 3] },
          { vo: "n4", from: 8, rows: [3], gap: 18 },
        ]}
      />
      <Caption
        {...all}
        size={mid}
        out={Q.tear5 - 0.1}
        parts={[
          { vo: "n5", to: 3, rows: tall ? [3] : [2, 1] },
          { vo: "n5", from: 3, rows: tall ? [3] : [2, 1], gap: 18 },
        ]}
      />
      <Caption
        {...all}
        size={tall ? 102 : big}
        out={Q.tear6 - 0.1}
        parts={[
          { vo: "n6", to: 3, rows: tall ? [3] : [2, 1] },
          {
            vo: "n6",
            from: 3,
            rows: [3],
            size: tall ? 84 : 80,
            gap: 18,
          },
        ]}
      />
      <Caption
        {...all}
        size={big}
        out={Q.tear7 - 0.1}
        parts={[{ vo: "n7", rows: [2, 2] }]}
      />
      <Caption
        {...all}
        size={mid}
        top={tall ? 190 : 380}
        out={Q.tear8 - 0.1}
        parts={[{ vo: "n8", rows: [3, 2] }]}
      />
      <Caption
        {...all}
        size={big}
        out={Q.phone - (tall ? 0.45 : 0.15)}
        parts={[
          { vo: "n9", to: 2, rows: [2] },
          { vo: "n9", from: 2, rows: tall ? [3] : [2, 1] },
        ]}
      />
      <Caption
        {...all}
        size={tall ? 100 : big}
        out={Q.tear9 - (tall ? 0.55 : 0.1)}
        parts={[
          { vo: "n11", to: 3, rows: tall ? [3] : [2, 1] },
          { vo: "n11", from: 3, rows: [2] },
        ]}
      />
      <Caption
        {...all}
        size={tall ? 88 : 92}
        out={Q.tear10 - 0.1}
        parts={[
          { vo: "n10", to: 6, rows: tall ? [4, 2] : [2, 2, 2] },
          { vo: "n10", from: 6, rows: [1] },
        ]}
      />
      <Caption
        {...all}
        size={tall ? 128 : 124}
        out={1e9}
        keep
        top={tall ? undefined : 130}
        parts={[
          { vo: "n12", from: 1, to: 3, rows: [2] },
          { vo: "n12", from: 3, rows: [2] },
        ]}
      />
      <AbsoluteFill
        style={{
          alignItems: "flex-start",
          justifyContent: tall ? "flex-start" : "flex-end",
          paddingLeft: tall ? 84 : 124,
          paddingTop: tall ? 540 : 0,
          paddingBottom: tall ? 0 : 344,
        }}
      >
        <div
          style={{
            ...arrive(t, Q.site),
            fontWeight: 600,
            fontSize: tall ? 46 : 38,
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
            gap: tall ? 22 : 18,
          }}
        >
          <span
            style={{
              background: c.hot,
              color: "#fff",
              borderRadius: 999,
              padding: tall ? "20px 40px 22px" : "16px 34px 18px",
            }}
          >
            {SITE}
          </span>
          <span style={{ color: "#6f695e" }}>Gratis</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

const Picture: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const tall = useTall();
  const v = VIEWS[tall ? "tall" : "wide"];
  const view = track(t, v.from, v.keys);
  return (
    <AbsoluteFill style={{ background: c.paper }}>
      <World t={t} view={view} tall={tall} />
      <Corners />
      <Words t={t} />
    </AbsoluteFill>
  );
};

export const WhatFilm: React.FC = () => (
  <Gate>
    <Picture />
    <Audio src={staticFile("soundtrack-what.wav")} />
  </Gate>
);
