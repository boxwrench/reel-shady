# How Reel Shady works

## What the game should feel like

1. **Knowing the lake pays off.** Someone who fishes Shadow Cliffs should do better on day one than someone who doesn't, for the reasons they'd expect.
2. **Casual hands, deep choices.** One thumb runs the reel. The depth is in when, where and what you tie on.
3. **A refusal teaches something.** When a fish turns away, the game says why. The Water sense skill adds a hint.
4. **Real places, invented people.** Spots, rules and hours follow the real park. The regulars and the named fish are made up, and the game says so.
5. **Phone first.** Test at 390 by 780. Nothing scrolls sideways, and buttons should be at least 44 pixels tall.

Things about the real place that must stay right:

- The docks are metal.
- At the first dock your back is to the train. It has bushes on both sides and branches in the water.
- Lake Boris and Island Pond are fished from shore, from gaps between trees. Casts hang up in the branches.
- Island Pond holds some very big bass, but they're rare.

## One cast, start to finish

All of this is in `src/sim.js`.

| Step | What it does |
| --- | --- |
| `mkEnv` | Picks weather, pressure, wind, clarity, days since a plant and the day's hot dough color |
| `mkTrip` | Fills the spot with fish. `popTable` sets the mix, and `place` puts each one where temperature, light and cover suit it |
| `castInfo`, `limbHit` | Work out distance from rod, line and lure weight, then check the arc against branches |
| `judge` | Scores the offer for one fish: taste, color, size, line, action, weeds, mood, wariness |
| `bite`, `hooked` | The nibble, the hookset, then the fight, with a style per species in `FIGHT` |
| `finish` | Pays out XP, cash, records and jobs |

`judge` multiplies its scores together, so one bad choice hurts and two nearly kill it. The messages for each kind of refusal are in `WHY`.

The simulation never touches the page. That's why `test/balance.js` can fish hundreds of trips in Node.

## Tuning

Change numbers in `data.js`, then compare `node test/balance.js` before and after. Rough targets for a five minute trip:

- A sensible set-up: 5 to 8 fish landed. It's a casual game, so this is far kinder than the lake.
- A mini jig the day after a plant: more than that. It should feel like cheating.
- A poor month or the wrong spot: about 2.
- Island Pond from the bank: fewer than Lake Boris, but bigger.
- Old Kaiser: in the water most summer evenings, and rarely landed on anything but the heaviest line.
- The Island Ghost: not there on about 7 of 10 good evenings.

The results move around a little from run to run, so ignore changes under about half a fish.

Useful fields:

- **Species `SP`**: `t` best water temperature, `tw` how much slack they give it, `light` the light level they like, `shy` how much they mind visible line, `med` and `sd` typical weight and spread.
- **Spots `SPOTS`**: `prof` is `[feet from the rod, depth]`. `cover` is `[kind, from, to]`. `limbs` is `[feet out, height, size, 1 if it's a stick in the water]`. `pop` is the fish mix. `fresh` is how hard a plant hits this spot. `trophy` multiplies the odds of a giant bass.
- **Lures `LURES`**: `aff` is how much each species likes it. `do` is the ideal retrieve: `sp` speed, `rf` share of the time reeling, `tw` twitches a second, each with its slack.

## Adding things

**A lure.** Copy a similar row in `LURES`. If it needs its own drawing, add an `art` case in `drawLure` in `draw.js`.

**A spot.** Add it to `SPOTS` with map position `x` and `y`. Add a label offset in `mapSVG` in `ui.js`, and a name in the "Fish the ..." button text if the plain name reads badly there. Put a regular there with `at` in `people.js`.

**A job.** Add it to `QUESTS`, put its id in someone's `TRACK`, and write its `goal`, `say` and `end` lines in `TALK`. `test/save.test.js` fails if the dialogue is missing.

**A legend.** Add it to `LEGENDS` with an `ok` test for the conditions it shows up in. Its job is made for you, so give it a place in `TRACK`, lines in `TALK` and one in `OMEN`. The four in Walt's notebook also have a line in `BLANK`.

**A saved field.** Add it to `newSave` and to `cleanSave`. `cleanSave` rebuilds pasted save codes from known keys only, because people will paste codes from strangers. Never put a pasted save on the page without it.

## Easy to trip over

- `docs/` is generated. Change `src/` and rebuild, or the next build wipes your edit.
- All the scripts share one global scope and load in the order set in `build.py`. Check that a new top-level name isn't taken.
- `fishhd.js` is pasted into `scene3d.js` at the `//@HD` line.
- `sw.js` caches by content hash, so there's no version to bump. A new file that must work offline goes in the `files` list in `build.py`.
- Links and paths stay relative, because the site lives under `/reel-shady/`.
- Other sites can share the `boxwrench.github.io` address, so caches and saved keys need their own prefix.
- The "unofficial" wording and the park district credit stay in.

## Voice

The regulars are dry, specific and short, two or three lines at a time. They talk about tackle, shifts and grandkids, not quests. No fish puns in dialogue. The title used them up.

## Saves

Progress sits in the browser under `shadow-cliffs-v1`. Keep that key, or everyone loses their notebook. The code players copy starts with `RS1.` (compressed) or `RS0.` (not compressed).

## The other copy

`python3 build.py --single out.html` writes a one-page version for hosts without offline support. It needs `three.min.js` next to it. That's how the claude.ai page is built.
