import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { draft, HOURS, NOON, required, WED } from "../data";
import { c, inOut, outExpo, sans, T, useTall } from "../theme";
import { Headline, Mark, ramp, Stage, useClock } from "../ui";

const INK = "#15201b";
const ROWS: {
  name: string;
  from: number;
  to: number;
  tint: string;
  note?: string;
}[] = [
  { name: "Ayu", from: 0, to: 0, tint: "#cfe8d5", note: "OFF??" },
  { name: "Tunde", from: 0, to: 7, tint: "#cfe8d5" },
  { name: "Riya", from: 2, to: 6, tint: "#fde9b8", note: "swap?" },
  { name: "Sofia", from: 6, to: 12, tint: "#d6e4f7" },
  { name: "Liam", from: 0, to: 4, tint: "#fde9b8", note: "dentist 12pm" },
  { name: "Mei", from: 3, to: 10, tint: "#d6e4f7" },
  { name: "Omar", from: 0, to: 6, tint: "#cfe8d5" },
];

/** The hand-kept roster that got you here. */
export const Sheet: React.FC = () => {
  const t = useClock(T.scenes.sheet[0]);
  const { width, height } = useVideoConfig();
  const tall = useTall();

  // The tall frame shows the middle of the day so cells stay readable.
  const cols = tall ? [2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const nameW = tall ? 210 : 230;
  const colW = tall ? 148 : 146;
  const rowH = tall ? 92 : 66;
  const fs = tall ? 34 : 27;
  const left = tall ? 65 : 115;
  const top = tall ? 610 : 316;
  const barH = tall ? 88 : 70;

  const flash = ramp(t, T.sfx.gapFlash, 0.18);
  const grow = ramp(t, 5.95, 0.42, 0, 1, inOut);
  const cell = {
    x: left + nameW + cols.indexOf(NOON) * colW,
    y: top + barH + rowH * (ROWS.length + 1),
    w: colW,
    h: rowH * 2,
  };
  const mix = (a: number, b: number) => a + (b - a) * grow;
  const line = "1.5px solid #d5dbd6";

  return (
    <AbsoluteFill
      style={{ background: "#e9edea", fontFamily: sans, color: INK }}
    >
      <AbsoluteFill
        style={{ scale: String(1.035 - 0.035 * ramp(t, 3.5, 0.6)) }}
      >
        <div
          style={{
            position: "absolute",
            left,
            right: left,
            top: tall ? 250 : 92,
          }}
        >
          <Headline
            t={t}
            lines={[
              { vo: "2", to: 4 },
              { vo: "2", from: 4 },
            ]}
            align="left"
            color={INK}
            accent={["covered"]}
            accentColor="#0a7a4d"
            size={tall ? 104 : 88}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left,
            top,
            width: nameW + colW * cols.length,
            background: "#fff",
            borderRadius: 14,
            overflow: "hidden",
            boxShadow:
              "0 40px 80px -40px rgba(20,40,30,0.45), 0 0 0 1.5px #cfd6d1",
            rotate: "0deg",
          }}
        >
          <div
            style={{
              height: barH,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              background: "#f5f7f5",
              borderBottom: line,
              fontWeight: 600,
              fontSize: fs,
              gap: 18,
            }}
          >
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: 5,
                background: "#2f9e5b",
              }}
            />
            roster_FINAL_v7 (2).xlsx
          </div>
          <div
            style={{
              display: "flex",
              height: rowH,
              background: "#f5f7f5",
              borderBottom: line,
              fontSize: fs * 0.86,
              fontWeight: 600,
              color: "#5c6b63",
            }}
          >
            <div
              style={{ width: nameW, padding: "0 24px", alignSelf: "center" }}
            >
              Wednesday
            </div>
            {cols.map((h) => (
              <div
                key={h}
                style={{
                  width: colW,
                  borderLeft: line,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {HOURS[h]}:00
              </div>
            ))}
          </div>
          {ROWS.map((r) => (
            <div
              key={r.name}
              style={{
                display: "flex",
                height: rowH,
                borderBottom: line,
                position: "relative",
                fontSize: fs,
                fontWeight: 500,
              }}
            >
              <div
                style={{ width: nameW, padding: "0 24px", alignSelf: "center" }}
              >
                {r.name}
              </div>
              {cols.map((h) => {
                const on = h >= r.from && h < r.to;
                return (
                  <div
                    key={h}
                    style={{
                      width: colW,
                      borderLeft: line,
                      display: "grid",
                      placeItems: "center",
                      background: on ? r.tint : undefined,
                      color: "#4b5a52",
                    }}
                  >
                    {on ? "x" : ""}
                  </div>
                );
              })}
              {r.note ? (
                <div
                  style={{
                    position: "absolute",
                    left:
                      nameW +
                      colW * (cols.indexOf(Math.max(r.to, cols[0])) + 0.12),
                    alignSelf: "center",
                    height: rowH,
                    display: "flex",
                    alignItems: "center",
                    color: "#b4470f",
                    fontWeight: 600,
                    fontSize: fs * 0.9,
                    whiteSpace: "nowrap",
                  }}
                >
                  {r.note}
                </div>
              ) : null}
            </div>
          ))}
          {[
            { label: "On shift", vals: draft[WED] },
            { label: "Needed", vals: required[WED] },
          ].map((r, ri) => (
            <div
              key={r.label}
              style={{
                display: "flex",
                height: rowH,
                borderBottom: line,
                background: "#f5f7f5",
                fontSize: fs,
                fontWeight: 700,
              }}
            >
              <div
                style={{ width: nameW, padding: "0 24px", alignSelf: "center" }}
              >
                {r.label}
              </div>
              {cols.map((h) => (
                <div
                  key={h}
                  style={{
                    width: colW,
                    borderLeft: line,
                    display: "grid",
                    placeItems: "center",
                    color: ri && !flash ? "#9aa69f" : INK,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {ri && flash < 0.5 ? "?" : r.vals[h]}
                </div>
              ))}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      {flash > 0 ? (
        <div
          style={{
            position: "absolute",
            left: mix(cell.x, 0),
            top: mix(cell.y, 0),
            width: mix(cell.w, width),
            height: mix(cell.h, height),
            background: c.rose,
            opacity: flash,
            scale: String(
              grow > 0 ? 1 : 1 + 0.12 * (1 - ramp(t, T.sfx.gapFlash, 0.3)),
            ),
            color: "#fff",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          {grow < 0.35 ? (
            <div
              style={{
                display: "grid",
                gridTemplateRows: `${rowH}px ${rowH}px`,
                placeItems: "center",
                fontWeight: 700,
                fontSize: fs * 1.12,
                opacity: 1 - grow * 3,
              }}
            >
              <span>{draft[WED][NOON]}</span>
              <span>{required[WED][NOON]}</span>
            </div>
          ) : (
            <div
              style={{
                fontWeight: 700,
                letterSpacing: "-0.045em",
                lineHeight: 0.98,
                fontSize: tall ? 210 : 230,
                textAlign: "center",
                opacity: ramp(t, 6.15, 0.12),
                scale: String(ramp(t, 6.15, 0.5, 0.86, 1)),
              }}
            >
              3 agents
              <br />
              short.
            </div>
          )}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** On the drop, the red gap collapses into the Koveno mark. */
export const Reveal: React.FC = () => {
  const t = useClock(T.scenes.reveal[0]);
  const { width, height } = useVideoConfig();
  const tall = useTall();
  const S = tall ? 250 : 230;
  const k = ramp(t, 7, 0.38, 0, 1, outExpo);
  const word = ramp(t, 7.42, 0.5);
  const wordW = tall ? 0 : 640;
  const cx = width / 2 - (wordW / 2) * ramp(t, 7.38, 0.5);
  const cy = tall ? height / 2 - 130 : height / 2 - 20;
  const box = S * 0.9;
  const w = width + (box - width) * k;
  const h = height + (box - height) * k;
  const out = ramp(t, 8.78, 0.22, 0, 1, inOut);
  return (
    <Stage glow={0.3 * k} glowY="48%">
      <AbsoluteFill style={{ opacity: 1 - out, scale: String(1 + 0.08 * out) }}>
        {k < 1 ? (
          <div
            style={{
              position: "absolute",
              left: width / 2 + (cx - width / 2) * k - w / 2,
              top: height / 2 + (cy - height / 2) * k - h / 2,
              width: w,
              height: h,
              borderRadius: 60 * k,
              background: c.rose,
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            left: cx - S / 2,
            top: cy - S / 2,
            opacity: ramp(t, 7.12, 0.07),
          }}
        >
          <Mark
            size={S}
            draw={[
              ramp(t, 7.12, 0.4, 1.3, 1),
              ramp(t, 7.28, 0.32),
              ramp(t, 7.4, 0.32),
              ramp(t, 7.48, 0.32),
            ]}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: tall ? 0 : cx + S / 2 + 44,
            width: tall ? width : undefined,
            textAlign: tall ? "center" : "left",
            top: tall ? cy + S / 2 + 40 : cy - 112,
            opacity: word,
            translate: tall
              ? `0px ${(1 - word) * 50}px`
              : `${(1 - word) * -70}px 0px`,
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              fontFamily: sans,
              fontWeight: 700,
              fontSize: tall ? 180 : 168,
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            Koveno
          </div>
          <div
            style={{
              marginTop: tall ? 26 : 16,
              fontWeight: 500,
              fontSize: tall ? 46 : 38,
              letterSpacing: "-0.015em",
              color: c.muted,
            }}
          >
            Shift planning for support teams
          </div>
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
