import React from "react";
import { c, display, inOut, linear, pop, T, useTall } from "./theme";
import { ramp } from "./toys/kit";

/**
 * Headline that lands word by word with the voice, so the ad still reads with
 * the sound off. `rows` is how many words go on each line.
 */
export const Headline: React.FC<{
  t: number;
  vo: keyof typeof T.vo;
  from?: number;
  to?: number;
  rows: number[];
  size: number;
  top?: number;
  color?: string;
  /** Different colour for single words, by the word without punctuation. */
  accent?: Record<string, string>;
  out?: number;
  /** Extra kick for single words. */
  big?: string[];
}> = ({
  t,
  vo,
  from = 0,
  to,
  rows,
  size,
  top,
  color = c.ink,
  accent = {},
  out,
  big = [],
}) => {
  const tall = useTall();
  const words = T.vo[vo].words.slice(from, to) as [string, number][];
  const gone = out === undefined ? 0 : ramp(t, out, 0.16, 0, 1, inOut);
  if (gone >= 1 || t < words[0][1] - 0.3) {
    return null;
  }
  const lines = rows.map((n, i) => {
    const start = rows.slice(0, i).reduce((a, b) => a + b, 0);
    return words
      .slice(start, start + n)
      .map((w, j) => ({ word: w[0], at: w[1] - 0.12, i: start + j }));
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: top ?? (tall ? 210 : 62),
        textAlign: "center",
        fontFamily: display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 0.98,
        letterSpacing: "-0.025em",
        color,
        opacity: 1 - gone,
        scale: String(1 - 0.12 * gone),
        whiteSpace: "nowrap",
      }}
    >
      {lines.map((line, li) => (
        <div key={li}>
          {line.map(({ word, at, i }, j) => {
            const bare = word.replace(/[.,]/g, "");
            const k = ramp(t, at, 0.3, 0, 1, pop);
            const kick = big.includes(bare) ? 0.5 : 0;
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    display: "inline-block",
                    opacity: ramp(t, at, 0.07, 0, 1, linear),
                    translate: `0px ${(1 - k) * size * 0.55}px`,
                    rotate: `${(1 - k) * (i % 2 ? 9 : -9)}deg`,
                    scale: String(
                      0.6 + 0.4 * k + kick * (1 - ramp(t, at, 0.35)),
                    ),
                    color: accent[bare],
                  }}
                >
                  {from > 0 && i === 0
                    ? word[0].toUpperCase() + word.slice(1)
                    : word}
                </span>
                {j < line.length - 1 ? " " : ""}
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** On-screen words that are not in the voice-over. */
export const Shout: React.FC<{
  t: number;
  at: number;
  out?: number;
  text: string;
  size: number;
  top: number;
  color?: string;
}> = ({ t, at, out, text, size, top, color = c.white }) => {
  const gone = out === undefined ? 0 : ramp(t, out, 0.12, 0, 1, inOut);
  if (t < at || gone >= 1) {
    return null;
  }
  const k = ramp(t, at, 0.3, 0, 1, pop);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        fontFamily: display,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.94,
        letterSpacing: "-0.03em",
        color,
        whiteSpace: "pre",
        opacity: 1 - gone,
        scale: String((1.28 - 0.28 * k) * (1 - 0.2 * gone)),
      }}
    >
      {text}
    </div>
  );
};
