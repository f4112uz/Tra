import { Game } from './game.js';
import { ui } from './ui.js';
import { snd } from './audio.js';
const go = () => {
  let G; try { G = new Game(); } catch (e) { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;inset:0;margin:0;background:#120A1C;color:#fff;font:700 17px system-ui;padding:30vh 32px;text-align:center">Browser ini nggak bisa nyalain grafis 3D (WebGL). Coba buka pakai Chrome atau Safari versi terbaru ya.</p>'); }
  if (G) { G.title(); if (DEV) window.PHK = { G, ui, snd }; requestAnimationFrame(() => requestAnimationFrame(() => { document.getElementById('boot')?.remove(); ui.fadeE.classList.remove('in'); })); }
};
requestAnimationFrame(() => setTimeout(go, 30)); // let the loading screen paint first
