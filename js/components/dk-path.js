(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; max-width: 1160px; margin: 0 auto; padding: 2rem 1rem; animation: rise .3s ease-out; }
    h1 { font-size: 2rem; margin: 0 0 .3rem; letter-spacing: -.01em; color: var(--page-ink); }
    .sub { color: var(--page-muted); font-size: 1.1rem; margin: 0 0 1.6rem; }
    h2 { font-size: 1.35rem; margin: 2.4rem 0 .9rem; color: var(--page-ink); }
    .next-theme {
      display: inline-flex; align-items: center; gap: .5rem; margin: -.8rem 0 1.6rem; padding: .45rem .9rem;
      border-radius: 999px; background: var(--surface); border: 1px solid var(--line); font-weight: 700;
    }
    .themes { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
    .theme {
      display: flex; flex-direction: column; align-items: center; gap: .35rem; padding: 1rem;
      background: var(--surface); border: 2px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow);
    }
    .theme.sel { border-color: var(--primary); box-shadow: 0 12px 30px -14px var(--primary); }
    .theme:disabled { opacity: 1; background: #f7f8fb; box-shadow: none; }
    .theme:disabled .pv { filter: grayscale(1); opacity: .35; }
    .pv { font-size: 2.1rem; display: flex; align-items: center; gap: .3rem; }
    .pv .w { display: inline-block; }
    .pv .dots { font-size: 1rem; color: #c3cad6; letter-spacing: .15em; }
    .tn { font-size: 1.1rem; font-weight: 800; }
    .ts { font-size: .9rem; font-weight: 700; color: var(--muted); }
    .theme.sel .ts { color: var(--primary); }
    ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; }
    @media (max-width: 1000px) { ol { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); } }
    li { display: flex; flex-direction: column; gap: .5rem; }
    .go {
      flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: .35rem; text-align: left;
      padding: 1.1rem; border-radius: var(--radius); background: var(--surface); border: 2px solid var(--line);
      box-shadow: var(--shadow); font-weight: 600;
    }
    .go:hover:not(:disabled) { border-color: #c7cbe0; }
    li.current .go { border-color: var(--primary); box-shadow: 0 12px 30px -14px var(--primary); }
    .row { display: flex; width: 100%; justify-content: space-between; align-items: center; }
    .num { font-size: .85rem; font-weight: 800; color: var(--primary); background: var(--primary-soft); border-radius: 999px; padding: .2rem .65rem; }
    .range { font-size: .85rem; color: var(--muted); font-weight: 700; }
    .icon { font-size: 2.2rem; margin: .4rem 0 .1rem; }
    .t { font-size: 1.2rem; font-weight: 800; }
    .s { font-size: .95rem; color: var(--muted); min-height: 2.6em; }
    .bar { width: 100%; height: 10px; border-radius: 999px; background: var(--surface-2); overflow: hidden; margin-top: .4rem; }
    .bar span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--part-a), var(--primary)); }
    .meta { font-size: .9rem; font-weight: 700; color: var(--muted); }
    .meta.done { color: var(--success); }
    li.locked .go { background: #f7f8fb; box-shadow: none; opacity: 1; }
    li.locked .icon, li.locked .t, li.locked .num { opacity: .5; }
    .demo { font-size: .95rem; padding: .55em; background: transparent; color: var(--link); }
    .demo:hover { background: var(--primary-soft); }
    .actions { display: flex; gap: .8rem; margin-top: 2rem; flex-wrap: wrap; }
    @media (max-width: 640px) {
      :host { padding: 1.2rem .75rem; }
      h1 { font-size: 1.6rem; }
      .sub { font-size: 1rem; margin-bottom: 1.2rem; }
      .next-theme { margin: -.4rem 0 1.2rem; font-size: .95rem; border-radius: 14px; }
      ol { grid-template-columns: 1fr; gap: .8rem; }
      li { gap: .15rem; }
      /* Compact card: icon on the left, text on the right. */
      .go {
        display: grid; grid-template-columns: 3rem 1fr; column-gap: .8rem; row-gap: .2rem; align-items: center;
        grid-template-areas: "icon row" "icon t" "icon s" "icon bar" "icon meta"; padding: .9rem 1rem;
      }
      .icon { grid-area: icon; margin: 0; font-size: 2.2rem; text-align: center; }
      .row { grid-area: row; }
      .t { grid-area: t; font-size: 1.1rem; }
      .s { grid-area: s; min-height: 0; font-size: .9rem; }
      .bar { grid-area: bar; margin-top: .2rem; }
      .meta { grid-area: meta; }
      .demo { padding: .4em; }
      h2 { margin-top: 1.8rem; }
      .themes { grid-template-columns: repeat(2, 1fr); gap: .7rem; }
      .theme { padding: .8rem .5rem; }
      .pv { font-size: 1.7rem; gap: .2rem; }
      .pv .dots { font-size: .8rem; }
      .actions { margin-top: 1.5rem; }
      .actions button { flex: 1; }
    }
  `;

  class DkPath extends DK.Base {
    constructor() {
      super();
      this.onKey = this.onKey.bind(this);
    }

    connectedCallback() {
      this.draw();
      document.addEventListener('keydown', this.onKey);
    }

    disconnectedCallback() {
      document.removeEventListener('keydown', this.onKey);
    }

    draw(keepFocus = false) {
      const s = DK.storage.get();
      const name = s.name ? DK.esc(s.name) : 'kampioen';
      const top = Math.max(...DK.STAGES.filter((st) => DK.storage.isUnlocked(st.id)).map((st) => st.id));
      const cards = DK.STAGES.map((st) => {
        const locked = !DK.storage.isUnlocked(st.id);
        const stars = s.stages[st.id].stars;
        const pct = Math.min(stars, DK.UNLOCK_STARS) / DK.UNLOCK_STARS * 100;
        const need = DK.UNLOCK_STARS - (s.stages[st.id - 1] ? s.stages[st.id - 1].stars : 0);
        const meta = locked
          ? `<span class="meta">🔒 Nog ${need} ⭐ bij stap ${st.id - 1}</span>`
          : stars >= DK.UNLOCK_STARS
            ? `<span class="meta done">✓ Gehaald · ${stars} ⭐</span>`
            : `<span class="meta">${stars} / ${DK.UNLOCK_STARS} ⭐</span>`;
        return `
          <li class="${locked ? 'locked' : ''} ${st.id === top ? 'current' : ''}">
            <button type="button" class="go" data-id="${st.id}" ${locked ? 'disabled' : ''}
              aria-label="Stap ${st.id}: ${DK.esc(st.title)}, ${st.range}. ${stars} sterren.${locked ? ' Op slot.' : ''}">
              <span class="row"><span class="num">Stap ${st.id}</span><span class="range">${st.range}</span></span>
              <span class="icon" aria-hidden="true">${st.icon}</span>
              <span class="t">${DK.esc(st.title)}</span>
              <span class="s">${DK.esc(st.subtitle)}</span>
              ${locked ? '' : `<span class="bar" aria-hidden="true"><span style="width:${pct}%"></span></span>`}
              ${meta}
            </button>
            ${locked ? '' : `<button type="button" class="demo" data-id="${st.id}">▶ Voorbeeld bekijken</button>`}
          </li>`;
      }).join('');
      const total = DK.storage.totalStars();
      const current = DK.theme();
      const nt = DK.nextTheme();
      const themes = DK.THEMES.map((t) => {
        const locked = !DK.isThemeUnlocked(t);
        const sel = t.id === current.id;
        const status = locked ? `🔒 ${t.stars} ⭐` : sel ? '✓ Gekozen' : 'Kiezen';
        return `<button type="button" class="theme ${sel ? 'sel' : ''}" data-theme="${t.id}" ${locked ? 'disabled' : ''} aria-pressed="${sel}"
            aria-label="Thema ${DK.esc(t.name)}${locked ? `, op slot tot ${t.stars} sterren` : ''}">
          <span class="pv" aria-hidden="true"><span class="w" style="transform:${t.walkerTf}">${t.walker}</span><span class="dots">•••</span>${t.goal}</span>
          <span class="tn">${DK.esc(t.name)}</span>
          <span class="ts">${status}</span>
        </button>`;
      }).join('');
      this.render(`
        <h1>Hoi ${name}! 👋</h1>
        <p class="sub">Kies een stap. Met ${DK.UNLOCK_STARS} ⭐ open je de volgende.</p>
        ${nt ? `<div class="next-theme">🎁 Nog ${nt.stars - total} ⭐ tot een nieuw thema: ${nt.walker} ${DK.esc(nt.name)}</div>` : ''}
        <ol>${cards}</ol>
        <h2>Thema's</h2>
        <div class="themes">${themes}</div>
        <div class="actions">
          <button type="button" class="trophies btn-outline">🏆 Mijn bekers</button>
          <button type="button" class="who btn-outline">Andere naam</button>
        </div>`, css);
      this.$$('.theme').forEach((b) => b.addEventListener('click', () => this.pickTheme(b.dataset.theme)));
      this.$$('.go').forEach((b) => b.addEventListener('click', () => this.open(Number(b.dataset.id))));
      this.$$('.demo').forEach((b) => b.addEventListener('click', () => this.open(Number(b.dataset.id), true)));
      this.$('.trophies').addEventListener('click', () => this.emit('navigate', { to: 'trophies' }));
      this.$('.who').addEventListener('click', () => this.emit('navigate', { to: 'start' }));
      if (!keepFocus) {
        const focusBtn = this.$(`.go[data-id="${top}"]`);
        if (focusBtn) setTimeout(() => focusBtn.focus(), 30);
      }
    }

    pickTheme(id) {
      const t = DK.getTheme(id);
      if (!DK.isThemeUnlocked(t)) return;
      DK.storage.update((s) => { s.theme = t.id; });
      DK.applyTheme();
      DK.sound.play('pop');
      this.draw(true);
      const btn = this.$(`.theme[data-theme="${t.id}"]`);
      if (btn) btn.focus();
    }

    open(id, demo) {
      if (!DK.storage.isUnlocked(id)) return;
      DK.sound.play('click');
      this.emit('navigate', { to: 'exercise', stageId: id, demo });
    }

    onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || DK.isTypingTarget(e)) return;
      if (/^[1-5]$/.test(e.key)) this.open(Number(e.key));
    }
  }
  customElements.define('dk-path', DkPath);
})();
