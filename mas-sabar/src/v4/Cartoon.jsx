import React from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import {OfficeV2, CubicleBack, DeskFrontV2, Finish} from '../v2/Office';
import {Pill, Caption} from '../v2/Look';
import {Defs3} from '../v3/Sabar';
import {Desk3} from '../v3/Look';

/* MAS SABAR v4: cartoon drawing cut into layers; eyelids, pupils and mouth are redrawn live so they move smoothly.
   All coordinates are pixels of the 768 x 768 drawing. */
const f = (n) => `cartoon/${n}.png`, LAYERS = ['type_head', 'type_body', 'arm_0_0', ...[0, 1, 2, 3].flatMap((k) => [1, 2, 3, 4, 5].map((l) => `arm_${k}_${l}`)), 'chin_body', 'chin_arms', 'minyak_body', 'minyak_arm'];
const preload = (names) => { const h = delayRender('cartoon layers'); Promise.all(names.map((n) => new Promise((ok) => { const i = new Image(); i.onload = ok; i.onerror = ok; i.src = staticFile(f(n)); }))).then(() => continueRender(h)); };
if (typeof window !== 'undefined') preload(LAYERS);
const Img = ({n, x = 0, y = 0, w = 768, h = 768}) => <image href={staticFile(f(n))} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />;
const G = {skin: '#C1C1C1', lid: '#9D9D9D', white: '#E6E6E6', ink: '#0C0C0C'};
/* one eye. y = lid line, rx/ry = lower half of the eyeball, a = tilt */
const Eye = ({id, x, y, rx, ry, a = 0, r = 8, sw = 2.6, lid = G.lid, look, lookY, close}) => {
  const half = (k, q = 0) => `M ${-rx + q} 0 A ${rx - q} ${Math.max(0.01, ry * k - q)} 0 0 0 ${rx - q} 0`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}><clipPath id={id}><path d={half(1, 1.7) + ' Z'} /></clipPath>
      <g clipPath={`url(#${id})`}><rect x={-rx} y="0" width={rx * 2} height={ry} fill={G.white} /><circle cx={look * (rx - r - 3)} cy={-0.5 + lookY * 4} r={r} fill="#000" /></g>
      {close > 0.01 ? <g><path d={`${half(close, 0.6)} L ${rx - 1.2} -3.6 L ${-rx + 1.2} -3.6 Z`} fill={lid} /></g> : null}
      <path d={half(close, 0.4)} fill="none" stroke={G.ink} strokeWidth={sw} strokeLinecap="round" />
    </g>
  );
};
const Mouth = ({x, y, a = 0, open, wide, w0 = 19, hk = 1, sw = 2.2}) => {
  const w = w0 * (0.55 + 0.45 * wide), o = Math.max(0, open), h = 21 * o * hk, up = `M ${-w} 2.4 Q ${-w * 0.35} -1.8 0 -1.8 Q ${w * 0.4} -1.8 ${w} 3`, low = `Q ${w * 0.72} ${3 + h * 1.02} 0 ${h - 1.4} Q ${-w * 0.78} ${2.4 + h * 0.98} ${-w} 2.4 Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-w0 - 4.5} y="-3.4" width={w0 * 2 + 9} height="13.4" rx="5" fill={G.skin} />
      {o < 0.02 ? <path d={up} fill="none" stroke={G.ink} strokeWidth={sw} strokeLinecap="round" /> : <g><clipPath id="m4"><path d={up + low} /></clipPath><path d={up + low} fill="#2A2A2A" />
        <g clipPath="url(#m4)"><path d={`M ${-w} -4 H ${w} V ${1 + h * 0.1} Q 0 ${-1.8 + h * 0.34} ${-w} ${1 + h * 0.1} Z`} fill="#DEDEDE" /><ellipse cx="0" cy={h + 2} rx={w * 0.6} ry={h * 0.34} fill="#7C7C7C" /></g><path d={up + low} fill="none" stroke={G.ink} strokeWidth={sw} strokeLinejoin="round" /></g>}
    </g>
  );
};
const HeadType = ({look, lookY, close, open, wide, tilt, nod}) => (
  <g transform={`translate(0 ${nod}) rotate(${tilt} 408 330)`}><Img n="type_head" />
    <Eye id="e4a" x={258.2} y={231} rx={22.6} ry={17.8} look={look} lookY={lookY} close={close} /><Eye id="e4b" x={341.4} y={230.8} rx={27.6} ry={20.6} look={look} lookY={lookY} close={close} r={8.6} />
    <Mouth x={291.5} y={319.5} open={open} wide={wide} />
  </g>
);
const Chin = ({look, lookY, close, open, wide}) => (
  <g><Img n="chin_body" /><Eye id="e4c" x={283.6} y={224.2} a={3.6} rx={25} ry={18.2} r={7.6} sw={3.6} look={look} lookY={lookY} close={close} /><Eye id="e4d" x={369} y={228.4} a={6.6} rx={29} ry={18.6} r={8} sw={3.6} look={look} lookY={lookY} close={close} />
    <Mouth x={311} y={313.6} a={3} open={open} wide={wide} w0={27} hk={0.72} sw={3} /></g>
);
const Minyak = ({look, lookY, close}) => (
  <g><Img n="minyak_body" /><Eye id="e4e" x={271.6} y={249.6} a={-1} rx={22.6} ry={14.2} r={7.4} sw={2.8} lid="#B5B5B5" look={look} lookY={lookY} close={close} /><Eye id="e4f" x={353} y={248.8} a={-1.6} rx={26.6} ry={15} r={7.8} sw={2.8} lid="#B5B5B5" look={look} lookY={lookY} close={close} /></g>
);
export const Scene4 = ({zoom = 1, fx = 540, fy = 960, pose = 'type', breath = 0, look = -0.25, lookY = 0, close = 0, open = 0, wide = 1, tilt = 0, nod = 0, tap = [0, 0, 0, 0], arm = 0, children}) => {
  const place = 'translate(158.3 800) scale(1.2875)', k = tap.indexOf(Math.max(...tap)), lv = Math.round(Math.max(...tap) * 5), chin = pose === 'chin', sniff = pose === 'minyak', rise = `translate(0 640) scale(1 ${1 + breath * 0.0022}) translate(0 -640)`;
  return (
    <g><Defs3 /><g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}><OfficeV2 /><CubicleBack />
      <g transform={`${place} ${rise}`}>{chin ? <Chin {...{look, lookY, close, open, wide}} /> : sniff ? <Minyak {...{look, lookY, close}} /> : <g><Img n="type_body" /><HeadType {...{look, lookY, close, open, wide, tilt, nod}} /></g>}</g>
      <Desk3 />{chin || sniff ? <g transform={`${place} ${rise}`}><Img n={chin ? 'chin_arms' : 'minyak_arm'} /></g> : <g transform={`${place} rotate(${arm} 590 640)`}><Img n={lv ? `arm_${k}_${lv}` : 'arm_0_0'} x={240} y={570} w={400} h={198} /></g>}
      <DeskFrontV2 bottle={pose !== 'minyak'} papers={[884, 1700]} kopi={[790, 1800]} oil={[318, 1838]} /></g>{children}<Finish /></g>
  );
};
const Page = ({children, ...s}) => <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920"><Scene4 {...s}>{children}</Scene4></svg></AbsoluteFill>;
export const Look4 = () => <Page zoom={1.16} fx={552} fy={1120}><Pill clock="21.12" at={[60, 70]} /><Caption who="PAK BAMBANG ☎" y={1325}>Mas, ini WiFi di rumah saya mati.</Caption></Page>;
export const Chin4 = () => <Page pose="chin" zoom={1.5} fx={580} fy={1240} look={0.1}><Pill clock="21.14" at={[60, 70]} /><Caption who="MAS SABAR" y={1300}>Modemnya pakai listrik, Pak.</Caption></Page>;
export const Minyak4 = () => <Page pose="minyak" zoom={1.5} fx={580} fy={1240} close={1}><Pill clock="21.16" at={[60, 70]} /></Page>;
export const Probe4 = (p) => <Page zoom={1.7} fx={580} fy={1330} {...p} />;
