// Checks for problems found in review: node tests/details.mjs  (needs Playwright + Chromium)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../index.html', import.meta.url).href, shots = process.env.SHOTS;
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
globalThis.window = {};
for (const f of ['geo', 'letters', 'destinations']) await import(`../js/data/${f}.js`);
let shown = 0, total = 0;
const browser = await chromium.launch(), problems = [], check = (ok, msg) => { if (!ok) problems.push(msg); };

async function open(viewport) {
  const page = await (await browser.newContext({ viewport })).newPage();
  page.on('pageerror', e => problems.push(e.message));
  await page.goto(url);
  return page;
}
async function load(page, city, step, prefs) {
  await page.evaluate(([city, step, prefs]) => {
    localStorage.setItem('swa', JSON.stringify({ lang: 'el', age: '10-12', level: 3, mode: 'blind', sound: false, ...prefs }));
    localStorage.setItem('swa-mission', JSON.stringify({ mode: prefs.mode || 'blind', practice: false, letters: [{ ...window.LETTERS.find(l => l.city === city), message: 0 }], index: 0, step, stepWrong: 0, letterWrong: 0, letterScore: 0, score: 0, stars: 0, correct: 0, wrong: 0, delivered: [], tried: [] }));
  }, [city, step, prefs]);
  await resume(page);
}
async function resume(page) { await page.reload(); await page.click('#resume', { force: true }); await page.waitForTimeout(1500); }
const tapAt = async (page, lon, lat) => {
  const [x, y] = await page.evaluate(([lon, lat]) => {
    const R = Math.PI / 180, m = a => 1.25 * Math.asinh(Math.tan(.8 * a * R)) / R;
    const p = new DOMPoint((lon + 180) * 100, (m(85) - m(lat)) * 100).matrixTransform(window.__game.map.svg.getScreenCTM());
    return [p.x, p.y];
  }, [lon, lat]);
  await page.mouse.click(x, y);
  await page.waitForTimeout(400);
};
const state = page => page.evaluate(() => ({ locked: window.__game.state.locked, wrong: window.__game.state.wrong, said: document.querySelector('#say.show p')?.textContent || '',
  names: [...document.querySelectorAll('#map .wrong text, #map .cross text')].map(n => n.textContent) }));

async function logic() {
  const page = await open({ width: 1280, height: 800 });
  // The right area counts; the area next door does not, and shows a name.
  for (const [city, lon, lat, ok] of [['New York', -75.5, 42.9, true], ['New York', -77.8, 41.0, false], ['Beijing', 113.5, 41.8, false], ['Paris', .5, 49.0, false], ['Rome', 12.5, 42.95, false], ['Toronto', -84, 48.5, true]]) {
    await load(page, city, 2, {});
    await tapAt(page, lon, lat);
    const s = await state(page);
    check(s.locked === ok, `${city}: tap at ${lon},${lat} should be ${ok ? 'right' : 'wrong'}`);
    if (!ok) check(s.names.length === 1 && s.said.includes(s.names[0]), `${city}: no name for the wrong area (${s.names})`);
  }
  // A tap on the red name of an earlier wrong pick must not confuse the game.
  await load(page, 'Paris', 2, { level: 5 });
  await tapAt(page, .7, 47.4); // Tours
  const label = await page.evaluate(() => { const r = document.querySelector('.pin.wrong text').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await page.mouse.click(...label);
  await tapAt(page, 2.35, 48.86);
  check((await state(page)).locked, 'Paris not accepted after a tap on a red name');
  await load(page, 'Houston', 2, {});
  await tapAt(page, -74.006, 40.713);
  check((await state(page)).names.includes('Νέα Υόρκη'), `a tap on New York shows ${(await state(page)).names}`);
  await load(page, 'Buenos Aires', 2, {});
  await tapAt(page, -56, -33);
  check(!(await state(page)).locked, 'Uruguay accepted for Buenos Aires');
  await load(page, 'Nairobi', 2, {}); // a corner of Kenya that belongs to no area
  await tapAt(page, 34.58, 4.77); await tapAt(page, 34.58, 4.77); await tapAt(page, 34.58, 4.77);
  let s = await state(page);
  check(s.wrong <= 1, `corner of Kenya counted ${s.wrong} times`);
  // Wrong picks survive a reload, a level change and a language change, and are not counted twice.
  await load(page, 'Heraklion', 2, {});
  await tapAt(page, 22.94, 40.64); await tapAt(page, 22.4, 38.85);
  const before = await state(page);
  check(before.wrong === 2 && before.names.includes('Θεσσαλονίκη') && before.names.includes('Χαλκίδα'), `Greek names: ${before.names}`);
  await resume(page);
  check((await state(page)).names.length === 2, 'names lost after reload');
  await tapAt(page, 22.94, 40.64);
  check((await state(page)).wrong === 2, 'same city counted again after reload');
  await page.click('[data-act="settings"]'); await page.click('#overlay [data-level="4"]'); await page.waitForTimeout(1200);
  check((await state(page)).names.length === 2, 'names lost after a level change');
  await tapAt(page, 23.73, 37.98);
  await page.click('[data-act="settings"]'); await page.click('#overlay [data-lang="en"]'); await page.click('#overlay [data-act="close"]'); await page.waitForTimeout(1200);
  s = await state(page);
  check(s.names.includes('Thessaloniki') && s.names.includes('Chalkida') && !/[α-ω]/.test(s.said), `language change: ${s.names} / ${s.said}`);
  // Clue mode: the same choices come back after a reload.
  await load(page, 'Rome', 1, { mode: 'clues' });
  const choices = () => page.evaluate(() => [...document.querySelectorAll('[data-choice]')].map(b => b.dataset.choice + b.disabled).join());
  await page.click('[data-choice]:not([data-choice="Italy"])');
  const old = await choices();
  await resume(page);
  check(await choices() === old, 'choices changed after reload');
}

async function phone(width, height) {
  const page = await open({ width, height });
  // ALL=1 looks at the city and country steps of every destination.
  const list = process.env.ALL ? window.LETTERS.flatMap(l => [[l.city, 2], ...(l === window.LETTERS.find(x => x.country === l.country) ? [[l.city, 1]] : [])]).filter((_, k) => k % parts === part - 1)
    : [['Heraklion', 0], ['Sydney', 0], ['Toronto', 1], ['Heraklion', 1], ['Heraklion', 2], ['Rio de Janeiro', 2], ['Tokyo', 2], ['Cape Town', 2], ['Queenstown', 1], ['Auckland', 2]];
  for (const [city, step] of list) for (const real of [false, true]) {
    await load(page, city, step, { mode: 'clues', level: real ? 3 : 2, real });
    const r = await page.evaluate(() => {
      const map = document.querySelector('#map').getBoundingClientRect(), buttons = [...document.querySelectorAll('.zoom button')].map(b => b.getBoundingClientRect());
      const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const labels = [...document.querySelectorAll('#map .tag, #map .pin text')].map(n => [n.textContent, n.getBoundingClientRect()]);
      const names = [...document.querySelectorAll('#map .pin text')].map(n => [n.textContent, n.getBoundingClientRect()]);
      const over = names.flatMap(([a, x], i) => names.slice(i + 1).filter(([, y]) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 6 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 8).map(([b]) => a + '/' + b));
      const all = [...document.querySelectorAll('[data-choice]')];
      return { over, bad: labels.filter(([, b]) => b.left < map.left || b.right > map.right || buttons.some(z => hit(b, z))).map(l => l[0]), all: all.length, visible: all.filter(b => b.getBoundingClientRect().bottom <= innerHeight + 1).length, ask: document.querySelector('#ask').getBoundingClientRect().bottom <= innerHeight };
    });
    const what = `${width}x${height} ${city} step ${step + 1} level ${real ? 3 : 2}`;
    if (r.bad.length) problems.push(`${what}: covered or cut ${r.bad}`);
    if (r.over.length) problems.push(`${what}: names on top of each other ${r.over}`);
    if (!r.ask || r.visible < Math.min(4, r.all)) problems.push(`${what}: ${r.visible}/${r.all} answers visible`);
    shown += r.visible; total += r.all;
    if (shots) await page.screenshot({ path: `${shots}/${width}-${city.slice(0, 4)}-${step}-${real ? 'real' : 'drawn'}.png` });
  }
}
await Promise.all([process.env.ALL || logic(), phone(390, 844), phone(360, 640)]);
await browser.close();
console.log(`phones: ${shown}/${total} answers visible without scrolling`);
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
