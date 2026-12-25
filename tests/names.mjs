// Mystery map: every wrong tap inside the country must show a readable red name above the place at once.
// One destination per country; ALL=1 checks every destination.
// node tests/names.mjs   (needs Playwright + Chromium; PART=1/2 and PART=2/2 share the work)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../index.html', import.meta.url).href, shots = process.env.SHOTS;
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
const browser = await chromium.launch(), problems = {}, jobs = [];
globalThis.window = {};
for (const f of ['geo', 'letters', 'destinations']) await import(`../js/data/${f}.js`);
const all = window.LETTERS.map((_, i) => i).filter(i => process.env.ALL || window.LETTERS.findIndex(l => l.country === window.LETTERS[i].country) === i);
jobs.push(...(process.env.LETTER ? [+process.env.LETTER] : all.filter((_, k) => k % parts === part - 1)));
const add = (kind, text) => (problems[kind] ||= []).push(text);
let taps = 0;
const sizes = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];

async function worker(w) {
  if (process.env.LETTER && !(w % 2)) return; // one letter: phone only
  const page = await (await browser.newContext({ viewport: sizes[w % 2], locale: 'el-GR' })).newPage();
  page.on('pageerror', e => add('page error', e.message));
  await page.goto(url);
  for (let i; (i = jobs.shift()) !== undefined;) for (const level of [1, 3, 5]) {
    const load = async () => {
      await page.evaluate(([i, level]) => {
        localStorage.setItem('swa', JSON.stringify({ lang: 'el', age: '10-12', level, mode: 'blind', sound: false, real: true }));
        localStorage.setItem('swa-mission', JSON.stringify({ mode: 'blind', practice: false, letters: [{ ...window.LETTERS[i], message: 0 }], index: 0, step: 2, stepWrong: 0, letterWrong: 0, letterScore: 0, score: 0, stars: 0, correct: 0, wrong: 0, delivered: [], tried: [] }));
      }, [i, level]);
      await page.reload();
      await page.click('#resume', { force: true });
      await page.evaluate(() => window.__game.map.fly(window.__game.map.target, 0));
    };
    await load();
    // A spread of points inside the country.
    const spots = await page.evaluate(() => {
      const r = document.querySelector('#map').getBoundingClientRect(), out = [];
      for (let y = r.top + 8; y < r.bottom - 8; y += r.height / 26) for (let x = r.left + 8; x < r.right - 8; x += r.width / 26) {
        const e = document.elementFromPoint(x, y);
        if (e?.closest('path.region, path.outline')) out.push([x, y]);
      }
      return out;
    });
    const some = spots.filter((_, k) => k % Math.ceil(spots.length / 5) === level % 5);
    for (const [x, y] of some) {
      await load();
      await page.mouse.click(x, y);
      if (taps % 2) { // a letter that grows meanwhile makes the map smaller: the name must still end up in sight
        await page.waitForTimeout(60);
        await page.evaluate(() => { const d = document.createElement('div'); d.style.height = '34px'; document.querySelector('#panel').append(d); });
      }
      await page.waitForTimeout(900);
      const r = await page.evaluate(() => {
        const g = window.__game, s = g.state, say = document.querySelector('#say.show')?.getBoundingClientRect(), host = document.querySelector('#map').getBoundingClientRect();
        const t = [...document.querySelectorAll('#map .wrong text, #map .cross text, #map .wrong-name text')].find(n => n.textContent && n.getBoundingClientRect().width > 0);
        const b = t?.getBoundingClientRect(), hits = (a, c) => a && c && a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
        return { city: s.letters[0].city, locked: s.locked, wrong: s.wrong, said: document.querySelector('#say p')?.textContent, name: t?.textContent, color: t && getComputedStyle(t).fill,
          covered: hits(b, say) || [...document.querySelectorAll('.zoom button')].some(z => hits(b, z.getBoundingClientRect())), outside: b && (b.left < host.left || b.right > host.right || b.top < host.top || b.bottom > host.bottom) && [b.left - host.left, b.top - host.top, host.right - b.right, host.bottom - b.bottom].map(Math.round).join() };
      });
      if (r.locked || r.said.includes('Σωστή περιοχή')) continue; // found it, or in the right area but still far
      taps++;
      const what = `${r.city} L${level} ${sizes[w % 2].width}px "${r.said}"`;
      if (!r.name) add('no name', what);
      else {
        if (r.color !== 'rgb(215, 38, 61)') add('not red', what);
        if (r.covered) add('name covered', `${what} [${r.name}]`);
        if (r.outside) add('name cut off', `${what} [${r.name}] ${r.outside}`);
      }
      if (shots && taps % 9 === 1) await page.screenshot({ path: `${shots}/names-${part}-${taps}.png` });
    }
  }
}
await Promise.all([worker(0), worker(1)]);
await browser.close();
console.log(taps, 'wrong taps');
for (const [kind, list] of Object.entries(problems)) console.log(`${kind}: ${list.length}\n  ` + list.slice(0, 7).join('\n  '));
if (!Object.keys(problems).length) console.log('ALL CHECKS PASSED');
process.exit(Object.keys(problems).length ? 1 : 0);
