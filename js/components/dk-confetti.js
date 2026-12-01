(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 1000; }
    .p { position: absolute; top: -2rem; width: .7rem; height: 1rem; border-radius: .2rem; animation: fall var(--dur) cubic-bezier(.3,.6,.6,1) forwards; animation-delay: var(--delay); }
    .p.round { border-radius: 50%; width: .8rem; height: .8rem; }
    @keyframes fall { to { transform: translate(var(--dx), 110vh) rotate(var(--rot)); } }
  `;
  const COLORS = ['#3b82f6', '#f97316', '#22c55e', '#facc15', '#a855f7', '#ec4899'];

  class DkConfetti extends DK.Base {
    constructor() {
      super();
      this.render('', css);
    }
    burst(count = 36) {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = Math.random() < 0.4 ? 'p round' : 'p';
        el.style.background = DK.pick(COLORS);
        el.style.left = Math.random() * 100 + 'vw';
        el.style.setProperty('--dx', (Math.random() * 24 - 12) + 'vw');
        el.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        el.style.setProperty('--dur', (1.3 + Math.random()) + 's');
        el.style.setProperty('--delay', (Math.random() * 0.25) + 's');
        this.root.appendChild(el);
        setTimeout(() => el.remove(), 2800);
      }
    }
  }
  customElements.define('dk-confetti', DkConfetti);
})();
