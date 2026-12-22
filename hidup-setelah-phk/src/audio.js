// Everything you hear is synthesised here. pluck / bass / pad / kick / sweep and the main tune are ports of
// the kit's audio_id.py, rendered once into small buffers and then sequenced live.
import { clamp, lerp, rand, pick } from './util.js';
const R = 24000, hz = (m) => 440 * 2 ** ((m - 69) / 12), S = Math.sin, E = Math.exp, T2 = Math.PI * 2, _ = null;
const CH = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]];
const MEL = [76, _, 79, 76, _, 74, 72, _, 76, _, 72, 69, _, 72, 74, _, 77, _, 81, 77, _, 76, 74, _, 79, _, 78, 79, _, 83, 79, _];
const MEL2 = [72, 74, 76, _, 79, _, 76, _, 81, _, 79, 76, _, 72, _, 74, 77, _, 77, 76, 74, _, 72, _, 74, 76, 74, _, 71, _, 67, _];
const NIGHT = [_, _, 76, _, _, _, 72, _, _, 74, _, _, 69, _, _, _, _, _, 77, _, 76, _, 72, _, _, 71, _, 74, _, _, 67, _];
const SOFT = [72, _, _, 76, _, _, 79, _, 76, _, _, 72, _, _, 69, _, 69, _, _, 72, _, _, 77, _, 74, _, _, 71, _, _, 67, _];
const DUT = [76, 76, _, 74, 76, _, 79, _, 76, 74, 72, _, 74, _, 69, _, 72, 72, _, 69, 72, _, 77, _, 74, 76, 74, _, 71, _, 74, _];
const DCH = [[57, 60, 64], [57, 60, 64], [65, 69, 72], [64, 68, 71]];
// jalan = sunset drive, the one on the bike radio and the title
const JCH = [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 72, 76]];
const JAL = [84, _, _, 81, _, 79, _, _, 83, _, _, 79, _, 76, _, _, 79, _, _, 76, _, 74, 76, _, 72, _, _, _, 76, _, 79, _], JAL2 = [81, _, 84, _, _, 81, 79, _, 83, _, 86, _, _, 83, 79, _, 79, _, 83, _, _, 79, 76, _, 76, _, 72, 74, 76, _, _, _];
const SONGS = {
  jalan: { bpm: 106, ch: JCH, mel: [...JAL, ...JAL.map((n) => n), ...JAL2, ...JAL], drum: .9, syn: 1, pulse: 1, pad: .7, g: .72 }, santai: { bpm: 84, ch: JCH, mel: [...JAL2.map((n, i) => (i % 3 === 1 ? _ : n && n - 12)), ...JAL.map((n) => n && n - 12)], drum: .35, syn: .5, pulse: .5, pad: .9, g: .6 },
  judul: { bpm: 96, ch: JCH, mel: [...JAL, ...JAL2, ...JAL, ...JAL2.map((n) => n && n - 12)], drum: .7, syn: 1, pulse: 1, pad: .9, g: .75 }, siang: { bpm: 100, ch: CH, mel: [...MEL2, ...MEL, ...SOFT], drum: .55, g: .6 },
  sore: { bpm: 88, ch: CH, mel: [...SOFT, ...MEL2], drum: .3, pad: .6, g: .55 }, malam: { bpm: 72, ch: CH, mel: [...NIGHT, ...SOFT], drum: 0, pad: 1, g: .5 },
  hujan: { bpm: 66, ch: [[57, 60, 64], [65, 69, 72], [60, 64, 67], [55, 59, 62]], mel: [...NIGHT, ...NIGHT], drum: 0, pad: 1.1, g: .5 }, sedih: { bpm: 60, ch: [[57, 60, 64], [53, 57, 60]], mel: [69, _, _, _, 64, _, _, _, 60, _, _, _, 57, _, 62, _], drum: 0, pad: 1, g: .55 },
  interview: { bpm: 112, ch: [[57, 60, 64], [57, 60, 64], [58, 62, 65], [57, 60, 64]], mel: [_, 60, _, 64, _, 67, _, 64], drum: .5, tick: 1, g: .55 }, ojek: { bpm: 142, ch: DCH, mel: [...DUT, ...DUT.map((n) => n && n + (n === 71 ? 1 : 0))], drum: 1, dut: 1, g: .75 },
  gorengan: { bpm: 126, ch: CH, mel: [...MEL2, ...MEL], drum: 1, dut: .6, g: .7 }, hangat: { bpm: 80, ch: CH, mel: [...SOFT, ...MEL2.map((n, i) => (i % 2 ? _ : n))], drum: .15, pad: 1, g: .65 }, menang: { bpm: 124, ch: CH, mel: [...MEL2, ...MEL], drum: 1, g: .85 },
};
const VO = { fudu: [190, 'triangle'], tini: [300, 'triangle'], rt: [120, 'sawtooth'], yono: [155, 'square'], sari: [330, 'sine'], dito: [460, 'square'], sebelah: [350, 'sawtooth'], nenek: [390, 'triangle'], hrd: [270, 'square'], ibu: [285, 'sine'], bird: [1700, 'sine'], narator: [240, 'sine'] };

class Sound {
  constructor() { this.ctx = null; this.on = true; this.b = {}; this.loops = {}; this.song = null; this.want = null; this.moodF = 1; }
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); } catch { return; }
    const c = this.ctx; this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; this.master.connect(cp); cp.connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = .55; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.mus.connect(this.lp); this.lp.connect(this.master); this.sfx = c.createGain(); this.sfx.gain.value = .75; this.sfx.connect(this.master);
    this.timer = setInterval(() => this.pump(), 60); if (this.want) this.music(this.want);
  }
  toggle(v) { this.on = v ?? !this.on; if (this.ctx) this.master.gain.setTargetAtTime(this.on ? .8 : 0, this.ctx.currentTime, .05); return this.on; }
  hush(v) { if (this.ctx) this.master.gain.setTargetAtTime(v || !this.on ? 0 : .8, this.ctx.currentTime, .08); }
  // -- buffers
  buf(k, d, f) { if (this.b[k]) return this.b[k]; const n = Math.floor(d * R), b = this.ctx.createBuffer(1, n, R), a = b.getChannelData(0); f(a, n); return (this.b[k] = b); }
  fn(k, d, f) { return this.buf(k, d, (a, n) => { for (let i = 0; i < n; i++) a[i] = f(i / R, d); }); }
  pluck(m, d = .5) { const f = hz(m); return this.fn(`p${m},${d}`, d, (t) => (S(T2 * f * t) + .45 * S(2 * T2 * f * t) * E(-t * 8) + .2 * S(4 * T2 * f * t) * E(-t * 18)) * E(-t * (3.5 / d)) * Math.min(1, t * 400)); }
  pad(m, d) { const f = hz(m); return this.fn(`d${m},${d.toFixed(2)}`, d, (t) => (S(T2 * f * t) + .4 * S(T2 * f * 1.004 * t) + .2 * S(2 * T2 * f * t)) * Math.min(1, t / .5) * Math.min(1, (d - t) / .5)); }
  syn(m, d = .7) { const f = hz(m); return this.fn(`y${m},${d}`, d, (t) => { let v = 0; for (let k = 1; k < 7; k++) v += (S(T2 * f * k * t) + S(T2 * f * k * 1.006 * t + 1)) / k * E(-t * k * 1.6); return v * .42 * E(-t * 2.6 / d) * Math.min(1, t * 90) * Math.min(1, (d - t) * 20) * (1 + .15 * S(T2 * 5.2 * t)); }); }
  bass(m) { const f = hz(m); return this.fn('b' + m, .35, (t) => S(T2 * f * t) * E(-t * 6) * Math.min(1, t * 300)); }
  noise(d, k, lp = 1) { return this.buf(`n${d},${k},${lp}`, d, (a, n) => { let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) / lp; a[i] = y * E(-i / R * k) * (1 + lp * .16); } }); }
  kick() { return this.fn('k', .2, (t) => S(T2 * (45 * t + 6 * (1 - E(-t * 30)))) * E(-t * 16)); }
  sweep(a, b, d, k = 0) { return this.buf(`s${a},${b},${d},${k}`, d, (o, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / R; p += a * (b / a) ** (t / d) / R; o[i] = S(T2 * p) * E(-t * k) * Math.min(1, (d - t) * 60); } }); }
  play(b, g = .3, t = 0, bus, rate = 1) { if (!this.ctx) return; const s = this.ctx.createBufferSource(), v = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.value = g; s.connect(v); v.connect(bus || this.sfx); s.start(Math.max(this.ctx.currentTime, t || this.ctx.currentTime)); return s; }
  // -- sequencer
  music(n) { this.want = n; if (!this.ctx || this.song === n) return; const first = !this.song; this.song = n; this.step = 0; this.next = this.ctx.currentTime + (first ? .08 : .5); const g = this.mus.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .12); g.setTargetAtTime(.8 * ({ sore: 1.6, malam: 1.6, hujan: 1.6, sedih: 1.6, hangat: 1.3, interview: 1.2 }[n] || 1), t + .45, .1); }
  mood(m) { const f = clamp((m - 8) / 45); if (Math.abs(f - this.moodF) < .02 || !this.ctx) return; this.moodF = f; this.lp.frequency.setTargetAtTime(lerp(650, 9000, f * f), this.ctx.currentTime, .6); }
  pump() {
    const c = this.ctx, s = SONGS[this.song]; if (!s || c.state !== 'running' || document.hidden) { if (c) this.next = Math.max(this.next || 0, c.currentTime + .1); return; }
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const e8 = 30 / s.bpm, M = this.mus, P = (b, g, t, r) => this.play(b, g * s.g, t, M, r);
    while (this.next < c.currentTime + .22) {
      const i = this.step++, t = this.next, ch = s.ch[Math.floor(i / 8) % s.ch.length], d = s.drum; this.next += e8;
      if (i % 4 === 0) { if (d) P(this.kick(), .5 * d, t); P(this.bass(ch[0] - 24 + (i % 8 === 4 ? 7 : 0)), s.pad ? .22 : .38, t); }
      if (i % 4 === 2 && d) { P(this.noise(.07, 60), .09 * d, t); for (const n of ch) P(this.pluck(n, .25), .09 * Math.max(d, .5), t); }
      if (s.pulse && i % 2 === 1) P(this.bass(ch[0] - 24 + (i % 8 === 7 ? 12 : 0)), .24 * s.pulse, t); if (s.syn && i % 4 === 2 && d > .4) P(this.noise(.16, 22, 1), .1 * d, t);
      if (d > .4) P(this.noise(.03, 150), .05 * d, t); if (s.tick) P(this.sweep(i % 2 ? 1500 : 1900, 900, .03, 20), .12, t);
      if (s.pad && i % 8 === 0) for (const n of ch) P(this.pad(n - (n > 66 ? 12 : 0), e8 * 9), .055 * s.pad, t);
      if (s.dut) { const k = i % 8, D = (o, g) => P(this.sweep(110, 190, .16, 9), g * s.dut, t + o), K = (o, g) => P(this.sweep(420, 300, .06, 30), g * s.dut, t + o), h = e8 / 2; if (k === 0 || k === 3 || k === 6) D(0, .3); if (k === 2 || k === 5) K(0, .22); if (k === 7) { K(0, .2); K(h, .16); D(h, .2); } if (k === 4) { K(h, .14); } P(this.noise(.02, 200), .06 * s.dut, t + h); }
      const m = s.mel[i % s.mel.length]; if (m) { if (s.syn) { P(this.syn(m - 12, .9), .13 * s.syn, t); P(this.syn(m - 12, .9), .04 * s.syn, t + e8 * 1.5); } else P(this.pluck(m, s.pad ? 1.1 : .5), .2, t); }
    }
  }
  // -- loops
  loop(k, make_, vol = 0) { if (!this.ctx) return null; if (this.loops[k]) return this.loops[k]; const v = this.ctx.createGain(); v.gain.value = vol; v.connect(this.sfx); const o = make_(this.ctx, v); return (this.loops[k] = { v, o, set: (g) => v.gain.setTargetAtTime(g, this.ctx.currentTime, .15) }); }
  hiss(k, f, q, type = 'lowpass') { return this.loop(k, (c, v) => { const n = R * 2, b = this.buf('wn', 2, (a) => { for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; }), s = c.createBufferSource(), fl = c.createBiquadFilter(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(v); s.start(0, Math.random()); return fl; }); }
  ambience(rain, night, inside, sea = 0) {
    if (!this.ctx) return; { const q = this.ctx.currentTime; this.hiss('laut', 520, .3)?.set(inside ? 0 : sea * (.12 + .08 * S(q * .75) + .04 * S(q * .31))); this.hiss('kota', 210, .5)?.set(inside ? .01 : .035); } this.hiss('rain', 2600, .4)?.set(rain * (inside ? .07 : .2)); if (this.loops.rain) this.loops.rain.o.frequency.setTargetAtTime(inside ? 700 : 2600, this.ctx.currentTime, .3);
    const t = this.ctx.currentTime; if (night > .6 && rain < .2 && t > (this.nc || 0)) { this.nc = t + rand(.7, 1.6); const f = pick([4200, 4500, 3900]); for (let i = 0; i < 4; i++) this.play(this.sweep(f, f * 1.02, .035, 10), inside ? .008 : .025, t + i * .055); }
    if (night < .3 && rain < .2 && !inside && t > (this.bc || 0)) { this.bc = t + rand(3, 8); const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.play(this.sweep(pick([2600, 3000]), pick([3300, 2400]), .07, 8), .03, t + i * .13); }
  }
  engine(on, rpm = 0) { if (!this.ctx) return; const l = this.loop('eng', (c, v) => { const o = c.createOscillator(), p = c.createOscillator(), f = c.createBiquadFilter(); o.type = 'sawtooth'; p.type = 'square'; f.type = 'lowpass'; f.frequency.value = 520; o.connect(f); p.connect(f); f.connect(v); o.start(); p.start(); return { o, p }; }); l.set(on ? .07 : 0); const f = 48 + rpm * 62; l.o.o.frequency.setTargetAtTime(f, this.ctx.currentTime, .08); l.o.p.frequency.setTargetAtTime(f * 1.51, this.ctx.currentTime, .08); }
  sizzle(g) { this.hiss('siz', 5200, .7, 'highpass')?.set(g); }
  // -- one shots
  fx(n, a) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, p = (b, g, o = 0, r) => this.play(b, g, t + o, null, r);
    switch (n) {
      case 'tap': p(this.sweep(500, 700, .06, 14), .16); break; case 'ok': p(this.pluck(79, .4), .16); p(this.pluck(84, .4), .14, .07); break; case 'no': p(this.sweep(300, 180, .16, 8), .28); break;
      case 'ding': p(this.pluck(84, .8), .26); p(this.pluck(89, .9), .26, .11); break; case 'cuit': p(this.sweep(2300, 3400, .07, 3), .2); p(this.sweep(3000, 2100, .11, 3), .2, .1); break;
      case 'coin': p(this.pluck(88, .3), .16); p(this.pluck(95, .5), .16, .06); break; case 'step': p(this.noise(.05, 70, a ? 3 : 12), a ? .1 : .3, 0, rand(.85, 1.2)); break; case 'splash': p(this.noise(.3, 14, 3), .3); p(this.sweep(500, 1200, .1, 10), .1); break;
      case 'door': p(this.noise(.09, 35, 4), .5); p(this.sweep(180, 420, .3, 3), .08); p(this.kick(), .3, .22); break; case 'stamp': p(this.kick(), .9); p(this.noise(.2, 18, 5), .5); break; case 'whoosh': p(this.noise(.25, 14, 6), .4); break;
      case 'shock': p(this.kick(), .9); p(this.noise(.5, 8, 4), .4); for (const m of [48, 51, 54, 57, 72, 75, 78]) p(this.pluck(m, 1.3), .16); break; case 'thunder': p(this.noise(2.4, 1.6, 40), .62); p(this.noise(.4, 9, 6), .22, .02); break;
      case 'horn': p(this.fn('horn', .13, (q) => (Math.sign(S(T2 * 520 * q)) + Math.sign(S(T2 * 655 * q))) * .3 * Math.min(1, (.13 - q) * 80)), .09); p(this.b.horn, .09, .17); break;
      case 'start': p(this.noise(.5, 5, 9), .3); for (let i = 0; i < 4; i++) p(this.sweep(70, 95, .07, 6), .3, i * .085); p(this.sweep(60, 150, .5, 3), .3, .36); break; case 'skid': p(this.buf('skid', .42, (o, n_) => { let y = 0; for (let i = 0; i < n_; i++) { const q = i / R; y += ((Math.random() * 2 - 1) - y) * .5; o[i] = (S(T2 * (980 - 260 * q) * q + y * 2.2) * .5 + y * .4) * Math.min(1, q * 40) * Math.min(1, (.42 - q) * 9); } }), .13); break;
      case 'bumpS': p(this.kick(), .28); p(this.noise(.06, 40, 4), .12); break; case 'pass': [[65, 69, 72, 77], [67, 71, 74, 79], [72, 76, 79, 84]].forEach((c_, i) => c_.forEach((m) => { p(this.syn(m, 1.6), .1, i * .34 + (i === 2 ? .12 : 0)); })); p(this.kick(), .7); p(this.kick(), .8, .8); break; case 'fall': p(this.pad(41, 2.4), .3); p(this.pad(44, 2.4), .22); p(this.pad(48, 2.4), .2); p(this.kick(), .9); p(this.kick(), .6, .35); break;
      case 'crash': p(this.noise(.4, 9, 4), .6); p(this.kick(), .8); p(this.sweep(700, 160, .3, 6), .22); break; case 'bump': p(this.kick(), .6); p(this.sweep(200, 420, .14, 8), .2); break; case 'cluck': for (let i = 0; i < 3; i++) p(this.sweep(700 + 90 * i, 1150 + 120 * i, .06, 6), .2, i * .12); p(this.sweep(900, 1900, .16, 3), .24, .38); break;
      case 'rooster': [[620, 900, .16], [900, 860, .12], [900, 1250, .3], [1250, 700, .55]].reduce((o, [x, y, d]) => { p(this.sweep(x, y, d, .5), .1, o); return o + d; }, 0); break; case 'meow': p(this.sweep(620, 980, .14, 1), .12); p(this.sweep(980, 520, .32, 2), .12, .14); break;
      case 'tok': for (let i = 0; i < (a || 3); i++) p(this.sweep(720, 540, .07, 26), .5, i * .19); break; case 'bakso': for (let i = 0; i < 4; i++) p(this.fn('tg', .3, (q) => (S(T2 * 2350 * q) + .5 * S(T2 * 3870 * q)) * E(-q * 13)), .1, i * .2); break;
      case 'fry': p(this.noise(.6, 5, 1), .16); break; case 'fan': [67, 72, 76, 79, 84].forEach((m, i) => p(this.pluck(m, .7), .2, i * .09)); break; case 'sad': [67, 66, 65, 64].forEach((m, i) => p(this.pluck(m - 5, .7), .22, i * .24)); break;
      case 'win': [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => p(this.pluck(m, 1), .18, i * .1)); break; case 'pop': p(this.sweep(400, 900, .08, 9), .2); break; case 'tick': p(this.sweep(1700, 1100, .03, 20), .14); break; case 'cash': p(this.noise(.05, 60), .2); [84, 88, 91, 96].forEach((m, i) => p(this.pluck(m, .4), .13, .04 + i * .05)); break;
      case 'snore': p(this.noise(.8, 1.2, 26), .5); p(this.sweep(700, 1300, .5, 1), .03, .8); break; case 'sweep': p(this.noise(.22, 10, 2), .07); break; case 'boing': p(this.sweep(220, 620, .2, 4), .22); break; case 'water': p(this.noise(.5, 6, 2), .12); break;
    }
  }
  voice(w, ch) { if (!this.ctx || /[\s.,!?…]/.test(ch)) return; const [f, ty] = VO[w] || VO.narator, c = this.ctx, t = c.currentTime, o = c.createOscillator(), v = c.createGain(); o.type = ty; const q = f * (1 + ((ch.charCodeAt(0) * 7) % 9 - 4) * .035); o.frequency.setValueAtTime(q, t); o.frequency.exponentialRampToValueAtTime(q * (w === 'bird' ? 1.5 : 1.1), t + .05); const g = { sine: .16, triangle: .15, square: .035, sawtooth: .045 }[ty]; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(v); v.connect(this.sfx); o.start(t); o.stop(t + .08); }
}
export const snd = new Sound();
