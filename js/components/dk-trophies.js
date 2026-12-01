(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; max-width: 1000px; margin: 0 auto; padding: 2rem 1rem; animation: rise .3s ease-out; }
    h1 { font-size: 2rem; margin: 0 0 1.2rem; color: var(--page-ink); }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.6rem; }
    .stat { padding: 1rem 1.2rem; }
    .stat b { display: block; font-size: 1.9rem; }
    .stat span { color: var(--muted); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 1rem; }
    .badge { text-align: center; padding: 1.2rem 1rem; }
    .badge .i { font-size: 2.6rem; }
    .badge .t { font-weight: 800; margin-top: .3rem; }
    .badge .x { font-size: .9rem; color: var(--muted); }
    .badge.off { background: #f7f8fb; box-shadow: none; }
    .badge.off .i { filter: grayscale(1); opacity: .35; }
    .actions { display: flex; gap: .8rem; flex-wrap: wrap; margin-top: 2rem; }
    .reset { color: var(--page-muted); background: transparent; font-weight: 600; }
    @media (max-width: 640px) {
      :host { padding: 1.2rem .75rem; }
      h1 { font-size: 1.6rem; }
      .stats { grid-template-columns: repeat(2, 1fr); gap: .7rem; }
      .stat { padding: .8rem 1rem; }
      .stat b { font-size: 1.5rem; }
      .grid { grid-template-columns: repeat(2, 1fr); gap: .7rem; }
      .badge { padding: .9rem .6rem; }
      .badge .i { font-size: 2.1rem; }
    }
  `;

  class DkTrophies extends DK.Base {
    connectedCallback() {
      const s = DK.storage.get();
      const badges = DK.BADGES.map((b) => {
        const on = s.badges.includes(b.id);
        return `<div class="card badge ${on ? '' : 'off'}" aria-label="${DK.esc(b.title)}${on ? '' : ' (nog niet verdiend)'}">
          <div class="i" aria-hidden="true">${b.icon}</div>
          <div class="t">${DK.esc(b.title)}</div>
          <div class="x">${DK.esc(b.text)}</div>
        </div>`;
      }).join('');
      this.render(`
        <h1>🏆 Mijn bekers</h1>
        <div class="stats">
          <div class="card stat"><b>${DK.storage.totalStars()} ⭐</b><span>sterren</span></div>
          <div class="card stat"><b>${s.totalCorrect}</b><span>keer juist</span></div>
          <div class="card stat"><b>${s.bestStreak} 🔥</b><span>beste reeks</span></div>
          <div class="card stat"><b>${s.badges.length}/${DK.BADGES.length}</b><span>bekers</span></div>
        </div>
        <div class="grid">${badges}</div>
        <div class="actions">
          <button type="button" class="back btn-primary">← Overzicht</button>
          <button type="button" class="reset">Opnieuw beginnen (voor ouders)</button>
        </div>`, css);
      this.$('.back').addEventListener('click', () => this.emit('navigate', { to: 'path' }));
      this.$('.reset').addEventListener('click', () => {
        if (window.confirm('Alle sterren en bekers wissen en opnieuw beginnen?')) {
          DK.storage.reset();
          this.emit('progress-changed');
          this.emit('navigate', { to: 'start' });
        }
      });
      this.$('.back').focus();
    }
  }
  customElements.define('dk-trophies', DkTrophies);
})();
