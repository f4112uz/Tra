# Koveno video ad

A 30 second ad for Koveno, built in code with [Remotion](https://remotion.dev)
and three.js. Support agents are little toy figures, tickets are speech bubbles
and shifts are blocks, so a coverage gap is a hole you can see.
Two cuts from one timeline: wide (1920x1080) and tall (1080x1920).

```bash
npm install
npm run dev       # preview and scrub in the browser
npm run render    # writes out/koveno-ad-16x9.mp4 and out/koveno-ad-9x16.mp4
```

No graphics card? Add `--gl=swangle` to the render commands.

## Change things

| What                     | Where                                                       |
| ------------------------ | ----------------------------------------------------------- |
| Web address, offer       | `SITE` and `OFFER` in `src/theme.ts`                        |
| Colours                  | `c` (toys) and `set` (backgrounds) in `src/theme.ts`        |
| Words and timing         | `src/timeline.json` (picture and sound both read this file) |
| Roster, tickets, phones  | `src/data.ts`                                               |
| The toys                 | `src/toys/kit.tsx`                                          |
| Voice, music, effects    | `audio/voiceover.py`, then `npm run sound`                  |
| How the first pile falls | `tools/bake-queue.mjs`, then `npm run bake`                 |

## What is in it

- Agent counts use the same Erlang C formula and settings as the live demo, so
  84 tickets an hour really does come out at 13 agents.
- The opening pile-up is a real physics simulation (Rapier), saved to
  `src/baked` so every render is identical. Each early bubble lands on its sound.
- The three phones show one shift, 07:00 to 15:00 UTC, in three local times.
- The team, tickets and roster are sample data.

## Rights

- Voice: Kokoro 82M, voice "Heart" (Apache 2.0).
- Music and effects: synthesised from scratch by `audio/soundtrack.py`.
- Fonts: Gabarito and Inter (SIL Open Font License).
- 3D: three.js and React Three Fiber (MIT), Rapier (Apache 2.0). All models are
  drawn in code.
- Remotion: free for individuals and teams of up to 3 people. Larger companies
  need a [licence](https://www.remotion.dev/docs/license/pricing).
