import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C} from './palette';
import {BuRatna, Bocah, Trex, Hoop} from './Cast';
import {Head} from './Sabar';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
export const pop = (t, a, d = 0.28) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: Easing.bezier(0.34, 1.56, 0.64, 1)});
const ease = (t, a, b) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.bezier(0.16, 1, 0.3, 1)});
const LEVEL = (v) => (v > 55 ? '#58C27D' : v > 25 ? C.brand : C.brandRed);

/* STOK SABAR: the patience battery. The running gag of the whole series. */
export const Meter = ({v, bump = 0, t = 0, x = 56, y = 236}) => {
  const c = LEVEL(v), low = v <= 25, shake = bump * Math.sin(t * 70) * 7;
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${1 + bump * 0.04})`}>
      <rect width="560" height="124" rx="26" fill="#12172C" stroke={C.ink} strokeWidth="6" />
      <text x="28" y="44" fontFamily="Jakarta" fontWeight="800" fontSize="29" letterSpacing="2" fill={C.cream}>STOK SABAR</text>
      <text x="532" y="46" textAnchor="end" fontFamily="Lilita" fontSize="42" fill={c}>{Math.round(v)}%</text>
      <rect x="26" y="62" width="486" height="40" rx="12" fill="#2A3152" /><rect x="516" y="73" width="13" height="18" rx="5" fill="#2A3152" />
      <rect x="32" y="68" width={Math.max(6, 474 * v / 100)} height="28" rx="8" fill={c} opacity={low ? 0.72 + 0.28 * Math.sin(t * 9) : 1} />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={32 + i * 59} y="68" width="5" height="28" fill="#12172C" opacity="0.55" />)}
    </g>
  );
};

/* speaker chip + karaoke subtitles */
const NAMES = {sabar: ['Mas Sabar', '#2AA79F'], ibu: ['Bu Ratna', '#E2578A'], bocah: ['Penelepon baru', '#58B26B']};
export const Speaker = ({who, open, t, at, y = 1424}) => {
  const [n, c] = NAMES[who]; const s = pop(t, at, 0.2);
  const w = who === 'bocah' ? 520 : 420;
  return (
    <g transform={`translate(540 ${y}) scale(${0.9 + 0.1 * s})`}>
      <rect x={-w / 2} y="-36" width={w} height="72" rx="36" fill={c} stroke={C.ink} strokeWidth="6" />
      <clipPath id="av"><circle cx={-w / 2 + 44} cy="-6" r="56" /></clipPath>
      <circle cx={-w / 2 + 44} cy="-6" r="60" fill={C.cream} stroke={C.ink} strokeWidth="6" />
      <g clipPath="url(#av)"><g transform={`translate(${-w / 2 + 44} ${who === 'sabar' ? 0 : 2}) scale(0.27)`}>{who === 'ibu' ? <BuRatna open={open} /> : who === 'bocah' ? <Bocah open={open} /> : <Head open={open} lid={0.35} />}</g></g>
      <text x={-w / 2 + 116} y="12" fontFamily="Jakarta" fontWeight="800" fontSize="35" fill="#fff">{n}</text>
      {[0, 1, 2, 3, 4].map((i) => { const h = 8 + 34 * open * (0.45 + 0.55 * Math.abs(Math.sin(t * 17 + i * 1.7))); return <rect key={i} x={w / 2 - 84 + i * 12} y={-h / 2} width="7" height={h} rx="3.5" fill="#fff" />; })}
    </g>
  );
};
export const chunk = (words) => {
  const out = []; let cur = [], len = 0;
  words.forEach((w, i) => {
    cur.push(w); len += w.t.length + 1;
    const next = words[i + 1], stop = /[.!?…]$/.test(w.t);
    if (next && ((stop && len > 11) || len + next.t.length > 46)) { out.push(cur); cur = []; len = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
};
export const Subs = ({line, t}) => {
  const cs = chunk(line.words); let k = cs.findIndex((c, i) => t < (cs[i + 1] ? cs[i + 1][0].s - 0.04 : Infinity)); if (k < 0) k = cs.length - 1;
  const c = cs[k], shout = /[A-Z]{3,}!?/.test(c.map((w) => w.t).join(' ').replace(/ATM|PIN/g, ''));
  return (
    <div style={{position: 'absolute', left: 100, right: 100, top: 1474, textAlign: 'center', textWrap: 'balance',
      fontFamily: 'Jakarta', fontWeight: 800, fontSize: shout ? 64 : 60, lineHeight: 1.26, scale: String(0.94 + 0.06 * pop(t, c[0].s - 0.04, 0.16))}}>
      {c.map((w, i) => { const on = t >= w.s - 0.03 && t < (c[i + 1] ? c[i + 1].s - 0.03 : w.e + 0.4); return <React.Fragment key={i}><span style={{color: on ? '#FFC53D' : '#fff', WebkitTextStroke: '12px #10142A', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{w.t}</span>{' '}</React.Fragment>; })}
    </div>
  );
};

/* ---------- cutaways ---------- */
export const Ticket = ({t, a, type}) => {
  const s = pop(t, a, 0.3), full = 'Dinosaurus. Lagi main basket.', n = Math.floor(interpolate(t, [type, type + 1.75], [0, full.length], cl));
  const Row = ({y, k, children}) => <g><text x="54" y={y} fontFamily="Jakarta" fontWeight="600" fontSize="30" fill="#6A7391">{k}</text>{children}</g>;
  return (
    <g>
      <rect width="1080" height="1920" fill="#0B1024" opacity={0.72 * ease(t, a, a + 0.2)} />
      <g transform={`translate(540 860) scale(${0.7 + 0.3 * s}) translate(-480 -350)`} opacity={Math.min(1, s * 2)}>
        <rect width="960" height="700" rx="30" fill="#F4F6FB" stroke={C.ink} strokeWidth="9" /><path d="M 0 92 V 30 Q 0 0 30 0 H 930 Q 960 0 960 30 V 92 Z" fill={C.teal} stroke={C.ink} strokeWidth="9" />
        <text x="46" y="62" fontFamily="Jakarta" fontWeight="800" fontSize="38" fill="#fff">Tiket Keluhan #88147</text>
        <Row y={156} k="Nasabah"><text x="54" y="204" fontFamily="Jakarta" fontWeight="800" fontSize="42" fill={C.ink}>Ibu Ratna</text></Row>
        <Row y={272} k="Kendala"><rect x="50" y="290" width="860" height="150" rx="16" fill="#fff" stroke={C.teal} strokeWidth="6" />
          <text x="80" y="382" fontFamily="Jakarta" fontWeight="800" fontSize="49" fill={C.ink}>{full.slice(0, n)}<tspan fill={C.teal} opacity={Math.floor(t * 3) % 2 ? 1 : 0.1}>|</tspan></text></Row>
        <Row y={504} k="Kategori"><rect x="50" y="522" width="410" height="78" rx="14" fill="#E3E7F2" /><text x="76" y="575" fontFamily="Jakarta" fontWeight="800" fontSize="36" fill={C.ink}>Lain-lain  ▾</text></Row>
        {t > type + 1.98 ? <g transform={`translate(700 561) scale(${pop(t, type + 1.98, 0.2)})`}><rect x="-208" y="-45" width="416" height="90" rx="20" fill={C.brand} stroke={C.ink} strokeWidth="7" /><text y="15" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="40" fill={C.ink}>Tersimpan ✓</text></g> : null}
      </g>
    </g>
  );
};
export const ArcadeCard = ({t, a}) => {
  const s = pop(t, a, 0.36), rot = -7 + 3 * Math.sin((t - a) * 3.2), hop = Math.abs(Math.sin((t - a) * 5.2)) * 16;
  return (
    <g>
      <rect width="1080" height="1920" fill="#FF5D8F" />
      <g transform={`translate(540 800) rotate(${(t - a) * 16})`}>{Array.from({length: 12}).map((_, i) => <path key={i} d="M 0 0 L -170 -1500 L 170 -1500 Z" fill="#FFD23F" transform={`rotate(${i * 30})`} />)}</g>
      {[[150, 420, '#3DDC97'], [930, 470, '#5CC8FF'], [120, 1180, '#5CC8FF'], [960, 1200, '#3DDC97'], [250, 320, '#fff'], [840, 330, '#fff']].map(([x, y, c], i) => <path key={i} d="M 0 -44 L 12 -13 L 44 -13 L 18 7 L 28 38 L 0 19 L -28 38 L -18 7 L -44 -13 L -12 -13 Z" fill={c} stroke={C.ink} strokeWidth="7" strokeLinejoin="round" transform={`translate(${x} ${y + Math.sin(t * 6 + i) * 12}) rotate(${Math.sin(t * 5 + i) * 20}) scale(${s})`} />)}
      <g transform={`translate(540 810) rotate(${rot}) scale(${0.3 + 0.7 * s})`}>
        <rect x="-450" y="-290" width="900" height="600" rx="50" fill={C.ink} opacity="0.35" transform="translate(16 24)" />
        <clipPath id="crd"><rect x="-450" y="-290" width="900" height="600" rx="50" /></clipPath>
        <g clipPath="url(#crd)"><rect x="-450" y="-290" width="900" height="600" fill="#5B3FD6" /><circle cx="150" cy="40" r="330" fill="#7A5CF0" /><circle cx="150" cy="40" r="235" fill="#9B82FF" />{[-400, -330, -260, -190, -120].map((x, i) => <circle key={x} cx={x} cy={262 - (i % 2) * 22} r="9" fill={['#FFD23F', '#3DDC97', '#5CC8FF'][i % 3]} />)}
          <g transform="translate(372 -118) scale(0.92)"><Hoop /></g><g transform={`translate(140 ${74 - hop}) scale(0.86)`}><Trex /></g></g>
        <rect x="-450" y="-290" width="900" height="600" rx="50" fill="none" stroke={C.ink} strokeWidth="12" />
        <g transform="rotate(-5 -230 -140)"><text x="-412" y="-128" fontFamily="Lilita" fontSize="122" fill="#FFD23F" stroke={C.ink} strokeWidth="18" paintOrder="stroke" strokeLinejoin="round">ZONA</text><text x="-412" y="-16" fontFamily="Lilita" fontSize="122" fill="#3DDC97" stroke={C.ink} strokeWidth="18" paintOrder="stroke" strokeLinejoin="round">CERIA</text></g>
        <text x="-408" y="58" fontFamily="Jakarta" fontWeight="800" fontSize="33" fill="#fff">Main terus,</text><text x="-408" y="100" fontFamily="Jakarta" fontWeight="800" fontSize="33" fill="#fff">hepi terus!</text>
        <rect x="-408" y="134" width="248" height="68" rx="16" fill="#fff" stroke={C.ink} strokeWidth="7" /><text x="-284" y="181" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="34" fill={C.ink}>Rp40.000</text>
      </g>
    </g>
  );
};
const Bill = ({x, y, r}) => <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-46" y="-22" width="92" height="44" rx="5" fill="#F2777A" stroke={C.ink} strokeWidth="5" /><circle r="12" fill="#FFD9D2" /></g>;
export const Cctv = ({t, a, n1, n2}) => {
  const u = t - a, notes = [[n1, 'Sisa saldo: Rp2.540.000'], [n2, 'Sisa saldo: Rp40.000']];
  const jerk = [n1, n2].reduce((m, n) => m + (t > n + 0.3 && t < n + 1.3 ? Math.abs(Math.sin((t - n) * 22)) * 7 : 0), 0);
  return (
    <g>
      <rect width="1080" height="1920" fill="#0C1714" />
      <g transform="translate(0 40)">
        <rect x="0" y="420" width="1080" height="900" fill="#29463F" /><path d="M 0 1130 H 1080 V 1320 H 0 Z" fill="#1D342F" /><path d="M 0 420 L 170 540 V 1130 L 0 1320 Z" fill="#22403A" /><path d="M 1080 420 L 910 540 V 1130 L 1080 1320 Z" fill="#22403A" />
        {/* ATM */}
        <rect x="330" y="500" width="420" height="690" rx="22" fill="#8FB8AA" stroke="#0C1714" strokeWidth="10" /><rect x="330" y="500" width="420" height="92" rx="22" fill="#D9F2E6" /><text x="540" y="562" textAnchor="middle" fontFamily="Jakarta" fontWeight="800" fontSize="34" fill="#17332B">BANK MAJU MUNDUR</text>
        <rect x="390" y="624" width="300" height="190" rx="12" fill="#17332B" stroke="#0C1714" strokeWidth="7" /><text x="540" y="712" textAnchor="middle" fontFamily="VT" fontSize="52" fill="#9DFFC8">TARIK TUNAI</text><text x="540" y="772" textAnchor="middle" fontFamily="VT" fontSize="56" fill="#9DFFC8">2.500.000</text>
        <rect x="400" y="846" width="280" height="30" rx="8" fill="#17332B" />
        {/* kid from behind, dino hoodie, on tiptoe */}
        <g transform={`translate(540 ${1010 - jerk})`}>
          <path d="M 60 190 C 150 230 210 210 236 150 C 176 160 120 130 84 96 Z" fill="#6FAF86" stroke="#0C1714" strokeWidth="9" />
          <path d="M -92 60 L -150 -70 M 92 60 L 150 -70" stroke="#0C1714" strokeWidth="58" strokeLinecap="round" /><path d="M -92 60 L -150 -70 M 92 60 L 150 -70" stroke="#6FAF86" strokeWidth="40" strokeLinecap="round" />
          <circle cx="-154" cy="-88" r="26" fill="#C9B79A" stroke="#0C1714" strokeWidth="8" /><circle cx="154" cy="-88" r="26" fill="#C9B79A" stroke="#0C1714" strokeWidth="8" />
          <rect x="-66" y="200" width="54" height="76" fill="#42685F" stroke="#0C1714" strokeWidth="8" /><rect x="12" y="200" width="54" height="76" fill="#42685F" stroke="#0C1714" strokeWidth="8" /><rect x="-78" y="266" width="70" height="28" rx="12" fill="#E8F2EC" stroke="#0C1714" strokeWidth="8" /><rect x="8" y="266" width="70" height="28" rx="12" fill="#E8F2EC" stroke="#0C1714" strokeWidth="8" />
          <path d="M -112 220 C -122 90 -84 26 0 26 C 84 26 122 90 112 220 Z" fill="#6FAF86" stroke="#0C1714" strokeWidth="9" />
          <path d="M -118 40 C -130 -90 -76 -136 0 -136 C 76 -136 130 -90 118 40 C 70 74 -70 74 -118 40 Z" fill="#7DBD94" stroke="#0C1714" strokeWidth="9" />
          {[-150, -84, -18, 48, 114].map((y, i) => <path key={y} d={`M -26 ${y + 40} L 0 ${y - 14} L 26 ${y + 40} Z`} fill="#D9F2C8" stroke="#0C1714" strokeWidth="8" strokeLinejoin="round" />)}
        </g>
        {[n1, n2].flatMap((n, j) => Array.from({length: 9}).map((_, i) => { const q = t - n - 0.35 - i * 0.1; if (q < 0) return null; const side = i % 2 ? 1 : -1; return <Bill key={`${j}${i}`} x={540 + side * q * (170 + i * 44)} y={860 - 330 * q + 860 * q * q} r={side * q * 260 + i * 30} />; }))}
      </g>
      {Array.from({length: 24}).map((_, i) => <rect key={i} x="0" y={440 + i * 39} width="1080" height="3" fill="#000" opacity="0.16" />)}
      <rect x="0" y={440 + ((u * 420) % 900)} width="1080" height="46" fill="#9DFFC8" opacity="0.07" />
      <circle cx="76" cy="502" r="15" fill={C.brandRed} opacity={Math.floor(t * 2) % 2 ? 1 : 0.25} /><text x="104" y="520" fontFamily="VT" fontSize="56" fill="#D9F2E6">CAM 03 · ATM MAL LT. 2</text>
      {notes.map(([n, s], i) => t > n ? (
        <g key={i} transform={`translate(540 ${(i === 0 ? interpolate(t, [n2, n2 + 0.2], [1370, 1530], cl) : 1370) - (1 - pop(t, n, 0.26)) * 120}) scale(${0.85 + 0.15 * pop(t, n, 0.26)})`}>
          <rect x="-480" y="-72" width="960" height="148" rx="34" fill="#F7F8FC" stroke={C.ink} strokeWidth="7" /><rect x="-452" y="-44" width="92" height="92" rx="22" fill={C.teal} /><text x="-406" y="21" textAnchor="middle" fontFamily="Lilita" fontSize="50" fill="#fff">MM</text>
          <text x="-334" y="-8" fontFamily="Jakarta" fontWeight="800" fontSize="43" fill={C.brandRed}>Tarik tunai Rp2.500.000</text><text x="-334" y="46" fontFamily="Jakarta" fontWeight="600" fontSize="36" fill={C.ink}>{s}</text>
        </g>) : null)}
    </g>
  );
};
export const Later = ({t, a}) => (
  <g><rect width="1080" height="1920" fill="#0B0D18" /><g transform={`translate(540 880) scale(${1 + (t - a) * 0.03})`}>
    {['DUA', 'MENIT', 'KEMUDIAN'].map((w, i) => t > a + 0.05 + i * 0.17 ? <text key={w} y={-110 + i * 158} textAnchor="middle" fontFamily="Lilita" fontSize="158" fill={C.brand}>{w}</text> : null)}</g></g>
);
export const Ring = ({t, a}) => { const u = t - a; if (u < 0 || u > 1.1) return null; return <g transform="translate(728 800)">{[0, 1, 2].map((i) => <path key={i} d={`M ${26 + i * 28} ${-46 - i * 22} Q ${64 + i * 40} 0 ${26 + i * 28} ${46 + i * 22}`} fill="none" stroke={C.brand} strokeWidth="13" strokeLinecap="round" opacity={(Math.sin(u * 26 - i) + 1) / 2} />)}</g>; };
