// Smooth-shape toolkit. Points are [x, y] (smooth) or [x, y, 1] (sharp corner).
const f = (n) => n.toFixed(2);
export const spline = (P, closed = true, k = 1) => {
  const n = P.length, at = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), seg = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const tan = (p, q, r) => { const l1 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, l2 = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; const x = (q[0] - p[0]) / l1 * l2 + (r[0] - q[0]) / l2 * l1, y = (q[1] - p[1]) / l1 * l2 + (r[1] - q[1]) / l2 * l1; const m = l1 + l2; return [x / m, y / m]; };
    const t1 = b[2] ? [(c[0] - b[0]) / seg, (c[1] - b[1]) / seg] : tan(a, b, c), t2 = c[2] ? [(c[0] - b[0]) / seg, (c[1] - b[1]) / seg] : tan(b, c, e), h = seg / 3 * k;
    d += ` C ${f(b[0] + t1[0] * h)} ${f(b[1] + t1[1] * h)} ${f(c[0] - t2[0] * h)} ${f(c[1] - t2[1] * h)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (closed ? ' Z' : '');
};
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/* tapered limb: J = [[x, y, radius], ...]. Returns one clean outline with rounded ends. */
export const limb = (J, {grow = 0, dx = 0, dy = 0, caps = [1, 1], N = 14} = {}) => {
  const n = J.length, g = (i) => J[Math.max(0, Math.min(n - 1, i))], C = [];
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < N; s++) { const t = s / N; C.push([0, 1, 2].map((q) => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], t))); }
  C.push(J[n - 1].slice(0, 3));
  const L = [], R = [];
  C.forEach(([x, y, r], i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(C.length - 1, i + 1)]; let tx = q[0] - p[0], ty = q[1] - p[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const w = r + grow; L.push([x + ty * w + dx, y - tx * w + dy]); R.push([x - ty * w + dx, y + tx * w + dy]); });
  const cap = (c, prev, on, end) => { if (!on) return []; const a0 = Math.atan2(c[1] - prev[1], c[0] - prev[0]), w = c[2] + grow, o = []; for (let i = 1; i < 12; i++) { const a = a0 - Math.PI / 2 + Math.PI * i / 12; o.push([c[0] + Math.cos(a) * w + dx, c[1] + Math.sin(a) * w + dy]); } return o; };
  const e = cap(C[C.length - 1], C[C.length - 2], caps[1]), b = cap(C[0], C[1], caps[0]);
  return 'M ' + [...L, ...e, ...R.reverse(), ...b].map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ') + ' Z';
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpJ = (A, B, t) => A.map((p, i) => p.map((v, q) => lerp(v, B[i][q], t)));
