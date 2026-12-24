# Santa's World Adventure 🎅🌍

An educational geography game for children aged about 6–12, in **English and Greek**.
Read a child's letter, find the **continent → country → city**, and Santa delivers the present.

- **Letter clues:** the letter is full of clues; work out the place (five levels).
- **Mystery map:** the letter says the name, but the map shows no names or dots, only coloured regions (five levels).
- **Tips:** everything needed is in the letter. "I need a tip" marks the right line and shows what to look for.
- **Two maps:** a drawn one, and a real one made of NASA satellite pictures (🌍 button on the map).
- **Practice:** either mode without a score, with a "Show me" button.
- Missions, language, best score and collected postcards are remembered on the device.

## Play
Double-click `index.html` (any modern browser). No server, install or internet needed.

## Project layout
| Path | Contents |
| --- | --- |
| `js/data/geo.js` | Continents, countries, cities, coordinates, clues, facts |
| `js/data/letters.js` | Children and their messages |
| `js/i18n.js` | Interface texts and the list of languages |
| `js/landmarks.js`, `js/art.js` | Postcards and other SVG illustrations |
| `js/map.js` | Map: pan/zoom, highlighting, pins, delivery flight |
| `js/game.js` | Rules, levels, ages, screens, saving |
| `js/audio.js` | Synthesised sounds and read-aloud |
| `js/data/world-map.js`, `flags.js`, `regions.js`, `satellite.js` | Generated: country shapes, flags, coloured regions, positions of the satellite pictures |
| `img/satellite/` | Generated: satellite pictures of the world, continents and countries |

**Add a city:** add a `ci(...)` line to a country in `geo.js`. To make it a destination, add `dest(...)`, a picture in `landmarks.js` and a child in `letters.js`.

After adding a country, also regenerate the regions and the satellite pictures (below). For a new destination, add its name to `IN_PLACE` in `letters.js`.

**Add a language:** add it to `LANGS` and `TEXT` in `i18n.js`, then add its texts next to `en`/`el` in `js/data/`. Missing texts fall back to English, and country names come from the browser.

## Tools (only for developers)
```bash
node tests/playthrough.mjs        # full automated playthrough (needs Playwright)
node tests/regions.mjs            # checks the coloured regions of every destination
node tests/names.mjs              # every wrong pick shows its name in red
node tests/details.mjs            # saved wrong picks, borders between areas, phone layout
node tools/build-single.mjs       # one-file build in dist/
cd tools && npm install && npm run build:map   # regenerate map shapes and flags
node build-regions.mjs ne_10m_admin_1_states_provinces.geojson ne_10m_populated_places.geojson   # regenerate regions (files from Natural Earth)
python3 tools/build-satellite.py   # from the main folder: download and prepare satellite pictures (needs Pillow and numpy)
```

## Credits
Map: Natural Earth (public domain). Satellite pictures: NASA Blue Marble, from NASA GIBS (public domain). Flags: circle-flags (MIT). Fonts: Fredoka and M PLUS Rounded 1c (SIL OFL 1.1).
