import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { End } from "./scenes/End";
import { Calm, Queue } from "./scenes/Noon";
import { Forecast, Publish, Roster, Staffing } from "./scenes/Product";
import { Reveal, Sheet } from "./scenes/Sheet";
import { c, type SceneName, T } from "./theme";

const SCENES: [SceneName, React.FC][] = [
  ["queue", Queue],
  ["sheet", Sheet],
  ["reveal", Reveal],
  ["forecast", Forecast],
  ["math", Staffing],
  ["roster", Roster],
  ["publish", Publish],
  ["calm", Calm],
  ["end", End],
];

export const Ad: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: c.bg }}>
      {SCENES.map(([name, Scene]) => {
        const [from, to] = T.scenes[name];
        return (
          <Sequence
            key={name}
            name={name}
            from={Math.round(from * fps)}
            durationInFrames={Math.round(to * fps) - Math.round(from * fps)}
          >
            <Scene />
          </Sequence>
        );
      })}
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
