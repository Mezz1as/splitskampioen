(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; }
    .bar {
      display: flex; align-items: center; gap: 14px; padding: 12px 18px; border-radius: 18px;
      background: var(--surface); border: 1px solid var(--line); transition: background-color .2s, border-color .2s;
    }
    .bar.good { background: #ecfdf3; border-color: #bbf7d0; }
    .bar.oops { background: #fff7ed; border-color: #fed7aa; }
    .bar.think { background: #eef2ff; border-color: #c7d2fe; }
    .avatar {
      flex: none; width: 52px; height: 52px; border-radius: 50%; background: #fff; border: 1px solid var(--line);
      display: grid; place-items: center; font-size: 30px;
    }
    .avatar.go { animation: bounce .6s ease-out; }
    .msg { margin: 0; font-size: 1.2rem; font-weight: 600; line-height: 1.4; min-height: 1.4em; }
    @media (max-width: 700px) {
      .bar { gap: 10px; padding: 8px 12px; border-radius: 14px; }
      .avatar { width: 40px; height: 40px; font-size: 22px; }
      .msg { font-size: 1rem; }
    }
  `;
  const FACES = { think: '🤔', good: '🥳', oops: '🙈' };

  class DkFeedback extends DK.Base {
    constructor() {
      super();
      this.render('<div class="bar"><div class="avatar" aria-hidden="true"></div><p class="msg" role="status" aria-live="polite"></p></div>', css);
    }

    say(text, mood = 'neutral') {
      this.$('.bar').className = 'bar ' + mood;
      this.$('.msg').textContent = text;
      const av = this.$('.avatar');
      av.textContent = mood === 'neutral' ? DK.theme().mascot : FACES[mood] || DK.theme().mascot;
      av.classList.remove('go');
      void av.offsetWidth;
      av.classList.add('go');
    }
  }
  customElements.define('dk-feedback', DkFeedback);
})();
