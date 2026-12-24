# Koveno videos

Two short films for Koveno, built in code with [Remotion](https://remotion.dev)
and three.js. They share one look: a white studio, one rounded stroke, one green.

- **The ad** (30 seconds). The strokes are tickets, then agents, then demand,
  then shifts. The three that are missing at noon are the same three that make
  up the K in the logo.
- **What is Koveno?** (40 seconds). The K comes apart into three strokes for the
  three questions Koveno answers: how busy, how many, and who works when. At the
  end three shifts straighten out and become the K again.

Each has two cuts from one timeline: wide (1920x1080) and tall (1080x1920).

```bash
npm install
npm run dev            # preview and scrub in the browser
npm run render         # the ad, to out/koveno-ad-*.mp4
npm run render:what    # the explainer, to out/what-is-koveno-*.mp4
```

No graphics card? Add `--gl=swangle` to the render commands.

## Change things

| What                         | Where                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| Web address, offer           | `SITE` and `OFFER` in `src/theme.ts`                        |
| Type colours, easing         | `c`, `glide` and `inOut` in `src/theme.ts`                  |
| Ad: words and timing         | `src/timeline.json` (picture and sound both read this file) |
| Ad: roster, local times      | `src/data.ts` (ticket numbers for both films)               |
| Explainer: words and timing  | `src/what/timeline.json`                                    |
| Explainer: roster, cities    | `src/what/team.ts`                                          |
| Light, materials, the stroke | `src/studio/kit.tsx`                                        |
| Voice, music, effects        | `audio/`, then `npm run sound` or `npm run sound:what`      |

The sound scripts need Python with `numpy` and `scipy`.

## What is in it

- Agent counts use the same Erlang C formula and settings as the live demo, so
  84 tickets an hour really does come out at 13 agents.
- In the opening, a new stroke rises on every ticket sound.
- The ad's last three shifts are one shift, 07:00 to 15:00 UTC, in three local
  times. The explainer's three clocks show one shift too, 10:00 to 18:00 UTC.
- In the explainer, raising the target from 90% to 98% of tickets answered within
  3 minutes takes noon from 13 agents to 16, by the same formula.
- The team, tickets and roster are sample data.

## Rights

- Voice: Kokoro 82M, voice "Heart" (Apache 2.0).
- Music and effects: synthesised from scratch by the scripts in `audio/`.
- Font: Inter (SIL Open Font License).
- 3D: three.js and React Three Fiber (MIT). All shapes are drawn in code.
- Remotion: free for individuals and teams of up to 3 people. Larger companies
  need a [licence](https://www.remotion.dev/docs/license/pricing).
