import React from 'react';
import {C} from './palette';
import {Mouth} from './Sabar';

/* Callers never appear in the office: only as a small avatar on the subtitle bar. Same face coords as Sabar's head. */
export const BuRatna = ({open = 0}) => (
  <g>
    <path d="M -178 210 C -206 -30 -160 -204 0 -204 C 160 -204 206 -30 178 210 Z" fill="#B8406B" stroke={C.ink} strokeWidth="9" />
    <path d="M -178 210 C -120 150 -60 176 0 206 C 60 176 120 150 178 210 Z" fill="#96315A" />
    <ellipse cx="0" cy="8" rx="122" ry="146" fill="#D9A077" stroke={C.ink} strokeWidth="8" />
    <path d="M -92 -44 L -26 -22 M 92 -44 L 26 -22" stroke="#4B3A3F" strokeWidth="15" strokeLinecap="round" />
    <circle cx="-52" cy="10" r="13" fill={C.ink} /><circle cx="52" cy="10" r="13" fill={C.ink} />
    <circle cx="-52" cy="10" r="38" fill="#fff" fillOpacity="0.16" stroke="#7A2B35" strokeWidth="9" /><circle cx="52" cy="10" r="38" fill="#fff" fillOpacity="0.16" stroke="#7A2B35" strokeWidth="9" /><path d="M -14 6 Q 0 -4 14 6" fill="none" stroke="#7A2B35" strokeWidth="9" />
    <path d="M -10 40 Q 0 52 12 40" fill="none" stroke="#9A6238" strokeWidth="7" strokeLinecap="round" />
    <g transform="translate(0 -40)"><Mouth open={open} wide={0.95} smile={-0.5} y={122} /></g>
  </g>
);
export const DinoHood = ({children}) => (
  <g>
    {[[-108, -168, -38], [-38, -212, -12], [38, -212, 12], [108, -168, 38]].map(([x, y, r]) => <path key={x} d="M -32 24 L 0 -46 L 32 24 Z" transform={`translate(${x} ${y}) rotate(${r})`} fill={C.brand} stroke={C.ink} strokeWidth="9" strokeLinejoin="round" />)}
    <path d="M -186 210 C -214 -40 -160 -196 0 -196 C 160 -196 214 -40 186 210 Z" fill="#46A05A" stroke={C.ink} strokeWidth="9" />
    {children}
  </g>
);
export const Bocah = ({open = 0}) => (
  <DinoHood>
    <circle cx="-74" cy="-142" r="26" fill="#fff" stroke={C.ink} strokeWidth="8" /><circle cx="-70" cy="-140" r="10" fill={C.ink} /><circle cx="74" cy="-142" r="26" fill="#fff" stroke={C.ink} strokeWidth="8" /><circle cx="70" cy="-140" r="10" fill={C.ink} />
    <ellipse cx="0" cy="38" rx="128" ry="128" fill="#D39A6A" stroke={C.ink} strokeWidth="8" />
    {[-88, -44, 0, 44, 88].map((x) => <path key={x} d={`M ${x - 21} ${-92 + Math.abs(x) * 0.5} l 21 40 l 21 -40 Z`} fill="#fff" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />)}
    <circle cx="-50" cy="30" r="17" fill={C.ink} /><circle cx="50" cy="30" r="17" fill={C.ink} /><circle cx="-44" cy="24" r="6" fill="#fff" /><circle cx="56" cy="24" r="6" fill="#fff" />
    <ellipse cx="-82" cy="72" rx="22" ry="13" fill={C.blush} opacity="0.55" /><ellipse cx="82" cy="72" rx="22" ry="13" fill={C.blush} opacity="0.55" />
    <g transform="translate(0 -24)"><Mouth open={Math.max(0.12, open)} wide={0.9} smile={1.2} y={116} /></g>
  </DinoHood>
);
export const SabarMini = ({children}) => <g>{children}</g>;

/* ---- arcade mascot: T-rex going up for a dunk ---- */
export const Trex = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -70 150 C -190 170 -250 110 -286 40 C -220 78 -170 74 -110 30 Z" fill="#46A05A" stroke={C.ink} strokeWidth="10" />
    <path d="M -84 152 C -120 200 -96 236 -128 262 L -64 266 C -40 230 -30 200 -20 176 Z" fill="#3B8A4D" stroke={C.ink} strokeWidth="10" />
    <path d="M 10 168 C 20 214 62 206 74 250 L 134 236 C 122 186 92 160 76 136 Z" fill="#46A05A" stroke={C.ink} strokeWidth="10" />
    <path d="M -116 40 C -120 -40 -70 -90 -10 -96 C 70 -84 106 10 92 100 C 82 168 -30 206 -84 158 C -112 130 -116 90 -116 40 Z" fill="#46A05A" stroke={C.ink} strokeWidth="10" />
    <path d="M 26 -40 C 78 0 84 70 68 124 C 50 158 6 168 -14 158 C 30 100 34 30 26 -40 Z" fill="#CDE8A5" />
    <path d="M -84 2 L 82 -14 L 96 66 L -96 88 Z" fill={C.brandRed} stroke={C.ink} strokeWidth="9" /><text x="0" y="62" textAnchor="middle" fontFamily="Lilita" fontSize="72" fill="#fff" transform="rotate(-6)">40</text>
    <path d="M -64 -80 C -96 -190 -26 -246 60 -236 C 130 -232 184 -206 186 -170 C 186 -146 160 -140 132 -138 L 60 -132 L 128 -116 C 150 -108 140 -80 112 -78 C 60 -70 10 -60 -10 -56 Z" fill="#46A05A" stroke={C.ink} strokeWidth="10" />
    <path d="M 66 -134 l 9 17 l 11 -19 l 10 18 l 12 -20 l 10 18 l 12 -20" fill="#fff" stroke={C.ink} strokeWidth="5" />
    <circle cx="44" cy="-186" r="23" fill="#fff" stroke={C.ink} strokeWidth="8" /><circle cx="52" cy="-184" r="10" fill={C.ink} /><path d="M 18 -222 L 66 -206" stroke={C.ink} strokeWidth="10" />
    <circle cx="164" cy="-184" r="5" fill={C.ink} /><path d="M -58 -196 C -60 -228 10 -250 24 -242" fill="none" stroke={C.brandRed} strokeWidth="19" />
    <path d="M 74 -40 L 128 -86 M 74 -40 L 128 -86" stroke={C.ink} strokeWidth="38" /><path d="M 74 -40 L 128 -86" stroke="#46A05A" strokeWidth="20" />
    <g transform="translate(166 -116)"><circle r="48" fill={C.foam} stroke={C.ink} strokeWidth="9" /><path d="M -46 0 H 46 M 0 -46 V 46 M -32 -34 C -8 -14 -8 14 -32 34 M 32 -34 C 8 -14 8 14 32 34" fill="none" stroke={C.ink} strokeWidth="6" /></g>
  </g>
);
export const Hoop = () => (
  <g strokeLinecap="round"><rect x="-10" y="-120" width="150" height="120" rx="10" fill="#fff" stroke={C.ink} strokeWidth="9" /><rect x="30" y="-76" width="66" height="50" fill="none" stroke={C.brandRed} strokeWidth="9" /><path d="M -70 6 L -54 80 L 30 80 L 46 6 M -44 6 L -14 80 M -10 6 L 12 80 M 22 6 L -20 80 M -16 6 L -46 60" fill="none" stroke={C.ink} strokeWidth="5" /><path d="M -76 2 H 52" stroke={C.ink} strokeWidth="24" /><path d="M -74 2 H 50" stroke={C.brandRed} strokeWidth="12" /></g>
);
