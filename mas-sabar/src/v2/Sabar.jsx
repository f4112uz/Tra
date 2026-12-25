import React from 'react';
import {G, grey, mix, clamp} from './tone';
import {MinyakAngin} from './Office';

/* MAS SABAR v2. Three-quarter view, facing screen left. No outlines: shape + shadow only.
   Origin = middle of the face. He barely moves; every parameter is small on purpose. */
export const Batik2 = () => (
  <defs><pattern id="b2" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="46" height="46" fill={G.shirt} />
    {[[0, 0], [46, 0], [0, 46], [46, 46], [23, 23]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[45, 135, 225, 315].map((r) => <ellipse key={r} cy="-9" rx="4.600" ry="7.600" fill={G.shirtDark} transform={`rotate(${r})`} />)}<circle r="1.800" fill={G.shirtLight} /></g>)}
  </pattern></defs>
);
const Eye = ({x, y, rx, ry, lid, look, lookY, id, bag}) => {
  const top = -ry + 2 * ry * lid;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-rx - 9} -2 C ${-rx} ${ry + 24 + bag * 8} ${rx} ${ry + 26 + bag * 8} ${rx + 9} -4 C ${rx + 6} ${-ry - 12} ${-rx - 4} ${-ry - 12} ${-rx - 9} -2 Z`} fill={G.skinShade} />
      <path d={`M ${-rx - 4} 5 C ${-rx + 3} ${ry + 17 + bag * 7} ${rx - 3} ${ry + 18 + bag * 7} ${rx + 5} 3 C ${rx - 5} ${ry + 5} ${-rx + 5} ${ry + 5} ${-rx - 4} 5 Z`} fill={G.skinDeep} opacity={0.55 + bag * 0.35} />
      <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
      {lid < 0.97 ? <g clipPath={`url(#${id})`}><ellipse rx={rx} ry={ry} fill={G.eye} /><circle cx={look * rx * 0.5} cy={lookY * 7 + 3} r={rx * 0.38} fill={G.ink} /><rect x={-rx - 2} y={-ry - 20} width={rx * 2 + 4} height={20 + ry + top} fill={G.skinShade} /><rect x={-rx - 2} y={top - 3} width={rx * 2 + 4} height="7" fill={G.ink} /></g> : <path d={`M ${-rx} 3 Q 0 ${ry - 1} ${rx} 1`} fill="none" stroke={G.ink} strokeWidth="6" strokeLinecap="round" />}
    </g>
  );
};
const Lips = ({open = 0, wide = 1, droop = 1, smirk = 0}) => {
  const w = 33 * wide;
  if (open < 0.06) return <g transform="translate(-46 134)"><path d={`M ${-w} ${5 * droop - smirk * 2} Q ${-4} ${-5 * droop + smirk * 9} ${w} ${7 * droop - smirk * 14}`} fill="none" stroke={G.ink} strokeWidth="6" strokeLinecap="round" /><path d="M -17 20 Q -2 14 15 21 Q 0 28 -17 20 Z" fill={G.skinShade} /></g>;
  const h = 7 + 30 * open;
  return <g transform="translate(-46 130)"><path d={`M ${-w} 5 Q -4 ${-7} ${w} 6 Q ${w * 0.7} ${h + 7} 0 ${h + 7} Q ${-w * 0.75} ${h + 6} ${-w} 5 Z`} fill="#2A2927" /><path d={`M ${-w + 6} 4 Q -4 -5 ${w - 6} 5 L ${w - 11} 10 Q -2 4 ${-w + 11} 9 Z`} fill={G.eye} /><path d={`M ${-w * 0.45} ${h + 5} Q 0 ${h * 0.55} ${w * 0.45} ${h + 5} Z`} fill={G.skinDeep} /><path d={`M -15 ${h + 19} Q 0 ${h + 13} 15 ${h + 19} Q 0 ${h + 25} -15 ${h + 19} Z`} fill={G.skinShade} /></g>;
};
const STUB = [[-88, 150], [-80, 168], [-70, 184], [-54, 194], [-40, 200], [-24, 202], [-8, 198], [8, 190], [22, 180], [36, 168], [48, 154], [58, 140], [68, 124], [76, 108], [-62, 172], [-44, 182], [-26, 186], [-8, 180], [10, 170], [26, 156], [40, 140], [52, 122], [62, 104], [-90, 134], [34, 120], [46, 102], [18, 150], [-72, 158]];
export const Head2 = ({lid = 0.56, lidFar, blink = 0, look = -0.55, lookY = 0.25, brow = 0, browNear = 0, open = 0, wide = 1, droop = 0.75, smirk = 0, bag = 0.6, tilt = -3, headset = true}) => {
  const L = Math.max(lid, blink), Lf = Math.max(lidFar ?? lid, blink);
  return (
    <g transform={`rotate(${tilt} 80 220)`}>
      {/* back hair */}
      <path d="M 60 -200 C 150 -206 182 -120 172 -30 C 168 40 158 84 134 112 L 92 100 Z" fill={G.hair} />
      {/* face */}
      <path d="M -104 -140 C -120 -100 -121 -70 -116 -46 C -110 -32 -108 -20 -111 -6 C -121 14 -119 32 -109 52 C -99 76 -97 96 -99 116 C -98 150 -86 188 -60 205 C -40 217 -8 215 14 203 C 54 181 90 138 106 84 L 128 20 L 122 -130 Z" fill={G.skin} />
      {/* planes: temple, hollow cheek, jaw */}
      <path d="M 122 -130 L 128 20 L 106 84 C 92 134 58 176 20 200 C 46 160 58 128 56 96 C 54 72 66 50 82 34 C 88 -20 84 -70 78 -118 Z" fill={G.skinShade} opacity="0.75" />
      <path d="M 66 50 C 40 66 26 88 24 116 C 40 104 58 84 66 50 Z" fill={G.skinShade} opacity="0.85" />
      <path d="M -109 52 C -99 76 -97 96 -99 116 C -90 104 -88 84 -92 66 Z" fill={G.skinShade} opacity="0.9" />
      <path d="M -112 -96 C -60 -74 40 -76 118 -98 L 122 -140 L -104 -146 Z" fill={G.skinShade} opacity="0.8" />
      {/* forehead creases */}
      <path d="M -84 -70 Q -40 -78 -12 -70 M -2 -72 Q 30 -78 58 -68" fill="none" stroke={G.skinShade} strokeWidth="4" strokeLinecap="round" opacity={0.7 + brow * 0.3} />
      {/* eyes */}
      <Eye x={-74} y={-2} rx={25} ry={17} lid={Lf} look={look} lookY={lookY} id="e2f" bag={bag} />
      <Eye x={24} y={-2} rx={32} ry={19} lid={L} look={look} lookY={lookY} id="e2n" bag={bag} />
      {/* brows: inner ends a little higher, tired not angry */}
      <path d="M -54 -46 C -72 -52 -94 -46 -112 -33 L -110 -23 C -94 -34 -74 -37 -54 -33 Z" fill={G.hair} transform={`translate(0 ${-brow * 12})`} />
      <path d="M -10 -47 C 14 -54 46 -46 70 -29 L 67 -19 C 42 -33 14 -37 -9 -32 Z" fill={G.hair} transform={`translate(0 ${-(brow + browNear) * 12})`} />
      {/* nose */}
      <path d="M -26 -26 C -22 10 -16 34 -4 58 C 2 74 -12 84 -30 80 C -40 88 -60 88 -70 76 C -60 72 -48 78 -40 70 C -34 40 -34 6 -36 -26 Z" fill={G.skinShade} /><path d="M -48 10 C -54 36 -66 52 -74 66 C -74 74 -70 78 -64 78 C -52 74 -44 62 -40 44 Z" fill={G.skinLight} opacity="0.75" /><path d="M -34 78 Q -22 70 -12 78 M -66 77 Q -60 74 -55 79" fill="none" stroke={G.skinDeep} strokeWidth="5" strokeLinecap="round" />
      {/* folds */}
      <path d="M 2 78 C 14 94 18 112 14 130 M -88 80 C -96 94 -98 108 -96 122" fill="none" stroke={G.skinDeep} strokeWidth="4.500" strokeLinecap="round" opacity="0.7" />
      {/* thin moustache he keeps meaning to shave */}
      <g fill={G.hair} opacity="0.8"><path d="M -90 119 C -80 106 -66 101 -53 106 C -62 111 -76 112 -90 119 Z" /><path d="M -38 106 C -22 101 -6 106 6 120 C -10 113 -26 112 -38 106 Z" /></g>
      {[-82, -72, -62, -28, -18, -8, 0].map((x, i) => <path key={x} d={`M ${x} ${111 + (i % 2)} v 6`} stroke={G.hair} strokeWidth="2.400" strokeLinecap="round" opacity="0.45" />)}
      {STUB.map(([x, y], i) => <path key={i} d={`M ${x} ${y} l ${(i % 3) - 1} 7`} stroke={G.skinDeep} strokeWidth="3" strokeLinecap="round" opacity="0.8" />)}
      <Lips open={open} wide={wide} droop={droop} smirk={smirk} />
      {/* limp, overdue-for-a-cut hair: strands fall straight down */}
      <path d="M -116 -52 C -148 -140 -124 -222 -26 -236 C 74 -248 160 -204 170 -110 C 174 -60 168 -10 156 34 L 128 30 C 128 0 122 -22 112 -44 L 100 -92 C 96 -76 92 -64 82 -50 C 78 -72 70 -90 58 -104 C 54 -84 44 -68 30 -56 C 30 -78 24 -96 14 -110 C 6 -86 -8 -64 -30 -44 C -26 -72 -30 -94 -38 -110 C -48 -88 -62 -70 -82 -56 C -78 -78 -82 -94 -88 -106 C -96 -88 -106 -70 -116 -52 Z" fill={G.hair} />
      <path d="M -28 -230 C -48 -190 -52 -150 -44 -116 M -10 -232 C 6 -194 14 -156 12 -116 M 14 -230 C 54 -200 66 -160 62 -110 M -58 -222 C -86 -186 -94 -150 -90 -112" fill="none" stroke={G.hairLight} strokeWidth="5" strokeLinecap="round" />
      <path d="M 88 -226 C 96 -246 112 -254 130 -250 C 118 -244 114 -232 118 -216 Z M 108 -214 C 122 -230 138 -232 152 -224 C 140 -222 134 -212 134 -200 Z" fill={G.hair} />
      {headset ? <g>
        <path d="M 138 -30 C 146 -186 80 -258 -8 -256 C -52 -256 -86 -238 -108 -204" fill="none" stroke={grey(44)} strokeWidth="25" strokeLinecap="round" /><path d="M 132 -40 C 136 -178 76 -248 -8 -248 C -48 -248 -78 -234 -100 -204" fill="none" stroke={grey(104)} strokeWidth="6" strokeLinecap="round" />
        <path d="M 138 74 C 134 150 66 202 -18 182" fill="none" stroke={grey(30)} strokeWidth="10" strokeLinecap="round" /><ellipse cx="-30" cy="178" rx="23" ry="14" fill={grey(20)} transform="rotate(12 -30 178)" /><path d="M -46 170 Q -30 162 -14 170" stroke={grey(84)} strokeWidth="3" fill="none" />
        <ellipse cx="116" cy="20" rx="25" ry="60" fill={grey(18)} /><ellipse cx="142" cy="20" rx="42" ry="60" fill={grey(40)} /><ellipse cx="150" cy="20" rx="29" ry="45" fill={grey(62)} /><path d="M 130 -14 Q 150 -34 168 -12" fill="none" stroke={grey(120)} strokeWidth="5" strokeLinecap="round" /><rect x="126" y="-52" width="24" height="30" rx="7" fill={grey(56)} />
      </g> : null}
    </g>
  );
};
const Fold = ({d, o = 0.55}) => <path d={d} fill={G.shirtDeep} opacity={o} />;
/* hunched torso */
export const Body2 = ({breath = 0}) => (
  <g transform={`translate(0 ${-breath * 3})`}>
    <path d="M 120 330 C 220 270 356 330 372 470 L 386 640 H 150 Z" fill={grey(26)} /><path d="M 236 298 C 316 312 366 380 374 480" fill="none" stroke={grey(84)} strokeWidth="6" />
    <path d="M 14 150 L 120 90 L 164 300 L 60 350 L 6 300 Z" fill={G.skinShade} /><path d="M 22 196 C 60 200 96 172 122 128 L 140 214 C 100 246 50 252 18 236 Z" fill={G.skinDeep} />
    <path d="M 26 250 C -40 276 -112 306 -146 366 C -178 430 -186 520 -186 640 H 338 C 346 540 340 420 300 342 C 268 290 206 262 142 232 L 82 330 Z" fill="url(#b2)" />
    <path d="M 142 232 C 206 262 268 290 300 342 C 306 354 311 368 315 382 C 282 326 220 292 152 262 Z" fill={G.shirtLight} opacity="0.55" />
    <Fold d="M 60 330 C 70 420 40 520 60 640 H 96 C 80 520 104 420 84 330 Z" o={0.35} /><Fold d="M -120 400 C -100 440 -60 460 -20 456 C -60 480 -110 470 -132 440 Z" /><Fold d="M -160 520 C -110 530 -60 560 -36 600 C -84 580 -130 566 -170 570 Z" o={0.4} /><Fold d="M 240 380 C 210 440 160 470 118 476 C 170 490 226 470 256 420 Z" /><Fold d="M 252 500 C 220 550 170 580 120 590 C 180 610 246 580 272 540 Z" o={0.4} />
    <path d="M 26 236 L -14 330 L 44 318 L 84 332 L 60 262 Z" fill={G.shirtLight} /><path d="M 146 214 L 176 292 L 122 312 L 84 332 L 100 268 Z" fill={G.shirtLight} /><path d="M 26 236 L 44 318 L 84 332 L 60 262 Z M 146 214 L 122 312 L 84 332 L 100 268 Z" fill={G.shirtDark} opacity="0.45" />
    <path d="M 38 262 C 26 330 16 380 14 436 M 130 262 C 96 340 50 400 24 436" fill="none" stroke={grey(48)} strokeWidth="11" /><g transform="translate(18 436) rotate(-3)"><rect x="-42" y="0" width="84" height="108" rx="7" fill={G.paper} /><rect x="-42" y="0" width="84" height="22" rx="5" fill={grey(60)} /><circle cy="50" r="17" fill={G.skinShade} /><path d="M -17 48 A 17 17 0 0 1 17 48 Q 0 40 -17 48 Z" fill={G.hair} /><path d="M -6 57 Q 0 54 6 57" stroke={G.ink} strokeWidth="2.500" fill="none" /><text y="93" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="19" fill={grey(44)}>SABAR</text></g>
  </g>
);
const Limb = ({d, w = 62, c = G.skin}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const TypeHand = ({x, y, f = 1, tap = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${f} 1)`}><path d="M 46 -30 C 10 -40 -24 -30 -48 -10 C -62 2 -84 14 -90 26 C -92 36 -80 38 -70 32 C -78 42 -72 50 -60 44 C -60 54 -48 56 -40 48 C -34 56 -20 54 -14 44 C 6 40 34 34 50 24 Z" fill={G.skin} /><path d="M -70 32 L -44 14 M -60 44 L -30 24 M -40 48 L -14 30" stroke={G.skinShade} strokeWidth="5" strokeLinecap="round" /><path d="M 50 24 C 34 34 6 40 -14 44 C 4 26 30 14 48 6 Z" fill={G.skinShade} /></g>
);
/* near arm = screen right */
export const ArmsType = ({tap = 0}) => (
  <g>
    <Limb d="M -150 520 L -170 600 L -112 628" c={G.skinShade} w={54} /><TypeHand x={-96} y={626 + tap * 4} />
    <Limb d="M 300 470 L 338 592 L 96 640" /><path d="M 344 606 C 350 640 250 650 96 672 L 92 650 C 220 634 312 610 344 606 Z" fill={G.skinShade} />
    <path d="M 214 360 C 250 312 318 340 334 420 L 368 552 C 340 584 282 588 256 566 L 218 440 Z" fill="url(#b2)" /><path d="M 368 552 C 340 584 282 588 256 566 L 252 548 C 282 566 336 562 364 536 Z" fill={G.shirtDeep} opacity="0.7" /><Fold d="M 262 420 C 250 470 268 520 300 548 C 276 500 272 460 286 424 Z" />
    <TypeHand x={66} y={648 - tap * 4} />
  </g>
);
export const ArmsChin = () => (
  <g>
    <Limb d="M -150 520 L -170 600 L -112 628" c={G.skinShade} w={54} /><TypeHand x={-96} y={626} />
    <path d="M 214 370 C 250 322 326 350 344 440 L 372 590 C 340 640 262 640 236 596 L 218 450 Z" fill="url(#b2)" /><Fold d="M 262 430 C 250 480 262 560 300 600 C 276 540 272 480 286 434 Z" />
    <path d="M 330 640 C 300 672 232 668 214 632 C 170 520 130 400 92 270 L 150 236 C 206 350 280 480 336 600 Z" fill={G.skin} /><path d="M 330 640 C 336 620 336 610 336 600 C 280 480 206 350 150 236 L 134 246 C 190 370 260 500 306 654 Z" fill={G.skinShade} />
  </g>
);
export const FistFront = () => <g><path d="M 40 180 C 34 150 60 128 96 126 C 136 124 164 146 164 184 C 164 226 150 262 116 272 C 78 280 52 250 40 180 Z" fill={G.skin} /><path d="M 48 176 C 66 160 92 158 108 168 M 52 202 C 70 188 94 186 110 196 M 62 230 C 76 218 98 216 112 224" fill="none" stroke={G.skinShade} strokeWidth="6" strokeLinecap="round" /><path d="M 164 184 C 164 226 150 262 116 272 C 140 240 146 200 138 140 C 154 150 164 164 164 184 Z" fill={G.skinShade} /></g>;
export const ArmsMinyak = () => (
  <g>
    <Limb d="M -150 520 L -170 600 L -112 628" c={G.skinShade} w={54} /><TypeHand x={-96} y={626} />
    <path d="M 214 360 C 250 312 330 340 352 410 L 372 520 C 340 566 270 560 246 520 L 218 440 Z" fill="url(#b2)" />
    <path d="M 366 500 C 372 540 300 556 268 520 C 230 420 160 240 96 60 L 138 30 C 230 170 330 340 366 500 Z" fill={G.skin} /><path d="M 366 500 C 330 340 230 170 138 30 L 126 38 C 214 190 300 350 330 536 C 352 530 368 520 366 500 Z" fill={G.skinShade} />
  </g>
);
export const MinyakHand = () => <g><MinyakAngin x={62} y={-34} s={0.9} rot={-62} cap={false} shadow={false} /><path d="M 70 -66 C 60 -92 92 -112 124 -96 C 156 -80 164 -34 148 6 C 136 34 98 34 84 6 Z" fill={G.skin} /><path d="M 72 -66 C 88 -76 106 -72 114 -62 M 78 -42 C 92 -50 108 -46 116 -38 M 82 -16 C 96 -24 110 -20 118 -12" fill="none" stroke={G.skinShade} strokeWidth="6" strokeLinecap="round" /></g>;

export const Sabar2 = ({pose = 'type', breath = 0, tap = 0, ...head}) => (
  <g>
    <Body2 breath={breath} />
    {pose === 'chin' ? <ArmsChin /> : null}
    {pose === 'type' ? <ArmsType tap={tap} /> : null}
    <g transform={`translate(0 ${-breath * 2 + (pose === 'chin' ? 8 : 0)})`}><Head2 {...head} tilt={pose === 'chin' ? 8 : head.tilt ?? -3} /></g>
    {pose === 'chin' ? <FistFront /> : null}
    {pose === 'minyak' ? <g><ArmsMinyak /><MinyakHand /></g> : null}
  </g>
);
