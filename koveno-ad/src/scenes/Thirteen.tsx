import { AbsoluteFill } from "remotion";
import React from "react";
import { c, inOut, linear, OFFER, SITE, T, useTall } from "../theme";
import {
  type Bar,
  Bars,
  BarsToMark,
  mix,
  mix3,
  ramp,
  Slot,
  settle,
  type Shot,
  Studio,
} from "../studio/kit";
import { arrive, Headline, Paper } from "../type";

const MISSING = [5, 6, 7];

const useRow = () => {
  const tall = useTall();
  const gap = tall ? 0.5 : 1.13;
  const r = tall ? 0.145 : 0.29;
  const h = tall ? 2.5 : 2.7;
  const x = (i: number) => (i - 6) * gap;
  return { tall, r, h, x, xs: MISSING.map(x) };
};

/** Lifts for the three bars, a breath apart. */
const lifts = (t: number, at: number, dur: number) =>
  [0, 1, 2].map((i) => ramp(t, at + i * 0.05, dur, 0, 1, inOut));

/** The roster says thirteen. Noon has ten. The missing three become Koveno. */
export const Gap: React.FC<{ t: number }> = ({ t }) => {
  const { tall, r, h, x, xs } = useRow();
  const [s] = T.scenes.sheet;
  const e = T.scenes.reveal[1];
  const drop = T.sfx.gapFlash;
  const hit = T.sfx.drop;
  const ten: Bar[] = [];
  for (let i = 0; i < 13; i++) {
    const rise = settle(t, s - 0.1 + Math.abs(i - 6) * 0.035, 0.7);
    const sink = MISSING.includes(i)
      ? ramp(t, drop + (i - 5) * 0.06, 0.34, 0, 1, inOut)
      : ramp(t, hit - 0.36 + Math.abs(i - 6) * 0.02, 0.34, 0, 1, inOut);
    ten.push({ x: x(i), h: h * (rise - sink) });
  }
  const k = lifts(t, hit - 0.3, 0.42);
  const lock = ramp(t, hit + 0.06, 0.6);
  const push = ramp(t, s, 3.4, 0, 1, linear);
  const open = ramp(t, hit - 0.34, 0.8, 0, 1, inOut);
  const leave = ramp(t, e - 0.2, 0.2, 0, 1, linear);
  const row: Shot = tall
    ? {
        eye: [0, mix(6.2, 5.6, push), mix(43.5, 42, push)],
        look: [0, 2.2, 0],
        fov: 18,
      }
    : {
        eye: [mix(-1.6, 0, push), mix(5.4, 4.6, push), mix(31, 28.6, push)],
        look: [0, 2.25, 0],
        fov: 20,
      };
  const brand: Shot = tall
    ? {
        eye: [0, 3.4, 40 - 0.9 * ramp(t, hit + 0.6, 1.6, 0, 1, linear)],
        look: [0, 2.5, 0],
        fov: 18,
      }
    : {
        eye: [0, 3.6, 27 - 0.9 * ramp(t, hit + 0.6, 1.6, 0, 1, linear)],
        look: [0, 3, 0],
        fov: 20,
      };
  const shot: Shot = {
    eye: mix3(row.eye, brand.eye, open),
    look: mix3(row.look, brand.look, open),
    fov: row.fov,
  };
  const alarm =
    ramp(t, drop + 0.22, 0.3, 0, 1, linear) *
    (1 - ramp(t, hit - 0.36, 0.1, 0, 1, linear));
  const word = T.vo["3"].words;
  return (
    <Paper>
      <AbsoluteFill style={{ opacity: 1 - leave }}>
        <Studio {...shot} reach={9} shadow={0.24 * (1 - open)}>
          <Bars bars={ten} r={r} finish="graphite" max={13} />
          {xs.map((px, i) => (
            <Slot
              key={i}
              stand
              x={px}
              z={0}
              len={h}
              r={r}
              color={c.red}
              opacity={alarm}
            />
          ))}
          <BarsToMark
            xs={xs}
            r={r}
            h={h}
            up={ramp(t, hit - 0.42, 0.2)}
            lifts={k}
            lock={lock}
            at={[0, tall ? 3.6 : 4.05, 0]}
            scale={tall ? 1.42 : 0.82}
            spin={
              mix(-0.7, 0.16, ramp(t, hit - 0.1, 1.5)) -
              0.1 * ramp(t, hit + 0.9, e - hit - 0.9, 0, 1, linear)
            }
          />
        </Studio>
        <Headline
          t={t}
          parts={[{ vo: "2", rows: tall ? [3, 2, 2] : [4, 3] }]}
          size={tall ? 132 : 128}
          out={drop - 0.12}
        />
        <Short
          t={t}
          at={drop + 0.16}
          out={hit - 0.42}
          size={tall ? 168 : 168}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: tall ? 1240 : 800,
            textAlign: "center",
            fontWeight: 600,
            fontSize: tall ? 124 : 132,
            letterSpacing: "-0.05em",
            lineHeight: 1,
          }}
        >
          {word.map(([w, at], i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: i < 2 ? c.soft : c.ink,
                whiteSpace: "pre",
                ...arrive(t, (at as number) - 0.12, 34),
              }}
            >
              {`${w}${i < 2 ? " " : ""}`}
            </span>
          ))}
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

const Short: React.FC<{ t: number; at: number; out: number; size: number }> = ({
  t,
  at,
  out,
  size,
}) => {
  const tall = useTall();
  const gone = ramp(t, out, 0.14, 0, 1, linear);
  if (t < at || gone >= 1) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: tall ? 84 : 128,
        top: tall ? 220 : 104,
        opacity: 1 - gone,
      }}
    >
      <div
        style={{
          ...arrive(t, at, 34),
          fontWeight: 600,
          fontSize: size,
          letterSpacing: "-0.05em",
          lineHeight: 1,
          whiteSpace: "pre",
        }}
      >
        <span style={{ color: c.red }}>3</span>
        {tall ? " agents\nshort." : " agents short."}
      </div>
    </div>
  );
};

/** Same row, same noon. This time the gaps fill, and the film signs off. */
export const Calm: React.FC<{ t: number }> = ({ t }) => {
  const { tall, r, h, x, xs } = useRow();
  const [s] = T.scenes.calm;
  const end = T.scenes.end[0];
  const ten: Bar[] = [];
  for (let i = 0; i < 13; i++) {
    if (!MISSING.includes(i)) {
      ten.push({
        x: x(i),
        h:
          h *
          (settle(t, s - 0.12 + Math.abs(i - 6) * 0.03, 0.7) -
            ramp(t, end - 0.36 + Math.abs(i - 6) * 0.02, 0.34, 0, 1, inOut)),
      });
    }
  }
  const chime = T.sfx.answered;
  const k = lifts(t, end - 0.3, 0.42);
  const lifted = t >= end - 0.3;
  const lock = ramp(t, end + 0.06, 0.55);
  const push = ramp(t, s, 2.6, 0, 1, linear);
  const open = ramp(t, end - 0.34, 0.8, 0, 1, inOut);
  const row: Shot = tall
    ? {
        eye: [0, mix(5.6, 6.2, push), mix(42, 43.5, push)],
        look: [0, 2.2, 0],
        fov: 18,
      }
    : {
        eye: [mix(0, 1.4, push), mix(4.6, 5.2, push), mix(28.6, 30.4, push)],
        look: [0, 2.25, 0],
        fov: 20,
      };
  const brand: Shot = tall
    ? { eye: [0, 3, 40], look: [0, 2.2, 0], fov: 18 }
    : { eye: [0, 3.2, 27], look: [0, 2.2, 0], fov: 20 };
  const shot: Shot = {
    eye: mix3(row.eye, brand.eye, open),
    look: mix3(row.look, brand.look, open),
    fov: row.fov,
  };
  const free = T.vo["9"].words[1][1] as number;
  const wait = (i: number) =>
    ramp(t, s + 0.2, 0.3, 0, 0.7, linear) *
    (1 - ramp(t, chime[i] - 0.05, 0.12, 0, 1, linear));
  return (
    <Paper>
      <Studio {...shot} reach={9} shadow={0.24 * (1 - open)}>
        <Bars bars={ten} r={r} finish="graphite" max={13} />
        {xs.map((px, i) => (
          <Slot
            key={i}
            stand
            x={px}
            z={0}
            len={h}
            r={r}
            color={c.soft}
            opacity={wait(i)}
          />
        ))}
        {lifted ? (
          <BarsToMark
            xs={xs}
            r={r}
            h={h}
            up={1}
            lifts={k}
            lock={lock}
            at={[0, tall ? 5.2 : 4.72, 0]}
            scale={tall ? 1.18 : 0.52}
            spin={mix(-0.6, 0.1, ramp(t, end - 0.15, 1.5))}
          />
        ) : (
          <Bars
            bars={xs.map((px, i) => ({
              x: px,
              h: h * settle(t, chime[i] - 0.06, 0.6),
            }))}
            r={r}
            finish="emerald"
            max={3}
          />
        )}
      </Studio>
      <Headline
        t={t}
        parts={[
          { vo: "8", to: 2, rows: [2] },
          { vo: "8", from: 2, rows: [2] },
        ]}
        size={tall ? 148 : 128}
        out={end - 0.5}
      />
      {t > end ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: tall ? 905 : 508,
            textAlign: "center",
          }}
        >
          <div
            style={{
              ...arrive(t, end + 0.1, 30),
              fontWeight: 600,
              fontSize: tall ? 190 : 168,
              letterSpacing: "-0.055em",
              lineHeight: 1,
            }}
          >
            Koveno
          </div>
          <div
            style={{
              ...arrive(t, free - 0.12, 26),
              marginTop: tall ? 44 : 34,
              fontWeight: 500,
              fontSize: tall ? 68 : 62,
              letterSpacing: "-0.035em",
              color: "#4d5753",
            }}
          >
            {OFFER}
          </div>
          <div
            style={{
              ...arrive(t, free + 0.5, 22),
              marginTop: tall ? 74 : 60,
              display: "inline-flex",
              alignItems: "center",
              height: tall ? 112 : 92,
              padding: tall ? "0 52px" : "0 44px",
              borderRadius: 99,
              background: c.ink,
              color: "#fff",
              fontWeight: 500,
              fontSize: tall ? 48 : 40,
              letterSpacing: "-0.02em",
            }}
          >
            {SITE}
          </div>
        </div>
      ) : null}
    </Paper>
  );
};
