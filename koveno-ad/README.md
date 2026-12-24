# Koveno video ad

A 30 second ad for Koveno, built in code with [Remotion](https://remotion.dev)
and three.js. A white studio, one rounded stroke, one green. The strokes are
tickets, then agents, then demand, then shifts. The three that are missing at
noon are the same three that make up the K in the logo.

Two cuts from one timeline: wide (1920x1080) and tall (1080x1920).

```bash
npm install
npm run dev       # preview and scrub in the browser
npm run render    # writes out/koveno-ad-16x9.mp4 and out/koveno-ad-9x16.mp4
```

No graphics card? Add `--gl=swangle` to the render commands.

## Change things

| What                         | Where                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| Web address, offer           | `SITE` and `OFFER` in `src/theme.ts`                        |
| Type colours, easing         | `c`, `glide` and `inOut` in `src/theme.ts`                  |
| Words and timing             | `src/timeline.json` (picture and sound both read this file) |
| Roster, tickets, local times | `src/data.ts`                                               |
| Light, materials, the stroke | `src/studio/kit.tsx`                                        |
| Voice, music, effects        | `audio/voiceover.py`, then `npm run sound`                  |

## What is in it

- Agent counts use the same Erlang C formula and settings as the live demo, so
  84 tickets an hour really does come out at 13 agents.
- In the opening, a new stroke rises on every ticket sound.
- The last three shifts are one shift, 07:00 to 15:00 UTC, in three local times.
- The team, tickets and roster are sample data.

## Rights

- Voice: Kokoro 82M, voice "Heart" (Apache 2.0).
- Music and effects: synthesised from scratch by `audio/soundtrack.py`.
- Font: Inter (SIL Open Font License).
- 3D: three.js and React Three Fiber (MIT). All shapes are drawn in code.
- Remotion: free for individuals and teams of up to 3 people. Larger companies
  need a [licence](https://www.remotion.dev/docs/license/pricing).
