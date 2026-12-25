import React from 'react';
import {AbsoluteFill} from 'remotion';
import {OfficeV2, CubicleBack, DeskTop, DeskFrontV2, Finish} from '../v2/Office';
import {Pill, Caption} from '../v2/Look';
import {Sabar3, Defs3} from './Sabar';
const S = ({x = 0, y = 0, w = 1080, h = 1920, children}) => <svg x={x} y={y} width={w} height={h} viewBox="0 0 1080 1920">{children}</svg>;
const g = (v) => `rgb(${v},${v},${v - 2})`;
const Q = [[300, 1722], [610, 1664], [716, 1704], [406, 1772]], bi = (u, v) => [0, 1].map((k) => (Q[0][k] * (1 - u) + Q[1][k] * u) * (1 - v) + (Q[3][k] * (1 - u) + Q[2][k] * u) * v);
const quad = (u0, v0, u1, v1) => 'M ' + [bi(u0, v0), bi(u1, v0), bi(u1, v1), bi(u0, v1)].map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L ') + ' Z';
export const Desk3 = () => (
  <g><path d="M -20 1604 L 1100 1566 V 1856 H -20 Z" fill={g(108)} /><path d="M 440 1586 L 1100 1566 V 1856 H 620 Z" fill={g(122)} opacity="0.7" /><path d="M -20 1604 L 1100 1566 V 1571 L -20 1609 Z" fill={g(160)} opacity="0.7" />
    <path d="M 340 1600 L 930 1572 Q 960 1640 700 1668 Q 420 1690 340 1600 Z" fill="#000" opacity="0.28" filter="url(#s8)" />
    <rect x="-20" y="1852" width="1120" height="90" fill={g(34)} /><rect x="-20" y="1848" width="1120" height="9" fill={g(150)} />
    <path d="M 310 1740 L 406 1790 L 726 1720 L 700 1700 Z" fill="#000" opacity="0.35" filter="url(#s4)" /><path d={`M ${Q[0]} L ${Q[3]} L ${Q[2]} v 12 L 406 1786 L 300 1734 Z`} fill={g(14)} /><path d={quad(0, 0, 1, 1)} fill={g(30)} />
    {[0, 1, 2, 3].map((r) => Array.from({length: 13}, (_, c) => <path key={r + '-' + c} d={quad(0.03 + c * 0.0725, 0.08 + r * 0.22, 0.03 + c * 0.0725 + 0.058, 0.08 + r * 0.22 + 0.165)} fill={g(62)} />))}
  </g>
);
export const Scene3 = ({zoom = 1, fx = 540, fy = 960, children, lamp, ...s}) => (
  <g><Defs3 /><g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}><OfficeV2 lamp={lamp} /><CubicleBack /><g transform="translate(560 1006) scale(1.03)"><Sabar3 {...s} desk={<g transform={`scale(${1 / 1.03}) translate(-560 -1006)`}><Desk3 /></g>} /></g><DeskFrontV2 bottle={s.pose !== 'minyak'} papers={[884, 1700]} kopi={[790, 1800]} oil={[318, 1838]} /></g>{children}<Finish /></g>
);
/* One scene per image: the drawing uses fixed clip ids, so never put two Scene3 on one page. */
const Page = ({children, ...s}) => <AbsoluteFill><S><Scene3 {...s}>{children}</Scene3></S></AbsoluteFill>;
export const Look3 = () => <Page zoom={1.16} fx={552} fy={1120}><Pill clock="21.12" at={[60, 70]} /><Caption who="PAK BAMBANG ☎" y={1290}>Mas, ini WiFi di rumah saya mati.</Caption></Page>;
export const Type3 = () => <Page zoom={1.24} fx={552} fy={1170} tap={[0, 1, 0, 0.4]} />;
export const Chin3 = () => <Page zoom={1.24} fx={552} fy={1170} pose="chin" look={0.34} lookY={-0.05} turn={0.5} />;
export const Minyak3 = () => <Page zoom={1.24} fx={552} fy={1170} pose="minyak" blink={1} />;
/* Character alone on flat green, desk level: the drawing that gets restyled as cartoon art. */
export const Ref3 = ({m = 0, to = 'chin', ...h}) => <AbsoluteFill style={{background: '#19c22b'}}><svg width="1024" height="1024" viewBox="-390 -200 960 960"><Defs3 /><Sabar3 m={m} to={to} {...h} /></svg></AbsoluteFill>;
