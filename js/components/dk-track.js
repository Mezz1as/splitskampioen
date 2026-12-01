(function () {
  'use strict';
  const DK = window.DK;
  const INSET = 14;
  const RESERVE = 50; // room for the goal on the right
  const css = `
    :host { display: block; width: 100%; max-width: 440px; }
    .track { position: relative; height: 54px; }
    .line, .fill { position: absolute; left: ${INSET}px; top: 50%; height: 6px; margin-top: -3px; border-radius: 999px; }
    .line { right: ${RESERVE - INSET}px; background: repeating-linear-gradient(90deg, var(--track) 0 10px, transparent 10px 18px); }
    .fill { background: var(--primary); transition: width .7s ease; }
    .stone {
      position: absolute; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%;
      background: var(--surface); border: 2px solid var(--track); transition: background-color .3s, border-color .3s;
    }
    .stone.star { background: #facc15; border-color: #eab308; }
    .stone.ok { background: var(--primary-soft); border-color: var(--primary); }
    .stone.miss { background: #e5e7eb; border-color: #cbd5e1; }
    .goal { position: absolute; right: 2px; top: 50%; transform: translateY(-50%); font-size: 34px; line-height: 1; }
    .goal.reached { animation: pop .5s ease-out, bounce 1s .5s ease-in-out infinite; }
    .walker {
      position: absolute; top: 50%; font-size: 34px; line-height: 1; z-index: 1;
      transform: translate(-50%, -62%); transition: left .7s cubic-bezier(.3, 1.3, .5, 1);
    }
    .walker span { display: inline-block; transform: var(--wt); }
    .walker.hop span { animation: hop .7s ease-out; }
    @keyframes hop { 0%, 100% { translate: 0 0; } 40% { translate: 0 -14px; } }
  `;
  const at = (k, n) => `calc(${INSET}px + (100% - ${RESERVE}px) * ${k / n})`;

  /** Round progress: the theme character walks towards its goal, one step per answered question. */
  class DkTrack extends DK.Base {
    update({ n, results }) {
      const theme = DK.theme();
      const k = results.filter(Boolean).length;
      const moved = this.k !== undefined && k > this.k;
      this.k = k;
      const stones = Array.from({ length: n - 1 }, (_, i) => `<span class="stone ${results[i] || ''}" style="left:${at(i + 1, n)}"></span>`).join('');
      this.render(`
        <div class="track" role="img" aria-label="Vraag ${Math.min(k + 1, n)} van ${n}">
          <div class="line"></div>
          <div class="fill" style="width:calc((100% - ${RESERVE}px) * ${k / n})"></div>
          ${stones}
          <div class="goal ${k >= n ? 'reached' : ''}">${theme.goal}</div>
          <div class="walker ${moved ? 'hop' : ''}" style="left:${at(Math.max(k - (moved ? 1 : 0), 0), n)}"><span style="--wt:${theme.walkerTf}">${theme.walker}</span></div>
        </div>`, css);
      if (moved) {
        // Render at the old spot first so the transition animates the step forward.
        const w = this.$('.walker');
        requestAnimationFrame(() => requestAnimationFrame(() => { w.style.left = at(k, n); }));
      }
    }
  }
  customElements.define('dk-track', DkTrack);
})();
