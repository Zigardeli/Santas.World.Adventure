// End-to-end playthrough: node tests/playthrough.mjs  (needs Playwright + Chromium)
// Plays every letter at all five levels, with a wrong answer at every step, on desktop, tablet and phone.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const page_url = process.env.GAME_URL || pathToFileURL(root + 'index.html').href;
const shots = process.env.SHOTS;

const browser = await chromium.launch();
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

async function open(viewport, touch) {
  const context = await browser.newContext({ viewport, hasTouch: touch, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('console', m => m.type() === 'error' && problems.push('console: ' + m.text()));
  await page.goto(page_url);
  return page;
}
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
const settled = page => page.waitForTimeout(1100);

// Screen position of a lon/lat on the live map (same projection as js/map.js).
const screenPoint = (page, lon, lat) => page.evaluate(([lon, lat]) => {
  const R = Math.PI / 180, m = a => 1.25 * Math.asinh(Math.tan(0.8 * a * R)) / R;
  const p = new DOMPoint((lon + 180) * 100, (m(85) - m(lat)) * 100).matrixTransform(window.__game.map.svg.getScreenCTM());
  return [p.x, p.y];
}, [lon, lat]);

async function answerOnMap(page, step, name, touch) {
  // For a country, aim at one of its cities (certainly on land); wrong countries use their label point.
  const [lon, lat] = await page.evaluate(([step, name]) => {
    const c = window.COUNTRIES[name];
    if (step === 'country' && c) { const x = c.cities[0]; return [x.lon, x.lat]; }
    return window.__game.position(step, name);
  }, [step, name]);
  const [x, y] = await screenPoint(page, lon, lat);
  await (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
}

async function mission(page, { age, level, allLetters, viaMap, touch, label }) {
  await page.click('[data-act="start"]', { force: true });
  await page.click(`[data-age="${age}"]`, { force: true });
  await page.click(`#levels [data-level="${level}"]`, { force: true });
  if (label) await shot(page, label + '-setup');
  await page.click('[data-act="play"]', { force: true });
  if (allLetters) {
    await page.evaluate(() => { window.__game.state.letters = [...window.LETTERS]; });
    await page.click('[data-act="levels"]', { force: true });
    await page.click(`#overlay [data-level="${level}"]`, { force: true });
  }
  const total = await page.evaluate(() => window.__game.state.letters.length);
  let wrongs = 0;
  for (let i = 0; i < total; i++) {
    for (const step of ['continent', 'country', 'city']) {
      await page.waitForFunction(s => window.__game.state && !window.__game.state.locked && document.querySelector(`[data-mode="${s}"]`), step);
      await settled(page);
      const { right, wrong } = await page.evaluate(step => {
        const g = window.__game, right = g.answer, letter = g.state.letters[g.state.index];
        const buttons = [...document.querySelectorAll('[data-choice]')].map(b => b.dataset.choice);
        const pool = buttons.length ? buttons
          : step === 'continent' ? ['Africa', 'Europe', 'Asia']
          : step === 'country' ? window.OTHER_COUNTRIES[window.COUNTRIES[letter.country].continent].slice(0, 2)
          : window.COUNTRIES[letter.country].cities.map(c => c.name).slice(3);
        return { right, wrong: pool.find(n => n !== right) };
      }, step);
      const useMap = level === 5 || viaMap;
      if (label && i === 0) await shot(page, `${label}-${step}`);
      const before = await page.evaluate(() => window.__game.state.wrong);
      if (useMap) await answerOnMap(page, step, wrong, touch); else await page.click(`[data-choice="${wrong}"]`, { force: true });
      await page.waitForTimeout(350);
      const after = await page.evaluate(() => window.__game.state.wrong);
      check(after === before + 1, `L${level} ${step}: wrong pick "${wrong}" not counted (letter ${i})`);
      wrongs++;
      if (label && i === 0) await shot(page, `${label}-${step}-wrong`);
      if (useMap) await answerOnMap(page, step, right, touch); else await page.click(`[data-choice="${right}"]`, { force: true });
      const locked = await page.evaluate(() => window.__game.state.locked);
      check(locked, `L${level} ${step}: correct answer "${right}" not accepted (letter ${i})`);
      if (!locked) return;
    }
    await page.waitForSelector('[data-act="next"]', { timeout: 10000 });
    if (label && i === 0) { await page.waitForTimeout(900); await shot(page, label + '-delivery'); }
    await page.click('[data-act="next"]', { force: true });
  }
  await page.waitForSelector('#final.active');
  const s = await page.evaluate(() => ({ ...window.__game.state, delivered: window.__game.state.delivered.length }));
  check(s.delivered === total && s.correct === total * 3 && s.wrong === wrongs && s.score > 0, `L${level}: bad totals ${JSON.stringify([s.delivered, s.correct, s.wrong, s.score])}`);
  if (label) { await page.waitForTimeout(600); await shot(page, label + '-final'); }
  console.log(`OK age ${age} level ${level}${viaMap ? ' (map taps)' : ''}: ${s.delivered}/${total} delivered, score ${s.score}`);
  await page.click('[data-act="setup"]', { force: true });
  await page.click('#setup [data-act="title"]', { force: true });
}

const viewports = { desktop: [{ width: 1280, height: 800 }, false], tablet: [{ width: 1024, height: 768 }, true], phone: [{ width: 390, height: 844 }, true] };
const runs = {
  desktop: [{ age: '8-9', level: 1, allLetters: true, label: 'desktop' }, { age: '6-7', level: 2, viaMap: true }, { age: '10-12', level: 3 }],
  tablet: [{ age: '10-12', level: 4 }, { age: '10-12', level: 5, allLetters: true, label: 'tablet' }],
  phone: [{ age: '6-7', level: 1, viaMap: true, label: 'phone' }],
};
await Promise.all(Object.entries(runs).map(async ([device, list]) => {
  const [viewport, touch] = viewports[device];
  const page = await open(viewport, touch);
  await page.waitForTimeout(500);
  await shot(page, device + '-title');
  try {
    for (const r of list) await mission(page, { touch, ...r });
  } catch (e) {
    problems.push(`${device}: ${e.message.split('\n')[0]}`);
    await shot(page, device + '-failure');
  }
}));
await browser.close();
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
