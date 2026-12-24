/**
 * Sample week for the ad. Agent counts come from the same Erlang C formula the
 * product uses, with the site demo's settings: 6 minute handle time, 90%
 * answered within 3 minutes and a 15% shrinkage buffer.
 */
const AHT = 360;
const SLA = 180;

const needed = (perHour: number) => {
  const a = (perHour * AHT) / 3600;
  for (let n = Math.ceil(a + 1); ; n++) {
    let term = 1;
    let sum = 0;
    for (let k = 0; k < n; k++) {
      sum += term;
      term = (term * a) / (k + 1);
    }
    const wait = term / (term + (1 - a / n) * sum);
    if (wait * Math.exp((-(n - a) * SLA) / AHT) <= 0.1)
      return Math.ceil(n / 0.85);
  }
};

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
export const WED = 2;
export const NOON = 4;

const CURVE = [42, 55, 68, 77, 84, 82, 79, 72, 64, 55, 46, 36];
const DAY_LOAD = [0.94, 0.9, 1, 0.88, 0.84, 0.55, 0.48];

export const tickets = DAY_LOAD.map((d) => CURVE.map((v) => Math.round(v * d)));
export const required = tickets.map((day) => day.map(needed));

/**
 * The roster wall: who is on at noon each day, bottom block first. Wednesday is
 * three short until FIXES drop in.
 */
export type Shift = "Morning" | "Mid" | "Evening";
export const WALL: [string, Shift][][] = [
  [
    ["Ayu", "Morning"],
    ["Tunde", "Morning"],
    ["Riya", "Mid"],
    ["Omar", "Mid"],
    ["Sofia", "Evening"],
  ],
  [
    ["Liam", "Morning"],
    ["Ayu", "Morning"],
    ["Dewi", "Mid"],
    ["Riya", "Mid"],
    ["Kofi", "Evening"],
  ],
  [
    ["Dewi", "Mid"],
    ["Sofia", "Evening"],
  ],
  [
    ["Tunde", "Morning"],
    ["Liam", "Morning"],
    ["Omar", "Mid"],
    ["Dewi", "Mid"],
    ["Sofia", "Evening"],
  ],
  [
    ["Ayu", "Morning"],
    ["Kofi", "Morning"],
    ["Riya", "Mid"],
    ["Liam", "Mid"],
    ["Sofia", "Evening"],
  ],
  [
    ["Omar", "Morning"],
    ["Kofi", "Morning"],
    ["Dewi", "Mid"],
    ["Tunde", "Mid"],
    ["Mai", "Evening"],
  ],
  [
    ["Mai", "Morning"],
    ["Omar", "Morning"],
    ["Kofi", "Mid"],
    ["Liam", "Mid"],
    ["Dewi", "Evening"],
  ],
];
export const FIXES = ["Ayu", "Riya", "Tunde"];

/** The same Wednesday shift, 07:00 to 15:00 UTC, on three phones. */
const local = (offset: number) =>
  [7, 15].map((h) => {
    const m = Math.round((h + offset) * 60);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  });
export const PHONES = [
  { name: "Ayu", city: "Jakarta", hours: local(7) },
  { name: "Riya", city: "Bengaluru", hours: local(5.5) },
  { name: "Tunde", city: "Lagos", hours: local(1) },
];

if (required[WED][NOON] !== 13)
  throw new Error("The ad says 84 tickets need 13 agents");
