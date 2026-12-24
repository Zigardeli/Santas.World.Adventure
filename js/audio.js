// Tiny synthesised sound effects (Web Audio, no files).
(function () {
  let ctx, on = true;
  function tone(freq, at, dur, type = 'triangle', vol = .16) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }
  const SOUNDS = {
    click: () => tone(660, 0, .08),
    right: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .22)),
    wrong: () => { tone(300, 0, .18, 'sine'); tone(240, .13, .25, 'sine'); },
    deliver: () => [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659].forEach((f, i) => tone(f, i * .14, .18)),
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .16, .4)),
  };
  window.Sound = {
    set enabled(v) { on = v; },
    get enabled() { return on; },
    play(name) {
      if (!on) return;
      try {
        ctx ||= new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume();
        SOUNDS[name]();
      } catch { /* audio unavailable: play silently */ }
    },
  };
})();
