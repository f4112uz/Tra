import React from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import {OfficeV2, CubicleBack, DeskFrontV2, Finish} from '../v2/Office';
import {Pill, Caption} from '../v2/Look';
import {Defs3} from '../v3/Sabar';

/* MAS SABAR v5: outline-free drawing cut into layers. Eyelids, pupils and mouth are drawn live.
   Coordinates are pixels of the 1024 x 1024 drawing. */
/* Every layer stays mounted and is only shown or hidden, so a pose change can never show the previous picture for a frame. */
const POSES = ['type', 'diam', 'pasrah', 'minyak'], TAPS = ['arm_0_0', ...[0, 1, 2, 3].flatMap((k) => [1, 2, 3, 4, 5, 6, 7].map((l) => `arm_${k}_${l}`))];
const COUNT = POSES.length + 3 + 3 + TAPS.length + 4;
const Loaded = React.createContext(() => {});
const Img = ({n, x = 0, y = 0, w = 1024, h = 1024, show = true}) => <image href={staticFile(`flat/${n}.png`)} x={x} y={y} width={w} height={h} preserveAspectRatio="none" decoding="sync" visibility={show ? 'visible' : 'hidden'} onLoad={React.useContext(Loaded)} />;
const useAllLoaded = () => {
  const [h] = React.useState(() => delayRender('flat layers')), n = React.useRef(0);
  return React.useCallback(() => { n.current += 1; if (n.current === COUNT) requestAnimationFrame(() => continueRender(h)); }, [h]);
};
const C = {lid: '#9E9E9E', ink: '#2C2C2C', white: '#E4E4E4', dim: '#BDBDBD', line: '#6A6A6A', lip: '#9E9E9E'};
/* awake 0-1: both upper lids go up a little. He is almost never awake.
   twitch 0-1: the lower lid jumps up, the upper lid dips and a crease shows at the outer corner. Only ever on one eye.
   y = lid line; rx, ry = lower half of the eyeball. The upper lid comes down and the lower lid comes up, meeting in the middle. */
const Eye = ({id, x, y, rx, ry, a = 0, r, look, lookY, close, twitch = 0, awake = 0}) => {
  const q = twitch * (1 - close), end = 8 * close, lift = 7 * awake * (1 - close), up = -3 * (1 - close) + 16.5 * close + 5 * q - lift, low = ry * (1 - close) + 16.5 * close - (ry - 12.5) * q, k = (m) => (m - 0.25 * end) / 0.75;
  const arc = `M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0`, curve = (m) => `C ${rx * 0.8} ${k(m)} ${-rx * 0.8} ${k(m)} ${-rx - 1} ${end}`, edge = `M ${rx + 1} ${end} ${curve(up)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}><clipPath id={id}><path d={`${arc} C ${rx * 0.8} ${-lift * 1.33} ${-rx * 0.8} ${-lift * 1.33} ${-rx} 0 Z`} /></clipPath>
      {close < 0.97 ? <g clipPath={`url(#${id})`}><rect x={-rx} y={-lift} width={rx * 2} height={ry + 1 + lift} fill={C.white} /><rect x={-rx} y={up} width={rx * 2} height="7.5" fill={C.dim} /><circle cx={look * (rx - r - 5)} cy={1 + lookY * 4} r={r} fill={C.ink} />
        {close > 0.01 || q > 0.01 ? <g fill={C.lid}><path d={`M ${-rx - 1} ${end} V ${ry + 3} H ${rx + 1} V ${end} ${curve(low)} Z`} /><path d={`${edge} V ${-9 - lift} H ${rx + 1} Z`} /></g> : null}</g> : null}
      {q > 0.01 ? <path d={arc} transform="translate(0 -0.6)" fill="none" stroke={C.lid} strokeWidth="3" opacity={Math.min(1, q * 5)} /> : null}
      {q > 0.01 ? <g fill="none" strokeLinecap="round" opacity={Math.min(1, q * 1.3)}><path d={`M ${rx - 3} ${end + 1} ${curve(low).replace(/[^ ]+ [^ ]+$/, `${-rx + 3} ${end + 1}`)}`} stroke={C.line} strokeWidth="3" /><path d={`M ${rx + 5} 5 l 9 4 M ${rx + 3} 12 l 8 7`} stroke={C.line} strokeWidth="2.6" /></g> : null}
      <path d={edge} fill="none" stroke={C.ink} strokeWidth="4.2" strokeLinecap="round" />
    </g>
  );
};
/* smile 0-1: only the corners of the mouth go up. The eyes never join in. */
const Mouth = ({x, y, open, wide, smile = 0}) => {
  const o = Math.max(0, open), k = Math.min(1, o * 5), w = 30.5 * (1 - 0.42 * k * (1 - wide) - 0.12 * k + 0.16 * smile), h = 29 * o, c = 4.6 - 8 * smile, d = 9.5 * smile, up = `M ${-w} ${c} C ${-w * 0.5} ${-2.6 + d} ${w * 0.35} ${-3.6 + d} ${w} ${c + 1}`;
  const low = o < 0.02 ? `C ${w * 0.4} ${1.6 + d} ${-w * 0.45} ${1.8 + d} ${-w} ${c} Z` : `C ${w * 0.86} ${3 + d + h * 1.12} ${-w * 0.8} ${3 + d + h * 1.18} ${-w} ${c} Z`;
  return (
    <g transform={`translate(${x} ${y})`}><path d={`M -13 ${14 + h * 0.62} Q 0 ${11.6 + h * 0.62} 13 ${15 + h * 0.62} Q 2 ${22.5 + h * 0.5} -13 ${14 + h * 0.62} Z`} fill={C.lip} opacity={1 - 0.5 * k} />
      {o < 0.02 ? <path d={up + low} fill={C.line} stroke={C.line} strokeWidth="1" strokeLinejoin="round" /> : <g><clipPath id="m5"><path d={up + low} /></clipPath><path d={up + low} fill="#242424" />
        <g clipPath="url(#m5)"><path d={`M ${-w} -6 H ${w} V ${3 + h * 0.14} Q 0 ${-3 + h * 0.42} ${-w} ${2 + h * 0.14} Z`} fill="#DADADA" /><ellipse cx="-2" cy={h + 4.5} rx={w * 0.62} ry={h * 0.36} fill="#707070" /></g></g>}
      {smile > 0.02 ? <path d={`M ${-w - 9} ${c + 8} q -3 5 1 10 M ${w + 10} ${c + 8} q 3 5 -1 10`} fill="none" stroke={C.lip} strokeWidth="3" strokeLinecap="round" opacity={Math.min(1, smile * 1.2)} /> : null}
    </g>
  );
};
/* The keyboard is square to HIS body, not to the camera: he faces down-left, so the board runs from under the monitor down to the right,
   the space bar is on his side (up the screen) and the number row is on ours. Corners: his top-left, top-right, bottom-right, bottom-left. */
const g = (v) => `rgb(${v},${v},${v - 2})`, KB = [[596, 1816], [178, 1736], [272, 1667], [698, 1743]];
const xy = (u, v) => [0, 1].map((i) => (KB[0][i] * (1 - u) + KB[1][i] * u) * (1 - v) + (KB[3][i] * (1 - u) + KB[2][i] * u) * v);
const at = (u, v, d = 0) => { const [x, y] = xy(u, v); return `${x.toFixed(1)} ${(y + d).toFixed(1)}`; };
const key = (u0, v0, u1, v1, d = 0) => `M ${at(u0, v0, d)} L ${at(u1, v0, d)} L ${at(u1, v1, d)} L ${at(u0, v1, d)} Z`;
/* widths of the keys in each row, from his left to his right; every row adds up to 15 */
const ROWS = [[...Array(13).fill(1), 2], [1.5, ...Array(12).fill(1), 1.5], [1.75, ...Array(11).fill(1), 2.25], [2.25, ...Array(10).fill(1), 2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]];
const KEYS = ROWS.flatMap((row, r) => { let x = 0; return row.map((w) => { const a = x; x += w; return [0.02 + a * 0.064 + 0.004, 0.05 + r * 0.182 + 0.012, 0.02 + x * 0.064 - 0.004, 0.05 + (r + 1) * 0.182 - 0.022]; }); });
const Desk5 = () => (
  <g><path d="M -20 1604 L 1100 1566 V 1856 H -20 Z" fill={g(108)} /><path d="M 440 1586 L 1100 1566 V 1856 H 620 Z" fill={g(122)} opacity="0.7" /><path d="M -20 1604 L 1100 1566 V 1571 L -20 1609 Z" fill={g(160)} opacity="0.7" />
    <path d="M 340 1600 L 930 1572 Q 960 1640 700 1668 Q 420 1690 340 1600 Z" fill="#000" opacity="0.28" filter="url(#s8)" />
    <rect x="-20" y="1852" width="1120" height="90" fill={g(34)} /><rect x="-20" y="1848" width="1120" height="9" fill={g(150)} />
    <path d="M 0 1716 C 60 1690 300 1688 420 1702 L 440 1740 L 0 1760 Z" fill="#000" opacity="0.18" />
    <path d="M 176 1750 L 598 1842 L 716 1758 L 690 1742 L 272 1668 Z" fill="#000" opacity="0.4" filter="url(#s4)" />
    <path d={`M ${at(1, 0)} L ${at(0, 0)} L ${at(0, 1)} L ${at(0, 1, 9)} L ${at(0, 0, 16)} L ${at(1, 0, 14)} Z`} fill={g(13)} stroke={g(13)} strokeWidth="4" strokeLinejoin="round" /><path d={`M ${at(0, 0, 2)} L ${at(0, 1, 2)} L ${at(0, 1, 9)} L ${at(0, 0, 16)} Z`} fill={g(22)} />
    <path d={key(0, 0, 1, 1)} fill={g(32)} stroke={g(32)} strokeWidth="4" strokeLinejoin="round" /><path d={`M ${at(1, 0)} L ${at(0, 0)} L ${at(0, 1)}`} fill="none" stroke={g(62)} strokeWidth="2" strokeLinejoin="round" />
    {KEYS.map((k, i) => <path key={i} d={key(...k, 1)} fill={g(18)} />)}{KEYS.map((k, i) => <path key={i} d={key(...k, -2)} fill={g(70)} />)}
  </g>
);
export const Scene5 = ({zoom = 1, fx = 540, fy = 960, breath = 0, look = -0.25, lookY = 0, close = 0, open = 0, wide = 1, tilt = 0, nod = 0, tap = [0, 0, 0, 0], arm = 0, brow = 0, arch = 0, smile = 0, twitch = 0, awake = 0, pose = 'type', children}) => {
  const loaded = useAllLoaded(), calm = pose === 'pasrah' ? 0.3 : pose === 'minyak' ? 0.45 : 1, place = 'translate(158.3 800) scale(0.9656)', k = tap.indexOf(Math.max(...tap)), lv = Math.round(Math.max(...tap) * 7), rise = `translate(0 853) scale(1 ${1 + breath * 0.0022}) translate(0 -853)`;
  return (
    <Loaded.Provider value={loaded}><g><Defs3 /><g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}><OfficeV2 /><CubicleBack />
      <g transform={`${place} ${rise}`}>{POSES.map((q) => <Img key={q} n={`${q}_body`} show={q === pose} />)}<g transform={`translate(0 ${nod * 1.33 * calm}) rotate(${tilt * calm} 535 440)`}><Img n="type_head" /><clipPath id="b5l"><rect x="290" y="200" width="108" height="120" /></clipPath><clipPath id="b5r"><rect x="398" y="200" width="130" height="120" /></clipPath>
        <g clipPath="url(#b5l)"><Img n="type_brow" x={290} y={230 - brow * 5} w={230} h={70} /></g><g clipPath="url(#b5r)"><Img n="type_brow" x={290} y={230 - brow * 5 - arch * 8 + twitch * 4} w={230} h={70} /></g>
        <Eye id="e5a" x={344} y={308.4} a={-1.5} rx={27.6} ry={24} r={10.3} look={look} lookY={lookY} close={close} awake={awake} /><Eye id="e5b" x={456} y={308.6} a={1.2} rx={35.2} ry={26} r={11} look={look} lookY={lookY} close={close} twitch={twitch} awake={awake} />
        <Mouth x={390.5} y={425} open={open} wide={wide} smile={smile} /></g></g>
      <Desk5 /><g transform={place}>{POSES.slice(1).map((q) => <Img key={q} n={`${q}_shadow`} show={q === pose} />)}</g><g transform={`${place} ${rise}`}>{POSES.slice(1).map((q) => <Img key={q} n={`${q}_front`} show={q === pose} />)}</g>
      <g transform={place}><Img n="type_shadow" x={290} y={770} w={570} h={254} /></g>
      <g transform={`${place} rotate(${arm} 787 853)`}>{TAPS.map((q) => <Img key={q} n={q} x={320} y={770} w={540} h={254} show={q === (lv ? `arm_${k}_${lv}` : 'arm_0_0')} />)}</g>
      <DeskFrontV2 shade={false} bottle={pose !== 'minyak'} papers={[884, 1700]} kopi={[822, 1803]} oil={[300, 1843]} /></g>{children}<Finish /></g></Loaded.Provider>
  );
};
const Page = ({children, ...s}) => <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><Scene5 {...s}>{children}</Scene5></svg></AbsoluteFill>;
export const Look5 = () => <Page zoom={1.16} fx={552} fy={1120}><Pill clock="21.12" at={[60, 70]} /><Caption who="PAK BAMBANG ☎" y={1325}>Mas, ini WiFi di rumah saya mati.</Caption></Page>;
export const Diam5 = () => <Page pose="diam" zoom={1.5} fx={560} fy={1250} look={0.12}><Pill clock="21.14" at={[60, 70]} /></Page>;
export const Pasrah5 = () => <Page pose="pasrah" zoom={1.5} fx={545} fy={1250} look={-0.2}><Pill clock="21.14" at={[60, 70]} /><Caption who="MAS SABAR" y={1325}>Modemnya pakai listrik, Pak.</Caption></Page>;
export const Minyak5 = () => <Page pose="minyak" zoom={1.5} fx={540} fy={1250} close={1} brow={0.6}><Pill clock="21.16" at={[60, 70]} /></Page>;
export const Probe5 = (p) => <Page zoom={1.7} fx={580} fy={1330} {...p} />;
