// Background music: old Christmas carols (all long out of copyright), played by a synthesised music box. No files.
(function () {
  // Melody: note and length in beats. Chords: name and length. `up`: transposition in half steps. `bar`: beats in a bar.
  const TUNES = {
    jingle: { bpm: 152, bar: 4, up: 0, // Jingle Bells, J. Pierpont, 1857
      notes: 'G3 1 E4 1 D4 1 C4 1 G3 3 G3 .5 G3 .5 G3 1 E4 1 D4 1 C4 1 A3 4 A3 1 F4 1 E4 1 D4 1 B3 4 G4 1 G4 1 F4 1 D4 1 E4 4 G3 1 E4 1 D4 1 C4 1 G3 4 G3 1 E4 1 D4 1 C4 1 A3 3 A3 1 A3 1 F4 1 E4 1 D4 1 G4 1 G4 1 G4 1 G4 1 A4 1 G4 1 F4 1 D4 1 C4 2 G4 2 '
        + 'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 G4 1 G4 1 F4 1 D4 1 C4 4',
      chords: 'C 4 C 4 C 4 F 4 F 4 G 4 G 4 C 4 C 4 C 4 C 4 F 4 F 4 G 4 G 4 C 4 C 4 C 4 C 4 C 4 F 4 C 4 D 4 G 4 C 4 C 4 C 4 C 4 F 4 C 4 G 4 C 4' },
    silent: { bpm: 96, bar: 3, up: -2, // Silent Night, F. X. Gruber, 1818
      notes: 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 3 - 3',
      chords: 'C 3 C 3 C 3 C 3 G 3 G 3 C 3 C 3 F 3 F 3 C 3 C 3 F 3 F 3 C 3 C 3 G 3 G 3 C 3 C 3 C 3 G 3 C 3 C 3' },
    wish: { bpm: 144, bar: 3, up: -2, // We Wish You a Merry Christmas, English traditional
      notes: '- 2 G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 2 G4 1 '
        + 'C5 1 C5 1 C5 1 B4 2 B4 1 C5 1 B4 1 A4 1 G4 2 D5 1 E5 1 D5 1 C5 1 G5 1 G4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3',
      chords: 'C 3 C 3 F 3 D 3 G 3 C 3 Am 3 F 1 G 2 C 3 C 3 G 3 D 3 G 3 C 3 C 3 F 1 G 2 C 3' },
    deck: { bpm: 152, bar: 4, up: -5, // Deck the Halls, Welsh traditional
      notes: 'G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5 C5 1 B4 1 C5 2 G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5 C5 1 B4 1 C5 2 '
        + 'D5 1.5 E5 .5 F5 1 D5 1 E5 1.5 F5 .5 G5 1 D5 1 E5 .5 F#5 .5 G5 1 A5 .5 B5 .5 C6 1 B5 1 A5 1 G5 2 G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 A5 .5 A5 .5 A5 .5 A5 .5 G5 1.5 F5 .5 E5 1 D5 1 C5 2',
      chords: 'C 4 C 4 G 2 C 2 G 2 C 2 C 4 C 4 G 2 C 2 G 2 C 2 G 4 C 4 C 4 G 4 C 4 C 4 F 2 C 2 G 2 C 2' },
    joy: { bpm: 138, bar: 4, up: -3, // Joy to the World, L. Mason, 1839
      notes: 'C5 2 B4 1.5 A4 .5 G4 3 F4 1 E4 2 D4 2 C4 3 G4 1 A4 3 A4 1 B4 3 B4 1 C5 3 C5 1 C5 1 B4 1 A4 1 G4 1 G4 1.5 F4 .5 E4 1 C5 1 C5 1 B4 1 A4 1 G4 1 G4 1.5 F4 .5 E4 1 E4 1 E4 1 E4 1 E4 1 E4 .5 F4 .5 G4 3 F4 .5 E4 .5 D4 1 D4 1 D4 1 D4 .5 E4 .5 F4 3 E4 .5 D4 .5 C4 1 C5 2 A4 1 G4 1.5 F4 .5 E4 1 F4 1 E4 2 D4 2 C4 4',
      chords: 'C 4 C 4 C 2 G 2 C 4 F 4 G 4 C 4 C 4 C 4 C 4 C 4 C 4 C 4 G 4 G 4 C 3 F 1 C 4 C 2 G 2 C 4' },
  };
  const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const CHORDS = { C: [0, 4, 7], F: [5, 9, 12], G: [7, 11, 14], D: [2, 6, 9], Am: [9, 12, 16] };
  const pairs = text => text.trim().split(/\s+/).reduce((out, x, i) => { if (i % 2) out.at(-1).push(+x); else out.push([x]); return out; }, []);
  const midi = name => 12 * (+name.at(-1) + 1) + STEPS[name[0]] + (name[1] === '#' ? 1 : 0);

  // A tune as a list of { at (beats), note (MIDI), len, vol }.
  function score({ notes, chords, bar, up }) {
    const list = [];
    let at = 0;
    for (const [n, len] of pairs(notes)) { if (n !== '-') list.push({ at, note: midi(n) + up + 12, len, vol: 1 }); at += len; }
    const length = at;
    at = 0;
    for (const [c, len] of pairs(chords)) {
      // A soft bass on the first beat and the other notes of the chord on the next ones.
      for (let b = 0; b < len; b++) list.push({ at: at + b, note: 48 + up + CHORDS[c][b === 0 ? 0 : b % 2 ? 1 : 2] + (b ? 12 : 0), len: 1, vol: b ? .28 : .45 });
      at += len;
    }
    return { list: list.sort((a, b) => a.at - b.at), length, chordLength: at, bar };
  }

  let ctx, out, timer, on = false, queue = [], piece, next = 0, start = 0, quietUntil = 0;
  const LEVEL = .11;
  function box(note, t, len, vol, c = ctx, to = out) {
    const f = 440 * 2 ** ((note - 69) / 12), dur = Math.min(2.2, .7 + len * .5);
    for (const [k, v] of [[1, 1], [2, .35], [4, .1]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * v, t + .008);
      g.gain.exponentialRampToValueAtTime(.0008, t + dur / k ** .5);
      o.connect(g).connect(to);
      o.start(t);
      o.stop(t + dur);
    }
  }
  const beat = () => 60 / TUNES[piece.name].bpm;
  function choose() {
    if (!queue.length) queue = Object.keys(TUNES).filter(n => n !== piece?.name).sort(() => Math.random() - .5);
    const name = queue.shift();
    piece = { name, ...score(TUNES[name]) };
    next = 0;
  }
  // Notes are handed to the sound card a little ahead of time, so that the rhythm stays even.
  function tick() {
    if (!piece) { choose(); start = ctx.currentTime + .4; }
    // After a pause of the page, go on from here and do not play everything that was missed at once.
    if (piece.list[next] && start + piece.list[next].at * beat() < ctx.currentTime - .3) start = ctx.currentTime + .1 - piece.list[next].at * beat();
    for (let n; (n = piece.list[next]) && start + n.at * beat() < ctx.currentTime + .7; next++) box(n.note, Math.max(ctx.currentTime, start + n.at * beat()), n.len, n.vol);
    if (next >= piece.list.length) { const end = start + piece.length * beat() + 2.5; choose(); start = end; }
  }
  const fade = (v, sec) => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v, ctx.currentTime, sec); };

  window.Music = {
    TUNES, score, box, LEVEL,
    get playing() { return on; },
    get tune() { return piece?.name; },
    // Browsers allow sound only after the first tap, so this is called from taps.
    play() {
      if (on) return;
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          out = ctx.createGain();
          out.gain.value = 0;
          out.connect(ctx.destination);
        }
        ctx.resume();
        on = true;
        fade(LEVEL, .5);
        tick();
        timer = setInterval(tick, 250);
      } catch { on = false; /* audio unavailable */ }
    },
    stop() {
      if (!on) return;
      on = false;
      clearInterval(timer);
      fade(0, .08);
      setTimeout(() => { if (!on) ctx.suspend(); }, 500);
    },
    // Softer for a while: during read-aloud and the little fanfares.
    quiet(ms, level = .12) {
      if (!on) return;
      quietUntil = Math.max(quietUntil, performance.now() + ms);
      fade(LEVEL * level, .1);
      const back = () => { const left = quietUntil - performance.now(); if (left > 20) setTimeout(back, left); else if (on) fade(LEVEL, .5); };
      setTimeout(back, ms);
    },
    loud() { quietUntil = 0; if (on) fade(LEVEL, .5); },
  };
  // Silent while the page is in the background.
  if (window.document) document.addEventListener('visibilitychange', () => { if (on) document.hidden ? ctx.suspend() : ctx.resume(); });
})();
