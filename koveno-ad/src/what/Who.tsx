import React from "react";
import { DAYS } from "../data";
import { c, inOut, linear, useTall } from "../theme";
import { mix, ramp } from "../studio/kit";
import { Headline, Paper } from "../type";
import { QUIET, W } from "./cues";
import { hoursOf, type Kind, MOVE, TEAM, TIMES } from "./team";

const { draft: DRAFT, rules: RULES, grab: GRAB, place: PLACE } = W.sfx;
const TONE: Record<Kind, [string, string]> = {
  early: ["#15191b", "#ffffff"],
  mid: ["#59625e", "#ffffff"],
  late: ["#d9dedb", "#0b0f0d"],
};

/** The roster itself: rules first, then shifts, then the manager's last word. */
export const Who: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const [s, e] = W.scenes.who;
  const g = tall
    ? { name: 176, day: 92, hours: 92, row: 104, head: 66, x: 84, y: 800 }
    : { name: 190, day: 104, hours: 100, row: 102, head: 66, x: 776, y: 196 };
  const width = g.name + g.day * 7 + g.hours;
  const height = g.head + g.row * TEAM.length;
  const come = ramp(t, s - 0.05, 1.5);
  const flat = ramp(t, s, 3.6, 0, 1, inOut);
  const go = ramp(t, e - 0.3, 0.3, 0, 1, (n) => n * n);

  /** Each rule lights up on its word, then settles back. */
  const lit = (i: number) =>
    ramp(t, RULES[i] - 0.1, 0.22, 0, 1, linear) *
    (1 - ramp(t, RULES[i] + (i === 2 ? 0.75 : 0.6), 0.35, 0, 1, linear));
  const glow = (k: number, base: string) =>
    `color-mix(in srgb, ${c.green} ${k * 100}%, ${base})`;

  const cell = (row: number, day: number) => ({
    x: g.name + day * g.day,
    y: g.head + row * g.row,
  });
  const pad = tall ? 5 : 7;
  const pill = { w: g.day - pad * 2, h: tall ? 50 : 52 };
  const from = cell(MOVE.from, MOVE.day);
  const to = cell(MOVE.to, MOVE.day);
  const carry = ramp(t, GRAB + 0.1, PLACE - GRAB - 0.12, 0, 1, inOut);
  const held = ramp(t, GRAB - 0.02, 0.14) * (1 - ramp(t, PLACE - 0.02, 0.24));
  const moved = t >= PLACE;
  const hand = ramp(t, GRAB - 0.75, 0.7, 0, 1, inOut);
  const leave = ramp(t, PLACE + 0.16, 0.3, 0, 1, linear);
  const tip = {
    x: mix(width * 0.78, from.x + g.day * 0.62, hand),
    y: mix(height * 1.02, mix(from.y, to.y, carry) + g.row * 0.58, hand),
  };
  return (
    <Paper>
      <div
        style={{
          position: "absolute",
          left: g.x,
          top: g.y,
          width,
          height,
          perspective: 2600,
          perspectiveOrigin: "30% 40%",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: ramp(t, s, 0.35, 0, 1, linear) * (1 - go),
            transformOrigin: "50% 60%",
            transform: `translate3d(${mix(tall ? 60 : 180, 0, come)}px, ${mix(120, 0, come) - go * 40}px, ${mix(-420, 0, come) + mix(-60, 0, flat)}px) rotateX(${mix(34, 0, flat)}deg) rotateY(${mix(-26, 0, flat)}deg) rotateZ(${mix(7, 0, flat)}deg)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "0 -10px -10px -10px",
              borderRadius: 34,
              background: "linear-gradient(180deg,#ffffff,#fcfdfc)",
              boxShadow:
                "0 0 0 1px rgba(11,15,13,.06), 0 2px 5px rgba(16,32,26,.05), 0 50px 90px -30px rgba(16,32,26,.30), 0 18px 40px -20px rgba(16,32,26,.16)",
            }}
          />
          {["", ...DAYS, "Hours"].map((d, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 0,
                height: g.head,
                left: i === 0 ? 0 : g.name + (i - 1) * g.day,
                width: i === 8 ? g.hours : g.day,
                display: "grid",
                placeItems: "center",
                fontWeight: 500,
                fontSize: 22,
                letterSpacing: "-0.01em",
                color: i === 8 ? glow(lit(1), QUIET) : QUIET,
              }}
            >
              {d}
            </div>
          ))}
          {TEAM.map((p, row) => (
            <React.Fragment key={p.name}>
              <div
                style={{
                  position: "absolute",
                  left: tall ? 18 : 24,
                  right: tall ? 8 : 14,
                  top: g.head + row * g.row,
                  height: 1,
                  background: "rgba(11,15,13,.07)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: tall ? 24 : 30,
                  top: g.head + row * g.row,
                  height: g.row,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: 3,
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 28,
                    letterSpacing: "-0.03em",
                    lineHeight: 1.05,
                  }}
                >
                  {p.name}
                </div>
                <div
                  style={{
                    fontWeight: 500,
                    fontSize: 21,
                    letterSpacing: "-0.015em",
                    color: glow(lit(0), QUIET),
                    scale: String(1 + 0.08 * lit(0)),
                    transformOrigin: "0 50%",
                  }}
                >
                  {p.skills}
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: g.name + 7 * g.day,
                  width: g.hours,
                  top: g.head + row * g.row,
                  height: g.row,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 600,
                  fontSize: 25,
                  letterSpacing: "-0.03em",
                  fontVariantNumeric: "tabular-nums",
                  color: glow(
                    Math.max(
                      lit(1),
                      moved && (row === MOVE.from || row === MOVE.to) ? 1 : 0,
                    ),
                    c.ink,
                  ),
                  opacity: ramp(
                    t,
                    DRAFT + 0.55 + row * 0.04,
                    0.3,
                    0,
                    1,
                    linear,
                  ),
                  scale: String(1 + 0.08 * lit(1)),
                }}
              >
                {hoursOf(row, moved)} h
              </div>
              {p.week.map((d, day) => {
                const at = cell(row, day);
                const top = at.y + (g.row - pill.h) / 2;
                if (d === "off") {
                  return (
                    <div
                      key={day}
                      style={{
                        position: "absolute",
                        left: at.x + pad,
                        top,
                        width: pill.w,
                        height: pill.h,
                        borderRadius: pill.h,
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 500,
                        fontSize: tall ? 19 : 21,
                        letterSpacing: "-0.02em",
                        color: glow(lit(2), QUIET),
                        boxShadow: `inset 0 0 0 2px ${glow(lit(2), "#d5dad7")}`,
                        background: `rgba(5,150,105,${0.09 * lit(2)})`,
                        scale: String(1 + 0.07 * lit(2)),
                      }}
                    >
                      Day off
                    </div>
                  );
                }
                if (!d || (row === MOVE.from && day === MOVE.day)) {
                  return null;
                }
                const k = ramp(t, DRAFT + day * 0.07 + row * 0.03, 0.5);
                return (
                  <Shift
                    key={day}
                    kind={d}
                    x={at.x + pad}
                    y={top}
                    w={pill.w}
                    h={pill.h}
                    grow={k}
                    small={tall}
                  />
                );
              })}
            </React.Fragment>
          ))}
          <div
            style={{
              position: "absolute",
              left: to.x + pad,
              top: to.y + (g.row - pill.h) / 2,
              width: pill.w,
              height: pill.h,
              borderRadius: pill.h,
              boxShadow: `inset 0 0 0 2px ${c.green}`,
              opacity: 0.55 * held,
            }}
          />
          <Shift
            kind="mid"
            x={from.x + pad}
            y={mix(from.y, to.y, carry) + (g.row - pill.h) / 2 - held * 5}
            w={pill.w}
            h={pill.h}
            grow={ramp(t, DRAFT + MOVE.day * 0.07 + MOVE.from * 0.03, 0.5)}
            small={tall}
            held={held}
            green={ramp(t, GRAB - 0.02, 0.16, 0, 1, linear)}
          />
          {hand > 0 && leave < 1 ? (
            <svg
              width="52"
              height="60"
              viewBox="0 0 26 30"
              style={{
                position: "absolute",
                left: tip.x,
                top: tip.y,
                scale: String(1 - 0.12 * held),
                opacity: ramp(t, GRAB - 0.75, 0.2, 0, 1, linear) * (1 - leave),
                filter: "drop-shadow(0 5px 6px rgba(16,32,26,.35))",
              }}
            >
              <path
                d="M3 2.4v20.4l5.2-4.9 3.5 8 3.9-1.7-3.5-7.8h7.3L3 2.4Z"
                fill="#0b0f0d"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </div>
      </div>
      <Headline
        t={t}
        parts={[
          { vo: "8", rows: [2, 2] },
          {
            vo: "9",
            to: 10,
            rows: tall ? [4, 6] : [4, 2, 4],
            size: tall ? 62 : 56,
            weight: 500,
            gap: tall ? 28 : 26,
          },
          {
            vo: "9",
            from: 10,
            rows: tall ? [5] : [5],
            size: tall ? 62 : 56,
            weight: 500,
            gap: tall ? 14 : 22,
          },
        ]}
        size={tall ? 128 : 90}
        out={e - 0.3}
      />
    </Paper>
  );
};

const Shift: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  grow: number;
  small: boolean;
  held?: number;
  green?: number;
}> = ({ kind, x, y, w, h, grow, small, held = 0, green = 0 }) =>
  grow <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: Math.max(h * Math.min(1, grow * 2), w * grow),
        height: h,
        opacity: Math.min(1, grow * 3),
        borderRadius: h,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        background: `color-mix(in srgb, ${c.green} ${green * 100}%, ${TONE[kind][0]})`,
        color: TONE[kind][1],
        fontWeight: 500,
        fontSize: small ? 22 : 24,
        letterSpacing: "-0.03em",
        fontVariantNumeric: "tabular-nums",
        scale: String(1 + 0.1 * held),
        boxShadow:
          held > 0
            ? `0 ${18 * held}px ${30 * held}px -8px rgba(4,60,42,${0.45 * held})`
            : undefined,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ opacity: Math.max(0, grow * 2.5 - 1.5) }}>
        {TIMES[kind]}
      </span>
    </div>
  );
