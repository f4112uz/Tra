import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from './palette';
import {Bust, Head, BatikDefs, Mouth, Bottle, Lanyard} from './Sabar';
import {Front, ThreeQuarter, Side, Back} from './Turnaround';
import {Meter} from './Overlays';
import {Office, DeskBase, DeskFront, Led} from './Office';
import {SabarAtDesk} from './Ep01';

const T = ({x, y, s = 30, w = 800, c = C.ink, a = 'start', f = 'Jakarta', children, ...r}) => <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily={f} {...r}>{children}</text>;
const Panel = ({x, y, w, h, title, note, children, bg = '#fff'}) => (
  <g transform={`translate(${x} ${y})`}><rect width={w} height={h} rx="34" fill={bg} stroke={C.ink} strokeWidth="6" /><T x={38} y={64} s={42} f="Lilita" w={400}>{title}</T>{note ? <T x={w - 38} y={60} s={27} w={600} a="end" c="#5F6785">{note}</T> : null}{children}</g>
);
const EXPR = [
  ['Senyum pelayanan', 'Default. Never fully leaves his face.', 100, {}],
  ['Mendengarkan', 'Eyes drift away, lids drop.', 81, {lid: 0.52, look: -0.5, tilt: -3, bag: 0.45}],
  ['Tatap kamera', 'The punchline look. Hold 1 to 2 seconds.', 64, {lid: 0.14, smile: 0.5, bag: 0.5, sprout: 0.4}],
  ['Kedutan', 'His left eye twitches, smile stays.', 52, {twitch: 1, lid: 0.35, bag: 0.6, sprout: 0.5}],
  ['Curiga', 'One brow up.', 41, {lid: 0.12, brow: [1, 0.1], browTilt: [-7, 0], tilt: 4, open: 0.18, mouthWide: 0.8, bag: 0.65, sprout: 0.55}],
  ['Panik sopan', 'Pinprick pupils, one sweat drop.', 24, {wide: 0.8, lid: 0, brow: [0.9, 0.9], smile: 0.35, sweat: 1, bag: 0.85, sprout: 0.75}],
  ['Lega sesaat', 'Only with minyak angin.', 30, {lid: 1, smile: 0.95, brow: [0.4, 0.4], tilt: -5, bag: 0.8, sprout: 0.7}],
  ['Stok 1%', 'Biggest smile, vein, hair straight up.', 1, {wide: 0.35, lid: 0.02, smile: 1.15, vein: 1, brow: [0.5, 0.5], bag: 1, sprout: 1}],
];
const MOUTH = [['M B P', 0, 1], ['A', 0.95, 1], ['E', 0.62, 1.06], ['I', 0.4, 1.12], ['O', 0.72, 0.68], ['U', 0.45, 0.52]];
const PAL = [['Skin', C.skin], ['Skin shade', C.skinShade], ['Skin line', C.skinDeep], ['Hair', C.hair], ['Outline', C.ink], ['Batik base', C.batikBase], ['Batik gold', C.batikGold], ['Batik cream', C.batikCream], ['Lanyard', C.lanyard], ['Headset', C.headset], ['Ear foam', C.foam], ['Trousers', C.trousers]];
const POSE = [['Salam', 'Greeting. Opens every call.', {pose: 'salam', smile: 1, eyes: 'smile'}], ['Ngetik', 'Looks down, keeps smiling.', {pose: 'type', lookY: 0.7, phase: 1}], ['Jelasin', 'Open palm, never pointing.', {pose: 'explain', open: 0.5}], ['Minyak angin', 'Signature move. Once per episode.', {pose: 'minyak', lid: 1, smile: 0.95, tilt: -5, sprout: 0.7, phase: 1, bag: 0.7}]];

export const CharacterSheet = () => (
  <AbsoluteFill style={{background: '#FFF3DC'}}>
    <svg viewBox="0 0 3600 3260" width="3600" height="3260">
      <BatikDefs />
      <rect width="3600" height="270" fill="#12172C" />
      <T x={70} y={188} s={172} w={400} f="Lilita" c={C.brand}>MAS SABAR</T>
      <T x={1050} y={112} s={46} c={C.cream}>Character sheet v1</T><T x={1050} y={172} s={34} w={600} c="#C9D0EA">Sabar means “patient”. Night-shift CS agent at Bank Maju Mundur, early 30s, eight years on the job.</T><T x={1050} y={220} s={34} w={600} c="#C9D0EA">Always polite. The comedy is how much it costs him.</T>
      <Panel x={60} y={320} w={2150} h={1130} title="Turnaround" note="About 3 heads tall, thick outline, flat colour">
        {[260, 800, 1330, 1880].map((x, i) => <g key={i}><ellipse cx={x} cy={1040} rx="180" ry="20" fill="#12172C" opacity="0.12" /><g transform={`translate(${x} 262) scale(0.735)`}>{i === 0 ? <Front /> : i === 1 ? <ThreeQuarter /> : i === 2 ? <Side /> : <Back />}</g><T x={x} y={1098} s={32} a="middle" c="#5F6785">{['Front', 'Three-quarter', 'Side', 'Back'][i]}</T></g>)}
      </Panel>
      <Panel x={2260} y={320} w={1280} h={1130} title="Poses" note="Seated, seen from the desk up">
        {POSE.map(([n, d, p], i) => <g key={n} transform={`translate(${325 + (i % 2) * 630} ${230 + Math.floor(i / 2) * 520})`}><clipPath id={`pz${i}`}><rect x="-290" y="-130" width="580" height="372" rx="20" /></clipPath><g clipPath={`url(#pz${i})`}><rect x="-290" y="-130" width="580" height="372" fill="#3E6B76" /><g transform="translate(0 4) scale(0.505)"><Bust {...p} length={600} between={<g><rect x="-700" y="418" width="1400" height="14" fill={C.ink} /><rect x="-700" y="430" width="1400" height="200" fill="#D9A566" /></g>} /></g></g><T x={-290} y={286} s={34}>{n}</T><T x={-290} y={324} s={27} w={600} c="#5F6785">{d}</T></g>)}
      </Panel>
      <Panel x={60} y={1500} w={3480} h={560} title="Expressions" note="Read left to right as the patience battery drains. Hair tuft rises with stress.">
        {EXPR.map(([n, d, v, p], i) => <g key={n} transform={`translate(${222 + i * 434} 268)`}><g transform="scale(0.66)"><Head {...p} /></g><T x={0} y={184} s={33} a="middle">{n}</T><T x={0} y={222} s={21.500} w={600} a="middle" c="#5F6785">{d}</T><rect x="-70" y="240" width="140" height="34" rx="17" fill={v > 55 ? '#58C27D' : v > 25 ? C.brand : C.brandRed} /><T x={0} y={265} s={24} a="middle" c={v > 25 ? C.ink : '#fff'}>{v}%</T></g>)}
      </Panel>
      <Panel x={60} y={2110} w={1180} h={480} title="Mouth shapes" note="Used by the lip sync">
        {MOUTH.map(([n, o, w], i) => <g key={n} transform={`translate(${130 + i * 184} 250)`}><rect x="-82" y="-120" width="164" height="236" rx="22" fill={C.skin} stroke={C.ink} strokeWidth="5" /><g transform="translate(0 -138) scale(1.02)"><path d="M 0 84 C -16 76 -40 82 -52 94 C -36 93 -14 94 0 91 C 14 94 36 93 52 94 C 40 82 16 76 0 84 Z" fill={C.hair} /><Mouth open={o} wide={w} smile={0.6} /></g><T x={0} y={174} s={36} a="middle">{n}</T></g>)}
      </Panel>
      <Panel x={1290} y={2110} w={1060} h={480} title="Colours">
        {PAL.map(([n, c], i) => <g key={n} transform={`translate(${40 + (i % 6) * 167} ${96 + Math.floor(i / 6) * 188})`}><rect width="146" height="92" rx="16" fill={c} stroke={C.ink} strokeWidth="5" /><T x={0} y={126} s={24}>{n}</T><T x={0} y={154} s={22} w={600} c="#5F6785">{c.toUpperCase()}</T></g>)}
      </Panel>
      <Panel x={2400} y={2110} w={1140} h={480} title="Props that never change">
        <g transform="translate(120 268) scale(1.65)"><Bottle /></g><T x={120} y={428} s={27} a="middle">Minyak angin</T>
        <clipPath id="lc"><rect x="230" y="96" width="200" height="300" /></clipPath><g clipPath="url(#lc)"><g transform="translate(330 -326) scale(1.25)"><Lanyard y={0} /></g></g><T x={330} y={428} s={27} a="middle">ID card</T>
        <svg x="436" y="150" width="172" height="222" viewBox="10 1150 220 190"><DeskPropsOnly which="kopi" /></svg><T x={520} y={428} s={27} a="middle">Kopi</T>
        <g transform="translate(652 210) scale(0.8)"><Meter x={0} y={0} v={41} /></g><T x={876} y={428} s={27} a="middle">STOK SABAR battery</T>
      </Panel>
      <Panel x={60} y={2640} w={1700} h={560} title="Always">
        {['Batik shirt, teal lanyard, single-ear headset on his left ear.', 'The smile stays on, even at 1%. Eyes and brows show the truth.', 'He never shouts, insults or hangs up first.', 'Battery starts at 100% and only minyak angin tops it up.', 'The caller is a voice and an avatar, never in the office.', 'Every punchline gets a silent look into the camera.', 'Same desk: kopi left, kerupuk right, late night on the clock.'].map((s, i) => <g key={s} transform={`translate(44 ${128 + i * 60})`}><circle cx="14" cy="-10" r="14" fill="#58C27D" /><path d="M 7 -10 l 5 6 l 10 -12" fill="none" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" /><T x={46} y={0} s={33} w={600}>{s}</T></g>)}
      </Panel>
      <Panel x={1810} y={2640} w={860} h={560} title="Never">
        {['No real bank, app or arcade brands.', 'No jokes about accent, religion,', 'ethnicity or disability.', 'No gradients or 3D on the face.', 'No new outfit without a story reason.', 'No long rants. Short, polite lines.'].map((s, i) => <g key={s} transform={`translate(44 ${128 + i * 60})`}>{i === 2 ? null : <g><circle cx="14" cy="-10" r="14" fill={C.brandRed} /><path d="M 8 -16 l 12 12 M 20 -16 l -12 12" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" /></g>}<T x={46} y={0} s={33} w={600}>{s}</T></g>)}
      </Panel>
      <Panel x={2720} y={2640} w={820} h={560} title="Voice" bg="#FFE2AE">
        {[['Mas Sabar', 'Andra – Neutral and Diplomatic'], ['Bu Ratna', 'Ochi-Bolder'], ['Bocah', 'Shamalia, [childlike voice]']].map(([a, b], i) => <g key={a} transform={`translate(44 ${134 + i * 92})`}><T x={0} y={0} s={33}>{a}</T><T x={0} y={40} s={30} w={600} c="#6B5320">{b}</T></g>)}
        <T x={44} y={424} s={28} w={600}>ElevenLabs, model Eleven v4, Indonesian.</T><T x={44} y={464} s={28} w={600}>Callers go through a phone filter.</T><T x={44} y={504} s={28} w={600}>Sabar stays clean, calm and flat.</T>
      </Panel>
    </svg>
  </AbsoluteFill>
);
const DeskPropsOnly = () => (<g transform="translate(108 1322) scale(1.45)"><ellipse cx="0" cy="8" rx="62" ry="13" fill={C.cream} stroke={C.ink} strokeWidth="6" /><path d="M -38 -88 L -32 2 Q 0 12 32 2 L 38 -88 Z" fill="#E7F1F2" /><path d="M -36 -64 L -32 2 Q 0 12 32 2 L 36 -64 Z" fill="#3B2016" /><path d="M -36 -64 h 72 v 9 h -71 Z" fill="#8A5A36" /><path d="M -38 -88 L -32 2 Q 0 12 32 2 L 38 -88 Z" fill="none" stroke={C.ink} strokeWidth="6.500" strokeLinejoin="round" /><path d="M 38 -70 C 66 -72 64 -26 35 -30" fill="none" stroke={C.ink} strokeWidth="8" /></g>);

/* empty office plate: drop any future skit on top */
export const OfficePlate = () => <AbsoluteFill><svg viewBox="0 0 1080 1920" width="1080" height="1920"><Office t={1} /><DeskBase t={1} /><DeskFront /></svg></AbsoluteFill>;
export const SabarCutout = () => <AbsoluteFill><svg viewBox="-540 -260 1080 1340" width="1080" height="1340"><BatikDefs /><Front /></svg></AbsoluteFill>;
