(function (root) {
  'use strict';
  const DK = (root.DK = root.DK || {});

  DK.ROUND_SIZE = 6;
  DK.UNLOCK_STARS = 10;

  // Support levels for the dot frame, from most to least help.
  DK.SUPPORT = ['full', 'outline', 'none'];

  // Scaffolded learning path for "splitsen" (number bonds): concrete dots → fading dots → numbers only.
  DK.STAGES = [
    { id: 1, icon: '👀', range: 'tot 5', title: 'Kijk en tel', subtitle: 'Tel de stippen van het andere deel.', minWhole: 2, maxWhole: 5, support: 'fixed', askWhole: false, zero: false },
    { id: 2, icon: '🔟', range: 'tot 10', title: 'Stippen tot 10', subtitle: 'Splitsen met het tienraam.', minWhole: 4, maxWhole: 10, support: 'fixed', askWhole: false, zero: false },
    { id: 3, icon: '✨', range: 'tot 10', title: 'Stippen verdwijnen', subtitle: 'Hoe beter je wordt, hoe minder stippen.', minWhole: 2, maxWhole: 10, support: 'fade', askWhole: false, zero: false },
    { id: 4, icon: '🧠', range: 'tot 10', title: 'Splitsbeen', subtitle: 'Alleen getallen. Hulp als je wil.', minWhole: 2, maxWhole: 10, support: 'help', askWhole: true, zero: true },
    { id: 5, icon: '🚀', range: 'tot 20', title: 'Tot 20', subtitle: 'Grote getallen splitsen.', minWhole: 11, maxWhole: 20, support: 'help', askWhole: true, zero: false, maxPart: 10 },
  ];

  // Fixed worked examples for "Voorbeeld".
  DK.DEMOS = {
    1: { whole: 5, a: 3, missing: 'b' },
    2: { whole: 8, a: 5, missing: 'b' },
    3: { whole: 7, a: 4, missing: 'b' },
    4: { whole: 6, a: 2, missing: 'b' },
    5: { whole: 14, a: 10, missing: 'b' },
  };

  DK.getStage = (id) => DK.STAGES.find((s) => s.id === Number(id));
  DK.frameSize = (stageId) => { const m = DK.getStage(stageId).maxWhole; return m <= 5 ? 5 : m <= 10 ? 10 : 20; };

  const randInt = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));

  DK.makeQuestion = function (stageId, rng = Math.random, fixed = null) {
    const st = DK.getStage(stageId);
    if (!st) throw new Error('Onbekende stap: ' + stageId);
    let whole;
    let a;
    let missing;
    if (fixed) {
      ({ whole, a, missing } = fixed);
    } else {
      whole = randInt(st.minWhole, st.maxWhole, rng);
      const maxPart = st.maxPart || whole;
      a = randInt(Math.max(1, whole - maxPart), Math.min(whole - 1, maxPart), rng);
      // Tot 20: often practise the bridge via 10 (14 = 10 + 4).
      if (st.maxPart && rng() < 0.4) a = rng() < 0.5 ? 10 : whole - 10;
      if (st.zero && rng() < 0.12) a = rng() < 0.5 ? 0 : whole;
      missing = st.askWhole && rng() < 0.3 ? 'whole' : rng() < 0.5 ? 'a' : 'b';
    }
    const b = whole - a;
    const answer = missing === 'whole' ? whole : missing === 'a' ? a : b;
    return { stageId: st.id, whole, a, b, missing, answer, key: `${whole}-${a}-${missing}` };
  };

  DK.generateRound = function (stageId, size = DK.ROUND_SIZE, rng = Math.random) {
    const list = [];
    const used = new Set();
    for (let i = 0; i < size; i++) {
      let q;
      let tries = 0;
      do {
        q = DK.makeQuestion(stageId, rng);
        tries++;
      } while (used.has(q.key) && tries < 200);
      used.add(q.key);
      list.push(q);
    }
    return list;
  };

  const known = (q) => (q.missing === 'a' ? q.b : q.a);

  DK.text = {
    prompt: (q) => (q.missing === 'whole' ? 'Hoeveel is het samen?' : `Splits ${q.whole}`),
    ask: (q) => {
      if (q.missing === 'whole') return `${q.a} en ${q.b}: hoeveel is dat samen?`;
      return q.missing === 'a' ? `${q.whole} is … en ${q.b}. Welk getal hoort erbij?` : `${q.whole} is ${q.a} en … Welk getal hoort erbij?`;
    },
    equation: (q) => (q.missing === 'whole' ? `${q.a} + ${q.b} = ${q.whole}` : `${q.whole} = ${q.a} + ${q.b}`),
  };

  // Feedback aimed at typical misconceptions instead of a generic "wrong".
  DK.diagnose = function (q, ans) {
    if (q.missing === 'whole') {
      if (ans === q.a || ans === q.b) return 'Dat is maar één deel. Doe de twee delen samen.';
      if (ans < Math.max(q.a, q.b)) return 'Samen is nooit kleiner dan een deel.';
      if (Math.abs(ans - q.whole) === 1) return `Bijna! Tel ${q.a} en ${q.b} nog eens samen.`;
      return `Tel ${q.a} en ${q.b} samen.`;
    }
    const k = known(q);
    if (ans === q.whole) return `${q.whole} is het hele getal bovenaan. Welk deel hoort bij ${k}?`;
    if (ans === k) return `${k} is het deel dat er al staat. Zoek het andere deel.`;
    if (ans > q.whole) return `Een deel kan niet groter zijn dan ${q.whole}.`;
    return `${k} en ${ans} is ${k + ans}. Dat moet ${q.whole} zijn.`;
  };

  DK.PRAISE = ['Super!', 'Goed zo!', 'Knap gedaan!', 'Wauw!', 'Helemaal juist!', 'Top!', 'Jij kan dat!'];

  if (typeof module !== 'undefined' && module.exports) module.exports = DK;
})(typeof window !== 'undefined' ? window : globalThis);
