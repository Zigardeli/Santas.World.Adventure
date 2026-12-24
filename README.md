# Santa's World Adventure 🎅🌍

An educational geography game for children aged about 6–12, in **English and Greek**.
Read a child's letter, find the **continent → country → city**, and Santa delivers the present.

- **Letter clues:** work out the place from clues (five levels).
- **Mystery map:** you know the name, but the map shows no names or dots, only coloured regions (five levels).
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
| `js/data/world-map.js`, `flags.js`, `regions.js` | Generated: country shapes, flags, coloured regions inside each country |

**Add a city:** add a `ci(...)` line to a country in `geo.js`. To make it a destination, add `dest(...)`, a picture in `landmarks.js` and a child in `letters.js`.

After adding a country, also regenerate the regions (below).

**Add a language:** add it to `LANGS` and `TEXT` in `i18n.js`, then add its texts next to `en`/`el` in `js/data/`. Missing texts fall back to English, and country names come from the browser.

## Tools (only for developers)
```bash
node tests/playthrough.mjs        # full automated playthrough (needs Playwright)
node tests/regions.mjs            # checks the coloured regions of every destination
node tools/build-single.mjs       # one-file build in dist/
cd tools && npm install && npm run build:map   # regenerate map shapes and flags
node build-regions.mjs ne_10m_admin_1_states_provinces.geojson   # regenerate regions (file from Natural Earth)
```

## Credits
Map: Natural Earth (public domain). Flags: circle-flags (MIT). Fonts: Fredoka and M PLUS Rounded 1c (SIL OFL 1.1).
