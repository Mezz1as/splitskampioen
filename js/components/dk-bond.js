(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; }
    svg { display: block; width: 100%; max-width: 330px; margin: 0 auto; overflow: visible; }
    svg.shake { animation: shake .4s; }
    line { stroke: #d4d9e4; stroke-width: 6; stroke-linecap: round; }
    circle { stroke-width: 5; transition: fill .2s, stroke .2s; }
    text { font-family: var(--font); font-size: 38px; font-weight: 800; fill: var(--ink); }
    g { transform-box: fill-box; transform-origin: center; }
    .w circle { fill: #f3f4f8; stroke: #9aa3b5; }
    .pa circle { fill: var(--part-a-soft); stroke: var(--part-a); }
    .pb circle { fill: var(--part-b-soft); stroke: var(--part-b); }
    .slot circle { fill: #fff; stroke-dasharray: 9 7; }
    .slot.empty text { fill: #b8c0cc; }
    .slot.good circle, .slot.solved circle { fill: #dcfce7; stroke: var(--success); stroke-dasharray: none; }
    .slot.good text, .slot.solved text { fill: #15803d; }
    .slot.good { animation: pop .4s ease-out; }
    .hl circle { stroke-width: 9; }
    .hl { animation: bounce .8s ease-in-out infinite; }
  `;

  /** Number bond ("splitsbeen"): whole on top, two parts below. One of them can be the answer slot. */
  class DkBond extends DK.Base {
    set(q, opts = {}) {
      this.q = q;
      this.input = opts.input || '';
      this.state = opts.state || '';
      this.highlight = opts.highlight || null;
      this.draw();
    }

    update(patch) {
      Object.assign(this, patch);
      this.draw();
    }

    shake() {
      const svg = this.$('svg');
      if (!svg) return;
      svg.classList.remove('shake');
      void svg.getBoundingClientRect();
      svg.classList.add('shake');
    }

    draw() {
      const q = this.q;
      if (!q) return;
      const node = (key, cx, cy, r, cls) => {
        const isSlot = q.missing === key;
        const shown = this.state === 'good' || this.state === 'solved';
        const value = isSlot ? (shown ? q.answer : this.input || '?') : q[key];
        const classes = [cls, isSlot ? 'slot' : '', isSlot ? this.state : '', isSlot && !shown && !this.input ? 'empty' : '', this.highlight === key ? 'hl' : ''].join(' ');
        return `<g class="${classes}"><circle cx="${cx}" cy="${cy}" r="${r}"></circle><text x="${cx}" y="${cy}" dy=".35em" text-anchor="middle">${value}</text></g>`;
      };
      const say = (k) => (q.missing === k ? 'wat' : q[k]);
      this.render(`
        <svg viewBox="0 0 300 232" role="img" aria-label="Splitsbeen: ${say('whole')} is ${say('a')} en ${say('b')}">
          <line x1="150" y1="62" x2="72" y2="170"></line>
          <line x1="150" y1="62" x2="228" y2="170"></line>
          ${node('whole', 150, 54, 46, 'w')}
          ${node('a', 72, 182, 42, 'pa')}
          ${node('b', 228, 182, 42, 'pb')}
        </svg>`, css);
    }
  }
  customElements.define('dk-bond', DkBond);
})();
