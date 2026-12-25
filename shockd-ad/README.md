# Shockd videos

Two films in Indonesian, each in 16:9 and 9:16, on the same sunlit table:

- **The ad** (50 s): one phone, one letter, and what the letter would cost you.
- **Apa itu shockd?** (56 s): a tear-off calendar. Each page is a day after a layoff
  and one thing Shockd does about it.

```
npm install
npm run dev           # preview
npm run sound         # rebuild public/soundtrack.wav (needs numpy, scipy, ffmpeg)
npm run sound:what    # rebuild public/soundtrack-what.wav
npm run render        # out/shockd-ad-16x9.mp4 and out/shockd-ad-9x16.mp4
npm run render:what   # out/what-is-shockd-16x9.mp4 and out/what-is-shockd-9x16.mp4
```

- `src/Film.tsx`: the ad: camera, objects and captions. Every time comes from `src/timeline.json`.
- `src/what/`: the explainer. `Film.tsx` as above, `pages.ts` is what is printed on
  each page, `Pad.tsx` is the calendar and the way a page tears.
- `src/world/`: the table and its window light, paper, phone, pen and bolt.
- `src/world/print.ts`: everything printed on paper or shown on the phone.
- `src/theme.ts`: colours, typefaces and the web address on the end card.
- `audio/voiceover.py`: both voice-overs. `audio/timing.py` and `timing_what.py` then
  re-time the films to them.
- `audio/soundtrack.py` and `soundtrack_what.py`: the music and effects, synthesised
  from scratch with the instruments in `synth.py`.

## The examples in the films

Rp10 million a month, 4 years of service, company closed after 2 years of losses.
UU 27/2026 Pasal 232(2)e gives 5 months of wages as severance, Pasal 232(3)a gives
2 months as long-service pay, and Pasal 237 sets both multipliers to 1. That is
7 months, or Rp70 million. The Rp15 million offer is made up for the comparison,
and the film labels the whole thing as an example ("Contoh").

"Hak pesangonmu bisa hilang" rests on Pasal 242: someone who resigns gets leave pay
and separation money, not severance.

The explainer uses the same example and adds 5 days of unused leave at 1/21 of a
month each (Pasal 232(4)a gives the right to the money, 21 is the site's divisor for a
five-day week): Rp72,380,952. Its savings page is made up: Rp36 million at Rp9 million
a month lasts 4 months, and at Rp6 million a month 6 months.

The anonymous notes on day 30 have no words on purpose. No stories were invented.

Text of the law: https://jdih.kemnaker.go.id/peraturan/detail/3126

On a machine without a GPU, add `--gl=swangle` to the render commands.
