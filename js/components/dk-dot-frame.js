(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; --cell: 46px; }
    :host(.big) { --cell: 36px; }
    .frames { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .frame {
      display: grid; grid-template-columns: repeat(5, var(--cell)); gap: 6px; padding: 8px;
      background: #fff; border: 2px solid var(--line); border-radius: 16px;
    }
    .cell, button.cell {
      width: var(--cell); height: var(--cell); padding: 0; border: 0; border-radius: 12px;
      background: #f3f5fa; display: grid; place-items: center; box-shadow: none;
    }
    .cell.off { background: transparent; border: 2px dashed #eceff5; }
    .dot {
      width: 80%; height: 80%; border-radius: 50%; display: grid; place-items: center;
      color: #fff; font-weight: 800; font-size: calc(var(--cell) * .38); animation: rise .25s ease-out both;
    }
    .dot.a { background: var(--part-a); }
    .dot.b { background: var(--part-b); }
    .dot.ghost { background: transparent; border: 3px dashed #c3cad6; color: var(--ink); }
    .dot.counted { box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--ink); }
    .dot.pulse { animation: pop .3s ease-out; }
    @media (max-width: 520px) {
      :host { --cell: 36px; }
      :host(.big) { --cell: 22px; }
      .frames { gap: 8px; flex-wrap: nowrap; }
      .frame { gap: 4px; padding: 6px; border-radius: 12px; }
      .cell, button.cell { border-radius: 8px; }
    }
  `;

  /**
   * Ten-frame(s) showing the whole as dots: part a in blue, part b in orange.
   * level 'full' shows both parts, 'outline' only shows the known part (unknown cells are empty rings).
   * Unknown dots can be tapped to count them.
   */
  class DkDotFrame extends DK.Base {
    setup({ q, level = 'full', interactive = true }) {
      Object.assign(this, { q, level, interactive });
      this.size = DK.frameSize(q.stageId);
      this.classList.toggle('big', this.size > 10);
      this.counted = [];
      this.draw();
    }

    partOf(i) { return i < this.q.a ? 'a' : 'b'; }

    isTarget(i) {
      return i < this.q.whole && (this.q.missing === 'whole' || this.q.missing === this.partOf(i));
    }

    targets() {
      return Array.from({ length: this.q.whole }, (_, i) => i).filter((i) => this.isTarget(i));
    }

    lock() {
      this.interactive = false;
      this.draw();
    }

    showCounts() {
      this.counted = this.targets();
      this.draw();
    }

    async countAnimated(delay = 600, stop = () => false) {
      this.counted = [];
      for (const i of this.targets()) {
        if (stop()) return;
        this.counted.push(i);
        DK.sound.play('click');
        this.draw(i);
        await DK.sleep(delay);
      }
    }

    toggle(i) {
      const at = this.counted.indexOf(i);
      if (at >= 0) this.counted.splice(at, 1);
      else this.counted.push(i);
      DK.sound.play('click');
      this.draw(i);
      const again = this.$(`button.cell[data-i="${i}"]`);
      if (again) again.focus();
    }

    draw(pulse = -1) {
      const q = this.q;
      const cells = Array.from({ length: this.size }, (_, i) => {
        if (i >= q.whole) return '<span class="cell off"></span>';
        const part = this.partOf(i);
        const ghost = this.level === 'outline' && q.missing === part;
        const n = this.counted.indexOf(i);
        const cls = ['dot', ghost ? 'ghost' : part, n >= 0 ? 'counted' : '', i === pulse ? 'pulse' : ''].join(' ');
        const dot = `<span class="${cls}">${n >= 0 ? n + 1 : ''}</span>`;
        if (this.interactive && this.isTarget(i)) {
          return `<button type="button" class="cell" data-i="${i}" aria-label="Stip ${i + 1}${n >= 0 ? `, geteld als ${n + 1}` : ''}">${dot}</button>`;
        }
        return `<span class="cell">${dot}</span>`;
      });
      const frames = [];
      for (let f = 0; f < cells.length; f += 10) frames.push(`<div class="frame">${cells.slice(f, f + 10).join('')}</div>`);
      this.render(`<div class="frames" aria-label="Stippen">${frames.join('')}</div>`, css);
      this.$$('button.cell').forEach((b) => b.addEventListener('click', () => this.toggle(Number(b.dataset.i))));
    }
  }
  customElements.define('dk-dot-frame', DkDotFrame);
})();
