import React from 'react';
import {C} from './palette';

/* ------------------------------------------------------------------
   MAS SABAR RIG. Origin (0,0) = centre of the face. Units: head ≈ 300 wide.
   Every pose in the skits and on the character sheet uses this component,
   so proportions and colours can never drift.
------------------------------------------------------------------- */
const mix = (a, b, t) => a + (b - a) * t;
const OUT = 7; // outline thickness

export const BatikDefs = ({id = 'batik'}) => (
  <defs>
    <pattern id={id} width="58" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="58" height="58" fill={C.batikBase} />
      {[[0, 0], [58, 0], [0, 58], [58, 58], [29, 29]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 90, 180, 270].map((r) => (
            <ellipse key={r} cx="0" cy="-11.5" rx="6.6" ry="10" fill={C.batikGold} stroke={C.batikCream} strokeWidth="1.6" transform={`rotate(${r + 45})`} />
          ))}
          <circle r="2.6" fill={C.batikCream} />
        </g>
      ))}
      <circle cx="29" cy="0" r="2.4" fill={C.batikCream} /><circle cx="0" cy="29" r="2.4" fill={C.batikCream} />
      <circle cx="29" cy="58" r="2.4" fill={C.batikCream} /><circle cx="58" cy="29" r="2.4" fill={C.batikCream} />
    </pattern>
  </defs>
);

/* ---------- mouth: one continuous shape, driven by open / wide / smile ---------- */
export const Mouth = ({open = 0, wide = 1, smile = 0.6, x = 0, y = 116}) => {
  const w = 44 * wide, up = 15 * smile;
  if (open < 0.07) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d={`M ${-w} ${-up * 0.8} Q 0 ${up * 1.7} ${w} ${-up * 0.8}`} fill="none" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
        <path d={`M ${-w - 9} ${-up * 0.8 - 5} q 6 5 9 9 M ${w + 9} ${-up * 0.8 - 5} q -6 5 -9 9`} fill="none" stroke={C.skinDeep} strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  const h = 10 + 62 * open, top = -up * 0.75, k = 0.62;
  const d = `M ${-w} ${top} Q 0 ${top + up * 1.1} ${w} ${top} C ${w * 1.02} ${top + h * k} ${w * 0.55} ${top + h} 0 ${top + h} C ${-w * 0.55} ${top + h} ${-w * 1.02} ${top + h * k} ${-w} ${top} Z`;
  const cid = `m${Math.round(w * 10)}_${Math.round(h * 10)}_${Math.round(up * 10)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={cid}><path d={d} /></clipPath>
      <path d={d} fill={C.mouth} />
      <g clipPath={`url(#${cid})`}>
        <ellipse cx="0" cy={top + h + 4} rx={w * 0.62} ry={h * 0.42} fill={C.tongue} />
        <rect x={-w} y={top - 8} width={w * 2} height={8 + Math.min(17, h * 0.34) + up * 0.5} rx="6" fill={C.white} />
      </g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
    </g>
  );
};

/* ---------- eye ---------- */
const Eye = ({x, y, lid, look, lookY, mode, bag, twitch = 0, wide = 0}) => {
  const rx = 31, ry = 24 + wide * 6;
  const id = `e${Math.round(x)}_${Math.round(ry)}`;
  const L = Math.min(1, lid + twitch * 0.35);
  if (mode === 'smile') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M -30 9 Q 0 -25 30 9" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M -22 25 Q 0 33 22 25" fill="none" stroke={C.skinDeep} strokeWidth="4.5" strokeLinecap="round" opacity={0.35 + bag * 0.5} />
      </g>
    );
  }
  const lidY = -ry - 4 + (ry * 2 + 4) * L;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
      <path d={`M -25 ${27} Q 0 ${40 + bag * 7} 25 ${27}`} fill="none" stroke={C.skinDeep} strokeWidth="5" strokeLinecap="round" opacity={0.18 + bag * 0.62} />
      <ellipse rx={rx} ry={ry} fill={C.white} />
      <g clipPath={`url(#${id})`}>
        <circle cx={look * 13} cy={lookY * 9 + 2} r={14 - wide * 3} fill={C.ink} />
        <circle cx={look * 13 + 5} cy={lookY * 9 - 3} r="4.4" fill={C.white} />
        <rect x={-rx - 4} y={-ry - 40} width={rx * 2 + 8} height={40 + ry + lidY} fill={C.skinShade} />
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={C.ink} strokeWidth="5" />
      <g clipPath={`url(#${id})`}><path d={`M ${-rx - 4} ${lidY} Q 0 ${lidY + 5 * (1 - L)} ${rx + 4} ${lidY}`} stroke={C.ink} strokeWidth="8" fill="none" /></g>
      {L > 0.93 ? <path d={`M ${-rx + 1} 3 Q 0 ${ry} ${rx - 1} 3`} fill="none" stroke={C.ink} strokeWidth="8" strokeLinecap="round" /> : null}
    </g>
  );
};

/* ---------- head ---------- */
export const Head = ({look = 0, lookY = 0, lid = 0.32, lidR, blink = 0, eyes = 'open', wide = 0, brow = [0, 0], browTilt = [0, 0], open = 0, mouthWide = 1,
  smile = 0.65, bag = 0.35, twitch = 0, sprout = 0.2, sweat = 0, turn = 0, tilt = 0, headset = true, vein = 0}) => {
  const f = turn * 24;
  const l1 = Math.max(lid, blink), l2 = Math.max(lidR ?? lid, blink);
  return (
    <g transform={`rotate(${tilt} 0 150)`}>
      {/* ears */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 150 - f * 0.5} 12) scale(${s} 1) rotate(9)`}>
          <ellipse rx="34" ry="48" fill={C.skin} stroke={C.ink} strokeWidth={OUT} />
          <path d="M 6 -24 Q 24 -14 14 8 Q 6 14 10 26" fill="none" stroke={C.skinDeep} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      {/* face */}
      <path d="M -142 -60 C -142 -178 142 -178 142 -60 L 140 38 C 137 122 74 184 0 186 C -74 184 -137 122 -140 38 Z" fill={C.skin} stroke={C.ink} strokeWidth={OUT} />
      <path d="M 142 -60 L 140 38 C 137 122 74 184 0 186 C 58 168 104 116 108 40 L 112 -70 Z" fill={C.skinShade} opacity="0.55" />
      {/* cheeks */}
      <ellipse cx={-88 + f} cy="72" rx="25" ry="14" fill={C.blush} opacity="0.32" /><ellipse cx={88 + f} cy="72" rx="25" ry="14" fill={C.blush} opacity="0.32" />
      {/* hair: tidy side part with one stubborn sprout */}
      <g transform={`translate(${24 + f * 0.3} -196) rotate(${mix(-18, 14, sprout)}) scale(1 ${mix(0.6, 1.7, sprout)})`}>
        <path d="M -13 12 C -16 -18 -6 -42 22 -50 C 8 -34 10 -14 14 12 Z" fill={C.hair} stroke={C.ink} strokeWidth="5" strokeLinejoin="round" />
      </g>
      <path d="M -146 -14 C -176 -140 -112 -214 6 -214 C 118 -214 174 -140 146 -14 L 134 -22 C 134 -66 124 -92 102 -112 C 46 -92 -34 -96 -78 -138 C -92 -112 -122 -96 -130 -60 L -134 -22 Z" fill={C.hair} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M -74 -150 C -20 -112 50 -108 100 -126" fill="none" stroke={C.hairLight} strokeWidth="6" strokeLinecap="round" />
      <path d="M -34 -188 C 20 -168 70 -166 106 -170" fill="none" stroke={C.hairLight} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      {/* brows */}
      <g transform={`translate(${-61 + f} ${-46 - brow[0] * 16}) rotate(${browTilt[0]})`}><path d="M -31 8 Q -6 -12 30 2" fill="none" stroke={C.hair} strokeWidth="13" strokeLinecap="round" /></g>
      <g transform={`translate(${61 + f} ${-46 - brow[1] * 16}) rotate(${browTilt[1]})`}><path d="M 31 8 Q 6 -12 -30 2" fill="none" stroke={C.hair} strokeWidth="13" strokeLinecap="round" /></g>
      {/* eyes */}
      <Eye x={-60 + f} y={6} lid={l1} look={look} lookY={lookY} mode={blink > 0.5 && eyes === 'smile' ? 'smile' : eyes} bag={bag} wide={wide} />
      <Eye x={60 + f} y={6 - twitch * 3} lid={l2} look={look} lookY={lookY} mode={eyes} bag={bag} twitch={twitch} wide={wide} />
      {twitch > 0.05 ? <path d={`M ${100 + f} -10 l 12 -7 M ${103 + f} 6 l 14 0 M ${100 + f} 22 l 12 7`} stroke={C.skinDeep} strokeWidth="5" strokeLinecap="round" opacity={twitch} /> : null}
      {/* nose + moustache */}
      <path d={`M ${-6 + f * 1.4} 34 Q ${-28 + f * 1.4} 64 ${-14 + f * 1.4} 68 Q ${2 + f * 1.4} 76 ${18 + f * 1.4} 67`} fill="none" stroke={C.skinDeep} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${f * 1.1} 88 C ${-16 + f * 1.1} 80 ${-40 + f * 1.1} 86 ${-52 + f * 1.1} 98 C ${-36 + f * 1.1} 97 ${-14 + f * 1.1} 98 ${f * 1.1} 95 C ${14 + f * 1.1} 98 ${36 + f * 1.1} 97 ${52 + f * 1.1} 98 C ${40 + f * 1.1} 86 ${16 + f * 1.1} 80 ${f * 1.1} 88 Z`} fill={C.hair} />
      <Mouth open={open} wide={mouthWide} smile={smile} x={f * 1.05} />
      {/* sweat / vein */}
      {sweat > 0 ? <path d={`M -112 ${-66 + sweat * 26} c -13 20 -15 32 0 34 c 15 -2 13 -14 0 -34 Z`} fill="#9FDCF2" stroke={C.ink} strokeWidth="4" opacity={Math.min(1, sweat * 3)} /> : null}
      {vein > 0 ? <g transform="translate(96 -92)" opacity={vein} stroke={C.brandRed} strokeWidth="7" fill="none" strokeLinecap="round"><path d="M -16 -5 Q -4 -5 -4 -17 M 4 -17 Q 4 -5 16 -5 M 16 5 Q 4 5 4 17 M -4 17 Q -4 5 -16 5" /></g> : null}
      {/* single-ear call-centre headset */}
      {headset ? (
        <g>
          <path d={`M ${-140 - f * 0.4} -52 C -168 -236 168 -236 ${150 - f * 0.4} -30`} fill="none" stroke={C.ink} strokeWidth="29" strokeLinecap="round" />
          <path d={`M ${-140 - f * 0.4} -52 C -168 -236 168 -236 ${150 - f * 0.4} -30`} fill="none" stroke={C.headset} strokeWidth="17" strokeLinecap="round" />
          <rect x={-158 - f * 0.4} y="-66" width="28" height="42" rx="12" fill={C.headsetLight} stroke={C.ink} strokeWidth="6" />
          <path d={`M ${154 - f * 0.4} 50 C 158 128 124 150 ${74 + f} 146`} fill="none" stroke={C.ink} strokeWidth="15" strokeLinecap="round" />
          <path d={`M ${154 - f * 0.4} 50 C 158 128 124 150 ${74 + f} 146`} fill="none" stroke={C.headsetLight} strokeWidth="6" strokeLinecap="round" />
          <rect x={122 - f * 0.4} y="-42" width="30" height="104" rx="15" fill={C.foam} stroke={C.ink} strokeWidth={OUT} />
          <rect x={142 - f * 0.4} y="-36" width="40" height="92" rx="19" fill={C.headset} stroke={C.ink} strokeWidth={OUT} />
          <rect x={155 - f * 0.4} y="-18" width="9" height="34" rx="4.5" fill={C.headsetLight} />
          <ellipse cx={70 + f} cy="147" rx="19" ry="14" fill={C.foam} stroke={C.ink} strokeWidth="6" />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- limbs ---------- */
const elbow = (sx, sy, wx, wy, a, b, dir) => {
  const dx = wx - sx, dy = wy - sy, d = Math.min(Math.hypot(dx, dy), a + b - 1), t = Math.atan2(dy, dx);
  const k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  return [sx + a * Math.cos(t + dir * k), sy + a * Math.sin(t + dir * k)];
};
const Hand = ({x, y, rot = 0, flip = 1, kind = 'type'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)`}>
    {kind === 'type' ? (
      <g>
        <path d="M -33 -14 C -36 8 -36 28 -30 42 C -25 50 -15 48 -14 38 C -13 52 0 54 2 40 C 4 52 17 51 18 38 C 21 46 31 43 32 32 C 34 12 33 -6 29 -16 C 10 -34 -16 -34 -33 -14" fill={C.skin} />
        <path d="M -34 6 C -35 20 -34 32 -30 42 C -25 50 -15 48 -14 38 C -13 52 0 54 2 40 C 4 52 17 51 18 38 C 21 46 31 43 32 32 C 33 26 33 22 33 18" fill="none" stroke={C.ink} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M -14 20 L -14 38 M 2 21 L 2 40 M 18 20 L 18 37" stroke={C.skinDeep} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 26 -12 C 46 -2 48 16 40 24 C 32 24 30 14 26 8" fill={C.skin} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    ) : null}
    {kind === 'fist' ? (
      <g>
        <rect x="-32" y="-30" width="62" height="60" rx="24" fill={C.skin} stroke={C.ink} strokeWidth="6.5" />
        <path d="M -30 -12 h 26 M -31 3 h 27 M -28 17 h 24" stroke={C.skinDeep} strokeWidth="5" strokeLinecap="round" />
      </g>
    ) : null}
    {kind === 'palm' ? <path d="M -30 34 C -30 6 -18 -34 -6 -66 C 0 -78 14 -78 15 -64 L 15 46 C 2 56 -22 52 -30 34 Z" fill={C.skin} stroke={C.ink} strokeWidth="6.5" strokeLinejoin="round" /> : null}
    {kind === 'open' ? (
      <g>
        <path d="M -28 22 C -34 0 -34 -18 -32 -38 C -30 -48 -18 -47 -18 -36 L -16 -52 C -14 -62 -2 -61 -2 -50 L 1 -56 C 4 -65 15 -62 14 -52 L 15 -42 C 19 -50 29 -46 28 -36 C 27 -12 28 4 22 22 Z" fill={C.skin} stroke={C.ink} strokeWidth="6.5" strokeLinejoin="round" />
        <path d="M -28 6 C -46 -4 -52 -16 -46 -22 C -38 -26 -32 -14 -27 -10" fill={C.skin} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
      </g>
    ) : null}
  </g>
);
export const Arm = ({s, wx, wy, dir, hand, rot = 0, bk = 'batik', a = 178, b = 186, up = 0}) => {
  const sx = s * 192, sy = 300 - up; const [ex, ey] = elbow(sx, sy, wx, wy, a, b, dir);
  const cx = mix(sx, ex, 0.86), cy = mix(sy, ey, 0.86);
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${wx} ${wy}`} stroke={C.ink} strokeWidth="80" strokeLinejoin="round" />
      <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${wx} ${wy}`} stroke={C.skin} strokeWidth="66" strokeLinejoin="round" />
      <path d={`M ${sx} ${sy} L ${cx} ${cy}`} stroke={C.ink} strokeWidth="114" strokeLinecap="butt" />
      <path d={`M ${sx} ${sy} L ${sx} ${sy}`} stroke={C.ink} strokeWidth="114" />
      <path d={`M ${sx} ${sy} L ${mix(sx, ex, 0.82)} ${mix(sy, ey, 0.82)}`} stroke={`url(#${bk})`} strokeWidth="100" strokeLinecap="butt" />
      <path d={`M ${sx} ${sy} L ${sx + 0.01} ${sy}`} stroke={`url(#${bk})`} strokeWidth="100" />
      <Hand x={wx} y={wy} rot={rot} flip={s < 0 ? 1 : -1} kind={hand} />
    </g>
  );
};
export const Bottle = ({x = 0, y = 0, rot = 0, s = 1, open = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-17" y="-34" width="34" height="68" rx="9" fill="#2F9E57" stroke={C.ink} strokeWidth="6" />
    <rect x="-17" y="-14" width="34" height="30" fill={C.cream} /><path d="M 0 -9 v 20 M -9 1 h 18" stroke={C.brandRed} strokeWidth="6" />
    {open ? <circle cx="0" cy="-41" r="10" fill="#E9F2F4" stroke={C.ink} strokeWidth="5" /> : <rect x="-13" y="-56" width="26" height="24" rx="6" fill={C.batikGold} stroke={C.ink} strokeWidth="6" />}
  </g>
);

/* ---------- torso ---------- */
export const Torso = ({bk = 'batik', length = 640}) => (
  <g>
    <path d="M -62 140 L -66 236 L 66 236 L 62 140 Z" fill={C.skinShade} stroke={C.ink} strokeWidth={OUT} />
    <path d="M -72 214 L 72 214 L 2 296 L -2 296 Z" fill={C.skin} />
    <path d="M -62 168 Q 0 236 62 168 L 62 150 L -62 150 Z" fill={C.skinDeep} opacity="0.55" />
    <path d={`M -74 218 C -130 232 -206 240 -232 296 L -196 ${length} L 196 ${length} L 232 296 C 206 240 130 232 74 218 L 0 292 Z`} fill={`url(#${bk})`} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d={`M 150 262 C 158 380 150 500 140 ${length - 4} L 193 ${length - 4} L 226 300 C 210 268 184 262 150 262 Z`} fill={C.batikDark} opacity="0.35" />
    <path d={`M 0 292 L 0 ${length}`} stroke={C.ink} strokeWidth="5" />
    {[350, 420, 490, 560].filter((y) => y < length - 20).map((y) => <circle key={y} cx="11" cy={y} r="6" fill={C.batikCream} stroke={C.ink} strokeWidth="3" />)}
    {/* collar */}
    <path d="M -70 206 L -98 236 L -46 306 L 0 278 Z" fill={C.batikBase} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M 70 206 L 98 236 L 46 306 L 0 278 Z" fill={C.batikBase} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
  </g>
);
export const Lanyard = ({y = 0, swing = 0}) => (
  <g>
    <path d={`M -58 262 L ${-6 + swing} ${412 + y} M 58 262 L ${6 + swing} ${412 + y}`} stroke={C.ink} strokeWidth="20" fill="none" />
    <path d={`M -58 262 L ${-6 + swing} ${412 + y} M 58 262 L ${6 + swing} ${412 + y}`} stroke={C.lanyard} strokeWidth="11" fill="none" />
    <g transform={`translate(${swing} ${412 + y}) rotate(${swing * 0.6})`}>
      <rect x="-9" y="-6" width="18" height="18" rx="4" fill="#C9CEDA" stroke={C.ink} strokeWidth="4" />
      <rect x="-43" y="10" width="86" height="104" rx="9" fill={C.card} stroke={C.ink} strokeWidth="6" />
      <rect x="-43" y="13" width="86" height="22" fill={C.lanyard} />
      <circle cx="0" cy="57" r="16" fill={C.skin} /><path d="M -16 54 A 16 16 0 0 1 16 54 Q 0 46 -16 54 Z" fill={C.hair} /><path d="M -7 61 Q 0 67 7 61" stroke={C.ink} strokeWidth="2.6" fill="none" />
      <text x="0" y="99" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="20" fill={C.ink}>SABAR</text>
    </g>
  </g>
);

/* ---------- arm poses ----------  phase drives typing/rubbing motion */
export const poses = {
  type: (p) => [{s: -1, wx: -88 + Math.sin(p * 0.7) * 10, wy: 416 + Math.sin(p * 2.1) * 9, dir: 1, hand: 'type'}, {s: 1, wx: 88 + Math.sin(p * 0.6 + 1) * 10, wy: 416 + Math.sin(p * 2.1 + 2) * 9, dir: -1, hand: 'type'}],
  rest: () => [{s: -1, wx: -94, wy: 420, dir: 1, hand: 'type'}, {s: 1, wx: 94, wy: 420, dir: -1, hand: 'type'}],
  salam: () => [{s: -1, wx: -15, wy: 350, dir: 1, hand: 'palm', rot: 2}, {s: 1, wx: 15, wy: 350, dir: -1, hand: 'palm', rot: -2}],
  minyak: (p) => [{s: 1, wx: 94, wy: 420, dir: -1, hand: 'type'}, {s: -1, wx: -176 + Math.cos(p) * 9, wy: -28 + Math.sin(p) * 9, dir: -1, hand: 'fist', rot: 34, a: 190, b: 250, bottle: true}],
  explain: (p) => [{s: -1, wx: -94, wy: 420, dir: 1, hand: 'type'}, {s: 1, wx: 250, wy: 262 + Math.sin(p) * 5, dir: -1, hand: 'open', rot: 12, a: 170, b: 170}],
};
const BLEND = {type: 1, rest: 1, salam: 1, explain: 1};
export const blendPose = (from, to, k, phase) => {
  if (k >= 1 || !BLEND[from] || !BLEND[to]) return poses[to](phase);
  const A = poses[from](phase), B = poses[to](phase);
  return B.map((b, i) => ({...(k < 0.5 ? A[i] : b), wx: mix(A[i].wx, b.wx, k), wy: mix(A[i].wy, b.wy, k), rot: mix(A[i].rot || 0, b.rot || 0, k), a: mix(A[i].a || 178, b.a || 178, k), b: mix(A[i].b || 186, b.b || 186, k)}));
};
/* `between` is drawn over the torso but under the arms: that is where the desk goes. */
export const Bust = ({pose = 'rest', from, k = 1, phase = 0, breath = 0, bk = 'batik', length = 640, swing = 0, between = null, cardY = -112, ...head}) => {
  const arms = blendPose(from || pose, pose, k, phase);
  const A = arms.map((a, i) => (
    <g key={i}>
      {a.bottle ? <Bottle x={a.wx + 27} y={a.wy - 30} rot={52} s={1} open /> : null}
      <Arm {...a} bk={bk} up={breath * 4} />
    </g>
  ));
  const over = pose === 'minyak';
  return (
    <g>
      <g transform={`translate(0 ${-breath * 4})`}><Torso bk={bk} length={length} /><Lanyard swing={swing} y={cardY} /></g>
      {between}
      {over ? A[0] : A}
      <g transform={`translate(0 ${-breath * 2})`}><Head {...head} /></g>
      {over ? A[1] : null}
    </g>
  );
};
