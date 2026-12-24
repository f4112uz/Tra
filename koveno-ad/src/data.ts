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

/** Seats on the first draft: covered everywhere except Wednesday midday. */
const SPARE = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0];
const SHORT: Record<string, number> = {
  "2-3": 1,
  "2-4": 3,
  "2-5": 3,
  "2-6": 1,
};
export const draft = required.map((day, d) =>
  day.map((n, h) => n - (SHORT[`${d}-${h}`] ?? -SPARE[(h + d * 5) % 12])),
);

export type Shift = "Morning" | "Mid" | "Evening" | "Off";
export const TEAM: { name: string; city: string; shifts: Shift[] }[] = [
  {
    name: "Ayu K.",
    city: "Jakarta",
    shifts: ["Morning", "Morning", "Off", "Morning", "Morning", "Off", "Off"],
  },
  {
    name: "Tunde A.",
    city: "Lagos",
    shifts: ["Morning", "Mid", "Morning", "Mid", "Morning", "Off", "Off"],
  },
  {
    name: "Riya P.",
    city: "Bengaluru",
    shifts: ["Mid", "Mid", "Off", "Off", "Off", "Mid", "Mid"],
  },
  {
    name: "Sofia L.",
    city: "São Paulo",
    shifts: [
      "Off",
      "Off",
      "Evening",
      "Evening",
      "Evening",
      "Evening",
      "Evening",
    ],
  },
  {
    name: "Liam W.",
    city: "Brisbane",
    shifts: ["Morning", "Mid", "Off", "Off", "Mid", "Morning", "Off"],
  },
];

/** Wednesday days off that become Mid shifts (10:00 to 18:00), one per click. */
export const FIX_ROWS = [0, 2, 4];

if (required[WED][NOON] !== 13)
  throw new Error("The ad says 84 tickets need 13 agents");
