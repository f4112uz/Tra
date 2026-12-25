import React from 'react';
import {AbsoluteFill} from 'remotion';
import {G, grey} from './tone';
import {OfficeV2, CubicleBack, DeskTop, DeskFrontV2, Finish} from './Office';
import {Sabar2, Batik2, Head2} from './Sabar';

export const Scene2 = ({zoom = 1, fx = 540, fy = 960, children, lamp, ...s}) => (
  <g><Batik2 /><g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}><OfficeV2 lamp={lamp} /><CubicleBack /><DeskTop /><g transform="translate(556 1010) scale(1.03)"><Sabar2 {...s} /></g><DeskFrontV2 bottle={s.pose !== 'minyak'} /></g>{children}<Finish /></g>
);
const greedy = (s, n) => s.split(' ').reduce((a, w) => { const l = a[a.length - 1]; if ((l + ' ' + w).trim().length > n) a.push(w); else a[a.length - 1] = (l + ' ' + w).trim(); return a; }, ['']);
const wrap = (s, n = 25) => { const k = greedy(s, n).length; let m = n; while (m > 6 && greedy(s, m - 1).length === k) m--; return greedy(s, m); };  // even line lengths
export const Caption = ({who, me, children, y = 1330}) => {
  const L = wrap(children), w = Math.max(...L.map((l) => l.length)) * 27 + 90, h = L.length * 62 + 40, x = me ? 70 : 1010 - w;
  return <g transform={`translate(${x} ${y})`}><g transform="translate(0 -50)"><rect width={who.length * 17 + 36} height="42" rx="8" fill={grey(20)} opacity="0.92" /><text x="18" y="30" fontFamily="Jakarta" fontWeight="800" fontSize="25" letterSpacing="1" fill={G.paper}>{who}</text></g><rect width={w} height={h} rx="16" fill={me ? '#E9E8E2' : grey(34)} opacity="0.95" />{L.map((l, i) => <text key={i} x={w / 2} y={64 + i * 62} textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="48" fill={me ? grey(24) : '#F2F1EB'}>{l}</text>)}</g>;
};
export const Pill = ({v = 12, clock = '23.47', at = [650, 0]}) => (
  <g transform="translate(0 236)"><g transform="translate(60 0)"><rect width="140" height="58" rx="12" fill={grey(26)} opacity="0.86" /><text x="70" y="41" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="33" fill={G.paper}>{clock}</text></g>
    <g transform={`translate(${at.join(' ')})`}><rect width="370" height="58" rx="12" fill={grey(26)} opacity="0.86" /><text x="22" y="40" fontFamily="Jakarta" fontWeight="800" fontSize="28" fill={G.paper}>Stok sabar {v}%</text><rect x="272" y="17" width="66" height="25" rx="6" fill="none" stroke={G.paper} strokeWidth="4" /><rect x="341" y="24" width="6" height="11" rx="2" fill={G.paper} /><rect x="278" y="23" width={Math.max(3, 54 * v / 100)} height="13" rx="2" fill={G.paper} /></g></g>
);
const S = ({x = 0, y = 0, w = 1080, h = 1920, children}) => <svg x={x} y={y} width={w} height={h} viewBox="0 0 1080 1920">{children}</svg>;
export const KeyFrame = () => <AbsoluteFill><S><Scene2><Pill /><Caption who="BU YANTI ☎">Mas, saya mau ajukan suami.</Caption></Scene2></S></AbsoluteFill>;
export const OfficeV2Plate = () => <AbsoluteFill><S><OfficeV2 /><CubicleBack /><DeskTop /><DeskFrontV2 /><Finish /></S></AbsoluteFill>;

const T = ({x, y, s = 30, w = 800, c = G.ink, a = 'start', children}) => <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily="Jakarta">{children}</text>;
const FACES = [
  ['Netral', 'This is the default', {}], ['Senang', 'Same face', {lid: 0.55}], ['Marah', 'Lids 2 mm lower', {lid: 0.68, droop: 1}], ['Kaget', 'Lids 3 mm higher', {lid: 0.36, brow: 0.7, look: -0.2, lookY: 0}],
  ['Curiga', 'One brow, barely', {browNear: 0.9, look: 0.5, lookY: 0}], ['Tatap kamera', 'After a punchline, 2 seconds', {look: 0.35, lookY: -0.1, lid: 0.52}], ['Kedip pelan', 'His version of screaming', {blink: 1}], ['Senyum pelayanan', 'Once per episode, eyes dead', {smirk: 0.9, droop: 0.2, look: 0.35, lookY: 0}],
];
const MOUTHS = [['M B P', 0, 1], ['A', 0.8, 0.95], ['E I', 0.4, 1.1], ['O', 0.6, 0.62], ['U', 0.3, 0.5]];
const PAL = [['Kulit', G.skin], ['Bayangan', G.skinShade], ['Kantung mata', G.skinDeep], ['Rambut', G.hair], ['Batik', G.shirt], ['Motif', G.shirtDark], ['Ruangan', grey(76)], ['Lampu', '#F6F6F4'], ['Minyak angin', G.amber]];
export const SheetV2 = () => (
  <AbsoluteFill style={{background: grey(38)}}><svg width="3200" height="2760" viewBox="0 0 3200 2760"><Batik2 />
    <T x={70} y={150} s={118} c={G.paper}>MAS SABAR</T><T x={820} y={98} s={42} c={G.paper}>Character sheet v2</T><T x={820} y={152} s={34} w={600} c={grey(170)}>Drained, polite, flat. Eight years of night shift. He does not react. The audience does.</T>
    {[['Ngetik', 'Default. Hunched, eyes on the screen.', {}, {}], ['Topang dagu', 'When a call goes nowhere.', {pose: 'chin', look: 0.3, lookY: 0}, {}], ['Minyak angin', 'Once per episode. The only colour he has.', {pose: 'minyak', blink: 1}, {}]].map(([n, d, p], i) => <g key={n} transform={`translate(${70 + i * 1030} 220)`}><svg width="1000" height="1000" viewBox="40 690 1000 1000"><Scene2 {...p} /></svg><T x={0} y={1052} s={40} c={G.paper}>{n}</T><T x={0} y={1096} s={29} w={600} c={grey(170)}>{d}</T></g>)}
    <T x={70} y={1420} s={48} c={G.paper}>Expressions</T><T x={3130} y={1418} s={29} w={600} a="end" c={grey(170)}>If you notice the change straight away, it is too much.</T>
    {FACES.map(([n, d, p], i) => <g key={n} transform={`translate(${70 + i * 384} 1450)`}><rect width="368" height="440" rx="20" fill={grey(82)} /><clipPath id={`fc${i}`}><rect width="368" height="440" rx="20" /></clipPath><g clipPath={`url(#fc${i})`}><g transform="translate(166 238) scale(0.82)"><Head2 {...p} /></g></g><T x={0} y={490} s={32} c={G.paper}>{n}</T><T x={0} y={528} s={24} w={600} c={grey(170)}>{d}</T></g>)}
    <T x={70} y={2090} s={48} c={G.paper}>Mouth shapes</T>
    {MOUTHS.map(([n, o, w], i) => <g key={n} transform={`translate(${70 + i * 206} 2120)`}><clipPath id={`mc${i}`}><rect width="190" height="170" rx="16" /></clipPath><g clipPath={`url(#mc${i})`}><rect width="190" height="170" fill={G.skin} /><g transform="translate(134 -18) scale(0.86)"><Head2 open={o} wide={w} tilt={0} headset={false} /></g></g><T x={95} y={214} s={30} a="middle" c={G.paper}>{n}</T></g>)}
    <T x={1180} y={2090} s={48} c={G.paper}>Colours</T><T x={3130} y={2088} s={29} w={600} a="end" c={grey(170)}>Everything is grey except the minyak angin.</T>
    {PAL.map(([n, c], i) => <g key={n} transform={`translate(${1180 + i * 218} 2120)`}><rect width="202" height="130" rx="16" fill={c} stroke={grey(110)} strokeWidth="3" /><T x={0} y={168} s={26} c={G.paper}>{n}</T><T x={0} y={202} s={23} w={600} c={grey(170)}>{c.startsWith('rgb') ? '#4C4C4A' : c}</T></g>)}
    {[['Always', ['Flat voice, short lines, full politeness.', 'Hold the silence: 1.5 to 3 seconds before he answers.', 'Camera stays still. One slow push in, only at the lowest point.', 'Empty office, lights on, 23.47.']], ['Never', ['No shouting, no big gestures, no cartoon symptoms.', 'No second coloured object in the room.', 'No joke about hurting himself. He is tired, not in danger.', 'He never wins the call.']]].map(([h, l], i) => <g key={h} transform={`translate(${70 + i * 1560} 2440)`}><T x={0} y={0} s={48} c={G.paper}>{h}</T>{l.map((s, j) => <T key={s} x={0} y={58 + j * 52} s={34} w={600} c={grey(206)}>{s}</T>)}</g>)}
  </svg></AbsoluteFill>
);
