import React from "react";
import { inOut, linear, useTall } from "../theme";
import { mix, ramp, type Shot, Studio } from "../studio/kit";
import { type Line, markLines, mixLine, Stroke, Tile } from "../studio/relief";
import { Headline, Paper } from "../type";
import { W } from "./cues";

const { pull: PULL, split: SPLIT, line: LINE } = W.sfx;
const TILE = 4.2;
const TINT = ["#ffffff", "#c6f3dc", "#ffffff"];

/** Starts inside the logo, pulls out, then the K comes apart into three answers. */
export const Open: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const mark = tall ? { x: 0, y: -1.7 } : { x: 4.35, y: 0 };
  const k = ramp(t, PULL, 1.35, 0, 1, inOut);
  const creep = ramp(t, 0, PULL + 0.4, 0, 1, linear);
  const near = tall ? 14.4 - creep : 8.1 - creep * 0.5;
  const far = tall ? 105 : 78;
  const dist = near * (far / near) ** k;
  // Slide sideways only as fast as the frame opens up, so the pull feels straight.
  const side = (dist - near) / (far - near);
  const start = tall
    ? { x: mark.x - 1.32, y: mark.y }
    : { x: mark.x - 1.03, y: mark.y };
  const x = mix(start.x, 0, side);
  const y = mix(start.y, 0, side);
  const sway = mix(-0.5, 0, ramp(t, 0, PULL + 1.3, 0, 1, inOut));
  const shot: Shot = {
    eye: [x + sway * dist * 0.14, y, dist],
    look: [x, y, 0],
    fov: 8,
  };

  const lines = markLines(TILE, mark.x, mark.y, 0.42);
  const lock = 1 - ramp(t, SPLIT - 0.12, 0.42, 0, 1, inOut);
  const level = tall ? -1.919 : -2.285;
  const away = ramp(t, LINE - 0.1, 0.24, 0, 1, (n) => n * n);
  return (
    <Paper>
      <Studio
        {...shot}
        wall
        reach={11}
        aim={[mark.x * 0.7 * lock, mark.y, 0]}
        shadow={0.22 * (1 - ramp(t, LINE + 0.05, 0.32, 0, 1, linear))}
      >
        <Tile size={TILE} x={mark.x} y={mark.y} on={lock} />
        {lines.map((from, i) => {
          const post: Line = {
            x: mark.x + (i - 1) * (tall ? 1.7 : 1.45),
            y: mark.y,
            rot: 0,
            len: tall ? 3.1 : 2.9,
            r: 0.3,
          };
          let line = mixLine(
            from,
            post,
            ramp(t, SPLIT - 0.06 + i * 0.07, 0.62, 0, 1, inOut),
          );
          if (i === 0) {
            const flat: Line = {
              x: 0,
              y: level,
              rot: Math.PI / 2,
              len: 1.6,
              r: tall ? 0.049 : 0.063,
            };
            line = mixLine(line, flat, ramp(t, LINE - 0.14, 0.34, 0, 1, inOut));
            line.len = mix(
              line.len,
              24,
              ramp(t, LINE + 0.02, 0.36, 0, 1, inOut),
            );
          } else {
            line.len *= 1 - away;
          }
          return (
            <Stroke
              key={i}
              line={line}
              tint={TINT[i]}
              tinted={lock}
              flat={mix(1, 0.62, lock)}
            />
          );
        })}
      </Studio>
      <Headline
        t={t}
        ink="#ffffff"
        parts={[{ vo: "1", rows: [2, 1], early: true }]}
        size={tall ? 164 : 166}
        top={tall ? 300 : 350}
        out={PULL + 0.12}
      />
      <Headline
        t={t}
        parts={[{ vo: "2", rows: [3, 2, 2] }]}
        size={tall ? 124 : 116}
        top={tall ? undefined : 352}
        out={4.86}
      />
      <Headline
        t={t}
        parts={[{ vo: "3", rows: [3, 2] }]}
        size={tall ? 124 : 116}
        top={tall ? undefined : 412}
        out={LINE - 0.1}
      />
    </Paper>
  );
};
