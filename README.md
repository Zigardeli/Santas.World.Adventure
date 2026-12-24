# Santa's World Adventure 🎅🌍

An educational geography game for children aged about 6–12 (first playable version).
Read a child's letter, find the **continent → country → city**, and Santa delivers the present.

## Play
Double-click `index.html` (any modern browser). No server, install or internet needed.

## Project layout
| Path | Contents |
| --- | --- |
| `js/data/geo.js` | Continents, countries, cities, coordinates, clues, facts |
| `js/data/letters.js` | Children's letters |
| `js/data/world-map.js` | Generated country shapes (Natural Earth) |
| `js/game.js` | Rules, levels, ages, screens |
| `js/map.js` | Map: pan/zoom, highlighting, pins, delivery flight |
| `js/art.js`, `js/audio.js` | SVG illustrations and synthesised sounds |

**Add a city:** append it to a country in `geo.js` (name, latitude, longitude, label side).
To make it a destination, also give it `clue`, `fact`, `more`, and add a letter in `letters.js`.

## Tools (only for developers)
```bash
node tests/playthrough.mjs        # full automated playthrough (needs Playwright)
node tools/build-single.mjs       # one-file build in dist/
cd tools && npm install && npm run build:map   # regenerate the map shapes
```
