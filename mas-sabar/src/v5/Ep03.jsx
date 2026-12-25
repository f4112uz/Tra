import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import T from '../ep03/timeline.json';
import {track, blinkAt, mouth, wob, envAt} from '../v3/Motion';
import {Pill, Caption} from '../v2/Look';
import {G, grey} from '../v2/tone';
import {Scene5} from './Flat';

/* EPISODE 3, "Kode Rahasia". Every time below comes from the voice track, so new takes re-time the acting by themselves. */
const L = Object.fromEntries(T.lines.map((l) => [l.id, l])), E = T.events, s = (i) => L[i].start, e = (i) => L[i].end, at = (i, w) => L[i].words.find((x) => x.t.toLowerCase().startsWith(w))?.s ?? s(i);
/* one still camera per beat; `push` = extra zoom gained by the end of the shot. The code boxes need the wide shot (space above his head). */
const SHOTS = [
  {t: 0, pose: 'type', z: 1.16, fx: 552, fy: 1120}, {t: s('02') - 0.15, pose: 'type', z: 1.42, fx: 552, fy: 1215}, {t: s('03') - 0.1, pose: 'type', z: 1.16, fx: 552, fy: 1120}, {t: e('03') + 0.28, pose: 'type', z: 1.56, fx: 548, fy: 1232, push: 0.05},
  {t: s('05') - 0.12, pose: 'pasrah', z: 1.42, fx: 548, fy: 1212, push: 0.03}, {t: s('07') - 0.12, pose: 'pasrah', z: 1.2, fx: 552, fy: 1130}, {t: s('08') - 0.3, pose: 'diam', z: 1.46, fx: 556, fy: 1218, push: 0.02}, {t: e('09') + 0.02, pose: 'diam', z: 1.52, fx: 552, fy: 1226, push: 0.12},
  {t: s('10') - 0.2, pose: 'pasrah', z: 1.5, fx: 548, fy: 1225}, {t: s('11') - 0.1, pose: 'pasrah', z: 1.2, fx: 552, fy: 1130}, {t: e('11') + 0.04, pose: 'pasrah', z: 1.62, fx: 540, fy: 1235}, {t: s('12') - 0.2, pose: 'diam', z: 1.42, fx: 556, fy: 1215, push: 0.05},
  {t: E.pickup, pose: 'type', z: 1.3, fx: 552, fy: 1170, push: 0.06}, {t: s('14') - 0.3, pose: 'type', z: 1.16, fx: 552, fy: 1120}, {t: at('15', 'ramah') - 0.14, pose: 'type', z: 1.58, fx: 548, fy: 1235, push: 0.06},
];
const MON = -0.32, CAM = 0.36;                                                    // where his eyes rest: his monitor, or us
const LOOK = [[0, MON, 1], [s('02') + 0.1, -0.12, 0.2], [e('02') - 0.1, MON, 0.2], [at('03', 'delapan') + 0.12, 0.02, 0.18], [e('03') + 0.98, CAM, 0.24], [s('04') - 0.16, -0.12, 0.22], [e('05') - 0.02, CAM, 0.2], [s('06') - 0.1, -0.15, 0.2], [at('06', 'saya') - 0.1, MON, 0.2],
  [at('07', 'telepon'), 0.04, 0.16], [s('08') - 0.3, -0.08, 0.01], [e('09') + 1.05, CAM, 0.26], [s('10') - 0.2, -0.15, 0.01], [s('11') + 0.4, 0.04, 0.2], [e('11') + 0.24, CAM, 0.22], [s('12') - 0.2, -0.1, 0.01], [E.hangup - 0.1, MON, 0.2], [s('13') + 0.5, 0, 0.2], [e('13') + 0.62, CAM, 0.26]];
/* slow blinks [time, close, hold, open] are the punchlines; the rest are ordinary ones. Once Rizky asks for the code he only stares. */
const SLOW = [[e('03') + 1.42, 0.36, 0.2, 0.42], [e('09') + 1.6, 0.38, 0.22, 0.46], [s('15') + 0.3, 0.32, 0.14, 0.42]];
const TWITCH = [[e('03') + 0.52, 0.8, 0.15], [e('03') + 0.68, 0.95, 0.17], [e('09') + 0.36, 0.9, 0.14], [e('09') + 0.51, 1, 0.15], [e('09') + 0.68, 1, 0.19], [e('09') + 1.3, 0.7, 0.16], [e('13') + 0.28, 1, 0.2]];
const twitchAt = (t) => TWITCH.reduce((m, [a, k, d]) => Math.max(m, t > a && t < a + d ? k * Math.sin(Math.PI * ((t - a) / d) ** 0.6) : 0), 0);
const QUICK = []; for (let t = 1.5, i = 0; t < e('13'); i++, t += 2.9 + 1.7 * Math.abs(Math.sin(i * 2.4))) if (!SLOW.some(([a]) => Math.abs(t - a) < 1.5) && !TWITCH.some(([a]) => Math.abs(t - a) < 0.7) && !(t > at('07', 'telepon') - 0.2 && t < e('09') + 0.3)) QUICK.push([t, 0.085, 0.03, 0.17]);
/* the one moment he wakes up: "somebody asked for a code?" ... and then the hope leaves again */
const AWAKE = [[0, 0, 1], [at('07', 'telepon') + 0.05, 0.9, 0.18], [s('08') - 0.3, 1.3, 0.01], [e('09') - 0.25, 0, 1.0]];
const BROW = [[0, 0, 1], [at('03', 'delapan') + 0.1, 0.6, 0.25], [e('03') + 0.4, 0, 0.5], [at('07', 'telepon') + 0.05, 1.1, 0.2], [s('08') - 0.3, 1.5, 0.01], [e('09') - 0.25, 0, 1.0], [at('11', 'lebih') + 0.3, 0.4, 0.3], [s('12') - 0.2, 0, 0.01], [s('13') + 0.4, 0.5, 0.4], [e('13') + 0.2, 0, 0.7]];
const ARCH = [[0, 0, 1], [at('06', 'tadinya') - 0.1, 1, 0.2], [at('06', 'saya') + 0.05, 0, 0.45], [at('10', 'hebat') - 0.1, 0.85, 0.2], [e('10') + 0.05, 0, 0.45]];
const SMILE = [[0, 0, 1], [at('12', 'beliau') - 0.1, 1, 0.3], [E.hangup + 0.12, 0, 0.16], [at('15', 'ramah') + 0.1, 1, 0.45]];
const HEAD = [[0, -0.4, 1], [s('02'), 0.2, 0.8], [e('02'), -0.4, 0.8], [e('03') + 0.7, 0.9, 0.8], [s('04') - 0.1, -0.1, 0.8], [s('05') - 0.12, 0.3, 0.01], [at('06', 'saya'), -0.4, 0.7], [s('08') - 0.3, -0.9, 0.01], [e('09') + 0.1, 0.6, 1.2], [s('10') - 0.2, 0, 0.01], [e('11') + 0.2, 0.8, 0.7], [s('12') - 0.2, -0.2, 0.01], [E.pickup, -0.3, 0.01], [e('13') + 0.5, 0.8, 0.9]];
const LIFT = [[0, 0, 1], [s('08') - 0.3, -5, 0.01], [e('09') - 0.1, 2.5, 1.3], [s('10') - 0.2, 0, 0.01]];                       // he sits up, then sinks
const NODS = [at('02', 'termasuk') + 0.1, at('10', 'pertahankan') + 0.1, s('12') + 0.15, at('14', 'sembilan') + 0.1];

/* captions: one sentence at a time, so a punchline never shows before it is said. Very short sentences join up; long ones break at a comma. */
const WHO = {sabar: 'MAS SABAR', endang: 'BU ENDANG ☎', rizky: '“KANTOR PUSAT” ☎'}, say = (c) => c.map((w) => w.t).join(' ');
const SUBS = T.lines.flatMap((l) => {
  const C = [[]]; l.words.forEach((w, i) => { const c = C[C.length - 1]; c.push(w); const txt = say(c), left = say(l.words.slice(i + 1)), end = /[.?!]$/.test(w.t) && txt.length >= 11, long = /,$/.test(w.t) && txt.length > 20 && txt.length + left.length > 48 && !/^(Pak|Mas|Bu|lho|ya|kan)[.?!]/.test(left); if (left && (end || long)) C.push([]); });
  return C.map((c, i) => ({who: l.who, text: say(c), a: i ? c[0].s - 0.04 : l.start - 0.02, b: C[i + 1] ? C[i + 1][0].s - 0.04 : l.end + 0.3}));
}).map((c, i, A) => ({...c, b: A[i + 1] ? Math.min(c.b, A[i + 1].a) : c.b}));
const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const Text = ({x = 0, y, z = 40, w = 800, f = G.paper, children, ...p}) => <text x={x} y={y} textAnchor="middle" fontFamily="Jakarta" fontWeight={w} fontSize={z} fill={f} {...p}>{children}</text>;
/* the four boxes of a real app's code screen; each number drops in as it is said. dead = the moment the stamp lands */
const Boxes = ({t, line, from, to, dead = 1e9}) => { const k = ease((t - from) / 0.2) * (1 - ease((t - to) / 0.12)), W = L[line].words.slice(-4), x = ease((t - dead) / 0.12); return k <= 0 ? null : (
  <g opacity={k}>{W.map((w, i) => { const p = Math.max(0, Math.min(1, (t - w.s + 0.02) / 0.16)); return <g key={i} transform={`translate(${258 + i * 188} 494)`}><rect x="-84" y="-94" width="168" height="188" rx="20" fill={grey(22)} opacity="0.94" /><rect x="-84" y="-94" width="168" height="188" rx="20" fill="none" stroke={p > 0 && x < 0.5 ? G.paper : grey(104)} strokeWidth="5" />
    {p > 0 ? <Text y={51} z={142} f={x > 0.5 ? grey(128) : G.paper} transform={`scale(${1 + 0.4 * (1 - ease(p))})`} opacity={p}>{'4829'[i]}</Text> : null}</g>; })}
    {x > 0 ? <g><path d={`M 184 494 H ${184 + 712 * x}`} stroke={G.paper} strokeWidth="9" strokeLinecap="round" /><g transform={`translate(540 640) scale(${1.25 - 0.25 * x})`} opacity={x}><rect x="-300" y="-33" width="600" height="62" rx="14" fill={G.paper} /><Text y={11} z={33} f={grey(22)}>Kode lama. Sudah dibatalkan.</Text></g></g> : null}</g>); };
const Cancelled = ({t}) => { const a = E.cancel + 0.08, k = ease((t - a) / 0.16) * (1 - ease((t - at('07', 'telepon') + 0.1) / 0.2)), x = ease((t - a - 0.12) / 0.2); return k <= 0 ? null : (
  <g transform={`translate(${745 + 26 * (1 - k)} 236)`} opacity={k}><rect x="-275" width="550" height="128" rx="16" fill={grey(24)} opacity="0.95" /><Text y={56} z={44}>Kode 4829</Text><path d={`M -122 41 h ${244 * x}`} stroke={G.paper} strokeWidth="6" strokeLinecap="round" /><Text y={103} z={33} w={600} f={grey(196)}>Dibatalkan</Text></g>); };
const Call = ({t}) => { const k = ease((t - E.ring) / 0.2) * (1 - ease((t - E.pickup + 0.05) / 0.15)); return k <= 0 ? null : <g transform={`translate(540 ${1355 + 14 * (1 - k)})`} opacity={k}><rect x="-210" width="420" height="78" rx="16" fill={grey(24)} /><Text y={51} z={36}>☎ Panggilan masuk</Text></g>; };
/* key presses: [time, finger], the same list the soundtrack clicks to */
const tapAt = (t) => [0, 1, 2, 3].map((f) => T.taps.reduce((m, [a, g]) => (g === f && t > a && t < a + 0.289 ? Math.max(m, Math.sin((t - a) / 0.289 * Math.PI)) : m), 0));

export const Ep03 = () => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps;
  if (t >= E.black) { const k = ease((t - E.black - 0.2) / 0.35); return <AbsoluteFill style={{background: '#0B0B0A'}}><svg width="1080" height="1920" viewBox="0 0 1080 1920"><g opacity={k}><Text x={540} y={760} z={50}>Kode OTP jangan dibacakan</Text><Text x={540} y={828} z={50}>ke siapa pun.</Text><Text x={540} y={914} z={50}>Termasuk Mas Sabar.</Text><Text x={540} y={1090} z={34} w={600} f={grey(160)}>Mas Sabar, Eps. 3: Kode Rahasia</Text><Text x={540} y={1144} z={27} w={600} f={grey(120)}>Suara dibuat dengan AI</Text></g></svg></AbsoluteFill>; }
  const i = SHOTS.findLastIndex((x) => t >= x.t), S = SHOTS[i], end = SHOTS[i + 1]?.t ?? E.black, zoom = S.z * (1 + (S.push ?? 0.012) * ease((t - S.t) / (end - S.t)));
  const [open, wide] = mouth(T.lines, T.envSabar, t), tap = tapAt(t), awake = track(AWAKE, t);
  const talk = T.lines.some((l) => l.who === 'sabar' && t > l.start - 0.2 && t < l.end + 0.2) ? 1 : 0, energy = talk * [-4, -3, -2, -1, 0, 1, 2].reduce((m, k) => m + envAt(T.envSabar, t + k * 0.05), 0) / 7, breath = Math.sin(t * 2 * Math.PI / 4.4);
  const nod = NODS.reduce((m, a) => m + (t > a && t < a + 0.8 ? 3.6 * Math.sin((t - a) / 0.8 * Math.PI) ** 2 : 0), 0), pulse = 1 + 0.07 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - E.stok) / 0.5))), sub = SUBS.find((c) => t >= c.a && t < c.b);
  return (
    <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <Scene5 pose={S.pose} zoom={zoom} fx={S.fx} fy={S.fy} breath={breath} look={track(LOOK, t) + 0.015 * wob(t, 5)} lookY={0.03 * wob(t, 3)} close={Math.max(blinkAt(SLOW, t), blinkAt(QUICK, t))} awake={awake} open={open} wide={wide} tap={tap} brow={track(BROW, t) + 0.25 * energy} twitch={twitchAt(t)} arch={track(ARCH, t)} smile={track(SMILE, t)}
        tilt={track(HEAD, t) + 0.35 * wob(t, 0) - energy * 0.5} nod={nod + track(LIFT, t) + energy * 2.6 + 0.5 * wob(t, 1) - breath * 0.5} arm={S.pose === 'type' ? 0.25 * wob(t * 2.2, 4) * (tap.some((v) => v > 0) ? 1 : 0.3) : 0}>
        <g transform={`translate(245 335) scale(${pulse}) translate(-245 -335)`}><Pill v={t >= E.stok ? 10 : 11} clock={t >= E.pickup ? '22.05' : t >= s('07') ? '22.04' : '22.03'} at={[60, 70]} /></g>
        <Boxes t={t} line="03" from={at('03', 'empat') - 0.4} to={e('03') + 0.16} /><Boxes t={t} line="14" from={s('14') - 0.24} to={at('15', 'ramah') - 0.24} dead={E.old} /><Cancelled t={t} />
        {sub ? <Caption who={WHO[sub.who]} me={sub.who === 'sabar'} y={1325}>{sub.text}</Caption> : null}<Call t={t} />
      </Scene5></svg></AbsoluteFill>
  );
};
