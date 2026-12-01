(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; }
    .pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    button {
      font-size: 1.8rem; min-height: 3.9rem; padding: 0; background: var(--surface);
      border: 1px solid var(--line); box-shadow: 0 2px 0 var(--line);
    }
    button.back { background: var(--surface-2); font-size: 1.4rem; }
    button.ok { font-size: 1.5rem; }
    @media (max-width: 700px) {
      .pad { gap: 6px; grid-template-columns: repeat(6, 1fr); }
      button { min-height: 3rem; font-size: 1.45rem; border-radius: 12px; }
      button.back { font-size: 1.15rem; }
    }
  `;
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok'];

  class DkNumberPad extends DK.Base {
    constructor() {
      super();
      const label = (k) => (k === 'back' ? 'Wissen' : k === 'ok' ? 'Controleer' : k);
      const face = (k) => (k === 'back' ? '⌫' : k === 'ok' ? '✓' : k);
      const cls = (k) => (k === 'ok' ? 'ok btn-primary' : k === 'back' ? 'back' : '');
      this.render(
        `<div class="pad" role="group" aria-label="Cijfers">${KEYS.map((k) => `<button type="button" data-k="${k}" class="${cls(k)}" aria-label="${label(k)}">${face(k)}</button>`).join('')}</div>`,
        css,
      );
      this.$$('button').forEach((b) => b.addEventListener('click', () => this.emit('pad-key', { key: b.dataset.k })));
    }
    set disabled(v) {
      this.$$('button').forEach((b) => { b.disabled = !!v; });
    }
    flash(key) {
      const b = this.$(`[data-k="${key}"]`);
      if (!b) return;
      b.classList.add('pressed');
      setTimeout(() => b.classList.remove('pressed'), 150);
    }
  }
  customElements.define('dk-number-pad', DkNumberPad);
})();
