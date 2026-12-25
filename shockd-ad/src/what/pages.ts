import { c, display, linear, mix, ramp, sans, serif, settle } from "../theme";
import {
  canvas,
  print,
  PRINT_HOT,
  rupiah,
  SCREEN,
  texture,
  type,
  wordmark,
  wrap,
  type G,
} from "../world/print";
import timeline from "./timeline.json";

export const W = timeline;
const Q = timeline.cue;
const said = (k: keyof typeof timeline.vo, i: number) =>
  timeline.vo[k].words[i][1] as number;

/** One page of the calendar, in cm. The cloth strip covers the top. */
export const PAGE = { w: 15, h: 18.6, strip: 1.6 };
const { w, h } = PAGE;
const S = 100;
const X = 1.35;
const QUIET = "#6f695e";

const round = (
  g: G,
  x: number,
  y: number,
  a: number,
  b: number,
  r: number,
  fill: string,
) => {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, a, b, r);
  g.fill();
};

/** An ordinary date, the way a tear-off calendar prints it. */
const date = (n: string, name: string, red = false) =>
  print(w, h, S, (g) => {
    g.textAlign = "center";
    g.fillStyle = red ? c.hot : c.ink;
    type(g, display, 11.6, 700, -0.055);
    g.fillText(n, w / 2 - 0.3, 12.6);
    type(g, display, 1.7, 620, -0.03);
    g.fillText(name, w / 2, 15.6);
  });

const question = () =>
  print(w, h, S, (g) => {
    g.textAlign = "center";
    g.fillStyle = c.ink;
    type(g, display, 13.4, 700, -0.04);
    g.fillText("?", w / 2, 14.4);
  });

/** Pages that never change once printed. */
export const plain = () => ({
  fri: date("12", "Jumat"),
  sat: date("13", "Sabtu"),
  sun: date("14", "Minggu", true),
  ask: question(),
});

/** A page whose ink is still arriving. Redrawn only when something moved. */
export const live = () => {
  const cv = canvas(w * S, h * S);
  return { g: cv.getContext("2d")!, texture: texture(cv), last: "" };
};
type Live = ReturnType<typeof live>;

const draw = (p: Live, key: string, fill: string, paint: (g: G) => void) => {
  if (key === p.last) {
    return;
  }
  p.last = key;
  p.texture.needsUpdate = true;
  p.g.setTransform(S, 0, 0, S, 0, 0);
  p.g.globalAlpha = 1;
  p.g.textAlign = "left";
  p.g.textBaseline = "alphabetic";
  p.g.fillStyle = fill;
  p.g.fillRect(0, 0, w, h);
  paint(p.g);
};

const keyOf = (...n: number[]) => n.map((v) => v.toFixed(3)).join();

/** The cover: the logo on its own night blue. */
export const cover = (p: Live, t: number, at: number) => {
  const disc = settle(t, at + 0.12, 0.55);
  const bolt = ramp(t, at + 0.16, 0.2, 0, 1, linear);
  const open = ramp(t, at + 0.38, 0.75);
  draw(p, keyOf(disc, bolt, open), c.night, (g) => {
    g.translate(w / 2, h / 2 + PAGE.strip / 2);
    wordmark(g, { width: 11.4, disc, bolt, open });
  });
};

/** Day number, the tool it is about, and where we are in the thirty days. */
const day = (g: G, n: number, tool: string, on: number) => {
  g.fillStyle = QUIET;
  type(g, sans, 0.66, 650, -0.01);
  g.fillText("Hari ke-", X, 3.35);
  g.textAlign = "right";
  g.fillText(tool, w - X, 3.35);
  g.textAlign = "left";
  g.fillStyle = c.ink;
  type(g, display, 3.6, 700, -0.05);
  g.fillText(`${n}`, X - 0.14, 6.35);
  const step = (w - 2 * X - 0.36) / 29;
  for (let i = 0; i < 30; i++) {
    const today = i === n - 1;
    g.fillStyle = today ? c.hot : i < n - 1 ? c.ink : "#c3baa8";
    g.beginPath();
    g.arc(
      X + 0.18 + i * step,
      17.35,
      today ? mix(0.085, 0.2, on) : 0.085,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
};

const appear = (
  g: G,
  k: number,
  paint: () => void,
  rise = 0.35,
  alpha = Math.min(1, k * 1.6),
) => {
  if (k <= 0) {
    return;
  }
  g.save();
  g.globalAlpha = alpha;
  g.translate(0, (1 - k) * rise);
  paint();
  g.restore();
};

const QUOTE = [
  ["“Kamu", "resign", "aja,", "ya."],
  ["Biar", "nama", "baikmu"],
  ["tetap", "bersih.”"],
];

/** Day 1: what HR says, what it means, what to answer. */
export const kamus = (p: Live, t: number) => {
  const on = settle(t, Q.tear4 + 0.35, 0.5);
  const words = QUOTE.flat().map((_, i) =>
    ramp(t, said("hr1", i) - 0.1, 0.4, 0, 1, linear),
  );
  const means = ramp(t, Q.means, 0.7);
  const cut = ramp(t, Q.means + 0.15, 0.55, 0, 1, linear);
  const reply = ramp(t, Q.reply, 0.8);
  draw(p, keyOf(on, ...words, means, cut, reply), c.surface, (g) => {
    day(g, 1, "Kamus bahasa HR", on);
    let i = 0;
    QUOTE.forEach((row, r) => {
      let x = X;
      type(g, serif, 1.62, 400, -0.02);
      for (const word of row) {
        g.globalAlpha = words[i] * mix(1, 0.42, means);
        g.fillStyle = c.ink;
        g.fillText(word, x, 8.55 + r * 1.55);
        x += g.measureText(`${word} `).width;
        i++;
      }
      g.globalAlpha = 1;
    });
    appear(g, means, () => {
      g.fillStyle = QUIET;
      type(g, sans, 0.56, 650, -0.01);
      g.fillText("Artinya", X, 13.0);
      g.fillStyle = c.hot;
      type(g, display, 1.12, 680, -0.04);
      g.fillText("Pesangonmu bisa hilang.", X - 0.04, 14.15);
    });
    appear(
      g,
      reply,
      () => {
        round(g, X - 0.1, 14.75, w - 2 * X + 0.2, 1.75, 0.55, c.night);
        g.fillStyle = "#ffffff";
        type(g, sans, 0.62, 600, -0.015);
        g.fillText("Mohon terbitkan surat PHK resmi.", X + 0.55, 15.84);
      },
      0.6,
    );
  });
};

/** Day 2: everything you are owed, added up. The same example as the ad. */
export const hitung = (p: Live, t: number) => {
  const rows = [
    ["Pesangon", 50000000, Q.sum1],
    ["Masa kerja 4 tahun", 20000000, Q.sum2],
    ["Sisa cuti 5 hari", 2380952, Q.sum3],
  ] as const;
  const on = settle(t, Q.tear5 + 0.35, 0.5);
  const k = rows.map(([, , at]) => ramp(t, at, 0.6));
  const line = ramp(t, Q.total - 0.1, 0.5);
  const sum = ramp(t, Q.total, 0.8);
  draw(p, keyOf(on, ...k, line, sum), c.surface, (g) => {
    day(g, 2, "Kalkulator pesangon", on);
    rows.forEach(([label, value], i) =>
      appear(g, k[i], () => {
        const y = 8.5 + i * 1.45;
        g.fillStyle = QUIET;
        type(g, sans, 0.64, 600, -0.015);
        g.fillText(label, X, y);
        g.fillStyle = c.ink;
        type(g, display, 0.94, 620, -0.035);
        g.textAlign = "right";
        g.fillText(rupiah(value), w - X, y);
      }),
    );
    g.fillStyle = c.ink;
    g.fillRect(X, 12.3, (w - 2 * X) * line, 0.05);
    appear(g, sum, () => {
      g.fillStyle = QUIET;
      type(g, sans, 0.62, 650, -0.01);
      g.fillText("Hakmu", X, 13.55);
      g.fillStyle = c.hot;
      type(g, display, 2.01, 700, -0.05);
      g.fillText(rupiah(72380952 * Math.min(1, sum * 1.02)), X - 0.08, 15.4);
      g.fillStyle = "#7d7668";
      type(g, sans, 0.46, 570, -0.012);
      g.fillText(
        "Contoh. Upah Rp10 juta, kantor tutup karena rugi 2 tahun.",
        X,
        16.3,
      );
    });
  });
};

/** Your own signature this time, as a line the pen can follow. */
export const SIGN = { x: X + 0.35, y: 15.1, w: 5.5 };
const STROKE = (() => {
  // Across the line from 0 to 1, height above it in cm.
  const at = [
    [0, 0.05],
    [0.05, 0.75],
    [0.105, 1.12],
    [0.115, 0.55],
    [0.075, -0.2],
    [0.13, 0.12],
    [0.195, 0.44],
    [0.215, 0.08],
    [0.27, 0.05],
    [0.32, 0.36],
    [0.335, 0.04],
    [0.39, 0.27],
    [0.415, 0.03],
    [0.49, 0.2],
    [0.53, 0.04],
    [0.63, 0.13],
    [0.76, 0.14],
    [0.92, 0.42],
    [1, 0.62],
    [0.93, 0.3],
    [0.68, -0.08],
    [0.38, -0.22],
    [0.17, -0.2],
  ].map(([a, b]) => [SIGN.x + a * SIGN.w, SIGN.y - b]);
  const pt = (i: number) => at[Math.max(0, Math.min(at.length - 1, i))];
  const out: { p: [number, number]; d: number }[] = [];
  let d = 0;
  for (let i = 0; i < at.length - 1; i++) {
    for (let k = 0; k < 16; k++) {
      const u = k / 16;
      const at2 = [0, 1].map((n) => {
        const [a, b, e, f] = [pt(i - 1), pt(i), pt(i + 1), pt(i + 2)].map(
          (q) => q[n],
        );
        return (
          0.5 *
          (2 * b +
            (e - a) * u +
            (2 * a - 5 * b + 4 * e - f) * u * u +
            (3 * b - a - 3 * e + f) * u * u * u)
        );
      }) as [number, number];
      const last = out[out.length - 1];
      d += last ? Math.hypot(at2[0] - last.p[0], at2[1] - last.p[1]) : 0;
      out.push({ p: at2, d });
    }
  }
  return out.map((o) => ({ p: o.p, k: o.d / d }));
})();
export const ink = (k: number): [number, number] =>
  (STROKE.find((o) => o.k >= k) ?? STROKE[STROKE.length - 1]).p;

/** Day 5: the letter that asks for a meeting, written for you. */
export const surat = (p: Live, t: number) => {
  const on = settle(t, Q.tear6 + 0.35, 0.5);
  const write = ramp(t, Q.write, Q.sign - Q.write - 0.1, 0, 1, linear);
  const sign = ramp(t, Q.sign, 0.95, 0, 1, linear);
  draw(p, keyOf(on, write, sign), c.surface, (g) => {
    day(g, 5, "Surat bipartit", on);
    g.fillStyle = c.ink;
    type(g, display, 1.16, 660, -0.04);
    g.fillText("Permohonan", X - 0.04, 8.35);
    g.fillText("perundingan bipartit", X - 0.04, 9.6);
    const lines = [11.9, 11.2, 12.1, 7.4, 0, 11.6, 9.3];
    const all = lines.reduce((a, b) => a + b, 0);
    let left = write * all;
    lines.forEach((len, i) => {
      const n = Math.max(0, Math.min(len, left));
      left -= len;
      if (n > 0.05) {
        round(g, X, 10.5 + i * 0.52, n, 0.17, 0.085, "#cfc7b7");
      }
    });
    g.fillStyle = "#a59d8f";
    g.fillRect(X, SIGN.y + 0.35, 6.4, 0.035);
    g.fillStyle = QUIET;
    type(g, sans, 0.5, 600, -0.01);
    g.fillText("Tanda tanganmu", X, SIGN.y + 1.1);
    if (sign > 0) {
      g.strokeStyle = c.ink;
      g.lineWidth = 0.085;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      STROKE.filter((o) => o.k <= sign).forEach((o) => g.lineTo(...o.p));
      g.stroke();
    }
  });
};

/** Day 14: what is left, what a month costs, and what changes in lean mode. */
export const tabungan = (p: Live, t: number) => {
  const on = settle(t, Q.tear7 + 0.35, 0.5);
  const a = ramp(t, Q.tear7 + 0.3, 0.7);
  const lean = ramp(t, Q.lean2 - 0.25, 0.4, 0, 1, linear);
  const cost = mix(9000000, 6000000, ramp(t, Q.lean2 - 0.2, 0.6));
  draw(p, keyOf(on, a, lean, cost), c.surface, (g) => {
    day(g, 14, "Napas tabungan", on);
    const row = (label: string, value: string, y: number, hot: number) => {
      g.fillStyle = QUIET;
      type(g, sans, 0.66, 600, -0.01);
      g.fillText(label, X, y - 1.35);
      g.fillStyle = hot > 0.5 ? c.hot : c.ink;
      type(g, display, 1.7, 680, -0.045);
      g.fillText(value, X - 0.06, y + 0.25);
    };
    appear(g, a, () => {
      row("Uang yang ada (contoh)", "Rp36.000.000", 9.6, 0);
      row("Biaya sebulan", rupiah(Math.round(cost / 1e5) * 1e5), 13, lean);
      g.fillStyle = c.ink;
      type(g, sans, 0.78, 650, -0.015);
      g.fillText("Mode hemat", X, 15.75);
      round(
        g,
        w - X - 2.2,
        14.95,
        2.2,
        1.2,
        0.6,
        lean > 0.5 ? c.hot : "#d5cdbd",
      );
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(w - X - 2.2 + mix(0.6, 1.6, lean), 15.55, 0.46, 0, Math.PI * 2);
      g.fill();
    });
  });
};

/** One month that the money lasts. */
export const CARD = { w: 6.5, h: 7.7 };
export const month = (n: number, hot: boolean) =>
  print(CARD.w, CARD.h, 90, (g) => {
    if (hot) {
      g.fillStyle = PRINT_HOT;
      g.fillRect(0, 0, CARD.w, CARD.h);
    }
    g.fillStyle = hot ? "rgba(255,255,255,0.86)" : QUIET;
    type(g, sans, 0.66, 650, -0.01);
    g.fillText("Bulan ke-", 0.7, 1.4);
    g.fillStyle = hot ? "#ffffff" : c.ink;
    type(g, display, 5.2, 700, -0.05);
    g.fillText(`${n}`, 0.5, 6.7);
  });

type Bar = [x: number, y: number, len: number, rot: number];
const LOOSE: Bar[] = [
  [2.1, 8.3, 7.6, -0.16],
  [6.9, 9.7, 5.2, 0.2],
  [1.7, 11.4, 5.0, 0.1],
  [7.6, 12.4, 5.4, -0.22],
  [2.4, 13.7, 4.4, -0.1],
  [6.6, 14.6, 6.0, 0.13],
  [1.9, 15.9, 6.6, 0.06],
  [8.8, 15.8, 4.2, -0.08],
];
const NEAT: Bar[] = [
  [X, 9.75, 12.2, 0],
  [X, 10.4, 11.3, 0],
  [X, 11.05, 8.2, 0],
  [X, 12.75, 11.8, 0],
  [X, 13.4, 9.4, 0],
  [X, 15.1, 12.0, 0],
  [X, 15.75, 10.4, 0],
  [X, 16.4, 6.1, 0],
];

/** Day 21: loose notes fall into one clean column. */
export const cv = (p: Live, t: number) => {
  const on = settle(t, Q.tear8 + 0.35, 0.5);
  const k = LOOSE.map((_, i) => ramp(t, Q.tidy + i * 0.055, 0.85));
  const heads = [0, 1, 2].map((i) => ramp(t, Q.tidy + 0.45 + i * 0.12, 0.6));
  draw(p, keyOf(on, ...k, ...heads), c.surface, (g) => {
    day(g, 21, "CV ramah ATS", on);
    LOOSE.forEach((a, i) => {
      const [x, y, len, rot] = a.map((v, j) => mix(v, NEAT[i][j], k[i]));
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      const thick = mix(0.34, 0.2, k[i]);
      round(g, 0, -thick / 2, len, thick, thick / 2, "#cfc7b7");
      g.restore();
    });
    ["Pengalaman", "Keahlian", "Pendidikan"].forEach((s, i) =>
      appear(g, heads[i], () => {
        g.fillStyle = c.ink;
        type(g, display, 0.86, 660, -0.03);
        g.fillText(s, X, [9.05, 12.15, 14.5][i]);
      }),
    );
  });
};

/** Day 30: room for your own story. */
export const cerita = (p: Live, t: number) => {
  const on = settle(t, Q.tear9 + 0.35, 0.5);
  const text = "Ceritamu di sini";
  const n = Math.round(ramp(t, said("n10", 2), 0.9, 0, text.length, linear));
  const blink = Math.floor((t - Q.tear9) * 2.2) % 2 === 0 ? 1 : 0;
  draw(p, keyOf(on, n, blink), c.surface, (g) => {
    day(g, 30, "Spill aja!", on);
    g.strokeStyle = "#cfc7b7";
    g.lineWidth = 0.05;
    g.beginPath();
    g.roundRect(X, 7.9, w - 2 * X, 7.9, 0.7);
    g.stroke();
    g.fillStyle = QUIET;
    type(g, sans, 0.62, 650, -0.01);
    g.fillText("Anonim", X + 0.85, 9.35);
    g.fillStyle = c.ink;
    type(g, display, 1.32, 620, -0.04);
    g.fillText(text.slice(0, n), X + 0.8, 11.3);
    if (blink) {
      const at = g.measureText(text.slice(0, n)).width;
      g.fillStyle = c.hot;
      g.fillRect(X + 0.95 + at, 10.25, 0.09, 1.3);
    }
  });
};

/** Somebody else's note. No names and no words: we do not make stories up. */
export const NOTE = { w: 8.6, h: 6 };
export const note = (i: number) =>
  print(NOTE.w, NOTE.h, 90, (g) => {
    g.fillStyle = ["#d8cfbe", "#c8d0d4", "#e6c9b8", "#cfd4c4", "#d8cfbe"][
      i % 5
    ];
    g.beginPath();
    g.arc(1.35, 1.4, 0.55, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.ink;
    type(g, sans, 0.6, 650, -0.01);
    g.fillText("Anonim", 2.25, 1.61);
    [
      [6.9, 6.3, 6.6, 3.4],
      [6.6, 6.9, 4.1],
      [6.2, 6.8, 6.5, 5.0],
      [6.9, 5.4],
      [6.4, 6.8, 2.9],
    ][i % 5].forEach((len, j) =>
      round(g, 0.8, 2.65 + j * 0.68, len, 0.2, 0.1, "#d3cbbb"),
    );
  });

const TOOLS = [
  "Kamus bahasa HR",
  "Kalkulator pesangon",
  "Surat bipartit",
  "Napas tabungan",
  "CV ramah ATS",
  "Checklist 30 hari",
];

/** The site on a phone: every tool in one list. */
export const menu = () => {
  const cv2 = canvas(SCREEN.w, SCREEN.h);
  return { g: cv2.getContext("2d")!, texture: texture(cv2), last: "" };
};
export const drawMenu = (p: Live, t: number) => {
  const k = TOOLS.map((_, i) => ramp(t, said("n11", 0) - 0.15 + i * 0.1, 0.6));
  const free = ramp(t, said("n11", 2) - 0.05, 0.5);
  const key = keyOf(...k, free);
  if (key === p.last) {
    return;
  }
  p.last = key;
  p.texture.needsUpdate = true;
  const { g } = p;
  const sw = SCREEN.w;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.fillStyle = "#0c0c0c";
  g.fillRect(0, 0, sw, SCREEN.h);
  g.save();
  g.beginPath();
  g.roundRect(26, 26, sw - 52, SCREEN.h - 52, 136);
  g.clip();
  g.fillStyle = c.paper;
  g.fillRect(0, 0, sw, SCREEN.h);
  round(g, 84, 180, 350, 112, 28, c.night);
  g.save();
  g.translate(259, 236);
  wordmark(g, { width: 310, disc: 1, bolt: 1, open: 1 });
  g.restore();
  g.fillStyle = c.ink;
  type(g, display, 128, 680, -0.045);
  wrap(g, "Kena layoff? Jangan panik.", 80, 480, 940, 134);
  TOOLS.forEach((name, i) =>
    appear(
      g,
      k[i],
      () => {
        const y = 740 + i * 218;
        round(g, 72, y, sw - 144, 190, 48, "#ffffff");
        g.fillStyle = c.ink;
        type(g, display, 66, 620, -0.035);
        g.fillText(name, 128, y + 118);
        g.globalAlpha = Math.min(1, free * 1.5);
        g.fillStyle = c.hot;
        type(g, sans, 44, 700, -0.01);
        g.textAlign = "right";
        g.fillText("Gratis", sw - 128, y + 111);
        g.textAlign = "left";
      },
      60,
    ),
  );
  g.restore();
};
