import React from "react";
import { DAYS, HOURS, NOON, required, tickets, WED } from "../data";
import { c, inOut, linear, T, useTall } from "../theme";
import {
  type Bar,
  Bars,
  mix,
  mix3,
  ramp,
  settle,
  type Shot,
  Studio,
  useProject,
} from "../studio/kit";
import { arrive, Headline, Paper } from "../type";

const { csvDrop: DROP, chartDraw: GROW, mathLand: LAND } = T.sfx;
const PEAK = 12.09;
const MAX = tickets[WED][NOON];

/** A week of demand rises hour by hour, then one day steps forward. */
export const Demand: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [s, cut] = T.scenes.forecast;
  const end = T.scenes.math[1];
  const bye = 1 - ramp(t, end - 0.26, 0.14, 0, 1, linear);
  const r = tall ? 0.2 : 0.25;
  const focus = ramp(t, cut - 0.12, 0.95, 0, 1, inOut);
  const across = mix(tall ? 0.64 : 0.96, tall ? 0.63 : 1.24, focus);
  const height = (d: number, h: number) =>
    0.42 + (tickets[d][h] / MAX) ** 1.7 * (tall ? 3.3 : 3.45);
  const x = (h: number) => (h - 5.5) * across;
  const z = (d: number) => (d - WED) * (tall ? 0.95 : 1.18);

  const white: Bar[] = [];
  const hot: Bar[] = [];
  tickets.forEach((row, d) =>
    row.forEach((_, h) => {
      const sink = ramp(t, end - 0.26 + h * 0.008, 0.18, 0, 1, (n) => n * n);
      const up = settle(t, GROW + (h * 7 + d) * 0.0165, 0.75);
      const away =
        d === WED
          ? 0
          : ramp(t, cut - 0.18 + Math.abs(d - WED) * 0.05, 0.5, 0, 1, inOut);
      const bar = {
        x: x(h),
        z: z(d),
        h: height(d, h) * (up - away) * (1 - sink),
      };
      const peak = d === WED && h === NOON;
      if (peak && t >= PEAK) {
        hot.push({
          ...bar,
          h:
            bar.h *
            (1 + 0.05 * Math.exp(-(t - PEAK) * 6) * Math.sin((t - PEAK) * 18)),
        });
      } else {
        white.push(bar);
      }
    }),
  );

  const orbit = ramp(t, s, cut - s, 0, 1, linear);
  const az = mix(0.2, 0.62, orbit);
  const el = mix(0.3, 0.46, ramp(t, s, 3, 0, 1, inOut));
  const dist = tall ? mix(58, 56, orbit) : mix(38, 36.5, orbit);
  const centre: [number, number, number] = tall
    ? [0.35, 3.1, 0.7]
    : [-1.7, 2.1, 0.9];
  const wide: Shot = {
    eye: [
      centre[0] + Math.sin(az) * Math.cos(el) * dist,
      centre[1] + Math.sin(el) * dist,
      centre[2] + Math.cos(az) * Math.cos(el) * dist,
    ],
    look: centre,
    fov: 20,
  };
  const drift = ramp(t, cut, 3.5, 0, 1, linear);
  const front: Shot = tall
    ? { eye: [0, 6, 45 - drift * 1.2], look: [0, 3.2, 0], fov: 20 }
    : {
        eye: [mix(0.9, -0.5, drift), 5.95, 30 - drift * 1.2],
        look: [0, 3.95, 0],
        fov: 20,
      };
  const shot: Shot = {
    eye: mix3(wide.eye, front.eye, focus),
    look: mix3(wide.look, front.look, focus),
    fov: 20,
  };
  const project = useProject(shot);

  const tip = project([x(NOON), height(WED, NOON), 0]);
  const note = ramp(t, PEAK, 0.6) * (1 - ramp(t, cut - 0.1, 0.2, 0, 1, linear));
  const land = ramp(t, LAND - 0.04, 0.5);
  const lead = tall ? 84 : 92;
  return (
    <Paper>
      <Studio {...shot} reach={9.5} aim={[0, 0, 0.8]}>
        <Bars bars={white} r={r} finish="porcelain" max={84} />
        <Bars bars={hot} r={r} finish="emerald" max={1} />
      </Studio>

      <Chip t={t} />
      {note > 0 ? (
        <div
          style={{
            position: "absolute",
            left: tip.x,
            top: tip.y - 10,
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
              left: tall ? 0 : 0,
              bottom: lead + 10,
              translate: tall ? "-20% 0" : "-12% 0",
              whiteSpace: "nowrap",
              letterSpacing: "-0.03em",
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: tall ? 58 : 50,
                lineHeight: 1.05,
                color: c.green,
              }}
            >
              84 tickets
            </div>
            <div
              style={{
                fontWeight: 500,
                fontSize: tall ? 38 : 30,
                color: c.soft,
              }}
            >
              Wednesday, 12:00
            </div>
          </div>
        </div>
      ) : null}
      {DAYS.map((day, d) => {
        const p = project([x(11) + (tall ? 0.5 : 0.7), 0, z(d)]);
        const o =
          ramp(t, GROW + 1.2 + d * 0.03, 0.4, 0, 1, linear) *
          (1 - ramp(t, cut - 0.15, 0.2, 0, 1, linear));
        return o > 0 ? (
          <div
            key={day}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              translate: "0 -50%",
              fontWeight: 500,
              fontSize: tall ? 28 : 24,
              color: d === WED && t > PEAK ? c.green : c.soft,
              opacity: o,
            }}
          >
            {day}
          </div>
        ) : null;
      })}

      {required[WED].map((n, h) => {
        const at = cut + 0.5 + h * 0.075;
        const noon = h === NOON;
        const p = project([x(h), height(WED, h), 0]);
        const f = project([x(h), 0, r * 1.2]);
        const size = noon
          ? mix(tall ? 40 : 46, tall ? 140 : 138, land)
          : tall
            ? 40
            : 46;
        return t > at ? (
          <React.Fragment key={h}>
            <div
              style={{
                position: "absolute",
                left: p.x,
                top: p.y - 20 - (noon ? land * (tall ? 26 : 8) : 0),
                translate: "-50% -100%",
              }}
            >
              <div
                style={{
                  ...arrive(t, at, 18),
                  fontWeight: 600,
                  fontSize: size,
                  lineHeight: 0.95,
                  letterSpacing: "-0.05em",
                  color: noon ? c.green : c.ink,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <span style={{ opacity: (noon ? 1 : 1 - 0.78 * land) * bye }}>
                  {n}
                </span>
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: f.x,
                top: f.y + (tall ? 20 : 18),
                translate: "-50% 0",
              }}
            >
              <div
                style={{
                  ...arrive(t, at, 0),
                  fontWeight: 500,
                  fontSize: tall ? 24 : 22,
                  color: noon ? c.green : c.soft,
                }}
              >
                <span style={{ opacity: bye }}>
                  {tall ? HOURS[h] : `${HOURS[h]}:00`}
                </span>
              </div>
            </div>
          </React.Fragment>
        ) : null;
      })}

      <Headline
        t={t}
        parts={[{ vo: "4", to: 5, rows: [3, 2] }]}
        size={tall ? 132 : 116}
        out={10.42}
      />
      <Headline
        t={t}
        parts={[
          { vo: "4", from: 6, to: 10, rows: [3, 1], cap: true },
          { vo: "4", from: 10, rows: [3] },
        ]}
        size={tall ? 120 : 104}
        out={cut - 0.12}
      />
      <Headline
        t={t}
        parts={[{ vo: "5", rows: tall ? [3, 3, 3] : [5, 4] }]}
        size={116}
        out={end - 0.26}
      />
    </Paper>
  );
};

/** The file you drop in: one white pill that sinks into the floor. */
const Chip: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const s = T.scenes.forecast[0];
  const y = ramp(t, DROP - 0.3, 0.32, 0, 1, (n) => n * n);
  const gone = ramp(t, DROP, 0.16, 0, 1, linear);
  if (gone >= 1 || t < s) {
    return null;
  }
  const S = tall ? 1.25 : 1.15;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: tall ? 900 : 520,
        translate: `-50% ${y * (tall ? 330 : 250)}px`,
        scale: String(S * (1 - 0.35 * gone)),
        opacity: 1 - gone,
      }}
    >
      <div
        style={{
          ...arrive(t, s + 0.12, 50),
          display: "flex",
          alignItems: "center",
          gap: 24,
          height: 124,
          padding: "0 54px 0 30px",
          borderRadius: 99,
          background: "linear-gradient(180deg,#fff,#fbfcfb)",
          boxShadow: `0 0 0 1px ${c.hair}, 0 2px 4px rgba(16,32,26,.05), 0 ${mix(44, 8, y)}px ${mix(80, 16, y)}px -18px rgba(16,32,26,${mix(0.28, 0.4, y)})`,
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            background: c.ink,
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg
            width="30"
            height="34"
            viewBox="0 0 30 34"
            fill="none"
            stroke="#fff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 2H6a4 4 0 0 0-4 4v22a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V12L18 2Z" />
            <path d="M18 2v10h10M9 19h12M9 25h8" />
          </svg>
        </div>
        <div>
          <div
            style={{
              fontWeight: 600,
              fontSize: 38,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            tickets.csv
          </div>
          <div
            style={{
              fontWeight: 500,
              fontSize: 25,
              color: c.soft,
              letterSpacing: "-0.015em",
            }}
          >
            12 weeks of history
          </div>
        </div>
      </div>
    </div>
  );
};
