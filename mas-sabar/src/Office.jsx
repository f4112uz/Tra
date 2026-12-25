import React from 'react';
import {C} from './palette';

/* Call-centre office plate, 1080 x 1920. Same set in every episode.
   Props that may change per episode: queue (LED number), clock ("23:47"), t (seconds, for idle motion). */
const W = 1080;
const Building = ({x, y, w, h, seed = 1, c = '#1D2A52'}) => {
  const cells = [];
  for (let i = 0; i < Math.floor(w / 15) - 1; i++) for (let j = 0; j < Math.floor(h / 20) - 1; j++) {
    const r = Math.abs(Math.sin((i * 12.9 + j * 78.2 + seed * 37.7)) * 43758.5) % 1;
    if (r > 0.52) cells.push(<rect key={`${i}-${j}`} x={x + 8 + i * 15} y={y + 10 + j * 20} width="7" height="9" fill={r > 0.8 ? '#FFD98A' : '#8E9CC9'} opacity={r > 0.8 ? 0.95 : 0.4} />);
  }
  return <g><rect x={x} y={y} width={w} height={h} fill={c} />{cells}</g>;
};
const Win = ({x, w, children}) => (
  <g><clipPath id={`w${x}`}><rect x={x} y="560" width={w} height="290" rx="6" /></clipPath>
    <g clipPath={`url(#w${x})`}><rect x={x} y="560" width={w} height="290" fill="url(#sky)" />{children}</g>
    <rect x={x} y="560" width={w} height="290" rx="6" fill="none" stroke="#1A3542" strokeWidth="14" /><path d={`M ${x + w / 2} 560 V 850`} stroke="#1A3542" strokeWidth="8" />
    <path d={`M ${x + 20} 850 L ${x + 110} 560 h 40 L ${x + 60} 850 Z`} fill="#fff" opacity="0.05" /></g>
);
const Light = ({x1, x2, x3, x4, y1, y2, o}) => <path d={`M ${x1} ${y1} L ${x2} ${y1} L ${x4} ${y2} L ${x3} ${y2} Z`} fill="#F2FBEF" opacity={o} />;
const Agent = ({x, y, s = 1, shirt, hair, t = 0, k = 0, bun}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.1 + k) * 2.5}) scale(${s})`}>
    <path d="M -62 120 C -62 62 -34 48 0 48 C 34 48 62 62 62 120 Z" fill={shirt} />
    <rect x="-13" y="28" width="26" height="30" fill="#A8724B" />
    {bun ? <circle cx="0" cy="-46" r="19" fill={hair} /> : null}
    <ellipse cx="0" cy="0" rx="35" ry="41" fill={hair} />
    <path d="M -37 2 C -42 -58 42 -58 37 2" fill="none" stroke="#1B2238" strokeWidth="8" /><rect x="-45" y="-8" width="15" height="30" rx="7" fill="#1B2238" /><rect x="30" y="-8" width="15" height="30" rx="7" fill="#1B2238" />
  </g>
);
const Monitor = ({x, y, s = 1, glow = '#9BD7D2'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-50" y="-68" width="100" height="70" rx="6" fill="#17222F" /><rect x="-43" y="-61" width="86" height="56" rx="3" fill={glow} opacity="0.75" /><path d="M -34 -48 h 46 M -34 -36 h 62 M -34 -24 h 34" stroke="#17434A" strokeWidth="5" opacity="0.6" /><rect x="-9" y="2" width="18" height="16" fill="#17222F" /></g>
);
const Row = ({y, h, c, top, posts}) => (
  <g><rect x="-20" y={y} width={W + 40} height={h} fill={c} /><rect x="-20" y={y} width={W + 40} height="13" fill={top} />{posts.map((x) => <rect key={x} x={x} y={y - 12} width="13" height={h + 12} fill={top} />)}</g>
);

export const Led = ({x, y, queue}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 30 -46 V 0 M 230 -46 V 0" stroke="#15222B" strokeWidth="6" />
    <rect width="260" height="104" rx="10" fill="#101521" stroke="#0A0D15" strokeWidth="6" />
    <text x="20" y="38" fontFamily="VT" fontSize="34" fill="#FFB648" letterSpacing="3">ANTREAN</text>
    <text x="20" y="90" fontFamily="VT" fontSize="66" fill="#FF5A3C" letterSpacing="4">{String(queue).padStart(4, '0')}</text>
    <text x="150" y="87" fontFamily="VT" fontSize="30" fill="#FF5A3C" opacity="0.75">orang</text>
  </g>
);

export const Office = React.memo(({t = 0, clock = '23:47', agents = true}) => {
  const fl = 0.93 + 0.05 * Math.sin(t * 13) * (Math.sin(t * 0.9) > 0.96 ? 1 : 0);
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E6B76" /><stop offset="1" stopColor="#2A4C5A" /></linearGradient>
        <linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22404C" /><stop offset="1" stopColor="#335B67" /></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0F1638" /><stop offset="1" stopColor="#3A3F7A" /></linearGradient>
        <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#D9F2DF" stopOpacity="0.30" /><stop offset="1" stopColor="#D9F2DF" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height="1920" fill="url(#wall)" />
      {/* ceiling */}
      <path d="M 0 0 H 1080 V 300 L 960 440 H 120 L 0 300 Z" fill="url(#ceil)" />
      <path d="M 540 0 V 440 M 200 0 L 330 440 M 880 0 L 750 440 M 0 110 H 1080 M 0 232 H 1080 M 60 340 H 1020" stroke="#1C3743" strokeWidth="4" opacity="0.6" />
      <Light x1={300} x2={780} x3={325} x4={755} y1={18} y2={86} o={fl} /><Light x1={345} x2={735} x3={368} x4={712} y1={150} y2={204} o={fl * 0.92} /><Light x1={385} x2={695} x3={402} x4={678} y1={270} y2={308} o={fl * 0.85} /><Light x1={415} x2={665} x3={426} x4={654} y1={366} y2={390} o={fl * 0.75} />
      <Light x1={-60} x2={120} x3={-20} x4={150} y1={150} y2={204} o={fl * 0.6} /><Light x1={960} x2={1140} x3={930} x4={1100} y1={150} y2={204} o={fl * 0.6} />
      <path d="M 0 300 L 120 440 H 960 L 1080 300 V 316 L 966 454 H 114 L 0 316 Z" fill="#1C3743" />
      <ellipse cx="540" cy="620" rx="620" ry="330" fill="url(#pool)" />
      {/* 5S banner */}
      <g><path d="M 176 470 H 904 L 894 532 H 186 Z" fill={C.cream} /><path d="M 176 470 H 904 L 902 482 H 178 Z M 188 520 H 892 L 894 532 H 186 Z" fill={C.brandRed} />
        <text x="540" y="513" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="29" letterSpacing="1.5" fill="#A32A1D">SENYUM • SALAM • SAPA • SOPAN • SANTUN</text></g>
      {/* windows: Jakarta by night */}
      <Win x={36} w={250}>
        <circle cx="236" cy="612" r="20" fill="#F7EBC4" /><Building x={60} y={690} w={74} h={170} seed={2} /><Building x={140} y={640} w={64} h={220} seed={5} c="#17224A" /><Building x={208} y={730} w={90} h={130} seed={8} />
      </Win>
      <Win x={800} w={246}>
        <Building x={800} y={736} w={60} h={140} seed={4} /><Building x={968} y={680} w={84} h={200} seed={9} c="#17224A" />
        {/* Monas */}<g transform="translate(32 0)">
        <path d="M 842 850 L 848 684 H 860 L 866 850 Z" fill="#C9CDE4" /><path d="M 822 806 L 834 786 H 874 L 886 806 Z" fill="#C9CDE4" /><path d="M 844 684 L 848 672 H 860 L 864 684 Z" fill="#C9CDE4" /><path d="M 854 640 C 868 656 864 672 854 674 C 844 672 840 656 854 640 Z" fill="#FFC64B" /></g>
      </Win>
      {/* clock */}
      <g transform="translate(722 594)"><rect x="-62" y="-32" width="124" height="60" rx="9" fill="#101521" stroke="#0A0D15" strokeWidth="5" /><text x="0" y="16" textAnchor="middle" fontFamily="VT" fontSize="54" fill="#7CF29B">{clock}</text></g>
      {/* employee of the month: the office cat */}
      <g transform="translate(346 602) scale(1.12)"><rect x="-42" y="-54" width="84" height="104" rx="4" fill="#B8812F" /><rect x="-33" y="-45" width="66" height="62" fill="#E9F0E2" /><path d="M -20 17 C -24 -8 -20 -16 -18 -32 L -8 -22 H 8 L 18 -32 C 20 -16 24 -8 20 17 Z" fill="#E08A3A" /><circle cx="-8" cy="-9" r="3" fill={C.ink} /><circle cx="8" cy="-9" r="3" fill={C.ink} /><path d="M -5 0 Q 0 5 5 0" stroke={C.ink} strokeWidth="2.4" fill="none" /><path d="M -19 -14 C -20 -36 20 -36 19 -14" stroke={C.ink} strokeWidth="4" fill="none" />
        <text x="0" y="31" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="10.5" fill={C.ink}>KARYAWAN</text><text x="0" y="43" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="10.5" fill={C.ink}>TELADAN</text></g>
      {/* AC with the obligatory ribbon */}
      <g transform="translate(434 690)"><rect width="212" height="58" rx="10" fill="#E6ECE8" /><path d="M 12 42 h 188" stroke="#9FB0AE" strokeWidth="6" />{[70, 106, 142].map((x, i) => <path key={x} d={`M ${x} 46 q ${8 + Math.sin(t * 7 + i) * 9} 14 ${Math.sin(t * 6 + i * 2) * 7} 28 t ${Math.sin(t * 8 + i) * 12} 22`} fill="none" stroke={C.brandRed} strokeWidth="5" strokeLinecap="round" />)}</g>
      {/* back row */}
      {agents ? <g opacity="0.9"><Agent x={120} y={868} s={0.72} shirt="#4F7F86" hair="#3A313C" t={t} k={1} /><Monitor x={232} y={914} s={0.8} /><Agent x={392} y={872} s={0.72} shirt="#A6603F" hair="#4A3532" bun t={t} k={3} /><Monitor x={690} y={914} s={0.8} /><Agent x={806} y={866} s={0.72} shirt="#5C6E9B" hair="#3A313C" t={t} k={5} /><Monitor x={930} y={914} s={0.8} /></g> : null}
      <Row y={918} h={150} c="#456F7B" top="#5D8C97" posts={[60, 300, 540, 760, 1000]} />
      {/* water dispenser */}
      <g transform="translate(984 930)"><path d="M -38 -92 C -38 -112 38 -112 38 -92 V -12 H -38 Z" fill="#8FCDE6" opacity="0.85" /><path d="M -38 -60 H 38" stroke="#C5E9F5" strokeWidth="5" /><rect x="-44" y="-14" width="88" height="190" rx="8" fill="#DDE5E2" /><rect x="-24" y="22" width="48" height="40" rx="4" fill="#90A3A2" /><circle cx="-10" cy="30" r="5" fill={C.brandRed} /><circle cx="10" cy="30" r="5" fill="#3C86C8" /></g>
      {/* mid row */}
      {agents ? <g><Agent x={64} y={1030} s={1.02} shirt="#8C4A5D" hair="#2F2833" bun t={t} k={2} /><Monitor x={206} y={1092} s={1.05} /><Agent x={884} y={1034} s={1.02} shirt="#3F7C6D" hair="#2F2833" t={t} k={4} /><Monitor x={766} y={1092} s={1.05} /></g> : null}
      <Row y={1096} h={220} c="#36596A" top="#4F7C8B" posts={[-6, 290, 772, 1072]} />
      <g transform="translate(170 1136) rotate(-4)"><rect width="66" height="60" fill="#FFE27A" /><path d="M 12 18 h 40 M 12 30 h 32 M 12 42 h 36" stroke="#8A7A33" strokeWidth="4" /></g>
      <g transform="translate(884 1140) rotate(5)"><rect width="62" height="58" fill="#FF9F8A" /><path d="M 12 18 h 36 M 12 30 h 28" stroke="#8F4436" strokeWidth="4" /></g>
      {/* gentle depth haze so the character pops */}
      <rect width={W} height="1920" fill="#17303C" opacity="0.16" />
    </g>
  );
});

/* Sabar's own desk. DeskBase goes between torso and arms; DeskFront in front of the arms. */
export const DeskBase = ({topY = 1310, t = 0, steam = true}) => (
  <g transform={`translate(0 ${topY})`}>
    <path d="M -20 -34 H 1100 V 40 H -20 Z" fill="#D9A566" stroke={C.ink} strokeWidth="7" /><path d="M -20 -34 H 1100 V -18 H -20 Z" fill="#EBC189" />
    <rect x="-20" y="40" width="1120" height="640" fill="#1C2238" stroke={C.ink} strokeWidth="7" /><rect x="-20" y="43" width="1120" height="26" fill="#10142A" opacity="0.6" />
    <g transform="translate(540 4)"><path d="M -178 -26 H 178 L 196 26 H -196 Z" fill="#E4E6EC" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" /><path d="M -168 -12 H 168 M -174 1 H 174 M -180 13 H 180" stroke="#A9AFC0" strokeWidth="8" strokeDasharray="17 7" /></g>
    <g transform="translate(104 -10)">
      {steam ? [0, 1].map((i) => <path key={i} d={`M ${-10 + i * 20} -108 q ${Math.sin(t * 2 + i) * 12} -20 0 -38 t ${Math.sin(t * 1.7 + i * 2) * 10} -32`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity={0.28 + 0.1 * Math.sin(t * 2 + i)} />) : null}
      <ellipse cx="0" cy="8" rx="62" ry="13" fill={C.cream} stroke={C.ink} strokeWidth="6" /><path d="M -38 -88 L -32 2 Q 0 12 32 2 L 38 -88 Z" fill="#E7F1F2" opacity="0.92" /><path d="M -36 -64 L -32 2 Q 0 12 32 2 L 36 -64 Z" fill="#3B2016" /><path d="M -36 -64 h 72 v 9 h -71 Z" fill="#8A5A36" />
      <path d="M -38 -88 L -32 2 Q 0 12 32 2 L 38 -88 Z" fill="none" stroke={C.ink} strokeWidth="6.5" strokeLinejoin="round" /><path d="M -22 -50 L -19 -10" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.35" />
      <path d="M 38 -70 C 66 -72 64 -26 35 -30" fill="none" stroke={C.ink} strokeWidth="8" />
    </g>
    <g transform="translate(978 -12)"><rect x="-60" y="-128" width="120" height="136" rx="20" fill="#EAF3F1" opacity="0.9" />{[[-30, -26, 9], [14, -20, 40], [-8, -58, -20], [30, -62, 15], [-34, -70, 60], [6, -92, 5], [36, -28, 80]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="23" ry="15" fill={i % 3 === 1 ? '#F3B7A6' : '#F7DFA8'} stroke="#CFA45B" strokeWidth="3.5" /><path d="M -11 -2 q 5 -7 11 0 t 11 0" fill="none" stroke="#CFA45B" strokeWidth="3" /></g>)}
      <rect x="-60" y="-128" width="120" height="136" rx="20" fill="none" stroke={C.ink} strokeWidth="7" /><path d="M -44 -106 V -30" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="0.8" /><rect x="-66" y="-152" width="132" height="34" rx="10" fill={C.brandRed} stroke={C.ink} strokeWidth="7" /></g>
  </g>
);
export const DeskFront = ({topY = 1310, bottle = true}) => bottle ? (
  <g transform={`translate(206 ${topY - 4})`}><rect x="-17" y="-34" width="34" height="68" rx="9" fill="#2F9E57" stroke={C.ink} strokeWidth="6" /><rect x="-17" y="-14" width="34" height="30" fill={C.cream} /><path d="M 0 -9 v 20 M -9 1 h 18" stroke={C.brandRed} strokeWidth="6" /><rect x="-13" y="-56" width="26" height="24" rx="6" fill={C.batikGold} stroke={C.ink} strokeWidth="6" /></g>
) : null;

/* One call to place Sabar at his desk in the office. */
export const SCENE = {x: 540, y: 824, s: 1.08, deskY: 1310};
