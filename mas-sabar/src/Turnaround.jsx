import React from 'react';
import {C} from './palette';
import {Bust, Head, Arm, Torso, Lanyard} from './Sabar';

const O = 7;
const Shoe = ({x, s = 1}) => <path d="M -44 0 C -44 -34 44 -34 44 0 L 50 34 H -50 Z" transform={`translate(${x} 1012) scale(${s} 1)`} fill={C.shoe} stroke={C.ink} strokeWidth={O} strokeLinejoin="round" />;
export const Legs = () => (
  <g><Shoe x={-104} /><Shoe x={104} /><path d="M -192 628 H 192 L 172 1014 H 36 L 4 742 H -4 L -36 1014 H -172 Z" fill={C.trousers} stroke={C.ink} strokeWidth={O} strokeLinejoin="round" /><path d="M -192 628 H 192 V 652 H -192 Z" fill={C.ink} /><rect x="-20" y="626" width="40" height="28" rx="5" fill={C.batikGold} stroke={C.ink} strokeWidth="5" /></g>
);
const Down = () => <g><Arm s={-1} wx={-236} wy={630} dir={1} hand="type" rot={6} /><Arm s={1} wx={236} wy={630} dir={-1} hand="type" rot={-6} /></g>;
export const Front = (p) => <g><Legs /><Torso length={640} /><Lanyard y={-40} /><Down /><Head {...p} /></g>;
export const ThreeQuarter = () => <g><g transform="scale(0.93 1)"><Legs /><Torso length={640} /><Lanyard y={-40} swing={10} /><Down /></g><Head turn={1} look={0.5} /></g>;
export const Back = () => (
  <g><Legs /><path d="M -62 90 L -66 236 L 66 236 L 62 90 Z" fill={C.skinShade} stroke={C.ink} strokeWidth={O} />
    <path d="M -84 216 C -130 232 -206 240 -232 296 L -196 640 L 196 640 L 232 296 C 206 240 130 232 84 216 Q 0 262 -84 216 Z" fill="url(#batik)" stroke={C.ink} strokeWidth={O} strokeLinejoin="round" />
    <path d="M -214 330 Q 0 366 214 330" fill="none" stroke={C.ink} strokeWidth="5" opacity="0.7" /><path d="M -90 196 Q 0 236 90 196 L 104 240 Q 0 288 -104 240 Z" fill={C.batikBase} stroke={C.ink} strokeWidth={O} strokeLinejoin="round" /><path d="M -96 250 Q 0 300 96 250" fill="none" stroke={C.lanyard} strokeWidth="11" />
    <Down />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 152} cy="12" rx="32" ry="46" fill={C.skinShade} stroke={C.ink} strokeWidth={O} />)}
    <path d="M -136 40 C -128 110 -92 150 0 150 C 92 150 128 110 136 40 Z" fill={C.skin} stroke={C.ink} strokeWidth={O} />
    <g transform="translate(-24 -196) rotate(12) scale(-1 0.9)"><path d="M -13 12 C -16 -18 -6 -42 22 -50 C 8 -34 10 -14 14 12 Z" fill={C.hair} stroke={C.ink} strokeWidth="5" /></g>
    <path d="M -146 10 C -176 -140 -112 -214 0 -214 C 112 -214 176 -140 146 10 C 142 66 118 96 84 112 Q 0 128 -84 112 C -118 96 -142 66 -146 10 Z" fill={C.hair} stroke={C.ink} strokeWidth={O} />
    <path d="M -108 72 Q 0 104 108 72 M -90 92 Q 0 116 90 92" fill="none" stroke={C.hairLight} strokeWidth="6" strokeLinecap="round" />
    <path d="M 140 -52 C 168 -236 -168 -236 -150 -30" fill="none" stroke={C.ink} strokeWidth="29" strokeLinecap="round" /><path d="M 140 -52 C 168 -236 -168 -236 -150 -30" fill="none" stroke={C.headset} strokeWidth="17" strokeLinecap="round" />
    <rect x="130" y="-66" width="28" height="42" rx="12" fill={C.headsetLight} stroke={C.ink} strokeWidth="6" /><rect x="-152" y="-42" width="30" height="104" rx="15" fill={C.foam} stroke={C.ink} strokeWidth={O} /><rect x="-182" y="-36" width="40" height="92" rx="19" fill={C.headset} stroke={C.ink} strokeWidth={O} />
  </g>
);
export const Side = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -132 1046 C -140 1008 -92 992 -48 984 L 62 984 L 66 1046 Z" fill={C.shoe} stroke={C.ink} strokeWidth={O} /><path d="M -96 626 H 112 L 74 1012 H -56 Z" fill={C.trousers} stroke={C.ink} strokeWidth={O} /><path d="M -96 628 H 112 V 652 H -94 Z" fill={C.ink} />
    <path d="M -46 130 L -46 240 L 82 240 L 84 90 Z" fill={C.skinShade} stroke={C.ink} strokeWidth={O} />
    <path d="M -50 214 C -112 240 -130 300 -124 400 L -104 640 H 118 L 128 380 C 134 286 118 232 78 206 Z" fill="url(#batik)" stroke={C.ink} strokeWidth={O} />
    <path d="M -58 200 L -74 250 L 10 262 L 88 226 L 84 184 Z" fill={C.batikBase} stroke={C.ink} strokeWidth={O} />
    <path d="M -60 252 C -106 290 -128 330 -136 372" stroke={C.ink} strokeWidth="19" fill="none" /><path d="M -60 252 C -106 290 -128 330 -136 372" stroke={C.lanyard} strokeWidth="10" fill="none" /><rect x="-146" y="378" width="16" height="104" rx="6" fill={C.card} stroke={C.ink} strokeWidth="6" />
    <path d="M 14 304 L 30 470 L 2 622" fill="none" stroke={C.ink} strokeWidth="80" /><path d="M 14 304 L 30 470 L 2 622" fill="none" stroke={C.skin} strokeWidth="66" />
    <path d="M 14 304 L 27 440" stroke={C.ink} strokeWidth="114" strokeLinecap="butt" /><circle cx="14" cy="304" r="57" fill={C.ink} /><path d="M 14 304 L 26.500 434" stroke="url(#batik)" strokeWidth="100" strokeLinecap="butt" /><circle cx="14" cy="304" r="50" fill="url(#batik)" />
    <path d="M -30 616 C -36 650 -34 680 -22 694 C -8 704 10 700 22 688 C 34 670 36 640 32 616" fill={C.skin} stroke={C.ink} strokeWidth="6.500" /><path d="M -10 660 v 26 M 8 660 v 24" stroke={C.skinDeep} strokeWidth="4.500" />
    {/* profile */}
    <path d="M -104 -112 C -132 -84 -136 -52 -132 -22 C -134 0 -152 30 -168 54 C -174 68 -160 76 -138 76 L -143 98 C -146 108 -138 112 -132 114 C -142 122 -140 132 -130 138 C -122 146 -128 156 -124 168 C -116 192 -70 198 -28 186 C 20 172 62 140 92 90 L 120 -40 L 0 -180 Z" fill={C.skin} stroke={C.ink} strokeWidth={O} />
    <g transform="translate(20 -196) rotate(-12) scale(1 0.9)"><path d="M -13 12 C -16 -18 -6 -42 22 -50 C 8 -34 10 -14 14 12 Z" fill={C.hair} stroke={C.ink} strokeWidth="5" /></g>
    <path d="M -118 -78 C -150 -150 -92 -214 12 -214 C 118 -214 172 -138 156 -30 C 150 34 128 84 96 104 L 70 100 C 66 60 58 20 34 -4 L 24 -62 C -20 -62 -56 -78 -78 -108 C -90 -92 -104 -82 -118 -78 Z" fill={C.hair} stroke={C.ink} strokeWidth={O} />
    <path d="M -70 -140 C -30 -110 20 -100 60 -104" fill="none" stroke={C.hairLight} strokeWidth="6" />
    <path d="M -122 -38 Q -100 -58 -66 -46" fill="none" stroke={C.hair} strokeWidth="13" />
    <clipPath id="se"><ellipse cx="-88" cy="6" rx="20" ry="24" /></clipPath><ellipse cx="-88" cy="6" rx="20" ry="24" fill={C.white} /><g clipPath="url(#se)"><ellipse cx="-96" cy="8" rx="9" ry="14" fill={C.ink} /><rect x="-116" y="-30" width="60" height="26" fill={C.skinShade} /><path d="M -116 -4 H -60" stroke={C.ink} strokeWidth="8" /></g><ellipse cx="-88" cy="6" rx="20" ry="24" fill="none" stroke={C.ink} strokeWidth="5" />
    <path d="M -150 76 Q -136 66 -134 54" fill="none" stroke={C.skinDeep} strokeWidth="6" /><path d="M -142 84 C -116 78 -92 88 -82 102 C -104 98 -126 102 -143 98 Z" fill={C.hair} /><path d="M -132 114 Q -106 122 -88 108" fill="none" stroke={C.ink} strokeWidth="7" />
    <ellipse cx="-72" cy="72" rx="22" ry="13" fill={C.blush} opacity="0.32" />
    <path d="M 26 -30 C 20 -120 14 -180 10 -222" fill="none" stroke={C.ink} strokeWidth="31" /><path d="M 26 -30 C 20 -120 14 -180 10 -222" fill="none" stroke={C.headset} strokeWidth="18" />
    <path d="M 16 50 C 0 130 -60 156 -122 146" fill="none" stroke={C.ink} strokeWidth="15" /><path d="M 16 50 C 0 130 -60 156 -122 146" fill="none" stroke={C.headsetLight} strokeWidth="6" />
    <ellipse cx="26" cy="10" rx="50" ry="56" fill={C.foam} stroke={C.ink} strokeWidth={O} /><ellipse cx="26" cy="10" rx="36" ry="42" fill={C.headset} stroke={C.ink} strokeWidth="6" /><ellipse cx="26" cy="4" rx="13" ry="17" fill={C.headsetLight} /><ellipse cx="-134" cy="143" rx="19" ry="14" fill={C.foam} stroke={C.ink} strokeWidth="6" />
  </g>
);
