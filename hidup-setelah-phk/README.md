# Hidup Setelah PHK

Game 3D satu file HTML. Fudufada kena PHK hari Senin; uang kos jatuh tempo Minggu jam 19.00.

**Main:** buka `index.html` di browser HP atau laptop. Nggak butuh internet.

- HP: geser jempol kiri buat jalan, geser sisi kanan buat muter kamera, tombol merah buat aksi.
- Laptop: WASD / panah + E.

## Isi

- 7 hari di Gang Berkah: kamar kos, warung Bu Tini, jalan, pos ronda, pangkalan ojek.
- Siang, malam, hujan, mati lampu. Tujuh tetangga dengan jadwal masing-masing.
- 3 mini game: interview kerja, narik ojek, jualan gorengan.
- 3 ending: **Kerja Lagi** (lolos 2 interview; lamaran pertama paling telat hari 5), **Juragan Gorengan** (buka lapak 3x dan punya Rp750.000), **Pulang Kampung** (selalu bisa).

Semua model, animasi, musik, dan suara dibuat dari kode. Satu-satunya library: three.js, sudah ditanam di dalam file.

## Ubah sendiri

```
npm install
node build.mjs          # src/ -> index.html
node build.mjs test     # versi dengan window.PHK buat ngetes
```

| File | Isinya |
| --- | --- |
| `src/story.js` | semua dialog, acara harian, ending |
| `src/game.js` | aturan main, kamera, uang/energi/mood |
| `src/mini_*.js` | tiga mini game |
| `src/chars.js` | Fudufada, tetangga, burung |
| `src/world.js`, `src/env.js` | gang, kamar, cuaca, cahaya |
| `src/npc.js` | jadwal tetangga |
| `src/audio.js` | musik dan suara |
