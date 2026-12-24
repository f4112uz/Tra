import React from "react";
import { Easing } from "remotion";
import {
  DAYS,
  draft,
  FIX_ROWS,
  HOURS,
  NOON,
  required,
  type Shift,
  TEAM,
  tickets,
  WED,
} from "../data";
import { c, inOut, mono, outExpo, sans, snap, T, useTall } from "../theme";
import {
  Button,
  Cursor,
  Frame,
  Headline,
  Panel,
  ramp,
  Stage,
  useClock,
} from "../ui";

/** Product panels rise in and leave upwards, so scenes read as one flow. */
const useMove = (
  t: number,
  start: number,
  end: number,
): React.CSSProperties => {
  const inn = ramp(t, start, 0.5);
  const out = ramp(t, end - 0.2, 0.2, 0, 1, Easing.in(Easing.cubic));
  return {
    opacity: ramp(t, start, 0.15) - out,
    translate: `0px ${(1 - inn) * 130 - out * 90}px`,
  };
};

const FLAT = tickets.flatMap((day, d) => day.map((n, h) => ({ d, h, n })));

export const Forecast: React.FC = () => {
  const [s, e] = T.scenes.forecast;
  const t = useClock(s);
  const tall = useTall();
  const W = tall ? 952 : 1700;
  const H = tall ? 900 : 640;
  const head = tall ? 86 : 72;
  const drop = T.sfx.csvDrop;
  const zoneGone = ramp(t, drop + 0.12, 0.3, 0, 1, inOut);
  const pad = tall ? 40 : 56;
  const plotW = W - pad * 2;
  const plotH = H - head - (tall ? 250 : 190);
  const slot = plotW / FLAT.length;
  const peak = ramp(t, 12.1, 0.35, 0, 1, snap);
  const chipX = ramp(t, 9.15, 0.8, W * (tall ? 0.9 : 0.86), W / 2, inOut);
  const chipY = ramp(t, 9.15, 0.8, H * 1.02, H / 2 + 20, inOut);
  const peakI = WED * HOURS.length + NOON;
  const move = useMove(t, s, e);
  const fz = tall ? 32 : 25;
  return (
    <Stage>
      <Frame
        head={
          <Headline
            t={t}
            out={e - 0.2}
            lines={[
              { vo: "4", to: 5 },
              { vo: "4", from: 5 },
            ]}
            size={tall ? 80 : 84}
          />
        }
      >
        <div style={move}>
          <Panel
            title="Forecast"
            meta="Next week"
            scale={tall ? 1.2 : 1}
            style={{ width: W, height: H }}
          >
            <div style={{ position: "relative", height: H - head }}>
              <div
                style={{
                  position: "absolute",
                  inset: pad,
                  borderRadius: 24,
                  border: `3px dashed ${t > 9.8 ? c.green : "rgba(255,255,255,0.2)"}`,
                  background: t > 9.8 ? "rgba(16,185,129,0.08)" : "transparent",
                  display: "grid",
                  placeItems: "center",
                  opacity: 1 - zoneGone,
                  scale: String(1 - 0.04 * zoneGone),
                }}
              >
                <div
                  style={{
                    fontSize: tall ? 40 : 34,
                    fontWeight: 500,
                    color: c.muted,
                    translate: `0px ${tall ? -130 : -120}px`,
                  }}
                >
                  Drop a CSV from any helpdesk
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: pad,
                  right: pad,
                  bottom: tall ? 110 : 80,
                  height: plotH,
                }}
              >
                {DAYS.map((d, i) => (
                  <div
                    key={d}
                    style={{
                      position: "absolute",
                      left: i * slot * 12,
                      width: slot * 12,
                      top: 0,
                      bottom: tall ? -70 : -58,
                      opacity: ramp(t, 10.4 + i * 0.05, 0.3),
                      borderLeft: i ? `1.5px solid ${c.line}` : undefined,
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      fontFamily: sans,
                      fontWeight: 600,
                      fontSize: fz,
                      color: i === WED && peak > 0.2 ? c.text : c.muted,
                    }}
                  >
                    {d}
                  </div>
                ))}
                {FLAT.map(({ n }, i) => {
                  const up = ramp(
                    t,
                    T.sfx.chartDraw + i * 0.014,
                    0.5,
                    0,
                    1,
                    snap,
                  );
                  const isPeak = i === peakI;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: i * slot + slot * 0.14,
                        width: slot * 0.72,
                        height: (n / 92) * plotH * up,
                        borderRadius: 4,
                        background: isPeak && peak > 0 ? "#6ee7b7" : c.green,
                        opacity: isPeak ? 1 : 1 - 0.62 * peak,
                        boxShadow: isPeak
                          ? `0 0 ${50 * peak}px rgba(110,231,183,0.8)`
                          : undefined,
                      }}
                    />
                  );
                })}
                <div
                  style={{
                    position: "absolute",
                    left: (peakI + 0.5) * slot,
                    bottom: (84 / 92) * plotH + 18,
                    translate: "-50% 0px",
                    scale: String(peak),
                    opacity: peak > 0 ? 1 : 0,
                    transformOrigin: "50% 100%",
                    padding: tall ? "16px 26px" : "13px 24px",
                    borderRadius: 16,
                    background: "#fafafa",
                    color: "#0b0c0e",
                    fontWeight: 700,
                    fontSize: tall ? 38 : 32,
                    letterSpacing: "-0.02em",
                    whiteSpace: "nowrap",
                  }}
                >
                  Wed 12:00: 84 tickets
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: chipX,
                  top: chipY - head + 20,
                  translate: "-50% -50%",
                  rotate: `${ramp(t, 9.6, 0.4, -5, 0)}deg`,
                  scale: String(
                    (t > drop ? 1 - 0.06 * ramp(t, drop, 0.12) : 1.06) *
                      (1 - 0.3 * zoneGone),
                  ),
                  opacity: 1 - zoneGone,
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "24px 32px",
                  borderRadius: 20,
                  background: "#1a1d22",
                  border: "1.5px solid rgba(255,255,255,0.18)",
                  boxShadow: "0 30px 60px -10px rgba(0,0,0,.8)",
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 70,
                    borderRadius: 10,
                    background: c.green,
                    display: "grid",
                    placeItems: "end center",
                    paddingBottom: 9,
                    fontFamily: mono,
                    fontWeight: 600,
                    fontSize: 19,
                    color: "#04150e",
                  }}
                >
                  CSV
                </div>
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 32,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    tickets_export.csv
                  </div>
                  <div style={{ fontSize: 23, color: c.muted, marginTop: 2 }}>
                    12 weeks of tickets
                  </div>
                </div>
              </div>
              <Cursor
                t={t}
                show={[9.05, 10.2]}
                clicks={[drop]}
                size={58}
                path={[
                  {
                    at: 9.15,
                    x: W * (tall ? 0.9 : 0.86) + 130,
                    y: H * 1.02 - head + 40,
                  },
                  { at: 9.95, x: W / 2 + 130, y: H / 2 + 60 - head },
                ]}
              />
            </div>
          </Panel>
        </div>
      </Frame>
    </Stage>
  );
};

export const Staffing: React.FC = () => {
  const [s, e] = T.scenes.math;
  const t = useClock(s);
  const tall = useTall();
  const W = tall ? 952 : 1700;
  const land = T.sfx.mathLand;
  const n = Math.min(
    13,
    Math.max(0, Math.floor(ramp(t, 13.95, land - 13.95, 0, 13.01, (x) => x))),
  );
  const hit = ramp(t, land, 0.45, 0, 1, snap);
  const inputs = [
    ["Tickets at 12:00", "84"],
    ["Time per ticket", "6 min"],
    ["Answered in 3 min", "90%"],
    ["Breaks and time away", "15%"],
  ];
  const cols = tall ? [2, 3, 4, 5, 6, 7] : HOURS.map((_, i) => i);
  const move = useMove(t, s, e);
  return (
    <Stage glowY="58%">
      <Frame
        head={
          <Headline
            t={t}
            out={e - 0.2}
            lines={[
              { vo: "5", to: 5 },
              { vo: "5", from: 5 },
            ]}
            size={tall ? 92 : 88}
          />
        }
      >
        <div style={move}>
          <Panel
            title="Staffing"
            meta="Wednesday"
            scale={tall ? 1.2 : 1}
            style={{ width: W, height: tall ? 940 : 640 }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: tall ? "column" : "row",
                padding: tall ? "30px 40px 0" : "38px 56px 0",
                gap: tall ? 20 : 70,
              }}
            >
              <div style={{ flex: 1 }}>
                {inputs.map(([k, v], i) => {
                  const at = 13.12 + i * 0.15;
                  return (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        height: tall ? 82 : 82,
                        borderBottom:
                          i < 3 ? `1.5px solid ${c.line}` : undefined,
                        opacity: ramp(t, at, 0.2),
                        translate: `${ramp(t, at, 0.45, -50, 0)}px 0px`,
                      }}
                    >
                      <span
                        style={{
                          fontSize: tall ? 38 : 34,
                          color: c.muted,
                          fontWeight: 500,
                          letterSpacing: "-0.015em",
                        }}
                      >
                        {k}
                      </span>
                      <span
                        style={{
                          fontSize: tall ? 44 : 40,
                          fontWeight: 600,
                          letterSpacing: "-0.02em",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {v}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  width: tall ? "100%" : 640,
                  height: tall ? 300 : 330,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 34,
                  opacity: ramp(t, 13.5, 0.2),
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: tall ? 310 : 340,
                    lineHeight: 1,
                    letterSpacing: "-0.07em",
                    color: hit > 0 ? c.greenText : c.text,
                    scale: String(1 + 0.14 * (hit > 0 ? 1 - hit : 0)),
                    textShadow: `0 0 ${90 * Math.min(1, hit)}px rgba(16,185,129,0.55)`,
                    fontVariantNumeric: "tabular-nums",
                    minWidth: tall ? 340 : 370,
                    textAlign: "right",
                  }}
                >
                  {n}
                </div>
                <div
                  style={{
                    fontSize: tall ? 48 : 44,
                    fontWeight: 600,
                    lineHeight: 1.1,
                    letterSpacing: "-0.03em",
                    opacity: ramp(t, land, 0.2),
                    translate: `${ramp(t, land, 0.4, -24, 0)}px 0px`,
                  }}
                >
                  agents
                  <br />
                  at noon
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: tall ? 12 : 10,
                padding: tall ? "24px 40px" : "32px 56px",
              }}
            >
              {cols.map((h) => {
                const at = land + 0.12 + Math.abs(h - NOON) * 0.05;
                const main = h === NOON;
                return (
                  <div
                    key={h}
                    style={{
                      flex: 1,
                      height: tall ? 128 : 118,
                      borderRadius: 14,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      background:
                        main && hit > 0 ? "rgba(16,185,129,0.24)" : c.cell,
                      border: `1.5px solid ${main ? `rgba(16,185,129,${hit > 0 ? 0.7 : 0.35})` : c.line}`,
                      boxShadow:
                        main && hit > 0
                          ? `0 0 ${60 * (1 - ramp(t, land, 0.9))}px rgba(16,185,129,.8)`
                          : undefined,
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: tall ? 48 : 42,
                        letterSpacing: "-0.03em",
                        color: main ? "#6ee7b7" : c.text,
                        opacity: ramp(t, main ? land : at, 0.12),
                        translate: `0px ${ramp(t, main ? land : at, 0.35, 18, 0)}px`,
                      }}
                    >
                      {required[WED][h]}
                    </span>
                    <span
                      style={{
                        fontFamily: mono,
                        fontSize: tall ? 24 : 20,
                        color: c.muted,
                      }}
                    >
                      {String(HOURS[h]).padStart(2, "0")}:00
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </Frame>
    </Stage>
  );
};

const SHIFT: Record<Shift, [string, string, string]> = {
  Morning: ["#6ee7b7", "rgba(16,185,129,0.17)", "rgba(16,185,129,0.42)"],
  Mid: ["#7dd3fc", "rgba(14,165,233,0.17)", "rgba(14,165,233,0.42)"],
  Evening: ["#fcd34d", "rgba(245,158,11,0.17)", "rgba(245,158,11,0.42)"],
  Off: ["#71717a", "rgba(255,255,255,0.03)", "rgba(255,255,255,0.09)"],
};

/** Same colour rule as the app: 100% green, 80 to 99% amber, under 80% red. */
const heat = (need: number, have: number) => {
  const p = have / need;
  if (p >= 1) return ["#0c8a5f", "#ecfdf5"];
  if (p >= 0.8) return ["#f5b32b", "#2a1a02"];
  return [c.rose, "#fff"];
};

export const Roster: React.FC = () => {
  const [s, e] = T.scenes.roster;
  const t = useClock(s);
  const tall = useTall();
  const { generateClick: gen, gapShow, fixClicks, covered } = T.sfx;
  const RW = tall ? 952 : 940;
  const CW = tall ? 952 : 724;
  const PH = tall ? 488 : 650;
  const CH = tall ? 452 : 650;
  const sc = tall ? 1.08 : 1;
  const headH = 72 * sc;
  const nameW = tall ? 182 : 168;
  const padX = 20;
  const colW = (RW - padX * 2 - nameW) / 7;
  const dayH = tall ? 44 : 56;
  const rowH = (PH - headH - dayH - 18) / 5;
  const done = fixClicks.filter((x) => t >= x).length;
  const hours = [2, 3, 4, 5, 6, 7, 8, 9];
  const move = useMove(t, s, e);
  const wedX = padX + nameW + colW * 2.62;
  const rowY = (r: number) => headH + dayH + rowH * (r + 0.62);
  const btn = { x: RW - (tall ? 96 : 92), y: headH * 0.62 };
  const gapOn = ramp(t, gapShow, 0.3, 0, 1, snap);
  const pulse =
    t > gapShow && t < fixClicks[0]
      ? 0.5 + 0.5 * Math.cos((t - gapShow) * Math.PI * 4)
      : 0;
  const won = ramp(t, covered, 0.6);
  const gapsLeft = hours.filter(
    (h) => draft[WED][h] + (h <= 9 ? done : 0) < required[WED][h],
  ).length;
  const dayLabelW = tall ? 86 : 74;
  const cellGap = tall ? 7 : 7;
  const hourH = tall ? 42 : 50;
  const cw = (CW - padX * 2 - dayLabelW) / hours.length;
  const ch = (CH - headH - hourH - 16) / 7;
  return (
    <Stage glowY="60%">
      <Frame
        head={
          <Headline
            t={t}
            out={e - 0.2}
            lines={[
              { vo: "6", to: 9 },
              { vo: "6", from: 9 },
            ]}
            size={tall ? 84 : 80}
          />
        }
      >
        <div
          style={{
            ...move,
            display: "flex",
            flexDirection: tall ? "column" : "row",
            gap: tall ? 26 : 36,
          }}
        >
          <div style={{ position: "relative" }}>
            <Panel
              title="Roster"
              meta={tall ? undefined : "Next week"}
              scale={sc}
              style={{ width: RW, height: PH }}
              action={
                <Button
                  t={t}
                  press={gen}
                  label="Generate roster"
                  done="Draft ready"
                  scale={sc}
                />
              }
            >
              <div style={{ padding: `0 ${padX}px` }}>
                <div
                  style={{
                    display: "flex",
                    height: dayH,
                    alignItems: "center",
                    fontWeight: 600,
                    fontSize: tall ? 24 : 22,
                    color: c.muted,
                  }}
                >
                  <div style={{ width: nameW }} />
                  {DAYS.map((d) => (
                    <div key={d} style={{ width: colW, textAlign: "center" }}>
                      {d}
                    </div>
                  ))}
                </div>
                {TEAM.map((a, r) => (
                  <div
                    key={a.name}
                    style={{
                      display: "flex",
                      height: rowH,
                      alignItems: "center",
                      borderTop: `1px solid ${c.line}`,
                    }}
                  >
                    <div style={{ width: nameW }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: tall ? 27 : 25,
                          letterSpacing: "-0.015em",
                        }}
                      >
                        {a.name}
                      </div>
                      <div style={{ fontSize: tall ? 20 : 19, color: c.faint }}>
                        {a.city}
                      </div>
                    </div>
                    {a.shifts.map((sh, d) => {
                      const at = gen + 0.14 + d * 0.085 + r * 0.05;
                      const fixAt =
                        d === WED ? fixClicks[FIX_ROWS.indexOf(r)] : undefined;
                      const flipped = fixAt !== undefined && t >= fixAt;
                      const [fg, bg, br] = SHIFT[flipped ? "Mid" : sh];
                      const k = flipped
                        ? ramp(t, fixAt, 0.35, 0.82, 1, snap)
                        : ramp(t, at, 0.35, 0.5, 1, snap);
                      return (
                        <div key={d} style={{ width: colW, padding: "0 4px" }}>
                          <div
                            style={{
                              height: rowH * 0.62,
                              borderRadius: 11,
                              border: `1.5px dashed rgba(255,255,255,${t < at ? 0.09 : 0})`,
                              position: "relative",
                            }}
                          >
                            <div
                              style={{
                                position: "absolute",
                                inset: -1.5,
                                borderRadius: 11,
                                display: "grid",
                                placeItems: "center",
                                background: bg,
                                border: `1.5px solid ${br}`,
                                color: fg,
                                fontWeight: 600,
                                fontSize: tall ? 22 : 21,
                                letterSpacing: "-0.02em",
                                opacity: ramp(t, at, 0.12),
                                scale: String(k),
                                boxShadow: flipped
                                  ? `0 0 ${36 * (1 - ramp(t, fixAt, 0.8))}px ${fg}`
                                  : undefined,
                              }}
                            >
                              {flipped ? "Mid" : sh}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </Panel>
            <Cursor
              t={t}
              show={[16.6, 20.3]}
              clicks={[gen, ...fixClicks]}
              size={54}
              path={[
                { at: 16.6, x: btn.x - 120, y: btn.y + 220 },
                { at: gen - 0.06, x: btn.x, y: btn.y },
                { at: 18.75, x: btn.x + 6, y: btn.y + 26 },
                { at: fixClicks[0] - 0.05, x: wedX, y: rowY(FIX_ROWS[0]) },
                { at: fixClicks[0] + 0.02, x: wedX, y: rowY(FIX_ROWS[0]) },
                { at: fixClicks[1] - 0.02, x: wedX, y: rowY(FIX_ROWS[1]) },
                { at: fixClicks[1] + 0.02, x: wedX, y: rowY(FIX_ROWS[1]) },
                { at: fixClicks[2] - 0.02, x: wedX, y: rowY(FIX_ROWS[2]) },
              ]}
            />
          </div>
          <Panel
            title="Coverage"
            scale={sc}
            style={{
              width: CW,
              height: CH,
              boxShadow: `0 40px 90px -30px rgba(0,0,0,.9), 0 0 0 ${3 * won * (1 - ramp(t, covered + 0.5, 0.6))}px rgba(52,211,153,.9), 0 0 ${120 * won * (1 - 0.5 * won)}px rgba(16,185,129,.5)`,
            }}
            action={
              <div
                style={{
                  fontFamily: sans,
                  fontWeight: 600,
                  fontSize: 22 * sc,
                  padding: `${7 * sc}px ${16 * sc}px`,
                  borderRadius: 10,
                  opacity: ramp(t, gapShow, 0.15),
                  scale: String(
                    t >= covered ? ramp(t, covered, 0.4, 1.25, 1) : gapOn,
                  ),
                  color: gapsLeft ? "#fff" : "#6ee7b7",
                  background: gapsLeft ? c.rose : "rgba(16,185,129,.16)",
                  boxShadow: gapsLeft
                    ? undefined
                    : "inset 0 0 0 1.5px rgba(16,185,129,.5)",
                  whiteSpace: "nowrap",
                }}
              >
                {gapsLeft ? "Gap on Wednesday" : "No gaps"}
              </div>
            }
          >
            <div style={{ padding: `0 ${padX}px` }}>
              <div
                style={{
                  display: "flex",
                  height: hourH,
                  alignItems: "center",
                  fontFamily: mono,
                  fontSize: tall ? 23 : 20,
                  color: c.muted,
                }}
              >
                <div style={{ width: dayLabelW }} />
                {hours.map((h) => (
                  <div key={h} style={{ width: cw, textAlign: "center" }}>
                    {HOURS[h]}
                  </div>
                ))}
              </div>
              {DAYS.map((d, di) => (
                <div
                  key={d}
                  style={{ display: "flex", height: ch, alignItems: "center" }}
                >
                  <div
                    style={{
                      width: dayLabelW,
                      fontWeight: 600,
                      fontSize: tall ? 24 : 22,
                      color: di === WED && gapOn > 0 ? c.text : c.muted,
                    }}
                  >
                    {d}
                  </div>
                  {hours.map((h, hi) => {
                    const need = required[di][h];
                    const have = draft[di][h] + (di === WED ? done : 0);
                    const at = 17.75 + di * 0.05 + hi * 0.045;
                    const short0 = draft[di][h] < need;
                    const vis = short0
                      ? ramp(t, gapShow - 0.02, 0.1)
                      : ramp(t, at, 0.15);
                    const [bg, fg] = heat(need, have);
                    const dimmed = !short0 ? 1 - 0.55 * gapOn * (1 - won) : 1;
                    return (
                      <div
                        key={h}
                        style={{ width: cw, height: ch, padding: cellGap / 2 }}
                      >
                        <div
                          style={{
                            height: "100%",
                            borderRadius: 8,
                            background: vis > 0 ? bg : c.cell,
                            color: fg,
                            opacity: vis > 0 ? vis * dimmed : 1,
                            display: "grid",
                            placeItems: "center",
                            fontWeight: 700,
                            fontSize: tall ? 25 : 21,
                            letterSpacing: "-0.03em",
                            fontVariantNumeric: "tabular-nums",
                            scale: String(
                              short0
                                ? t >= fixClicks[0]
                                  ? 1
                                  : 1 + 0.1 * pulse
                                : ramp(t, at, 0.3, 0.7, 1, snap),
                            ),
                            boxShadow:
                              short0 && gapsLeft && vis > 0
                                ? `0 0 ${20 + 26 * pulse}px rgba(244,63,94,.6)`
                                : undefined,
                            position: "relative",
                            zIndex: short0 ? 2 : 1,
                          }}
                        >
                          {vis > 0 ? `${have}/${need}` : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </Frame>
    </Stage>
  );
};

const PEOPLE = [
  { name: "Ayu", city: "Jakarta", time: ["14:00", "22:00"] },
  { name: "Riya", city: "Bengaluru", time: ["12:30", "20:30"] },
  { name: "Tunde", city: "Lagos", time: ["08:00", "16:00"] },
];

export const Publish: React.FC = () => {
  const [s, e] = T.scenes.publish;
  const t = useClock(s);
  const tall = useTall();
  const W = tall ? 952 : 1700;
  const press = T.sfx.publishClick;
  const move = useMove(t, s, e);
  const barH = tall ? 130 : 112;
  return (
    <Stage glowY="66%">
      <Frame
        head={
          <Headline
            stack
            t={t}
            out={e - 0.2}
            lines={[
              { vo: "7", to: 2 },
              { vo: "7", from: 2 },
            ]}
            size={tall ? 90 : 84}
          />
        }
      >
        <div style={{ ...move, position: "relative" }}>
          <div
            style={{
              position: "relative",
              width: W,
              height: barH,
              borderRadius: 24,
              border: `1.5px solid ${c.line}`,
              background: c.raised,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 36px",
              boxShadow:
                "0 30px 70px -30px #000, inset 0 1px 0 rgba(255,255,255,.07)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: tall ? "flex-start" : "baseline",
                flexDirection: tall ? "column" : "row",
                gap: tall ? 2 : 22,
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  fontSize: tall ? 38 : 34,
                  letterSpacing: "-0.02em",
                }}
              >
                Wednesday, Morning shift
              </span>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: tall ? 28 : 26,
                  color: c.muted,
                }}
              >
                07:00 to 15:00 UTC
              </span>
            </div>
            <Button
              t={t}
              press={press}
              label="Publish"
              done="Published"
              scale={tall ? 1.55 : 1.45}
            />
            <Cursor
              t={t}
              show={[21.02, 21.95]}
              clicks={[press]}
              size={58}
              path={[
                { at: 21.02, x: W - 330, y: 260 },
                { at: press - 0.05, x: W - 130, y: barH * 0.6 },
              ]}
            />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: tall ? "column" : "row",
              gap: tall ? 26 : 40,
              marginTop: tall ? 34 : 44,
            }}
          >
            {PEOPLE.map((p, i) => {
              const at = T.sfx.phones[i] - 0.05;
              const on = ramp(t, at, 0.12);
              const k = ramp(t, at, 0.5, 0, 1, snap);
              const enter = ramp(t, 21.05 + i * 0.06, 0.45, 0, 1, outExpo);
              return (
                <div
                  key={p.name}
                  style={{
                    flex: 1,
                    height: tall ? 238 : 440,
                    borderRadius: tall ? 30 : 36,
                    background: "linear-gradient(155deg,#1f2329,#121418)",
                    border: `1.5px solid ${on > 0.5 ? "rgba(52,211,153,0.5)" : "rgba(255,255,255,0.13)"}`,
                    boxShadow: `0 0 ${110 * on * (1 - ramp(t, at + 0.1, 0.9))}px rgba(16,185,129,.7), 0 40px 80px -30px #000, inset 0 1px 0 rgba(255,255,255,.1)`,
                    padding: tall ? "30px 36px" : "40px 42px",
                    opacity: enter * (0.55 + 0.45 * on),
                    translate: `0px ${(1 - enter) * 90}px`,
                    scale: String(0.97 + 0.03 * k),
                    display: "flex",
                    flexDirection: tall ? "row" : "column",
                    justifyContent: "space-between",
                    alignItems: tall ? "center" : "flex-start",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: tall ? 46 : 44,
                        letterSpacing: "-0.03em",
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      style={{
                        fontSize: tall ? 32 : 30,
                        color: c.muted,
                        marginTop: 2,
                      }}
                    >
                      {p.city} time
                    </div>
                  </div>
                  {on > 0 ? (
                    <div
                      style={{
                        textAlign: tall ? "right" : "left",
                        opacity: on,
                        translate: `0px ${(1 - k) * 46}px`,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: tall ? 104 : 136,
                          lineHeight: 1,
                          letterSpacing: "-0.06em",
                          color: c.greenText,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {p.time[0]}
                      </div>
                      <div
                        style={{
                          fontWeight: 500,
                          fontSize: tall ? 34 : 38,
                          letterSpacing: "-0.02em",
                          color: c.text,
                          marginTop: tall ? 8 : 14,
                        }}
                      >
                        until {p.time[1]}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        fontWeight: 500,
                        fontSize: tall ? 34 : 38,
                        letterSpacing: "-0.02em",
                        color: c.faint,
                      }}
                    >
                      Not published yet
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Frame>
    </Stage>
  );
};
