import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Demand } from "./scenes/Demand";
import { Queue } from "./scenes/Queue";
import { Roster } from "./scenes/Roster";
import { Calm, Gap } from "./scenes/Thirteen";
import { FontGate } from "./studio/FontGate";
import { c, T } from "./theme";

const s = T.scenes;
/** Five continuous shots. Each one covers two beats of the script. */
const SHOTS: {
  name: string;
  scene: React.FC<{ t: number }>;
  from: number;
  to: number;
}[] = [
  { name: "Queue", scene: Queue, from: s.queue[0], to: s.queue[1] },
  { name: "Gap and logo", scene: Gap, from: s.sheet[0], to: s.reveal[1] },
  {
    name: "Demand and agents",
    scene: Demand,
    from: s.forecast[0],
    to: s.math[1],
  },
  {
    name: "Roster and publish",
    scene: Roster,
    from: s.roster[0],
    to: s.publish[1],
  },
  { name: "Noon and sign-off", scene: Calm, from: s.calm[0], to: s.end[1] },
];

/** Scenes read the master clock, so picture and sound share one timeline. */
const Clock: React.FC<{ scene: React.FC<{ t: number }>; from: number }> = ({
  scene: Scene,
  from,
}) => {
  const { fps } = useVideoConfig();
  return <Scene t={useCurrentFrame() / fps + from} />;
};

export const Ad: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (sec: number) => Math.round(sec * fps);
  return (
    <FontGate>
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
      <Audio src={staticFile("soundtrack.wav")} />
    </FontGate>
  );
};
