import React from 'react';
import {spline, limb, lerp, lerpJ} from './shape';
import {MinyakAngin} from '../v2/Office';

/* MAS SABAR v3. Same man, redrawn: smooth splines, tapered limbs, real fingers, soft shading.
   Origin = middle of the face. He faces screen left. */
export const K = {
  skin: '#B6B3AA', skinHi: '#C6C3BA', sh1: '#9D9A91', sh2: '#827F77', sh3: '#625F58', ink: '#1A1A19', eye: '#ECEBE5',
  hair: '#20201F', hairHi: '#363634', jk: '#8B8C87', jkHi: '#A0A19B', jk1: '#747570', jk2: '#5B5C58', jk3: '#434441', shirt: '#C9C9C3', shirt1: '#A9A9A3', cord: '#3A3B39',
};
export const Defs3 = () => (
  <defs>
    {[2, 4, 8, 14].map((b) => <filter key={b} id={`s${b}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={b} /></filter>)}
    <linearGradient id="gSkin" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor={K.skinHi} /><stop offset="0.55" stopColor={K.skin} /><stop offset="1" stopColor="#A5A299" /></linearGradient>
    <linearGradient id="gHand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={K.skinHi} /><stop offset="1" stopColor="#A9A69D" /></linearGradient>
    <linearGradient id="gJk" x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stopColor="#9A9B95" /><stop offset="0.5" stopColor={K.jk} /><stop offset="1" stopColor="#7A7B76" /></linearGradient>
    <linearGradient id="gSl" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#A2A39D" /><stop offset="0.6" stopColor="#8E8F8A" /><stop offset="1" stopColor="#777873" /></linearGradient>
    <linearGradient id="gHair" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#30302E" /><stop offset="0.6" stopColor={K.hair} /></linearGradient>
    <linearGradient id="gFade" gradientUnits="userSpaceOnUse" x1="200" y1="318" x2="232" y2="430"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id="mFade" maskUnits="userSpaceOnUse" x="-200" y="200" width="800" height="700"><rect x="-200" y="200" width="800" height="700" fill="url(#gFade)" /></mask>
    <linearGradient id="gCup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5C5D5A" /><stop offset="1" stopColor="#333432" /></linearGradient>
  </defs>
);
const Clip = ({id, d, children}) => <g><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}>{children}</g></g>;

/* ------------------------------ face ------------------------------ */
const FACE = spline([[-98, -152], [-113, -106], [-116, -64], [-111, -34], [-108, -12], [-114, 12], [-112, 36], [-103, 62], [-97, 90], [-95, 120], [-89, 154], [-74, 185], [-48, 203], [-16, 207], [18, 198], [54, 174], [84, 138], [104, 96], [117, 48], [122, 0], [120, -70], [112, -150]]);
const FRINGE = spline([
  [118, 62, 1], [111, 14], [107, -30], [99, -66], [90, -92, 1], [80, -74], [60, -60, 1], [62, -76], [59, -94, 1], [38, -70], [2, -53, 1], [12, -74], [13, -94, 1], [-2, -80], [-20, -72, 1], [-16, -84], [-17, -98, 1], [-36, -74], [-66, -60, 1], [-58, -78], [-60, -96, 1], [-76, -84], [-104, -76, 1], [-98, -88], [-99, -100, 1], [-108, -92], [-119, -86, 1],
  [-125, -124], [-118, -172], [-92, -212], [-44, -236], [16, -243], [76, -232], [126, -202], [156, -152], [166, -92], [164, -30], [154, 22], [140, 64]]);
const HAIRBACK = spline([[60, -236], [118, -218], [158, -168], [173, -96], [170, -20], [164, 40], [158, 84], [146, 122], [128, 138], [112, 118], [100, 60], [90, -60]]);
const DOTS = (() => { const o = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const jaw = [[-86, 158], [-66, 184], [-38, 194], [-8, 196], [22, 186], [50, 166], [74, 140], [92, 106]]; for (let i = 0; i < jaw.length - 1; i++) for (let j = 0; j < 7; j++) { const t = r(), inn = r() * 34; const x = lerp(jaw[i][0], jaw[i + 1][0], t), y = lerp(jaw[i][1], jaw[i + 1][1], t); o.push([x - (x + 10) * inn * 0.004, y - inn, 4 + r() * 3, (x + 10) * 0.012]); } return o; })();

const Eye = ({id, x, y, rx, ry, lid, look, lookY}) => {
  const top = -ry + 2 * ry * lid, lidD = `M ${-rx - 1} ${top + 4.5} C ${-rx * 0.5} ${top - 2} ${rx * 0.4} ${top - 2.5} ${rx + 2} ${top + 4}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx={rx + 13} ry={ry + 17} fill={K.sh1} opacity="0.75" filter="url(#s4)" />
      <path d={spline([[-rx - 7, 6, 1], [-rx + 3, ry + 7], [2, ry + 15], [rx - 3, ry + 6], [rx + 8, 3, 1], [rx - 5, ry + 17], [2, ry + 27], [-rx + 4, ry + 18]])} fill={K.sh2} opacity="0.78" />
      <path d={`M ${-rx + 6} ${ry + 24} Q 4 ${ry + 35} ${rx - 2} ${ry + 20}`} fill="none" stroke={K.sh2} strokeWidth="2.200" strokeLinecap="round" opacity="0.65" />
      <Clip id={id} d={spline([[-rx, 1], [-rx * 0.66, -ry * 0.82], [0, -ry], [rx * 0.7, -ry * 0.78], [rx, 0], [rx * 0.64, ry * 0.78], [0, ry], [-rx * 0.66, ry * 0.74]])}>
        <rect x={-rx - 5} y={-ry - 5} width={rx * 2 + 10} height={ry * 2 + 10} fill={K.eye} />
        <circle cx={look * rx * 0.52} cy={lookY * 7 + 3} r={rx * 0.37} fill={K.ink} /><circle cx={look * rx * 0.52 + 4} cy={lookY * 7 - 1} r="2.600" fill="#fff" opacity="0.8" />
        <rect x={-rx - 5} y={top - 1} width={rx * 2 + 10} height="9" fill="#000" opacity="0.13" />
        <path d={`M ${-rx - 6} ${-ry - 8} H ${rx + 6} V ${top + 1} C ${rx * 0.4} ${top - 2.5} ${-rx * 0.5} ${top - 2} ${-rx - 6} ${top + 4} Z`} fill={K.sh2} />
      </Clip>
      <path d={lidD} fill="none" stroke={K.ink} strokeWidth="4.200" strokeLinecap="round" />
      <path d={`M ${-rx * 0.8} ${-ry - 5} Q 0 ${-ry - 13} ${rx * 0.86} ${-ry - 3}`} fill="none" stroke={K.sh2} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </g>
  );
};
const Lips = ({open = 0, wide = 1, smirk = 0}) => {
  const w = 30 * wide, o = Math.max(0, open), y0 = 137, x0 = -44;
  if (o < 0.02) return <g transform={`translate(${x0} ${y0})`}><path d={`M ${-w} ${4 - smirk} Q -3 ${-3.5 + smirk * 8} ${w} ${5 - smirk * 12}`} fill="none" stroke={K.ink} strokeWidth="4.600" strokeLinecap="round" /><path d={spline([[-15, 17], [0, 13.5], [15, 17], [0, 22]])} fill={K.sh1} /></g>;
  const h = 0.5 + 33 * o, d = spline([[-w, 3, 1], [-w * 0.45, -3], [0, -2.5], [w * 0.5, -2.5], [w, 4, 1], [w * 0.72, h * 0.72], [0, h], [-w * 0.72, h * 0.7]]);
  return <g transform={`translate(${x0} ${y0})`}><Clip id="mth" d={d}><rect x="-50" y="-10" width="100" height="60" fill="#292826" /><path d={`M ${-w} -6 H ${w} V ${1 + h * 0.12} Q 0 ${-2.5 + h * 0.36} ${-w} ${1 + h * 0.12} Z`} fill={K.eye} /><ellipse cx="0" cy={h + 3} rx={w * 0.58} ry={h * 0.36} fill="#6E6B66" /></Clip><path d={d} fill="none" stroke={K.ink} strokeWidth="2.600" strokeLinejoin="round" /><path d={spline([[-13, h + 11], [0, h + 8], [13, h + 11], [0, h + 15]])} fill={K.sh1} /></g>;
};
export const Head3 = ({lid = 0.55, blink = 0, look = -0.5, lookY = 0.2, brow = 0, browNear = 0, open = 0, wide = 1, smirk = 0, tilt = -3, nod = 0, turn = 0, headset = true}) => {
  const L = Math.max(lid, blink * 0.985), F = turn * 6;
  return (
    <g transform={`translate(4 ${84 + nod}) rotate(${tilt} 80 170) scale(1.05 0.83)`}>
      <path d={HAIRBACK} fill={K.hair} />
      <path d={FACE} fill="url(#gSkin)" />
      <Clip id="fc3" d={FACE}>
        <path d={spline([[84, -160], [80, -70], [86, -8], [72, 40], [54, 84], [44, 122], [28, 162], [2, 214], [140, 214], [150, -160]])} fill={K.sh1} opacity="0.85" filter="url(#s2)" />
        <path d={spline([[84, 34], [56, 72], [40, 112], [44, 134], [70, 104], [88, 70]])} fill={K.sh2} opacity="0.42" filter="url(#s4)" />
        <path d={spline([[-116, 44], [-104, 74], [-98, 116], [-90, 110], [-91, 80], [-100, 52]])} fill={K.sh1} opacity="0.9" filter="url(#s2)" />
        <path d={spline([[-100, 128], [-80, 166], [-44, 186], [-4, 188], [36, 170], [70, 134], [100, 90], [120, 120], [60, 220], [-60, 226], [-110, 180]])} fill={K.sh2} opacity="0.3" filter="url(#s8)" />
        <path d={FRINGE} fill={K.sh2} opacity="0.55" transform="translate(-4 15)" filter="url(#s4)" />
        {DOTS.map(([x, y, h, k], i) => <path key={i} d={`M ${x} ${y} l ${k} ${h}`} stroke={K.sh3} strokeWidth="1.700" strokeLinecap="round" opacity="0.3" />)}
      </Clip>
      <g transform={`translate(${F} 0)`}>
        <Eye id="ef3" x={-72} y={-3} rx={25} ry={20} lid={L} look={look} lookY={lookY} />
        <Eye id="en3" x={25} y={-3} rx={32} ry={22.5} lid={L} look={look} lookY={lookY} />
        <path d={spline([[-52, -50, 1], [-70, -57], [-92, -52], [-111, -38, 1], [-108, -30, 1], [-91, -41], [-71, -45], [-53, -39, 1]])} fill={K.hair} transform={`translate(0 ${-brow * 11})`} />
        <path d={spline([[-12, -51, 1], [12, -58], [42, -52], [70, -34, 1], [67, -26, 1], [40, -40], [12, -46], [-11, -39, 1]])} fill={K.hair} transform={`translate(0 ${-(brow + browNear) * 11})`} />
        {/* nose */}
        <path d={spline([[-31, -40, 1], [-22, 4], [-9, 44], [2, 66], [-2, 79], [-18, 83], [-34, 82], [-39, 60], [-35, 10]])} fill={K.sh1} opacity="0.95" filter="url(#s2)" />
        <path d={spline([[-50, 0], [-60, 34], [-74, 60], [-77, 72], [-68, 80], [-54, 78], [-46, 60], [-42, 26]])} fill={K.skinHi} opacity="0.75" filter="url(#s2)" />
        <path d={spline([[-65, 40], [-77, 61], [-78, 73], [-69, 80], [-59, 79]], false)} fill="none" stroke={K.sh2} strokeWidth="2.800" strokeLinecap="round" />
        <path d={spline([[-60, 79], [-44, 82], [-30, 80], [-12, 81], [-2, 76], [-6, 85], [-26, 89], [-46, 89]])} fill={K.sh2} opacity="0.9" /><ellipse cx="-24" cy="80" rx="7" ry="3" fill={K.sh3} /><ellipse cx="-58" cy="79.500" rx="4.500" ry="2.400" fill={K.sh3} />
        <path d={spline([[6, 78], [17, 96], [20, 116], [15, 132]], false)} fill="none" stroke={K.sh2} strokeWidth="3" strokeLinecap="round" opacity="0.8" /><path d={spline([[-90, 84], [-94, 100], [-93, 116]], false)} fill="none" stroke={K.sh2} strokeWidth="2.400" strokeLinecap="round" opacity="0.6" />
        <path d={spline([[-86, 119, 1], [-70, 106], [-56, 102], [-45, 105], [-33, 102], [-12, 107], [6, 120, 1], [-12, 114], [-34, 110], [-45, 112], [-57, 110], [-72, 113]])} fill="#32312D" opacity="0.92" />{Array.from({length: 19}, (_, i) => { const x = -78 + i * 4.2, u = (x + 40) / 42; return <path key={i} d={`M ${x} ${108 + u * u * 5} q ${u * 2} 5 ${u * 5} ${9 + (i % 3) * 1.6}`} fill="none" stroke="#32312D" strokeWidth="3" strokeLinecap="round" opacity="0.62" />; })}
        <Lips open={open} wide={wide} smirk={smirk} />
      </g>
      <path d={FRINGE} fill="url(#gHair)" />
      <Clip id="hr3" d={FRINGE}><path d={spline([[-96, -170], [-40, -204], [30, -208], [94, -184], [98, -170], [30, -190], [-40, -184], [-92, -152]])} fill={K.hairHi} opacity="0.75" filter="url(#s4)" />
        {[[[-30, -226], [-52, -172], [-50, -118]], [[14, -230], [6, -170], [0, -116]], [[56, -222], [66, -164], [54, -112]], [[-70, -210], [-94, -160], [-90, -116]]].map((p, i) => <path key={i} d={spline(p, false)} fill="none" stroke="#111110" strokeWidth="2.600" opacity="0.55" strokeLinecap="round" />)}</Clip>
      {headset ? <g>
        <path d={spline([[150, -46, 1], [152, -120], [128, -194], [76, -242], [6, -260], [-50, -252], [-92, -222, 1], [-84, -211, 1], [-46, -236], [6, -243], [66, -226], [110, -182], [130, -116], [126, -46, 1]])} fill="#4A4B48" /><path d={spline([[143, -60], [142, -122], [119, -188], [70, -233], [6, -251], [-46, -244], [-84, -219]], false)} fill="none" stroke="#7C7D79" strokeWidth="3.600" strokeLinecap="round" />
        <path d={spline([[126, 74], [118, 124], [82, 162], [32, 178], [-10, 177]], false)} fill="none" stroke="#232322" strokeWidth="7" strokeLinecap="round" /><path d={spline([[122, 80], [113, 122], [79, 157], [32, 173]], false)} fill="none" stroke="#51524F" strokeWidth="1.800" strokeLinecap="round" />
        <path d={limb([[-2, 178, 9], [-18, 176, 11.5], [-36, 171, 10]])} fill="#1B1B1A" /><path d="M -40 165 Q -22 164 -6 170" stroke="#565653" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d={limb([[136, -62, 11], [136, -30, 13]])} fill="#5A5B58" /><ellipse cx="113" cy="18" rx="23" ry="57" fill="#191918" /><ellipse cx="138" cy="18" rx="39" ry="58" fill="#2C2D2B" /><ellipse cx="146" cy="18" rx="30" ry="47" fill="url(#gCup)" /><ellipse cx="149" cy="18" rx="21" ry="35" fill="none" stroke="#2F302E" strokeWidth="2.600" /><path d={spline([[124, -18], [138, -28], [156, -25]], false)} fill="none" stroke="#8D8E8A" strokeWidth="3" strokeLinecap="round" />
      </g> : null}
    </g>
  );
};

/* ------------------------------ hands ------------------------------ */
const Finger = ({J, id, edge = K.sh3, g = 2.2}) => (
  <g><path d={limb(J, {grow: g})} fill={edge} /><path d={limb(J)} fill="url(#gHand)" />
    <Clip id={id} d={limb(J)}><path d={limb(J, {dx: 5, dy: 7})} fill={K.sh1} opacity="0" /><path d={limb(J.map(([x, y, r]) => [x + r * 0.95, y + r * 0.35, r * 0.62]))} fill={K.sh1} opacity="0.7" filter="url(#s2)" /></Clip></g>
);
/* ------------------------------ jacket ------------------------------ */
const Fold = ({p, o = 0.8, c = K.jk2, b = 0}) => <path d={spline(p)} fill={c} opacity={o} filter={b ? `url(#s${b})` : undefined} />;
const Sleeve = ({J, id, children, light = true}) => { const d = limb(J, {caps: [1, 0]}); return <g><path d={limb(J, {grow: 4, caps: [1, 0]})} fill="#2C2D2A" opacity="0.5" filter="url(#s4)" /><path d={d} fill="url(#gSl)" /><Clip id={id} d={d}>{children}</Clip></g>; };
const Cuff = ({x, y, a, w = 34}) => <g transform={`translate(${x} ${y}) rotate(${a})`}><path d={spline([[-13, -w - 1], [2, -w - 5], [17, -w - 1], [20, 0], [17, w + 1], [2, w + 4], [-13, w], [-17, 0]])} fill={K.jk1} />{[-0.72, -0.44, -0.15, 0.15, 0.44, 0.72].map((k) => <path key={k} d={`M -15 ${k * w} L 18 ${k * (w + 2)}`} stroke={K.jk2} strokeWidth="2.200" opacity="0.5" />)}<path d={spline([[-13, -w - 1], [-17, 0], [-13, w]], false)} stroke={K.jk3} strokeWidth="3" fill="none" opacity="0.4" filter="url(#s2)" /></g>;
const TORSO = spline([[34, 262], [-26, 284], [-88, 314], [-134, 364], [-162, 436], [-176, 530], [-182, 660, 1], [340, 660, 1], [342, 540], [328, 440], [296, 366], [246, 316], [192, 284], [146, 258], [92, 300]]);
export const Chair3 = () => <g><path d={spline([[120, 660, 1], [126, 420], [170, 320], [262, 288], [346, 330], [384, 430], [394, 660, 1]])} fill="#1F201E" /><path d={spline([[214, 296], [300, 298], [360, 356], [385, 450]], false)} fill="none" stroke="#50514E" strokeWidth="3.500" strokeLinecap="round" /></g>;
export const Torso3 = ({breath = 0}) => (
  <g transform={`translate(0 ${-breath * 3.500})`}>
    {/* hood lying on his back */}
    <path d={spline([[40, 250], [84, 190], [146, 168], [212, 184], [256, 228], [274, 286], [240, 340], [120, 340]])} fill={K.jk1} /><path d={spline([[110, 214], [156, 196], [208, 214], [238, 258], [232, 300], [196, 250], [150, 226]])} fill={K.jk2} opacity="0.8" filter="url(#s4)" /><path d={spline([[128, 182], [186, 186], [236, 222], [262, 276]], false)} fill="none" stroke={K.jkHi} strokeWidth="3.500" strokeLinecap="round" opacity="0.7" />
    <path d={spline([[8, 168], [60, 160], [112, 96], [136, 180], [158, 268], [120, 330], [60, 356], [28, 318], [24, 240]])} fill={K.sh1} /><path d={spline([[14, 196], [54, 198], [96, 168], [124, 120], [140, 190], [120, 236], [74, 254], [24, 240]])} fill={K.sh2} filter="url(#s2)" opacity="0.95" />
    <path d={TORSO} fill="url(#gJk)" />
    <Clip id="ts3" d={TORSO}>
      <Fold p={[[190, 280], [262, 322], [306, 392], [330, 480], [360, 480], [350, 300], [230, 260]]} c={K.jkHi} o={0.5} b={8} />
      <Fold p={[[-186, 470], [-150, 500], [-120, 580], [-112, 670], [-200, 670]]} c={K.jk1} o={0.8} b={4} />
      <Fold p={[[186, 372, 1], [170, 430], [132, 474], [84, 496, 1], [140, 490], [186, 452], [206, 404]]} /><Fold p={[[-122, 372, 1], [-112, 410], [-84, 440], [-46, 452, 1], [-86, 460], [-122, 438], [-134, 402]]} o={0.65} />
      <Fold p={[[196, 470, 1], [172, 540], [118, 584], [60, 600, 1], [70, 680], [240, 680], [230, 520]]} c={K.jk2} o={0.72} />
      <Fold p={[[-150, 520, 1], [-104, 534], [-60, 566], [-34, 606, 1], [-78, 588], [-120, 572], [-152, 560]]} o={0.6} />
      <Fold p={[[60, 420], [66, 500], [58, 580], [62, 670], [38, 670], [40, 560], [44, 480]]} c={K.jk1} o={0.7} b={2} />
    </Clip>
    {/* shirt, lanyard */}
    <path d={spline([[30, 252, 1], [18, 300], [18, 360], [32, 424, 1], [70, 380], [108, 326], [140, 262, 1], [96, 316], [58, 306]])} fill={K.shirt1} /><path d={spline([[30, 246, 1], [4, 300], [2, 324, 1], [34, 312], [60, 326, 1], [52, 288]])} fill={K.shirt} /><path d={spline([[140, 240, 1], [150, 282], [140, 312, 1], [104, 312], [60, 326, 1], [98, 290]])} fill={K.shirt} /><path d={spline([[30, 246, 1], [52, 288], [60, 326, 1], [98, 290], [140, 240, 1], [92, 280]])} fill={K.sh2} />
    <path d={spline([[26, 300], [26, 380], [32, 452]], false)} fill="none" stroke={K.cord} strokeWidth="8" strokeLinecap="round" /><path d={spline([[122, 306], [82, 380], [40, 452]], false)} fill="none" stroke={K.cord} strokeWidth="8" strokeLinecap="round" />
    {/* hood edge running into the zip */}
    <path d={spline([[36, 244, 1], [-10, 276], [-26, 330], [-6, 400], [28, 456, 1], [30, 430], [12, 372], [6, 320], [16, 276]])} fill={K.jkHi} /><path d={spline([[146, 238, 1], [188, 268], [190, 316], [142, 378], [84, 426], [44, 470, 1], [42, 444], [84, 396], [130, 340], [152, 290]])} fill={K.jkHi} />
    <path d={spline([[-6, 330], [12, 392], [30, 440]], false)} fill="none" stroke={K.jk1} strokeWidth="2.500" opacity="0.8" /><path d={spline([[176, 312], [128, 366], [70, 420]], false)} fill="none" stroke={K.jk1} strokeWidth="2.500" opacity="0.8" />
    <path d={spline([[36, 458], [40, 530], [32, 600], [34, 670]], false)} fill="none" stroke={K.jk3} strokeWidth="5" /><path d={spline([[41, 462], [45, 530], [37, 600], [39, 670]], false)} fill="none" stroke={K.jkHi} strokeWidth="1.800" opacity="0.7" />
    <g transform="translate(36 452) rotate(-2)"><rect x="-5" y="-8" width="10" height="16" rx="3" fill="#C9C9C4" /><rect x="-36" y="6" width="72" height="94" rx="7" fill="#000" opacity="0.2" transform="translate(4 5)" /><rect x="-36" y="6" width="72" height="94" rx="7" fill="#DDDCD6" /><path d="M -36 24 V 13 Q -36 6 -29 6 H 29 Q 36 6 36 13 V 24 Z" fill="#4C4D4A" /><circle cy="49" r="15" fill={K.sh1} /><path d="M -15 47 A 15 15 0 0 1 15 47 Q 0 40 -15 47 Z" fill={K.hair} /><path d="M -5 56 Q 0 53.500 5 56" stroke={K.ink} strokeWidth="1.800" fill="none" /><text y="87" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="16" fill="#3A3B39">SABAR</text></g>
    {/* hood cords */}
    <path d={spline([[-8, 396], [-14, 440], [-8, 486]], false)} fill="none" stroke={K.shirt1} strokeWidth="5" strokeLinecap="round" /><path d={spline([[108, 398], [114, 444], [106, 494]], false)} fill="none" stroke={K.shirt1} strokeWidth="5" strokeLinecap="round" />
    {/* far sleeve, vanishes behind the monitor */}
    <Clip id="fa3" d={TORSO}><path d={spline([[-104, 392, 1], [-92, 470], [-108, 560], [-116, 680, 1], [-230, 680, 1], [-200, 440]])} fill={K.jk1} opacity="0.9" /><path d={spline([[-104, 392], [-92, 470], [-108, 560], [-116, 670]], false)} fill="none" stroke={K.jk3} strokeWidth="3" opacity="0.6" strokeLinecap="round" /><Fold p={[[-150, 480, 1], [-128, 530], [-138, 590], [-160, 630, 1], [-148, 570], [-158, 520]]} o={0.6} /></Clip>
  </g>
);
const shoulderShade = [[214, 360], [200, 440], [216, 520], [246, 580], [190, 600], [170, 440]];
/* One hand, one arm: m = 0 typing, m = 1 loosely closed. Everything in between is a real pose, so he can travel. */
const R90 = (J) => J.map(([x, y, r]) => [-y, x, r]);
const FT = [
  [[-84, -30, 14.5], [-126, -40, 13], [-162, -22, 10.5], [-181, 12, 7]], [[-84, -18, 15], [-123, -25, 13.5], [-155, -5, 11], [-171, 31, 7.5]],
  [[-76, -5, 14.5], [-109, -9, 13], [-138, 12, 10.8], [-151, 46, 7]], [[-62, 8, 13.5], [-91, 7, 11.5], [-113, 26, 9.2], [-123, 53, 6.2]]];
const FC = [[[10, -82, 15.5], [-20, -100, 14.5], [-49, -93, 13], [-60, -72, 10]], [[6, -61, 16], [-28, -75, 15], [-58, -65, 13.5], [-66, -43, 10.5]], [[3, -38, 15.5], [-29, -49, 14.5], [-56, -38, 13], [-61, -18, 10]], [[0, -16, 14], [-26, -25, 13], [-48, -14, 11.5], [-51, 3, 8.500]]];
const BT = R90([[18, 29], [-10, 31], [-40, 30], [-66, 22], [-84, 8], [-100, -8], [-112, -26], [-112, -40], [-94, -47], [-60, -46], [-20, -38], [16, -31]]).map(([x, y]) => [x, y]);
const BC = [[-24, 18], [-28, -4], [-30, -30], [-30, -54], [-24, -80], [-10, -96], [12, -99], [32, -84], [40, -62], [40, -38], [33, -8], [27, 18]];
export const Hand3 = ({m = 0, tap = [0, 0, 0, 0], hold = null}) => {
  const fl = Math.sin(Math.min(1, Math.max(0, m)) * Math.PI) * 0.35; // fingers relax open while travelling
  const F = FT.map((T, i) => { const t = T.map(([x, y, r], j) => [x, y - tap[i] * [0, 4.9, 7, 7][j], r]); const J = lerpJ(R90(t), FC[i], m); return J.map(([x, y, r], j) => [x + fl * [0, 8, 22, 34][j], y - fl * [0, 6, 20, 40][j], r]); });
  const back = spline(BT.map(([x, y], i) => [lerp(x, BC[i][0], m), lerp(y, BC[i][1], m)])), ord = m > 0.5 ? [3, 2, 1, 0] : [0, 1, 2, 3], kn = F.map((J) => J[0]);
  const edge = '#7A776F';
  return (
    <g>{hold}
      <path d={limb(lerpJ(R90([[-54, 18, 13], [-78, 34, 11.5], [-96, 42, 9]]), [[-4, -30, 12], [-14, -40, 11], [-22, -44, 9]], m))} fill={K.sh2} />
      {ord.map((i) => <Finger key={i} J={F[i]} id={`h3f${i}`} edge={edge} g={1.5} />)}
      <path d={back} fill="url(#gHand)" />
      <Clip id="h3b" d={back}><path d={spline(lerpJ(R90([[30, 6], [-20, 12], [-56, 10], [-84, 6], [-60, 44], [30, 44]]), [[12, 30], [18, -20], [16, -60], [24, -110], [60, -110], [60, 30]], m))} fill={K.sh1} opacity="0.75" filter="url(#s4)" />
        {[[[-94, -30], [-66, -28]], [[-88, -17], [-58, -17]], [[-76, -3], [-48, -5]]].map((p, i) => <path key={i} d={spline(R90(p.map((q) => [...q, 0])).map(([x, y]) => [x, y]), false)} stroke={K.sh1} strokeWidth="4" strokeLinecap="round" filter="url(#s2)" opacity={0.7 * (1 - m)} fill="none" />)}</Clip>
      {kn.map(([x, y], i) => <ellipse key={i} cx={x - 4 - 2 * m} cy={y - 6 + 2 * m} rx="7" ry="9" fill={K.skinHi} opacity={0.6 * (1 - m)} filter="url(#s2)" />)}
    </g>
  );
};
export const UP = {chin: {wx: 140, wy: 284, rot: -8}, minyak: {wx: 62, wy: 300, rot: -12}};
export const Arm3 = ({m = 0, to = 'chin', tap, breath = 0, lift = 0, hold}) => {
  const U = UP[to], q = Math.min(1, m), ex = lerp(312, 312, q), ey = lerp(602, 622, q);
  const a0 = Math.atan2(664 - 602, 104 - 312) , a1 = Math.atan2(U.wy - 622, U.wx - 312) + Math.PI * 2, l0 = Math.hypot(664 - 602, 104 - 312), l1 = Math.hypot(U.wy - 622, U.wx - 312);
  const A = lerp(a0, a1, m) + lift * 0.02, len = lerp(l0, l1, m), ux = Math.cos(A), uy = Math.sin(A), at = (k, side = 0) => [ex + ux * len * k - uy * side, ey + uy * len * k + ux * side];
  const J = [[...at(0), 56], [...at(0.3, -4), lerp(50, 52, q)], [...at(0.58, -2), lerp(43, 45, q)], [...at(0.8), 39], [...at(0.95), 37]], [wx, wy] = at(1), rot = lerp(-97, U.rot, m), deg = A * 180 / Math.PI;
  const below = [[...at(-0.1, -40), 34], [...at(0.35, -36), 24], [...at(0.7, -32), 20], [...at(1.05, -30), 18]];
  return (
    <g>
      <path d={spline([[lerp(60, 220, q), 690], [lerp(200, 320, q), 702], [lerp(340, 390, q), 670], [380, 640], [340, 625], [lerp(160, 240, q), 655]])} fill="#000" opacity="0.35" filter="url(#s8)" />
      {q < 0.5 ? <path d={spline([[-76, 712], [-20, 734], [50, 726], [120, 704], [110, 680], [-10, 694]])} fill="#000" opacity={0.34 * (1 - q * 2)} filter="url(#s4)" /> : null}
      <g mask="url(#mFade)">
      <Sleeve id="su3" J={[[246, 372 - breath * 3, 66], [lerp(282, 290, q), 450 - breath * 2, 66], [lerp(308, 320, q), 540, 62], [lerp(308, 318, q), lerp(606, 616, q), 55]]}>
        <Fold p={shoulderShade} c={K.jk1} o={0.8} b={4} /><Fold p={[[330, 380], [352, 480], [360, 600], [390, 600], [390, 380]]} c={K.jkHi} o={0.7} b={4} /><Fold p={[[236, 472, 1], [264, 501], [306, 514], [358, 504, 1], [312, 536], [262, 531]]} o={0.62} /><Fold p={[[250, 540, 1], [282, 556], [326, 556], [366, 536, 1], [330, 578], [280, 580]]} o={0.6} />
      </Sleeve></g>
      <g transform={`translate(${wx} ${wy}) rotate(${rot})`}><Hand3 m={q} tap={tap} hold={hold} /></g>
      <Sleeve id="sf3" J={J}>
        <path d={limb(below)} fill={K.jk1} opacity="0.95" filter="url(#s4)" />
        <path d={spline([at(0.02, 34), at(0.12, 6), at(0.13, -30)], false)} fill="none" stroke={K.jk2} strokeWidth="5" strokeLinecap="round" opacity="0.5" filter="url(#s2)" />
        <Fold p={[[...at(0.5, 50), 1], at(0.55, 18), at(0.65, -8), [...at(0.78, -20), 1], at(0.66, -18), at(0.52, 8)]} o={0.4} /><Fold p={[[...at(0.76, 44), 1], at(0.79, 18), at(0.86, -4), [...at(0.93, -14), 1], at(0.85, -14), at(0.77, 10)]} o={0.35} />
      </Sleeve><Cuff x={at(0.94)[0]} y={at(0.94)[1]} a={deg + 180} w={35} />
    </g>
  );
};
export const Sabar3 = ({pose = 'type', m, to, tap, breath = 0, desk = null, ...h}) => {
  const M = m ?? (pose === 'type' ? 0 : 1), tgt = to ?? (pose === 'minyak' ? 'minyak' : 'chin'), hold = tgt === 'minyak' && M > 0.5 ? <MinyakAngin x={-46} y={-52} s={1.05} rot={-17} cap={false} shadow={false} /> : null;
  return (
    <g><Chair3 /><Torso3 breath={breath} />{desk}<Arm3 m={M} to={tgt} tap={tap} breath={breath} hold={hold} behind /><g transform={`translate(0 ${-breath * 2.5})`}><Head3 {...h} tilt={(h.tilt ?? -3) + (tgt === 'chin' ? 9 * Math.max(0, M) : 0)} /></g>
      {M > 0.35 ? <Arm3 m={M} to={tgt} tap={tap} breath={breath} hold={hold} /> : null}
    </g>
  );
};
