// End-to-end playthrough: node tests/playthrough.mjs  (needs Playwright + Chromium)
// Plays every letter in both modes, across all levels and languages, with a wrong answer at every step,
// a reload in the middle of each mission, and a check of the postcard album.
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
  const context = await browser.newContext({ viewport, hasTouch: touch, deviceScaleFactor: 1, locale: 'en-GB' });
  const page = await context.newPage();
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('console', m => m.type() === 'error' && problems.push('console: ' + m.text()));
  await page.goto(page_url);
  return page;
}
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
// Windows slide in: click a button only when it has stopped moving.
const still = (page, sel) => page.evaluate(async s => {
  const at = () => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.x, r.y, r.width].map(Math.round).join(); };
  for (let i = 0, same = 0, was = at(); i < 60 && same < 5; i++) { await new Promise(requestAnimationFrame); const now = at(); same = now === was ? same + 1 : 0; was = now; }
}, sel);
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
  // Wait until the map stands still: showing the name of a wrong pick may move it.
  let [x, y] = await screenPoint(page, lon, lat);
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(120);
    const [x2, y2] = await screenPoint(page, lon, lat), still = Math.hypot(x2 - x, y2 - y) < .5;
    [x, y] = [x2, y2];
    if (still && !await page.evaluate(() => window.__game.map.flying)) break;
  }
  // A country's name may have moved away from the map buttons: tap the name, as a player would.
  const tag = step === 'country' && await page.evaluate(n => { const r = document.querySelector(`#map .tag[data-tag="${n}"]`)?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; }, name);
  if (tag) [x, y] = tag;
  await (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
}

async function mission(page, { lang, mode, practice, age, level, letters, viaMap, touch, label }) {
  const click = async sel => {
    await page.waitForSelector(sel, { state: 'attached' });
    await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel);
    await still(page, sel);
    await page.click(sel, { force: true });
  };
  const tag = `${lang} ${mode} L${level}`;
  await click(`#title [data-lang="${lang}"]`);
  await click('[data-act="start"]');
  await click(`[data-age="${age}"]`);
  await click(`[data-mode-id="${mode}"]`);
  await click(`#levels [data-level="${level}"]`);
  if (practice) await click('[data-act="practice"]');
  if (label) { await page.waitForTimeout(500); await shot(page, label + '-setup'); }
  await click('[data-act="play"]');
  await page.evaluate(([from, to]) => {
    const g = window.__game;
    g.state.letters = window.LETTERS.slice(from, to).map((l, i) => ({ ...l, message: i % window.MESSAGES.length }));
    g.startLetter();
  }, letters);
  const total = letters[1] - letters[0];
  for (let i = 0; i < total; i++) {
    for (const step of ['continent', 'country', 'city']) {
      await page.waitForFunction(s => window.__game.state && !window.__game.state.locked && document.querySelector(`[data-mode="${s}"]`), step);
      await settled(page);
      const { right, wrong } = await page.evaluate(step => {
        const g = window.__game, right = g.answer, letter = g.state.letters[g.state.index];
        const buttons = [...document.querySelectorAll('[data-choice]')].map(b => b.dataset.choice);
        const pool = buttons.length ? buttons
          : step === 'continent' ? ['Africa', 'Europe', 'Asia']
          : step === 'country' ? window.OTHER_COUNTRIES[window.COUNTRIES[letter.country].continent]
          : window.COUNTRIES[letter.country].cities.map(c => c.name);
        return { right, wrong: pool.find(n => n !== right) };
      }, step);
      if (label && i === 0) await shot(page, `${label}-${step}`);
      const names = await page.evaluate(() => document.querySelectorAll('#map .tag, #map .pin').length);
      if (mode === 'blind') check(names === 0, `${tag} ${step}: the mystery map shows names or dots`);
      const useMap = mode === 'blind' || level === 5 || viaMap;
      // The answer is in the letter; the tip stays closed until asked for.
      const help = await page.evaluate(step => {
        const g = window.__game, l = g.state.letters[g.state.index], I = window.I18N, c = window.COUNTRIES[l.country];
        const name = step === 'continent' ? I.continent(c.continent) : step === 'country' ? I.country(l.country) : I.city(c.cities.find(x => x.name === l.city));
        const said = I.lang === 'en' ? name : window.IN_PLACE.el[g.answer];
        return { name, inLetter: document.querySelector('#letter .words').textContent.includes(said), lines: document.querySelectorAll('#letter .line').length, open: !!document.querySelector('#clue .clue-text') };
      }, step);
      check(!help.open && help.lines === 3, `${tag} ${step}: tip open too early or letter incomplete`);
      check(help.inLetter === (mode === 'blind'), `${tag} ${step}: letter ${help.inLetter ? 'gives away' : 'does not say'} "${help.name}"`);
      if (i % 2 === 0) {
        await click('[data-act="tip"]');
        const tip = await page.evaluate(() => ({ text: document.querySelector('#clue .clue-text')?.textContent || '', marked: document.querySelectorAll('.line.look').length }));
        check(tip.marked === 1 && (mode === 'blind' ? tip.text.includes(help.name) : tip.text.length > 20), `${tag} ${step}: tip is wrong`);
        if (label && i === 0) await shot(page, `${label}-${step}-tip`);
      }
      if (i === 1) await click('[data-act="maplook"]');
      const before = await page.evaluate(() => window.__game.state.wrong);
      if (useMap) await answerOnMap(page, step, wrong, touch); else await click(`[data-choice="${wrong}"]`);
      await page.waitForTimeout(350);
      check(await page.evaluate(() => window.__game.state.wrong) === before + 1, `${tag} ${step}: wrong pick "${wrong}" not counted (for ${right})`);
      if (step === 'city') {
        const seen = await page.evaluate(n => { // the name of a wrong city must be readable on the map
          const c = window.COUNTRIES[window.__game.state.letters[window.__game.state.index].country].cities.find(x => x.name === n);
          return [...document.querySelectorAll('#map .pin.wrong text')].some(x => x.textContent === window.I18N.city(c) && x.getBoundingClientRect().width > 0);
        }, wrong);
        check(seen, `${tag}: name of wrong city "${wrong}" not shown`);
      }
      if (label && i === 0) await shot(page, `${label}-${step}-wrong`);
      if (practice) await click('[data-act="showme"]');
      if (useMap) await answerOnMap(page, step, right, touch); else await click(`[data-choice="${right}"]`);
      const locked = await page.evaluate(() => window.__game.state.locked);
      check(locked, `${tag} ${step}: correct answer "${right}" not accepted`);
      if (!locked) return;
      if (label && i === 0) { await page.waitForTimeout(300); await shot(page, `${label}-${step}-right`); }
    }
    if (label && i === 0) { await page.waitForTimeout(1500); await shot(page, label + '-sleigh'); }
    await page.waitForSelector('[data-act="next"]', { timeout: 15000 });
    if (label && i === 0) { await page.waitForTimeout(900); await shot(page, label + '-delivery'); }
    if (i === 1) { // reload in the middle of a mission and carry on
      await page.reload();
      await click('#resume');
      check(await page.evaluate(() => window.__game.state.index) === 2, `${tag}: mission not restored after reload`);
      check(await page.evaluate(() => window.I18N.lang) === lang, `${tag}: language not remembered`);
      continue;
    }
    await click('[data-act="next"]');
  }
  await page.waitForSelector('#final.active');
  // Every second letter is played without the tip; in level 1 the answer lights up after one mistake.
  const solo = practice ? 0 : Math.floor(total / 2) * (level > 1 ? 3 : mode === 'blind' ? 1 : 0);
  const s = await page.evaluate(() => ({ ...window.__game.state, delivered: window.__game.state.delivered.length, saved: localStorage.getItem('swa-mission') }));
  check(s.delivered === total && s.correct === total * 3 && s.wrong === total * 3 && s.solo === solo && (practice ? s.score === 0 && s.stars === 0 : s.score > 0) && !s.saved,
    `${tag}: bad totals ${JSON.stringify([s.delivered, s.correct, s.wrong, s.solo, s.score, s.saved])}`);
  if (label) { await page.waitForTimeout(700); await shot(page, label + '-final'); }
  await click('#final [data-act="album"]');
  await page.waitForTimeout(600);
  check(await page.evaluate(() => document.querySelectorAll('#cards .card-front').length) === total, `${tag}: album does not show ${total} postcards`);
  if (label) await shot(page, label + '-album');
  console.log(`OK ${tag}${practice ? ' practice' : ''}, age ${age}: ${s.delivered}/${total} delivered, score ${s.score}`);
}

const sizes = { desktop: [{ width: 1280, height: 800 }, false], tablet: [{ width: 1024, height: 768 }, true], phone: [{ width: 390, height: 844 }, true] };
// The best known letters and New Zealand, both with clues and on the mystery map. ALL=1 plays the other letters instead.
const runs = [
  { size: 'desktop', lang: 'en', mode: 'clues', age: '8-9', level: 1, letters: [0, 4], label: 'desktop-clues' },
  { size: 'phone', lang: 'el', mode: 'clues', age: '6-7', level: 2, letters: [4, 8], viaMap: true, label: 'phone-clues' },
  { size: 'desktop', lang: 'el', mode: 'clues', age: '10-12', level: 3, letters: [8, 12] },
  { size: 'phone', lang: 'en', mode: 'clues', age: '10-12', level: 4, letters: [12, 16] },
  { size: 'tablet', lang: 'en', mode: 'clues', age: '10-12', level: 5, letters: [16, 20], practice: true },
  { size: 'tablet', lang: 'el', mode: 'clues', age: '6-7', level: 1, letters: [20, 24], viaMap: true },
  { size: 'tablet', lang: 'el', mode: 'blind', age: '10-12', level: 5, letters: [0, 4], label: 'tablet-blind' },
  { size: 'phone', lang: 'en', mode: 'blind', age: '8-9', level: 4, letters: [4, 8] },
  { size: 'desktop', lang: 'en', mode: 'blind', age: '8-9', level: 3, letters: [8, 12] },
  { size: 'desktop', lang: 'el', mode: 'blind', age: '8-9', level: 2, letters: [12, 16], practice: true },
  { size: 'phone', lang: 'el', mode: 'blind', age: '6-7', level: 1, letters: [16, 20], label: 'phone-blind' },
  { size: 'desktop', lang: 'en', mode: 'blind', age: '10-12', level: 5, letters: [20, 24] },
  { size: 'phone', lang: 'el', mode: 'clues', age: '8-9', level: 3, letters: [104, 108] },
  { size: 'tablet', lang: 'el', mode: 'blind', age: '8-9', level: 2, letters: [104, 108] },
];
if (process.env.ALL) {
  runs.length = 0;
  for (let from = 24, i = 0; from < 104; from += 4) for (const mode of ['clues', 'blind']) runs.push({ size: ['phone', 'desktop', 'tablet'][i % 3], lang: i % 2 ? 'en' : 'el', mode, age: '8-9', level: 2 + i++ % 4, letters: [from, from + 4] });
}
// PART=1/2 and PART=2/2 play half of the runs each, so that two processes can share the work.
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
await Promise.all(runs.filter((_, i) => i % parts === part - 1).map(async (run, i) => {
  const [viewport, touch] = sizes[run.size];
  const page = await open(viewport, touch);
  if (run.label) { await page.click(`#title [data-lang="${run.lang}"]`, { force: true }); await page.waitForTimeout(500); await shot(page, run.label + '-title'); }
  try { await mission(page, { touch, ...run }); } catch (e) {
    problems.push(`run ${i} (${run.size} ${run.mode} L${run.level}): ${e.message.split('\n')[0]}`);
    await shot(page, `failure-${i}`);
  }
}));
await browser.close();
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
