import { Game } from './game.js';
import { ui } from './ui.js';
import { snd } from './audio.js';
let G;
try { G = new Game(); } catch (e) { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="font:700 17px system-ui;padding:32px;text-align:center">Browser ini nggak bisa nyalain grafis 3D (WebGL). Coba buka pakai Chrome atau Safari versi terbaru ya.</p>'); }
if (G) { G.title(); ui.fadeE.classList.remove('in'); if (DEV) window.PHK = { G, ui, snd }; }
