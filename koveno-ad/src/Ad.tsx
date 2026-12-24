import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { End } from "./scenes/End";
import { Forecast } from "./scenes/Forecast";
import { Gap } from "./scenes/Gap";
import { Calm, Queue } from "./scenes/Noon";
import { Publish } from "./scenes/Publish";
import { Roster } from "./scenes/Roster";
import { Staffing } from "./scenes/Staffing";
import { inOut, T, useTall } from "./theme";
import { FontGate } from "./toys/FontGate";
import { ramp } from "./toys/kit";

type Shot = {
  name: string;
  scene: React.FC<{ t: number }>;
  from: number;
  to: number;
  /** Colour-circle entrance: seconds of overlap and where it opens. */
  iris?: { lead: number; wide: [number, number]; tall: [number, number] };
};

const s = T.scenes;
const SHOTS: Shot[] = [
  { name: "Queue", scene: Queue, from: 0, to: s.queue[1] },
  { name: "Gap", scene: Gap, from: s.sheet[0], to: s.reveal[1] },
  {
    name: "Forecast",
    scene: Forecast,
    from: s.forecast[0],
    to: s.forecast[1],
    iris: { lead: 0.26, wide: [50, 70], tall: [50, 62] },
  },
  {
    name: "Staffing",
    scene: Staffing,
    from: s.math[0],
    to: s.math[1],
    iris: { lead: 0.26, wide: [44, 48], tall: [38, 52] },
  },
  {
    name: "Roster",
    scene: Roster,
    from: s.roster[0],
    to: s.roster[1],
    iris: { lead: 0.26, wide: [50, 92], tall: [50, 80] },
  },
  {
    name: "Publish",
    scene: Publish,
    from: s.publish[0],
    to: s.publish[1],
    iris: { lead: 0.26, wide: [36, 60], tall: [40, 60] },
  },
  {
    name: "Calm",
    scene: Calm,
    from: s.calm[0],
    to: s.calm[1],
    iris: { lead: 0.26, wide: [50, 80], tall: [50, 70] },
  },
  {
    name: "End",
    scene: End,
    from: s.end[0],
    to: s.end[1],
    iris: { lead: 0.2, wide: [50, 80], tall: [50, 72] },
  },
];

const Iris: React.FC<{ t: number; shot: Shot; children: React.ReactNode }> = ({
  t,
  shot,
  children,
}) => {
  const tall = useTall();
  if (!shot.iris || t >= shot.from + 0.12) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  const [x, y] = tall ? shot.iris.tall : shot.iris.wide;
  const r = ramp(
    t,
    shot.from - shot.iris.lead,
    shot.iris.lead + 0.1,
    0,
    tall ? 1750 : 1950,
    inOut,
  );
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${x}% ${y}%)` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Ad: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#fff" }}>
      <FontGate>
        {SHOTS.map((shot, i) => {
          const from = Math.round((shot.from - (shot.iris?.lead ?? 0)) * fps);
          // Stay on screen until the next circle has fully opened.
          const to = Math.round(
            (shot.to + (SHOTS[i + 1]?.iris ? 0.12 : 0)) * fps,
          );
          const Scene = shot.scene;
          return (
            <Sequence
              key={shot.name}
              name={shot.name}
              from={from}
              durationInFrames={to - from}
            >
              <Iris t={t} shot={shot}>
                <Scene t={t} />
              </Iris>
            </Sequence>
          );
        })}
      </FontGate>
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
