import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { c, clamp, inOut, outExpo, sans, snap, T, useTall } from "./theme";

/** Seconds on the ad's master clock, whichever scene is on screen. */
export const useClock = (sceneStart: number) => {
  const { fps } = useVideoConfig();
  return useCurrentFrame() / fps + sceneStart;
};

export const ramp = (
  t: number,
  from: number,
  dur: number,
  a = 0,
  b = 1,
  easing: (n: number) => number = outExpo,
) => interpolate(t, [from, from + dur], [a, b], { ...clamp, easing });

type Line = {
  vo: keyof typeof T.vo;
  from?: number;
  to?: number;
  text?: string;
};

/**
 * Headline that lands word by word with the voice, so the ad still reads with
 * the sound off. Pass `text` when the screen wording differs from the script.
 */
export const Headline: React.FC<{
  t: number;
  lines: Line[];
  size?: number;
  color?: string;
  dim?: string;
  align?: "left" | "center";
  accent?: string[];
  accentColor?: string;
  out?: number;
  /** Keep the given lines on their own rows, even in the tall frame. */
  stack?: boolean;
  style?: React.CSSProperties;
}> = ({
  t,
  lines,
  size,
  color = c.text,
  align,
  accent = [],
  accentColor = c.greenText,
  out,
  stack,
  style,
}) => {
  const tall = useTall();
  const px = size ?? 88;
  // Tall frames let the browser balance the lines so no word is left alone.
  const flow = tall && align !== "center" && !stack;
  const gone = out === undefined ? 0 : ramp(t, out, 0.22, 0, 1, inOut);
  return (
    <div
      style={{
        fontFamily: sans,
        fontWeight: 600,
        fontSize: px,
        lineHeight: 1.06,
        letterSpacing: "-0.038em",
        color,
        textAlign: align ?? "left",
        textWrap: flow ? "balance" : undefined,
        opacity: 1 - gone,
        translate: `0px ${-24 * gone}px`,
        ...style,
      }}
    >
      {lines.map((l, li) => {
        const spoken = T.vo[l.vo].words.slice(l.from ?? 0, l.to) as [
          string,
          number,
        ][];
        const shown = l.text ? l.text.split(" ") : spoken.map((w) => w[0]);
        return (
          <div key={li} style={{ display: flow ? "inline" : "block" }}>
            {shown.map((w, i) => {
              const at = spoken[Math.min(i, spoken.length - 1)][1] - 0.1;
              const k = ramp(t, at, 0.42);
              const hot = accent.includes(w.replace(/[.,]/g, ""));
              const more =
                i < shown.length - 1 || (flow && li < lines.length - 1);
              return (
                <React.Fragment key={i}>
                  <span
                    style={{
                      display: "inline-block",
                      opacity: ramp(t, at, 0.16, 0, 1, (n) => n),
                      translate: `0px ${(1 - k) * px * 0.42}px`,
                      color: hot ? accentColor : undefined,
                    }}
                  >
                    {w}
                  </span>
                  {more ? " " : ""}
                </React.Fragment>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** Near-black stage with the site's faint grid and a single green light. */
export const Stage: React.FC<{
  children?: React.ReactNode;
  glow?: number;
  glowColor?: string;
  glowY?: string;
}> = ({ children, glow = 0.16, glowColor = "16,185,129", glowY = "62%" }) => (
  <AbsoluteFill
    style={{ backgroundColor: c.bg, color: c.text, fontFamily: sans }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)",
        backgroundSize: "72px 72px",
        maskImage:
          "radial-gradient(ellipse at 50% 40%, #000 20%, transparent 78%)",
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 50% at 50% ${glowY}, rgba(${glowColor},${glow}), transparent 70%)`,
      }}
    />
    {children}
  </AbsoluteFill>
);

export const Panel: React.FC<{
  title: string;
  meta?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ title, meta, children, action, scale = 1, style }) => (
  <div
    style={{
      borderRadius: 22 * scale,
      border: `1px solid ${c.line}`,
      background: c.panel,
      boxShadow:
        "0 40px 90px -30px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.07)",
      overflow: "hidden",
      ...style,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 72 * scale,
        padding: `0 ${26 * scale}px`,
        background: c.raised,
        borderBottom: `1px solid ${c.line}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 * scale }}>
        <span
          style={{
            fontSize: 28 * scale,
            fontWeight: 600,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </span>
        {meta ? (
          <span
            style={{ fontFamily: sans, fontSize: 24 * scale, color: c.muted }}
          >
            {meta}
          </span>
        ) : null}
      </div>
      {action}
    </div>
    {children}
  </div>
);

/** The site's light button. `press` is the moment of the click. */
export const Button: React.FC<{
  t: number;
  press: number;
  label: string;
  done?: string;
  scale?: number;
}> = ({ t, press, label, done, scale = 1 }) => {
  const dip =
    ramp(t, press - 0.08, 0.08, 0, 1) - ramp(t, press, 0.28, 0, 1, snap);
  const on = done !== undefined && t > press + 0.12;
  return (
    <div
      style={{
        height: 46 * scale,
        padding: `0 ${20 * scale}px`,
        borderRadius: 11 * scale,
        display: "inline-flex",
        alignItems: "center",
        fontFamily: sans,
        fontWeight: 600,
        fontSize: 20 * scale,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        scale: String(1 - 0.07 * dip),
        color: on ? "#6ee7b7" : "#111214",
        background: on
          ? "rgba(16,185,129,0.14)"
          : "linear-gradient(180deg,#f4f4f5 0%,#dcdce0 100%)",
        boxShadow: on
          ? "inset 0 0 0 1px rgba(16,185,129,0.45)"
          : `0 0 ${22 + 30 * dip}px rgba(255,255,255,${0.2 + 0.25 * dip}), inset 0 1px 0.5px #fff`,
      }}
    >
      {on ? done : label}
    </div>
  );
};

/** Pointer that glides to (x, y) and clicks. Coordinates are in its parent. */
export const Cursor: React.FC<{
  t: number;
  path: { at: number; x: number; y: number }[];
  clicks: number[];
  show: [number, number];
  size?: number;
}> = ({ t, path, clicks, show, size = 46 }) => {
  const at = path.map((p) => p.at);
  const x = interpolate(
    t,
    at,
    path.map((p) => p.x),
    { ...clamp, easing: inOut },
  );
  const y = interpolate(
    t,
    at,
    path.map((p) => p.y),
    { ...clamp, easing: inOut },
  );
  const o = ramp(t, show[0], 0.15) - ramp(t, show[1], 0.2);
  const near = clicks.reduce(
    (m, k) => (Math.abs(t - k) < Math.abs(t - m) ? k : m),
    clicks[0],
  );
  const press = ramp(t, near - 0.08, 0.08) - ramp(t, near, 0.2);
  const ring = ramp(t, near, 0.5);
  return (
    <div
      style={{ position: "absolute", left: x, top: y, opacity: o, zIndex: 50 }}
    >
      <div
        style={{
          position: "absolute",
          left: -60,
          top: -60,
          width: 120,
          height: 120,
          borderRadius: 999,
          border: "3px solid rgba(255,255,255,0.7)",
          opacity: t >= near && ring < 1 ? 1 - ring : 0,
          scale: String(0.2 + 0.8 * ring),
        }}
      />
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{
          scale: String(1 - 0.16 * press),
          transformOrigin: "0 0",
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,.6))",
        }}
      >
        <path
          d="M3 2l7.2 18.6 2.7-7.7 7.7-2.7z"
          fill="#fff"
          stroke="#111"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const Mark: React.FC<{ size: number; draw?: number[] }> = ({
  size,
  draw = [1, 1, 1, 1],
}) => {
  const [box, pillar, up, down] = draw;
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      style={{ scale: String(box), overflow: "visible" }}
    >
      <defs>
        <linearGradient
          id={`b${id}`}
          x1="4"
          y1="2"
          x2="36"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="52%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient
          id={`s${id}`}
          x1="20"
          y1="2"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10.5"
        fill={`url(#b${id})`}
      />
      <rect
        x="2.75"
        y="2.75"
        width="34.5"
        height="34.5"
        rx="9.75"
        stroke={`url(#s${id})`}
        strokeWidth="1.5"
      />
      <rect
        x="10.5"
        y={10.5 + 19 * (1 - pillar)}
        width="4.6"
        height={19 * pillar}
        rx="2.3"
        fill="#fff"
      />
      <path
        d="M18.7 20L27.5 11.8"
        pathLength={1}
        strokeDasharray="1 2"
        strokeDashoffset={1 - up}
        opacity={up > 0 ? 1 : 0}
        stroke="#bbf7d0"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M18.7 20L27.5 28.2"
        pathLength={1}
        strokeDasharray="1 2"
        strokeDashoffset={1 - down}
        opacity={down > 0 ? 1 : 0}
        stroke="#fff"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

/** Safe area: tall video keeps clear of the app buttons and caption area. */
export const Frame: React.FC<{
  head: React.ReactNode;
  children: React.ReactNode;
}> = ({ head, children }) => {
  const tall = useTall();
  return (
    <AbsoluteFill style={{ padding: tall ? "230px 64px 0" : "84px 110px 0" }}>
      <div
        style={{
          height: tall ? 330 : 190,
          display: "flex",
          flexDirection: "column",
          justifyContent: tall ? "flex-end" : "center",
        }}
      >
        {head}
      </div>
      <div
        style={{
          position: "relative",
          marginTop: tall ? 64 : 44,
          height: tall ? 960 : 690,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
