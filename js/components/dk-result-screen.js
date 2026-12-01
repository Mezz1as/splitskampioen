(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; max-width: 560px; margin: 3rem auto; padding: 0 1rem; text-align: center; animation: rise .3s ease-out; }
    .card { padding: 2rem; }
    .scene {
      position: relative; height: 96px; margin: 0 auto .6rem; max-width: 300px; border-radius: 18px;
      background: var(--primary-soft); overflow: hidden;
    }
    .scene .g { position: absolute; right: 22%; top: 50%; margin-top: -27px; font-size: 54px; line-height: 1; animation: bounce 1s 1.1s ease-in-out 3; }
    .scene .w { position: absolute; top: 50%; left: calc(78% - 120px); transform: translateY(-50%); font-size: 54px; line-height: 1; animation: arrive 1.1s cubic-bezier(.3,1.2,.5,1) both; }
    .scene .w span { display: inline-block; transform: var(--wt); }
    @keyframes arrive { from { left: -60px; } }
    .finish { font-weight: 700; color: var(--muted); margin: 0 0 .8rem; }
    .score { font-weight: 700; margin: 0 0 .2rem; }
    h1 { font-size: 1.9rem; margin: 0 0 .3rem; }
    .stars { font-size: 1.7rem; letter-spacing: .15em; margin: .3rem 0 1rem; }
    .stars span { display: inline-block; animation: pop .4s both; }
    .note { font-weight: 700; border-radius: 14px; padding: .8rem 1rem; margin: .6rem 0; }
    .unlock { background: #ecfdf3; color: #15803d; }
    .badges { background: #fff7d6; }
    .theme-note { background: var(--primary-soft); display: flex; align-items: center; justify-content: center; gap: .8rem; flex-wrap: wrap; }
    .theme-note button { padding: .45em .9em; }
    .actions { display: flex; gap: .8rem; justify-content: center; flex-wrap: wrap; margin-top: 1.4rem; }
    @media (max-width: 520px) {
      :host { margin: 1.2rem auto; padding: 0 .75rem; }
      .card { padding: 1.4rem 1rem; }
      h1 { font-size: 1.6rem; }
      .actions button { flex: 1 1 100%; }
    }
  `;

  class DkResultScreen extends DK.Base {
    show({ stageId, correct, total, newlyUnlocked, badges = [], newThemes = [] }) {
      const theme = DK.theme();
      const ratio = correct / total;
      const title = ratio === 1 ? 'Perfect!' : ratio >= 0.67 ? 'Super gedaan!' : ratio >= 0.34 ? 'Goed bezig!' : 'Goed geoefend!';
      const nextStage = DK.getStage(stageId + 1);
      const stars = Array.from({ length: total }, (_, i) => `<span style="animation-delay:${i * 0.12}s">${i < correct ? '⭐' : '☆'}</span>`).join('');
      const uniqueBadges = badges.filter((b, i, arr) => b && arr.findIndex((x) => x && x.id === b.id) === i);
      const newTheme = newThemes[newThemes.length - 1];
      this.render(`
        <div class="card">
          <div class="scene" aria-hidden="true"><span class="g">${theme.goal}</span><span class="w"><span style="--wt:${theme.walkerTf}">${theme.walker}</span></span></div>
          <p class="finish">${DK.esc(theme.finish)}</p>
          <h1>${title}</h1>
          <p class="score">${correct} van de ${total} goed</p>
          <div class="stars" aria-hidden="true">${stars}</div>
          ${newTheme ? `<div class="note theme-note">🎁 Nieuw thema: ${newTheme.walker} ${DK.esc(newTheme.name)}! <button type="button" class="try btn-primary" data-theme="${newTheme.id}">Kies dit thema</button></div>` : ''}
          ${newlyUnlocked && nextStage ? `<div class="note unlock">🎉 Stap ${nextStage.id} is open: ${DK.esc(nextStage.title)}</div>` : ''}
          ${uniqueBadges.length ? `<div class="note badges">Nieuwe bekers: ${uniqueBadges.map((b) => `${b.icon} ${DK.esc(b.title)}`).join(' · ')}</div>` : ''}
          <div class="actions">
            ${newlyUnlocked && nextStage ? '<button type="button" class="nextstage btn-primary">Naar stap ' + nextStage.id + ' →</button>' : ''}
            <button type="button" class="again ${newlyUnlocked ? 'btn-outline' : 'btn-primary'}">Nog eens</button>
            <button type="button" class="path btn-outline">Overzicht</button>
          </div>
        </div>`, css);
      const go = (detail) => { DK.sound.play('click'); this.emit('navigate', detail); };
      if (this.$('.nextstage')) this.$('.nextstage').addEventListener('click', () => go({ to: 'exercise', stageId: stageId + 1 }));
      const tryBtn = this.$('.try');
      if (tryBtn) {
        tryBtn.addEventListener('click', () => {
          DK.storage.update((s) => { s.theme = tryBtn.dataset.theme; });
          DK.applyTheme();
          DK.sound.play('pop');
          this.show({ stageId, correct, total, newlyUnlocked, badges, newThemes: [] });
        });
      }
      this.$('.again').addEventListener('click', () => go({ to: 'exercise', stageId }));
      this.$('.path').addEventListener('click', () => go({ to: 'path' }));
      (this.$('.nextstage') || this.$('.again')).focus();
      if (ratio >= 0.5) {
        DK.sound.play('win');
        if (DK.confetti) DK.confetti.burst(60);
      }
    }
  }
  customElements.define('dk-result-screen', DkResultScreen);
})();
