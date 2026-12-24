import React from "react";
import { Composition } from "remotion";
import { Ad } from "./Ad";
import { T } from "./theme";

const shared = {
  component: Ad,
  fps: T.fps,
  durationInFrames: T.duration * T.fps,
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Koveno-16x9" width={1920} height={1080} {...shared} />
    <Composition id="Koveno-9x16" width={1080} height={1920} {...shared} />
  </>
);
