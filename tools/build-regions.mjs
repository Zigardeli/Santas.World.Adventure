// Generates js/data/regions.js: real region borders inside each playable country, coloured so neighbours differ.
// Input: Natural Earth "ne_10m_admin_1_states_provinces.geojson" (public domain), path as first argument,
// and "ne_10m_populated_places.geojson" as second: the biggest city of every region without a city from the game.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { regionName, TOWNS } from './region-names.mjs';
const require = createRequire(process.env.MODULES || import.meta.url);
const { topology } = require('topojson-server');
const { mergeArcs, neighbors, feature } = require('topojson-client');
const { presimplify, simplify } = require('topojson-simplify');
globalThis.window = {};
await import('../js/data/geo.js');

const RAD = Math.PI / 180;
const miller = lat => 1.25 * Math.asinh(Math.tan(0.8 * lat * RAD)) / RAD;
const project = ([lon, lat]) => [(lon + 180) * 100, (miller(85) - miller(lat)) * 100]; // same as js/map.js
const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const polygons = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
const inRing = ([x, y], r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};
// Distance from a point to a region (0 inside), so that harbour cities just off a simplified coast still match.
const distance = (p, polys) => polys.some(q => inRing(p, q[0]) && !q.slice(1).some(h => inRing(p, h))) ? 0
  : Math.min(...polys.flatMap(q => q[0].map(v => Math.hypot(v[0] - p[0], v[1] - p[1]))));

// Here the source lists small provinces; their official larger regions suit children better.
const GROUPED = new Set(['Italy', 'France', 'Spain', 'United Kingdom']);
// Simplified borders put this harbour city on the wrong bank of its river.
const HOME = { 'New York': 'New York' };
const source = JSON.parse(readFileSync(process.argv[2], 'utf8')).features;
const places = JSON.parse(readFileSync(process.argv[3], 'utf8')).features;
const out = {};
for (const [name, country] of Object.entries(window.COUNTRIES)) {
  const [w, s, e, n] = country.bbox, [x0, y0] = project([w, n]), [x1, y1] = project([e, s]);
  const pixel = Math.max(x1 - x0, y1 - y0) / 900; // about one screen pixel when the country fills the map
  const features = source.filter(f => [name, name + ' of America'].includes(f.properties.admin)).map(f => ({
    type: 'Feature',
    properties: { key: GROUPED.has(name) && f.properties.region || f.properties.name || f.properties.adm1_code, source: f.properties },
    geometry: { type: 'MultiPolygon', coordinates: polygons(f.geometry)
      .filter(p => name !== 'France' || Math.abs(p[0][0][0]) < 20) // overseas regions are far outside the view
      .filter(p => name !== 'New Zealand' || p[0].some(([lon, lat]) => lon > w && lon < e && lat > s && lat < n)) // so are its distant islands
      .map(p => p.map(r => r.map(project))) },
  })).filter(f => f.geometry.coordinates.length);
  let topo = topology({ r: { type: 'FeatureCollection', features } });
  topo = simplify(presimplify(topo), pixel * pixel * 2.5);
  const groups = new Map();
  for (const g of topo.objects.r.geometries) groups.set(g.properties.key, [...groups.get(g.properties.key) || [], g]);
  const merged = [...groups].map(([key, list]) => ({ ...mergeArcs(topo, list), properties: { key, name: regionName(name, list[0].properties.source, key) } }));
  const near = neighbors(merged), colors = [];
  merged.forEach((_, i) => {
    const used = new Set(near[i].map(j => colors[j])), free = [0, 1, 2, 3, 4, 5].filter(c => !used.has(c));
    colors[i] = free[i % Math.min(free.length, 3)];
  });
  topo.objects = { m: { type: 'GeometryCollection', geometries: merged } };
  const shapes = feature(topo, topo.objects.m).features;
  const cities = shapes.map(() => []);
  for (const c of country.cities) {
    const d = shapes.map(f => distance(project([c.lon, c.lat]), polygons(f.geometry)));
    const best = HOME[c.name] ? shapes.findIndex(f => f.properties.key === HOME[c.name]) : d.indexOf(Math.min(...d));
    if (d[best] > 40) console.log('  check', name, c.name, Math.round(d[best]));
    cities[best].push(c.name);
  }
  const towns = places.filter(p => [name, name + ' of America'].includes(p.properties.ADM0NAME)).sort((a, b) => b.properties.POP_MAX - a.properties.POP_MAX);
  const townOf = f => {
    const known = TOWNS[name]?.[f.properties.name?.[0]], polys = polygons(f.geometry);
    const found = known?.length === 4 ? null : towns.find(p => distance(project(p.geometry.coordinates), polys) === 0) || towns.find(p => distance(project(p.geometry.coordinates), polys) < 25);
    if (!found && known?.length !== 4) return null;
    const [en, el] = known || [found.properties.NAME, found.properties.NAME_EL], [lon, lat] = found ? found.geometry.coordinates : known.slice(2);
    if (distance(project([lon, lat]), polys) > 30) console.log('  check town', name, en, Math.round(distance(project([lon, lat]), polys)));
    return [en, el, +lon.toFixed(3), +lat.toFixed(3)];
  };
  out[name] = shapes.map((f, i) => {
    const town = cities[i].length ? null : townOf(f);
    const rings = polygons(f.geometry).flatMap(p => p).filter(r => r.length > 3);
    const big = Math.max(...rings.map(area));
    const d = rings.filter(r => area(r) > pixel * pixel * 6 || area(r) === big).map(r => {
      let [px, py] = r[0].map(Math.round), text = `M${px} ${py}l`;
      for (const p of r.slice(1, -1)) { const [x, y] = p.map(Math.round); if (x !== px || y !== py) { text += `${x - px} ${y - py} `; px = x; py = y; } }
      return text.endsWith('l') ? '' : text.trim().replace(/ -/g, '-') + 'z'; // islands that shrank to a point
    }).join('');
    return { d, color: colors[i], ...(f.properties.name ? { name: f.properties.name } : {}), ...(cities[i].length ? { cities: cities[i] } : {}), ...(town ? { town } : {}) };
  });
  const clash = near.some((list, i) => list.some(j => colors[j] === colors[i]));
  const shared = cities.filter(c => c.length > 1).map(c => c.join('+'));
  console.log(name, shapes.length, 'regions', clash ? 'COLOUR CLASH' : '', shared.length ? 'shared: ' + shared : '');
}
const text = '// GENERATED by tools/build-regions.mjs — do not edit. Natural Earth (public domain).\nwindow.REGIONS=' + JSON.stringify(out) + ';\n';
writeFileSync(new URL('../js/data/regions.js', import.meta.url), text);
console.log(Math.round(text.length / 1024), 'KB');
