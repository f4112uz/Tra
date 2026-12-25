import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import T from '../ep02/timeline.json';
import {track, blinkAt, mouth, typing, wob, envAt} from '../v3/Motion';
import {Pill, Caption} from '../v2/Look';
import {G, grey} from '../v2/tone';
import {Scene5} from './Flat';

/* EPISODE 2, "WiFi Mati". Every time below comes from the voice track, so new takes re-time the acting by themselves. */
const L = Object.fromEntries(T.lines.map((l) => [l.id, l])), E = T.events, s = (i) => L[i].start, e = (i) => L[i].end, at = (i, w) => L[i].words.find((x) => x.t.toLowerCase().startsWith(w))?.s ?? s(i);
/* one still camera per beat; `push` = extra zoom gained by the end of the shot */
const SHOTS = [
  {t: 0, pose: 'type', z: 1.16, fx: 552, fy: 1120}, {t: s('05') - 0.18, pose: 'type', z: 1.42, fx: 552, fy: 1215}, {t: s('09') - 0.2, pose: 'type', z: 1.58, fx: 548, fy: 1235}, {t: s('11') - 0.2, pose: 'type', z: 1.3, fx: 552, fy: 1170},
  {t: E.bump + 0.34, pose: 'diam', z: 1.42, fx: 556, fy: 1215, push: 0.12}, {t: s('15') - 0.3, pose: 'pasrah', z: 1.5, fx: 548, fy: 1225, push: 0.06}, {t: s('18') - 0.12, pose: 'pasrah', z: 1.16, fx: 552, fy: 1120}, {t: e('18') + 0.02, pose: 'pasrah', z: 1.62, fx: 540, fy: 1235},
  {t: at('19', 'tapi') - 0.06, pose: 'pasrah', z: 1.46, fx: 622, fy: 1020}, {t: s('21') - 0.15, pose: 'pasrah', z: 1.5, fx: 548, fy: 1225},
  {t: s('23') - 0.25, pose: 'diam', z: 1.42, fx: 556, fy: 1215, push: 0.08}, {t: E.minyak, pose: 'minyak', z: 1.42, fx: 545, fy: 1225, push: 0.05}, {t: E.pickup, pose: 'type', z: 1.2, fx: 552, fy: 1130, push: 0.05},
];
const MON = -0.32, CAM = 0.36;                                                    // where his eyes rest: his monitor, or us
const LOOK = [[0, MON, 1], [s('01') + 0.6, -0.1, 0.2], [e('01') + 0.2, MON, 0.2], [s('08') + 0.35, 0.05, 0.2], [s('09') + 0.9, MON, 0.2], [E.bump + 0.12, 0.1, 0.18], [s('13') - 0.1, MON, 0.2],
  [e('14') + 0.85, CAM, 0.24], [s('15') - 0.29, MON, 0.01], [e('16') + 0.6, CAM, 0.24], [s('17') - 0.15, -0.15, 0.22], [s('18') + 1.2, CAM, 0.22], [s('19') - 0.16, -0.2, 0.22], [at('19', 'semangat') + 0.25, CAM, 0.22], [s('21') - 0.14, MON, 0.01],
  [s('23') - 0.24, -0.1, 0.01], [s('24') + 0.5, 0.05, 0.2], [s('25') - 0.1, -0.25, 0.2], [E.beep + 0.65, CAM, 0.26], [s('27') - 0.15, MON, 0.24], [E.pickup, MON, 0.01], [s('29') - 0.2, -0.12, 0.2], [e('30') + 0.35, CAM, 0.24]];
/* slow blinks [time, close, hold, open] are the punchlines; the rest are ordinary ones */
const SLOW = [[e('14') + 1.55, 0.38, 0.22, 0.48], [e('16') + 1.15, 0.3, 0.12, 0.4], [E.beep + 1.25, 0.36, 0.2, 0.46]];
/* his signature: one eyelid says what he is too polite to say. [time, strength, length] of each flutter; only after something unreasonable, a little worse each time */
const TWITCH = [[e('14') + 0.3, 0.75, 0.15], [e('14') + 0.46, 0.9, 0.17], [e('18') + 0.55, 0.9, 0.15], [e('18') + 0.7, 1, 0.16], [E.beep + 0.16, 0.9, 0.14], [E.beep + 0.3, 1, 0.15], [E.beep + 0.47, 1, 0.19], [E.beep + 0.98, 0.7, 0.16], [e('30') + 0.95, 0.9, 0.15], [e('30') + 1.11, 1, 0.18]];
const twitchAt = (t) => TWITCH.reduce((m, [a, k, d]) => Math.max(m, t > a && t < a + d ? k * Math.sin(Math.PI * ((t - a) / d) ** 0.6) : 0), 0);
const QUICK = []; for (let t = 1.7, i = 0; t < E.black; i++, t += 2.9 + 1.7 * Math.abs(Math.sin(i * 2.4))) if (!SLOW.some(([a]) => Math.abs(t - a) < 1.5) && !TWITCH.some(([a]) => Math.abs(t - a) < 0.7) && !(t > E.minyak - 0.3 && t < E.sniff2 + 1.6)) QUICK.push([t, 0.085, 0.03, 0.17]);
const SNIFF = [[0, 0, 1], [E.minyak + 0.2, 1, 0.42], [E.sniff2 + 1.0, 0.12, 0.6], [E.pickup, 0, 0.01]];
const BROW = [[0, 0, 1], [s('09') + 0.2, 0.35, 0.35], [e('09'), 0, 0.5], [s('18') + 1.4, 0.5, 0.3], [s('19') + 0.6, 0, 0.6], [s('23') + 1.3, 1.1, 0.6], [E.beep + 0.3, 0, 0.9], [E.sniff1, 0.8, 0.5], [E.sniff2 + 1.0, 0, 0.6], [s('30') + 0.2, 0.4, 0.3], [e('30') + 1.0, 0, 0.6]];
/* sarcasm on the face: one eyebrow for "what a coincidence" and "let me guess", and one dead service smile per episode */
const ARCH = [[0, 0, 1], [at('17', 'kebetulan') - 0.08, 1, 0.22], [at('17', 'modemnya') + 0.35, 0, 0.5], [at('21', 'bagus') - 0.1, 0.7, 0.2], [e('21') + 0.1, 0, 0.4], [at('29', 'tebak') - 0.12, 0.9, 0.2], [e('29') + 0.25, 0, 0.5]];
const SMILE = [[0, 0, 1], [at('27', 'sangat') - 0.1, 1, 0.3], [E.hangup + 0.12, 0, 0.16]];
const HEAD = [[0, -0.4, 1], [s('02'), 0.2, 0.9], [s('03'), -0.5, 0.8], [s('08') + 0.3, 0.7, 0.8], [s('11'), -0.4, 0.9], [E.bump + 0.12, 0.9, 0.5], [s('13'), -0.2, 0.8], [e('14') + 0.8, 0.9, 0.8], [s('15') - 0.29, 0, 0.01], [s('23') - 0.24, -0.2, 0.01], [s('24') + 0.4, 0.6, 0.7], [E.beep + 0.6, -0.9, 1.1], [s('27'), 0, 0.8], [E.minyak, 0, 0.01], [E.sniff1, 1.3, 0.7], [E.sniff2 + 1.1, 0, 0.9], [E.pickup, -0.3, 0.01], [s('29'), 0.3, 0.8], [e('30') + 0.4, 0.8, 0.8]];
const NODS = [e('03') - 0.5, s('21') + 0.12, s('23') + 0.2, s('27') + 0.15];       // small service nods

/* captions: one sentence at a time, so a punchline never shows before it is said. Very short sentences join up; long ones break at a comma. */
const WHO = {sabar: 'MAS SABAR', bambang: 'PAK BAMBANG ☎', ibu: 'IBU ☎'}, say = (c) => c.map((w) => w.t).join(' ');
const SUBS = T.lines.flatMap((l) => {
  const C = [[]]; l.words.forEach((w, i) => { const c = C[C.length - 1]; c.push(w); const txt = say(c), left = say(l.words.slice(i + 1)), end = /[.?!]$/.test(w.t) && (txt.length >= 12 || /\.\.\.$/.test(w.t)), long = /,$/.test(w.t) && txt.length > 20 && txt.length + left.length > 48 && !/^(Pak|Mas|Bu)[.?!]/.test(left); if (left && (end || long)) C.push([]); });
  return C.map((c, i) => ({who: l.who, text: say(c), a: i ? c[0].s - 0.04 : l.start - 0.02, b: C[i + 1] ? C[i + 1][0].s - 0.04 : l.end + 0.3}));
}).map((c, i, A) => ({...c, a: i ? c.a : 0, b: A[i + 1] ? Math.min(c.b, A[i + 1].a) : c.b}));
const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const Text = ({x = 0, y, z = 40, w = 800, f = G.paper, children, ...p}) => <text x={x} y={y} textAnchor="middle" fontFamily="Jakarta" fontWeight={w} fontSize={z} fill={f} {...p}>{children}</text>;
const star = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 11 : 26, a = i * Math.PI / 5 - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
const Rating = ({t}) => { const k = ease((t - E.rating) / 0.35) * (1 - ease((t - E.ring + 0.3) / 0.25)); return k <= 0 ? null : (
  <g transform={`translate(540 ${1300 + 18 * (1 - k)})`} opacity={k}><rect x="-300" width="600" height="236" rx="20" fill={grey(24)} /><Text y={56} z={30} w={600} f={grey(190)}>Penilaian Anda hari ini</Text><Text y={146} z={84}>1,0</Text>
    {[0, 1, 2, 3, 4].map((i) => <polygon key={i} points={star} transform={`translate(${(i - 2) * 64} 194)`} fill={i ? grey(66) : G.paper} />)}</g>); };
const Call = ({t}) => { const k = ease((t - E.ring) / 0.2) * (1 - ease((t - E.pickup + 0.05) / 0.15)); return k <= 0 ? null : <g transform={`translate(540 ${1355 + 14 * (1 - k)})`} opacity={k}><rect x="-210" width="420" height="78" rx="16" fill={grey(24)} /><Text y={51} z={36}>☎ Panggilan masuk</Text></g>; };

export const Ep02 = () => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps;
  if (t >= E.black) { const k = ease((t - E.black - 0.45) / 0.5); return <AbsoluteFill style={{background: '#0B0B0A'}}><svg width="1080" height="1920" viewBox="0 0 1080 1920"><g opacity={k}><Text x={540} y={930} z={86}>MAS SABAR</Text><Text x={540} y={992} z={34} w={600} f={grey(150)}>Eps. 2: WiFi Mati</Text><Text x={540} y={1090} z={27} w={600} f={grey(110)}>Suara dibuat dengan AI</Text></g></svg></AbsoluteFill>; }
  const i = SHOTS.findLastIndex((x) => t >= x.t), S = SHOTS[i], end = SHOTS[i + 1]?.t ?? E.black, zoom = S.z * (1 + (S.push ?? 0.015) * ease((t - S.t) / (end - S.t)));
  const [open, wide] = mouth(T.lines, T.envSabar, t), tap = S.pose === 'type' ? typing(T.keys, t) : [0, 0, 0, 0], sniff = S.pose === 'minyak';
  const talk = T.lines.some((l) => l.who === 'sabar' && t > l.start - 0.2 && t < l.end + 0.2) ? 1 : 0, energy = talk * [-4, -3, -2, -1, 0, 1, 2].reduce((m, k) => m + envAt(T.envSabar, t + k * 0.05), 0) / 7;
  const breath = sniff ? track([[0, -0.6, 1], [E.sniff1 - 0.05, 1.3, 0.6], [E.sniff2 - 0.05, 2.9, 0.85], [E.sniff2 + 1.0, -1.0, 1.4]], t) : Math.sin(t * 2 * Math.PI / 4.4);
  const nod = NODS.reduce((m, a) => m + (t > a && t < a + 0.8 ? 3.6 * Math.sin((t - a) / 0.8 * Math.PI) ** 2 : 0), 0), pulse = 1 + 0.07 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - E.stok) / 0.5)));
  const sub = SUBS.find((c) => t >= c.a && t < c.b), flash = t > E.beep ? 0.16 * Math.exp(-(t - E.beep) * 3.2) * Math.min(1, (t - E.beep) * 25) : 0, min = Math.min(16, 12 + Math.floor(t / 23));
  return (
    <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs><linearGradient id="mon" x1="0" x2="1" y1="0.6" y2="0.45"><stop offset="0" stopColor="#fff" /><stop offset="0.75" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <Scene5 pose={S.pose} zoom={zoom} fx={S.fx} fy={S.fy} breath={breath} look={track(LOOK, t) + 0.015 * wob(t, 5)} lookY={0.03 * wob(t, 3)} close={Math.max(track(SNIFF, t), blinkAt(SLOW, t), blinkAt(QUICK, t))} open={open} wide={wide} tap={tap} brow={track(BROW, t) + 0.25 * energy} twitch={twitchAt(t)} arch={track(ARCH, t)} smile={track(SMILE, t)}
        tilt={track(HEAD, t) + 0.35 * wob(t, 0) - energy * 0.5} nod={nod + energy * 2.6 + 0.5 * wob(t, 1) - breath * 0.5} arm={S.pose === 'type' ? 0.25 * wob(t * 2.2, 4) * (tap.some((v) => v > 0) ? 1 : 0.3) : 0}>
        {flash > 0.002 ? <rect width="1080" height="1920" fill="url(#mon)" opacity={flash} /> : null}
        <g transform={`translate(245 335) scale(${pulse}) translate(-245 -335)`}><Pill v={t >= E.stok ? 11 : 12} clock={`21.${min}`} at={[60, 70]} /></g>
        {sub ? <Caption who={WHO[sub.who]} me={sub.who === 'sabar'} y={1325}>{sub.text}</Caption> : null}{sniff ? <g><Rating t={t} /></g> : null}<Call t={t} />
      </Scene5></svg></AbsoluteFill>
  );
};
