import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { T } from "./theme";
import { WhatFilm } from "./what/Film";
import { W } from "./what/pages";

const film = (component: React.FC, t: { fps: number; duration: number }) => ({
  component,
  fps: t.fps,
  durationInFrames: Math.round(t.duration * t.fps),
});
const wide = { width: 1920, height: 1080 };
const tall = { width: 1080, height: 1920 };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Shockd-16x9" {...wide} {...film(Film, T)} />
    <Composition id="Shockd-9x16" {...tall} {...film(Film, T)} />
    <Composition id="What-16x9" {...wide} {...film(WhatFilm, W)} />
    <Composition id="What-9x16" {...tall} {...film(WhatFilm, W)} />
  </>
);
