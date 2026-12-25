// Game rules and screens. Geography and texts live in js/data/ and js/i18n.js, drawing in map.js and art.js.
(function () {
  const I = window.I18N, { t, pick: L } = I;
  const AGES = {
    '6-7': { title: 'age1', icon: '🧸', letters: 5, level: 1, young: true },
    '8-9': { title: 'age2', icon: '🦌', letters: 6, level: 2 },
    '10-12': { title: 'age3', icon: '🧭', letters: 8, level: 3, extraFacts: true },
  };
  // clue: 0 easy, 1 hard. glowAfter: mistakes before the answer lights up. initialAfter: mistakes before "starts with…".
  // Mystery map: reach = accepted distance as a share of the country's size, dotsAfter = misses before city dots appear.
  const LEVELS = {
    1: { continents: 2, countries: 3, cities: 4, clue: 0, initialAfter: 0, glowAfter: 1, labels: true, familiar: 5, mult: 1, reach: .13, dotsAfter: 1 },
    2: { continents: 4, countries: 4, cities: 6, clue: 0, initialAfter: 1, glowAfter: 2, labels: true, familiar: 7, mult: 1.2, reach: .1, dotsAfter: 2 },
    3: { continents: 7, countries: 6, cities: 7, clue: 1, initialAfter: 2, glowAfter: 3, labels: true, familiar: 11, mult: 1.5, reach: .08, dotsAfter: 3 },
    4: { continents: 7, countries: 9, cities: 99, clue: 1, initialAfter: 99, glowAfter: 4, labels: false, familiar: 11, mult: 1.8, reach: .06, dotsAfter: 4 },
    5: { mapOnly: true, clue: 1, initialAfter: 99, glowAfter: 5, labels: false, mult: 2, reach: .045, dotsAfter: 5 },
  };
  const NO_HELP = 20; // extra points (times the level) for reading the letter and answering without the tip
  const STEPS = ['continent', 'country', 'city'];
  const KEEP_SOUND = ['zoomin', 'zoomout', 'recentre', 'maplook'];

  const $ = sel => document.querySelector(sel);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const sample = list => list[Math.floor(Math.random() * list.length)];
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const cityData = (country, name) => window.COUNTRIES[country].cities.find(c => c.name === name);
  const shape = name => window.WORLD_MAP.find(c => c.name === name);
  const flag = name => window.FLAGS[name] ? `<img class="flag" src="${window.FLAGS[name]}" alt="">` : '';

  // ---------- saved data ----------
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, v) { try { if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); } catch { /* storage blocked */ } },
  };
  const saved = store.get('swa') || {};
  const prefs = {
    lang: I.LANGS[saved.lang] ? saved.lang : I.detect(),
    age: AGES[saved.age] ? saved.age : '8-9',
    level: LEVELS[saved.level] ? saved.level : 2,
    mode: saved.mode === 'blind' ? 'blind' : 'clues',
    practice: !!saved.practice,
    some: !!saved.some, // play only with the countries in `places`
    places: Array.isArray(saved.places) ? saved.places.filter(n => window.COUNTRIES[n]) : [],
    learn: !!saved.learn, // step by step
    learnt: window.Learn.load(saved.learnt),
    real: !!saved.real,
    sound: saved.sound !== false,
    music: saved.music !== false,
    best: saved.best || 0,
    visited: Array.isArray(saved.visited) ? saved.visited : [],
  };
  const persist = () => store.set('swa', prefs);
  I.lang = prefs.lang;

  let map, album, game, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const saveMission = () => store.set('swa-mission', { ...game, locked: false });
  function savedMission() {
    const m = store.get('swa-mission');
    const ok = m && Array.isArray(m.letters) && Array.isArray(m.delivered) && m.letters[m.index]
      && (!m.places || Array.isArray(m.places) && m.places.every(n => window.COUNTRIES[n]))
      && m.letters.every(l => window.COUNTRIES[l.country] && cityData(l.country, l.city)?.clue && window.MESSAGES[l.message]);
    return ok ? m : null;
  }

  // ---------- shared pieces ----------
  const active = () => document.querySelector('.screen.active').id;
  const langPills = () => `<div class="langs" role="group" aria-label="${t('language')}">${Object.entries(I.LANGS).map(([id, l]) =>
    `<button data-lang="${id}" class="${id === I.lang ? 'on' : ''}" aria-pressed="${id === I.lang}" lang="${id}">${l.label}</button>`).join('')}</div>`;
  const levelButtons = (mode = prefs.mode) => Object.keys(LEVELS).map(n => `
    <button class="level ${+n === prefs.level ? 'selected' : ''}" data-level="${n}" aria-pressed="${+n === prefs.level}">
      <span class="stars">${'★'.repeat(+n)}<i>${'★'.repeat(5 - n)}</i></span><b>${t('l' + n)}</b><small>${t((mode === 'blind' ? 'b' : 'c') + n)}</small>
    </button>`).join('');

  function show(screen) {
    window.Reader.stop();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screen));
    render();
  }

  // Re-draws whatever is on screen, e.g. after a language change.
  function render() {
    document.body.classList.toggle('age-young', !!AGES[prefs.age].young);
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach(n => { n.setAttribute('aria-label', t(n.dataset.i18nLabel)); n.title = t(n.dataset.i18nLabel); });
    document.querySelectorAll('[data-langs]').forEach(n => { n.innerHTML = langPills(); });
    document.querySelectorAll('[data-act="sound"]').forEach(b => { b.textContent = prefs.sound ? '🔊' : '🔇'; b.setAttribute('aria-pressed', prefs.sound); });
    renderMusic();
    document.title = `${t('logo1')} ${t('logo2')}`;
    const screen = active();
    if (screen === 'title') $('#resume').hidden = !savedMission();
    if (screen === 'setup') renderSetup();
    renderMapButton();
    if (screen === 'game' && game && !game.locked) renderStep();
    if (screen === 'album') renderAlbum();
  }

  // 🔇 silences everything, 🎵 only the music.
  function renderMusic() {
    document.querySelectorAll('[data-act="music"]').forEach(b => { b.classList.toggle('selected', prefs.music); b.setAttribute('aria-checked', prefs.music); });
  }
  const applyMusic = () => prefs.sound && prefs.music ? window.Music.play() : window.Music.stop();

  function renderSetup() {
    $('#ages').innerHTML = Object.entries(AGES).map(([id, a]) => `
      <button class="age ${id === prefs.age ? 'selected' : ''}" data-age="${id}" aria-pressed="${id === prefs.age}">
        <span class="big">${a.icon}</span><b>${t('years', { n: id.replace('-', '–') })}</b><small>${t(a.title)}<br>${t('letters', { n: a.letters })}</small>
      </button>`).join('');
    const mode = (id, icon, name) => `<button class="mode ${prefs.mode === id ? 'selected' : ''}" data-mode-id="${id}" aria-pressed="${prefs.mode === id}">
      <span class="big">${icon}</span><span><b>${t(name)}</b><small>${t(name + 'About')}</small></span></button>`;
    $('#modes').innerHTML = mode('clues', '💌', 'modeClues') + mode('blind', '🗺️', 'modeBlind')
      + `<button class="mode toggle ${prefs.practice ? 'selected' : ''}" data-act="practice" role="switch" aria-checked="${prefs.practice}">
        <i class="switch"></i><span><b>${t('practice')}</b><small>${t('practiceAbout')}</small></span></button>`;
    $('#levels').innerHTML = levelButtons();
    renderAreas();
  }

  // Whole world or chosen countries: on the setup screen and in the settings during a game.
  function renderAreas() {
    if (prefs.some && !prefs.places.length) prefs.places = [I.lang === 'el' ? 'Greece' : 'United Kingdom'];
    const area = (some, icon, name) => `<button class="mode ${prefs.some === some ? 'selected' : ''}" data-some="${+some}" aria-pressed="${prefs.some === some}"><span class="big">${icon}</span><span><b>${t(name)}</b><small>${t(name + 'About')}</small></span></button>`;
    const chip = (on, data, text) => `<button class="place ${on ? 'selected' : ''}" ${data} aria-pressed="${on}">${text}</button>`;
    const list = !prefs.some ? '' : '<div class="places">' + continentsOf(Object.keys(window.COUNTRIES)).map(c => {
      const here = Object.keys(window.COUNTRIES).filter(n => window.COUNTRIES[n].continent === c);
      return `<div class="place-row">${chip(here.every(n => prefs.places.includes(n)), `data-place-group="${c}"`, `${window.CONTINENTS[c].icon} <b>${I.continent(c)}</b>`)}${here.map(n =>
        chip(prefs.places.includes(n), `data-place="${n}"`, `${flag(n)} ${I.country(n)}`)).join('')}</div>`;
    }).join('') + `<p>${t('placesCount', { n: prefs.places.length, cities: window.LETTERS.filter(l => prefs.places.includes(l.country)).length })} ${t('placesHint')}</p></div>`;
    document.querySelectorAll('[data-areas]').forEach(n => { n.innerHTML = `<div class="modes areas">${area(false, '🌍', 'allWorld') + area(true, '🎒', 'someWorld')}</div>${list}
      <button class="mode toggle learn ${prefs.learn ? 'selected' : ''}" data-act="learn" role="switch" aria-checked="${prefs.learn}">
        <i class="switch"></i><span><b>${t('learn')}</b><small>${t('learnAbout')}</small></span>${prefs.learn ? `<b class="count">🔓 ${unlocked(chosen())}</b>` : ''}</button>`; });
  }
  const chosen = () => prefs.some ? prefs.places : null;
  const unlocked = places => `${window.Learn.open(prefs.learnt, places).length}/${window.Learn.all(places).length}`;

  // Choose or drop countries; at least one always stays.
  function togglePlaces(names) {
    const all = names.every(n => prefs.places.includes(n)), rest = prefs.places.filter(n => !names.includes(n));
    if (all && !rest.length) return;
    prefs.places = all ? rest : [...rest, ...names];
    persist();
    renderAreas();
  }

  // ---------- mission ----------
  // Step by step: a letter from an unlocked city.
  function learnLetter(places, last) {
    const city = window.Learn.next(prefs.learnt, places, last);
    return { ...window.LETTERS.find(l => l.city === city), message: Math.floor(Math.random() * window.MESSAGES.length) };
  }

  // One letter per continent in turn (or per country, when all are on one continent): cities not visited yet first, and in the easy levels the best known ones.
  function pickLetters(count, used = []) {
    if (prefs.learn) {
      const out = [];
      while (out.length < count) out.push(learnLetter(chosen(), [...used, ...out.map(l => l.city)]));
      return out;
    }
    const wait = l => (prefs.visited.includes(l.city) ? 2 : 0) + (l.far && prefs.level <= 2 ? 1 : 0);
    const letters = window.LETTERS.filter(l => (!prefs.some || prefs.places.includes(l.country)) && !used.includes(l.city));
    const group = continentsOf(letters.map(l => l.country)).length > 1 ? l => window.COUNTRIES[l.country].continent : l => l.country;
    const piles = shuffle([...new Set(letters.map(group))])
      .map(c => shuffle(letters.filter(l => group(l) === c)).sort((a, b) => wait(b) - wait(a)));
    const out = [];
    count = Math.min(count, letters.length);
    while (out.length < count) for (const pile of piles) if (pile.length && out.length < count) out.push(pile.pop());
    const messages = shuffle(window.MESSAGES.map((_, i) => i));
    return out.map((l, i) => ({ ...l, message: messages[i % messages.length] }));
  }

  function enterGame() {
    stopTimers();
    closeOverlay();
    show('game');
    map ||= new window.WorldMap($('#map'), onMapTap);
  }

  function startMission() {
    game = null;
    enterGame();
    game = { mode: prefs.mode, practice: prefs.practice, letters: pickLetters(AGES[prefs.age].letters), places: chosen(), learn: prefs.learn, size: AGES[prefs.age].letters, index: 0, score: 0, stars: 0, solo: 0, correct: 0, wrong: 0, delivered: [] };
    startLetter();
  }

  function continueMission() {
    const m = savedMission();
    if (!m) return;
    game = null;
    enterGame();
    game = m;
    // Saved between a delivery and the next letter: move on.
    if (game.delivered.length > game.index) return nextLetter();
    arrive();
    prepareStep(m);
  }

  function startLetter() {
    Object.assign(game, { step: asked()[0], stepWrong: 0, letterWrong: 0, letterScore: 0, revealed: false, shown: false, lesson: null });
    arrive();
    prepareStep();
  }

  function nextLetter() {
    if (game.index + 1 >= game.letters.length) return showFinal();
    game.index++;
    // Chosen only now, because the last letter may have unlocked new cities.
    if (game.learn) game.letters[game.index] = learnLetter(game.places, game.letters.slice(0, game.index).map(l => l.city));
    startLetter();
  }

  // Other countries chosen in the middle of a game: score and presents stay, the letters still to come change.
  function applyPlaces() {
    const places = chosen(), same = JSON.stringify(places) === JSON.stringify(game?.places || null);
    if (!game || same && !!game.learn === prefs.learn) return;
    Object.assign(game, { places, learn: prefs.learn });
    // The open letter stays if its country is still in the game, or if its answer is being celebrated.
    const stays = game.locked || !places || places.includes(letter().country), keep = game.index + (stays ? 1 : 0);
    const before = game.letters.slice(0, keep), more = pickLetters((game.size || game.letters.length) - keep, before.map(l => l.city));
    game.letters = [...before, ...(more.length || stays ? more : pickLetters(1))];
    if (game.locked || same) { updateHud(); return saveMission(); }
    if (!stays) startLetter();
    else if (asked().includes(game.step)) prepareStep({ tried: game.tried, misses: game.misses, tip: game.tip });
    else {
      Object.assign(game, { step: asked().find(s => s > game.step), stepWrong: 0, revealed: false });
      prepareStep();
    }
    say(t('placesNow', { places: !places ? t('allWorld') : places.length < 4 ? places.map(I.country).join(', ') : t('placesCount', { n: places.length, cities: window.LETTERS.filter(l => places.includes(l.country)).length }) }), 'info');
  }

  function arrive() {
    const card = $('#letter');
    card.classList.remove('arrive');
    void card.offsetWidth;
    card.classList.add('arrive');
    $('#panel').scrollTop = 0;
  }

  const letter = () => game.letters[game.index];
  const stepName = () => STEPS[game.step];
  // With a few chosen countries, only these are offered, and a step with a single possible answer is not asked.
  const continentsOf = names => Object.keys(window.CONTINENTS).filter(c => names.some(n => window.COUNTRIES[n].continent === c));
  const chosenIn = c => game.places.filter(n => window.COUNTRIES[n].continent === c);
  const asked = (l = letter()) => [0, 1, 2].filter(s => !game.places || s === 2 || (s === 0 ? continentsOf(game.places) : chosenIn(window.COUNTRIES[l.country].continent)).length > 1);
  const blind = () => game.mode === 'blind';
  const country = () => window.COUNTRIES[letter().country];
  const answer = () => [country().continent, letter().country, letter().city][game.step];
  const label = (step, name) => step === 'continent' ? I.continent(name) : step === 'country' ? I.country(name) : I.city(cityData(letter().country, name));

  // `from`: a saved mission, to carry on with the same choices and wrong picks.
  function prepareStep(from = {}) {
    const { tried, misses, tip, choices } = from, step = stepName();
    const real = n => step === 'continent' ? window.CONTINENTS[n] : step === 'country' ? shape(n) : cityData(letter().country, n);
    const names = list => Array.isArray(list) ? list.filter(real) : [];
    Object.assign(game, { tried: names(tried), misses: Array.isArray(misses) ? misses.filter(m => window.REGIONS[letter().country][m.region]) : [], tip: !!tip, locked: false });
    say('');
    buildChoices();
    if (game.choices && names(choices).includes(answer())) game.choices = names(choices);
    renderStep();
    saveMission();
  }

  function buildChoices() {
    const level = LEVELS[prefs.level], right = answer(), step = stepName();
    const around = (pool, n) => shuffle([right, ...shuffle(pool.filter(x => x !== right)).slice(0, n - 1)]);
    if (blind() || level.mapOnly) game.choices = null;
    else if (game.places && step !== 'city') game.choices = around(step === 'continent' ? continentsOf(game.places) : chosenIn(country().continent), step === 'continent' ? level.continents : level.countries);
    else if (step === 'continent') {
      const all = Object.keys(window.CONTINENTS);
      // Antarctica gives the answer away when there are only a few choices.
      game.choices = level.continents >= all.length ? all : around(all.filter(c => c !== 'Antarctica'), level.continents);
    } else if (step === 'country') game.choices = around(window.OTHER_COUNTRIES[country().continent].slice(0, level.familiar), level.countries);
    else {
      const names = country().cities.map(c => c.name), known = game.learn ? window.Learn.open(prefs.learnt, game.places).filter(n => names.includes(n) && n !== right) : [];
      // Step by step: unlocked cities first among the choices, then others.
      game.choices = shuffle([right, ...[...shuffle(known), ...shuffle(names.filter(n => n !== right && !known.includes(n)))].slice(0, level.cities - 1)]);
    }
  }

  // Draw the current step: letter panel and map.
  function renderStep() {
    const level = LEVELS[prefs.level], l = letter(), step = stepName(), c = country(), child = L(l.child);
    const names = [I.continent(c.continent), I.country(l.country), I.city(cityData(l.country, l.city))];
    $('#letter').innerHTML = `
      <div class="stamp">${window.Art.santa('head')}<small>${t('northPole')}</small></div>
      <p class="dear">${t('dear')}</p>
      <p class="words">${t('name', { child })} ${letterLines().map((x, i) => `<span class="line ${i < game.step ? 'found' : ''}" data-line="${i}">${x}</span>`)[blind() ? 'reverse' : 'slice']().join(' ')} <span class="chat">${L(window.MESSAGES[l.message])}</span></p>
      <p class="love">${t('love', { child })}</p>
      <ol class="address">${STEPS.map((s, i) => `
        <li class="${i < game.step ? 'done' : i === game.step ? 'now' : ''}"><small>${t(s)}</small><b>${i < game.step ? (i === 1 ? flag(l.country) : '') + names[i] : '?'}</b></li>`).join('')}
      </ol>`;

    renderTip();

    const where = blind() ? (step === 'city' ? 'useArea' : 'useBlind') : level.mapOnly ? (step === 'city' ? 'useDots' : 'useMap') : 'useBoth';
    $('#ask').innerHTML = `<b>${t('step', { n: asked().indexOf(game.step) + 1, all: asked().length })}</b> ${AGES[prefs.age].young || blind() ? t('young' + cap(step)) : t('ask' + cap(step), { child, place: names[game.step - 1] })} <span>${t(where)}</span>`;

    $('#choices').classList.toggle('many', (game.choices || []).length > 4);
    $('#choices').innerHTML = (game.choices || []).map(name => `
      <button class="choice-btn" data-choice="${name}" ${game.tried.includes(name) ? 'disabled' : ''}>
        ${step === 'continent' ? `<span class="swatch" style="background:${window.CONTINENTS[name].color}">${window.CONTINENTS[name].icon}</span>` : step === 'country' && level.labels ? flag(name) : ''}<span>${label(step, name)}</span>
      </button>`).join('') + (game.practice ? `<button class="choice-btn show-me" data-act="showme">${t('showMe')}</button>` : '');

    drawMap();
    updateHud();
    applyHelp();
  }

  // What the letter says about the continent, the country and the city (in this order).
  function letterLines() {
    const l = letter(), c = country(), places = [c.continent, l.country, l.city], hard = LEVELS[prefs.level].clue;
    if (!blind()) return stepData().map(d => L(d.clue)[hard]);
    const lines = L(window.HOME_LINES[l.message % window.HOME_LINES.length]);
    return places.map((p, i) => lines[2 - i].replace('{x}', `<b>${window.IN_PLACE[I.lang]?.[p] || label(STEPS[i], p)}</b>`));
  }
  const stepData = () => [window.CONTINENTS[country().continent], country(), cityData(letter().country, letter().city)];

  // The elf's tip stays closed until the player asks for it. It also marks the right line in the letter.
  function renderTip() {
    const box = $('#clue'), name = label(stepName(), answer()), level = LEVELS[prefs.level];
    box.className = 'clue ' + (game.tip ? 'open' : 'closed') + (blind() ? ' blind' : '');
    const listen = `<button class="round listen" data-act="listen" aria-label="${t('listen')}" title="${t('listen')}">👂</button>`;
    document.querySelectorAll('#letter .line').forEach(n => n.classList.toggle('look', game.tip && +n.dataset.line === game.step));
    if (!game.tip) {
      box.innerHTML = `<button class="tip-btn ${game.stepWrong ? 'glow' : ''}" data-act="tip">${t('tip')}${bonus() ? ` <small>${t('orBonus', { n: bonus() })}</small>` : ''}</button>${listen}`;
      return;
    }
    const quote = I.lang === 'el' ? ['«', '»'] : ['“', '”'];
    box.innerHTML = `<div class="clue-face">${window.Art.elf('head')}</div><div class="clue-text">${blind()
      ? `<span class="tag-label">${t('target')}</span><p class="target">${name}</p>`
      : `<span class="tag-label">${t('clue')}</span><p>${quote[0]}${L(stepData()[game.step].clue)[0]}${quote[1]}</p>${game.stepWrong >= level.initialAfter ? `<em>${t('starts', { x: name[0] })}</em>` : ''}`}</div>${listen}`;
  }

  function drawMap() {
    const level = LEVELS[prefs.level], step = stepName(), c = country(), choices = game.choices;
    const names = choices && level.labels;
    map.clear();
    map.setMode(step);
    if (step === 'continent') {
      for (const name of Object.keys(window.CONTINENTS)) {
        if (choices) map.continent(name, choices.includes(name) ? 'choice' : 'dim');
        if (names && choices.includes(name)) map.tag(name, window.CONTINENTS[name].at, I.continent(name));
      }
      map.fly([-168, -70, 180, 78]);
    } else {
      for (const name of Object.keys(window.CONTINENTS)) map.continent(name, name === c.continent ? 'active' : 'dim');
      if (step === 'country') {
        for (const name of choices || []) {
          map.country(name, 'choice', c.continent);
          if (names) map.tag(name, shape(name).at, I.country(name));
        }
        map.fly(window.CONTINENTS[c.continent].bbox);
      } else {
        map.country(letter().country, 'choice');
        map.showRegions(letter().country, c.continent);
        if (!blind()) addPins(choices || c.cities.map(x => x.name), level.labels);
        map.fly(c.bbox);
      }
    }
    showPhotos();
    if (blind() && step === 'city') addPins(game.tried, true);
    for (const name of game.tried) markOnMap(name, 'wrong');
    for (const m of game.misses) showMiss(m);
  }

  // Drawn map or real satellite pictures.
  function showPhotos() {
    map.setReal(prefs.real, [[], [country().continent], [country().continent, letter().country]][game.step]);
  }
  function renderMapButton() {
    const b = $('#map-look'), name = t(prefs.real ? 'drawnMap' : 'realMap');
    b.textContent = prefs.real ? '🎨' : '🌍';
    b.title = name;
    b.setAttribute('aria-label', name);
  }

  // Mystery map: a wrong area that has no city from the game. Shows its biggest city, or else the name of the area.
  function showMiss({ at, region }) {
    const { town, name } = window.REGIONS[letter().country][region];
    map.region(region, 'wrong');
    if (town) {
      map.pin({ name: 'miss' + region, lon: town[2], lat: town[3], label: 't' }, L({ en: town[0], el: town[1] }), true);
      map.pins.pop(); // only a label: it is not an answer that can be tapped
      map.mark('miss' + region, 'wrong');
      map.nameAbove('miss' + region);
    } else map.cross(at, name ? L({ en: name[0], el: name[1] }) : '');
  }
  const missName = ({ region }) => {
    const { town, name } = window.REGIONS[letter().country][region], n = town || name;
    return n ? L({ en: n[0], el: n[1] }) : '';
  };

  const addPins = (names, labels) => names.forEach(n => {
    const city = cityData(letter().country, n);
    if (!map.pins.some(p => p.id === n)) map.pin(city, I.city(city), labels);
  });

  // Light up the answer after enough mistakes, or on request in practice. On the mystery map, nameless dots come first.
  function applyHelp() {
    const level = LEVELS[prefs.level], mysteryCity = blind() && stepName() === 'city';
    if (mysteryCity && (game.revealed || game.stepWrong >= level.dotsAfter)) addPins(country().cities.map(c => c.name), false);
    if (lit()) {
      markOnMap(answer(), 'glow');
      const btn = document.querySelector(`[data-choice="${answer()}"]`);
      if (btn) btn.classList.add('glow');
    }
  }

  // Index of the region that holds a city of the current country.
  const regionOf = name => window.REGIONS[letter().country].findIndex(r => r.cities && r.cities.includes(name));

  function markOnMap(name, cls) {
    const step = stepName();
    if (step === 'continent') map.continent(name, cls);
    else if (step === 'country') map.country(name, cls, country().continent);
    // A region shared with the answer must not be crossed out.
    else if (cls !== 'wrong' || regionOf(name) !== regionOf(answer())) map.region(regionOf(name), cls);
    if (cls === 'wrong') {
      // The name of a wrong pick always appears, in red.
      if (step === 'city') map.nameAbove(name);
      else if (!map.items.some(i => i.id === name)) map.tag(name, position(step, name), label(step, name));
    }
    map.mark(name, cls);
  }

  function say(html, kind) {
    const box = $('#say');
    box.className = kind ? 'show ' + kind : '';
    if (html) box.innerHTML = `<div class="face">${window.Art.santa('head')}</div><p>${html}</p>`;
  }

  // ---------- answers ----------
  function onMapTap(info) {
    if (!game || game.locked) return;
    const step = stepName(), choices = game.choices, c = country();
    if (step === 'city') {
      if (blind()) return tapMystery(info);
      // A tap anywhere in a coloured area counts for the only city offered there.
      const inside = info.region === null ? [] : map.pins.map(p => p.id).filter(n => regionOf(n) === info.region);
      const picked = info.pin || (inside.length === 1 && inside[0]);
      return picked ? answerWith(picked) : say(t('tapDots'), 'info');
    }
    const name = info.tag || info[step];
    if (!name) return;
    if (step === 'country' && !info.tag && info.continent !== c.continent) return say(t('otherContinent', { place: I.continent(info.continent), now: I.continent(c.continent) }), 'info');
    if (choices && !choices.includes(name)) return say(t('notChoice', { place: label(step, name) }), 'info');
    answerWith(name);
  }

  const RAD = Math.PI / 180;
  function kmBetween([lon1, lat1], [lon2, lat2]) {
    const a = Math.sin((lat2 - lat1) * RAD / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin((lon2 - lon1) * RAD / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  }

  // Mystery map: there are no dots, so the tap is judged by its distance from the city.
  function tapMystery(info) {
    const l = letter(), c = country(), [w, s, e, n] = c.bbox;
    // Small gaps between areas belong to the area of the closest city.
    if (info.region === null && info.country === l.country) {
      const spots = window.REGIONS[l.country].flatMap((r, region) => [...(r.cities || []).map(x => cityData(l.country, x)).map(x => [x.lon, x.lat]), ...(r.town ? [r.town.slice(2)] : [])].map(at => ({ region, km: kmBetween(info.lonlat, at) })));
      info.region = spots.sort((a, b) => a.km - b.km)[0].region;
    }
    const reach = LEVELS[prefs.level].reach * kmBetween([w, s], [e, n]);
    const distances = c.cities.map(x => ({ city: x, km: kmBetween(info.lonlat, [x.lon, x.lat]) })).sort((a, b) => a.km - b.km);
    const target = distances.find(d => d.city.name === l.city), nearest = distances[0];
    const home = regionOf(l.city), atHome = info.region === home;
    if (info.pin === l.city) return correct(l.city);
    const closestHere = distances.find(d => regionOf(d.city.name) === home) === target;
    // Up to level 3 the right area is enough; after that the tap must also be close to the city.
    if (atHome && closestHere && prefs.level <= 3) return correct(l.city);
    // A finger is not a needle: always allow about 16 pixels.
    if (nearest === target && target.km <= Math.max(atHome ? reach : 0, info.km * 16)) return correct(l.city);
    // The city that was picked: a dot, else the city of the tapped area, else one very close to the tap.
    const inArea = info.region !== null && !atHome && window.REGIONS[l.country][info.region].cities;
    // A tap right on a city means that city, even if a simplified border puts it next door (New York).
    const onCity = nearest !== target && !atHome && nearest.km <= info.km * 10 ? nearest.city.name : null;
    const picked = info.pin || onCity || (inArea ? inArea[0] : nearest !== target && !atHome && info.region === null && (nearest.km <= reach || info.country === l.country) ? nearest.city.name : null);
    if (picked ? game.tried.includes(picked) : info.region !== null && map.regionHas(info.region, 'wrong')) return;
    if (!picked && info.region === null) {
      return say(info.country ? t('otherCountry', { place: I.country(info.country), now: I.country(l.country) }) : t('sea', { now: I.country(l.country) }), 'info');
    }
    const temp = t(target.km < reach * 2.2 ? 'hot' : target.km < reach * 5 ? 'warm' : 'cold');
    const i = direction(info.lonlat, [target.city.lon, target.city.lat]);
    const km = target.km < 95 ? Math.max(10, Math.round(target.km / 10) * 10) : Math.round(target.km / 50) * 50;
    const go = head => AGES[prefs.age].young ? t('blindYoung', { temp: head, dir: t('arrows')[i] }) : t('blindFar', { temp: head, km, dir: t('dirs')[i] });
    if (atHome && closestHere && !picked) {
      map.cross(info.lonlat);
      return say(go(t('rightArea')), 'info');
    }
    // Always show the name of what was picked, on the map and in Santa's answer.
    let place;
    if (picked) {
      game.tried.push(picked);
      addPins([picked], true);
      markOnMap(picked, 'wrong');
      place = I.city(cityData(l.country, picked));
    } else {
      const miss = { at: info.lonlat, region: info.region };
      game.misses.push(miss);
      showMiss(miss);
      place = missName(miss);
    }
    wrong((place ? t('near', { place }) + ' ' : '') + go(temp), picked || (window.REGIONS[l.country][info.region].town ? 'miss' + info.region : 'cross'));
  }

  // Index into the eight compass directions (0 = east, counter-clockwise), as seen on the map.
  function direction(from, to) {
    const dx = (to[0] - from[0]) * Math.cos((from[1] + to[1]) / 2 * RAD), dy = to[1] - from[1];
    return (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
  }

  function position(step, name) {
    if (step === 'continent') return window.CONTINENTS[name].at;
    if (step === 'country') return shape(name).at;
    const c = cityData(letter().country, name);
    return [c.lon, c.lat];
  }

  function answerWith(name) {
    if (!game || game.locked || game.tried.includes(name)) return;
    if (name === answer()) return correct(name);
    const step = stepName(), i = direction(position(step, name), position(step, answer()));
    game.tried.push(name);
    markOnMap(name, 'wrong');
    wrong(t('wrong', { cheer: sample(t('cheer')), place: label(step, name), dir: t(AGES[prefs.age].young ? 'arrows' : 'dirs')[i] }), name);
  }

  function wrong(text, id) {
    game.stepWrong++;
    game.letterWrong++;
    game.wrong++;
    window.Sound.play('wrong');
    say(text, 'no');
    if (id) map.reveal(id, $('#say').offsetHeight + 10);
    // Update in place: redrawing the map would undo the child's zoom.
    document.querySelectorAll('[data-choice]').forEach(b => { b.disabled = game.tried.includes(b.dataset.choice); });
    renderTip();
    updateHud();
    applyHelp();
    saveMission();
  }

  // Points for managing without the tip, or 0 once it was opened or the answer has lit up.
  const lit = () => game.revealed || game.stepWrong >= LEVELS[prefs.level].glowAfter + (blind() && stepName() === 'city' ? 1 : 0);
  const bonus = () => game.practice || game.tip || lit() ? 0 : Math.round(NO_HELP * LEVELS[prefs.level].mult);

  function correct(name) {
    const step = stepName(), l = letter(), c = country();
    game.locked = true;
    game.correct++;
    const points = game.practice ? 0 : Math.round([100, 60, 30][Math.min(game.stepWrong, 2)] * LEVELS[prefs.level].mult);
    const extra = bonus();
    if (extra) game.solo = (game.solo || 0) + 1;
    game.score += points + extra;
    game.letterScore += points + extra;
    window.Sound.play('right');
    if (step === 'city') addPins([name], true);
    else if (blind() || !LEVELS[prefs.level].labels) map.tag(name, position(step, name), label(step, name));
    markOnMap(name, 'right');
    const btn = document.querySelector(`[data-choice="${name}"]`);
    if (btn) btn.classList.add('right');
    const fact = step === 'continent' ? L(window.CONTINENTS[name].fact) : step === 'country' ? L(c.fact) : '';
    say(t('right', { praise: sample(t('praise')), place: (step === 'country' ? flag(name) + ' ' : '') + label(step, name), points: points ? t('points', { n: points }) + (extra ? ` <span class="solo">${t('solo', { n: extra })}</span>` : '') + '.' : '', fact }), 'yes');
    updateHud();
    if (step === 'city') return deliver(l, cityData(l.country, l.city));
    later(() => { game.step = asked().find(s => s > game.step); game.stepWrong = 0; game.revealed = false; prepareStep(); }, 2300);
  }

  function deliver(l, city) {
    const mission = game, stars = game.letterWrong === 0 ? 3 : game.letterWrong <= 2 ? 2 : 1;
    later(async () => {
      say('');
      window.Sound.play('deliver');
      await map.deliver(city);
      if (mission !== game) return;
      const isNew = !prefs.visited.includes(city.name);
      if (isNew) prefs.visited.push(city.name);
      if (game.learn) game.lesson = window.Learn.record(prefs.learnt, game.places, city.name, game.letterWrong + (game.shown ? 2 : 0));
      persist();
      if (!game.practice) game.stars += stars;
      game.delivered.push({ child: l.child, country: l.country, city: l.city, stars: game.practice ? 0 : stars });
      saveMission();
      updateHud();
      later(() => showDelivery(l, city, stars, isNew), 600);
    }, 700);
  }

  function updateHud() {
    const n = game.letters.length, done = game.delivered.length;
    $('#game').classList.toggle('practice', game.practice);
    $('#h-letter').textContent = `${game.index + 1}/${n}`;
    $('#h-gifts').textContent = done;
    $('#game').classList.toggle('learning', !!game.learn);
    if (game.learn) $('#h-learn').textContent = unlocked(game.places);
    $('#h-right').textContent = game.correct;
    $('#h-wrong').textContent = game.wrong;
    $('#h-score').textContent = game.score;
    $('#h-level').innerHTML = `<span class="long">${t('level')} </span>${prefs.level}`;
    const pct = Math.round(100 * (done + (done > game.index ? 0 : asked().indexOf(game.step) / asked().length)) / n);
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
  function closeOverlay() {
    const settingsOpen = $('#overlay [data-areas]');
    window.Reader.stop();
    $('#overlay').className = '';
    $('#overlay').innerHTML = '';
    if (settingsOpen) applyPlaces();
  }

  function confetti() {
    const colors = ['#ffd34e', '#ff5964', '#57d98b', '#62b7ff', '#fff'];
    return `<div class="confetti">${Array.from({ length: 44 }, (_, i) =>
      `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 1.5}s"></i>`).join('')}</div>`;
  }

  const cardFront = (countryName, city) => `<figure class="card-front">${window.Art.postcard(city)}<figcaption>${flag(countryName)}<span><b>${I.city(city)}</b>${I.country(countryName)}</span></figcaption></figure>`;
  const factText = city => L(city.fact) + (AGES[prefs.age].extraFacts ? ' ' + L(city.more) : '');
  const factBox = city => `<div class="fact"><button class="round listen" data-act="listenfact" data-city="${city.name}" aria-label="${t('listen')}">👂</button><b>${t('didYouKnow')}</b> ${factText(city)}</div>`;

  // Step by step: what the last letter changed.
  function lessonBox({ opened, closed }) {
    const names = list => list.map(n => I.city(cityData(window.LETTERS.find(l => l.city === n).country, n))).join(', '), left = window.Learn.left(prefs.learnt, game.places);
    return `<p class="lesson ${opened.length ? 'up' : ''}"><b>🔓 ${unlocked(game.places)}</b> ${opened.length ? t('opened', { names: names(opened) }) : closed.length ? t('closed') : left ? t('learnLeft', { n: left }) : t('learnAll')}</p>`;
  }

  function showDelivery(l, city, stars, isNew) {
    // Wait while the player is looking at another window.
    if ($('#overlay').classList.contains('show')) return later(() => showDelivery(l, city, stars, isNew), 400);
    openOverlay(`${confetti()}
      ${isNew ? `<span class="ribbon">${t('newCard')}</span>` : ''}
      ${cardFront(l.country, city)}
      <h2>${t('delivered')}</h2>
      <p class="for">${t('forChild', { child: L(l.child) })}</p>
      ${game.practice ? '' : `<div class="earned" aria-label="${stars}/3">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div><p class="points">${t('points', { n: game.letterScore })}</p>`}
      ${game.learn && game.lesson ? lessonBox(game.lesson) : ''}
      ${factBox(city)}
      <button class="btn primary" data-act="next" data-primary>${t(game.index === game.letters.length - 1 ? 'finish' : 'next')}</button>`, 'delivery');
  }

  const settings = () => { openOverlay(`<h2>${t('settings')}</h2>${langPills()}<h3>${t('where')}</h3><div data-areas></div><h3>${t('chooseLevel')}</h3><div class="levels">${levelButtons(game?.mode)}</div>
    <button class="mode toggle learn" data-act="music" role="switch"><i class="switch"></i><span><b>🎵 ${t('music')}</b></span></button>
    <div class="row sticky"><button class="btn primary" data-act="close" data-primary>${t('close')}</button></div>`, 'modal'); renderAreas(); renderMusic(); };

  function showFinal() {
    const best = prefs.best, record = game.score > best;
    prefs.best = Math.max(best, game.score);
    persist();
    store.set('swa-mission', null);
    window.Sound.play('win');
    show('final');
    const stat = (icon, value, text) => `<li><span>${icon}</span><b>${value}</b><small>${text}</small></li>`;
    const n = game.letters.length;
    $('#final-content').innerHTML = `
      <div class="party"><div class="elf-left">${window.Art.elf()}</div><div class="hero cheer">${window.Art.santa()}</div><div class="elf-right">${window.Art.elf()}</div></div>
      <h1>${t('done')}</h1>
      <p class="lead">${t('doneText')}</p>
      <ul class="stats">
        ${stat('✉️', `${game.delivered.length}/${n}`, t('sLetters'))}${stat('🎁', game.delivered.length, t('sGifts'))}${game.learn ? stat('🔓', unlocked(game.places), t('sLearn')) : ''}${stat('✅', game.correct, t('sRight'))}
        ${game.practice ? '' : stat('🙈', game.wrong, t('sWrong')) + stat('⭐', `${game.stars}/${n * 3}`, t('sStars')) + stat('📖', `${game.solo || 0}/${game.correct}`, t('sSolo')) + stat('🏆', game.score, record ? t('sBest') : t('sScore', { n: prefs.best }))}
      </ul>
      <ul class="trips">${game.delivered.map(d => `<li>${flag(d.country)} ${L(d.child)} · ${I.city(cityData(d.country, d.city))} <span>${'★'.repeat(d.stars)}</span></li>`).join('')}</ul>
      <div class="row">
        <button class="btn primary" data-act="play">${t('again')}</button>
        <button class="btn" data-act="album">📮 ${t('album')}</button>
        <button class="btn" data-act="setup">${t('change')}</button>
      </div>`;
    $('#final-confetti').innerHTML = confetti();
    $('#final').scrollTop = 0;
  }

  // ---------- postcard album ----------
  const destinations = () => Object.entries(window.COUNTRIES).flatMap(([name, c]) => c.cities.filter(x => x.clue).map(city => ({ name, city })));

  function renderAlbum() {
    const all = destinations(), found = all.filter(d => prefs.visited.includes(d.city.name));
    album ||= new window.WorldMap($('#album-map'), info => { if (info.pin) openCard(info.pin); });
    album.clear();
    album.setReal(prefs.real);
    for (const d of found) { album.country(d.name, 'visited'); album.present(d.city, found.length > 40 ? .5 : found.length > 15 ? .7 : 1); }
    album.fly([-168, -58, 180, 78], 0);
    $('#album-count').innerHTML = t('albumText', { n: found.length, all: all.length });
    $('#album-empty').hidden = found.length > 0;
    $('#cards').innerHTML = Object.keys(window.CONTINENTS).filter(c => all.some(d => window.COUNTRIES[d.name].continent === c)).map(c => {
      const here = all.filter(d => window.COUNTRIES[d.name].continent === c), mine = here.filter(d => found.includes(d));
      return `<h2>${window.CONTINENTS[c].icon} ${I.continent(c)} <small>${mine.length}/${here.length}</small></h2><div class="cards">${mine.map(d =>
        `<button data-card="${d.city.name}">${cardFront(d.name, d.city)}</button>`).join('')}${here.length > mine.length ? `<div class="locked">${t('toFind', { n: here.length - mine.length })}</div>` : ''}</div>`;
    }).join('');
  }

  function openCard(cityName) {
    const d = destinations().find(x => x.city.name === cityName);
    openOverlay(`${cardFront(d.name, d.city)}${factBox(d.city)}<button class="btn primary" data-act="close" data-primary>${t('back')}</button>`, 'delivery');
  }

  // ---------- controls ----------
  function read(html) {
    if (!window.Reader.speak(html, I.LANGS[I.lang].voice) && active() === 'game' && !$('#overlay').classList.contains('show')) say(t('noVoice'), 'info');
  }

  const ACTIONS = {
    start: () => show('setup'),
    setup: () => show('setup'),
    title: () => { closeOverlay(); show('title'); },
    play: startMission,
    resume: continueMission,
    album: () => show('album'),
    learn: () => { prefs.learn = !prefs.learn; renderAreas(); persist(); },
    practice: () => { prefs.practice = !prefs.practice; persist(); renderSetup(); },
    next: () => { closeOverlay(); nextLetter(); },
    home: () => openOverlay(`<h2>${t('leaveQ')}</h2><p>${t('leaveText')}</p>
      <div class="row"><button class="btn primary" data-act="close" data-primary>${t('keep')}</button><button class="btn" data-act="leave">${t('leave')}</button></div>`, 'modal small'),
    leave: () => { stopTimers(); game = null; ACTIONS.title(); },
    settings,
    close: closeOverlay,
    sound: () => { prefs.sound = window.Sound.enabled = !prefs.sound; if (!prefs.sound) window.Reader.stop(); persist(); document.querySelectorAll('[data-act="sound"]').forEach(b => { b.textContent = prefs.sound ? '🔊' : '🔇'; }); applyMusic(); },
    music: () => {
      prefs.music = !prefs.music;
      if (prefs.music && !prefs.sound) ACTIONS.sound(); // asking for music switches the sound on
      persist();
      renderMusic();
      applyMusic();
    },
    tip: () => { if (game.locked) return; game.tip = true; renderTip(); },
    showme: () => { if (game.locked) return; game.revealed = game.shown = true; applyHelp(); },
    listen: () => read([$('#letter .words'), $('#clue .clue-text p'), $('#clue em'), $('#ask')].map(n => n ? n.innerHTML : '').join('. ')),
    listenfact: b => read(factText(destinations().find(d => d.city.name === b.dataset.city).city)),
    zoomin: () => map.zoom(1 / 1.5),
    zoomout: () => map.zoom(1.5),
    recentre: () => map.fly(map.target, 600),
    maplook: () => { prefs.real = !prefs.real; persist(); renderMapButton(); showPhotos(); },
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.act !== 'sound' && b.dataset.act !== 'music') applyMusic(); // starts with the first tap
    const { act, age, level, choice, lang, modeId, card, some, place, placeGroup } = b.dataset;
    if (choice) return answerWith(choice);
    if (!KEEP_SOUND.includes(act)) window.Sound.play('click');
    if (lang) {
      prefs.lang = I.lang = lang;
      persist();
      if (game && !game.locked) say(''); // Santa's last answer was in the other language
      const inSettings = $('#overlay').classList.contains('modal');
      render();
      if (inSettings) settings();
    } else if (age) {
      prefs.age = age;
      prefs.level = AGES[age].level;
      persist();
      render();
    } else if (some) {
      prefs.some = some === '1';
      renderAreas();
      persist();
    } else if (place) togglePlaces([place]);
    else if (placeGroup) togglePlaces(Object.keys(window.COUNTRIES).filter(n => window.COUNTRIES[n].continent === placeGroup));
    else if (modeId) {
      prefs.mode = modeId;
      persist();
      renderSetup();
    } else if (level) {
      prefs.level = +level;
      persist();
      if (active() === 'setup') return renderSetup();
      closeOverlay();
      // Apply straight away, unless an answer is already being celebrated.
      if (game.locked) return updateHud();
      buildChoices();
      if (game.choices) game.tried = game.tried.filter(n => game.choices.includes(n));
      renderStep();
      say(t('nowPlaying', { n: level, name: t('l' + level) }), 'info');
    } else if (card) openCard(card);
    else if (ACTIONS[act]) ACTIONS[act](b);
  });

  window.Sound.enabled = prefs.sound;
  $('#art-defs').innerHTML = window.Art.defs();
  $('#title-scene').innerHTML = window.Art.scene();
  $('#title-santa').innerHTML = window.Art.santa();
  $('#title-elf').innerHTML = window.Art.elf();
  $('#compass').innerHTML = window.Art.compass();
  document.querySelectorAll('.snow').forEach(s => {
    s.innerHTML = Array.from({ length: 45 }, () => {
      const size = 3 + Math.random() * 7;
      return `<i style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${.4 + Math.random() * .5};animation-duration:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 16}s"></i>`;
    }).join('');
  });
  render();

  // Read-only hook used by the automated playthrough in tests/.
  window.__game = { get state() { return game; }, get map() { return map; }, get answer() { return answer(); }, position, startLetter };
})();
