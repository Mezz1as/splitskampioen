(function () {
  'use strict';
  const DK = (window.DK = window.DK || {});
  const KEY = 'splitskampioen.progress.v1';

  let ls = null;
  try {
    ls = window.localStorage;
    ls.setItem('__dk_test', '1');
    ls.removeItem('__dk_test');
  } catch (_) {
    ls = null;
  }
  let memory = null;

  function defaults() {
    return {
      version: 1,
      name: '',
      sound: true,
      theme: 'dino',
      stages: Object.fromEntries(DK.STAGES.map((s) => [s.id, { stars: 0, rounds: 0, seenDemo: false, fade: 0 }])),
      bestStreak: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      noHelpCorrect: 0,
      hintsUsed: 0,
      badges: [],
    };
  }

  function load() {
    let data = null;
    try {
      const raw = ls ? ls.getItem(KEY) : memory;
      data = raw ? JSON.parse(raw) : null;
    } catch (_) {
      data = null;
    }
    const d = defaults();
    if (!data || typeof data !== 'object') return d;
    return {
      ...d,
      ...data,
      stages: Object.fromEntries(DK.STAGES.map((s) => [s.id, { ...d.stages[s.id], ...((data.stages && data.stages[s.id]) || {}) }])),
      badges: Array.isArray(data.badges) ? data.badges : [],
    };
  }

  let state = load();

  function save() {
    const raw = JSON.stringify(state);
    try {
      if (ls) ls.setItem(KEY, raw);
      else memory = raw;
    } catch (_) {
      memory = raw;
    }
  }

  DK.storage = {
    get: () => state,
    update(fn) {
      fn(state);
      save();
      return state;
    },
    reset() {
      state = defaults();
      save();
      return state;
    },
    isUnlocked(id) {
      if (id === 1) return true;
      const prev = state.stages[id - 1];
      return !!state.stages[id] && !!prev && prev.stars >= DK.UNLOCK_STARS;
    },
    totalStars() {
      return Object.values(state.stages).reduce((sum, s) => sum + s.stars, 0);
    },
    collectBadges(extra) {
      let earned = [];
      this.update((s) => { earned = DK.evaluateBadges(s, extra); });
      return earned;
    },
  };
})();
