import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FontGate } from "../studio/FontGate";
import { c } from "../theme";
import { Script } from "../type";
import { Busy } from "./Busy";
import { W } from "./cues";
import { Many } from "./Many";
import { Open } from "./Open";
import { Where } from "./Where";
import { Who } from "./Who";

const s = W.scenes;
/** The K has three strokes, Koveno answers three questions. */
const SHOTS: {
  name: string;
  scene: React.FC<{ t: number }>;
  from: number;
  to: number;
}[] = [
  { name: "What is Koveno?", scene: Open, from: s.open[0], to: s.open[1] },
  { name: "How busy?", scene: Busy, from: s.busy[0], to: s.busy[1] },
  { name: "How many?", scene: Many, from: s.many[0], to: s.many[1] },
  { name: "Who and when?", scene: Who, from: s.who[0], to: s.who[1] },
  {
    name: "Time zones and sign-off",
    scene: Where,
    from: s.where[0],
    to: s.end[1],
  },
];

const Clock: React.FC<{ scene: React.FC<{ t: number }>; from: number }> = ({
  scene: Scene,
  from,
}) => {
  const { fps } = useVideoConfig();
  return <Scene t={useCurrentFrame() / fps + from} />;
};

export const What: React.FC<{ sound?: boolean }> = ({ sound = true }) => {
  const { fps } = useVideoConfig();
  const f = (sec: number) => Math.round(sec * fps);
  return (
    <FontGate>
      <Script.Provider value={W.vo}>
        <AbsoluteFill style={{ background: c.white }}>
          {SHOTS.map((shot) => (
            <Sequence
              key={shot.name}
              name={shot.name}
              from={f(shot.from)}
              durationInFrames={f(shot.to) - f(shot.from)}
            >
              <Clock scene={shot.scene} from={f(shot.from) / fps} />
            </Sequence>
          ))}
        </AbsoluteFill>
      </Script.Provider>
      {sound ? <Audio src={staticFile("soundtrack-what.wav")} /> : null}
    </FontGate>
  );
};
