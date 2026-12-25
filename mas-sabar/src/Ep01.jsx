import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import T from './ep01/timeline.json';
import {C} from './palette';
import {Bust, BatikDefs} from './Sabar';
import {Office, Led, DeskBase, DeskFront, SCENE} from './Office';
import {Meter, Speaker, Subs, Ticket, ArcadeCard, Cctv, Later, Ring, pop} from './Overlays';

const L = Object.fromEntries(T.lines.map((l) => [l.id, l])), E = T.events, cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const word = (id, w) => L[id].words.find((x) => x.t.startsWith(w)).s;

/* ---- lip sync: vowel shape from the script, opening from the recorded loudness ---- */
const VOW = {a: [1, 1], i: [1.12, 0.62], e: [1.06, 0.8], o: [0.68, 0.95], u: [0.55, 0.62]};
export const viseme = (line, t, env) => {
  const w = line?.words.find((x) => t >= x.s - 0.02 && t <= x.e + 0.03);
  if (!w) return [env * 0.6, 0.9];
  const s = w.t.toLowerCase().replace(/[^a-z]/g, ''), i = clamp(Math.floor((t - w.s) / (w.e - w.s) * s.length), 0, s.length - 1);
  if ('mbp'.includes(s[i]) && env < 0.75) return [0, 0.95];
  let v = null; for (let d = 0; d < 4 && !v; d++) v = VOW[s[i + d]] || VOW[s[i - d]];
  const [wd, op] = v || [1, 0.7]; return [clamp(env * 1.15 * op, 0, 1), wd];
};

/* ---- performance: every acting choice lives in these tables ---- */
const POSES = [[0, 'rest'], [word('S1', 'Dengan') - 0.15, 'salam'], [L.S1.end + 0.1, 'rest'], [L.S2.end + 0.3, 'type'], [L.I3.end, 'rest'], [L.I5.end + 0.15, 'type'], [L.S5.start - 0.1, 'rest'],
  [word('S6', 'itu') - 0.15, 'explain'], [L.S6.end + 0.1, 'rest'], [L.S7.start, 'explain'], [L.S7.end + 0.1, 'rest'], [E.minyak_in - 0.2, 'minyak'], [E.minyak_out, 'type'], [L.I10.start + 0.2, 'rest'],
  [E.later_out, 'type'], [L.S11.start - 0.05, 'salam'], [L.S11.end + 0.1, 'rest']];
// camera: [time, zoom, focusX, focusY, drift per second]
const CAM = [[0, 1.16, 540, 900, 0.012], [L.S1.start - 0.05, 1, 540, 960, 0.006], [L.S2.start - 0.25, 1.34, 540, 840, 0.01], [L.I3.start, 1.02, 540, 960, 0.012], [L.S3.start, 1.14, 540, 900, 0.004], [L.I4.start + 1.2, 1.18, 540, 880, 0.05],
  [E.twitch1 - 0.12, 1.62, 540, 830, 0.02], [L.I5.start, 1, 540, 960, 0.006], [L.S5.start - 0.12, 1.2, 540, 890, 0.01], [E.card_out, 1.3, 540, 850, 0.09], [L.S6.start, 1.06, 540, 940, 0.01], [L.I7.start, 1.2, 540, 890, 0.015],
  [L.S7.start - 0.1, 1.04, 540, 950, 0.01], [L.S8.start, 1.16, 540, 900, 0.01], [L.I8.start, 1.0, 540, 960, 0.02], [L.I8.end + 0.15, 1.5, 540, 840, 0.03], [L.I9.start, 1.24, 540, 880, 0.03], [E.minyak_in - 0.2, 1.14, 500, 860, 0.03],
  [E.minyak_out, 1.06, 540, 940, 0.006], [L.I10.start, 1.3, 540, 860, 0.05], [E.later_out, 1, 540, 960, 0.006], [L.B1.start, 1.12, 540, 900, 0.02], [L.S12.start - 0.55, 1.36, 540, 850, 0.02], [L.B2.start, 1.5, 540, 840, 0.055]];
const at = (tab, t) => { let k = 0; while (k + 1 < tab.length && tab[k + 1][0] <= t) k++; return k; };
const BLINKS = [2.2, 5.1, 8.9, 13.2, 17.9, 21.3, L.I4.end + 0.35, L.I4.end + 0.6, 31.4, L.I6.end + 0.5, 43.1, 46.9, 50.2, 53.6, L.I8.end + 0.45, L.I8.end + 0.68, 59.1, L.S10.start + 0.4, L.S11.start + 2.4, 78.4, 81.7, L.B1.end + 0.5, L.B1.end + 0.74];
const pulse = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
const twitch = (t) => Math.max(pulse(t, E.twitch1, 0.13), pulse(t, E.twitch1 + 0.16, 0.16), pulse(t, E.twitch2, 0.2), pulse(t, E.twitch3, 0.16), pulse(t, E.twitch3 + 0.2, 0.14), pulse(t, E.twitch3 + 0.55, 0.18), pulse(t, E.twitch3 + 0.95, 0.14));
export const patience = (t) => { let v = 100, bump = 0; T.patience.slice(1).forEach(([a, x], i) => { const p = T.patience[i][1]; if (t >= a) { v = mix(p, x, clamp((t - a) / (x > p ? 0.7 : 0.35))); bump = x < p ? Math.max(0, 1 - (t - a) / 0.4) : 0; } }); return [v, bump]; };

const acting = (t, f) => {
  const env = T.envSabar[f] || 0, call = T.envCaller[f] || 0, line = T.lines.find((l) => t >= l.start - 0.02 && t <= l.end + 0.02), mine = line?.who === 'sabar';
  const [pv] = patience(t), tired = 1 - pv / 100;
  let [open, mouthWide] = mine ? viseme(line, t, env) : [0, 1];
  const p = {open, mouthWide, bag: 0.25 + tired * 0.75, sprout: 0.1 + tired * 0.85, smile: 0.62, lid: 0.3 + tired * 0.2, look: 0, lookY: 0, brow: [0, 0], browTilt: [0, 0], wide: 0, tilt: 0, turn: 0, eyes: 'open', vein: 0, sweat: 0};
  const shouting = ['I1', 'I3', 'I10', 'I2'].includes(line?.id);
  if (line && !mine) { p.look = -0.25; p.lookY = -0.12; p.tilt = -call * (shouting ? 5.5 : 1.6); p.turn = -call * (shouting ? 0.35 : 0.12); if (shouting) { p.lid = Math.min(0.75, p.lid + call * 0.34); p.brow = [0.35 * call, 0.35 * call]; } }
  if (mine) { p.tilt = Math.sin(t * 2.6) * 1.8; p.brow = [0.25 + env * 0.4, 0.25 + env * 0.4]; }
  const typing = POSES[at(POSES, t)][1] === 'type'; if (typing) { p.lookY = 0.7; p.look = 0.05; }
  if (t > E.twitch1 - 0.5 && t < L.S4.start) { p.look = 0; p.lookY = 0; p.lid = 0.14; }                       // stare down the lens
  if (line?.id === 'S4') { p.lid = 0.1; p.brow = [0.9, 0.15]; p.browTilt = [-6, 0]; p.tilt = 4; }
  if (line?.id === 'I6' || (t > E.card_out && t < L.S6.start)) { p.lid = t > E.card_out ? 0.5 : p.lid; p.look = 0; p.lookY = 0; p.smile = 0.42; }
  if (line?.id === 'I7') { p.brow = [0.5, 0.5]; p.lid = 0.22; }
  if (t > L.I8.end + 0.12 && t < L.I9.start) { const k = clamp((t - L.I8.end - 0.12) / 0.5); p.wide = 0.65 * k; p.lid = mix(0.3, 0.02, k); p.brow = [0.9 * k, 0.9 * k]; p.smile = mix(0.6, 0.3, k); p.look = 0; p.lookY = 0; p.sweat = clamp((t - L.I8.end - 0.3) / 1.6); }
  if (line?.id === 'I9') { p.wide = 0.8; p.lid = 0; p.smile = 0.75; p.sweat = 1; p.look = 0; }
  if (t > E.minyak_in - 0.2 && t < E.minyak_out) { const k = clamp((t - E.minyak_in - 0.6) / 0.7); p.lid = mix(0.45, 1, k); p.smile = mix(0.4, 0.95, k); p.tilt = -5; p.brow = [0.4 * k, 0.4 * k]; }
  if (t > L.I10.start && t < E.later_in) { p.lid = 0.05; p.wide = 0.5; p.vein = clamp((t - L.I10.start) * 3); p.smile = 0.8; p.look = 0; }
  if (line?.id === 'S11') { p.eyes = t > word('S11', 'dengan') && t < word('S11', 'Ada') ? 'smile' : 'open'; p.smile = 1; }
  if (line?.id === 'B1' && t > word('B1', 'rusak') + 0.3) { p.look = 0; p.lookY = 0; p.lid = mix(0.45, 0.12, clamp((t - word('B1', 'Padahal')) / 0.6)); }
  if (t > L.B1.end && t < L.S12.start) { p.look = 0; p.lookY = 0; p.lid = 0.16; p.brow = [0.4, 0.4]; }
  if (line?.id === 'S12') { p.lid = 0.2; p.brow = [0.8, 0.3]; }
  if (t > L.B2.start) { const k = clamp((t - L.B2.end + 0.35) / 0.35); p.look = 0; p.lookY = 0; p.lid = mix(0.16, 0.02, k); p.wide = 0.35 * k; p.smile = mix(0.7, 1.15, k); p.brow = [0.5 * k, 0.5 * k]; p.vein = clamp((t - E.twitch3) * 2); p.tilt = 0; p.sprout = 1; }
  p.blink = t > L.B2.start ? 0 : Math.max(0, ...BLINKS.map((b) => pulse(t, b, 0.17) * 1.25)); p.blink = Math.min(1, p.blink);
  p.twitch = twitch(t);
  return p;
};

export const SabarAtDesk = ({t = 0, pose = 'rest', from, k = 1, phase = 0, bottle, breath = 0, ...head}) => {
  const {x, y, s, deskY} = SCENE;
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Bust pose={pose} from={from} k={k} phase={phase} breath={breath} length={520} {...head} between={<g transform={`scale(${1 / s}) translate(${-x} ${-y})`}><DeskBase topY={deskY} t={t} /></g>} />
      </g>
      <DeskFront topY={deskY} bottle={bottle ?? pose !== 'minyak'} />
    </g>
  );
};

const EndCard = ({t}) => {
  const a = E.endcard, up = t > E.endfill;
  return (
    <g>
      <rect width="1080" height="1920" fill={C.brand} /><g transform={`translate(540 960) rotate(${(t - a) * 5})`}>{Array.from({length: 10}).map((_, i) => <path key={i} d="M 0 0 L -190 -1500 L 190 -1500 Z" fill="#FFB94A" transform={`rotate(${i * 36})`} />)}</g>
      <g transform={`translate(540 ${394 - (1 - pop(t, a, 0.35)) * 90})`}><text textAnchor="middle" fontFamily="Lilita" fontSize="178" fill={C.cream} stroke={C.ink} strokeWidth="30" paintOrder="stroke" strokeLinejoin="round">MAS SABAR</text><text y="70" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="41" fill={C.ink}>CS yang (masih) sabar</text></g>
      <g transform="translate(540 800) scale(0.94)"><Bust pose="salam" length={640} smile={1} eyes="smile" breath={(Math.sin(t * 2) + 1) / 2} sprout={0.4} /></g>
      <path d="M 0 1210 H 1080 V 1920 H 0 Z" fill="#12172C" /><rect x="0" y="1206" width="1080" height="10" fill={C.ink} />
      <g transform="translate(260 1244)"><Meter x={0} y={0} v={up ? mix(1, 2, clamp((t - E.endfill) / 0.4)) : 1} t={t} bump={up ? Math.max(0, 1 - (t - E.endfill) / 0.4) : 0} /></g>
      {up ? <text x="840" y={1330 - 40 * clamp((t - E.endfill) / 0.4)} fontFamily="Lilita" fontSize="64" fill="#58C27D">+1</text> : null}
      <text x="540" y="1456" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="50" fill={C.cream}>Follow = +1% sabar buat Mas Sabar</text>
      <text x="540" y="1532" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="42" fill="#FFC53D">PIN itu rahasia. Termasuk dari cucu.</text>
    </g>
  );
};

const Hud = ({t}) => {
  const [v, b] = patience(t), q = 147 + Math.floor(t / 5.2);
  return <g><Meter v={v} bump={b} t={t} /><g transform="translate(742 236) scale(1.1 1.19)"><Led x={0} y={0} queue={q} /></g></g>;
};

export const Ep01 = ({silent = false}) => {
  const f = useCurrentFrame(), t = f / T.fps;
  const line = T.lines.find((l) => t >= l.start - (l.id === 'I1' ? 1 : 0.05) && t <= l.end + 0.18), i = at(POSES, t), c = CAM[at(CAM, t)];
  const kk = clamp((t - POSES[i][0]) / 0.24), k = Easing.bezier(0.34, 1.3, 0.64, 1)(kk);
  const zoom = c[1] + (t - c[0]) * c[4], shake = ['I1', 'I3', 'I10'].includes(line?.id) ? (T.envCaller[f] || 0) * 5 : 0;
  const rub = t > E.minyak_in + 0.7 && t < E.minyak_out ? (t - E.minyak_in) * 13 : 0;
  const cut = t >= E.card_in && t < E.card_out ? 'card' : t >= E.cctv_in && t < E.cctv_out ? 'cctv' : t >= E.later_in && t < E.later_out ? 'later' : t >= E.endcard ? 'end' : null;
  const ticket = t >= E.ticket_in && t < E.ticket_out;
  const call = T.envCaller[f] || 0;
  return (
    <AbsoluteFill style={{background: '#12172C'}}>
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute'}}>
        <BatikDefs />
        {!cut || cut === 'end' ? null : cut === 'card' ? <ArcadeCard t={t} a={E.card_in} /> : cut === 'cctv' ? <Cctv t={t} a={E.cctv_in} n1={E.notif1} n2={E.notif2} /> : <Later t={t} a={E.later_in} />}
        {cut === 'end' ? <EndCard t={t} /> : null}
        {!cut ? (
          <g transform={`translate(${540 + Math.sin(f * 2.3) * shake} ${960 + Math.cos(f * 2.9) * shake}) scale(${zoom}) translate(${-c[2]} ${-c[3]})`}>
            <Office t={Math.floor(f / 2) / 15} clock={t > E.later_in ? '23:49' : '23:47'} />
            <SabarAtDesk t={t} pose={POSES[i][1]} from={POSES[Math.max(0, i - 1)][1]} k={k} phase={POSES[i][1] === 'minyak' ? rub : t * 11} breath={(Math.sin(t * 2.1) + 1) / 2} swing={Math.sin(t * 1.7) * 2} {...acting(t, f)} />
            {line && line.who !== 'sabar' && !ticket ? <g transform="translate(746 836)">{[0, 1, 2].map((n) => <path key={n} d={`M ${10 + n * 26} ${-28 - n * 20} Q ${44 + n * 36} 0 ${10 + n * 26} ${28 + n * 20}`} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity={clamp(call * 1.6 - n * 0.32) * 0.85} />)}</g> : null}
            <Ring t={t} a={E.ring2} />
          </g>
        ) : null}
        {!cut ? <path d="M 0 1372 H 1080 V 1920 H 0 Z" fill="#12172C" opacity="0.93" /> : null}
        {ticket ? <Ticket t={t} a={E.ticket_in} type={E.ticket_type} /> : null}
        {cut === 'card' ? <path d="M 0 1372 H 1080 V 1920 H 0 Z" fill="#12172C" opacity="0.93" /> : null}
        {cut !== 'later' && cut !== 'end' ? <Hud t={t} /> : null}
        {t < 3.5 ? <g transform={`translate(540 408) rotate(-1.5)`} opacity={interpolate(t, [3.2, 3.5], [1, 0], cl)}><rect x="-330" y="-38" width="660" height="76" rx="16" fill={C.brand} stroke={C.ink} strokeWidth="7" /><text y="14" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="40" fill={C.ink}>Terinspirasi kisah nyata</text></g> : null}
        {line && (!cut || cut === 'card') ? <Speaker who={line.who} open={(line.who === 'sabar' ? T.envSabar : T.envCaller)[f] || 0} t={t} at={line.id === 'I1' ? -1 : line.start - 0.05} /> : null}
      </svg>
      {line && (!cut || cut === 'card') ? <Subs line={line} t={t} /> : null}
      {silent ? null : <Audio src={staticFile('audio/ep01.wav')} />}
    </AbsoluteFill>
  );
};
