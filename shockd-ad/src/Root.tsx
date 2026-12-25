import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { T } from "./theme";

const film = {
  component: Film,
  fps: T.fps,
  durationInFrames: Math.round(T.duration * T.fps),
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Shockd-16x9" width={1920} height={1080} {...film} />
    <Composition id="Shockd-9x16" width={1080} height={1920} {...film} />
  </>
);
