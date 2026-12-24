# Koveno video ad

A 30 second ad for Koveno, built in code with [Remotion](https://remotion.dev).
Two cuts from one timeline: wide (1920x1080) and tall (1080x1920).

```bash
npm install
npm run dev       # preview and scrub in the browser
npm run render    # writes out/koveno-ad-16x9.mp4 and out/koveno-ad-9x16.mp4
```

## Change things

| What                       | Where                                                       |
| -------------------------- | ----------------------------------------------------------- |
| Web address, offer         | `SITE` and `OFFER` in `src/theme.ts`                        |
| Words and timing           | `src/timeline.json` (picture and sound both read this file) |
| Sample roster and tickets  | `src/data.ts`                                               |
| Voice, music, effects      | `audio/voiceover.py`, then `npm run sound`                  |

## What is in it

- Agent counts use the same Erlang C formula and settings as the live demo, so
  84 tickets an hour really does come out at 13 agents.
- Coverage colours follow the app: green at 100%, amber from 80%, red below.
- The team, tickets and roster are sample data.

## Rights

- Voice: Kokoro 82M, voice "Heart" (Apache 2.0).
- Music and effects: synthesised from scratch by `audio/soundtrack.py`.
- Fonts: Inter and JetBrains Mono (SIL Open Font License).
- Remotion: free for individuals and teams of up to 3 people. Larger companies
  need a [licence](https://www.remotion.dev/docs/license/pricing).
