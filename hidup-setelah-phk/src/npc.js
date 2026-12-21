// Neighbours with their own day. Each has a timetable of places; they walk the gang between them,
// run for cover when it rains, and everybody ends up at the warung when the power goes out.
import * as THREE from 'three';
import { Toon, CAST, K } from './chars.js';
import { Batch, P, make } from './geo.js';
import { PI, TAU, clamp, pick, rand, damp } from './util.js';
import { snd } from './audio.js';
import { ui } from './ui.js';

const LANE = .3;
// x,z, facing, pose, via = points between the lane and the spot, y = floor height, hide = goes indoors, roof = dry
export const SPOT = {
  counter: { x: 3, z: -5.35, y: .12, r: 0, via: [[3.6, LANE], [3.6, -2.85], [-.35, -2.85], [-.35, -5.35]], roof: 1 }, sapu: { x: 4, z: -.7, r: .4, pose: 'sweep', via: [[4, LANE]] }, tiniTidur: { x: 1.4, z: -6.6, via: [[3.6, LANE], [3.6, -2.85], [-.35, -2.85], [-.35, -5.35]], hide: 1, roof: 1 },
  rtRumah: { x: 14.4, z: -5.7, via: [[14.4, LANE], [14.4, -4.6]], hide: 1, roof: 1 }, rtSiram: { x: 16.6, z: -3.5, r: .7, pose: 'water', via: [[16.6, LANE]] }, keliling: { loop: [[-20, .5], [21, .5]], x: 0, z: .5, umb: 1 }, catur1: { x: 22, z: -2.75, y: .74, r: PI / 2 - .35, pose: 'chess', via: [[22, LANE], [22, -1]], roof: 1 }, catur2: { x: 24, z: -2.75, y: .74, r: -PI / 2 + .35, pose: 'chess', via: [[22.8, LANE], [23.6, -1]], roof: 1 },
  ngopi1: { x: 0, z: -1.12, y: .42, r: .15, pose: 'sit', via: [[0, LANE], [0, -.6]], roof: .5 }, ngopi2: { x: 1.15, z: -1.12, y: .42, r: -.15, pose: 'sit', via: [[1.15, LANE], [1.15, -.6]], roof: .5 }, jajan: { x: 5.1, z: -2.85, r: PI - .5, via: [[5.1, LANE]], roof: 1 }, gosip: { x: 4.3, z: -2.7, r: PI + .2, pose: 'hips', via: [[4.3, LANE]], roof: 1 },
  pangkalan: { x: -10.7, z: 2.3, y: .37, r: 0, pose: 'sit', via: [[-12.9, LANE], [-12.6, 3], [-10.7, 3]], roof: 1 }, narik: { x: -7.4, z: 3, via: [[-7.4, LANE]], hide: 1, motor: 1 }, gangDalam: { x: -3.4, z: -10, via: [[-3.4, LANE]], hide: 1, roof: 1 },
  sariKamar: { x: -15.4, z: -4.7, via: [[-15.4, LANE]], hide: 1, roof: 1 }, jemur: { x: -14.2, z: -2.6, r: .5, pose: 'water', via: [[-14.2, LANE]] }, teras: { x: -16.4, z: -4, y: .12, r: .3, pose: 'phone', via: [[-16.4, LANE]], roof: 1 }, halte: { x: -23.6, z: 2.35, y: .37, r: 0, pose: 'sit', via: [[-22.2, LANE], [-22.2, 3], [-23.6, 3]] }, pergi: { x: -26, z: 3, via: [[-22, LANE], [-22, 3]], hide: 1 },
  layangan: { x: 17.5, z: 1.4, r: .3, pose: 'kite', via: [[17.5, LANE]], kid: 1 }, kejarAyam: { loop: [[13, 1.6], [19.5, 1.2], [16, .3], [20.5, 2]], x: 16, z: 1, kid: 1, sp: 2.6 },
  pagar: { x: -8.7, z: -3.95, r: .1, pose: 'hips', via: [[-5.75, LANE], [-5.8, -3.9]] }, sebelahRumah: { x: -7.4, z: -6, via: [[-5.75, LANE], [-5.8, -3.9], [-7.4, -4.6]], hide: 1, roof: 1 }, lari: { loop: [[-25, 1.1], [26, 1.1]], x: -25, z: 1.1, sp: 4.6, umb: 1 },
  k1: { x: 1.9, z: -2.7, r: PI - .2, via: [[1.9, LANE]], roof: 1 }, k2: { x: 5.6, z: -2.9, r: -2.2, via: [[5.6, LANE]], roof: 1 }, k3: { x: -.3, z: -2.9, r: 2.2, via: [[-.3, LANE]], roof: 1 }, k4: { x: 6.4, z: -2.3, r: -1.9, via: [[6.4, LANE]], roof: 1 }, k5: { x: 4.8, z: -1.9, r: -2.6, via: [[4.8, LANE]], roof: 1 },
  bakti1: { x: -6, z: .9, r: .4, pose: 'sweep', via: [] }, bakti2: { x: -1.5, z: 1.2, r: -.4, pose: 'sweep', via: [] }, bakti3: { x: 1.8, z: .6, r: .2, pose: 'hips', via: [] }, bakti4: { x: -9.5, z: .8, r: .5, pose: 'sweep', via: [] },
};
const RT = [[0, 'rtRumah'], [6, 'rtSiram'], [7.5, 'keliling'], [9.5, 'catur1'], [12, 'ngopi1'], [13, 'rtRumah'], [15, 'keliling'], [17, 'rtSiram'], [18.5, 'catur1'], [22, 'rtRumah']];
export const PLAN = {
  tini: { d: [[0, 'tiniTidur'], [5, 'sapu'], [6.4, 'counter'], [13.4, 'ngopi2'], [14.2, 'counter'], [21.7, 'tiniTidur']] }, rt: { d: RT },
  yono: { d: [[0, 'gangDalam'], [6, 'ngopi2'], [7.4, 'pangkalan'], [11, 'narik'], [12.8, 'pangkalan'], [17.4, 'ngopi1'], [18.8, 'catur2'], [21.8, 'gangDalam']] },
  sari: { d: [[0, 'pergi'], [6.6, 'teras'], [7.6, 'sariKamar'], [14, 'jemur'], [15.6, 'teras'], [16.8, 'jajan'], [18, 'halte'], [18.9, 'pergi']] },
  dito: { d: [[0, 'gangDalam'], [6.2, 'jajan'], [6.8, 'pergi'], [12.2, 'jajan'], [13, 'layangan'], [15.4, 'kejarAyam'], [17.6, 'gangDalam'], [18.4, 'jajan'], [19.3, 'gangDalam']], 6: 1, 7: 1, w: [[0, 'gangDalam'], [6.5, 'kejarAyam'], [9.5, 'jajan'], [10.2, 'layangan'], [15.4, 'kejarAyam'], [17.6, 'jajan'], [19.3, 'gangDalam']] },
  sebelah: { d: [[0, 'sebelahRumah'], [6, 'pagar'], [9.3, 'gosip'], [11, 'sebelahRumah'], [14.8, 'pagar'], [17.6, 'gosip'], [19, 'sebelahRumah']] }, nenek: { d: [[0, 'gangDalam'], [5.6, 'lari'], [8.4, 'gangDalam'], [16, 'lari'], [17.5, 'gangDalam']] },
};
const SHELTER = { rt: 'k5', yono: 'pangkalan', sari: 'teras', sebelah: 'sebelahRumah', tini: 'counter' }, GATHER = { tini: 'counter', rt: 'k1', yono: 'k2', sari: 'k3', dito: 'k5', sebelah: 'k4', nenek: 'ngopi2' };

export class NPC {
  constructor(key, G) {
    this.k = key; this.G = G; this.toon = new Toon(CAST[key]); this.g = this.toon.g; G.scene.add(this.g); this.path = []; this.place = null; this.hid = false; this.bk = rand(3, 9); this.freeze = 0; this.li = 0; this.y = 0;
    this.umb = make((b) => { b.cone([P.RED, P.TEAL, P.BLUE, P.PURPLE][key.length % 4], .78, .42, 0, 1.0, 0, { seg: 10 }); b.cyl(P.INK, .02, .02, 1.1, 0, 0, 0, { seg: 6, ol: .3 }); }); this.umb.visible = false; this.toon.in.add(this.umb); this.umb.position.set(.33, .72, .33);
    if (key === 'tini' || key === 'rt' || key === 'yono' || key === 'sebelah') { this.broom = make((b) => { b.cyl(P.WOOD, .022, .022, 1.35, 0, .16, 0, { seg: 6, ol: .5 }); b.cone(0xE0B45A, .17, .42, 0, -.1, 0, { dz: .6, seg: 8 }); }); this.broom.visible = false; this.toon.in.add(this.broom); }
    if (key === 'rt') { this.can = make((b) => { b.cyl(P.TEAL, .14, .16, .26, 0, 0, 0, { seg: 10 }); b.tube(P.TEAL, [[0, .08, .12], [0, .3, .42]], .03); }); this.can.visible = false; this.toon.in.add(this.can); }
    if (key === 'dito') { this.kite = new THREE.Group(); this.kite.add(make((b) => { b.ext(P.RED, [[0, .8], [.6, .1], [0, -.7], [-.6, .1]], .03); b.ext(P.YEL, [[0, .8], [.6, .1], [0, .1]], .05); for (let i = 0; i < 4; i++) b.box(i % 2 ? P.YEL : P.TEAL, .2, .12, .02, Math.sin(i) * .1, -1 - i * .3, 0); })); G.W.town.add(this.kite); const lg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)); this.string = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: P.INK })); this.string.frustumCulled = false; G.W.town.add(this.string); }
  }
  want() {
    const G = this.G, h = G.S.t / 60, d = G.S.day, p = PLAN[this.k]; if (this.force) return this.force; if (G.env.black && h > 18.4 && h < 21.6) return GATHER[this.k];
    if (d === 5 && h >= 7 && h < 9.6 && !(G.S.f.bakti)) return { rt: 'bakti3', yono: 'bakti1', sebelah: 'bakti4', tini: h < 7.6 ? 'sapu' : 'counter' }[this.k] || this.sched(p, h, d); let s = this.sched(p, h, d);
    if (G.env.rainTo > .3 && !SPOT[s].roof && !SPOT[s].hide && !SPOT[s].umb && this.k !== 'dito') s = SHELTER[this.k] || s; return s;
  }
  sched(p, h, d) { const L = p[d] && p.w ? p.w : p.d; let r = L[0][1]; for (const [t, s] of L) if (h >= t) r = s; return r; }
  head(up = 2.15) { return new THREE.Vector3(this.g.position.x, this.g.position.y + up * (this.toon.s.scale || 1), this.g.position.z); }
  go(name) { const a = this.place && SPOT[this.place], b = SPOT[name], p = this.g.position; this.path = []; const vis = !this.hid; if (vis) { if (a && !a.loop && a.via && !this.moving) for (const q of a.via.slice().reverse()) this.path.push(q); else this.path.push([p.x, LANE]); } else if (a?.via) for (const q of a.via.slice().reverse()) this.path.push(q); const f = b.loop ? b.loop[0] : (b.via?.[0] || [b.x, LANE]); this.path.push([f[0], LANE]); for (const q of b.via || []) this.path.push(q); if (!b.loop) this.path.push([b.x, b.z]); this.place = name; this.li = 0; this.moving = true; this.hid = false; this.toon.pose = 'idle'; }
  snap() { const n = this.want(), s = SPOT[n]; this.place = n; this.path = []; this.moving = false; const p = this.g.position; if (s.loop) { this.li = Math.floor(Math.random() * s.loop.length); p.set(rand(-8, 18), 0, s.z); } else { p.set(s.x, s.y || 0, s.z); this.g.rotation.y = s.r || 0; } this.hid = !!s.hide; }
  update(dt) {
    if (this.cut) { const c = this.cut, q = this.toon; this.g.visible = !c.off && this.G.W.town.visible; q.pose = c.pose; q.spd = 0; q.tweak = null; this.umb.visible = false; if (this.broom) this.broom.visible = false; if (this.can) this.can.visible = false; if (this.kite) this.kite.visible = this.string.visible = false; if (this.g.visible) q.update(dt); this.place = null; return; }
    const G = this.G, T = this.toon, p = this.g.position, talk = G.talkTo === this, w = this.want(); if (w !== this.place && !talk) this.go(w); const s = SPOT[this.place]; let sp = 0;
    if (this.k === 'yono') G.W.pmotor.visible = !(this.place === 'narik' && this.hid) && !G.ojekOut;
    const rush = G.env.rain > .35 && !s.umb && !s.kid ? 1.7 : 1, base = (s.sp || (this.k === 'dito' ? 2.1 : 1.75)) * rush;
    if (!talk && this.freeze <= 0) {
      if (this.moving) { const q = this.path[0]; if (q) { sp = this.step(q, base, dt); if (sp === 0) { this.path.shift(); sp = base; } } else { this.moving = false; if (!s.loop) { this.hid = !!s.hide; } } } else if (s.loop) { const q = s.loop[this.li % s.loop.length]; const near = Math.hypot(G.fudu.g.position.x - p.x, G.fudu.g.position.z - p.z) < 1.1 && this.k !== 'nenek'; if (!near) { sp = this.step(q, base, dt); if (sp === 0) { this.li++; sp = base; } } }
      else { T.turn(s.r || 0, dt, 6); p.x = damp(p.x, s.x, 8, dt); p.z = damp(p.z, s.z, 8, dt); }
    } else this.freeze -= dt;
    const ty = !this.moving && !s.loop ? s.y || 0 : this.k === 'tini' && p.z < -2 ? .12 : 0; p.y = damp(p.y, ty, 10, dt); T.spd = sp; const still = sp === 0;
    let pose = 'idle'; if (still && s.pose) pose = s.pose; const seat = pose === 'sit' || pose === 'chess'; if (talk && !seat) pose = 'idle'; if (this.pose) pose = this.pose; const wet = G.env.rain > .25 && !(s.roof && still) && this.k !== 'dito'; if (wet && !seat) pose = 'umbrella'; this.umb.visible = wet && !seat; T.pose = pose; if (this.place === 'ngopi1' || this.place === 'ngopi2') { T.tweak = still && !talk ? (o, t) => { o.R = [70, 250 + Math.max(0, Math.sin(t * .8) - .5) * 160, 128]; } : null; } else if (T.tweak) T.tweak = null;
    if (this.broom) { this.broom.visible = pose === 'sweep'; if (this.broom.visible) { const a = T.c.L, b = T.c.R; this.broom.position.set((a[0] * .35 + b[0] * .65) * K, .05, 140 * K); this.broom.rotation.z = (a[0] - b[0]) * .0016 + .1; this.broom.rotation.x = -.1; if (Math.sin(T.t * 4.2) > .98 && this.near < 7) snd.fx('sweep'); } } if (this.can) { this.can.visible = pose === 'water'; if (this.can.visible) { const b = T.c.R; this.can.position.set(b[0] * K, (b[1] - 70) * K, (b[2] + 20) * K); this.can.rotation.x = .5; } }
    if (this.kite) { const on = this.place === 'layangan' && !this.moving && G.env.rain < .2 && G.W.town.visible; this.kite.visible = this.string.visible = on; if (on) { const t = T.t; this.kite.position.set(p.x - 3 + Math.sin(t * .5) * 1.6, 7.6 + Math.sin(t * .8) * .7, -5.5); this.kite.rotation.z = Math.sin(t * .9) * .4; const a = this.string.geometry.attributes.position; a.setXYZ(0, p.x + .15, 1.0, p.z + .2); a.setXYZ(1, this.kite.position.x, this.kite.position.y, this.kite.position.z); a.needsUpdate = true; } }
    if (talk) T.turn(this.faceTo, dt, 7); this.g.visible = !this.hid && G.W.town.visible && !this.away && (talk || !G.blocks(p.x, p.z)); if (this.g.visible) T.update(dt);
    // ambient chatter
    this.near = Math.hypot(G.fudu.g.position.x - p.x, G.fudu.g.position.z - p.z); this.bk -= dt; if (this.bk <= 0) { this.bk = rand(11, 22); if (this.g.visible && this.near < 7.5 && G.mode === 'world' && G.W.where === 'town') { const L = G.story.bark(this.k, G); if (L) ui.bark(this.k, pick(L), () => this.g.visible && this.head()); } }
  }
  step(q, v, dt) { const p = this.g.position, dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); if (d < .1) return 0; const m = Math.min(d, v * dt); p.x += dx / d * m; p.z += dz / d * m; this.toon.turn(Math.atan2(dx, dz), dt, 9); return v; }
}
void TAU; void clamp;
