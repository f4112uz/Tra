import React, { createContext, useContext } from "react";
import { AbsoluteFill, random } from "remotion";
import { c, linear, sans, T, useTall } from "./theme";
import { ramp } from "./studio/kit";

let grainUrl = "";
/** A whisper of fixed grain, so the soft gradient does not band once compressed. */
const grain = () => {
  if (!grainUrl) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d")!;
    const px = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      px.data[i * 4 + 3] = random(`grain-${i}`) * 5;
    }
    g.putImageData(px, 0, 0);
    grainUrl = `url(${cv.toDataURL()})`;
  }
  return grainUrl;
};

/** White paper with a pool of light, so nothing sits on flat colour. */
export const Paper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <AbsoluteFill
    style={{
      background: `${grain()}, radial-gradient(ellipse 85% 75% at 46% 38%, #ffffff 0%, #f8f9f8 45%, ${c.paper} 100%)`,
      fontFamily: sans,
      color: c.ink,
    }}
  >
    {children}
  </AbsoluteFill>
);

export const useMargin = () =>
  useTall() ? { x: 84, y: 220 } : { x: 128, y: 104 };

type Voice = Record<string, { at: number; words: (string | number)[][] }>;
/** Which film's voice-over the headlines follow. */
export const Script = createContext<Voice>(T.vo);

type Part = {
  vo: string;
  /** Overrides the headline size, for the smaller line under a question. */
  size?: number;
  weight?: number;
  gap?: number;
  from?: number;
  to?: number;
  rows: number[];
  cap?: boolean;
  /** Already on screen in the first frame. */
  early?: boolean;
};

/**
 * Headlines follow the voice word by word. When the next phrase starts, the
 * one before it steps back to grey.
 */
export const Headline: React.FC<{
  t: number;
  parts: Part[];
  size: number;
  out?: number;
  align?: "left" | "center";
  top?: number;
  ink?: string;
}> = ({ t, parts, size, out, align = "left", top, ink = c.ink }) => {
  const m = useMargin();
  const script = useContext(Script);
  const gone = out === undefined ? 0 : ramp(t, out, 0.24, 0, 1, linear);
  if (gone >= 1) {
    return null;
  }
  const starts = parts.map((p) => script[p.vo].words[p.from ?? 0][1] as number);
  return (
    <div
      style={{
        position: "absolute",
        left: align === "left" ? m.x : 0,
        right: align === "left" ? undefined : 0,
        top: top ?? m.y,
        textAlign: align,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.045em",
        whiteSpace: "nowrap",
        opacity: 1 - gone,
        filter: gone > 0 ? `blur(${gone * 10}px)` : undefined,
      }}
    >
      {parts.map((p, pi) => {
        const words = script[p.vo].words.slice(p.from, p.to) as [
          string,
          number,
        ][];
        if (p.rows.reduce((a, b) => a + b, 0) !== words.length) {
          throw new Error(`Line ${p.vo}: the rows do not cover every word`);
        }
        const later = starts[pi + 1];
        const dim =
          later === undefined ? 0 : ramp(t, later - 0.12, 0.4, 0, 1, linear);
        let n = 0;
        return (
          <div
            key={pi}
            style={{
              color: `color-mix(in srgb, ${c.soft} ${dim * 72}%, ${ink})`,
              fontSize: p.size,
              fontWeight: p.weight,
              letterSpacing: p.size ? "-0.035em" : undefined,
              lineHeight: p.size ? 1.12 : undefined,
              marginTop: p.gap,
            }}
          >
            {p.rows.map((count, ri) => {
              const row = words.slice(n, n + count);
              const base = n;
              n += count;
              return (
                <div key={ri}>
                  {row.map(([text, spoken], i) => {
                    const word = text.replace("'", "\u2019");
                    const at = p.early ? -1 : spoken;
                    const k = ramp(t, at - 0.14, 0.62);
                    return (
                      <React.Fragment key={i}>
                        <span
                          style={{
                            display: "inline-block",
                            opacity: ramp(t, at - 0.14, 0.26, 0, 1, linear),
                            translate: `0px ${(1 - k) * (p.size ?? size) * 0.2}px`,
                            filter:
                              k < 0.985
                                ? `blur(${(1 - k) * (p.size ?? size) * 0.07}px)`
                                : undefined,
                          }}
                        >
                          {p.cap && base + i === 0
                            ? word[0].toUpperCase() + word.slice(1)
                            : word}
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
    </div>
  );
};

/** Quiet entrance used by everything that is not a headline. */
export const arrive = (t: number, at: number, by = 28): React.CSSProperties => {
  const k = ramp(t, at, 0.7);
  return {
    opacity: ramp(t, at, 0.3, 0, 1, linear),
    translate: `0px ${(1 - k) * by}px`,
    filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined,
  };
};
