// Background music: tunes fit their chords, stay soft, start with a tap, obey both buttons, and are remembered.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/x.js')('playwright');
const url = new URL('../index.html', import.meta.url).href, problems = [];
const check = (ok, text) => { if (!ok) problems.push(text); };
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });

const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
p.on('pageerror', e => problems.push('error: ' + e.message));
await p.goto(url);
for (const r of await p.evaluate(async () => {
  const out = [], M = window.Music;
  for (const [name, tune] of Object.entries(M.TUNES)) {
    const s = M.score(tune), beat = 60 / tune.bpm, rate = 22050, len = s.length * beat + 2;
    const c = new OfflineAudioContext(1, Math.ceil(len * rate), rate), g = c.createGain();
    g.gain.value = M.LEVEL; g.connect(c.destination);
    for (const n of s.list) M.box(n.note, n.at * beat, n.len, n.vol, c, g);
    const d = (await c.startRendering()).getChannelData(0);
    let peak = 0, sum = 0, hole = 0, run = 0;
    for (const x of d) { const a = Math.abs(x); peak = Math.max(peak, a); sum += x * x; run = a < 1e-4 ? run + 1 : 0; hole = Math.max(hole, run); }
    out.push({ name, bars: s.length / s.bar, same: s.length === s.chordLength, peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), hole: +(hole / rate).toFixed(2) });
  }
  return out;
})) {
  console.log(JSON.stringify(r));
  check(r.same && Number.isInteger(r.bars), `${r.name}: tune and chords differ in length`);
  check(r.peak > .03 && r.peak < .6, `${r.name}: peak ${r.peak}`);
}

const state = () => p.evaluate(() => ({ on: window.Music.playing, tune: window.Music.tune }));
const tap = async s => { await p.locator(s).first().click({ force: true }); await p.waitForTimeout(250); };
check(!(await state()).on, 'plays before the first tap');
await tap('[data-act="start"]');
check((await state()).on && (await state()).tune, 'does not start with the first tap');
await p.reload();
await tap('#title [data-act="music"]');
check(!(await state()).on, 'music button does not stop it');
await tap('[data-act="start"]');
check(!(await state()).on, 'starts again although switched off');
await p.reload();
await tap('[data-act="start"]');
check(!(await state()).on, 'switched off, not remembered');
await p.reload();
await tap('#title [data-act="music"]');
check((await state()).on, 'music button does not start it');
await tap('#title [data-act="sound"]');
check(!(await state()).on, 'sound button leaves the music on');
await tap('#title [data-act="music"]'); await tap('#title [data-act="music"]');
check((await state()).on && await p.evaluate(() => window.Sound.enabled), 'asking for music does not switch the sound on');
await b.close();
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'ALL CHECKS PASSED');
process.exit(problems.length ? 1 : 0);
