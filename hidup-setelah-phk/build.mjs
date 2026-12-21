// Bundles src/ + three.js into one self-contained index.html.
// `node build.mjs`       -> index.html (what you play)
// `node build.mjs test`  -> index.test.html (same game + a window.PHK hook for the playtest bot)
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const test = process.argv[2] === 'test';
const out = process.argv[3] || join(here, test ? 'index.test.html' : 'index.html');
const r = await build({
  entryPoints: [join(here, 'src/main.js')], bundle: true, minify: !test, write: false,
  format: 'iife', target: 'es2020', legalComments: 'inline', define: { DEV: String(test) },
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(here, 'src/style.css'), 'utf8');
const html = readFileSync(join(here, 'src/page.html'), 'utf8')
  .replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB');
