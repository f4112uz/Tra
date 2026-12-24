/**
 * Sample week for the ad. Agent counts come from the same Erlang C formula the
 * product uses, with the site demo's settings: 6 minute handle time, 90%
 * answered within 3 minutes and a 15% shrinkage buffer.
 */
const AHT = 360;
const SLA = 180;

/** Agents to schedule so that `hit` of tickets are answered in time. */
export const needed = (perHour: number, hit = 0.9) => {
  const a = (perHour * AHT) / 3600;
  for (let n = Math.ceil(a + 1); ; n++) {
    let term = 1;
    let sum = 0;
    for (let k = 0; k < n; k++) {
      sum += term;
      term = (term * a) / (k + 1);
    }
    const wait = term / (term + (1 - a / n) * sum);
    if (wait * Math.exp((-(n - a) * SLA) / AHT) <= 1 - hit + 1e-9)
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
export const required = tickets.map((day) => day.map((n) => needed(n)));

/**
 * Wednesday's roster, top to bottom: who, and when their 8 hours start. All 13
 * are on at noon. The last three to join take the 07:00 shift.
 */
export const SHIFT = 8;
export const ROSTER: { name: string; start: number; fix?: boolean }[] = [
  { name: "Omar", start: 5 },
  { name: "Sofia", start: 5.5 },
  { name: "Liam", start: 6 },
  { name: "Dewi", start: 6 },
  { name: "Kofi", start: 6.5 },
  { name: "Ayu", start: 7, fix: true },
  { name: "Riya", start: 7, fix: true },
  { name: "Tunde", start: 7, fix: true },
  { name: "Mai", start: 8 },
  { name: "Noah", start: 8.5 },
  { name: "Lena", start: 9 },
  { name: "Arjun", start: 10 },
  { name: "Zoe", start: 11 },
];

/** The same Wednesday shift, 07:00 to 15:00 UTC, as three people see it. */
const local = (offset: number) =>
  [7, 15].map((h) => {
    const m = Math.round((h + offset) * 60);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  });
export const LOCAL = [
  { name: "Ayu", city: "Jakarta", hours: local(7) },
  { name: "Riya", city: "Bengaluru", hours: local(5.5) },
  { name: "Tunde", city: "Lagos", hours: local(1) },
];

if (
  tickets[WED][NOON] !== 84 ||
  required[WED][NOON] !== 13 ||
  ROSTER.length !== 13
)
  throw new Error("The ad says 84 tickets need 13 agents");

/** Raising the target from 90% to 98% at noon takes three more agents. */
export const STRICT = needed(tickets[WED][NOON], 0.98);
if (STRICT !== 16) throw new Error("The explainer says a 98% target needs 16");
