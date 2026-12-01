(function () {
  'use strict';
  const DK = (window.DK = window.DK || {});

  DK.BADGES = [
    { id: 'eerste-ster', icon: '⭐', title: 'Eerste ster', text: 'Je eerste goede antwoord!' },
    { id: 'reeks-5', icon: '🔥', title: '5 op rij', text: '5 keer na elkaar meteen juist.' },
    { id: 'reeks-10', icon: '🚀', title: '10 op rij', text: '10 keer na elkaar meteen juist!' },
    { id: 'perfect', icon: '💯', title: 'Perfecte ronde', text: 'Een hele ronde zonder foutjes.' },
    { id: 'zelfstandig', icon: '💪', title: 'Zonder hulp', text: '10 keer gesplitst zonder stippen of hulp.' },
    { id: 'stap-1', icon: '👀', title: 'Stippenteller', text: 'Stap 1 gehaald.' },
    { id: 'stap-2', icon: '🔟', title: 'Tienraam-held', text: 'Stap 2 gehaald.' },
    { id: 'stap-3', icon: '✨', title: 'Hoofdrekenaar', text: 'Stap 3 gehaald.' },
    { id: 'stap-4', icon: '🧠', title: 'Splitsbeen-baas', text: 'Stap 4 gehaald.' },
    { id: 'stap-5', icon: '🏆', title: 'Splitskampioen', text: 'Alle stappen gehaald!' },
  ];

  DK.evaluateBadges = function (s, extra = {}) {
    const earned = [];
    const give = (id) => {
      if (!s.badges.includes(id)) {
        s.badges.push(id);
        earned.push(DK.BADGES.find((b) => b.id === id));
      }
    };
    if (s.totalCorrect >= 1) give('eerste-ster');
    if (s.bestStreak >= 5) give('reeks-5');
    if (s.bestStreak >= 10) give('reeks-10');
    if ((s.noHelpCorrect || 0) >= 10) give('zelfstandig');
    if (extra.perfectRound) give('perfect');
    DK.STAGES.forEach((st) => {
      if (s.stages[st.id].stars >= DK.UNLOCK_STARS) give('stap-' + st.id);
    });
    return earned;
  };
})();
