(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; max-width: 520px; margin: 3rem auto; padding: 0 1rem; text-align: center; animation: rise .3s ease-out; }
    .card { padding: 2rem 2rem 2.2rem; }
    dk-bond { max-width: 220px; margin: 0 auto .5rem; }
    h1 { font-size: 2rem; margin: .4rem 0 .3rem; letter-spacing: -.01em; }
    p { font-size: 1.15rem; color: var(--muted); margin: 0 0 1.6rem; }
    label { display: block; font-size: 1.1rem; font-weight: 700; margin-bottom: .5rem; text-align: left; }
    input {
      font: inherit; font-size: 1.5rem; font-weight: 700; width: 100%;
      padding: .65rem 1rem; border-radius: 14px; border: 2px solid var(--line); background: #fff;
    }
    input:focus { border-color: var(--primary); }
    .play { width: 100%; font-size: 1.3rem; margin-top: 1rem; padding: .9em; }
    @media (max-width: 520px) {
      :host { margin: 1.2rem auto; padding: 0 .75rem; }
      .card { padding: 1.4rem 1.1rem; }
      h1 { font-size: 1.7rem; }
    }
  `;

  class DkStartScreen extends DK.Base {
    connectedCallback() {
      const name = DK.storage.get().name;
      this.render(`
        <form class="card" autocomplete="off">
          <dk-bond aria-hidden="true"></dk-bond>
          <h1>Splitskampioen</h1>
          <p>Leer getallen splitsen, stap voor stap.</p>
          <label for="name">Hoe heet jij?</label>
          <input id="name" name="name" maxlength="16" value="${DK.esc(name)}" placeholder="Jouw naam">
          <button type="submit" class="play btn-primary">Starten →</button>
        </form>`, css);
      this.$('dk-bond').set({ whole: 5, a: 2, b: 3, missing: 'none' });
      this.$('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const value = this.$('#name').value.trim().slice(0, 16);
        DK.storage.update((s) => { s.name = value; });
        DK.sound.play('click');
        this.emit('navigate', { to: 'path' });
      });
      setTimeout(() => this.$('#name') && this.$('#name').focus(), 50);
    }
  }
  customElements.define('dk-start-screen', DkStartScreen);
})();
