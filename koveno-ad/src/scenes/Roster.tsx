import React from "react";
import { LOCAL, ROSTER, SHIFT } from "../data";
import { c, inOut, linear, T, useTall } from "../theme";
import {
  mix,
  Pill,
  ramp,
  settle,
  type Shot,
  Slot,
  Studio,
  useProject,
} from "../studio/kit";
import { arrive, Headline, Paper } from "../type";

const {
  generateClick: BUILD,
  gapShow: GAP,
  fixClicks: FIX,
  covered: DONE,
  publishClick: CLICK,
  phones: SEEN,
} = T.sfx;
const GATHER = 20.78;

/** Agents lie down into shifts, the gaps fill, then three shifts become one button and three clocks. */
export const Roster: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [s] = T.scenes.roster;
  const e = T.scenes.publish[1];
  const g = tall
    ? { hour: 0.49, mid: 0, row: 0.58, top: -1.5, r: 0.205 }
    : { hour: 0.69, mid: 3.72, row: 0.685, top: -3.95, r: 0.255 };
  const x = (hour: number) => g.mid + (hour - 12) * g.hour;
  const z = (row: number) => g.top + row * g.row;
  const len = SHIFT * g.hour - 0.08;
  const push = ramp(t, s, e - s, 0, 1, linear);
  const shot: Shot = tall
    ? { eye: [0, 105 - push * 2.6, 20], look: [0, 0, 0], fov: 8 }
    : { eye: [0, 78 - push * 2, 14], look: [0, 0, 0], fov: 8 };
  const project = useProject(shot);
  const away = ramp(t, GATHER, 0.4, 0, 1, inOut);

  // Where the three end up: one button, then three full-width shifts.
  const button = tall
    ? { z: 0.4, r: 0.66, len: 5 }
    : { z: 0.5, r: 0.86, len: 7 };
  const full = tall
    ? { z: 0.2, gap: 2, r: 0.72, len: 6.95 }
    : { z: -0.42, gap: 2.02, r: 0.79, len: 16.55 };
  const press =
    ramp(t, CLICK - 0.09, 0.09, 0, 1, linear) *
    (1 - settle(t, CLICK + 0.02, 0.5));
  const bye = ramp(t, e - 0.3, 0.3, 0, 1, (n) => n * n);

  let f = 0;
  const rows = ROSTER.map((p, i) => {
    if (!p.fix) {
      const k = ramp(t, BUILD - 0.12 + i * 0.045, 0.75);
      const l = len * k * (1 - away);
      // Grows from its first hour; leaves towards its last.
      const left = x(p.start) + 0.04;
      return {
        ...p,
        i,
        x: away > 0 ? left + len - l / 2 : left + l / 2,
        z: z(i),
        len: l,
        r: g.r,
        y: 0,
        ink:
          ramp(t, BUILD + 0.25 + i * 0.045, 0.3, 0, 1, linear) *
          (1 - ramp(t, GATHER - 0.05, 0.15, 0, 1, linear)),
        fixN: -1,
      };
    }
    const n = f++;
    const k = ramp(t, FIX[n] - 0.05, 0.55);
    const m = ramp(t, GATHER + n * 0.02, 0.42, 0, 1, inOut);
    const o = ramp(t, CLICK + 0.12 + n * 0.05, 0.8);
    const l = len * k;
    const left = x(p.start) + 0.04;
    const mid = mix(left + l / 2, 0, m);
    return {
      ...p,
      i,
      x: mid,
      z: mix(mix(z(i), button.z, m), full.z + n * full.gap, o),
      len: mix(mix(l, button.len, m), full.len, o) * (1 - bye),
      r: mix(mix(g.r, button.r, m), full.r, o),
      y: 0.3 * m * (1 - o) * (1 - press),
      ink:
        ramp(t, FIX[n] + 0.16, 0.25, 0, 1, linear) *
        (1 - ramp(t, GATHER - 0.05, 0.15, 0, 1, linear)),
      fixN: n,
    };
  });

  const alarm = (n: number) =>
    ramp(t, GAP - 0.05 + n * 0.07, 0.3, 0, 1, linear) *
    (1 - ramp(t, FIX[n] + 0.25, 0.15, 0, 1, linear));
  const lineIn = ramp(t, BUILD - 0.2, 0.8, 0, 1, inOut);
  const lineOut = 1 - ramp(t, GATHER - 0.05, 0.25, 0, 1, linear);
  const zA = z(-0.85);
  const zB = z(12.75);
  const head = project([x(12), 0, zA]);
  const good = t >= DONE;
  const bad = t >= GAP && !good;
  const label = project([0, button.r + 0.3 * (1 - press), button.z]);
  const unit = project([1, 0, 0]).x - project([0, 0, 0]).x;
  const ripple = ramp(t, CLICK, 0.8);
  return (
    <Paper>
      <Studio {...shot} reach={11} shadow={mix(0.24, 0.17, away)} top>
        <mesh
          position={[x(12), 0.008, zA + ((zB - zA) * lineIn) / 2]}
          rotation-x={-Math.PI / 2}
          renderOrder={1}
        >
          <planeGeometry
            args={[tall ? 0.022 : 0.026, Math.max(0.001, (zB - zA) * lineIn)]}
          />
          <meshBasicMaterial
            color={good ? c.green : bad ? c.red : "#aab2ae"}
            transparent
            opacity={lineOut}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {rows.map((p) => (
          <React.Fragment key={p.i}>
            {p.fix ? (
              <Slot
                x={x(p.start) + 0.04 + len / 2}
                z={z(p.i)}
                len={len}
                r={g.r}
                color={c.red}
                opacity={alarm(p.fixN)}
              />
            ) : null}
            <Pill
              x={p.x}
              z={p.z}
              len={p.len}
              r={p.r}
              y={p.y}
              finish={p.fix ? "satin" : "graphite"}
            />
          </React.Fragment>
        ))}
        {t > CLICK && ripple < 1 ? (
          <Slot
            x={0}
            z={button.z}
            len={button.len + ripple * 2.6}
            line={0.045}
            r={button.r + ripple * 1.3}
            color={c.green}
            opacity={0.5 * (1 - ripple)}
          />
        ) : null}
      </Studio>

      <div
        style={{
          position: "absolute",
          left: head.x,
          top: head.y - 12,
          translate: "-50% -100%",
          opacity: ramp(t, BUILD, 0.3, 0, 1, linear) * lineOut,
          textAlign: "center",
          whiteSpace: "nowrap",
          fontWeight: 600,
          fontSize: tall ? 34 : 30,
          letterSpacing: "-0.025em",
          fontVariantNumeric: "tabular-nums",
          color: good ? c.green : bad ? c.red : c.soft,
        }}
      >
        {good
          ? "13 of 13 at noon"
          : bad
            ? "10 of 13 at noon"
            : "Wednesday, 12:00"}
      </div>

      {rows.map((p) => {
        const at = project([x(p.start) + 0.04 + g.r * 1.15, g.r, z(p.i)]);
        return p.ink > 0 ? (
          <div
            key={p.i}
            style={{
              position: "absolute",
              left: at.x,
              top: at.y,
              translate: "0 -50%",
              color: "#fff",
              fontWeight: 500,
              fontSize: tall ? 25 : 25,
              letterSpacing: "-0.01em",
              opacity: p.ink,
            }}
          >
            {p.name}
          </div>
        ) : null;
      })}

      <div
        style={{
          position: "absolute",
          left: label.x,
          top: label.y - 2,
          translate: "-50% -50%",
          scale: String(1 - press * 0.03),
          color: "#fff",
          fontWeight: 600,
          fontSize: unit * button.r * 0.98,
          letterSpacing: "-0.04em",
          opacity:
            ramp(t, CLICK - 0.32, 0.2, 0, 1, linear) *
            (1 - ramp(t, CLICK + 0.05, 0.09, 0, 1, linear)),
        }}
      >
        Publish
      </div>

      {LOCAL.map((p, n) => {
        const y = project([0, full.r, full.z + n * full.gap]).y;
        const a = project([
          -full.len / 2 + full.r * 0.95,
          full.r,
          full.z + n * full.gap,
        ]).x;
        const b = project([
          full.len / 2 - full.r * 0.95,
          full.r,
          full.z + n * full.gap,
        ]).x;
        const out = 1 - ramp(t, e - 0.34, 0.14, 0, 1, linear);
        return t > SEEN[n] - 0.1 ? (
          <div
            key={p.name}
            style={{
              position: "absolute",
              left: a,
              width: b - a,
              top: y,
              translate: "0 -50%",
              opacity: out,
            }}
          >
            <div
              style={{
                ...arrive(t, SEEN[n], 14),
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                color: "#fff",
                letterSpacing: "-0.04em",
                lineHeight: 1,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  fontSize: tall ? 46 : 64,
                  display: "flex",
                  flexDirection: tall ? "column" : "row",
                  alignItems: "baseline",
                  gap: tall ? 8 : 26,
                }}
              >
                {p.name}
                <span
                  style={{
                    fontWeight: 500,
                    fontSize: tall ? 32 : 40,
                    letterSpacing: "-0.03em",
                    color: "rgba(255,255,255,.78)",
                  }}
                >
                  {p.city}
                </span>
              </div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: tall ? 68 : 80,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {p.hours.join(" – ")}
              </div>
            </div>
          </div>
        ) : null;
      })}

      <Headline
        t={t}
        parts={[
          { vo: "6", to: 4, rows: tall ? [4] : [2, 2] },
          { vo: "6", from: 4, rows: tall ? [5, 3, 3] : [2, 3, 3, 3] },
        ]}
        size={tall ? 90 : 96}
        out={GATHER - 0.1}
      />
      <Headline
        t={t}
        parts={[{ vo: "7", from: 2, rows: tall ? [2, 2, 4] : [4, 4] }]}
        size={tall ? 124 : 116}
        out={e - 0.2}
      />
    </Paper>
  );
};
