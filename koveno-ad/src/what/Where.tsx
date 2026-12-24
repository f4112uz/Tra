import React from "react";
import { c, inOut, linear, SITE, useTall } from "../theme";
import { mix, ramp, type Shot, Studio } from "../studio/kit";
import { type Line, markLines, mixLine, Stroke, Tile } from "../studio/relief";
import { arrive, Headline, Paper } from "../type";
import { QUIET, W } from "./cues";
import { CITIES } from "./team";

const { curl: CURL, cities: NAMED, lock: LOCK, offer: ASK } = W.sfx;
const TINT = ["#ffffff", "#c6f3dc", "#ffffff"];

/** Three shifts curl around three clocks, then straighten into the logo. */
export const Where: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [s] = W.scenes.where;
  const e = W.scenes.end[0];
  const px = tall
    ? 1920 / (2 * 105 * Math.tan((4 * Math.PI) / 180))
    : 1080 / (2 * 78 * Math.tan((4 * Math.PI) / 180));
  const mid = tall ? { x: 540, y: 960 } : { x: 960, y: 540 };
  const shot: Shot = { eye: [0, 0, tall ? 105 : 78], look: [0, 0, 0], fov: 8 };
  const R = tall ? 1.05 : 2.02;
  const r = tall ? 0.19 : 0.3;
  const dial = (i: number) =>
    tall ? { x: -2.3, y: 1.72 - i * 2.95 } : { x: (i - 1) * 5.7, y: -1.5 };
  const mark = tall
    ? { x: 0, y: 4.1, size: 2.9 }
    : { x: 0, y: 2.95, size: 2.2 };
  const logo = markLines(mark.size, mark.x, mark.y, mark.size * 0.1);
  const lock = ramp(t, LOCK, 0.55);
  const gone = 1 - ramp(t, e - 0.42, 0.18, 0, 1, linear);
  return (
    <Paper>
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      >
        {CITIES.map((p, i) => {
          const d = dial(i);
          const o = ramp(t, CURL - 0.15 + i * 0.06, 0.5, 0, 1, linear) * gone;
          return (
            <g
              key={p.city}
              transform={`translate(${mid.x + d.x * px} ${mid.y - d.y * px})`}
              opacity={o}
            >
              <circle
                r={R * px}
                fill="none"
                stroke="rgba(11,15,13,.075)"
                strokeWidth={r * 2 * px}
              />
              {Array.from({ length: 24 }, (_, h) => {
                const a = (h / 24) * Math.PI * 2;
                const big = h % 6 === 0;
                const q = (R + r) * px + (tall ? 9 : 13);
                return (
                  <line
                    key={h}
                    x1={Math.sin(a) * q}
                    y1={-Math.cos(a) * q}
                    x2={Math.sin(a) * (q + (big ? 14 : 8))}
                    y2={-Math.cos(a) * (q + (big ? 14 : 8))}
                    stroke={big ? c.ink : QUIET}
                    strokeWidth={big ? 3 : 2}
                    strokeLinecap="round"
                    opacity={big ? 0.75 : 0.4}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
      <Studio
        {...shot}
        wall
        reach={9}
        shadow={mix(0.2, 0.22, lock)}
        aim={[0, 0, 0]}
      >
        <Tile size={mark.size} x={mark.x} y={mark.y} on={lock} />
        {CITIES.map((p, i) => {
          const d = dial(i);
          // 24-hour dial with midnight at the top; the shift is centred on its fourth hour.
          const spin = ramp(t, CURL + 0.1 + i * 0.07, 1.15, 0, 1, inOut);
          const curl = ramp(t, CURL + i * 0.07, 0.7, 0, 1, inOut);
          const turn = mix(0, ((p.start + 4) / 24) * Math.PI * 2, spin);
          const a = Math.PI / 2 - turn;
          const arc: Line = {
            x: d.x + R * Math.cos(a),
            y: d.y + R * Math.sin(a),
            rot: a,
            len:
              ((R * Math.PI * 2) / 24) * 8 * ramp(t, s - 0.02 + i * 0.05, 0.6),
            r,
            bend: curl / R,
          };
          const k = ramp(t, e - 0.34 + i * 0.05, 0.5, 0, 1, inOut);
          // Unwind to the nearest whole turn, so nothing spins the long way round.
          const goal = {
            ...logo[i],
            rot:
              logo[i].rot + Math.round((a - logo[i].rot) / Math.PI) * Math.PI,
          };
          return (
            <Stroke
              key={p.city}
              line={mixLine(arc, goal, k)}
              tint={TINT[i]}
              tinted={lock}
              flat={mix(1, 0.62, lock)}
              satin
            />
          );
        })}
      </Studio>

      {CITIES.map((p, i) => {
        const d = dial(i);
        const x = mid.x + d.x * px;
        const y = mid.y - d.y * px;
        return (
          <div
            key={p.city}
            style={{
              position: "absolute",
              left: tall ? x + (R + r) * px + 64 : x,
              top: y,
              translate: tall ? "0 -50%" : "-50% -50%",
              opacity: gone,
            }}
          >
            <div
              style={{
                ...arrive(t, NAMED[i] - 0.1, 18),
                textAlign: tall ? "left" : "center",
                whiteSpace: "nowrap",
              }}
            >
              <div
                style={{
                  fontWeight: 500,
                  fontSize: tall ? 42 : 30,
                  letterSpacing: "-0.03em",
                  color: QUIET,
                }}
              >
                {p.city}
              </div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: tall ? 82 : 42,
                  letterSpacing: "-0.045em",
                  lineHeight: 1.1,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {p.hours}
              </div>
            </div>
          </div>
        );
      })}

      <Headline
        t={t}
        parts={[{ vo: "10", rows: tall ? [3, 2, 5] : [5, 5] }]}
        size={tall ? 94 : 108}
        out={e - 0.42}
      />

      {t > e - 0.1 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: tall ? 676 : 388,
              textAlign: "center",
            }}
          >
            <div
              style={{
                ...arrive(t, (W.vo["11"].words[1][1] as number) - 0.14, 24),
                fontWeight: 600,
                fontSize: tall ? 96 : 68,
                letterSpacing: "-0.05em",
                lineHeight: 1,
              }}
            >
              Koveno
            </div>
          </div>
          <Headline
            t={t}
            align="center"
            parts={[{ vo: "11", from: 2, rows: [3, 4], cap: true }]}
            size={tall ? 124 : 136}
            top={tall ? 856 : 512}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: tall ? 1208 : 848,
              display: "flex",
              flexDirection: tall ? "column" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: tall ? 44 : 40,
            }}
          >
            <div
              style={{
                ...arrive(t, ASK - 0.1, 24),
                fontWeight: 500,
                fontSize: tall ? 54 : 46,
                letterSpacing: "-0.035em",
                color: "#4d5753",
              }}
            >
              Start free, with up to 10 agents
            </div>
            <div
              style={{
                ...arrive(t, ASK + 0.35, 22),
                display: "flex",
                alignItems: "center",
                height: tall ? 108 : 88,
                padding: tall ? "0 50px" : "0 42px",
                borderRadius: 99,
                background: c.ink,
                color: "#fff",
                fontWeight: 500,
                fontSize: tall ? 46 : 38,
                letterSpacing: "-0.02em",
              }}
            >
              {SITE}
            </div>
          </div>
        </>
      ) : null}
    </Paper>
  );
};
