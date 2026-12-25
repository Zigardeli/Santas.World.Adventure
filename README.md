# Santa's World Adventure 🎅🌍

An educational geography game for children aged about 6–12, in **English and Greek**.
Read a child's letter, find the **continent → country → city**, and Santa delivers the present.

- **Letter clues:** the letter is full of clues; work out the place (five levels).
- **Mystery map:** the letter says the name, but the map shows no names or dots, only coloured regions (five levels).
- **Tips:** everything needed is in the letter. "I need a tip" marks the right line and shows what to look for.
- **Two maps:** a drawn one, and a real one made of NASA satellite pictures (🌍 button on the map).
- **Choose countries:** play the whole world or only some countries. With one country, only its cities are asked. It can be changed in ⚙️ during a game; score and presents stay.
- **Step by step:** starts with 4 cities, repeats them, and unlocks more once each was found twice in a row without a mistake. Many mistakes lock the newest ones again. Rules in `js/learn.js`.
- **Practice:** either mode without a score, with a "Show me" button.
- **108 destinations** in 19 countries, each with its own letter, clues, facts and postcard. Answering without the tip gives extra points.
- Missions, language, best score and collected postcards are remembered on the device.

## Play
Double-click `index.html` (any modern browser). No server, install or internet needed.

## Project layout
| Path | Contents |
| --- | --- |
| `js/data/geo.js` | Continents, countries, cities, coordinates, clues, facts |
| `js/data/letters.js` | Best known letters, messages, place names inside sentences |
| `js/data/destinations.js` | All other destinations: child, clues and facts, one row each |
| `js/i18n.js` | Interface texts and the list of languages |
| `js/landmarks.js`, `js/art.js` | Postcards and other SVG illustrations |
| `js/map.js` | Map: pan/zoom, highlighting, pins, delivery flight |
| `js/game.js` | Rules, levels, ages, screens, saving |
| `js/learn.js` | Step by step: which cities are unlocked |
| `js/music.js` | Background carols, played by a synthesised music box |
| `js/audio.js` | Synthesised sounds and read-aloud |
| `js/data/world-map.js`, `flags.js`, `regions.js`, `satellite.js` | Generated: country shapes, flags, coloured regions, positions of the satellite pictures |
| `img/satellite/` | Generated: satellite pictures of the world, continents and countries |

**Add a city:** add a `ci(...)` line to a country in `geo.js`. Then add its row to `destinations.js` (child, clues, facts) and a picture to `landmarks.js`. Every city is a destination; `tests/content.mjs` reports anything missing.

After adding a country, also regenerate the regions and the satellite pictures (below). Add the country's name to `IN_PLACE` in `letters.js`.

**Add a language:** add it to `LANGS` and `TEXT` in `i18n.js`, then add its texts next to `en`/`el` in `js/data/`. Missing texts fall back to English, and country names come from the browser.

## Tools (only for developers)
```bash
node tests/playthrough.mjs        # full automated playthrough (needs Playwright)
node tests/content.mjs            # texts, clues and pictures of every destination (no browser)
node tests/regions.mjs            # checks the coloured regions of every destination
node tests/names.mjs              # every wrong pick shows its name in red
node tests/learn.mjs              # step by step: unlocking and locking cities
node tests/music.mjs              # background music: tunes, buttons, memory
node tests/places.mjs             # playing with only some countries
node tests/details.mjs            # saved wrong picks, borders between areas, phone layout
# ALL=1 with playthrough, names or details covers all 108 destinations; PART=1/4 runs a quarter
node tools/build-single.mjs       # one-file build in dist/
cd tools && npm install && npm run build:map   # regenerate map shapes and flags
node build-regions.mjs ne_10m_admin_1_states_provinces.geojson ne_10m_populated_places.geojson   # regenerate regions (files from Natural Earth)
python3 tools/build-satellite.py   # from the main folder: download and prepare satellite pictures (needs Pillow and numpy)
```

## Credits
Map: Natural Earth (public domain). Satellite pictures: NASA Blue Marble, from NASA GIBS (public domain). Flags: circle-flags (MIT). Fonts: Fredoka and M PLUS Rounded 1c (SIL OFL 1.1).
