import React from "react";
import { HOURS, NOON, required, STRICT, WED } from "../data";
import { c, inOut, linear, useTall } from "../theme";
import {
  type Bar,
  Bars,
  Ground,
  mix,
  ramp,
  settle,
  type Shot,
  Studio,
} from "../studio/kit";
import { arrive, Headline, Paper } from "../type";
import { QUIET, W } from "./cues";

const {
  stand: STAND,
  count: COUNT,
  scrub: SCRUB,
  target: TARGET,
  more: MORE,
} = W.sfx;
const NEED = required[WED];

/** Agents stand up for the hour. Raise the target and three more have to. */
export const Many: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [s, e] = W.scenes.many;
  const hour = SCRUB.filter((at) => t >= at).length;
  const gap = tall ? 0.44 : 1.02;
  const r = tall ? 0.128 : 0.265;
  const h = tall ? 2.1 : 2.45;
  const x = (i: number) => (i - (STRICT - 1) / 2) * gap;
  const bye = (i: number) =>
    ramp(t, e - 0.34 + i * 0.008, 0.2, 0, 1, (n) => n * n);
  const crew: Bar[] = [];
  const extra: Bar[] = [];
  for (let i = 0; i < STRICT; i++) {
    // The hour at which this agent is first needed.
    const from = NEED.findIndex((n) => n > i);
    if (i < NEED[NOON]) {
      const at = from <= 0 ? STAND + i * 0.075 : SCRUB[from - 1];
      crew.push({ x: x(i), h: h * settle(t, at, 0.6) * (1 - bye(i)) });
    } else {
      extra.push({
        x: x(i),
        h: h * settle(t, MORE[i - NEED[NOON]] - 0.04, 0.6) * (1 - bye(i)),
      });
    }
  }
  const push = ramp(t, s, e - s, 0, 1, linear);
  const shot: Shot = tall
    ? {
        eye: [mix(-1.4, 1, push), 7.2, 45 - push * 1.4],
        look: [0, 5.3, 0],
        fov: 18,
      }
    : {
        eye: [mix(-2.4, 1.6, push), 6.6, 32 - push * 1.2],
        look: [0, 3.85, 0],
        fov: 20,
      };

  const slide = ramp(t, TARGET, 0.62, 0, 1, inOut);
  const n = MORE.filter((at) => t >= at).length;
  const value = NEED[hour] + n;
  const last =
    [COUNT, ...SCRUB, ...MORE].filter((at) => t >= at).pop() ?? COUNT;
  const bump = ramp(t, last, 0.28);
  const gone = 1 - ramp(t, e - 0.34, 0.16, 0, 1, linear);
  const hit = Math.round(mix(90, 98, slide));
  const at = (v: number) => (v - 80) / 20;
  const col = tall ? { left: 84, width: 912 } : { left: 1216, width: 576 };
  return (
    <Paper>
      <Studio {...shot} reach={11}>
        <Ground />
        <Bars bars={crew} r={r} finish="graphite" max={16} />
        <Bars bars={extra} r={r} finish="emerald" max={4} />
      </Studio>

      <div
        style={{
          position: "absolute",
          left: col.left,
          width: col.width,
          top: tall ? 890 : 92,
          opacity: gone,
        }}
      >
        <div
          style={{
            ...arrive(t, COUNT - 0.12, 40),
            display: "flex",
            alignItems: "flex-end",
            gap: tall ? 34 : 28,
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: tall ? 300 : 330,
              lineHeight: 0.78,
              letterSpacing: "-0.065em",
              fontVariantNumeric: "tabular-nums",
              color: n > 0 ? c.green : c.ink,
              translate: `0px ${(1 - bump) * 18}px`,
              opacity: 0.35 + 0.65 * bump,
            }}
          >
            {value}
          </div>
          <div
            style={{
              fontWeight: 500,
              fontSize: tall ? 44 : 38,
              lineHeight: 1.14,
              letterSpacing: "-0.03em",
              color: QUIET,
              paddingBottom: 2,
            }}
          >
            agents
            <br />
            at{" "}
            <span
              style={{ color: c.ink, fontVariantNumeric: "tabular-nums" }}
            >{`${String(HOURS[hour]).padStart(2, "0")}:00`}</span>
          </div>
        </div>
        <div style={{ ...arrive(t, 19.55, 26), marginTop: tall ? 66 : 62 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 500,
              fontSize: tall ? 34 : 29,
              letterSpacing: "-0.025em",
              color: QUIET,
            }}
          >
            <span>Answered within 3 minutes</span>
            <span
              style={{
                color: slide > 0 ? c.green : c.ink,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {hit}%
            </span>
          </div>
          <div
            style={{
              position: "relative",
              height: 14,
              borderRadius: 7,
              marginTop: 24,
              background: "rgba(11,15,13,.09)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: `${at(mix(90, 98, slide)) * 100}%`,
                borderRadius: 7,
                background: slide > 0 ? c.green : c.ink,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: `${at(mix(90, 98, slide)) * 100}%`,
                top: 7,
                width: 44,
                height: 44,
                translate: "-50% -50%",
                borderRadius: 22,
                background: "#fff",
                boxShadow:
                  "0 0 0 1px rgba(11,15,13,.08), 0 8px 18px -4px rgba(16,32,26,.35)",
              }}
            />
          </div>
        </div>
      </div>

      <Headline
        t={t}
        parts={[
          { vo: "6", rows: [3, 3] },
          {
            vo: "7",
            rows: [5, 4, 3, 6],
            size: tall ? 62 : 58,
            weight: 500,
            gap: tall ? 28 : 24,
          },
        ]}
        size={tall ? 124 : 112}
        out={e - 0.3}
      />
    </Paper>
  );
};
