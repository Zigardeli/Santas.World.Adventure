// Region borders on the city step: node tests/regions.mjs  (needs Playwright + Chromium)
// For every destination, taps inside its region but away from the city, and taps a wrong region.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../index.html', import.meta.url).href, shots = process.env.SHOTS;
const browser = await chromium.launch(), problems = [];
const jobs = [];
let tapped = 0, small = [];
// PART=1/2 and PART=2/2 check half of the destinations each.
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);

async function worker() {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'el-GR' })).newPage();
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => m.type() === 'error' && problems.push(m.text()));
  await page.goto(url);
  for (let i; (i = jobs.shift()) !== undefined;) {
    for (const [mode, level] of [['blind', 3], ['blind', 5], ['clues', 3]]) {
      // Open the saved game directly at the city step of letter i.
      const name = await page.evaluate(([i, mode, level]) => {
        localStorage.setItem('swa', JSON.stringify({ lang: 'el', age: '10-12', level, mode, sound: false, real: i % 2 === 1 }));
        localStorage.setItem('swa-mission', JSON.stringify({ mode, practice: false, letters: [{ ...window.LETTERS[i], message: 0 }], index: 0, step: 2, stepWrong: 0, letterWrong: 0, letterScore: 0, score: 0, stars: 0, correct: 0, wrong: 0, delivered: [], tried: [] }));
        return window.LETTERS[i].city;
      }, [i, mode, level]);
      await page.reload();
      await page.click('#resume', { force: true });
      await page.evaluate(() => window.__game.map.fly(window.__game.map.target, 0));
      // Look for screen points in the right region (away from every city) and in an empty region.
      const spots = await page.evaluate(() => {
        const g = window.__game, l = g.state.letters[0], regions = window.REGIONS[l.country], k = g.map.svg.getScreenCTM();
        const home = regions.findIndex(r => r.cities?.includes(l.city)), pt = c => { const q = window.__game.map; const R = Math.PI / 180, m = a => 1.25 * Math.asinh(Math.tan(.8 * a * R)) / R; const p = new DOMPoint((c.lon + 180) * 100, (m(85) - m(c.lat)) * 100).matrixTransform(k); return [p.x, p.y]; };
        const cities = window.COUNTRIES[l.country].cities.map(c => ({ name: c.name, at: pt(c) })), target = cities.find(c => c.name === l.city).at;
        let right = null, far = 0, wrong = null;
        for (let x = 410; x < 1270; x += 9) for (let y = 75; y < 790; y += 9) {
          const e = document.elementFromPoint(x, y)?.closest('path.region');
          if (!e) continue;
          const near = cities.map(c => [Math.hypot(c.at[0] - x, c.at[1] - y), c.name]).sort((a, b) => a[0] - b[0]);
          if (near[0][0] < 34) continue;
          const d = Math.hypot(target[0] - x, target[1] - y), id = +e.dataset.region;
          const rivals = (regions[id].cities || []).length > 1 && near[0][1] !== l.city;
          if (id === home && !rivals && d > far) { far = d; right = [x, y]; }
          if (id !== home && !regions[id].cities && d > 200) wrong = [x, y];
        }
        return { right, wrong };
      });
      const state = () => page.evaluate(() => ({ locked: window.__game.state.locked, wrong: window.__game.state.wrong }));
      if (shots && level === 3) await page.screenshot({ path: `${shots}/${mode}-${i}.png` });
      if (mode === 'blind' && spots.wrong) {
        await page.mouse.click(...spots.wrong);
        const s = await state();
        // An area without a city from the game shows its own name.
        const named = await page.evaluate(([x, y]) => {
          const g = window.__game, m = g.state.misses[0], r = m && window.REGIONS[g.state.letters[0].country][m.region], n = r && (r.town || r.name);
          return !n || [...document.querySelectorAll('.pin.wrong text, .cross text')].some(t => t.textContent === n[1]);
        }, spots.wrong);
        if (!named) problems.push(`${name} L${level}: name of the wrong area not shown`);
        if (s.wrong !== 1 || s.locked) problems.push(`${name} L${level}: empty wrong region not counted`);
        await page.mouse.click(...spots.wrong);
        if ((await state()).wrong !== 1) problems.push(`${name} L${level}: same wrong region counted twice`);
      }
      if (!spots.right) { if (level === 3 && mode === 'blind') small.push(name); continue; }
      // The wrong pick may have moved the map to show its name: go back to the first view.
      await page.evaluate(() => { const g = window.__game; g.map.fly(window.COUNTRIES[g.state.letters[0].country].bbox, 0); });
      const before = await state();
      await page.mouse.click(...spots.right);
      const s = await state();
      tapped++;
      if (level === 3 && !s.locked) problems.push(`${name} ${mode}: tap in the right region not accepted`);
      if (level === 5 && s.wrong !== before.wrong) problems.push(`${name} L5: right region counted as a mistake`);
    }
  }
}
globalThis.window = {};
for (const f of ['geo', 'letters', 'destinations']) await import(`../js/data/${f}.js`);
for (let i = part - 1; i < window.LETTERS.length; i += parts) jobs.push(i);
await Promise.all([worker(), worker(), worker(), worker()]);
await browser.close();
const shared = await (async () => { await import('../js/data/regions.js'); return Object.values(window.REGIONS).flat().filter(r => r.cities?.length > 1).length; })();
if (shared) problems.push(shared + ' regions hold more than one city');
console.log(`${tapped} region taps checked; regions too small for an away-from-city tap: ${small.join(', ') || 'none'}`);
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
