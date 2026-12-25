// Playing with only some countries: node tests/places.mjs  (needs Playwright + Chromium)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../index.html', import.meta.url).href, shots = process.env.SHOTS;
// Windows slide in: click a button only when it has stopped moving.
const still = (page, sel) => page.evaluate(async s => {
  const at = () => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.x, r.y, r.width].map(Math.round).join(); };
  for (let i = 0, same = 0, was = at(); i < 60 && same < 5; i++) { await new Promise(requestAnimationFrame); const now = at(); same = now === was ? same + 1 : 0; was = now; }
}, sel);
const browser = await chromium.launch(), problems = [], check = (ok, msg) => { if (!ok) problems.push(msg); };

// `steps`: the steps that must be asked for a letter from each country.
async function play({ name, lang = 'el', mode, level, places, steps, letters, size = { width: 1280, height: 800 } }) {
  const page = await (await browser.newContext({ viewport: size, locale: 'el-GR' })).newPage();
  page.on('pageerror', e => problems.push(`${name}: ${e.message}`));
  page.on('console', m => m.type() === 'error' && problems.push(`${name}: ${m.text()}`));
  const click = async sel => { await page.waitForSelector(sel, { state: 'attached' }); await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await still(page, sel); await page.click(sel, { force: true }); };
  const shot = n => shots && page.screenshot({ path: `${shots}/${name}-${n}.png` });
  await page.goto(url);
  await click(`#title [data-lang="${lang}"]`);
  await click('[data-act="start"]');
  await click('[data-age="10-12"]');
  await click(`[data-mode-id="${mode}"]`);
  await click(`#levels [data-level="${level}"]`);
  await click('[data-some="1"]');
  const start = lang === 'el' ? 'Greece' : 'United Kingdom', chosen = () => page.evaluate(() => [...document.querySelectorAll('[data-place].selected')].map(b => b.dataset.place).sort().join());
  check(await chosen() === start, `${name}: starts with ${await chosen()}`);
  await click(`[data-place="${start}"]`);
  check(await chosen() === start, `${name}: the last country could be removed`);
  for (const p of places) if (p !== start) await click(`[data-place="${p}"]`);
  if (!places.includes(start)) await click(`[data-place="${start}"]`);
  check(await chosen() === [...places].sort().join(), `${name}: chosen ${await chosen()}`);
  await page.evaluate(() => document.querySelector('[data-areas]').scrollIntoView()); await page.waitForTimeout(300); await shot('setup');
  await page.reload(); // the choice is remembered
  await click('[data-act="start"]');
  check(await chosen() === [...places].sort().join(), `${name}: choice not remembered`);
  await click('[data-act="play"]');
  const total = await page.evaluate(() => window.__game.state.letters.length);
  check(total === letters, `${name}: ${total} letters instead of ${letters}`);
  let asked = 0;
  for (let i = 0; i < total; i++) {
    const country = await page.evaluate(() => window.__game.state.letters[window.__game.state.index].country);
    check(places.includes(country), `${name}: letter from ${country}`);
    for (const [k, step] of steps[country].entries()) {
      await page.waitForFunction(([s, i]) => window.__game.state && window.__game.state.index === i && !window.__game.state.locked && document.querySelector(`[data-mode="${s}"]`), [step, i], { timeout: 9000 }).catch(() => problems.push(`${name} ${country}: step ${step} not asked`));
      await page.waitForTimeout(1000);
      if (!i) await shot(step);
      const s = await page.evaluate(() => ({ step: ['continent', 'country', 'city'][window.__game.state.step], text: document.querySelector('#ask b').textContent, choices: window.__game.state.choices, answer: window.__game.answer, done: document.querySelectorAll('.address .done').length }));
      check(s.step === step, `${name} ${country}: asks ${s.step} instead of ${step}`);
      check(s.text.includes(`${k + 1} `) && s.text.includes(`${steps[country].length}:`), `${name} ${country}: "${s.text}"`);
      check(s.done === ['continent', 'country', 'city'].indexOf(step), `${name} ${country} ${step}: ${s.done} parts of the address filled in`);
      if (step !== 'city' && s.choices) {
        const allowed = step === 'country' ? places : await page.evaluate(list => list.map(n => window.COUNTRIES[n].continent), places);
        check(s.choices.length > 1 && s.choices.every(c => allowed.includes(c)), `${name} ${step}: choices ${s.choices}`);
      }
      if (s.choices) await click(`[data-choice="${s.answer}"]`);
      else {
        const at = await page.evaluate(step => {
          const g = window.__game, c = window.COUNTRIES[g.state.letters[g.state.index].country], x = step === 'country' ? c.cities[0] : null, [lon, lat] = x ? [x.lon, x.lat] : g.position(step, g.answer);
          const R = Math.PI / 180, m = a => 1.25 * Math.asinh(Math.tan(.8 * a * R)) / R, p = new DOMPoint((lon + 180) * 100, (m(85) - m(lat)) * 100).matrixTransform(g.map.svg.getScreenCTM());
          return [p.x, p.y];
        }, step);
        await page.mouse.click(...at);
      }
      check(await page.evaluate(() => window.__game.state.locked), `${name} ${country} ${step}: right answer not accepted`);
      asked++;
    }
    await page.waitForSelector('[data-act="next"]', { timeout: 15000 });
    if (i === 1) { await page.reload(); await click('#resume'); } else await click('[data-act="next"]');
  }
  await page.waitForSelector('#final.active');
  const end = await page.evaluate(() => ({ correct: window.__game.state.correct, solo: window.__game.state.solo, bar: document.querySelector('#final-content').textContent }));
  check(end.correct === asked && end.solo === asked && end.bar.includes(`${asked}/${asked}`), `${name}: totals ${end.correct}, ${end.solo}, asked ${asked}`);
  // Back to the whole world.
  await click('#final [data-act="setup"]'); await click('[data-some="0"]'); await click('[data-act="play"]');
  check(await page.evaluate(() => window.__game.state.step === 0 && !window.__game.state.places), `${name}: whole world does not start with the continent`);
  console.log(`OK ${name}: ${total} letters, ${asked} steps`);
}
// Changing the countries in the middle of a game.
async function live(size, name) {
  const page = await (await browser.newContext({ viewport: size, locale: 'el-GR' })).newPage();
  page.on('pageerror', e => problems.push(`${name}: ${e.message}`));
  const click = async sel => { await page.waitForSelector(sel, { state: 'attached' }); await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await still(page, sel); await page.click(sel, { force: true }); };
  const state = () => page.evaluate(() => { const g = window.__game.state; return { step: g.step, score: g.score, locked: g.locked, index: g.index, city: g.letters[g.index].city, countries: g.letters.map(l => l.country), cities: g.letters.map(l => l.city), delivered: g.delivered.length, ask: document.querySelector('#ask b').textContent, mode: document.querySelector('#game [data-mode], #map[data-mode]')?.dataset.mode, open: document.querySelector('#overlay').className, said: document.querySelector('#say.show')?.textContent || '' }; });
  const set = async picks => { await click('[data-act="settings"]'); for (const p of picks) await click('#overlay ' + p); if (shots && picks.length === 1) { await page.waitForTimeout(400); await page.screenshot({ path: `${shots}/${name}-settings.png` }); } await click('#overlay [data-act="close"]'); await page.waitForTimeout(1100); };
  const answer = async () => { await click(`[data-choice="${await page.evaluate(() => window.__game.answer)}"]`); };
  await page.goto(url);
  await page.evaluate(() => {
    const find = c => ({ ...window.LETTERS.find(l => l.city === c), message: 0 });
    localStorage.setItem('swa', JSON.stringify({ lang: 'el', age: '10-12', level: 3, mode: 'clues', sound: false }));
    localStorage.setItem('swa-mission', JSON.stringify({ mode: 'clues', practice: false, letters: ['Tokyo', 'Rome', 'Paris', 'Cairo', 'Sydney', 'Lima', 'Agra', 'Toronto'].map(find), index: 0, step: 0, stepWrong: 0, letterWrong: 0, letterScore: 0, score: 0, stars: 0, solo: 0, correct: 0, wrong: 0, delivered: [], tried: [] }));
  });
  await page.reload(); await click('#resume'); await page.waitForTimeout(1200);
  await answer(); await page.waitForTimeout(3500);
  const a = await state();
  await set(['[data-some="1"]']); // only Greece
  let b = await state();
  if (shots) await page.screenshot({ path: `${shots}/${name}-after.png` });
  check(a.score > 0 && b.score === a.score, `${name}: score changed ${a.score} -> ${b.score}`);
  check(b.step === 2 && b.countries.length === 8 && b.countries.every(c => c === 'Greece') && new Set(b.cities).size === 8, `${name}: only Greece gives step ${b.step}, ${b.countries}`);
  check(b.ask.includes('1 από 1') && b.said.includes('Ελλάδα'), `${name}: "${b.ask}" "${b.said}"`);
  const first = b.city;
  await answer(); await page.waitForTimeout(150); // change while the right answer is being celebrated
  await set(['[data-place="Italy"]']);
  b = await state();
  check(b.city === first && b.countries.length === 8 && b.countries.every(c => ['Greece', 'Italy'].includes(c)) && b.countries.includes('Italy') && new Set(b.cities).size === 8, `${name}: after a change during a delivery: ${b.countries}`);
  await click('#overlay [data-act="next"]'); await page.waitForTimeout(1200);
  b = await state();
  check(b.delivered === 1 && b.index === 1 && b.step === 1, `${name}: next letter starts at step ${b.step}`);
  await set([`[data-place="${b.countries[1] === 'Greece' ? 'Italy' : 'Greece'}"]`]); // the open letter stays, its country is no longer a question
  let c = await state();
  check(c.city === b.city && c.step === 2 && c.score === b.score, `${name}: open letter should stay (${b.city} -> ${c.city}, step ${c.step})`);
  await set(['[data-some="0"]']); // the whole world again
  c = await state();
  check(c.city === b.city && c.step === 2 && c.ask.includes('3 από 3') && new Set(c.countries).size > 3 && c.delivered === 1, `${name}: whole world again: ${c.city} ${c.step} ${c.ask} ${c.countries}`);
  await page.reload(); await click('#resume'); await page.waitForTimeout(1200);
  const d = await state();
  check(d.city === c.city && d.cities.join() === c.cities.join() && d.score === c.score, `${name}: not the same after a reload`);
  await answer(); await click('#overlay [data-act="next"]'); await page.waitForTimeout(800);
  check((await state()).index === 2, `${name}: the game does not go on`);
  console.log(`OK ${name}`);
}

const all = ['continent', 'country', 'city'], city = ['city'];
await Promise.all([
  live({ width: 1280, height: 800 }, 'live'), live({ width: 390, height: 844 }, 'live-phone'),
  play({ name: 'greece-clues', mode: 'clues', level: 2, places: ['Greece'], steps: { Greece: city }, letters: 8 }),
  play({ name: 'greece-map-phone', mode: 'blind', level: 3, places: ['Greece'], steps: { Greece: city }, letters: 8, size: { width: 390, height: 844 } }),
  play({ name: 'small-country', lang: 'en', mode: 'clues', level: 4, places: ['New Zealand'], steps: { 'New Zealand': city }, letters: 5 }),
  play({ name: 'one-continent', mode: 'clues', level: 3, places: ['Greece', 'Italy', 'Spain'], steps: { Greece: ['country', 'city'], Italy: ['country', 'city'], Spain: ['country', 'city'] }, letters: 8 }),
  play({ name: 'mixed', mode: 'blind', level: 5, places: ['Greece', 'Italy', 'Japan'], steps: { Greece: all, Italy: all, Japan: ['continent', 'city'] }, letters: 8 }),
]);
await browser.close();
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
