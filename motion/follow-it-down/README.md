# Follow It Down

A 60 s, 1080×1920, 60 fps looping motion graphic: one unbroken dive from the surface to the bottom of the Mariana Trench.
Finished film: `final/follow-it-down.mp4`. With narration: `final/follow-it-down-narrated.mp4` (script in `narration.txt`, see `../voiceover`).

We follow a jellyfish past everything on the way down: a turtle, the deepest scuba dive, an upside-down skyscraper, an anglerfish,
a sperm whale, the Titanic, the deepest fish ever filmed, an upside-down Everest. At 10,898 m a submersible's lights come on, and it was never a jellyfish.
It is a plastic bag. One really was found at that depth.

## Clues planted before the twist

- The "jellyfish" is the same mesh as the bag, upside down. Its trailing arms are the handles.
- The turtle tries to eat it. Turtles often mistake bags for jellyfish ([NOAA Fisheries](https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles)).
- There is a quiet crinkle of plastic under the first seconds, and again when the turtle nibbles.
- Real jellyfish glow at 1,000 m. This one does not.
- The film lasts one minute, which is what the last statistic is about. As it loops, the next bag lands in the water.

## Facts and sources

| On screen | Source |
| --- | --- |
| 40 m, most divers stop here | Recreational limit, [PADI](https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/) |
| 332 m, the deepest scuba dive in history | 332.35 m, Ahmed Gabr, 2014, [Guinness World Records](https://www.guinnessworldrecords.com/world-records/deepest-scuba-dive-male) |
| 828 m, the tallest building would end here | Burj Khalifa. Jeddah Tower is planned to pass it in 2028, [Construction Review](https://constructionreviewonline.com/jeddah-tower-1-9bn-megaproject-hits-482-meter-milestone-as-saudi-arabia-targets-2028-completion/) |
| 1,000 m, the last sunlight dies here | [NOAA](https://oceanservice.noaa.gov/facts/light_travel.html). Little light gets past 200 m; none gets past about 1,000 m |
| 2,000 m, sperm whales dive this deep | [CSIRO](https://blog.csiro.au/deepest-diving-animals/) |
| 3,800 m, the Titanic | [NOAA](https://sanctuaries.noaa.gov/maritime/titanic/2010_expedition.html) |
| 8,336 m, the deepest fish ever filmed | A snailfish, [Natural History Museum](https://nhm.ac.uk/discover/news/2023/april/deepest-ever-fish-filmed-depth-8336-metres.html) |
| 8,849 m, Mount Everest would end here | Official height since 2020 (8,848.86 m), [NPR](https://www.npr.org/2020/12/08/944152693/everest-gets-a-growth-spurt-as-china-nepal-revise-official-elevation-upward) |
| Pressure: a car on your fingernail | Own comparison: eight tons per square inch at the bottom, [Natural History Museum](https://nhm.ac.uk/discover/news/2021/march/water-from-the-deepest-point-on-earth-joins-museum-collection.html), is over a tonne on 1 cm², about a small car |
| More people have been to space than here | 600+ against 27 (to July 2022), [Space Daily](https://spacedaily.com/m-more-than-600-people-have-flown-into-space-since-1961-yet-only-27-people-were-documented-as-having-reached-challenger-deep-by-july-2022-the-deepest-known-point-in-earths-oceans-nea/) |
| A plastic bag was found at this depth | 10,898 m, Mariana Trench, recorded 1998, [UNEP](https://www.unep.org/news-and-stories/story/single-use-plastic-has-reached-worlds-deepest-ocean-trench) |
| A garbage truck of plastic enters the ocean every minute | [UNEP](https://www.unep.org/news-and-stories/story/why-we-need-fix-plastic-pollution-problem). An estimate; published figures vary |

The scroll is not to scale: the stops are evenly spaced so each gets time on screen. The depth counter is.

## Files

- `src/film.js`: the dive, camera, cast, particles and captions (WebGL2)
- `src/water.js`: water, light, seabed, and the bag, one mesh that morphs between bell and carrier bag
- `src/life.js`: the turtle, diver, anglerfish, whale, wreck and snailfish, all ray-marched solids. No stock assets
- `src/type.js`: captions crushed wider and flatter as the pressure rises; `src/timeline.js`: all timing. The climb is the dive run backwards
- `tools/audio.py`: the whole soundtrack, synthesised. Each landmark's sonar ping is lower than the last; the whale clicks in a coda rhythm;
  the wreck's music box plays "Bethany" (Lowell Mason, 1856, public domain)
- `tools/glyphs.py`: regenerates `data/glyphs.json`

## Rendering

Needs Node with Playwright and Chromium, ffmpeg, and Python with numpy and scipy.

```bash
node render.mjs --shots 1.5,24,48.3                  # stills
node render.mjs                                      # all frames, as chunks in out/
python tools/audio.py out/audio.wav -1.2             # soundtrack (last value: drive in dB)
ffmpeg -f concat -safe 0 -i out/segs.txt -i out/audio.wav -vf hqdn3d=1.2:1.0:3.5:3.0 -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest out/follow-it-down.mp4
```

Type: Anybody (SIL Open Font License).
