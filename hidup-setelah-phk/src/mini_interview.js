// Interview kerja: pilih jawaban sebelum waktunya habis, lalu ucapkan dengan tenang (tap pas di hijau).
import { ui, WHO } from './ui.js';
import { snd } from './audio.js';
import { OFFICE } from './world.js';
import { Toon, CAST } from './chars.js';
import { PI, clamp, damp, rand, shuffle, pick } from './util.js';
import * as THREE from 'three';

WHO.rekrut = ['Mbak HRD', '#FFB05A']; WHO.bos = ['Pak Bos', '#8FB0FF'];
// [pertanyaan, [jawaban, nilai 1..6, reaksi]...]
const POOL = [
  ['Ceritakan tentang diri Anda.', ['Teliti, jujur, dan nggak gampang patah. Lagian saya nggak punya leher.', 6, 'Hahaha… oke, itu dicatat.'], ['Saya Fudufada. Hobi saya bernapas.', 3, 'Hobi yang… vital.'], ['Dari lahir, Bu? Waktu itu hujan…', 1, 'Dari yang agak dekat aja.']],
  ['Kelebihan Anda apa?', ['Tahan banting. Minggu ini aja sudah dibuktikan.', 6, 'Referensinya kuat ya.'], ['Kelebihan berat, sedikit.', 3, 'Kopi di sini tanpa gula kok.'], ['Kelebihan jam tidur.', 1, 'Hmm.']],
  ['Kelemahan Anda?', ['Suka lupa minta tolong. Sekarang lagi belajar.', 6, 'Jarang ada yang jawab sejujur itu.'], ['Hari Senin.', 4, 'Itu kelemahan semua orang.'], ['Saya terlalu perfeksionis.', 1, 'Itu yang ke-14 hari ini.']],
  ['Ada referensi yang bisa kami hubungi?', ['Bu warung, Pak RT, sama satu gang isinya. Mereka hafal saya.', 6, 'Tiga-tiganya? Meyakinkan.'], ['Ada, Pak… burung saya.', 3, 'Nomor teleponnya?'], ['Mantan bos saya. Yang mecat.', 2, 'Berani juga.']],
  ['Ekspektasi gaji?', ['Sesuai standar posisi ini. Yang penting jelas dan tepat tanggal.', 6, 'Masuk akal.'], ['Cukup buat kos, makan, sama burung.', 4, 'Burungnya makan berapa?'], ['Biji juga boleh.', 1, 'Biji?']],
  ['Siap bekerja di bawah tekanan?', ['Siap, asal tekanannya ada prioritasnya.', 6, 'Nah. Dewasa.'], ['Siap. Pintu kos saya juga sering macet.', 3, 'Beda konteks, tapi oke.'], ['Tekanan darah atau tekanan ban?', 1, '…Tekanan kerja.']],
  ['Kami di sini keluarga. Menurut Anda?', ['Bagus. Keluarga saya kalau ngomong terus terang.', 6, 'Hmm. Tepat sasaran.'], ['Berarti ada THR sama opor?', 4, 'Opor nanti saya tanyakan.'], ['Keluarga yang mana dulu nih…', 2, 'Maksudnya?']],
  ['Lima tahun lagi Anda ada di mana?', ['Di tim yang saya banggakan, dan pulangnya masih sempat makan bareng tetangga.', 6, 'Itu jawaban bagus.'], ['Di kursi yang bunyinya lebih pelan.', 4, 'Kursinya kami oli.'], ['Di situ. (nunjuk kursi Anda)', 1, 'Ini kursi saya.']],
  ['Ada jeda di CV Anda. Itu kenapa?', ['Saya kena PHK. Saya pakai waktunya buat bantu tetangga dan belajar lagi.', 6, 'Terima kasih sudah jujur.'], ['Itu bukan jeda, itu spasi.', 3, 'Spasi seminggu ya.'], ['Saya agen rahasia.', 1, '…Harusnya jangan bilang.']],
  ['Kalau rekan kerja Anda naik jabatan duluan?', ['Saya ucapin selamat, terus saya tanya dia belajar apa.', 6, 'Sehat sekali.'], ['Namanya Budi, ya?', 3, 'Kok tahu?'], ['Saya mute grupnya setahun.', 1, 'Jangan dong.']],
  ['Bisa lembur?', ['Bisa kalau perlu, asal bukan kebiasaan.', 6, 'Setuju.'], ['Bisa. Tapi burung saya ada jam mandinya.', 4, 'Saya hormati jam mandinya.'], ['Bisa! Tiap hari! Nggak pulang!', 1, 'Pulang, Mas. Tolong pulang.']],
  ['Ada pertanyaan buat kami?', ['Hari pertama yang sukses di sini kelihatannya kayak apa?', 6, 'Ooh. Pertanyaannya bagus.'], ['Wi-Fi-nya kencang?', 3, 'Tergantung cuaca.'], ['Boleh pulang sekarang?', 1, 'Belum.']],
];
export async function interview(G, { fin }) {
  const S = G.S, tips = S.f.tips, need = fin ? 37 : 33, f = G.fudu, who = fin ? 'bos' : 'rekrut'; G.setPlace('office'); const po = G.cam.aspect < 1;
  f.pose = 'idle'; f.resetFace(); f.spd = 0; f.g.position.set(OFFICE - 1.35, 0, .55); f.g.rotation.y = .75; G.actors.iv?.g.removeFromParent();
  const h = new Toon(fin ? { ...CAST.bapak1, id: 'bos', shirt: P_NAVY, stripe: 0, tie: 1, slv: 1, hc: 0x8C8A88, brow: 0x6B6966 } : CAST.mbak1); h.g.position.set(OFFICE + 1.1, .3, -.72); h.g.rotation.y = -.35; h.pose = 'desk'; G.scene.add(h.g); G.actors[who] = h;
  const root = ui.add(`<div id="mg"><div class="mgtop"><div class="bar"><i class="sc"></i><span class="st"></span></div><div class="bar tm" style="height:14px"><i style="background:var(--yel)"></i></div></div><div class="ctl hide" style="left:16px;right:16px;bottom:calc(26px + var(--sb));max-width:440px;margin:0 auto"><div class="tip"></div><div class="gauge" style="margin-bottom:12px"><div class="z"></div><div class="n"></div></div><button class="big">Jawab!</button><button class="big t br" style="margin-top:11px;font-size:15.5px;padding:10px"></button></div></div>`);
  root.style.pointerEvents = 'none'; const q = (s) => root.querySelector(s), ctl = q('.ctl'), z = q('.z'), nd = q('.n'), tmB = q('.tm'), tip = q('.tip'); ctl.style.pointerEvents = 'auto';
  let score = 0, grogi = clamp(62 - S.mood * .35 - (S.energy > 50 ? 8 : 0) + (S.energy < 25 ? 18 : 0) + (fin ? 8 : 0), 12, 80), breaths = tips ? 3 : 2, tm = 0, tmMax = 1, onTm = null, needle = null, qn = 0;
  const wide = { p: new THREE.Vector3(OFFICE - .1, 2.1, po ? 9.8 : 6.4), l: new THREE.Vector3(OFFICE - .1, po ? .35 : .8, 0) }, close = { p: new THREE.Vector3(OFFICE - .75, 1.75, po ? 6.3 : 4.4), l: new THREE.Vector3(OFFICE - .95, po ? .4 : .75, .1) }; let c = wide; G.cp.copy(c.p); G.cl.copy(c.l);
  const setZ = () => { if (!needle) return; z.style.left = (needle.c - needle.w) * 100 + '%'; z.style.width = needle.w * 200 + '%'; };
  const bar = () => { q('.sc').style.width = clamp(score / 50) * 100 + '%'; q('.sc').style.background = score >= need ? 'var(--teal)' : '#F08A24'; q('.st').textContent = `Kesan ${Math.round(score)}/${need} · pertanyaan ${Math.min(qn, 5)}/5`; }; bar(); tmB.style.visibility = 'hidden';
  G.mini = { hour: 10, focus: new THREE.Vector3(OFFICE, 0, 0), get needle() { return needle; }, get score() { return score; }, update(dt) {
    f.update(dt); h.update(dt); G.cp.lerp(c.p, 1 - Math.exp(-4 * dt)); G.cl.lerp(c.l, 1 - Math.exp(-4 * dt)); snd.ambience(0, 0, 1); ui.zz.style.opacity = S.energy < 25 ? .35 + .3 * Math.sin(G.tm * 1.3) : 0;
    if (onTm) { tm -= dt; tmB.firstChild.style.width = clamp(tm / tmMax) * 100 + '%'; if (tm <= 0) { const cb = onTm; onTm = null; cb(); } }
    if (needle && !needle.done) { needle.t += dt * needle.v; const j = grogi > 55 ? Math.sin(G.tm * 23) * .012 * (grogi - 45) / 30 : 0; needle.x = clamp(.5 + .47 * Math.sin(needle.t) + j); nd.style.left = needle.x * 100 + '%'; if (needle.br > 0) { needle.br -= dt; f.f.eyes = 'closed'; } }
    f.f.sweating = grogi > 55; } };
  snd.music('interview'); await ui.fade(false);
  if (!S.f.ivHow) { S.f.ivHow = 1; await ui.howto('Interview kerja', ['Ada <b>5 pertanyaan</b>. Pilih jawaban sebelum waktunya habis.', 'Lalu tap <b>Jawab!</b> pas jarumnya di area <b style="color:#4FE0A8">hijau</b>.', 'Grogi bikin jarumnya ngebut. Tekan <b>Tarik napas</b> buat nenangin diri.', `Kumpulin kesan minimal <b>${need}</b>.`], 'Siap, Bu'); }
  await ui.say(who, fin ? 'Jadi ini yang namanya Fudufada. Duduk… oh, berdiri aja nggak apa-apa.' : 'Silakan masuk. Anggap saja kantor sendiri.'); if (!fin) await ui.say('fudu', '(Kantornya beda. *Posternya kok sama.*)'); if (tips) await ui.say('fudu', '(Inget kata tetangga: jujur, sama jangan lupa napas.)');
  const seen = S.seen.iv || [], left = POOL.map((_, i) => i).filter((i) => !seen.includes(i)), qs = shuffle(left.length >= 5 ? left : POOL.map((_, i) => i)).slice(0, 5); S.seen.iv = left.length >= 5 ? seen.concat(qs) : qs; let good = 0;
  for (const i of qs) {
    qn++; bar(); c = wide; f.resetFace(); f.pose = 'think'; h.pose = 'desk'; await ui.say(who, POOL[i][0], { keep: 1 }); const ans = shuffle(POOL[i].slice(1)); tmMax = tm = (fin ? 11 : 13) * (S.energy < 25 ? .75 : 1); tmB.style.visibility = 'visible'; const pr = ui.choose(ans.map((a) => ({ t: a[0] }))); let late = false; onTm = () => { late = true; const k = ans.indexOf(ans.slice().sort((a, b) => a[1] - b[1])[0]); ui.opts?.[k]?.click(); }; const k = await pr; onTm = null; tmB.style.visibility = 'hidden'; const a = ans[k]; if (late) { grogi = clamp(grogi + 14, 0, 100); ui.toast('Kelamaan mikir! Yang keluar malah itu…', 'r'); }
    // ngomongnya
    c = close; f.pose = 'talk'; const w = clamp(.19 - grogi * .0011 - (fin ? .015 : 0), .08, .19); needle = { t: rand(6), v: 1.5 + grogi * .021 + (fin ? .25 : 0), x: .5, c: rand(.3, .7), w, br: 0 }; setZ(); ctl.classList.remove('hide'); tip.textContent = grogi > 60 ? 'Grogi banget… tarik napas dulu?' : grogi > 35 ? 'Agak deg-degan. Tap pas di hijau.' : 'Tenang. Tap pas di hijau.'; const br = q('.br'); const bt = () => { br.textContent = `Tarik napas (${breaths})`; br.style.opacity = breaths ? 1 : .4; }; bt();
    const hit = await new Promise((res) => { const go = (e) => { if (e?.type === 'keydown' && (!['Space', 'Enter', 'KeyE'].includes(e.code) || e.repeat)) return; e?.preventDefault?.(); if (needle.done) return; needle.done = 1; removeEventListener('keydown', go); clearTimeout(to); res(Math.abs(needle.x - needle.c) / needle.w); }; const to = setTimeout(go, 14000); q('.big').onpointerdown = go; addEventListener('keydown', go); br.onpointerdown = (e) => { e.preventDefault(); if (!breaths || needle.done) return snd.fx('no'); breaths--; grogi = clamp(grogi - 30, 0, 100); needle.v = 1.5 + grogi * .021; needle.w = clamp(.19 - grogi * .0011, .08, .19); needle.br = .8; setZ(); snd.fx('whoosh'); bt(); f.f.eyes = 'closed'; setTimeout(() => { if (needle) f.f.eyes = 'open'; }, 800); tip.textContent = 'Hhhh… fuuuh. Oke.'; }; });
    const del = hit < .45 ? 4 : hit <= 1.02 ? 3 : hit < 1.8 ? 1.2 : 0, pt = a[1] + del * (a[1] >= 3 ? 1 : .5); score += pt; if (a[1] >= 6) good++; grogi = clamp(grogi + (del >= 3 ? -9 : 9) + (a[1] <= 2 ? 7 : -3), 0, 100); bar(); snd.fx(pt >= 9 ? 'fan' : pt >= 5 ? 'ok' : 'no'); ui.float(del >= 4 ? 'Mantap!' : del >= 3 ? 'Lancar' : del > 0 ? 'Agak belibet' : 'Ke… keseleo lidah', innerWidth / 2, innerHeight * .5, del >= 3 ? '#1F9E8F' : '#E0232E');
    h.mood(pt >= 9 ? { eyes: 'happy', mouth: 'grin' } : pt >= 5 ? { eyes: 'open', mouth: 'smile' } : { eyes: 'half', mouth: 'flat' }); f.mood(del >= 3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'wide', mouth: 'wavy', brow: .6 }); f.hop(del >= 3 ? 2 : -2); await ui.wait(650); needle = null; ctl.classList.add('hide'); c = wide; f.pose = 'idle'; await ui.say(who, a[2]); h.resetFace();
  }
  const pass = score >= need; f.resetFace(); c = wide; if (pass) { h.mood({ eyes: 'happy', mouth: 'grin' }); await ui.say(who, fin ? 'Fudufada… selamat. Senin depan bisa mulai? Kami *beneran* kabari, ini buktinya.' : pick(['Bagus. Besok ketemu Pak Bos ya, interview final.', 'Saya suka. Besok lanjut final, jam yang sama.'])); snd.fx('win'); } else { h.mood({ eyes: 'half', mouth: 'smile' }); await ui.say(who, 'Baik, terima kasih waktunya. *Nanti kami kabari ya.*'); }
  await ui.fade(true); root.remove(); ui.zz.style.opacity = 0; G.scene.remove(h.g); delete G.actors[who]; f.pose = 'idle'; f.resetFace(); void PI; void damp; void good; return { pass, score };
}
const P_NAVY = 0x5E8FD6;
