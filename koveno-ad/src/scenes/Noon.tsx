import React from "react";
import { AbsoluteFill, random } from "remotion";
import { c, mono, sans, snap, T, useTall } from "../theme";
import { Headline, ramp, Stage, useClock } from "../ui";

const Digit: React.FC<{
  value: string;
  prev: string;
  k: number;
  size: number;
}> = ({ value, prev, k, size }) => (
  <span
    style={{
      display: "inline-block",
      position: "relative",
      width: size * 0.6,
      height: size,
      overflow: "hidden",
    }}
  >
    {value !== prev && k < 1 ? (
      <span
        style={{
          position: "absolute",
          inset: 0,
          translate: `0px ${-size * k}px`,
        }}
      >
        {prev}
      </span>
    ) : null}
    <span
      style={{
        position: "absolute",
        inset: 0,
        translate: `0px ${value === prev ? 0 : size * (1 - k)}px`,
      }}
    >
      {value}
    </span>
  </span>
);

const TIMES = ["11:59", "12:00", "12:01", "12:02", "12:03", "12:04"];

const Clock: React.FC<{
  step: number;
  k: number;
  size: number;
  color: string;
}> = ({ step, k, size, color }) => {
  const now = TIMES[Math.min(step, 5)];
  const prev = TIMES[Math.max(0, Math.min(step, 5) - 1)];
  return (
    <div
      style={{
        display: "flex",
        fontFamily: mono,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1,
        color,
        letterSpacing: 0,
      }}
    >
      {now.split("").map((ch, i) =>
        ch === ":" ? (
          <span
            key={i}
            style={{
              width: size * 0.6,
              margin: `0 ${-size * 0.09}px`,
              textAlign: "center",
              translate: `0px ${-size * 0.05}px`,
            }}
          >
            :
          </span>
        ) : (
          <Digit
            key={i}
            value={ch}
            prev={step === 0 ? ch : prev[i]}
            k={step > 5 ? 1 : k}
            size={size}
          />
        ),
      )}
    </div>
  );
};

const Waiting: React.FC<{ n: number; hot: boolean; scale: number }> = ({
  n,
  hot,
  scale,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14 * scale,
      height: 60 * scale,
      padding: `0 ${24 * scale}px`,
      borderRadius: 14 * scale,
      fontFamily: sans,
      fontWeight: 600,
      fontSize: 30 * scale,
      color: hot ? "#fff" : "#6ee7b7",
      background: hot ? c.rose : "rgba(16,185,129,0.14)",
      boxShadow: hot
        ? "0 0 60px rgba(244,63,94,0.45)"
        : "inset 0 0 0 1.5px rgba(16,185,129,0.45)",
      fontVariantNumeric: "tabular-nums",
    }}
  >
    {n} waiting
  </div>
);

const MESSAGES = [
  "Hi, my order is stuck",
  "I can't log in",
  "Any update on my refund?",
  "Is anyone there?",
  "Payment failed twice",
  "Hello??",
  "It's been 20 minutes",
  "Need this fixed today",
  "The app keeps crashing",
  "Can I talk to a person?",
  "Wrong item delivered",
  "Still waiting...",
];

/** Card centres as fractions of the frame: edges first, then over the middle. */
const WIDE: [number, number][] = [
  [0.13, 0.16],
  [0.87, 0.24],
  [0.12, 0.82],
  [0.86, 0.86],
  [0.16, 0.5],
  [0.89, 0.55],
  [0.36, 0.08],
  [0.66, 0.1],
  [0.38, 0.93],
  [0.63, 0.92],
  [0.1, 0.33],
  [0.9, 0.4],
  [0.11, 0.66],
  [0.88, 0.7],
  [0.24, 0.24],
  [0.77, 0.14],
  [0.26, 0.74],
  [0.75, 0.77],
  [0.5, 0.2],
  [0.5, 0.82],
  [0.31, 0.42],
  [0.7, 0.36],
  [0.36, 0.62],
  [0.62, 0.58],
];
const TALL: [number, number][] = [
  [0.27, 0.07],
  [0.74, 0.12],
  [0.28, 0.93],
  [0.73, 0.88],
  [0.24, 0.17],
  [0.77, 0.21],
  [0.7, 0.04],
  [0.26, 0.83],
  [0.75, 0.79],
  [0.7, 0.96],
  [0.3, 0.24],
  [0.27, 0.75],
  [0.72, 0.28],
  [0.74, 0.71],
  [0.25, 0.3],
  [0.3, 0.68],
  [0.76, 0.34],
  [0.72, 0.64],
  [0.32, 0.37],
  [0.3, 0.6],
  [0.68, 0.42],
  [0.66, 0.56],
  [0.36, 0.45],
  [0.5, 0.5],
];

const Ticket: React.FC<{
  text: string;
  note: string;
  ok?: boolean;
  scale: number;
  width?: number;
}> = ({ text, note, ok, scale, width = 390 }) => (
  <div
    style={{
      width: width * scale,
      padding: `${18 * scale}px ${22 * scale}px`,
      borderRadius: 18 * scale,
      background: "#1f2228",
      border: `1.5px solid ${ok ? "rgba(16,185,129,0.4)" : "rgba(255,255,255,0.22)"}`,
      boxShadow: "0 22px 50px -12px rgba(0,0,0,0.85)",
      fontFamily: sans,
    }}
  >
    <div
      style={{
        fontSize: 26 * scale,
        fontWeight: 600,
        letterSpacing: "-0.015em",
        color: c.text,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
    <div
      style={{
        marginTop: 5 * scale,
        fontSize: 20 * scale,
        fontWeight: 500,
        color: ok ? c.greenText : c.roseText,
      }}
    >
      {note}
    </div>
  </div>
);

export const Queue: React.FC = () => {
  const t = useClock(T.scenes.queue[0]);
  const tall = useTall();
  const spots = tall ? TALL : WIDE;
  const step = Math.min(5, Math.floor(t / 0.5));
  const landed = T.sfx.tickets.filter((x) => x <= t).length;
  const shake = t > 2.4 ? (t - 2.4) * 5 : 0;
  return (
    <Stage
      glow={0.1 + 0.2 * ramp(t, 0.4, 3, 0, 1, (n) => n)}
      glowColor="244,63,94"
      glowY="50%"
    >
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          scale: String(1 + 0.05 * ramp(t, 0, 3.5, 0, 1, (n) => n)),
          translate: `${(random(`x${Math.floor(t * 30)}`) - 0.5) * shake}px ${(random(`y${Math.floor(t * 30)}`) - 0.5) * shake}px`,
        }}
      >
        <Clock
          step={step}
          k={ramp(t, step * 0.5, 0.2)}
          size={tall ? 300 : 290}
          color={c.text}
        />
        <div style={{ marginTop: tall ? 26 : 14 }}>
          <Waiting
            n={6 + Math.round(landed * 1.7)}
            hot
            scale={tall ? 1.25 : 1.1}
          />
        </div>
        <div style={{ marginTop: tall ? 48 : 40, width: tall ? 900 : 1000 }}>
          <Headline
            t={t}
            lines={[
              { vo: "1", to: 2 },
              { vo: "1", from: 2 },
            ]}
            align="center"
            size={tall ? 88 : 80}
          />
        </div>
      </AbsoluteFill>
      {T.sfx.tickets.map((at, i) => {
        if (t < at) return null;
        const k = ramp(t, at, 0.3, 0, 1, snap);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${spots[i][0] * 100}%`,
              top: `${spots[i][1] * 100}%`,
              translate: "-50% -50%",
              scale: String(0.6 + 0.4 * k),
              rotate: `${(random(`r${i}`) - 0.5) * 7}deg`,
              opacity: ramp(t, at, 0.08),
            }}
          >
            <Ticket
              text={MESSAGES[i % 12]}
              note={`Waiting ${4 + ((i * 7) % 17)} min`}
              scale={tall ? 1.12 : 1.05}
            />
          </div>
        );
      })}
    </Stage>
  );
};

/** Same frame as the opening, minus the panic. */
export const Calm: React.FC = () => {
  const t = useClock(T.scenes.calm[0]);
  const tall = useTall();
  const cards = [
    "I can't log in",
    "Any update on my refund?",
    "Payment failed twice",
  ];
  return (
    <Stage glow={0.2} glowY="50%">
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Clock step={6} k={1} size={tall ? 300 : 290} color={c.text} />
        <div style={{ marginTop: tall ? 26 : 14 }}>
          <Waiting n={2} hot={false} scale={tall ? 1.25 : 1.1} />
        </div>
        <div style={{ marginTop: tall ? 48 : 40, width: tall ? 900 : 1200 }}>
          <Headline
            t={t}
            lines={[
              { vo: "8", to: 2 },
              { vo: "8", from: 2 },
            ]}
            align="center"
            size={tall ? 88 : 80}
          />
        </div>
        <div
          style={{
            marginTop: tall ? 70 : 56,
            display: "flex",
            flexDirection: tall ? "column" : "row",
            gap: 26,
          }}
        >
          {cards.map((m, i) => {
            const at = T.sfx.answered[i];
            return (
              <div
                key={m}
                style={{
                  opacity: ramp(t, at, 0.15),
                  translate: `0px ${ramp(t, at, 0.4, 40, 0)}px`,
                }}
              >
                <Ticket
                  ok
                  text={m}
                  note={
                    [
                      "Answered in 1 min",
                      "Answered in 2 min",
                      "Answered in 1 min",
                    ][i]
                  }
                  scale={tall ? 1.2 : 1.05}
                  width={tall ? 560 : 390}
                />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
