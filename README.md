# Reel Shady

A free fishing game for phones, set at Shadow Cliffs lake in Pleasanton, California.

**[Play it](https://boxwrench.github.io/reel-shady/)** in any phone or computer browser. On a phone, use Add to Home Screen (or Install) and it runs full screen with no signal.

[![The second dock in December, with the title Reel Shady](vendor/icons/share.jpg)](https://boxwrench.github.io/reel-shady/)

You pick the month, the hour and the spot, then tie on something that makes sense. Water temperature, light, wind, trout plants, line size, lure size and retrieve all decide whether a fish eats. There are 11 spots, from the metal docks on the main lake to the gaps in the trees at Lake Boris and Island Pond, where the branches will take your lures. A few regulars have jobs for you, and five fish have names.

## An unofficial game about a real park

Shadow Cliffs is run by the [East Bay Regional Park District](https://www.ebparks.org/parks/shadow-cliffs). The district didn't make, sponsor or endorse this game. Many of the lake facts in it come from their pages, and the in-game sign links to their [fishing rules](https://www.ebparks.org/recreation/fishing/rules). Go by the district's site and the signs at the lake, not the game. Rules change.

What's official, what's estimated and what's invented is listed in [notes/SOURCES.md](notes/SOURCES.md).

## Work on it

You need Python 3 to build. Node is only for the tests.

```sh
python3 build.py                      # src/ -> docs/, which GitHub Pages serves
python3 -m http.server -d docs 8000   # then open http://localhost:8000
node test/save.test.js                # quick checks on data and save codes
node test/balance.js                  # a bot fishes set-ups and prints catch rates (under a minute)
python3 test/smoke.py shots           # browser test, needs playwright, saves screenshots
```

Edit `src/`, run `build.py`, commit both `src/` and `docs/`, and push to `main`. The live page updates a minute or two later.

| File | What's in it |
| --- | --- |
| `src/data.js` | Most of the numbers and lists: months, water temperatures, species, spots, tackle, jobs, legends. Start here |
| `src/sim.js` | Weather, where fish hold, whether they bite, the fight, save codes |
| `src/people.js` | The regulars: dialogue, story scenes, portraits |
| `src/ui.js` | Menus, map, notebook, rules sign, sound, saving, the game loop |
| `src/scene3d.js`, `src/fishhd.js` | The 3D lake, and the close-up fish |
| `src/draw.js` | Line, lure and label overlay, plus a flat version for phones without WebGL |
| `src/head.html` | Page markup and styles |
| `src/web.js`, `src/sw.js` | Install button and offline play |
| `tools/` | Rebuild the map shoreline and the icons |

More detail:

- [notes/DESIGN.md](notes/DESIGN.md): how the systems work and how to add a lure, spot, job or legend
- [notes/IDEAS.md](notes/IDEAS.md): known gaps and what to try next

Fish Shadow Cliffs yourself? Corrections are the most useful thing you can send. Open an issue and say what's off.

## License

[MIT](LICENSE). Use it, change it and share it, and keep the copyright notice so the credit travels with it. The 3D library, the typeface and the shoreline data are other people's work, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
