import React from "react";
import { AbsoluteFill } from "remotion";
import { c, display, linear, ramp, sans, serif, T, useTall } from "./theme";

export const useMargin = () =>
  useTall() ? { x: 84, y: 236 } : { x: 124, y: 0 };

/** Every line of a voice-over, with the time each word starts. */
export type Voice = Record<
  string,
  { at: number; end: number; words: (string | number)[][] }
>;
type Part = {
  vo: string;
  from?: number;
  to?: number;
  /** Words per row. */
  rows: number[];
  size?: number;
  gap?: number;
  hot?: boolean;
};

/**
 * Words arrive as they are spoken. HR speaks in serif italic, shockd in the
 * grotesque. When the next phrase starts, the one before it steps back.
 */
export const Caption: React.FC<{
  t: number;
  parts: Part[];
  voice?: Voice;
  size: number;
  out: number;
  top?: number;
  quote?: boolean;
  keep?: boolean;
}> = ({
  t,
  parts,
  voice = T.vo as Voice,
  size,
  out,
  top,
  quote = false,
  keep = false,
}) => {
  const m = useMargin();
  const tall = useTall();
  const words = parts.map((p) => voice[p.vo].words.slice(p.from, p.to));
  const gone = ramp(t, out, 0.3, 0, 1, linear);
  if (gone >= 1 || t < (words[0][0][1] as number) - 0.3) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        justifyContent: tall ? "flex-start" : "center",
        paddingLeft: m.x,
        paddingTop: tall ? (top ?? m.y) : 0,
        paddingBottom: tall ? 0 : (top ?? 0),
        color: c.ink,
        fontFamily: quote ? serif : display,
        fontStyle: quote ? "italic" : "normal",
        fontWeight: quote ? 400 : 640,
        fontSize: size,
        lineHeight: quote ? 1.02 : 1.05,
        letterSpacing: quote ? "-0.025em" : "-0.042em",
        whiteSpace: "nowrap",
        fontVariantLigatures: "none",
        opacity: 1 - gone,
        translate: `0px ${gone * -14}px`,
        filter: gone > 0 ? `blur(${gone * 8}px)` : undefined,
      }}
    >
      {parts.map((p, pi) => {
        if (p.rows.reduce((a, b) => a + b, 0) !== words[pi].length) {
          throw new Error(
            `${p.vo}: ${words[pi].length} words, rows ${p.rows.join("+")}`,
          );
        }
        const later = words[pi + 1]?.[0][1] as number | undefined;
        const dim =
          later === undefined || keep
            ? 0
            : ramp(t, later - 0.1, 0.45, 0, 1, linear);
        const px = p.size ?? size;
        let n = 0;
        return (
          <div
            key={pi}
            style={{
              fontSize: px,
              marginTop: p.gap,
              color: p.hot
                ? c.hot
                : `color-mix(in srgb, ${c.soft} ${dim * 78}%, ${c.ink})`,
            }}
          >
            {p.rows.map((count, ri) => {
              const row = words[pi].slice(n, n + count);
              n += count;
              return (
                <div key={ri}>
                  {row.map(([text, at], i) => {
                    const from = (at as number) - 0.12;
                    const k = ramp(t, from, 0.7);
                    return (
                      <React.Fragment key={i}>
                        <span
                          style={{
                            display: "inline-block",
                            opacity: ramp(t, from, 0.28, 0, 1, linear),
                            translate: `0px ${(1 - k) * px * 0.22}px`,
                            filter:
                              k < 0.985
                                ? `blur(${(1 - k) * px * 0.06}px)`
                                : undefined,
                          }}
                        >
                          {text}
                        </span>
                        {i < row.length - 1 ? " " : ""}
                      </React.Fragment>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Quiet entrance for everything that is not spoken. */
export const arrive = (
  t: number,
  at: number,
  out = 1e9,
): React.CSSProperties => {
  const k = ramp(t, at, 0.8);
  const gone = ramp(t, out, 0.3, 0, 1, linear);
  return {
    fontFamily: sans,
    opacity: ramp(t, at, 0.35, 0, 1, linear) * (1 - gone),
    translate: `0px ${(1 - k) * 22}px`,
    filter: k < 0.98 ? `blur(${(1 - k) * 6}px)` : undefined,
  };
};
