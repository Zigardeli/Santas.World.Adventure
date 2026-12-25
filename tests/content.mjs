// Checks every destination, letter and text: node tests/content.mjs  (no browser needed)
globalThis.window = {};
for (const f of ['data/world-map', 'data/geo', 'data/letters', 'data/destinations', 'data/flags', 'data/regions', 'data/satellite', 'landmarks']) await import(`../js/${f}.js`);
const problems = [], check = (ok, text) => ok || problems.push(text);
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mixed = s => (s.match(/[A-Za-z]+[Ͱ-Ͽἀ-῿]+|[Ͱ-Ͽἀ-῿]+[A-Za-z]+/g) || []);
const { COUNTRIES, CONTINENTS, LETTERS, LANDMARKS, REGIONS, IN_PLACE, SATELLITE, FLAGS } = window;

// Greek names change their endings, so compare without the last two letters.
const names = (en, el) => ({ en: [plain(en)], el: [plain(el).length > 5 ? plain(el).slice(0, -2) : plain(el)] });
const hides = (clue, name, what) => { for (const lang of ['en', 'el']) for (const text of clue[lang]) for (const n of name[lang]) check(!plain(text).split(/[^\p{L}]+/u).join(' ').includes(n), `${what}: clue names it: ${text}`); };
for (const [name, c] of Object.entries(CONTINENTS)) if (c.clue) hides(c.clue, names(name, c.el), name);
for (const [name, c] of Object.entries(COUNTRIES)) {
  hides(c.clue, names(name, c.el), name);
  check(FLAGS[name], `${name}: no flag`);
  check(SATELLITE[name.toLowerCase().replace(/\W+/g, '-')], `${name}: no satellite picture`);
  check(IN_PLACE.el[name], `${name}: not in IN_PLACE`);
  check(window.OTHER_COUNTRIES[c.continent].includes(name), `${name}: not offered as a choice`);
  for (const x of c.cities) {
    const letters = LETTERS.filter(l => l.city === x.name && l.country === name), what = `${name}/${x.name}`;
    check(letters.length === 1, `${what}: ${letters.length} letters`);
    check(REGIONS[name].filter(r => r.cities?.includes(x.name)).length === 1, `${what}: no region`);
    if (!x.clue) { check(false, `${what}: not a destination`); continue; }
    check(LANDMARKS[x.art], `${what}: no drawing ${x.art}`);
    check(IN_PLACE.el[x.name], `${what}: not in IN_PLACE`);
    hides(x.clue, names(x.name, x.el), what);
    hides(x.clue, names(name, c.el), what + ' (country)');
    hides(x.clue, names(c.continent, CONTINENTS[c.continent].el), what + ' (continent)');
    for (const text of [...x.clue.en, ...x.clue.el, x.fact.en, x.fact.el, x.more.en, x.more.el]) {
      check(text && text.length <= 135, `${what}: too long (${text?.length}): ${text}`);
      check(/[.!?;]$/.test(text), `${what}: no full stop: ${text}`);
    }
    for (const text of [...x.clue.el, x.fact.el, x.more.el, x.el, IN_PLACE.el[x.name] || '']) check(!mixed(text).length, `${what}: Latin and Greek letters in one word: ${mixed(text)}`);
  }
}
for (const [country, list] of Object.entries(REGIONS)) for (const r of list) for (const n of [r.name, r.town]) if (n) check(!mixed(n[1] || '').length, `${country}: Latin and Greek letters in ${n[1]}`);
const twice = list => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
for (const lang of ['en', 'el']) check(!twice(LETTERS.map(l => l.child[lang])).length, `two children with one name: ${twice(LETTERS.map(l => l.child[lang]))}`);
const arts = Object.values(COUNTRIES).flatMap(c => c.cities.map(x => x.art));
check(!twice(arts).length, `drawing used twice: ${twice(arts)}`);
console.log(`${Object.keys(COUNTRIES).length} countries, ${LETTERS.length} destinations`);
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
