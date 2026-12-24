/** One week for the roster scene. Sample data; every shift is 8 hours. */
export const TIMES = { early: "07–15", mid: "11–19", late: "14–22" } as const;
export type Kind = keyof typeof TIMES;

export const TEAM: {
  name: string;
  skills: string;
  week: (Kind | "off" | null)[];
}[] = [
  {
    name: "Ayu",
    skills: "Chat",
    week: ["early", "early", "early", "early", "early", null, null],
  },
  {
    name: "Dewi",
    skills: "Chat, calls",
    week: ["mid", "mid", "off", "mid", "mid", "mid", null],
  },
  {
    name: "Kofi",
    skills: "Calls",
    week: [null, "early", "early", "early", "early", "early", null],
  },
  {
    name: "Omar",
    skills: "Chat",
    week: ["late", "late", "late", null, "late", null, null],
  },
  {
    name: "Riya",
    skills: "Chat, calls",
    week: [null, null, "mid", "mid", "mid", "mid", "mid"],
  },
  {
    name: "Tunde",
    skills: "Calls",
    week: ["late", "late", "late", "off", "off", "late", "late"],
  },
];

/** The manager's final call: Dewi's Thursday goes to Omar. */
export const MOVE = { from: 1, to: 3, day: 3 };
export const hoursOf = (row: number, moved: boolean) =>
  8 *
  (TEAM[row].week.filter((d) => d && d !== "off").length +
    (moved ? (row === MOVE.to ? 1 : row === MOVE.from ? -1 : 0) : 0));

/** One shift, 10:00 to 18:00 UTC, on three clocks. */
export const CITIES = [
  { city: "Jakarta", offset: 7 },
  { city: "Lagos", offset: 1 },
  { city: "São Paulo", offset: -3 },
].map((p) => {
  const [a, b] = [10, 18].map((h) => (h + p.offset + 24) % 24);
  const two = (n: number) => `${String(n).padStart(2, "0")}:00`;
  return { ...p, start: a, hours: `${two(a)} – ${two(b)}` };
});
