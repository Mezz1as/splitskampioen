(function () {
  'use strict';
  const DK = (window.DK = window.DK || {});
  let ctx = null;
  let enabled = true;

  function audio() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type = 'sine', vol = 0.15) {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const t = c.currentTime + start;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  const sounds = {
    click: () => tone(660, 0, 0.06, 'triangle', 0.08),
    pop: () => { tone(520, 0, 0.08, 'sine', 0.12); tone(820, 0.04, 0.08, 'sine', 0.1); },
    correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.15)),
    wrong: () => { tone(330, 0, 0.18, 'sine', 0.12); tone(247, 0.15, 0.28, 'sine', 0.12); },
    win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.22, 'square', 0.06)),
  };

  DK.sound = {
    play(name) {
      if (!enabled || !sounds[name]) return;
      try { sounds[name](); } catch (_) { /* audio not available */ }
    },
    setEnabled(v) { enabled = !!v; },
    get enabled() { return enabled; },
  };
})();
