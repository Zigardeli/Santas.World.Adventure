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
        if (name === 'deliver' || name === 'win') window.Music.quiet(2600, 0); // these play a melody of their own
        SOUNDS[name]();
      } catch { /* audio unavailable: play silently */ }
    },
  };
})();

// Read aloud with the device's own voices.
window.Reader = {
  stop() { if (this.busy) { this.busy = false; window.Music.loud(); } try { speechSynthesis.cancel(); } catch { /* not supported */ } },
  // Returns false when this device has no voice for the language.
  speak(html, voiceTag) {
    if (!('speechSynthesis' in window)) return false;
    const div = document.createElement('div');
    div.innerHTML = html;
    const text = div.textContent.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
    const voices = speechSynthesis.getVoices(), base = voiceTag.slice(0, 2);
    const voice = voices.find(v => v.lang.replace('_', '-') === voiceTag) || voices.find(v => v.lang.slice(0, 2) === base);
    if (voices.length && !voice) return false;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voiceTag;
    if (voice) u.voice = voice;
    u.rate = .9;
    this.stop();
    this.busy = true;
    u.onend = u.onerror = () => { if (this.now === u && this.busy) { this.busy = false; window.Music.loud(); } };
    this.now = u; // also keeps some browsers from forgetting it half-way
    window.Music.quiet(60000);
    speechSynthesis.speak(u);
    return true;
  },
};
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // starts loading the voice list
