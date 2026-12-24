import { loadFont } from "@remotion/fonts";
import { Easing, staticFile, useVideoConfig } from "remotion";
import timeline from "./timeline.json";

export const sans = "Koveno Display"; // Inter with its display cut
export const fontsReady = loadFont({
  family: sans,
  url: staticFile("fonts/inter-latin-opsz-normal.woff2"),
  weight: "100 900",
});

/** Change these two lines if the address or the offer changes. */
export const SITE = "koveno.vercel.app";
export const OFFER = "Free for up to 10 agents";

/** White, graphite and one green. Red appears once, for the gap. */
export const c = {
  ink: "#0b0f0d",
  soft: "#8b9490",
  hair: "rgba(11,15,13,0.09)",
  paper: "#eef0ef",
  white: "#ffffff",
  green: "#059669",
  red: "#e5484d",
};

export const T = timeline;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
/** The signature curve: leaves quickly, arrives slowly. */
export const glide = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.7, 0, 0.2, 1);
export const linear = (n: number) => n;

/** Everything is laid out for two frames: wide 1920x1080 and tall 1080x1920. */
export const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
