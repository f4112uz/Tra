# Hidup Setelah PHK

Game 3D dunia terbuka dalam satu file HTML. Fudufada kena PHK hari Senin; uang kos jatuh tempo Minggu jam 19.00.

**Main:** buka `index.html` di browser HP atau laptop. Nggak butuh internet.

| | HP | Laptop |
| --- | --- | --- |
| Jalan / nyetir | geser jempol kiri | WASD atau panah |
| Kamera | geser sisi kanan | tarik mouse, scroll buat zoom |
| Lari | tombol `»` | Shift |
| Aksi | tombol merah | E |
| Peta / klakson / radio | tap radar / tombol di kanan | M / H / R |

Kalau HP terasa berat: Jeda → **Grafis** → hemat. Mode otomatis nurunin kualitas sendiri kalau framerate jatuh.

## Isi

- Kota pesisir yang bisa dijelajahi: gang kos, warung, pasar, ruko, kantor, pantai, dermaga, bianglala. Ada lalu lintas, lampu merah, dan pejalan kaki.
- Motor kos dan jip Pak RT bisa dipakai keliling. Ugal-ugalan naikin Level Gosip.
- 7 hari dengan siang, malam, hujan, dan mati lampu. Tujuh tetangga dengan jadwal masing-masing.
- 3 mini game: interview kerja, antar penumpang ojek lewat jalan kota beneran, jualan gorengan.
- 3 ending: **Kerja Lagi** (lolos 2 interview; lamaran pertama paling telat hari 5), **Juragan Gorengan** (buka lapak 3x dan punya Rp750.000), **Pulang Kampung** (selalu bisa).

Semua model, tekstur, animasi, musik, dan suara dibuat dari kode. Satu-satunya library: three.js, sudah ditanam di dalam file.

## Ubah sendiri

```
npm install
node build.mjs                  # src/ -> index.html
node build.mjs test keluar.html # versi dengan window.PHK buat ngetes
```

| File | Isinya |
| --- | --- |
| `src/story.js` | semua dialog, acara harian, aktivitas kota, ending |
| `src/game.js` | aturan main, kamera, kontrol, uang/energi/mood |
| `src/drive.js` | kendaraan, lalu lintas, pejalan kaki, rute GPS, Level Gosip |
| `src/mini_*.js` | tiga mini game |
| `src/chars.js`, `src/npc.js` | Fudufada, tetangga, burung, jadwal tetangga |
| `src/city.js`, `src/props.js` | kota, pantai, bangunan, pohon, kendaraan |
| `src/world.js` | gang kos, kamar, kantor, kampung |
| `src/mat.js`, `src/env.js`, `src/post.js` | material, cuaca dan cahaya, efek kamera |
| `src/ui.js`, `src/style.css` | HUD, radar, peta, dialog |
| `src/audio.js` | musik dan suara |
