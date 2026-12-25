import * as THREE from "three";
import { LOGO } from "../logo";
import { c, display, sans, serif } from "../theme";

export type G = CanvasRenderingContext2D;

export const canvas = (w: number, h: number) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return cv;
};

export const texture = (cv: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

/** Prints once on paper. `s` is pixels per centimetre. */
export const print = (w: number, h: number, s: number, draw: (g: G) => void) => {
  const cv = canvas(Math.round(w * s), Math.round(h * s));
  const g = cv.getContext("2d")!;
  g.fillStyle = c.surface;
  g.fillRect(0, 0, cv.width, cv.height);
  g.scale(s, s);
  g.textBaseline = "alphabetic";
  draw(g);
  return texture(cv);
};

export const type = (g: G, font: string, size: number, weight = 400, track = 0) => {
  g.font = `${font === serif ? "italic " : ""}${weight} ${size}px "${font}"`;
  g.letterSpacing = `${track * size}px`;
};

export const wrap = (
  g: G,
  text: string,
  x: number,
  y: number,
  w: number,
  lh: number,
) => {
  let line = "";
  for (const word of text.split(" ")) {
    if (line && g.measureText(`${line} ${word}`).width > w) {
      g.fillText(line, x, y);
      y += lh;
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  g.fillText(line, x, y);
  return y + lh;
};

export const LETTER = {
  w: 21,
  h: 26,
  /** Middle of the line you sign on, from the centre of the sheet. */
  sign: { x: 2.9, z: 7.1, len: 9.4 },
};

/** The letter that gets pushed across the table. */
export const letter = () =>
  print(LETTER.w, LETTER.h, 100, (g) => {
    const x = 2.5;
    g.fillStyle = c.ink;
    type(g, serif, 1.98, 400, -0.02);
    g.fillText("Surat Pengunduran Diri", x, 4.3);
    g.fillStyle = "#4b4842";
    type(g, sans, 0.55, 400);
    let y = 6.6;
    y = wrap(g, "Dengan hormat,", x, y, 16, 0.98) + 0.3;
    y =
      wrap(
        g,
        "Melalui surat ini, saya menyatakan mengundurkan diri atas kemauan sendiri dari perusahaan.",
        x,
        y,
        16.4,
        0.98,
      ) + 0.3;
    y =
      wrap(
        g,
        "Saya tidak akan mengajukan tuntutan apa pun di kemudian hari.",
        x,
        y,
        16.4,
        0.98,
      ) + 0.3;
    wrap(
      g,
      "Demikian surat ini saya buat dengan sadar dan tanpa paksaan.",
      x,
      y,
      16.4,
      0.98,
    );
    const sx = LETTER.w / 2 + LETTER.sign.x - LETTER.sign.len / 2;
    const sy = LETTER.h / 2 + LETTER.sign.z;
    g.fillStyle = "#8b867b";
    type(g, sans, 0.5, 500);
    g.fillText("Tanda tangan", sx, sy + 1.05);
    g.fillText("Tanggal", x, sy + 1.05);
    g.fillRect(x, sy - 0.02, 3.8, 0.035);
  });

/** Vermilion ink on paper: a touch deeper, because the sun lifts it. */
export const PRINT_HOT = "#dc3400";

/** One month of wages is `month` cm of paper, in both rolls. */
export const roll = (
  kind: "offer" | "right",
  width: number,
  month: number,
  up: boolean,
) => {
  const months = kind === "offer" ? 1.5 : 7;
  const len = months * month;
  const hot = kind === "right";
  const w = up ? width : len;
  const h = up ? len : width;
  return print(w, h, up ? 90 : 80, (g) => {
    if (hot) {
      g.fillStyle = PRINT_HOT;
      g.fillRect(0, 0, w, h);
    }
    const paper = hot ? "#ffffff" : c.ink;
    const quiet = hot ? "rgba(255,255,255,0.82)" : "#6f695e";
    // A fold for every month of wages.
    g.strokeStyle = hot ? "rgba(255,255,255,0.42)" : "rgba(20,20,19,0.2)";
    g.lineWidth = 0.035;
    g.setLineDash([0.16, 0.16]);
    for (let m = 1; m < months; m++) {
      const at = m * month;
      g.beginPath();
      if (up) {
        g.moveTo(0, h - at);
        g.lineTo(w, h - at);
      } else {
        g.moveTo(at, 0);
        g.lineTo(at, h);
      }
      g.stroke();
    }
    g.setLineDash([]);
    const pad = 0.75;
    if (up) {
      // The words sit at the near end, so they are readable as soon as it opens.
      g.fillStyle = paper;
      type(g, display, 1.66, 700, -0.045);
      g.fillText(hot ? "Rp70 juta" : "Rp15 juta", pad, h - 1.05);
      g.fillStyle = quiet;
      type(g, sans, 0.66, 600, -0.01);
      g.fillText(hot ? "Yang jadi hakmu" : "Yang ditawarkan", pad, h - 3.05);
      if (hot) {
        type(g, sans, 0.62, 600, -0.01);
        g.fillText("5 bulan upah", pad, h - 3.45 * month);
        g.fillText("pesangon", pad, h - 3.45 * month + 0.86);
        g.fillText("2 bulan upah", pad, h - 6.45 * month);
        g.fillText("penghargaan masa kerja", pad, h - 6.45 * month + 0.86);
        g.fillRect(0, h - 5 * month - 0.045, w, 0.09);
      }
    } else {
      g.fillStyle = quiet;
      type(g, sans, 0.78, 600, -0.01);
      g.fillText(hot ? "Yang jadi hakmu" : "Yang ditawarkan", pad, 1.75);
      g.fillStyle = paper;
      type(g, display, hot ? 3.7 : 1.86, 700, -0.05);
      g.fillText(hot ? "Rp70 juta" : "Rp15 juta", pad - 0.08, h - 1.15);
      if (hot) {
        g.fillStyle = quiet;
        type(g, sans, 0.78, 600, -0.01);
        g.fillText("5 bulan upah", 3.18 * month, h - 2.15);
        g.fillText("pesangon", 3.18 * month, h - 1.15);
        g.fillText("2 bulan upah", 5 * month + pad, h - 3.15);
        g.fillText("penghargaan", 5 * month + pad, h - 2.15);
        g.fillText("masa kerja", 5 * month + pad, h - 1.15);
        g.fillRect(5 * month - 0.045, 0, 0.09, h);
      }
    }
  });
};

export const DOC = { w: 13, h: 18.4 };

const bars = (g: G, x: number, y: number, widths: number[], lh = 0.62) => {
  g.fillStyle = "#ddd6c8";
  widths.forEach((w, i) => {
    g.beginPath();
    g.roundRect(x, y + i * lh, w, 0.2, 0.1);
    g.fill();
  });
  return y + widths.length * lh;
};

/** The other three things on the site, as real sheets of paper. */
export const doc = (kind: "surat" | "cv" | "tabungan") =>
  print(DOC.w, DOC.h, 90, (g) => {
    const x = 1.2;
    const title = {
      surat: ["Surat", "bipartit"],
      cv: ["CV", "ramah ATS"],
      tabungan: ["Napas", "tabungan"],
    }[kind];
    g.fillStyle = c.ink;
    type(g, display, 1.62, 650, -0.045);
    g.fillText(title[0], x, 2.35);
    g.fillText(title[1], x, 4.0);
    g.fillStyle = c.hot;
    g.fillRect(x, 5.0, 1.1, 0.09);
    const head = (s: string, y: number) => {
      g.fillStyle = "#6f695e";
      type(g, sans, 0.5, 700);
      g.fillText(s, x, y);
    };
    if (kind === "surat") {
      head("Kronologi", 6.5);
      bars(g, x, 7.0, [10.2, 9.6, 7.1]);
      head("Dasar hukum", 9.9);
      bars(g, x, 10.4, [9.8, 10.4, 5.2]);
      head("Permintaan", 13.3);
      bars(g, x, 13.8, [10.1, 8.2, 9.3]);
    } else if (kind === "cv") {
      head("Pengalaman", 6.5);
      bars(g, x, 7.0, [10.4, 9.2, 9.9, 6.4]);
      head("Keahlian", 10.5);
      bars(g, x, 11.0, [9.4, 6.9]);
      head("Pendidikan", 13.3);
      bars(g, x, 13.8, [8.6, 5.8]);
    } else {
      const row = (label: string, y: number, w: number, hot: boolean) => {
        head(label, y);
        g.fillStyle = "#ece6d9";
        g.beginPath();
        g.roundRect(x, y + 0.5, 10.4, 1.5, 0.3);
        g.fill();
        g.fillStyle = hot ? c.hot : c.ink;
        g.beginPath();
        g.roundRect(x, y + 0.5, w, 1.5, 0.3);
        g.fill();
      };
      row("Mode normal", 6.5, 5.4, false);
      row("Mode hemat", 10.0, 8.9, true);
      bars(g, x, 13.9, [9.8, 7.3]);
    }
  });

const letters = () => new Path2D(LOGO.letters);
const bolt = () => {
  const p = new Path2D();
  LOGO.bolt.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};

/** The real wordmark. `open` lets the letters out from behind the disc. */
export const wordmark = (
  g: G,
  o: { width: number; disc: number; bolt: number; open: number },
) => {
  const s = o.width / LOGO.width;
  const d = LOGO.disc;
  g.save();
  // While it is only a disc it sits in the middle, then makes room for the word.
  g.scale(s, s);
  g.translate(-d.x + (d.x - 425) * o.open, -d.y + (d.y - 131) * o.open);
  if (o.open > 0) {
    for (const side of [-1, 1]) {
      g.save();
      const edge = side < 0 ? d.x - d.rx * 0.6 : d.x + d.rx * 0.6;
      g.beginPath();
      if (side < 0) {
        g.rect(-60, 0, edge + 60, LOGO.height);
      } else {
        g.rect(edge, 0, LOGO.width - edge + 60, LOGO.height);
      }
      g.clip();
      g.globalAlpha = Math.min(1, o.open * 1.6);
      g.translate(-side * (1 - o.open) * (side < 0 ? 250 : 380), 0);
      g.beginPath();
      if (side < 0) {
        g.rect(0, 0, 303, LOGO.height);
      } else {
        g.rect(428, 0, 500, LOGO.height);
      }
      g.clip();
      g.fillStyle = "#ffffff";
      g.fill(letters(), "evenodd");
      g.restore();
    }
  }
  if (o.disc > 0) {
    g.fillStyle = c.disc;
    g.beginPath();
    // On its own it is a true circle; in the wordmark it is the logo's own shape.
    const round = 58.6 * (1 - o.open);
    g.ellipse(
      d.x,
      d.y,
      (d.rx * o.open + round) * o.disc,
      (d.ry * o.open + round) * o.disc,
      0,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  if (o.bolt > 0) {
    g.globalAlpha = o.bolt;
    g.fillStyle = "#ffffff";
    g.fill(bolt());
  }
  g.restore();
};

export type ScreenState = {
  /** Lock screen: how far the message has dropped in. */
  ping: number;
  lock: number;
  /** Logo on night, upright phone. */
  disc: number;
  bolt: number;
  /** The calculator. */
  app: number;
  salary: string;
  years: string;
  reason: number;
  press: number;
  total: number;
  /** Three promises in place of the form. */
  calm: number;
  /** Logo on night, phone on its side. */
  end: number;
  open: number;
};

export const SCREEN = { w: 1095, h: 2310 };
export const DISC_CM = 1.72; // radius of the disc on the upright phone

export const rupiah = (n: number) =>
  `Rp${Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, ".")}`;

export const makeScreen = () => {
  const cv = canvas(SCREEN.w, SCREEN.h);
  return { g: cv.getContext("2d")!, texture: texture(cv), last: "" };
};

const field = (g: G, label: string, value: string, y: number, on: number) => {
  const x = 84;
  const w = SCREEN.w - 168;
  g.fillStyle = "#5d584f";
  type(g, sans, 40, 600, -0.01);
  g.fillText(label, x, y);
  g.fillStyle = "#ffffff";
  g.strokeStyle = on > 0 ? c.ink : "#ddd6c8";
  g.lineWidth = on > 0 ? 5 : 3;
  g.beginPath();
  g.roundRect(x, y + 28, w, 142, 30);
  g.fill();
  g.stroke();
  g.fillStyle = c.ink;
  type(g, display, 62, 600, -0.03);
  g.fillText(value, x + 40, y + 122);
  if (on > 0) {
    g.fillStyle = c.hot;
    g.fillRect(x + 44 + g.measureText(value).width, y + 70, 5, 62);
  }
};

export const drawScreen = (
  s: ReturnType<typeof makeScreen>,
  o: ScreenState,
) => {
  const key = JSON.stringify(o);
  if (key === s.last) {
    return;
  }
  s.last = key;
  s.texture.needsUpdate = true;
  const { g } = s;
  const { w, h } = SCREEN;
  g.save();
  g.fillStyle = "#0c0c0c";
  g.fillRect(0, 0, w, h);
  // Bezel
  g.beginPath();
  g.roundRect(26, 26, w - 52, h - 52, 136);
  g.clip();
  const night = Math.max(o.end, 1 - Math.max(o.lock, o.app));
  if (o.lock > 0) {
    g.globalAlpha = o.lock;
    const sky = g.createLinearGradient(0, 0, w * 0.5, h);
    sky.addColorStop(0, "#ece5d8");
    sky.addColorStop(0.55, "#dcd3c3");
    sky.addColorStop(1, "#c4b9a6");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = c.ink;
    g.textAlign = "center";
    type(g, sans, 48, 600, -0.01);
    g.fillText("Jumat", w / 2, 330);
    type(g, display, 262, 560, -0.05);
    g.fillText("09.12", w / 2, 570);
    g.textAlign = "left";
    if (o.ping > 0) {
      const y = 760 - (1 - o.ping) * 130;
      g.globalAlpha = o.lock * Math.min(1, o.ping * 1.5);
      g.shadowColor = "rgba(60,45,20,0.24)";
      g.shadowBlur = 60;
      g.shadowOffsetY = 22;
      g.fillStyle = "#fffdf8";
      g.beginPath();
      g.roundRect(64, y, w - 128, 300, 64);
      g.fill();
      g.shadowColor = "transparent";
      g.fillStyle = "#cfc6b5";
      g.beginPath();
      g.arc(180, y + 150, 62, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = c.ink;
      g.textAlign = "center";
      type(g, sans, 46, 700);
      g.fillText("HR", 180, y + 167);
      g.textAlign = "left";
      type(g, sans, 46, 700, -0.01);
      g.fillText("HR", 280, y + 122);
      g.fillStyle = "#8d867a";
      type(g, sans, 38, 500);
      g.textAlign = "right";
      g.fillText("sekarang", w - 118, y + 118);
      g.textAlign = "left";
      g.fillStyle = c.ink;
      type(g, sans, 58, 500, -0.02);
      g.fillText("Ada waktu sebentar?", 280, y + 206);
    }
    g.globalAlpha = 1;
  }
  if (o.app > 0) {
    g.globalAlpha = o.app;
    g.fillStyle = c.paper;
    g.fillRect(0, 0, w, h);
    g.fillStyle = c.night;
    g.beginPath();
    g.roundRect(84, 190, 330, 104, 26);
    g.fill();
    g.save();
    g.translate(249, 242);
    wordmark(g, { width: 292, disc: 1, bolt: 1, open: 1 });
    g.restore();
    const form = 1 - o.calm;
    g.globalAlpha = o.app * form;
    g.fillStyle = c.ink;
    type(g, display, 104, 700, -0.045);
    g.fillText("Kalkulator", 80, 450);
    g.fillText("pesangon", 80, 556);
    const typing = o.salary !== "" && o.years === "";
    field(g, "Gaji sebulan", o.salary, 690, typing ? 1 : 0);
    field(
      g,
      "Masa kerja",
      o.years,
      960,
      o.years !== "" && o.reason === 0 ? 1 : 0,
    );
    field(g, "Alasan PHK", "", 1230, 0);
    if (o.reason > 0) {
      g.globalAlpha = o.app * form * o.reason;
      g.fillStyle = c.ink;
      type(g, display, 50, 600, -0.03);
      g.fillText("Kantor tutup karena rugi 2 tahun", 124, 1348);
      g.globalAlpha = o.app * form;
    }
    const p = 1 - o.press * 0.035;
    g.save();
    g.translate(w / 2, 1548);
    g.scale(p, p);
    g.fillStyle = c.hot;
    g.beginPath();
    g.roundRect(-(w - 168) / 2, -78, w - 168, 156, 78);
    g.fill();
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    type(g, sans, 54, 700, -0.02);
    g.fillText("Hitung hakmu", 0, 19);
    g.restore();
    if (o.total > 0) {
      g.fillStyle = "#5d584f";
      type(g, sans, 44, 600, -0.01);
      g.fillText("Total yang jadi hakmu", 84, 1790);
      g.fillStyle = c.hot;
      type(g, display, 148, 700, -0.055);
      g.fillText(rupiah(o.total), 76, 1940);
    }
    g.globalAlpha = 1;
  }
  if (o.calm > 0) {
    g.globalAlpha = o.calm * o.app;
    g.fillStyle = "#5d584f";
    g.textAlign = "center";
    type(g, sans, 50, 600, -0.01);
    g.fillText("Tetap di ponselmu", w / 2, h * 0.47 + 260);
    g.fillStyle = c.ink;
    type(g, display, 120, 700, -0.05);
    g.fillText("Rp10.000.000", w / 2, h * 0.47 + 90);
    // A small padlock, drawn with the same weight as the type.
    const ly = h * 0.47 - 150;
    g.strokeStyle = c.hot;
    g.lineWidth = 20;
    g.beginPath();
    g.arc(w / 2, ly - 42, 44, Math.PI, 0);
    g.lineTo(w / 2 + 44, ly);
    g.moveTo(w / 2 - 44, ly - 42);
    g.lineTo(w / 2 - 44, ly);
    g.stroke();
    g.fillStyle = c.hot;
    g.beginPath();
    g.roundRect(w / 2 - 82, ly - 8, 164, 124, 28);
    g.fill();
    g.textAlign = "left";
    g.globalAlpha = 1;
  }
  if (night > 0) {
    g.globalAlpha = night;
    g.fillStyle = c.night;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    const pxcm = w / 7.3;
    if (o.end > 0) {
      g.rotate(Math.PI / 2);
      wordmark(g, {
        width: h * 0.79,
        disc: o.disc,
        bolt: o.bolt,
        open: o.open,
      });
    } else if (o.disc > 0 || o.bolt > 0) {
      const width = ((DISC_CM * pxcm) / 58.6) * LOGO.width;
      wordmark(g, { width, disc: o.disc, bolt: o.bolt, open: 0 });
    }
    g.restore();
    g.globalAlpha = 1;
  }
  g.restore();
};
