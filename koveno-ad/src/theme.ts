import { loadFont } from "@remotion/fonts";
import { Easing, staticFile, useVideoConfig } from "remotion";
import timeline from "./timeline.json";

/** Bundled fonts, so renders never depend on the network. */
export const sans = "Koveno Sans"; // Inter: the wordmark and small print
export const display = "Koveno Display"; // Gabarito: headlines and toy labels
export const fontsReady = Promise.all([
  loadFont({
    family: sans,
    url: staticFile("fonts/inter-latin-wght-normal.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: display,
    url: staticFile("fonts/gabarito-latin-wght-normal.woff2"),
    weight: "400 900",
  }),
]);

/** Change these two lines if the address or the offer changes. */
export const SITE = "koveno.vercel.app";
export const OFFER = "Free for up to 10 agents";

export const c = {
  ink: "#12291d",
  white: "#ffffff",
  green: "#16a34a",
  greenDeep: "#0b7a3b",
  mint: "#bbf7d0",
  coral: "#ff5647",
  yellow: "#ffcf33",
  sky: "#4aa8ff",
  grape: "#8b7bff",
};

/** One bold floor colour per scene. */
export const set = {
  queue: "#ffcf33",
  sheet: "#ffd3c9",
  gap: "#ff4a3d",
  reveal: "#d3f6df",
  forecast: "#bfe4ff",
  math: "#ffdfbf",
  roster: "#dcd5ff",
  publish: "#c9f5da",
  calm: "#ffcf33",
  end: "#16a34a",
};

/** Floor colour with a soft pool of light in the middle. */
export const lit = (color: string, k = 0.3) =>
  `radial-gradient(ellipse 75% 62% at 50% 50%, rgba(255,255,255,${k}), rgba(255,255,255,0) 100%), ${color}`;

export const T = timeline;
export type SceneName = keyof typeof timeline.scenes;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const pop = Easing.bezier(0.175, 0.885, 0.32, 1.45);
export const linear = (n: number) => n;

/** Everything is laid out for two frames: wide 1920x1080 and tall 1080x1920. */
export const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
