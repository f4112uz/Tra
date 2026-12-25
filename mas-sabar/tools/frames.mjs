// Contact sheet of chosen moments. node tools/frames.mjs <bundleDir> <out.png> t1 t2 ...
import {selectComposition, renderStill, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process'; import fs from 'node:fs';
const [,, serveUrl, out, ...ts] = process.argv; const be = process.env.REMOTION_BROWSER, tmp = 'out/tmp/f'; fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp, {recursive: true});
const b = await openBrowser('chrome', {browserExecutable: be}); const composition = await selectComposition({serveUrl, id: 'Ep01-KartuATM', puppeteerInstance: b, inputProps: {silent: true}});
let n = 0; const job = async () => { while (n < ts.length) { const i = n++; await renderStill({composition, serveUrl, puppeteerInstance: b, output: `${tmp}/${String(i).padStart(3, '0')}.png`, frame: Math.min(composition.durationInFrames - 1, Math.round(ts[i] * 30)), scale: 0.5, inputProps: {silent: true}}); } };
await Promise.all([job(), job(), job(), job()]); await b.close({silent: true});
const cols = Math.min(6, ts.length); execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${tmp}/%03d.png`, '-vf', `scale=360:-1,tile=${cols}x${Math.ceil(ts.length / cols)}`, '-frames:v', '1', out]);
