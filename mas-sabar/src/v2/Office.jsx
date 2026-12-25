import React from 'react';
import {G, grey, mix, clamp} from './tone';

/* Empty night-shift call centre, drawn with a real pinhole projection (metres). */
const HZ = 575, F = 1120, CAM = 1.55;
export const P = (x, y, z) => [540 + F * x / z, HZ - F * (y - CAM) / z];
const pts = (a) => a.map(([x, y, z]) => P(x, y, z).map((n) => n.toFixed(1)).join(',')).join(' ');
const fog = (v, z) => grey(mix(v, 74, clamp((z - 5) / 15) * 0.62));
const Q = ({p, v, o = 1}) => <polygon points={pts(p)} fill={fog(v, p.reduce((s, q) => s + q[2], 0) / p.length)} opacity={o} />;
const rect = (x1, x2, y1, y2, z) => [[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]];

const Chair = ({x, z, s = 1}) => {
  const [cx, cy] = P(x, 0, z), k = F / z;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k * s} ${k})`} fill={fog(26, z)} stroke="none">
      <path d="M -0.02 -0.42 h 0.05 v 0.32 h -0.05 Z M -0.26 -0.02 L 0 -0.13 L 0.26 -0.02 L 0.24 0.01 L 0 -0.08 L -0.24 0.01 Z" /><circle cx="-0.25" cy="0" r="0.03" /><circle cx="0.25" cy="0" r="0.03" /><circle cx="0.02" cy="0.02" r="0.03" />
      <path d="M -0.27 -0.47 C -0.27 -0.54 0.25 -0.54 0.27 -0.47 L 0.25 -0.41 H -0.25 Z" /><path d="M -0.12 -0.55 C -0.24 -0.7 -0.24 -0.98 -0.14 -1.06 C -0.04 -1.1 0.14 -1.1 0.22 -1.04 C 0.28 -0.94 0.26 -0.7 0.16 -0.55 Z" /><path d="M -0.3 -0.7 h 0.15 v 0.04 h -0.1 v 0.18 h -0.05 Z" />
      <path d="M -0.1 -1.02 C 0 -1.06 0.12 -1.06 0.19 -1.01" fill="none" stroke={fog(70, z)} strokeWidth="0.014" />
    </g>
  );
};
const Cubicle = ({side, x1, w, z, chair = true, mon = true}) => {
  const a = side * x1, b = side * (x1 + w), zb = z + 1.5, h = 1.16, t = 0.055 * side;
  return (
    <g>
      <Q p={rect(a, b, 0, h, zb)} v={92} /><Q p={rect(a, b, h - 0.03, h + 0.02, zb)} v={168} />
      <Q p={rect(a, b, 0, 0.7, zb - 0.72)} v={40} /><Q p={[[a, 0.74, zb], [b, 0.74, zb], [b, 0.74, zb - 0.74], [a, 0.74, zb - 0.74]]} v={150} /><Q p={rect(a, b, 0.69, 0.74, zb - 0.74)} v={118} />
      {mon ? <g><Q p={rect(a + side * 0.3, a + side * 0.9, 0.86, 1.2, zb - 0.32)} v={24} /><Q p={rect(a + side * 0.33, a + side * 0.87, 0.89, 1.17, zb - 0.325)} v={38} /><Q p={rect(a + side * 0.56, a + side * 0.64, 0.75, 0.88, zb - 0.32)} v={24} /></g> : null}
      <Q p={rect(a + side * 1.35, a + side * 1.6, 0.745, 0.79, zb - 0.45)} v={205} />
      <Q p={[[a, 0, zb], [a, h, zb], [a, h, z + 0.62], [a, 0, z + 0.62]]} v={96} /><Q p={[[a, h, zb], [a + t, h, zb], [a + t, h, z + 0.62], [a, h, z + 0.62]]} v={176} /><Q p={rect(a, a + t, 0, h, z + 0.62)} v={136} />
      {chair ? <Chair x={a + side * 0.42} z={z + 0.34} s={side} /> : null}
    </g>
  );
};

export const OfficeV2 = ({lamp = 1, clock = [11, 47]}) => {
  const Z1 = 16.5, W = 8.2, H = 3.02, lines = [];
  for (let x = -7.8; x <= 7.81; x += 1.2) lines.push(<polygon key={`x${x}`} points={pts([[x - 0.018, H, 2], [x + 0.018, H, 2], [x + 0.018, H, Z1], [x - 0.018, H, Z1]])} fill={grey(66)} />);
  for (let z = 2.35; z < Z1; z += 1.2) lines.push(<polygon key={`z${z}`} points={pts([[-W, H, z - 0.018], [W, H, z - 0.018], [W, H, z + 0.018], [-W, H, z + 0.018]])} fill={grey(66)} />);
  const lights = [];
  [[0, 1], [-3.6, 1], [3.6, 1]].forEach(([x]) => { for (let i = 0; i < 6; i++) { const z = 2.52 + i * 2.4, dead = x === 3.6 && i === 1; lights.push({x, z, dead, first: x === 0 && i === 0}); } });
  const panel = ({x, z}, g = 0) => [[x - 0.58 - g, H - 0.004, z - g * 0.6], [x + 0.58 + g, H - 0.004, z - g * 0.6], [x + 0.58 + g, H - 0.004, z + 0.84 + g * 0.6], [x - 0.58 - g, H - 0.004, z + 0.84 + g * 0.6]];
  const [bx, by] = P(-W, H, Z1), [ex, ey] = P(W, 0, Z1);
  const at = (x, y) => P(x, y, Z1 - 0.05), k = F / Z1;
  return (
    <g>
      <defs>
        <linearGradient id="v2ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={grey(104)} /><stop offset="1" stopColor={grey(78)} /></linearGradient>
        <linearGradient id="v2floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={grey(76)} /><stop offset="1" stopColor={grey(44)} /></linearGradient>
        <radialGradient id="v2vig" cx="0.5" cy="0.44" r="0.78"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></radialGradient>
        <filter id="v2glow" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="v2soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="v2grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <rect width="1080" height="1920" fill={grey(60)} />
      <polygon points={pts([[-W, H, 1.9], [W, H, 1.9], [W, H, Z1], [-W, H, Z1]])} fill="url(#v2ceil)" />{lines}
      <polygon points={pts([[-W, 0, 1.2], [W, 0, 1.2], [W, 0, Z1], [-W, 0, Z1]])} fill="url(#v2floor)" />
      {Array.from({length: 13}).map((_, i) => <polygon key={i} points={pts([[-W, 0, 3 + i * 1.05], [W, 0, 3 + i * 1.05], [W, 0, 3.03 + i * 1.05], [-W, 0, 3.03 + i * 1.05]])} fill="#000" opacity="0.16" />)}
      {/* side walls: black windows, a few lit rooms far away */}
      {[-1, 1].map((s) => <g key={s}><Q p={[[s * W, 0, 4], [s * W, H, 4], [s * W, H, Z1], [s * W, 0, Z1]]} v={66} /><Q p={[[s * W, 1.0, 5], [s * W, 2.6, 5], [s * W, 2.6, 15.6], [s * W, 1.0, 15.6]]} v={14} />{[7.4, 9.9, 12.4].map((z) => <Q key={z} p={[[s * W, 1, z], [s * W, 2.6, z], [s * W, 2.6, z + 0.16], [s * W, 1, z + 0.16]]} v={88} />)}</g>)}
      {/* back wall */}
      <rect x={bx} y={by} width={ex - bx} height={ey - by} fill={grey(84)} /><rect x={bx} y={ey - 12} width={ex - bx} height="12" fill={grey(48)} />
      <g transform={`translate(${at(-1.15, 0).join(' ')})`}><rect x={-0.5 * k} y={-2.1 * k} width={k} height={2.1 * k} fill={grey(50)} /><rect x={-0.42 * k} y={-2.02 * k} width={0.84 * k} height={2.02 * k} fill={grey(60)} /><rect x={0.1 * k} y={-1.75 * k} width={0.2 * k} height={0.75 * k} fill={grey(142)} /><rect x={-0.45 * k} y={-2.5 * k} width={0.9 * k} height={0.27 * k} fill={grey(220)} /><text x="0" y={-2.29 * k} textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="12.500" fill={grey(40)}>KELUAR</text></g>
      <g transform={`translate(${at(1.0, 2.3).join(' ')})`}><circle r="17" fill={grey(208)} stroke={grey(40)} strokeWidth="3" /><path d={`M 0 0 L ${8 * Math.sin(clock[0] / 6 * Math.PI)} ${-8 * Math.cos(clock[0] / 6 * Math.PI)} M 0 0 L ${12 * Math.sin(clock[1] / 30 * Math.PI)} ${-12 * Math.cos(clock[1] / 30 * Math.PI)}`} stroke={grey(30)} strokeWidth="2.500" /></g>
      {/* motivational banner that has given up */}
      <g transform={`translate(${at(2.05, 2.62).join(' ')}) rotate(11)`}><rect width="188" height="27" fill={grey(172)} /><text x="94" y="19" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="14.500" fill={grey(48)}>TETAP SEMANGAT!</text></g>
      <g transform={`translate(${at(3.1, 0).join(' ')})`}><rect x="-13" y={-1.05 * k} width="26" height={1.05 * k} fill={grey(150)} /><path d={`M -12 ${-1.05 * k} v -24 q 12 -9 24 0 v 24 Z`} fill={grey(182)} /></g>
      {/* ceiling lights */}
      <g filter="url(#v2glow)" opacity={0.55 * lamp}>{lights.filter((l) => !l.dead).map((l, i) => <polygon key={i} points={pts(panel(l, 0.05))} fill="#fff" />)}</g>
      {lights.map((l, i) => <g key={i}><polygon points={pts(panel(l, 0.05))} fill={grey(150)} /><polygon points={pts(panel(l))} fill={l.dead ? grey(82) : grey(mix(120, 246, l.first ? lamp : 1))} />{l.z < 6 && !l.dead ? Array.from({length: 11}).map((_, j) => { const x = l.x - 0.58 + (j + 1) * 1.16 / 12; return <polygon key={j} points={pts([[x - 0.004, H - 0.005, l.z], [x + 0.004, H - 0.005, l.z], [x + 0.004, H - 0.005, l.z + 0.84], [x - 0.004, H - 0.005, l.z + 0.84]])} fill={grey(206)} />; }) : null}</g>)}
      {/* pillars and cubicles, far to near */}
      {[12.2, 10, 7.9].map((z) => <g key={z}>{[-1, 1].map((s) => <g key={s}><Cubicle side={s} x1={5.3} w={2} z={z} chair={false} /><Cubicle side={s} x1={3.25} w={2} z={z} chair={false} /><Cubicle side={s} x1={1.18} w={2} z={z} chair={z < 9} /></g>)}
        {z === 10 ? [-1, 1].map((s) => <g key={s}><Q p={rect(s * 3.0, s * 3.62, 0, H, 9.4)} v={132} /><Q p={[[s * 3.0, 0, 9.4], [s * 3.0, H, 9.4], [s * 3.0, H, 10], [s * 3.0, 0, 10]]} v={94} /></g>) : null}</g>)}
      {[5.9, 4.1].map((z) => <g key={z}>{[-1, 1].map((s) => <g key={s}><Cubicle side={s} x1={3.25} w={2} z={z} chair={false} /><Cubicle side={s} x1={1.18} w={2} z={z} /></g>)}</g>)}
    </g>
  );
};

/* His own cubicle: behind him, then in front of him. Screen coordinates. */
export const CubicleBack = ({note = null}) => (
  <g>
    <path d="M -20 1130 L 150 988 V 1640 H -20 Z" fill={grey(66)} /><path d="M -20 1108 L 146 976 L 162 988 L -20 1134 Z" fill={grey(158)} />
    <rect x="150" y="980" width="960" height="640" rx="16" fill={grey(76)} /><rect x="178" y="1016" width="960" height="600" rx="12" fill={grey(64)} /><path d="M 146 996 Q 146 976 166 976 H 1100 V 994 H 164 V 1640 H 146 Z" fill={grey(172)} />
    {/* tear-off calendar: pays off in the last shot */}
    <g transform="translate(884 1046) rotate(1.500)"><rect x="7" y="9" width="150" height="196" fill="#000" opacity="0.25" /><rect width="150" height="196" fill={G.paper} /><rect width="150" height="42" fill={grey(58)} /><circle cx="75" cy="-1" r="7" fill={grey(196)} /><text x="75" y="31" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="22" fill={G.paper}>JANUARI</text><text x="75" y="132" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="90" fill={grey(44)}>14</text><text x="75" y="172" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="22" fill={grey(80)}>KAMIS</text><path d="M 0 184 l 10 6 l 12 -7 l 14 8 l 12 -6 l 16 7 l 14 -8 l 14 6 l 14 -6 l 16 8 l 14 -7 l 14 5" fill="none" stroke={grey(150)} strokeWidth="3" /></g>
    {note}
  </g>
);
export const DeskFrontV2 = ({shade = true, bottle = true, papers = [806, 1688], kopi = [690, 1772], oil = [500, 1776]}) => (
  <g>
    {shade ? <path d="M 0 1716 C 60 1690 300 1688 420 1702 L 440 1740 L 0 1760 Z" fill="#000" opacity="0.18" /> : null}
    {/* monitor, seen from behind */}
    <path d="M -20 1188 L 330 1236 L 344 1250 L 402 1652 L 388 1662 L -20 1706 Z" fill={grey(30)} /><path d="M -20 1176 L 336 1224 L 344 1250 L -20 1202 Z" fill={grey(120)} /><path d="M 330 1240 L 344 1250 L 402 1652 L 388 1662 Z" fill={grey(86)} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${40 + i * 20} 1420 l 5 62`} stroke={grey(16)} strokeWidth="6" strokeLinecap="round" />)}
    <path d="M 60 1470 L 150 1460 L 160 1744 L 62 1752 Z" fill={grey(20)} /><path d="M 150 1460 L 164 1464 L 172 1738 L 160 1744 Z" fill={grey(58)} /><path d="M -20 1746 L 190 1722 L 262 1758 L 40 1800 L -20 1800 Z" fill={grey(24)} /><path d="M -20 1800 L 40 1800 L 262 1758 V 1768 L 42 1812 H -20 Z" fill={grey(12)} />
    {/* papers */}
    <g transform={`translate(${papers.join(' ')})`}>{[[0, 74, -5], [10, 60, 4], [-8, 46, -8], [6, 32, 3], [-2, 18, -4], [4, 4, 5]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M -10 0 L 196 -24 L 262 36 L 44 66 Z" fill={grey(150)} transform="translate(2 7)" /><path d="M -10 0 L 196 -24 L 262 36 L 44 66 Z" fill={grey(206 + i * 5)} /></g>)}
      <g transform="translate(4 4) rotate(5)" stroke={grey(140)} strokeWidth="4">{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${26 + i * 11} ${2 + i * 11} L ${150 + i * 11 - (i % 2) * 40} ${-13 + i * 11 + (i % 2) * 5}`} />)}</g></g>
    {/* cold kopi */}
    <g transform={`translate(${kopi.join(' ')})`}><ellipse cx="22" cy="6" rx="88" ry="17" fill="#000" opacity="0.28" /><ellipse cx="0" cy="0" rx="72" ry="17" fill={grey(182)} /><ellipse cx="0" cy="-4" rx="56" ry="11" fill={grey(140)} /><path d="M -46 -122 L -38 -6 Q 0 8 38 -6 L 46 -122 Z" fill={grey(188)} opacity="0.92" /><path d="M -42 -76 L -37 -8 Q 0 5 37 -8 L 42 -76 Z" fill={grey(30)} /><ellipse cx="0" cy="-76" rx="42" ry="9" fill={grey(58)} /><ellipse cx="0" cy="-122" rx="46" ry="10" fill="none" stroke={grey(226)} strokeWidth="5" /><path d="M 44 -100 C 84 -104 80 -36 39 -42" fill="none" stroke={grey(196)} strokeWidth="11" /><path d="M -28 -108 L -23 -18" stroke="#fff" strokeWidth="6" opacity="0.5" strokeLinecap="round" /></g>
    {/* the only colour in his life */}
    {bottle ? <MinyakAngin x={oil[0]} y={oil[1]} /> : null}
  </g>
);
export const DeskTop = () => (
  <g><path d="M -20 1604 L 1100 1566 V 1856 H -20 Z" fill={grey(108)} /><path d="M 440 1586 L 1100 1566 V 1856 H 620 Z" fill={grey(122)} opacity="0.7" /><rect x="-20" y="1852" width="1120" height="90" fill={grey(34)} /><rect x="-20" y="1848" width="1120" height="9" fill={grey(150)} />
    <path d="M 270 1690 L 560 1640 L 640 1668 L 350 1728 Z" fill={grey(24)} /><path d="M 350 1728 L 640 1668 V 1678 L 352 1740 Z" fill={grey(12)} />{[0, 1, 2].map((r) => <path key={r} d={`M ${300 + r * 23} ${1690 + r * 9} L ${560 + r * 23} ${1645 + r * 8}`} stroke={grey(62)} strokeWidth="7" strokeDasharray="17 6" />)}</g>
);
export const MinyakAngin = ({x = 0, y = 0, s = 1, rot = 0, cap = true, shadow = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {shadow ? <ellipse cx="14" cy="2" rx="40" ry="9" fill="#000" opacity="0.3" /> : null}
    <path d="M -22 -70 Q -22 -82 -10 -84 H 10 Q 22 -82 22 -70 V -4 Q 0 6 -22 -4 Z" fill={G.amber} /><path d="M 8 -84 H 10 Q 22 -82 22 -70 V -4 Q 16 0 8 1 Z" fill={G.amberDark} /><rect x="-22" y="-56" width="44" height="34" fill="#FFF1CF" /><rect x="8" y="-56" width="14" height="34" fill="#E3CFA0" /><path d="M -5 -50 v 22 M -16 -39 h 22" stroke={G.amberDark} strokeWidth="6" />
    {cap ? <g><rect x="-13" y="-110" width="26" height="28" rx="4" fill="#FFF1CF" /><rect x="4" y="-110" width="9" height="28" rx="3" fill="#D8C08A" /></g> : <circle cx="0" cy="-88" r="9" fill="#fff" />}
  </g>
);
export const Finish = () => <g><rect width="1080" height="1920" fill="url(#v2vig)" /><rect width="1080" height="1920" filter="url(#v2grain)" opacity="0.07" style={{mixBlendMode: 'overlay'}} /></g>;
