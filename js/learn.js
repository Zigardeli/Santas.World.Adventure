// "Step by step": start with a few cities, repeat them, and unlock more as mistakes become fewer.
// The rules only; screens are in game.js. `state` = { open: unlocked cities in order, streak: clean answers in a row, recent }.
(function () {
  const START = 4;  // cities at the beginning, and never fewer
  const KNOWN = 2;  // letters in a row without a mistake that make a city "known"
  const REVIEW = .25; // share of letters that go back to known cities
  const RECENT = 4, BAD = 3; // this many bad letters among the recent ones lock the newest cities again
  const stepSize = n => Math.max(2, Math.round(n / 8));

  // Every city of the chosen countries (null: the whole world), in the order they are unlocked.
  const all = places => window.LETTERS.filter(l => !places || places.includes(l.country)).map(l => l.city);

  function load(saved) {
    const real = new Set(all(null)), s = saved && typeof saved === 'object' ? saved : {};
    return {
      open: Array.isArray(s.open) ? [...new Set(s.open.filter(c => real.has(c)))] : [],
      streak: Object.fromEntries(Object.entries(s.streak || {}).filter(([c, n]) => real.has(c) && n >= 0)),
      recent: Array.isArray(s.recent) ? s.recent.slice(-RECENT) : [],
    };
  }

  // The unlocked cities among the chosen countries.
  function open(state, places) {
    const pool = all(places), list = state.open.filter(c => pool.includes(c));
    for (const c of pool) if (list.length < START && !list.includes(c)) { list.push(c); state.open.push(c); }
    return list;
  }

  // The next city: mostly the least known ones, now and then a known one to remember it. Never one of the last two.
  function next(state, places, last = []) {
    const list = open(state, places), free = list.filter(c => !last.slice(list.length > 3 ? -2 : -1).includes(c));
    const known = free.filter(c => state.streak[c] >= KNOWN), lowest = Math.min(...free.map(c => state.streak[c] || 0));
    const review = known.length && (known.length === free.length || list.length > START && Math.random() < REVIEW);
    const pool = review ? known : free.filter(c => (state.streak[c] || 0) === lowest);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Clean letters still needed before new cities open; 0 when all are open.
  function left(state, places) {
    const list = open(state, places);
    return list.length === all(places).length ? 0 : list.reduce((s, c) => s + Math.max(0, KNOWN - (state.streak[c] || 0)), 0);
  }

  // After a letter. Returns the cities that were unlocked or locked by it.
  function record(state, places, city, mistakes) {
    const first = !(city in state.streak), bad = mistakes >= 2;
    state.streak[city] = mistakes === 0 ? Math.min(9, (state.streak[city] || 0) + 1) : bad ? 0 : state.streak[city] || 0;
    // Mistakes with a city never seen before are no step back.
    state.recent = [...state.recent, bad && !first ? 1 : 0].slice(-RECENT);
    const list = open(state, places), n = stepSize(list.length);
    let opened = [], closed = [];
    if (list.every(c => state.streak[c] >= KNOWN)) {
      opened = all(places).filter(c => !list.includes(c)).slice(0, n);
      state.open.push(...opened);
    } else if (state.recent.reduce((a, b) => a + b, 0) >= BAD) {
      closed = list.slice(Math.max(START, list.length - n));
      state.open = state.open.filter(c => !closed.includes(c));
      for (const c of closed) state.streak[c] = 0;
      state.recent = [];
    }
    if (opened.length) state.recent = [];
    return { opened, closed };
  }

  window.Learn = { load, all, open, next, left, record, START };
})();
