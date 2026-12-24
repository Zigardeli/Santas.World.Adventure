// Game rules and screens. Geography lives in js/data/, drawing in map.js and art.js.
(function () {
  const AGES = {
    '6-7': { title: 'Little Elf', icon: '🧸', letters: 5, level: 1, young: true },
    '8-9': { title: 'Junior Helper', icon: '🦌', letters: 6, level: 2 },
    '10-12': { title: 'Master Explorer', icon: '🧭', letters: 8, level: 3, extraFacts: true },
  };
  // glowAfter: mistakes before the right answer lights up. initialAfter: mistakes before "starts with…".
  const LEVELS = {
    1: { name: 'Very Easy', about: '2 continents, lots of help', continents: 2, countries: 3, cities: 4, clue: 'easy', initialAfter: 0, glowAfter: 1, labels: true, familiar: 4, mult: 1 },
    2: { name: 'Easy', about: 'A few more places, some help', continents: 4, countries: 4, cities: 6, clue: 'easy', initialAfter: 1, glowAfter: 2, labels: true, familiar: 6, mult: 1.2 },
    3: { name: 'Normal', about: 'All continents, less help', continents: 7, countries: 6, cities: 7, clue: 'hard', initialAfter: 2, glowAfter: 3, labels: true, familiar: 10, mult: 1.5 },
    4: { name: 'Difficult', about: 'Many choices, no names on the map', continents: 7, countries: 9, cities: 99, clue: 'hard', initialAfter: 99, glowAfter: 4, labels: false, familiar: 10, mult: 1.8 },
    5: { name: 'Explorer', about: 'Find everything on the map yourself!', mapOnly: true, clue: 'hard', initialAfter: 99, glowAfter: 5, labels: false, mult: 2 },
  };
  const STEPS = ['continent', 'country', 'city'];
  const PRAISE = ['Great job!', 'Brilliant!', 'You found it!', 'Fantastic!', 'Ho ho ho! Yes!'];
  const CHEER = ['Good try!', 'Nearly!', 'Keep going!', 'You can do it!'];

  const $ = sel => document.querySelector(sel);
  const sample = list => list[Math.floor(Math.random() * list.length)];
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const store = {
    load() { try { return JSON.parse(localStorage.getItem('swa')) || {}; } catch { return {}; } },
    save(data) { try { localStorage.setItem('swa', JSON.stringify(data)); } catch { /* private mode */ } },
  };
  const saved = store.load();
  const prefs = { age: AGES[saved.age] ? saved.age : '8-9', level: LEVELS[saved.level] ? saved.level : 2, sound: saved.sound !== false, best: saved.best || 0 };
  const persist = () => store.save(prefs);

  let map, game, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function show(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screen));
    document.body.classList.toggle('age-young', !!AGES[prefs.age].young);
  }

  // ---------- setup screen ----------
  const levelButtons = () => Object.entries(LEVELS).map(([n, l]) => `
    <button class="level ${+n === +prefs.level ? 'selected' : ''}" data-level="${n}" aria-pressed="${+n === +prefs.level}">
      <span class="stars">${'★'.repeat(+n)}<i>${'★'.repeat(5 - n)}</i></span><b>${l.name}</b><small>${l.about}</small>
    </button>`).join('');

  function renderSetup() {
    $('#ages').innerHTML = Object.entries(AGES).map(([id, a]) => `
      <button class="age ${id === prefs.age ? 'selected' : ''}" data-age="${id}" aria-pressed="${id === prefs.age}">
        <span class="big">${a.icon}</span><b>${id.replace('-', '–')} years</b><small>${a.title} · ${a.letters} letters</small>
      </button>`).join('');
    $('#levels').innerHTML = levelButtons();
    document.body.classList.toggle('age-young', !!AGES[prefs.age].young);
  }

  // ---------- mission ----------
  function pickLetters(count) {
    const piles = Object.keys(window.COUNTRIES).map(c => shuffle(window.LETTERS.filter(l => l.country === c)));
    const out = [];
    let order = shuffle(piles);
    while (out.length < count && piles.some(p => p.length)) {
      for (const pile of order) if (pile.length && out.length < count) out.push(pile.pop());
    }
    return out;
  }

  function startMission() {
    stopTimers();
    closeOverlay();
    game = { letters: pickLetters(AGES[prefs.age].letters), index: 0, score: 0, stars: 0, correct: 0, wrong: 0, delivered: [] };
    show('game');
    map ||= new window.WorldMap($('#map'), onMapTap);
    startLetter();
  }

  function startLetter() {
    Object.assign(game, { step: 0, letterWrong: 0, letterScore: 0 });
    startStep();
    const card = $('#letter');
    card.classList.remove('arrive');
    void card.offsetWidth;
    card.classList.add('arrive');
    $('#panel').scrollTop = 0;
  }

  const letter = () => game.letters[game.index];
  const stepName = () => STEPS[game.step];
  const answer = () => ({ continent: window.COUNTRIES[letter().country].continent, country: letter().country, city: letter().city })[stepName()];
  const cityData = (country, name) => window.COUNTRIES[country].cities.find(c => c.name === name);

  function startStep() {
    Object.assign(game, { stepWrong: 0, tried: new Set(), locked: false });
    buildChoices();
    renderStep();
    say('', '');
  }

  function buildChoices() {
    const level = LEVELS[prefs.level], right = answer(), country = window.COUNTRIES[letter().country];
    const around = (pool, n) => shuffle([right, ...shuffle(pool.filter(x => x !== right)).slice(0, n - 1)]);
    if (level.mapOnly) game.choices = null;
    else if (stepName() === 'continent') {
      const all = Object.keys(window.CONTINENTS);
      // With only two choices, avoid Antarctica: it gives the answer away.
      game.choices = level.continents >= all.length ? all : around(all.filter(c => c !== 'Antarctica'), level.continents);
    } else if (stepName() === 'country') {
      game.choices = around(window.OTHER_COUNTRIES[country.continent].slice(0, level.familiar), level.countries);
    } else {
      game.choices = around(country.cities.map(c => c.name), level.cities);
    }
  }

  // Draw the current step: letter panel and map.
  function renderStep() {
    const level = LEVELS[prefs.level], l = letter(), step = stepName(), country = window.COUNTRIES[l.country];
    const slots = [country.continent, l.country, l.city];
    $('#letter').innerHTML = `
      <div class="stamp">🎅<small>North Pole</small></div>
      <p class="dear">Dear Santa,</p>
      <p>My name is <b>${l.child}</b>. ${l.message}</p>
      <p class="love">Love, <b>${l.child}</b></p>
      <ol class="address">${STEPS.map((s, i) => `
        <li class="${i < game.step ? 'done' : i === game.step ? 'now' : ''}"><small>${s}</small><b>${i < game.step ? slots[i] : '?'}</b></li>`).join('')}
      </ol>`;

    const clue = step === 'continent' ? country.continentClue : step === 'country' ? country.clue : cityData(l.country, l.city).clue;
    const initial = game.stepWrong >= level.initialAfter ? `<em>It starts with the letter <b>${answer()[0]}</b>.</em>` : '';
    $('#clue').innerHTML = `<span class="tag-label">🔎 Magic clue</span><p>“${clue[level.clue]}”</p>${initial}`;

    const young = AGES[prefs.age].young;
    const where = level.mapOnly ? (step === 'city' ? 'Tap the right golden dot!' : 'Tap it on the map!') : 'Press a button or tap the map.';
    $('#ask').innerHTML = young
      ? `<b>Step ${game.step + 1}:</b> Find the ${step}! <span>${where}</span>`
      : `<b>Step ${game.step + 1} of 3:</b> ${step === 'continent' ? `Which continent does ${l.child} live on?` : step === 'country' ? `Which country in ${country.continent}?` : `Which city in ${l.country}?`} <span>${where}</span>`;

    $('#choices').innerHTML = (game.choices || []).map(name => `
      <button class="choice-btn" data-choice="${name}" ${game.tried.has(name) ? 'disabled' : ''}>
        ${step === 'continent' ? `<span class="swatch" style="background:${window.CONTINENTS[name].color}">${window.CONTINENTS[name].icon}</span>` : ''}${name}
      </button>`).join('');

    drawMap();
    updateHud();
    if (game.stepWrong >= level.glowAfter) glow();
  }

  function drawMap() {
    const level = LEVELS[prefs.level], l = letter(), step = stepName(), country = window.COUNTRIES[l.country];
    map.clear();
    map.setMode(step);
    if (step === 'continent') {
      for (const name of Object.keys(window.CONTINENTS)) {
        if (game.choices && !game.choices.includes(name)) map.continent(name, 'dim');
        else if (game.choices) map.continent(name, 'choice');
        if (game.choices && level.labels) map.tag(name, window.CONTINENTS[name].at, name);
      }
      map.fly([-168, -70, 180, 78]);
    } else if (step === 'country') {
      for (const name of Object.keys(window.CONTINENTS)) map.continent(name, name === country.continent ? 'active' : 'dim');
      for (const name of game.choices || []) {
        map.country(name, 'choice', country.continent);
        if (level.labels) map.tag(name, window.WORLD_MAP.find(c => c.name === name).at, name);
      }
      map.fly(window.CONTINENTS[country.continent].bbox);
    } else {
      for (const name of Object.keys(window.CONTINENTS)) map.continent(name, name === country.continent ? 'active' : 'dim');
      map.country(l.country, 'choice');
      const names = game.choices || country.cities.map(c => c.name);
      names.forEach(n => map.pin(cityData(l.country, n), level.labels));
      map.fly(country.bbox);
    }
    for (const name of game.tried) markOnMap(name, 'wrong');
  }

  function markOnMap(name, cls) {
    const step = stepName();
    if (step === 'continent') map.continent(name, cls);
    else if (step === 'country') map.country(name, cls, window.COUNTRIES[letter().country].continent);
    map.mark(name, cls);
  }

  function glow() {
    markOnMap(answer(), 'glow');
    const btn = document.querySelector(`[data-choice="${answer()}"]`);
    if (btn) btn.classList.add('glow');
  }

  function say(html, kind) {
    const box = $('#say');
    box.className = kind ? 'show ' + kind : '';
    box.innerHTML = html ? `<div class="face">${window.Art.santa('head')}</div><p>${html}</p>` : '';
  }

  function onMapTap(info) {
    if (!game || game.locked) return;
    const step = stepName(), choices = game.choices;
    if (step === 'city') {
      if (info.pin) return pick(info.pin);
      return say('Tap one of the <b>golden dots</b>. You can zoom in with ➕.', 'info');
    }
    const name = step === 'continent' ? (info.tag || info.continent) : (info.tag || info.country);
    if (!name) return;
    if (step === 'country') {
      const continent = window.COUNTRIES[letter().country].continent;
      if (!info.tag && info.continent !== continent) return say(`That's in ${info.continent}. We are exploring <b>${continent}</b> now!`, 'info');
    }
    if (choices && !choices.includes(name)) return say(`That's <b>${name}</b>. Choose one of the bright ${step === 'country' ? 'countries' : 'places'}!`, 'info');
    pick(name);
  }

  // Compass direction from one [lon, lat] to another, as seen on the map.
  function direction(from, to) {
    const dx = (to[0] - from[0]) * Math.cos((from[1] + to[1]) / 2 * Math.PI / 180), dy = to[1] - from[1];
    const i = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
    return [
      ['east', 'right ➡️'], ['north-east', 'up and right ↗️'], ['north', 'up ⬆️'], ['north-west', 'up and left ↖️'],
      ['west', 'left ⬅️'], ['south-west', 'down and left ↙️'], ['south', 'down ⬇️'], ['south-east', 'down and right ↘️'],
    ][i];
  }

  function position(step, name) {
    if (step === 'continent') return window.CONTINENTS[name].at;
    if (step === 'country') return window.WORLD_MAP.find(c => c.name === name).at;
    const c = cityData(letter().country, name);
    return [c.lon, c.lat];
  }

  function hint(picked) {
    const step = stepName(), right = answer();
    const from = position(step, picked), to = position(step, right);
    if (right === 'Antarctica') from[0] = to[0];
    const [compass, plain] = direction(from, to);
    const where = AGES[prefs.age].young ? `Look <b>${plain}</b> from there.` : `Look <b>${compass}</b> of ${picked}.`;
    return `${sample(CHEER)} That's <b>${picked}</b>. ${where}`;
  }

  function pick(name) {
    if (!game || game.locked || game.tried.has(name)) return;
    const level = LEVELS[prefs.level], step = stepName(), right = answer();
    if (name !== right) {
      game.tried.add(name);
      game.stepWrong++;
      game.letterWrong++;
      game.wrong++;
      window.Sound.play('wrong');
      const text = hint(name);
      const tries = game.stepWrong;
      renderChoiceState();
      markOnMap(name, 'wrong');
      say(text, 'no');
      if (tries === level.initialAfter) renderStep();
      else if (tries >= level.glowAfter) glow();
      return;
    }
    game.locked = true;
    game.correct++;
    const points = Math.round([100, 60, 30][Math.min(game.stepWrong, 2)] * level.mult);
    game.score += points;
    game.letterScore += points;
    window.Sound.play('right');
    markOnMap(name, 'right');
    const btn = document.querySelector(`[data-choice="${name}"]`);
    if (btn) btn.classList.add('right');
    const fact = step === 'continent' ? window.CONTINENTS[name].fact : step === 'country' ? window.COUNTRIES[name].fact : '';
    say(`<b>${sample(PRAISE)}</b> ${name}, +${points} points. ${fact}`, 'yes');
    updateHud();
    if (step === 'city') deliver();
    else later(() => { game.step++; startStep(); }, 1900);
  }

  // Refresh buttons without redrawing the map (which would reset the child's zoom).
  function renderChoiceState() {
    document.querySelectorAll('[data-choice]').forEach(b => { b.disabled = game.tried.has(b.dataset.choice); });
    updateHud();
  }

  async function deliver() {
    const l = letter(), city = cityData(l.country, l.city), mission = game;
    const stars = game.letterWrong === 0 ? 3 : game.letterWrong <= 2 ? 2 : 1;
    later(async () => {
      say('', '');
      window.Sound.play('deliver');
      await map.deliver(city);
      if (mission !== game) return;
      game.stars += stars;
      game.delivered.push({ child: l.child, city: l.city, stars });
      updateHud();
      later(() => showDelivery(l, city, stars), 600);
    }, 700);
  }

  function updateHud() {
    const n = game.letters.length, done = game.delivered.length;
    $('#h-letter').textContent = `${Math.min(game.index + 1, n)}/${n}`;
    $('#h-gifts').textContent = done;
    $('#h-right').textContent = game.correct;
    $('#h-wrong').textContent = game.wrong;
    $('#h-score').textContent = game.score;
    $('#h-level').innerHTML = `<span class="long">Level </span>${prefs.level}`;
    const pct = Math.round(100 * (done * 3 + (game.delivered.length > game.index ? 0 : game.step)) / (n * 3));
    $('#bar-fill').style.width = pct + '%';
    $('#bar').setAttribute('aria-valuenow', pct);
  }

  // ---------- overlays ----------
  function openOverlay(html, cls) {
    const o = $('#overlay');
    o.className = 'show ' + cls;
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    const b = o.querySelector('[data-primary]');
    if (b) b.focus({ preventScroll: true });
  }
  function closeOverlay() { $('#overlay').className = ''; $('#overlay').innerHTML = ''; }

  function confetti() {
    const colors = ['#ffd34e', '#ff5964', '#57d98b', '#62b7ff', '#fff'];
    return `<div class="confetti">${Array.from({ length: 40 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 1.5}s"></i>`).join('')}</div>`;
  }

  function showDelivery(l, city, stars) {
    const last = game.index === game.letters.length - 1;
    openOverlay(`${confetti()}
      <div class="hero">${window.Art.santa()}</div>
      <h2>Present delivered to ${l.child}! 🎁</h2>
      <div class="earned" aria-label="${stars} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
      <p class="points">+${game.letterScore} points</p>
      <div class="fact"><b>Did you know?</b> ${city.fact}${AGES[prefs.age].extraFacts ? ' ' + city.more : ''}</div>
      <button class="btn primary" data-act="next" data-primary>${last ? 'Finish the mission 🏁' : 'Next letter ✉️'}</button>`, 'delivery');
  }

  function showFinal() {
    const best = prefs.best;
    prefs.best = Math.max(best, game.score);
    persist();
    window.Sound.play('win');
    const stat = (icon, value, label) => `<li><span>${icon}</span><b>${value}</b><small>${label}</small></li>`;
    $('#final-content').innerHTML = `
      <div class="hero cheer">${window.Art.santa()}</div>
      <h1>Mission completed!</h1>
      <p class="lead">Ho ho ho! Every present has arrived. Christmas is saved, thanks to you!</p>
      <ul class="stats">
        ${stat('✉️', `${game.delivered.length}/${game.letters.length}`, 'Letters')}
        ${stat('🎁', game.delivered.length, 'Presents')}
        ${stat('✅', game.correct, 'Correct')}
        ${stat('🙈', game.wrong, 'Incorrect')}
        ${stat('⭐', `${game.stars}/${game.letters.length * 3}`, 'Stars')}
        ${stat('🏆', game.score, game.score > best ? 'New best score!' : `Score · best ${prefs.best}`)}
      </ul>
      <ul class="trips">${game.delivered.map(d => `<li>${d.child} · ${d.city} <span>${'★'.repeat(d.stars)}</span></li>`).join('')}</ul>
      <div class="row">
        <button class="btn primary" data-act="again">Play again 🎄</button>
        <button class="btn" data-act="setup">Change age or level</button>
      </div>`;
    $('#final-confetti').innerHTML = confetti();
    show('final');
    $('#final').scrollTop = 0;
  }

  const ACTIONS = {
    start: () => { renderSetup(); show('setup'); },
    title: () => { closeOverlay(); show('title'); },
    setup: () => { renderSetup(); show('setup'); },
    play: startMission,
    again: startMission,
    next: () => {
      closeOverlay();
      game.index++;
      if (game.index >= game.letters.length) { game.index--; showFinal(); } else startLetter();
    },
    home: () => openOverlay(`<h2>Leave this mission?</h2><p>Your deliveries so far will be lost.</p>
      <div class="row"><button class="btn primary" data-act="close" data-primary>Keep playing</button><button class="btn" data-act="leave">Leave</button></div>`, 'modal'),
    leave: () => { stopTimers(); game = null; ACTIONS.title(); },
    levels: () => openOverlay(`<h2>Choose your level</h2><div class="levels">${levelButtons()}</div>
      <button class="btn" data-act="close" data-primary>Back to the map</button>`, 'modal'),
    close: closeOverlay,
    sound: () => { prefs.sound = window.Sound.enabled = !prefs.sound; persist(); paintSound(); },
    zoomin: () => map.zoom(1 / 1.5),
    zoomout: () => map.zoom(1.5),
    recentre: () => map.fly(map.target, 600),
  };

  function paintSound() {
    document.querySelectorAll('[data-act="sound"]').forEach(b => {
      b.textContent = prefs.sound ? '🔊' : '🔇';
      b.setAttribute('aria-label', prefs.sound ? 'Sound on' : 'Sound off');
    });
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    const { act, age, level, choice } = t.dataset;
    if (choice) return pick(choice);
    if (!act || !['zoomin', 'zoomout', 'recentre'].includes(act)) window.Sound.play('click');
    if (age) {
      prefs.age = age;
      prefs.level = AGES[age].level;
      persist();
      renderSetup();
    } else if (level) {
      prefs.level = +level;
      persist();
      if ($('#setup').classList.contains('active')) return renderSetup();
      closeOverlay();
      // Apply the new level straight away, unless an answer is already being celebrated.
      if (game && !game.locked) { buildChoices(); renderStep(); say(`Now playing <b>Level ${level}: ${LEVELS[level].name}</b>.`, 'info'); }
      else updateHud();
    } else if (ACTIONS[act]) ACTIONS[act]();
  });

  window.Sound.enabled = prefs.sound;
  $('#title-scene').innerHTML = window.Art.scene();
  $('#title-santa').innerHTML = window.Art.santa();
  document.querySelectorAll('.snow').forEach(s => {
    s.innerHTML = Array.from({ length: 45 }, () => {
      const size = 3 + Math.random() * 6;
      return `<i style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 16}s"></i>`;
    }).join('');
  });
  paintSound();
  renderSetup();

  // Read-only hook used by the automated playthrough in tests/.
  window.__game = { get state() { return game; }, get map() { return map; }, get answer() { return answer(); }, position };
})();
