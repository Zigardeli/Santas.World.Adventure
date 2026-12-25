// Interactive SVG world map: rendering, pan/zoom, highlighting, city pins and the delivery flight.
// Knows nothing about game rules.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const RAD = Math.PI / 180;
  const miller = lat => 1.25 * Math.asinh(Math.tan(0.8 * lat * RAD)) / RAD;
  const project = (lon, lat) => [(lon + 180) * 100, (miller(85) - miller(lat)) * 100];
  const WORLD = [-176, -72, 180, 80];
  const MAX_Y = project(0, -85)[1];
  const unproject = (x, y) => [x / 100 - 180, Math.atan(Math.sinh((miller(85) - y / 100) * RAD / 1.25)) / (0.8 * RAD)];

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  // Where the name of a city can go around its dot, best places first.
  const SIDES = [[12, 5, 'start'], [-12, 5, 'end'], [0, -13, 'middle'], [0, 24, 'middle'], [9, -9, 'start'], [-9, -9, 'end'], [9, 19, 'start'], [-9, 19, 'end']].map(([x, y, a]) => ({ x, y, 'text-anchor': a }));

  class WorldMap {
    constructor(host, onTap) {
      this.host = host;
      this.onTap = onTap;
      this.svg = el('svg', { class: 'worldmap', role: 'img', 'aria-label': 'World map' });
      el('rect', { x: -40000, y: -30000, width: 120000, height: 90000, class: 'sea' }, this.svg);
      const grid = el('g', { class: 'grid' }, this.svg);
      for (let lon = -180; lon <= 180; lon += 30) {
        const x = project(lon, 0)[0];
        el('line', { x1: x, x2: x, y1: 0, y2: MAX_Y }, grid);
      }
      for (const lat of [-60, -30, 0, 30, 60]) {
        const y = project(0, lat)[1];
        el('line', { x1: 0, x2: 36000, y1: y, y2: y, class: lat ? '' : 'equator' }, grid);
      }
      // Real satellite pictures, under everything else. Loaded only when the player asks for them.
      this.photos = document.createElement('div');
      this.photos.className = 'photos';
      host.appendChild(this.photos);
      this.shown = [];
      // Shallow water around every coast. It is slow to paint, so it has its own layer and hides while the map moves.
      this.coast = el('svg', { class: 'coast', 'aria-hidden': 'true' }, host);
      el('path', { d: window.WORLD_MAP.map(c => Object.values(c.parts).join('')).join(''), class: 'shallows' }, this.coast);
      const sea = el('g', { class: 'sea-life' }, this.svg);
      for (const [kind, lon, lat] of [['whale', -140, 8], ['boat', -36, 30], ['whale', 78, -38], ['boat', -112, -38], ['fish', -18, -28], ['fish', 168, 28]]) {
        const [x, y] = project(lon, lat);
        el('g', { transform: `translate(${x} ${y}) scale(18)` }, sea).innerHTML = window.Art.seaLife[kind];
      }
      const land = el('g', {}, this.svg);
      this.groups = {};
      for (const [name, c] of Object.entries(window.CONTINENTS)) {
        this.groups[name] = el('g', { class: 'continent', 'data-continent': name, style: `--c:${c.color}` }, land);
      }
      for (const country of window.WORLD_MAP) {
        for (const [continent, d] of Object.entries(country.parts)) {
          el('path', { d, class: 'country', 'data-country': country.name, 'data-continent': continent }, this.groups[continent]);
        }
      }
      this.regionLayer = el('g', { class: 'regions' }, this.svg);
      this.tagLayer = el('g', {}, this.svg);
      this.pinLayer = el('g', {}, this.svg);
      this.fxLayer = el('g', { class: 'fx' }, this.svg);
      host.appendChild(this.svg);
      this.items = [];
      this.pins = [];
      this.target = WORLD;
      this.view = { cx: 18000, cy: 9000, w: 36000 };
      this.bindEvents();
      // On phones the map takes all the room the letter leaves, so its size changes from step to step.
      let known = this.size();
      new ResizeObserver(() => {
        const [w, h] = this.size(), [w0, h0] = known;
        if (w === w0 && h === h0) return;
        known = [w, h];
        const named = this.named;
        if (w === w0 && this.moved) { // keep what the player was looking at, from the top edge
          cancelAnimationFrame(this.raf);
          this.flying = false;
          this.view.cy += (h - h0) / 2 * this.view.w / w;
          this.apply();
        } else this.fly(this.target, Math.max(0, (this.landing || 0) - performance.now())); // a flight goes on, to its new end
        if (named && !this.flying) this.reveal(...named); // the name of a wrong pick stays readable
      }).observe(host);
      this.fly(WORLD, 0);
    }

    // Switches between the drawn map and real satellite pictures. `places`: continent or country to show in detail.
    setReal(on, places = []) {
      this.host.classList.toggle('real', on);
      const wanted = !on ? [] : [['world', 0], ['world', -36000], ['world', 36000],
        ...places.map(p => [p.toLowerCase().replace(/\W+/g, '-'), 0])].filter(([name]) => window.SATELLITE[name]);
      const id = ([name, shift]) => name + shift;
      this.shown = this.shown.filter(s => wanted.some(w => id(w) === s.id) || s.img.remove());
      for (const w of wanted) {
        if (this.shown.some(s => s.id === id(w))) continue;
        const [name, shift] = w, img = new Image();
        img.alt = '';
        img.draggable = false;
        img.onload = () => img.classList.add('ready');
        // The one-file build carries the pictures inside the page.
        img.src = window.SATELLITE_FILES?.[name] || `img/satellite/${name}.webp`;
        this.photos.appendChild(img);
        this.shown.push({ id: id(w), img, box: window.SATELLITE[name], shift });
      }
      this.apply();
    }

    size() { return [this.host.clientWidth || 800, this.host.clientHeight || 500]; }

    viewFor(bbox) {
      const [w, s, e, n] = bbox;
      const [x0, y0] = project(w, n), [x1, y1] = project(e, s), [pw, ph] = this.size();
      const pad = Math.min(84, ph * .2); // room for the feedback bubble at the bottom
      const side = bbox[2] - bbox[0] < 300 ? 56 : 0; // keep places clear of the zoom buttons
      const vw = Math.max((x1 - x0) * 1.06 * pw / (pw - side), (y1 - y0) * 1.06 * pw / (ph - pad));
      return { cx: (x0 + x1) / 2 + side / 2 * vw / pw, cy: (y0 + y1) / 2 + pad / 2 * vw / pw, w: vw };
    }

    apply() {
      const [pw, ph] = this.size(), v = this.view;
      v.w = Math.min(Math.max(v.w, 300), Math.max(this.viewFor(WORLD).w, 36000));
      v.cx = Math.min(Math.max(v.cx, 0), 36000);
      v.cy = Math.min(Math.max(v.cy, 1000), MAX_Y - 2000);
      const h0 = v.w * ph / pw;
      const box = `${v.cx - v.w / 2} ${v.cy - h0 / 2} ${v.w} ${h0}`;
      if (box !== this.box) {
        this.box = box;
        this.svg.setAttribute('viewBox', box);
        this.coast.classList.add('moving');
        clearTimeout(this.settle);
        this.settle = setTimeout(() => { this.coast.setAttribute('viewBox', this.box); this.coast.classList.remove('moving'); this.fitLabels(); }, 160);
      }
      const k = v.w / pw, small = pw < 520 ? .8 : 1;
      for (const { img, box: [x, y, w, h], shift } of this.shown) {
        img.style.transform = `translate(${(x + shift - v.cx + v.w / 2) / k}px, ${(y - v.cy + h0 / 2) / k}px) scale(${w / k / 1000}, ${h / k / 1000})`;
      }
      this.separateTags(k, small);
      for (const i of this.items) i.node.setAttribute('transform', `translate(${i.x + (i.dx || 0) * k} ${i.y + (i.dy || 0) * k}) scale(${i.half ? k * small : k})`);
    }

    // Nudge name bubbles apart (in screen pixels) so every one stays readable and tappable.
    separateTags(k, scale) {
      const tags = this.items.filter(i => i.half);
      tags.forEach(t => { t.dy = 0; });
      for (let pass = 0; pass < 8; pass++) {
        tags.forEach((a, n) => tags.slice(n + 1).forEach(b => {
          const gapX = Math.abs(a.x - b.x) / k - (a.half + b.half) * scale;
          const dy = (a.y - b.y) / k + a.dy - b.dy, gapY = 31 * scale - Math.abs(dy);
          if (gapX >= 0 || gapY <= 0) return;
          const push = (gapY / 2 + .5) * (dy < 0 ? -1 : 1);
          a.dy += push;
          b.dy -= push;
        }));
      }
    }

    // Once the map stands still: keep names inside the map, clear of the buttons on the right and of each other.
    fitLabels() {
      const { width, left, top } = this.host.getBoundingClientRect(), right = y => width - (y < 215 ? 60 : 6);
      const box = n => { const r = n.getBoundingClientRect(); return { x0: r.left - left, x1: r.right - left, y0: r.top - top, y1: r.bottom - top }; };
      const taken = [];
      for (const i of this.items) {
        const text = i.node.querySelector('text'), dot = i.node.querySelector('.dot');
        if (dot) taken.push({ ...box(dot), of: i });
        if (i.half) {
          const old = i.dx || 0, r = box(i.node), x0 = r.x0 - old, x1 = r.x1 - old;
          i.dx = x1 < 20 || x0 > width - 20 ? 0 : x1 > right(r.y0) ? right(r.y0) - x1 : x0 < 4 ? 4 - x0 : 0;
        } else if (text && !i.side && getComputedStyle(text).display !== 'none') taken.push({ ...box(text), of: i });
      }
      // Later passes let earlier names move out of the way too.
      for (let pass = 0; pass < 3; pass++) for (const i of this.items) {
        const text = i.node.querySelector('text');
        if (!i.side || !text || getComputedStyle(text).display === 'none') continue;
        let best = null;
        for (const p of [i.side, ...SIDES]) {
          for (const a in p) text.setAttribute(a, p[a]);
          const r = box(text);
          if (r.x1 < 0 || r.x0 > width) { best = { p: i.side, bad: 0, r }; break; } // out of view
          let bad = Math.max(0, r.x1 - right(r.y0)) * 40 + Math.max(0, 4 - r.x0) * 40;
          for (const o of taken) if (o.of !== i) bad += Math.max(0, Math.min(r.x1, o.x1) - Math.max(r.x0, o.x0)) * Math.max(0, Math.min(r.y1, o.y1) - Math.max(r.y0, o.y0) - 3);
          if (!best || bad < best.bad) best = { p, bad, r };
          if (!bad) break;
        }
        for (const a in best.p) text.setAttribute(a, best.p[a]);
        const mine = taken.findIndex(o => o.name === i);
        if (mine >= 0) taken.splice(mine, 1);
        taken.push({ ...best.r, of: i, name: i });
      }
      this.apply();
    }

    fly(bbox, ms = 900) {
      this.target = bbox;
      this.moved = false;
      this.named = null;
      this.landing = performance.now() + ms;
      this.animate(this.viewFor(bbox), ms);
    }

    animate(to, ms) {
      cancelAnimationFrame(this.raf);
      const from = { ...this.view };
      this.flying = !!ms && !document.hidden;
      if (!this.flying) { this.view = to; return this.apply(); }
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        this.view = { cx: from.cx + (to.cx - from.cx) * e, cy: from.cy + (to.cy - from.cy) * e, w: from.w * Math.pow(to.w / from.w, e) };
        this.apply();
        this.flying = p < 1;
        if (p < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }

    // Screen point -> map units.
    toMap(px, py) {
      const r = this.svg.getBoundingClientRect(), k = this.view.w / r.width;
      return [this.view.cx + (px - r.left - r.width / 2) * k, this.view.cy + (py - r.top - r.height / 2) * k];
    }

    zoom(factor, px, py) {
      this.moved = true;
      this.named = null;
      this.flying = false;
      cancelAnimationFrame(this.raf);
      const r = this.svg.getBoundingClientRect();
      if (px === undefined) { px = r.left + r.width / 2; py = r.top + r.height / 2; }
      const [mx, my] = this.toMap(px, py), before = this.view.w;
      this.view.w *= factor;
      this.apply();
      const f = this.view.w / before;
      this.view.cx = mx + (this.view.cx - mx) * f;
      this.view.cy = my + (this.view.cy - my) * f;
      this.apply();
    }

    bindEvents() {
      const pointers = new Map();
      let moved = 0, multi = false;
      this.svg.addEventListener('pointerdown', e => {
        if (!pointers.size) { moved = 0; multi = false; } else multi = true;
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        this.svg.setPointerCapture(e.pointerId);
        cancelAnimationFrame(this.raf);
      });
      this.svg.addEventListener('pointermove', e => {
        const prev = pointers.get(e.pointerId);
        if (!prev) return;
        const others = [...pointers].filter(([id]) => id !== e.pointerId).map(p => p[1]);
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
        moved += Math.abs(dx) + Math.abs(dy);
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (others.length) {
          const [ox, oy] = others[0];
          const d0 = Math.hypot(prev[0] - ox, prev[1] - oy), d1 = Math.hypot(e.clientX - ox, e.clientY - oy);
          if (d0 && d1) this.zoom(d0 / d1, (e.clientX + ox) / 2, (e.clientY + oy) / 2);
        } else if (moved > 6) {
          const k = this.view.w / this.svg.getBoundingClientRect().width;
          this.moved = true;
          this.named = null;
          this.view.cx -= dx * k; this.view.cy -= dy * k;
          this.apply();
        }
      });
      const up = e => {
        if (!pointers.delete(e.pointerId)) return;
        if (e.type === 'pointerup' && !multi && moved < 12) this.tap(e.clientX, e.clientY);
      };
      this.svg.addEventListener('pointerup', up);
      this.svg.addEventListener('pointercancel', up);
      this.svg.addEventListener('wheel', e => {
        e.preventDefault();
        this.zoom(e.deltaY > 0 ? 1.18 : 1 / 1.18, e.clientX, e.clientY);
      }, { passive: false });
    }

    tap(px, py) {
      const hit = document.elementFromPoint(px, py);
      const tag = hit && hit.closest('[data-tag]');
      let path = hit && hit.closest('path.country, path.region');
      // A finger near a border or a coast means the area next to it.
      if (this.regionLayer.firstChild && !(path && path.dataset.region)) {
        search: for (const d of [5, 10, 16]) for (let a = 0; a < 8; a++) {
          const near = document.elementFromPoint(px + d * Math.cos(a * Math.PI / 4), py + d * Math.sin(a * Math.PI / 4))?.closest('path.region');
          if (near && this.svg.contains(near)) { path = near; break search; }
        }
      }
      let pin = null, best = 26;
      const r = this.svg.getBoundingClientRect(), k = this.view.w / r.width;
      const [mx, my] = this.toMap(px, py);
      for (const p of this.pins) {
        if (p.node.classList.contains('wrong')) continue; // crossed out: the area under it counts
        const d = Math.hypot(p.x - mx, p.y - my) / k;
        if (d < best) { best = d; pin = p; }
      }
      this.onTap({
        pin: pin ? pin.id : tag && tag.dataset.kind === 'pin' ? tag.dataset.tag : null,
        tag: tag && tag.dataset.kind === 'area' ? tag.dataset.tag : null,
        country: path && path.dataset.country,
        continent: path && path.dataset.continent,
        region: path && path.dataset.region ? +path.dataset.region : null,
        lonlat: unproject(mx, my),
        km: k / 100 * 111, // kilometres per screen pixel, near enough for tolerance checks
      });
    }

    // ---- highlighting ----
    clear() {
      this.svg.removeAttribute('data-mode');
      this.svg.querySelectorAll('.choice,.right,.wrong,.glow,.dim,.active,.visited').forEach(n => n.classList.remove('choice', 'right', 'wrong', 'glow', 'dim', 'active', 'visited'));
      this.regionLayer.textContent = this.tagLayer.textContent = this.pinLayer.textContent = this.fxLayer.textContent = '';
      this.items = [];
      this.pins = [];
    }

    setMode(mode) { this.svg.dataset.mode = this.coast.dataset.mode = mode; }
    continent(name, cls) { this.groups[name].classList.add(cls); }
    country(name, cls, continent) {
      this.svg.querySelectorAll(`path.country[data-country="${name}"]`).forEach(p => {
        if (!continent || p.dataset.continent === continent) p.classList.add(cls);
      });
    }

    // Coloured areas inside one country, so that its cities are easy to tell apart.
    showRegions(country, continent) {
      el('path', { d: window.REGIONS[country].map(r => r.d).join(''), class: 'outline' }, this.regionLayer);
      this.regions = window.REGIONS[country].map((r, i) => el('path', { d: r.d, class: `region c${r.color}`, 'data-region': i, 'data-country': country, 'data-continent': continent }, this.regionLayer));
    }
    region(i, cls) { this.regions[i].classList.add(cls); }
    regionHas(i, cls) { return this.regions[i].classList.contains(cls); }

    item(layer, lon, lat, id, cls, kind) {
      const [x, y] = project(lon, lat);
      const node = el('g', { class: cls, 'data-tag': id, 'data-kind': kind }, layer);
      const item = { id, node, x, y };
      this.items.push(item);
      return item;
    }

    // A name bubble for a continent or country.
    tag(id, [lon, lat], text, cls = '') {
      const item = this.item(this.tagLayer, lon, lat, id, 'tag ' + cls, 'area'), { node } = item;
      const rect = el('rect', { y: -14, height: 28, rx: 14 }, node);
      const t = el('text', { y: 5, 'text-anchor': 'middle' }, node);
      t.textContent = text;
      const w = (t.getComputedTextLength() || text.length * 8) + 22;
      rect.setAttribute('x', -w / 2);
      rect.setAttribute('width', w);
      item.half = w / 2;
      this.apply();
    }

    pin(city, text, showLabel) {
      const item = this.item(this.pinLayer, city.lon, city.lat, city.name, 'pin' + (showLabel ? '' : ' nolabel'), 'pin');
      el('circle', { r: 16, class: 'hit' }, item.node);
      el('circle', { r: 7, class: 'dot' }, item.node);
      const pos = { r: [12, 5, 'start'], l: [-12, 5, 'end'], t: [0, -13, 'middle'], b: [0, 24, 'middle'] }[city.label];
      el('text', { x: pos[0], y: pos[1], 'text-anchor': pos[2] }, item.node).textContent = text;
      item.side = { x: pos[0], y: pos[1], 'text-anchor': pos[2] };
      this.pins.push(item);
      this.apply();
      clearTimeout(this.fit);
      this.fit = setTimeout(() => this.fitLabels(), 200);
    }

    // A small cross where the player tapped, with a name if there is one; and a present on a visited city.
    cross([lon, lat], text) {
      const { node } = this.item(this.fxLayer, lon, lat, 'cross', 'cross', 'fx');
      node.innerHTML = '<path d="M-8 -8L8 8M8 -8L-8 8"/>';
      if (text) el('text', { y: 26, 'text-anchor': 'middle' }, node).textContent = text;
      this.apply();
    }
    present(city, size = 1) {
      const item = this.item(this.pinLayer, city.lon, city.lat, city.name, 'pin gift', 'pin');
      item.node.innerHTML = `<circle r="16" class="hit"/><g transform="scale(${size})">${window.Art.gift()}</g>`;
      this.pins.push(item);
      this.apply();
    }

    // Puts the name of a wrong pick above its dot.
    nameAbove(id) {
      this.items.filter(i => i.id === id).forEach(item => {
        const { node } = item, text = node.querySelector('text');
        item.side = null;
        node.classList.remove('nolabel');
        if (!node.classList.contains('tag')) for (const [k, v] of [['x', 0], ['y', -15], ['text-anchor', 'middle']]) text.setAttribute(k, v);
      });
    }
    // Moves the map just enough to show this item, clear of the edges, the buttons and `bottom` pixels of message.
    reveal(id, bottom) {
      const item = this.items.find(i => i.id === id);
      if (!item) return;
      this.named = [id, bottom];
      const host = this.host.getBoundingClientRect(), r = item.node.getBoundingClientRect(), k = this.view.w / host.width;
      const over = (lo, hi, min, max) => lo < min ? lo - min : hi > max ? Math.max(0, Math.min(hi - max, lo - min)) : 0;
      const dx = over(r.left, r.right, host.left + 8, host.right - 62), dy = over(r.top, r.bottom, host.top + 8, host.bottom - bottom - 8);
      if (dx || dy) { this.moved = true; this.animate({ ...this.view, cx: this.view.cx + dx * k, cy: this.view.cy + dy * k }, 250); }
    }

    mark(id, cls) {
      this.items.filter(i => i.id === id).forEach(i => i.node.classList.add(cls));
    }

    // Santa's sleigh flies in from the north and drops a present on the city.
    deliver(city) {
      const [x, y] = project(city.lon, city.lat);
      const k = this.view.w / this.size()[0];
      const sleigh = { node: el('g', { class: 'sleigh' }, this.fxLayer), x, y };
      sleigh.node.innerHTML = `<g>${window.Art.sleigh()}</g>`;
      const [w, h] = this.size();
      const from = [-w * .5, -h * .4], mid = [-w * .1, -h * .5], to = [-10, -40];
      return new Promise(resolve => {
        const t0 = performance.now(), ms = 1700;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          sleigh.node.remove();
          const gift = this.item(this.fxLayer, city.lon, city.lat, 'gift', 'gift', 'gift');
          gift.node.innerHTML = `<g class="drop">${window.Art.gift()}</g>`;
          this.apply();
          resolve();
        };
        const step = now => {
          if (done) return;
          const p = Math.min(1, (now - t0) / ms), q = 1 - p;
          const sx = q * q * from[0] + 2 * q * p * mid[0] + p * p * to[0];
          const sy = q * q * from[1] + 2 * q * p * mid[1] + p * p * to[1] + Math.sin(p * 18) * 4 * q;
          sleigh.node.setAttribute('transform', `translate(${x + sx * k} ${y + sy * k}) scale(${k})`);
          if (p < 1) requestAnimationFrame(step); else finish();
        };
        requestAnimationFrame(step);
        setTimeout(finish, ms + 400);
      });
    }
  }

  window.WorldMap = WorldMap;
})();
