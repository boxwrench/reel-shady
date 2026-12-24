# Where the facts come from

Checked in December 2026. Recheck the dated ones each season, because rules, hours and closures change.

## From official pages

| In the game | Source |
| --- | --- |
| Gate hours by month (`OPEN` and `CLOSE` in `data.js`) | [Park page](https://www.ebparks.org/parks/shadow-cliffs) |
| Limits, trout hours, license and daily permit, pond rules (`MAIN`, `POND` and `ALL` in `ui.js`) | [District fishing rules](https://www.ebparks.org/recreation/fishing/rules) |
| No private boat launching, mussel inspections, trail and shoreline closures | [Park page](https://www.ebparks.org/parks/shadow-cliffs) |
| When trout and catfish get planted | [Angler's Edge Online](https://www.ebparks.org/recreation/fishing/anglers-edge-online) |
| Mercury in bass | [State eating advisory](https://oehha.ca.gov/fish/advisories/shadow-cliffs-lake) |
| Lake and pond shorelines on the map | US Geological Survey, National Hydrography Dataset, waterbody layer, public domain. See `tools/shoreline.py` |

The game puts these in its own words. When a rule changes, update the sign text and the "Fish it for real" section in the notebook together.

## From people who fish it

- Dock layout, the bushes and branches at the first dock, and what fishing the ponds is like: a local angler.
- Baits, spots and seasons: public angler reports, blended into the spot notes and lure tips.
- The size of the biggest fish: a fishing records site. The link wasn't kept, so find it again before quoting a number anywhere official.

## Estimates

- Depth profiles and underwater cover at every spot. There's no depth chart behind them.
- Depth shading on the map. It's the shoreline shrunk inward.
- Water temperature and clarity by month. They're fitted around a few published readings.
- Docks, parking lot, roads and gravel plant on the map. They're sketched by eye with an aerial view for reference.
- The federal shoreline may be older than the lake is today. One narrow spur on the east side was left out because it doesn't show in current aerial views.

## Invented

- Walt, Dee, Lupe, Cho, Minh and the kid on the bike.
- Bolt, Old Kaiser, the Island Ghost, the Toll Taker and the Quarry Queen. The monster catfish and the rare giant in Island Pond grew out of stories told locally. Kaiser and the Ghost are bigger than anything found on record.
