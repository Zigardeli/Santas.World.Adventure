// "Step by step": the rules with simulated players, then the real game. node tests/learn.mjs  (needs Playwright + Chromium)
globalThis.window = {};
for (const f of ['data/geo', 'data/letters', 'data/destinations', 'learn']) await import(`../js/${f}.js`);
const { Learn } = window, problems = [], check = (ok, msg) => { if (!ok) problems.push(msg); }, shots = process.env.SHOTS;

// Plays letters; `mistakes(timesSeen)` gives the mistakes. Returns the number of unlocked cities after each letter.
function simulate(places, letters, mistakes, state = Learn.load()) {
  const seen = {}, last = [], sizes = [Learn.open(state, places).length];
  for (let i = 0; i < letters; i++) {
    const city = Learn.next(state, places, last), open = Learn.open(state, places);
    check(open.includes(city), `asked for a locked city: ${city}`);
    check(!last.slice(-2).includes(city), `${city} came again too soon`);
    last.push(city);
    seen[city] = (seen[city] || 0) + 1;
    const before = open.length, { opened, closed } = Learn.record(state, places, city, mistakes(seen[city])), now = Learn.open(state, places);
    check(now.length === before + opened.length - closed.length && now.length >= Math.min(Learn.START, Learn.all(places).length), `count ${before} -> ${now.length}`);
    check(new Set(now).size === now.length, 'a city is unlocked twice');
    sizes.push(now.length);
  }
  return { sizes, state };
}
const G = ['Greece'], mean = f => { let s = 0; for (let i = 0; i < 200; i++) s += f(); return Math.round(s / 200); };
const reach = (places, player, n, limit) => { const i = simulate(places, limit, player).sizes.findIndex(x => x >= n); return i < 0 ? limit : i; };
const learner = seen => Math.random() < .8 / seen ? 1 + Math.floor(Math.random() * 3) : 0; // mistakes fade with repetition
const total = Learn.all(null).length;
check(total === 108 && Learn.all(G).length === 10, `${total} cities, ${Learn.all(G).length} in Greece`);
check(simulate(G, 1, () => 0).sizes[0] === 4, 'does not start with 4 cities');
check(simulate(G, 60, () => 0).sizes.at(-1) === 10, 'a perfect player does not unlock all of Greece');
check(simulate(null, 700, () => 0).sizes.at(-1) === total, 'a perfect player does not unlock the world');
check(simulate(G, 60, () => 3).sizes.at(-1) === 4, 'a player with only mistakes unlocks cities');
check(simulate(['New Zealand'], 40, () => 0).sizes.at(-1) === 5, 'New Zealand is not completed');
// Mistakes after progress lock cities again, a single bad letter does not.
const good = simulate(G, 60, () => 0).state, one = simulate(G, 1, () => 3, structuredClone(good)).sizes.at(-1), many = simulate(G, 12, () => 3, structuredClone(good)).sizes.at(-1);
check(one === 10 && many < 10, `after one bad letter ${one}, after twelve ${many}`);
check(simulate(G, 60, () => 0, simulate(G, 12, () => 3, structuredClone(good)).state).sizes.at(-1) === 10, 'cannot unlock again');
// Progress survives a change of countries, and broken saved data does no harm.
check(Learn.open(good, null).length >= 10 && Learn.open(good, ['Italy']).length === 4, 'progress is lost with other countries');
check(Learn.open(Learn.load({ open: ['Nowhere', 'Athens', 'Athens'], streak: { Nowhere: 3 }, recent: 5 }), G).length === 4, 'broken data');
console.log('letters until all of Greece is open: perfect player', mean(() => reach(G, () => 0, 10, 300)), '| learner', mean(() => reach(G, learner, 10, 600)));
console.log('letters until 20 / 108 cities of the world: perfect player', mean(() => reach(null, () => 0, 20, 900)), '/', mean(() => reach(null, () => 0, 108, 900)), '| learner', mean(() => reach(null, learner, 20, 900)), '/', mean(() => reach(null, learner, 108, 3000)));

const { createRequire } = await import('node:module');
const { chromium } = createRequire(import.meta.url)('playwright');
// Windows slide in: click a button only when it has stopped moving.
const still = (page, sel) => page.evaluate(async s => {
  const at = () => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.x, r.y, r.width].map(Math.round).join(); };
  for (let i = 0, same = 0, was = at(); i < 60 && same < 5; i++) { await new Promise(requestAnimationFrame); const now = at(); same = now === was ? same + 1 : 0; was = now; }
}, sel);
const browser = await chromium.launch();
async function game(name, { bad, start, mode, size }) {
  const page = await (await browser.newContext({ viewport: size, locale: 'el-GR' })).newPage();
  page.on('pageerror', e => problems.push(`${name}: ${e.message}`));
  const click = async sel => { await page.waitForSelector(sel, { state: 'attached', timeout: 15000 }); await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await still(page, sel); await page.click(sel, { force: true }); };
  await page.goto(new URL('../index.html', import.meta.url).href);
  await page.evaluate(([learnt, mode]) => localStorage.setItem('swa', JSON.stringify({ lang: 'el', age: '10-12', level: 2, mode, some: true, places: ['Greece'], sound: false, learnt })), [start, mode]);
  await page.reload();
  await click('[data-act="start"]'); await click('[data-act="learn"]');
  const first = await page.evaluate(() => document.querySelector('.learn .count').textContent);
  if (shots) { await page.evaluate(() => document.querySelector('.learn').scrollIntoView({ block: 'center' })); await page.screenshot({ path: `${shots}/${name}-setup.png` }); }
  await click('[data-act="play"]');
  const hud = () => page.evaluate(() => document.querySelector('#h-learn').getBoundingClientRect().width > 0 && document.querySelector('#h-learn').textContent);
  const seen = [await hud()], cards = [];
  check(first.includes(seen[0]), `${name}: setup says ${first}, game ${seen[0]}`);
  for (let i = 0; i < 8; i++) {
    await page.waitForFunction(i => window.__game.state?.index === i && !window.__game.state.locked && !document.querySelector('#overlay.show'), i);
    await page.waitForTimeout(1000);
    if (bad) for (let k = 0; k < 2; k++) await click('[data-choice]:not([disabled]):not([data-choice="' + await page.evaluate(() => window.__game.answer) + '"])');
    if (mode === 'clues') await click(`[data-choice="${await page.evaluate(() => window.__game.answer)}"]`);
    else {
      const at = await page.evaluate(() => { const g = window.__game, [lon, lat] = g.position('city', g.answer), R = Math.PI / 180, m = a => 1.25 * Math.asinh(Math.tan(.8 * a * R)) / R, p = new DOMPoint((lon + 180) * 100, (m(85) - m(lat)) * 100).matrixTransform(g.map.svg.getScreenCTM()); return [p.x, p.y]; });
      await page.mouse.click(...at);
    }
    await page.waitForSelector('[data-act="next"]', { timeout: 15000 });
    cards.push(await page.evaluate(() => document.querySelector('.lesson').textContent));
    seen.push(await hud());
    if (shots && /Ξεκλείδωσες:|Πάμε/.test(cards.at(-1))) { await page.waitForTimeout(500); await page.screenshot({ path: `${shots}/${name}-card.png` }); }
    if (i === 3) { await page.reload(); await click('#resume'); } else await click('[data-act="next"]');
  }
  await page.waitForSelector('#final.active');
  check((await page.evaluate(() => document.querySelector('#final').textContent)).includes(seen.at(-1)), `${name}: final screen without the count`);
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('swa')).learnt.open.filter(c => window.COUNTRIES.Greece.cities.some(x => x.name === c)).length);
  check(`${kept}/10` === seen.at(-1), `${name}: saved ${kept}, shown ${seen.at(-1)}`);
  console.log(`${name}: ${seen.join(' ')}\n  ${cards.join('\n  ')}`);
  return seen;
}
const known = Object.fromEntries(good.open.map(c => [c, 3]));
const [up, down] = await Promise.all([
  game('learn-up', { mode: 'blind', size: { width: 390, height: 844 } }),
  game('learn-down', { bad: true, mode: 'clues', size: { width: 1280, height: 800 }, start: { open: good.open, streak: known, recent: [] } }),
]);
check(up[0] === '4/10' && parseInt(up.at(-1)) >= 6, `good player: ${up}`);
check(down[0] === '10/10' && parseInt(down.at(-1)) <= 8, `player with mistakes: ${down}`);
await browser.close();
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
