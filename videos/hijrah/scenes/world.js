// Hijrah — one world, drawn by global video time G. Every scene page shows one shot of it,
// so a move that runs across a hard cut stays continuous. All times live in T below.
export const W = 1080, H = 1920;

// ---------------------------------------------------------------- timing (video seconds)
export const T = {
  // shot boundaries
  S: [0, 10.3, 15.7, 26.5, 32.9, 37.8, 45.4, 54.0, 61.0],
  // voice-over line starts (audio/vo/l1..l11.wav)
  VO: [0.45, 4.55, 10.5, 15.95, 20.6, 26.75, 33.15, 38.0, 45.65, 50.7, 54.25],
  titleIn: 0.35, titleOut: 3.4, mapIn: 3.6, mapFull: 6.2, makkahLabel: 5.2,
  embersIn: 10.7, embersClose: 13.4, release: 13.7,                     // the plot, then permission to leave
  leave: 16.3, atThawr: 19.9, thawrLabel: 19.6, moons: [24.25, 24.7, 25.15],
  torchesIn: 27.0, torchesNear: 31.0, calm: 33.2,                       // the pursuers at the cave mouth, then the verse
  verseIn: 33.25, verseTr: 34.0, verseRef: 35.0,
  routeGo: 38.3, quba: 46.0, distLabel: 41.4, distOut: 44.9,
  qubaLabel: 46.4, toMadinah: 50.75, yatsrib: 50.95, madinah: 52.55,
  dawnFrom: 40.0, dawnTo: 49.0,
  endTitle: 54.6, endLine: 56.0, endDate: 57.0,
};
export const END = T.S[8];
export const EVENTS = [
  { name: 'map_in', t: T.mapIn }, { name: 'release', t: T.release }, { name: 'leave', t: T.leave },
  { name: 'thawr', t: T.atThawr }, { name: 'torches', t: T.torchesIn }, { name: 'verse', t: T.verseIn },
  { name: 'route', t: T.routeGo }, { name: 'quba', t: T.quba }, { name: 'madinah', t: T.madinah },
  { name: 'end', t: T.endTitle },
];

// ---------------------------------------------------------------- helpers
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = k => 1 - (1 - clamp(k)) ** 3;
const inOutCubic = k => (k = clamp(k), k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const inOutSine = k => -(Math.cos(Math.PI * clamp(k)) - 1) / 2;
const outQuart = k => 1 - (1 - clamp(k)) ** 4;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y, oct = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (c1, c2, k) => { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
const rgba = (c, al) => { const a = hex(c); return `rgba(${a[0]},${a[1]},${a[2]},${al})`; };

// ---------------------------------------------------------------- palette: midnight teal to dawn sand
const P = {
  sea: ['#0a1823', '#5d7f84'], land: ['#12232d', '#cdbb9c'], contour: ['#8fb8b4', '#7a5d43'],
  coast: ['#4f7c7e', '#f2e6cf'], ivory: '#efe6d2', gold: '#ecc987', ember: '#c46a48', deep: '#070d13',
};

// ---------------------------------------------------------------- geography (degrees -> map units)
const K = 400, KX = 368;                                   // px per degree of lat / lon at zoom 1
export const proj = (lon, lat) => [(lon - 36.8) * KX, (25.8 - lat) * K];
const COAST = [[41.2, 19.2], [40.6, 19.8], [40.27, 20.15], [39.9, 20.6], [39.6, 21.0], [39.17, 21.3], [39.15, 21.6],
  [39.08, 22.0], [38.99, 22.4], [39.03, 22.8], [38.9, 23.2], [38.6, 23.6], [38.3, 23.9], [38.06, 24.09], [37.7, 24.35],
  [37.4, 24.75], [37.25, 25.05], [37.0, 25.4], [36.75, 25.8], [36.4, 26.4]];
function coastLon(lat) {
  for (let i = 0; i < COAST.length - 1; i++) {
    const [x1, y1] = COAST[i], [x2, y2] = COAST[i + 1];
    if (lat >= y1 && lat <= y2) return lerp(x1, x2, (lat - y1) / (y2 - y1));
  }
  return lat < COAST[0][1] ? COAST[0][0] : COAST[COAST.length - 1][0];
}
const PL = {
  makkah: [39.826, 21.4225], thawr: [39.85, 21.377], quba: [39.617, 24.439], madinah: [39.611, 24.468],
};
export const PT = Object.fromEntries(Object.entries(PL).map(([k, v]) => [k, proj(...v)]));

function elev(lon, lat, fine) {
  const d = lon - coastLon(lat);
  if (d < 0) return -1;
  const gauss = (x0, y0, s) => Math.exp(-((lon - x0) ** 2 + (lat - y0) ** 2) / (2 * s * s));
  let e = smooth(0, 0.22, d) * (0.32 + 0.55 * Math.exp(-(((d - 0.8) / 0.5) ** 2)));
  e += (fbm(lon * 2.2, lat * 2.2) - 0.5) * 0.5 + (fbm(lon * 9 + 3, lat * 9) - 0.5) * 0.18;
  if (fine) e += (fbm(lon * 70, lat * 70, 3) - 0.5) * 0.06;
  e += 0.32 * gauss(39.85, 21.377, 0.011) + 0.1 * gauss(39.86, 21.36, 0.02);  // Jabal Tsur
  e -= 0.1 * gauss(39.826, 21.4225, 0.018);                                    // the Makkah valley
  e += 0.2 * gauss(39.612, 24.502, 0.012) - 0.08 * gauss(39.61, 24.46, 0.03);  // Uhud, the Madinah plain
  return e;
}

// marching squares -> Path2D in map units, minor and major levels apart
function contours(lon0, lon1, lat0, lat1, step, levels, fine) {
  const nx = Math.round((lon1 - lon0) / step) + 1, ny = Math.round((lat1 - lat0) / step) + 1;
  const f = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[j * nx + i] = elev(lon0 + i * step, lat1 - j * step, fine);
  const minor = new Path2D(), major = new Path2D();
  const X = i => proj(lon0 + i * step, 0)[0], Y = j => proj(0, lat1 - j * step)[1];
  levels.forEach((lv, li) => {
    const path = li % 4 === 3 ? major : minor;
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = f[j * nx + i], b = f[j * nx + i + 1], c = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
      if (a < -0.5 || b < -0.5 || c < -0.5 || d < -0.5) continue;
      const idx = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
      if (idx === 0 || idx === 15) continue;
      const e = [
        [lerp(X(i), X(i + 1), (lv - a) / (b - a)), Y(j)],
        [X(i + 1), lerp(Y(j), Y(j + 1), (lv - b) / (c - b))],
        [lerp(X(i), X(i + 1), (lv - d) / (c - d)), Y(j + 1)],
        [X(i), lerp(Y(j), Y(j + 1), (lv - a) / (d - a))],
      ];
      const seg = (p, q) => { path.moveTo(e[p][0], e[p][1]); path.lineTo(e[q][0], e[q][1]); };
      const cases = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]],
        8: [[2, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[0, 3]] };
      cases[idx].forEach(([p, q]) => seg(p, q));
    }
  });
  return { minor, major };
}

const levels = (a, b, n) => Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1)));
let GEO = null;
function buildGeo() {
  const coarse = contours(36.5, 41.8, 19.4, 26.2, 0.018, levels(0.05, 0.95, 16), false);
  const fineM = contours(39.4, 40.3, 20.75, 22.05, 0.002, levels(-0.1, 1.1, 32), true);
  const fineQ = contours(39.2, 40.05, 23.8, 25.05, 0.002, levels(-0.1, 1.0, 30), true);
  const land = new Path2D(), coast = new Path2D();
  COAST.forEach(([lo, la], i) => { const [x, y] = proj(lo, la); i ? land.lineTo(x, y) : land.moveTo(x, y); i ? coast.lineTo(x, y) : coast.moveTo(x, y); });
  [[45, 26.4], [45, 19.2]].forEach(([lo, la]) => land.lineTo(...proj(lo, la)));
  land.closePath();
  // the route: A = Makkah to the cave, B = the cave along the coast to Quba, then on to Madinah
  const A = [];
  for (let i = 0; i <= 40; i++) {
    const k = i / 40, [x0, y0] = PT.makkah, [x2, y2] = PT.thawr, cx = x0 + 14, cy = (y0 + y2) / 2 - 2;
    A.push([(1 - k) ** 2 * x0 + 2 * (1 - k) * k * cx + k * k * x2, (1 - k) ** 2 * y0 + 2 * (1 - k) * k * cy + k * k * y2]);
  }
  const keys = [[39.85, 21.377], [39.72, 21.4], [39.5, 21.56], [39.36, 21.86], [39.21, 22.2], [39.13, 22.6], [39.09, 23.0],
    [39.07, 23.4], [39.13, 23.8], [39.3, 24.15], [39.5, 24.37], [39.617, 24.439], [39.611, 24.468]].map(p => proj(...p));
  const B = catmull(keys, 24);
  GEO = { ...coarse, fineM, fineQ, land, coast, A: withLen(A), B: withLen(B), qubaIndex: (keys.length - 2) * 24 };
  GEO.Lq = GEO.B.len[GEO.qubaIndex];
}
function catmull(p, n) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
function withLen(pts) { const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, len, total: len[len.length - 1] }; }
function at(R, L) {
  L = clamp(L, 0, R.total);
  let i = 1; while (i < R.len.length - 1 && R.len[i] < L) i++;
  const k = (L - R.len[i - 1]) / (R.len[i] - R.len[i - 1] || 1);
  return [lerp(R.pts[i - 1][0], R.pts[i][0], k), lerp(R.pts[i - 1][1], R.pts[i][1], k)];
}

// ---------------------------------------------------------------- textures made once
let GRAIN = null, STARS = null, ROCK = null;
function buildTextures() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = hash(i * 0.013, 7.1) * 255; im.data.set([v, v, v, 255], i * 4); }
  g.putImageData(im, 0, 0); GRAIN = c;
  STARS = Array.from({ length: 420 }, (_, i) => ({ x: hash(i, 1) * W, y: hash(i, 2) * H, r: 0.6 + hash(i, 3) ** 3 * 2.2, ph: hash(i, 4) * 6.28, sp: 0.6 + hash(i, 5) * 1.6 }));
  // rock: faint contour lines on a screen-space noise field
  const n = 3, nx = Math.ceil(W / n * 0.25), ny = Math.ceil(H / n * 0.25), sx = W / (nx - 1), sy = H / (ny - 1);
  const f = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f.push(fbm(i * 0.05 + 11, j * 0.05 + 5, 5));
  ROCK = new Path2D();
  for (const lv of levels(0.25, 0.75, 14)) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = f[j * nx + i], b = f[j * nx + i + 1], cc = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
    const pts = [];
    if ((a > lv) !== (b > lv)) pts.push([(i + (lv - a) / (b - a)) * sx, j * sy]);
    if ((b > lv) !== (cc > lv)) pts.push([(i + 1) * sx, (j + (lv - b) / (cc - b)) * sy]);
    if ((d > lv) !== (cc > lv)) pts.push([(i + (lv - d) / (cc - d)) * sx, (j + 1) * sy]);
    if ((a > lv) !== (d > lv)) pts.push([i * sx, (j + (lv - a) / (d - a)) * sy]);
    if (pts.length >= 2) { ROCK.moveTo(...pts[0]); ROCK.lineTo(...pts[1]); }
    if (pts.length === 4) { ROCK.moveTo(...pts[2]); ROCK.lineTo(...pts[3]); }
  }
}

// ---------------------------------------------------------------- cameras, per shot
// a camera shows map point (px, py) at screen (sx, sy) at zoom z; zoom eases in log space
const camLerp = (a, b, k) => ({ px: lerp(a.px, b.px, k), py: lerp(a.py, b.py, k), sx: lerp(a.sx, b.sx, k), sy: lerp(a.sy, b.sy, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)) });
const C = (p, sx, sy, z) => ({ px: p[0], py: p[1], sx, sy, z });
const routeMid = () => [(PT.makkah[0] + PT.madinah[0]) / 2 - 20, (PT.makkah[1] + PT.madinah[1]) / 2];
function camera(G) {
  const mid = [(PT.makkah[0] + PT.thawr[0]) / 2, (PT.makkah[1] + PT.thawr[1]) / 2];
  if (G < T.S[1]) return camLerp(C(PT.makkah, 540, 1180, 1.05), C(PT.makkah, 540, 1000, 3.4), inOutSine(prog(G, T.mapIn, T.S[1] + 0.6)));
  if (G < T.S[2]) return camLerp(C(PT.makkah, 540, 980, 9.5), C(PT.makkah, 540, 960, 10.6), prog(G, T.S[1], T.S[2]));
  if (G < T.S[3]) return camLerp(C(mid, 540, 980, 12.5), C(mid, 540, 960, 14.2), inOutSine(prog(G, T.S[2], T.S[3])));
  if (G < T.S[5]) return C(PT.thawr, 540, 960, 14);
  if (G < T.S[6]) {
    const a = C(PT.thawr, 620, 1250, 4.2), b = C(routeMid(), 540, 1040, 1.12), c = C(routeMid(), 540, 1010, 1.2);
    return G < 41.2 ? camLerp(a, b, inOutCubic(prog(G, T.S[5], 41.2))) : camLerp(b, c, prog(G, 41.2, T.S[6]));
  }
  if (G < T.S[7]) {
    const a = C(PT.quba, 540, 1060, 5.2), b = C(PT.quba, 540, 1000, 7.2), c = C(PT.madinah, 540, 960, 12.5);
    return G < T.toMadinah ? camLerp(a, b, inOutSine(prog(G, T.S[6], T.toMadinah))) : camLerp(b, c, inOutCubic(prog(G, T.toMadinah, T.toMadinah + 2.2)));
  }
  return camLerp(C(routeMid(), 540, 1250, 1.02), C(routeMid(), 540, 1240, 0.94), inOutSine(prog(G, T.S[7], END)));
}
const scr = (cam, p) => [cam.sx + (p[0] - cam.px) * cam.z, cam.sy + (p[1] - cam.py) * cam.z];

// ---------------------------------------------------------------- drawing pieces
let SCALE = 1;
function glow(g, x, y, r, color, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(color, a)); gr.addColorStop(0.35, rgba(color, a * 0.35)); gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function grain(g, G, a = 0.06) {
  const f = Math.floor(G * 30);
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(GRAIN, 'repeat');
  g.translate(-Math.floor(hash(f, 1) * 256), -Math.floor(hash(f, 2) * 256));
  g.fillRect(0, 0, W + 256, H + 256); g.restore();
}
function vignette(g, a = 0.55) {
  const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.75);
  gr.addColorStop(0, 'rgba(4,8,12,0)'); gr.addColorStop(1, `rgba(4,8,12,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function stars(g, G, a, ox = 0, oy = 0) {
  for (const s of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(G * s.sp + s.ph);
    g.globalAlpha = a * tw * (0.35 + s.r / 3);
    g.fillStyle = P.ivory; g.beginPath(); g.arc(s.x + ox, (s.y + oy) % H, s.r, 0, 6.283); g.fill();
  }
  g.globalAlpha = 1;
}
function label(g, text, x, y, a, size = 30, align = 'center', color = P.ivory, spacing = 0.32) {
  if (a <= 0.001) return;
  g.save(); g.globalAlpha = a; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.font = `600 ${size}px Newsreader`; g.letterSpacing = `${size * spacing}px`;
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 14 * SCALE;
  g.fillText(text, x + (align === 'center' ? size * spacing / 2 : 0), y); g.restore();
}
function star8(g, x, y, r, k, color, width, a) {                 // an eight-point star, its outline drawn to k
  const pts = [];
  for (let i = 0; i < 16; i++) { const ang = -Math.PI / 2 + i * Math.PI / 8, rr = i % 2 ? r * 0.72 : r; pts.push([x + rr * Math.cos(ang), y + rr * Math.sin(ang)]); }
  let per = 0; for (let i = 0; i < 16; i++) per += Math.hypot(pts[(i + 1) % 16][0] - pts[i][0], pts[(i + 1) % 16][1] - pts[i][1]);
  g.save(); g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round';
  g.setLineDash([per * clamp(k), per]); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore();
}

function drawMap(g, G, cam, alpha = 1) {
  const d = smooth(T.dawnFrom, T.dawnTo, G);
  g.save(); g.globalAlpha = alpha;
  g.fillStyle = mix(P.sea[0], P.sea[1], d); g.fillRect(0, 0, W, H);
  g.setTransform(SCALE * cam.z, 0, 0, SCALE * cam.z, SCALE * (cam.sx - cam.px * cam.z), SCALE * (cam.sy - cam.py * cam.z));
  g.fillStyle = mix(P.land[0], P.land[1], d); g.fill(GEO.land);
  // sea swell lines, parallel to the coast
  g.strokeStyle = rgba(d > 0.5 ? '#f4ead6' : '#7fa7a8', 0.06); g.lineWidth = 2 / cam.z;
  for (let i = 1; i <= 5; i++) { g.save(); g.translate(-i * 9, 0); g.stroke(GEO.coast); g.restore(); }
  const cc = d > 0.001 ? mix(P.contour[0], P.contour[1], d) : P.contour[0];
  const coarseA = 1 - smooth(5, 9, cam.z), fineA = smooth(3.2, 6.5, cam.z);
  g.strokeStyle = cc; g.lineJoin = 'round';
  if (coarseA > 0) {
    g.globalAlpha = alpha * 0.16 * coarseA; g.lineWidth = 1.7 / cam.z; g.stroke(GEO.minor);
    g.globalAlpha = alpha * 0.3 * coarseA; g.lineWidth = 2.6 / cam.z; g.stroke(GEO.major);
  }
  if (fineA > 0) for (const s of [GEO.fineM, GEO.fineQ]) {
    g.globalAlpha = alpha * 0.17 * fineA; g.lineWidth = 1.8 / cam.z; g.stroke(s.minor);
    g.globalAlpha = alpha * 0.32 * fineA; g.lineWidth = 2.8 / cam.z; g.stroke(s.major);
  }
  g.globalAlpha = alpha * 0.85; g.strokeStyle = mix(P.coast[0], P.coast[1], d); g.lineWidth = 2.6 / Math.min(cam.z, 3); g.stroke(GEO.coast);
  g.restore();
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  // dawn light rises in the east (screen right, top)
  if (d > 0) {
    g.save(); g.globalCompositeOperation = 'soft-light';
    const gr = g.createRadialGradient(W * 1.05, -H * 0.05, 0, W * 1.05, -H * 0.05, H * 1.1);
    gr.addColorStop(0, `rgba(255,214,160,${0.75 * d})`); gr.addColorStop(1, 'rgba(255,214,160,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  }
}

function strokeRoute(g, cam, R, L0, L1, width, color, a) {
  if (L1 <= L0) return;
  g.save(); g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...scr(cam, at(R, L0)));
  for (let i = 0; i < R.pts.length; i++) if (R.len[i] > L0 && R.len[i] < L1) g.lineTo(...scr(cam, R.pts[i]));
  g.lineTo(...scr(cam, at(R, L1))); g.stroke(); g.restore();
}
function routeState(G) {
  const a = inOutSine(prog(G, T.leave, T.atThawr));
  const b = inOutSine(prog(G, T.routeGo, T.quba)) * GEO.Lq + inOutCubic(prog(G, T.toMadinah + 0.2, T.toMadinah + 2.0)) * (GEO.B.total - GEO.Lq);
  return { a, b };
}
function drawRoute(g, G, cam, dim = 1) {
  const { a, b } = routeState(G), d = smooth(T.dawnFrom, T.dawnTo, G);
  const w = clamp(cam.z * 0.9, 2.6, 5), col = d > 0.5 ? '#fff3d9' : P.gold;
  const LA = a * GEO.A.total;
  // a soft wide glow under a fine bright line
  strokeRoute(g, cam, GEO.A, 0, LA, w * 4, P.gold, 0.12 * dim); strokeRoute(g, cam, GEO.A, 0, LA, w, col, 0.85 * dim);
  strokeRoute(g, cam, GEO.B, 0, b, w * 4, P.gold, 0.12 * dim); strokeRoute(g, cam, GEO.B, 0, b, w, col, 0.85 * dim);
  // the head: bright while it travels, a slow breath while it is hidden in the cave
  let head = null, hb = 1;
  if (G < T.leave) head = PT.makkah;
  else if (G < T.routeGo) { head = at(GEO.A, LA); if (G > T.atThawr) hb = 0.55 + 0.25 * Math.sin((G - T.atThawr) * 1.6); }
  else head = at(GEO.B, b);
  const [hx, hy] = scr(cam, head);
  glow(g, hx, hy, 70, P.gold, 0.55 * hb * dim); glow(g, hx, hy, 18, '#fff6e2', 0.9 * hb * dim);
}

function drawPlaces(g, G, cam, which) {
  for (const [name, key, show] of which) {
    const [x, y] = scr(cam, PT[key]);
    g.save(); g.globalAlpha = show; g.fillStyle = P.ivory; g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); g.restore();
    if (name) label(g, name, x, y + 52, show, 28);
  }
}

function crescent(g, x, y, r, a) {
  if (a <= 0) return;
  glow(g, x, y, r * 3, P.ivory, 0.18 * a);
  const S2 = Math.ceil(r * 2.4 * SCALE), c = document.createElement('canvas'); c.width = c.height = S2;
  const o = c.getContext('2d'); o.scale(SCALE, SCALE); const m = S2 / SCALE / 2;
  o.fillStyle = P.ivory; o.beginPath(); o.arc(m, m, r, 0, 6.283); o.fill();
  o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(m + r * 0.45, m - r * 0.22, r * 0.86, 0, 6.283); o.fill();
  g.save(); g.globalAlpha = a; g.drawImage(c, x - m, y - m, S2 / SCALE, S2 / SCALE); g.restore();
}

// ---------------------------------------------------------------- the cave mouth (shots 4 and 5)
const MOUTH = { x: 540, y: 760, rx: 300, ry: 390 };
function mouthPath(push) {
  const p = new Path2D();
  for (let i = 0; i <= 160; i++) {
    const th = i / 160 * 6.283, n = (fbm(Math.cos(th) * 1.6 + 4, Math.sin(th) * 1.6 + 9, 4) - 0.5) * 0.3;
    const flat = Math.sin(th) > 0 ? 1 - 0.18 * Math.sin(th) ** 4 : 1;      // a flatter floor
    const x = MOUTH.x + MOUTH.rx * (1 + n) * Math.cos(th) * push, y = MOUTH.y + MOUTH.ry * (1 + n) * flat * Math.sin(th) * push;
    i ? p.lineTo(x, y) : p.moveTo(x, y);
  }
  p.closePath(); return p;
}
function torches(G) {
  const near = inOutSine(prog(G, T.torchesIn, T.torchesNear)) * (1 - inOutSine(prog(G, T.calm, T.calm + 3.4)));
  const vis = smooth(T.torchesIn - 0.2, T.torchesIn + 1.0, G) * (1 - smooth(T.calm + 1.5, T.calm + 3.6, G));
  return { near, vis };
}
function drawCave(g, G, push) {
  const calm = smooth(T.calm, T.calm + 2.5, G), { near, vis } = torches(G);
  g.fillStyle = P.deep; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, MOUTH.y); g.scale(push, push); g.translate(-W / 2, -MOUTH.y);
  const mouth = mouthPath(1);
  // outside: the night, the moon, two dune lines, the torches
  g.save(); g.clip(mouth);
  const sky = g.createLinearGradient(0, MOUTH.y - MOUTH.ry, 0, MOUTH.y + MOUTH.ry);
  sky.addColorStop(0, mix('#0f2232', '#132b3d', calm)); sky.addColorStop(1, mix('#1d3a48', '#27495a', calm));
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  stars(g, G, 0.9, -20, 40);
  glow(g, 690, 520, 220, '#dfe9ea', 0.16 + 0.12 * calm);
  g.fillStyle = '#eef0e6'; g.globalAlpha = 0.92; g.beginPath(); g.arc(690, 520, 34, 0, 6.283); g.fill(); g.globalAlpha = 1;
  const dune = (y0, amp, f, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, y0 + amp * Math.sin(x * f + ph) + amp * 0.5 * Math.sin(x * f * 2.7 + ph * 2)); g.lineTo(W, H); g.fill(); };
  dune(900, 18, 0.006, '#152e3b', 1.2);
  dune(1000, 24, 0.0045, '#0f2430', 3.1);
  // torches between the dunes: they come close, hold at the mouth, then leave
  for (let i = 0; i < 4; i++) {
    const fl = 0.75 + 0.25 * vnoise(G * 7 + i * 13, i), sp = lerp(70, 150, near);
    const x = 540 + (i - 1.5) * sp + Math.sin(G * 0.9 + i) * 6, y = lerp(925, 1050, near) + (i % 2) * 14 * near, s = lerp(0.5, 1.4, near);
    glow(g, x, y, 90 * s, P.ember, 0.4 * vis * fl); glow(g, x, y, 10 * s, '#ffd7a8', 0.95 * vis * fl);
  }
  g.restore();
  // the rock, its contour texture and a rim the torchlight catches
  g.save();
  const rockClip = new Path2D(); rockClip.rect(-400, -400, W + 800, H + 800); rockClip.addPath(mouth);
  g.clip(rockClip, 'evenodd');
  g.fillStyle = '#0a131b'; g.fillRect(-400, -400, W + 800, H + 800);
  g.strokeStyle = 'rgba(120,150,150,0.07)'; g.lineWidth = 2.4; g.stroke(ROCK);
  const lit = g.createRadialGradient(MOUTH.x, MOUTH.y + MOUTH.ry * 0.7, 40, MOUTH.x, MOUTH.y + MOUTH.ry * 0.7, 760);
  lit.addColorStop(0, rgba(P.ember, 0.34 * near * vis)); lit.addColorStop(1, rgba(P.ember, 0));
  g.fillStyle = lit; g.fillRect(-400, -400, W + 800, H + 800);
  const moon = g.createRadialGradient(MOUTH.x, MOUTH.y, 200, MOUTH.x, MOUTH.y, 900);
  moon.addColorStop(0, `rgba(170,200,205,${0.10 + 0.12 * calm})`); moon.addColorStop(1, 'rgba(170,200,205,0)');
  g.fillStyle = moon; g.fillRect(-400, -400, W + 800, H + 800);
  g.restore();
  g.save(); g.lineWidth = 5; g.strokeStyle = rgba(P.ember, 0.35 * near * vis); g.shadowColor = rgba(P.ember, 0.8 * near * vis); g.shadowBlur = 24 * SCALE; g.stroke(mouth); g.restore();
  g.save(); g.lineWidth = 3; g.strokeStyle = `rgba(200,225,225,${0.10 + 0.15 * calm})`; g.stroke(mouth); g.restore();
  g.restore();
}

function drawVerse(g, G) {
  const ar = 'لَا تَحْزَنْ إِنَّ ٱللَّهَ مَعَنَا';
  const k = inOutSine(prog(G, T.verseIn, T.verseIn + 1.8)), out = 1 - smooth(T.S[5] - 0.5, T.S[5], G);
  if (k <= 0) return;
  // a soft dark bed under the words
  const bed = g.createLinearGradient(0, 1180, 0, 1720);
  bed.addColorStop(0, 'rgba(7,13,19,0)'); bed.addColorStop(0.3, `rgba(7,13,19,${0.7 * k})`); bed.addColorStop(1, `rgba(7,13,19,${0.7 * k})`);
  g.fillStyle = bed; g.fillRect(0, 1180, W, 540);
  g.save(); g.font = '700 96px Amiri'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const tw = g.measureText(ar).width, right = W / 2 + tw / 2 + 30, edge = lerp(right, W / 2 - tw / 2 - 90, k);
  const m = g.createLinearGradient(edge - 60, 0, edge + 60, 0);                 // a soft wipe from the right
  m.addColorStop(0, rgba(P.gold, 0)); m.addColorStop(1, rgba(P.gold, 1));
  g.fillStyle = m; g.globalAlpha = out; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 18 * SCALE;
  g.fillText(ar, W / 2, 1335 + 10 * (1 - k)); g.restore();
  const t1 = outCubic(prog(G, T.verseTr, T.verseTr + 1.0)) * out, t2 = outCubic(prog(G, T.verseRef, T.verseRef + 0.9)) * out;
  g.save(); g.textAlign = 'center'; g.fillStyle = P.ivory; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 12 * SCALE;
  g.font = 'italic 400 50px Newsreader'; g.globalAlpha = t1;
  g.fillText('“Jangan bersedih,', W / 2, 1440 + 14 * (1 - t1));
  g.fillText('sesungguhnya Allah bersama kita.”', W / 2, 1506 + 14 * (1 - t1)); g.restore();
  label(g, 'QS. AT-TAUBAH : 40', W / 2, 1585, t2 * 0.8, 26, 'center', P.gold);
}

// ---------------------------------------------------------------- the shots
function shot1(g, G) {                                       // night sky, the title, a star that becomes Makkah
  const mapA = smooth(T.mapIn, T.mapFull, G), cam = camera(G);
  g.fillStyle = '#081420'; g.fillRect(0, 0, W, H);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#07111b'); sky.addColorStop(1, '#10283a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  stars(g, G, 1 - mapA, 0, -G * 6);
  if (mapA > 0) { drawMap(g, G, cam, mapA); vignette(g, 0.5 * mapA); }
  const [mx, my] = scr(cam, PT.makkah), born = outCubic(prog(G, 0.6, 2.2));
  glow(g, mx, my, lerp(40, 110, mapA) * born, P.gold, 0.6 * born); glow(g, mx, my, 16 * born, '#fff6e2', 0.95 * born);
  label(g, 'MAKKAH', mx, my + 70, outCubic(prog(G, T.makkahLabel, T.makkahLabel + 1)), 30);
  // the title rises in, holds, and lifts away as the map arrives
  const tin = outCubic(prog(G, T.titleIn, T.titleIn + 1.6)), tout = inOutCubic(prog(G, T.titleOut, T.titleOut + 1.1));
  const a = tin * (1 - tout), dy = 26 * (1 - tin) - 60 * tout;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = P.ivory; g.font = '700 200px Amiri';
  g.shadowColor = 'rgba(236,201,135,0.35)'; g.shadowBlur = 40 * SCALE; g.fillText('الهجرة', W / 2, 800 + dy); g.restore();
  label(g, 'HIJRAH', W / 2, 905 + dy, outCubic(prog(G, T.titleIn + 0.7, T.titleIn + 2.0)) * (1 - tout), 38, 'center', P.gold, 0.5);
  label(g, '622 M', W / 2, 965 + dy, outCubic(prog(G, T.titleIn + 1.1, T.titleIn + 2.3)) * (1 - tout) * 0.8, 26, 'center', P.ivory, 0.4);
}
function shot2(g, G) {                                       // the plot closes in on Makkah, then the release
  const cam = camera(G); drawMap(g, G, cam); vignette(g, 0.6);
  const [mx, my] = scr(cam, PT.makkah), rel = prog(G, T.release, T.release + 1.8);
  for (let i = 0; i < 12; i++) {
    const s = outCubic(prog(G, T.embersIn + i * 0.09, T.embersIn + 1.2 + i * 0.09));
    const close = inOutCubic(prog(G, T.embersIn + 0.6, T.embersClose)), back = outCubic(rel);
    const r = lerp(lerp(460, 190, close), 330, back) + 18 * Math.sin(i * 2.1), ang = i / 12 * 6.283 + 0.2 + 0.05 * Math.sin(G * 0.5 + i);
    const fl = 0.7 + 0.3 * vnoise(G * 6 + i * 9, 3), a = s * lerp(1, 0.18, back) * fl;
    const x = mx + r * Math.cos(ang), y = my + r * Math.sin(ang) * 0.92;
    glow(g, x, y, 60, P.ember, 0.4 * a); glow(g, x, y, 7, '#ffcf9e', 0.9 * a);
  }
  // permission: a gold ring breathes out from the city
  if (rel > 0 && rel < 1) { g.save(); g.strokeStyle = rgba(P.gold, 0.5 * (1 - rel)); g.lineWidth = 3; g.beginPath(); g.arc(mx, my, lerp(30, 620, outQuart(rel)), 0, 6.283); g.stroke(); g.restore(); }
  glow(g, mx, my, 150, P.gold, 0.35 + 0.2 * rel); glow(g, mx, my, 22, '#fff6e2', 0.95);
  label(g, 'MAKKAH', mx, my + 80, 1, 30);
}
function shot3(g, G) {                                       // leaving by night, south to the cave, three nights
  const cam = camera(G); drawMap(g, G, cam); vignette(g, 0.62);
  const [mx, my] = scr(cam, PT.makkah), [tx, ty] = scr(cam, PT.thawr);
  glow(g, mx, my, 120, P.gold, 0.25);
  label(g, 'MAKKAH', mx - 40, my - 70, 1 - smooth(T.leave + 1.5, T.leave + 2.5, G) * 0.5, 28);
  drawRoute(g, G, cam);
  label(g, 'GUA TSUR', tx, ty + 80, outCubic(prog(G, T.thawrLabel, T.thawrLabel + 1)), 30, 'center', P.gold);
  T.moons.forEach((t0, i) => { const k = outCubic(prog(G, t0, t0 + 0.8)); crescent(g, 430 + i * 110, 430 - 18 * (1 - k), 22, k * 0.95); });
}
function shot4(g, G) { const push = lerp(1.0, 1.07, inOutSine(prog(G, T.S[3], T.S[5]))); drawCave(g, G, push); vignette(g, 0.4); }
function shot5(g, G) { shot4(g, G); drawVerse(g, G); }
function shot6(g, G) {                                       // the long coastal road north; night becomes dawn
  const cam = camera(G); drawMap(g, G, cam); vignette(g, 0.5);
  drawPlaces(g, G, cam, [['', 'makkah', 0.8], ['', 'madinah', 0.25 + 0.5 * smooth(42, 45, G)]]);
  drawRoute(g, G, cam);
  const a = outCubic(prog(G, T.distLabel, T.distLabel + 1)) * (1 - smooth(T.distOut, T.distOut + 0.5, G));
  const [qx, qy] = scr(cam, at(GEO.B, GEO.Lq * 0.55));
  label(g, '± 400 KM', qx + 200, qy, a, 40, 'center', P.gold);
  label(g, 'rute perkiraan', qx + 200, qy + 50, a * 0.75, 28, 'center', P.ivory, 0.08);
}
function shot7(g, G) {                                       // Quba at dawn, then Yatsrib becomes Madinah
  const cam = camera(G); drawMap(g, G, cam); vignette(g, 0.35);
  drawRoute(g, G, cam);
  const [qx, qy] = scr(cam, PT.quba), [dx, dy] = scr(cam, PT.madinah);
  const qk = inOutCubic(prog(G, T.quba, T.quba + 1.5));
  glow(g, qx, qy, 140 * qk, '#fff1d2', 0.35 * qk);
  const qd = 1 - 0.55 * inOutSine(prog(G, T.madinah - 0.6, T.madinah + 0.8));
  star8(g, qx, qy, 46, qk, '#fff3dc', 3, 0.95 * qd); star8(g, qx, qy, 66, inOutCubic(prog(G, T.quba + 0.4, T.quba + 2.0)), P.gold, 2, 0.6 * qd);
  label(g, 'QUBA', qx, qy + 100, outCubic(prog(G, T.qubaLabel, T.qubaLabel + 1)), 30);
  const mk = inOutCubic(prog(G, T.madinah - 0.4, T.madinah + 1.4)), ya = outCubic(prog(G, T.yatsrib, T.yatsrib + 0.9));
  glow(g, dx, dy, 260 * Math.max(mk, 0.01), '#fff1d2', 0.45 * mk);
  star8(g, dx, dy, 56, mk, '#fff3dc', 3, 0.95); star8(g, dx, dy, 86, inOutCubic(prog(G, T.madinah, T.madinah + 1.8)), P.gold, 2.4, 0.7);
  g.save(); g.translate(dx, dy); g.rotate(Math.PI / 8); g.translate(-dx, -dy); star8(g, dx, dy, 86, inOutCubic(prog(G, T.madinah + 0.3, T.madinah + 2.1)), P.gold, 2, 0.45); g.restore();
  const sw = inOutSine(prog(G, T.madinah, T.madinah + 0.8));
  label(g, 'YATSRIB', dx, dy - 150 - 14 * sw, ya * (1 - sw), 34);
  label(g, 'MADINAH', dx, dy - 150 + 14 * (1 - sw), sw, 40, 'center', '#fff6e4');
}
function shot8(g, G) {                                       // the whole road, and what it means
  const cam = camera(G); drawMap(g, G, cam); vignette(g, 0.3);
  const top = g.createLinearGradient(0, 0, 0, 900); top.addColorStop(0, 'rgba(10,20,26,0.55)'); top.addColorStop(1, 'rgba(10,20,26,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 900);
  drawRoute(g, G, cam);
  drawPlaces(g, G, cam, [['', 'makkah', 0.9], ['', 'madinah', 0.9]]);
  const [dx, dy] = scr(cam, PT.madinah); star8(g, dx, dy, 22, 1, '#fff3dc', 2, 0.9);
  const a1 = outCubic(prog(G, T.endTitle, T.endTitle + 1.4)), a2 = outCubic(prog(G, T.endLine, T.endLine + 1.2)), a3 = outCubic(prog(G, T.endDate, T.endDate + 1));
  g.save(); g.globalAlpha = a1; g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#fff6e4'; g.font = '700 150px Amiri';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 30 * SCALE; g.fillText('الهجرة', W / 2, 330 + 20 * (1 - a1)); g.restore();
  label(g, 'HIJRAH', W / 2, 420 + 12 * (1 - a1), a1, 36, 'center', '#fff6e4', 0.5);
  g.save(); g.globalAlpha = a2; g.textAlign = 'center'; g.fillStyle = '#fff6e4'; g.font = 'italic 400 46px Newsreader';
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16 * SCALE; g.fillText('Dari ketakutan, menuju harapan.', W / 2, 505 + 12 * (1 - a2)); g.restore();
  label(g, '1 H  ·  622 M', W / 2, 575, a3 * 0.9, 26, 'center', '#fff6e4', 0.4);
}
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8];

// ---------------------------------------------------------------- page setup
export function setup(n) {
  const params = new URLSearchParams(location.search);
  SCALE = parseFloat(params.get('scale') || '1');
  const cv = document.querySelector('#c'), g = cv.getContext('2d');
  cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE);
  const start = T.S[n - 1], total = +(T.S[n] - start).toFixed(3);
  const render = t => {
    const G = start + t;
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    SHOTS[n - 1](g, G);
    grain(g, G);
  };
  window.TOTAL = total;
  window.EVENTS = EVENTS.filter(e => e.t >= start && e.t < T.S[n]).map(e => ({ name: e.name, t: +(e.t - start).toFixed(3) }));
  window.renderAt = render;
  const FONTS = [['700 100px Amiri', 'الهجرة'], ['600 30px Newsreader', 'A'], ['italic 400 50px Newsreader', 'A']];
  window.ready = Promise.all(FONTS.map(([f, s]) => document.fonts.load(f, s).then(faces => { if (!faces.length) throw new Error(`font not loaded: ${f}`); })))
    .then(() => {
      if (!GEO) { buildGeo(); buildTextures(); }
      if (params.has('t') || window.top !== window) render(parseFloat(params.get('t') || '0'));
      else requestAnimationFrame(function loop(ms) { render((ms / 1000) % total); requestAnimationFrame(loop); });
      return true;
    });
}
