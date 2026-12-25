import { loadFont } from "@remotion/fonts";
import { Easing, interpolate, staticFile, useVideoConfig } from "remotion";
import timeline from "./timeline.json";

export const T = timeline;

/** Shockd's own typefaces: a grotesque for our voice, a serif italic for HR's. */
export const display = "Shockd Display"; // Bricolage Grotesque
export const serif = "Shockd Serif"; // Instrument Serif Italic
export const sans = "Shockd Sans"; // Plus Jakarta Sans

export const fontsReady = Promise.all([
  loadFont({
    family: display,
    url: staticFile("fonts/bricolage-grotesque-latin-opsz-normal.woff2"),
    weight: "200 800",
  }),
  loadFont({
    family: serif,
    url: staticFile("fonts/instrument-serif-latin-400-italic.woff2"),
    weight: "400",
    style: "italic",
  }),
  loadFont({
    family: sans,
    url: staticFile("fonts/plus-jakarta-sans-latin-wght-normal.woff2"),
    weight: "200 800",
  }),
]);

/** Change this line if the address changes. */
export const SITE = "shockd.vercel.app";

/** Alabaster paper, ink, and one vermilion. The navy is the logo's own. */
export const c = {
  ink: "#141413",
  soft: "#8d867a",
  paper: "#f4f2ec",
  surface: "#fffdf8",
  hot: "#e63900",
  night: "#1a212b",
  disc: "#ff5a14",
};

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
/** The signature curve: leaves quickly, arrives slowly. */
export const glide = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.6, 0, 0.16, 1);
/** For paper that unrolls: sets off at full speed, then eases to a stop. */
export const unroll = Easing.bezier(0.25, 0.25, 0.3, 1);
export const linear = (n: number) => n;

export const ramp = (
  t: number,
  from: number,
  dur: number,
  a = 0,
  b = 1,
  easing: (n: number) => number = glide,
) => interpolate(t, [from, from + dur], [a, b], { ...clamp, easing });
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Rises, passes the mark by a hair, settles. For anything with weight. */
export const settle = (t: number, at: number, dur = 0.7) => {
  const u = Math.max(0, (t - at) / dur);
  return u <= 0 ? 0 : 1 - Math.exp(-6.2 * u) * Math.cos(u * 7.2);
};

/** Moves between poses. Each pose holds from its own time until the next move. */
export type Key<P> = { at: number; dur: number; to: P };
export const track = <P extends Record<string, number>>(
  t: number,
  from: P,
  keys: Key<P>[],
  easing = inOut,
): P => {
  const out = { ...from };
  for (const k of keys) {
    const u = ramp(t, k.at, k.dur, 0, 1, easing);
    if (u <= 0) {
      break;
    }
    for (const f in out) {
      out[f] = mix(out[f], k.to[f], u) as P[typeof f];
    }
  }
  return out;
};

/** Everything is laid out for two frames: wide 1920x1080 and tall 1080x1920. */
export const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
