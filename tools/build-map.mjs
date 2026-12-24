// Generates js/data/world-map.js from Natural Earth data (public domain, via world-atlas).
// Projection: Miller cylindrical, 100 units per degree of longitude. Keep in sync with js/map.js.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(process.env.MODULES || import.meta.url);
const { feature } = require('topojson-client');
const meta = require('world-countries/countries.json');

const RAD = Math.PI / 180;
const miller = lat => 1.25 * Math.asinh(Math.tan(0.8 * lat * RAD)) / RAD;
const project = ([lon, lat]) => [(lon + 180) * 100, (miller(85) - miller(lat)) * 100];

const DETAILED = new Set(['Greece', 'Japan', 'Brazil', 'Albania', 'North Macedonia', 'Bulgaria', 'Turkey']);
const byCode = new Map(meta.map(c => [c.ccn3, c]));
const EXTRA = { Somaliland: 'Africa', Kosovo: 'Europe', 'N. Cyprus': 'Asia', 'Indian Ocean Ter.': 'Asia', 'Siachen Glacier': 'Asia' };

function info(f) {
  const m = byCode.get(f.id);
  if (!m) return { name: f.properties.name, continent: EXTRA[f.properties.name] || 'Asia' };
  let continent = m.region;
  if (continent === 'Americas') continent = m.subregion === 'South America' ? 'South America' : 'North America';
  if (continent === 'Antarctic') continent = 'Antarctica';
  return { name: m.name.common, continent, code: m.cca2 };
}

function load(res) {
  const topo = require(`world-atlas/countries-${res}.json`);
  return feature(topo, topo.objects.countries).features.map(f => ({ f, ...info(f) }));
}

// Sutherland-Hodgman clip against a meridian (used to split Russia at the Urals).
function clip(ring, x, keepWest) {
  const inside = p => keepWest ? p[0] <= x : p[0] >= x;
  const out = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) out.push([x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]);
  });
  return out;
}

function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [ax, ay] = pts[s], [bx, by] = pts[e], dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    let max = 0, idx = 0;
    for (let i = s + 1; i < e; i++) {
      const t = len ? Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len)) : 0;
      const d = Math.hypot(pts[i][0] - ax - t * dx, pts[i][1] - ay - t * dy);
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Make rings that cross the date line continuous (they would otherwise streak across the whole map).
function unwrap(ring) {
  let shift = 0;
  const out = ring.map(([lon, lat], i) => {
    if (i) { const d = lon - ring[i - 1][0]; if (d > 180) shift -= 360; else if (d < -180) shift += 360; }
    return [lon + shift, lat];
  });
  const mean = out.reduce((s, p) => s + p[0], 0) / out.length;
  return mean < -180 ? out.map(([x, y]) => [x + 360, y]) : mean > 180 ? out.map(([x, y]) => [x - 360, y]) : out;
}

const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

function toPath(ring) {
  let [px, py] = ring[0].map(Math.round), d = `M${px} ${py}l`;
  for (const p of ring.slice(1)) {
    const [x, y] = p.map(Math.round);
    if (x === px && y === py) continue;
    d += `${x - px} ${y - py} `; px = x; py = y;
  }
  return d.trim().replace(/ -/g, '-') + 'z';
}

const fine = load('10m').filter(c => DETAILED.has(c.name));
const all = load('50m').map(c => DETAILED.has(c.name) ? fine.find(x => x.name === c.name) || c : c);

const countries = new Map();
for (const c of all) {
  const g = c.f.geometry;
  if (!g) continue;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const entry = countries.get(c.name) || { parts: {}, best: 0, at: [0, 0], code: c.code };
  countries.set(c.name, entry);
  for (const poly of polys) {
    // Antarctica's ring runs along the pole on purpose, so it is left as is.
    const outer = c.continent === 'Antarctica' ? poly[0] : unwrap(poly[0]);
    let pieces = [[c.continent, outer]];
    const [lon, lat] = outer[0];
    if (c.name === 'France') {
      if (lon < -40 && lat < 8) pieces = [['South America', outer]];
      else if (lon < -40) pieces = [['North America', outer]];
      else if (lon > 40) pieces = [['Africa', outer]];
    }
    if (c.name === 'Russia') {
      // Split at the Urals.
      pieces = outer.every(p => p[0] < 0) ? [['Asia', outer]]
        : [['Europe', clip(outer, 60, true)], ['Asia', clip(outer, 60, false)]];
    }
    for (const [continent, ring] of pieces) {
      if (ring.length < 3) continue;
      const pr = ring.map(project);
      const a = area(pr);
      const tol = DETAILED.has(c.name) ? 1.2 : 5;
      const s = simplify(pr, tol);
      if (s.length < 3 || (a < (DETAILED.has(c.name) ? 30 : 150) && entry.best)) continue;
      (entry.parts[continent] ||= []).push(toPath(s));
      if (a > entry.best) {
        entry.best = a;
        const lons = ring.map(p => p[0]), lats = ring.map(p => p[1]);
        entry.at = [(Math.min(...lons) + Math.max(...lons)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2].map(v => +v.toFixed(2));
      }
    }
  }
}

const out = [...countries].filter(([, e]) => e.best)
  .map(([name, e]) => ({ name, code: e.code, at: e.at, parts: Object.fromEntries(Object.entries(e.parts).map(([k, v]) => [k, v.join('')])) }));
writeFileSync(new URL('../js/data/world-map.js', import.meta.url),
  '// GENERATED by tools/build-map.mjs — do not edit. Natural Earth (public domain).\nwindow.WORLD_MAP=' + JSON.stringify(out) + ';\n');
console.log(out.length, 'countries');

// Flag icons (circle-flags, MIT) for every country the game offers.
globalThis.window = {};
await import('../js/data/geo.js');
const wanted = new Set([...Object.keys(window.COUNTRIES), ...Object.values(window.OTHER_COUNTRIES).flat()]);
const flags = {};
for (const c of out) {
  if (!wanted.has(c.name) || !c.code) continue;
  const file = require.resolve(`circle-flags/flags/${c.code.toLowerCase()}.svg`);
  flags[c.name] = 'data:image/svg+xml,' + encodeURIComponent(readFileSync(file, 'utf8'));
}
writeFileSync(new URL('../js/data/flags.js', import.meta.url),
  '// GENERATED by tools/build-map.mjs — do not edit. Icons: circle-flags by HatScripts, MIT licence.\nwindow.FLAGS=' + JSON.stringify(flags) + ';\n');
console.log(Object.keys(flags).length, 'flags; missing:', [...wanted].filter(n => !flags[n]).join(', ') || 'none');
