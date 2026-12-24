import { loadFont } from "@remotion/fonts";
import { Easing, staticFile, useVideoConfig } from "remotion";
import timeline from "./timeline.json";

/** Koveno's own typefaces, bundled so renders never depend on the network. */
export const sans = "Koveno Sans";
export const mono = "Koveno Mono";
loadFont({
  family: sans,
  url: staticFile("fonts/inter-latin-wght-normal.woff2"),
  weight: "100 900",
});
loadFont({
  family: mono,
  url: staticFile("fonts/jetbrains-mono-latin-wght-normal.woff2"),
  weight: "100 800",
});

/** Change these two lines if the address or the offer changes. */
export const SITE = "koveno.vercel.app";
export const OFFER = "Free for up to 10 agents";

/** Colours come from the Koveno site (dark theme). */
export const c = {
  bg: "#07080a",
  panel: "#111317",
  raised: "#191c21",
  cell: "#1b1e24",
  line: "rgba(255,255,255,0.13)",
  text: "#fafafa",
  muted: "#b4b4bd",
  faint: "#8b8b95",
  green: "#10b981",
  greenText: "#34d399",
  rose: "#f43f5e",
  roseText: "#fb7185",
  amber: "#f59e0b",
};

export const T = timeline;
export type SceneName = keyof typeof timeline.scenes;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.22, 1.2, 0.36, 1);

/** Everything is laid out for two frames: wide 1920x1080 and tall 1080x1920. */
export const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
