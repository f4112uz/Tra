# Shockd video ad

A 50 second film in Indonesian, in 16:9 and 9:16. One table, one phone, one letter.

    npm install
    npm run dev      # preview
    npm run sound    # rebuild public/soundtrack.wav (needs numpy, scipy, ffmpeg)
    npm run render   # out/shockd-ad-16x9.mp4 and out/shockd-ad-9x16.mp4

- `src/Film.tsx`: camera, objects and captions. Every time comes from `src/timeline.json`.
- `src/world/`: the table and its window light, paper, phone, pen and bolt.
- `src/world/print.ts`: everything printed on paper or shown on the phone.
- `src/theme.ts`: colours, typefaces and the web address on the end card.
- `audio/voiceover.py`: the voice-over. `audio/timing.py` then re-times the film to it.
- `audio/soundtrack.py`: the music and effects, synthesised from scratch.

## The example in the film

Rp10 million a month, 4 years of service, company closed after 2 years of losses.
UU 27/2026 Pasal 232(2)e gives 5 months of wages as severance, Pasal 232(3)a gives
2 months as long-service pay, and Pasal 237 sets both multipliers to 1. That is
7 months, or Rp70 million. The Rp15 million offer is made up for the comparison,
and the film labels the whole thing as an example ("Contoh").

"Hak pesangonmu bisa hilang" rests on Pasal 242: someone who resigns gets leave pay
and separation money, not severance.

Text of the law: https://jdih.kemnaker.go.id/peraturan/detail/3126

On a machine without a GPU, add `--gl=swangle` to the render commands.
