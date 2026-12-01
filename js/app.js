(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; min-height: 100vh; }
    header {
      position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: .8rem;
      padding: calc(.7rem + env(safe-area-inset-top)) calc(1.25rem + env(safe-area-inset-right)) .7rem calc(1.25rem + env(safe-area-inset-left));
      background: var(--header-bg); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line);
    }
    .brand { display: flex; align-items: center; gap: .6rem; font-size: 1.25rem; font-weight: 800; margin-right: auto; letter-spacing: -.01em; color: var(--page-ink); }
    .stars { font-weight: 800; background: #fff7d6; border-radius: 999px; padding: .35rem .9rem; }
    .sound { width: 2.6rem; height: 2.6rem; padding: 0; font-size: 1.15rem; }
    @media (max-width: 520px) {
      header { padding: calc(.5rem + env(safe-area-inset-top)) calc(.75rem + env(safe-area-inset-right)) .5rem calc(.75rem + env(safe-area-inset-left)); gap: .5rem; }
      .brand { font-size: 1.05rem; gap: .45rem; }
      .brand svg { width: 24px; height: 24px; }
      .stars { padding: .25rem .7rem; }
      .sound { width: 2.3rem; height: 2.3rem; }
    }
  `;
  const LOGO = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
    <path d="M15 9 L7 21 M15 9 L23 21" stroke="#c7cbe0" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="15" cy="8" r="6" fill="#6d5efc"/><circle cx="7" cy="22" r="5" fill="#3b82f6"/><circle cx="23" cy="22" r="5" fill="#f97316"/></svg>`;

  class DkApp extends DK.Base {
    constructor() {
      super();
      this.onKey = this.onKey.bind(this);
      this.render(`
        <header>
          <div class="brand">${LOGO}Splitskampioen</div>
          <div class="stars" aria-label="Sterren">⭐ <span class="count">0</span></div>
          <button type="button" class="sound btn-outline" aria-label="Geluid aan of uit">🔔</button>
        </header>
        <main id="view"></main>
        <dk-confetti></dk-confetti>`, css);
    }

    connectedCallback() {
      DK.confetti = this.$('dk-confetti');
      DK.applyTheme();
      const s = DK.storage.get();
      DK.sound.setEnabled(s.sound);
      this.$('.sound').addEventListener('click', () => this.toggleSound());
      this.root.addEventListener('navigate', (e) => this.go(e.detail.to, e.detail));
      this.root.addEventListener('round-complete', (e) => this.go('result', e.detail));
      this.root.addEventListener('progress-changed', () => { DK.applyTheme(); this.updateHeader(); });
      document.addEventListener('keydown', this.onKey);
      this.go(s.name ? 'path' : 'start');
    }

    toggleSound() {
      DK.storage.update((s) => { s.sound = !s.sound; });
      DK.sound.setEnabled(DK.storage.get().sound);
      DK.sound.play('click');
      this.updateHeader();
    }

    updateHeader() {
      const s = DK.storage.get();
      this.$('.count').textContent = DK.storage.totalStars();
      const snd = this.$('.sound');
      snd.textContent = s.sound ? '🔔' : '🔕';
      snd.setAttribute('aria-pressed', String(s.sound));
    }

    go(route, opts = {}) {
      const view = this.$('#view');
      view.innerHTML = '';
      this.route = route;
      this.updateHeader();
      window.scrollTo(0, 0);
      if (route === 'exercise') {
        const stage = DK.getStage(opts.stageId);
        if (!stage || !DK.storage.isUnlocked(stage.id)) return this.go('path');
        const el = document.createElement('dk-exercise');
        view.appendChild(el);
        const demo = opts.demo != null ? !!opts.demo : !DK.storage.get().stages[stage.id].seenDemo;
        el.start(stage.id, { demo });
      } else if (route === 'result') {
        const el = document.createElement('dk-result-screen');
        view.appendChild(el);
        el.show(opts);
      } else {
        const tag = { start: 'dk-start-screen', trophies: 'dk-trophies' }[route] || 'dk-path';
        view.appendChild(document.createElement(tag));
      }
    }

    onKey(e) {
      if (e.key === 'Escape' && this.route !== 'path' && this.route !== 'start') {
        e.preventDefault();
        this.go('path');
      }
    }
  }
  customElements.define('dk-app', DkApp);
})();
