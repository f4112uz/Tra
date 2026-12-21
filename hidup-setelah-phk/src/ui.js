import * as THREE from 'three';
import { snd } from './audio.js';
import { clamp, rp, hhmm, rand } from './util.js';

export const WHO = { fudu: ['Fudufada', '#E0232E'], tini: ['Bu Tini', '#1F9E8F'], rt: ['Pak RT', '#8A4B2F'], yono: ['Mas Yono', '#3FA85F'], sari: ['Mbak Sari', '#2F93B0'], dito: ['Dito', '#3F6FD8'], sebelah: ['Bu Sebelah', '#D24C80'], nenek: ['Nenek', '#8A4AA8'], hrd: ['Bu HRD', '#6C5BB5'], ibu: ['Ibu', '#5F9A3C'], bird: ['Burung', '#C98A10'], narator: ['', '#1E1E24'], budi: ['Budi', '#1F9E8F'] };
export const DAYS = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const LOGO = '<svg class="logo" viewBox="0 0 48 48"><ellipse cx="24" cy="25" rx="13" ry="17" fill="#EDB486"/><circle cx="19" cy="21" r="2.8" fill="#1E1E24"/><circle cx="29" cy="21" r="2.8" fill="#1E1E24"/><path d="M18 30q6 5 12 0" stroke="#1E1E24" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
const fmt = (s) => s.replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<em>$1</em>');
const _v = new THREE.Vector3();

class UI {
  init(G) {
    this.G = G; this.root = el('<div id="ui"></div>'); document.body.append(this.root); const q = (h) => { const e = el(h); this.root.append(e); return e; };
    this.zz = q('<div id="zz"></div>');
    this.hud = q(`<div id="hud" class="off"><div class="row"><div class="pill">${LOGO}<b class="dy"></b><span class="clk"></span><span class="sp"></span><span class="rp"></span></div><button id="pause" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 4h14M2 9h14M2 14h14" stroke="#1E1E24" stroke-width="3" stroke-linecap="round"/></svg></button></div><div class="mt"><div class="meter en"><i style="background:#F7C548"></i><span><u style="text-decoration:none">Energi</u><b></b></span></div><div class="meter mo"><i style="background:#F49AB0"></i><span><u style="text-decoration:none">Mood</u><b></b></span></div></div><div id="goal"></div></div>`);
    this.q = { dy: this.hud.querySelector('.dy'), clk: this.hud.querySelector('.clk'), rp: this.hud.querySelector('.rp'), en: this.hud.querySelector('.en'), mo: this.hud.querySelector('.mo'), goal: this.hud.querySelector('#goal') };
    this.hud.querySelector('#pause').onclick = () => { snd.fx('tap'); G.pause(); };
    this.joy = q('<div id="joy" class="hide"><i></i></div>'); this.hint = q('<div id="joyhint" class="hide">geser<br>buat jalan</div>'); this.act = q('<button id="act" class="off"></button>'); this.act.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); G.doAct(); });
    this.over = q('<div style="inset:0"></div>'); this.arrow = q('<div class="hide" style="width:38px;height:38px;margin:-19px"><svg viewBox="0 0 38 38"><path d="M31 19 9 31l5-12L9 7z" fill="#F7C548" stroke="#1E1E24" stroke-width="3.4" stroke-linejoin="round"/></svg></div>');
    this.toastB = q('<div id="toast"></div>'); this.wa = q('<div id="wa"></div>');
    this.dlg = q('<div id="dlg" class="hide"><div class="chs"></div><div class="bub"><span class="nm"></span><span class="tx"></span><i class="nx"></i></div></div>'); this.dq = { b: this.dlg.querySelector('.bub'), n: this.dlg.querySelector('.nm'), t: this.dlg.querySelector('.tx'), x: this.dlg.querySelector('.nx'), c: this.dlg.querySelector('.chs') };
    this.dq.c.style.order = 2; this.fadeE = q('<div id="fade"></div>'); this.cap = q('<div id="cap" class="dots"></div>'); this.confC = q('<canvas id="conf"></canvas>'); this.parts = []; this.barks = new Map(); this.marks = new Map();
    // a tap that opens a menu must not also press whatever appears under the finger
    window.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (e.isTrusted && e.detail > 0 && b && b !== this.downB) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
    window.addEventListener('pointerdown', (e) => { snd.start(); this.downB = e.target.closest?.('button'); if (this.tapCb && !e.target.closest('button')) { e.preventDefault(); this.tapCb(); } }, { capture: true });
    for (const n of ['pointerup', 'touchend', 'click']) window.addEventListener(n, () => snd.start(), { capture: true, passive: true });
    window.addEventListener('keydown', (e) => { snd.start(); if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (e.repeat) return; if (this.tapCb) { e.preventDefault(); this.tapCb(); } else if (this.opts && e.code !== 'KeyE') { /* focus handles */ } } const n = +e.key; if (this.opts && n >= 1 && n <= this.opts.length) this.opts[n - 1].click(); });
  }
  add(h) { const e = el(h); this.root.append(e); return e; }
  set(S, m) {
    const Q = this.q, t = `Hari ${S.day}`; if (this._d !== t) { this._d = t; Q.dy.textContent = `${t} · ${DAYS[S.day]}`; } const c = hhmm(m); if (this._c !== c) { this._c = c; Q.clk.textContent = c; }
    if (this._m !== S.money) { this._m = S.money; Q.rp.textContent = rp(S.money); } const e = Math.round(S.energy), o = Math.round(S.mood);
    if (this._e !== e) { this._e = e; Q.en.firstChild.style.width = e + '%'; Q.en.querySelector('b').textContent = e; Q.en.classList.toggle('low', e < 25); } if (this._o !== o) { this._o = o; Q.mo.firstChild.style.width = o + '%'; Q.mo.querySelector('b').textContent = o; Q.mo.classList.toggle('low', o < 25); }
  }
  goal(t) { if (this._g !== t) { this._g = t; this.q.goal.textContent = t || ''; } }
  showHud(v) { this.hud.classList.toggle('off', !v); this.root.classList.toggle('hd', v); }
  action(t) { if (this._a === t) return; this._a = t; if (t) this.act.textContent = t; this.act.classList.toggle('off', !t); }
  toast(t, k = '') { const e = el(`<div class="ts ${k}"></div>`); e.textContent = t; this.toastB.append(e); while (this.toastB.children.length > 4) this.toastB.firstChild.remove(); setTimeout(() => e.remove(), 2500); }
  notif(from, text, ms = 4200) { this.wa.innerHTML = `<b></b><span></span>`; this.wa.firstChild.textContent = from; this.wa.lastChild.textContent = text; this.wa.classList.add('in'); snd.fx('ding'); clearTimeout(this.wt); return new Promise((r) => { const done = () => { this.wa.classList.remove('in'); if (this.tapCb === done) this.tapCb = null; clearTimeout(this.wt); r(); }; this.wt = setTimeout(done, ms); setTimeout(() => { if (!this.tapCb) this.tapCb = done; }, 700); }); }
  // -- dialogue
  say(who, text, o = {}) {
    const [name, col] = WHO[who] || WHO.narator, d = this.dq, G = this.G; this.dlg.classList.remove('hide'); d.b.classList.remove('hide'); d.c.innerHTML = ''; d.n.textContent = name; d.n.style.background = col; d.n.classList.toggle('hide', !name); d.x.classList.add('hide');
    const plain = text.replace(/\*/g, ''), toon = o.toon || G.toonOf(who); d.t.innerHTML = fmt(text); let i = 0, tm; const nodes = []; (function w(n) { n.childNodes.forEach((c) => (c.nodeType === 3 ? nodes.push([c, c.data]) : w(c))); })(d.t); const show = (n) => { let k = n; for (const [c, s] of nodes) { c.data = s.slice(0, Math.max(0, k)); k -= s.length; } };
    show(0); d.t.style.minHeight = '';
    return new Promise((res) => {
      const fin = () => { clearInterval(tm); i = plain.length; show(1e4); d.x.classList.remove('hide'); if (toon && toon.f) toon.talking = 0; };
      tm = setInterval(() => { i++; show(i); if (toon && toon.f) toon.talking = .25; if (i % 2) snd.voice(who, plain[i - 1] || ' '); if (i >= plain.length) fin(); }, 24); if (who === 'bird') { snd.fx('cuit'); G.bird?.cuit(); }
      this.tapCb = () => { if (i < plain.length) return fin(); this.tapCb = null; clearInterval(tm); snd.fx('tap'); if (!o.keep) this.dlg.classList.add('hide'); res(); };
    });
  }
  choose(list, head) {
    const d = this.dq; this.tapCb = null; this.dlg.classList.remove('hide'); if (head) { d.n.textContent = head[0]; d.n.classList.toggle('hide', !head[0]); d.n.style.background = head[2] || '#1E1E24'; d.t.innerHTML = fmt(head[1]); d.x.classList.add('hide'); d.b.classList.remove('hide'); } else d.b.classList.add('hide'); d.c.innerHTML = '';
    return new Promise((res) => { this.opts = []; list.forEach((o, i) => { const b = el(`<button class="ch ${o.lock ? 'lock' : ''} ${o.pri ? 'pri' : ''}" style="animation-delay:${i * 45}ms"><span></span><small></small></button>`); b.firstChild.textContent = o.t; if (o.lock || o.sub) b.lastChild.textContent = o.lock || o.sub; else b.lastChild.remove(); b.onclick = () => { if (o.lock) { snd.fx('no'); return; } snd.fx('ok'); this.opts = null; this.dlg.classList.add('hide'); d.c.innerHTML = ''; res(o.v ?? i); }; d.c.append(b); this.opts.push(b); }); });
  }
  // -- kit style captions
  words(l2) { let red = false, i = 0; return l2.split(' ').map((w) => { if (w.startsWith('*')) red = true; const h = `<span class="w ${red ? 'red' : ''}" style="animation-delay:${.32 + i++ * .11}s">${w.replace(/\*/g, '')}</span>`; if (w.endsWith('*') || /\*[”"!?.,]*$/.test(w)) red = false; return h; }).join(' '); }
  async caption(l1, l2, o = {}) { this.cap.innerHTML = `${o.rays ? '<div id="rays"></div>' : ''}<div class="l1"><span>${l1}</span></div><div class="l2">${this.words(l2)}</div>${o.badge ? `<div class="badge">${o.badge}</div>` : ''}`; this.cap.classList.add('in'); if (o.on) o.on(); await this.wait(o.ms || 2300, true); if (!o.hold) this.cap.classList.remove('in'); }
  kcap(l1, l2) { this.kE?.remove(); this.kE = null; if (!l2) return; this.kE = this.add(`<div class="kcap"><div class="l1">${l1}</div><div class="l2">${this.words(l2)}</div></div>`); snd.fx('whoosh'); }
  wait(ms, skip) { return new Promise((r) => { let done = false; const f = () => { if (done) return; done = true; if (this.tapCb === f) this.tapCb = null; r(); }; setTimeout(f, ms); if (skip) setTimeout(() => { if (!done && !this.tapCb) this.tapCb = f; }, 450); }); }
  async fade(v) { this.fadeE.classList.toggle('in', v); await this.wait(340); }
  // -- things pinned to the 3D world
  place(e, v) { const p = _v.copy(v).project(this.G.cam), w = innerWidth, h = innerHeight; const ok = p.z < 1 && Math.abs(p.x) < 1.25 && Math.abs(p.y) < 1.2; e.style.display = ok ? '' : 'none'; e.style.left = (p.x * .5 + .5) * w + 'px'; e.style.top = (-p.y * .5 + .5) * h + 'px'; return ok; }
  bark(k, text, get, ms = 3200) { this.barks.get(k)?.e.remove(); const e = el('<div class="bark" style="position:absolute;display:none"></div>'); e.textContent = text; this.over.append(e); this.barks.set(k, { e, get, t: ms / 1000 }); }
  clearBarks() { for (const b of this.barks.values()) b.e.remove(); this.barks.clear(); }
  mark(k, get) { if (get && !this.marks.has(k)) { const e = el('<div class="mark" style="position:absolute">!</div>'); this.over.append(e); this.marks.set(k, { e, get }); } else if (!get && this.marks.has(k)) { this.marks.get(k).e.remove(); this.marks.delete(k); } }
  tick(dt, show) {
    this.over.style.display = show ? '' : 'none'; for (const [k, b] of this.barks) { b.t -= dt; const v = b.get(); if (b.t <= 0 || !v) { b.e.remove(); this.barks.delete(k); continue; } this.place(b.e, v); const r = parseFloat(b.e.style.left), w = b.e.offsetWidth / 2 + 6; b.e.style.left = clamp(r, w, innerWidth - w) + 'px'; }
    for (const m of this.marks.values()) { const v = m.get(); if (v) this.place(m.e, v); else m.e.style.display = 'none'; }
    if (this.parts.length) { const c = this.confC, x = c.getContext('2d'); if (c.width !== innerWidth) { c.width = innerWidth; c.height = innerHeight; } x.clearRect(0, 0, c.width, c.height); this.parts = this.parts.filter((p) => p.y < c.height + 20); for (const p of this.parts) { p.vy += 260 * dt; p.vy = Math.min(p.vy, 260); p.y += p.vy * dt; p.x += (p.vx *= .985) * dt + Math.sin(p.r) * .8; p.r += dt * p.w; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-6, -4 * Math.abs(Math.cos(p.r * 1.3)), 12, 8 * Math.abs(Math.cos(p.r * 1.3)) + 1); x.restore(); } if (!this.parts.length) x.clearRect(0, 0, c.width, c.height); }
  }
  clearConfetti() { this.parts = []; const c = this.confC; c.getContext('2d').clearRect(0, 0, c.width, c.height); }
  confetti(n = 90) { for (let i = 0; i < n; i++) this.parts.push({ x: rand(innerWidth), y: rand(-innerHeight * .6, -10), vx: rand(-60, 60), vy: rand(60, 200), r: rand(6), w: rand(3, 8), c: ['#E0232E', '#1F9E8F', '#F7C548', '#3F6FD8'][i % 4] }); }
  float(t, x, y, c = '#1E1E24') { const e = el('<div class="fl" style="position:absolute"></div>'); e.textContent = t; e.style.cssText += `;left:${x}px;top:${y}px;color:${c}`; this.root.append(e); setTimeout(() => e.remove(), 1000); }
  // -- how-to card used by the mini games
  howto(title, items, btn = 'Gas!') { const e = this.add(`<div class="how"><div class="card"><h2>${title}</h2><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul><button class="big">${btn}</button></div></div>`); return new Promise((r) => { e.querySelector('button').onclick = () => { snd.fx('ok'); e.remove(); r(); }; }); }
  screen(html, cls = 'dots') { const e = this.add(`<div class="scr ${cls}">${html}</div>`); return e; }
}
export const ui = new UI();
