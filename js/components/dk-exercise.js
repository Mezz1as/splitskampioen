(function () {
  'use strict';
  const DK = window.DK;
  const css = `
    :host { display: block; max-width: 1100px; margin: 0 auto; padding: 1rem 1rem 2rem; animation: rise .3s ease-out; }
    .top { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .home { font-size: 1.3rem; width: 3rem; height: 3rem; padding: 0; }
    .title { font-size: 1.25rem; font-weight: 800; display: flex; align-items: center; gap: .6rem; color: var(--page-ink); }
    .chip { font-size: .85rem; font-weight: 800; color: var(--primary); background: var(--primary-soft); padding: .3rem .7rem; border-radius: 999px; }
    .progress { display: flex; flex: 1; justify-content: center; min-width: 220px; }
    .demo-tag { font-weight: 800; color: var(--primary); background: var(--primary-soft); padding: .35rem .9rem; border-radius: 999px; }
    .streak { font-weight: 800; color: #f97316; min-width: 7rem; text-align: right; }
    dk-feedback { margin-bottom: 1rem; }
    .layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(250px, 1fr); gap: 1rem; align-items: start; }
    @media (max-width: 700px) {
      :host { padding: .6rem .6rem 0; }
      .top { gap: .5rem .7rem; margin-bottom: .6rem; }
      .home { width: 2.6rem; height: 2.6rem; font-size: 1.1rem; }
      .title { font-size: 1.05rem; }
      .progress { order: 3; flex-basis: 100%; }
      .streak { min-width: 0; margin-left: auto; }
      dk-feedback { margin-bottom: .6rem; }
      .layout { grid-template-columns: 1fr; gap: .6rem; }
      .card { padding: 1rem; }
      .prompt { font-size: 1.3rem; }
      .eq { font-size: 1.6rem; }
      dk-bond { max-width: 250px; }
      /* Keep the number pad in reach on phones; the task scrolls underneath. */
      .side {
        position: sticky; bottom: 0; z-index: 5; gap: .6rem; padding: .75rem .75rem calc(.75rem + env(safe-area-inset-bottom));
        border-radius: var(--radius) var(--radius) 0 0; box-shadow: 0 -10px 30px -14px rgba(15, 23, 42, .35);
      }
      .next { padding: .7em; }
      .side.has-next dk-number-pad { display: none; }
    }
    @media (max-width: 700px), (hover: none) { .kbd { display: none; } }
    .task { display: flex; flex-direction: column; align-items: center; gap: .75rem; }
    .prompt { margin: 0; font-size: 1.6rem; font-weight: 800; align-self: flex-start; }
    dk-bond { width: 100%; }
    .eq { margin: 0; display: flex; gap: .45rem; align-items: center; font-size: 2rem; font-weight: 800; }
    .eq .op { color: var(--muted); }
    .eq .slot { min-width: 2.6rem; text-align: center; padding: 0 .35rem; border-radius: 10px; border: 2px dashed #c3cad6; color: var(--muted); }
    .eq .slot.ok { border: 2px solid var(--success); background: #dcfce7; color: #15803d; }
    .frame-host { width: 100%; }
    .think { text-align: center; color: var(--muted); font-weight: 700; margin: .5rem 0; }
    .tools { display: flex; align-items: center; gap: 1rem; min-height: 2.8rem; }
    .help { background: #fff7d6; }
    .tip { color: var(--muted); font-weight: 600; }
    .side { display: flex; flex-direction: column; gap: .8rem; }
    .next { font-size: 1.3rem; padding: .9em; animation: rise .25s ease-out; }
    .kbd { margin: 0; color: var(--muted); font-size: .9rem; text-align: center; line-height: 1.6; }
    kbd { font: inherit; font-weight: 700; background: var(--surface-2); border: 1px solid var(--line); border-radius: 6px; padding: 0 .35rem; }
  `;

  class DkExercise extends DK.Base {
    constructor() {
      super();
      this.onKey = this.onKey.bind(this);
    }

    connectedCallback() {
      this.aborted = false;
      document.addEventListener('keydown', this.onKey);
    }

    disconnectedCallback() {
      this.aborted = true;
      this.demoToken = null;
      document.removeEventListener('keydown', this.onKey);
    }

    start(stageId, { demo = false } = {}) {
      this.stage = DK.getStage(stageId);
      this.questions = DK.generateRound(this.stage.id);
      this.results = [];
      this.roundBadges = [];
      this.index = 0;
      this.correct = 0;
      this.streak = 0;
      this.fadeStreak = 0;
      this.nextUnlockedAtStart = DK.storage.isUnlocked(this.stage.id + 1);
      this.starsAtStart = DK.storage.totalStars();
      this.shell();
      if (demo) this.runDemo();
      else this.loadQuestion();
    }

    shell() {
      this.render(`
        <div class="top">
          <button type="button" class="home btn-outline" aria-label="Terug naar het overzicht">←</button>
          <div class="title"><span class="chip">Stap ${this.stage.id}</span>${DK.esc(this.stage.title)}</div>
          <div class="progress"><dk-track></dk-track><span class="demo-tag" hidden>Voorbeeld</span></div>
          <div class="streak" aria-live="polite"></div>
        </div>
        <dk-feedback></dk-feedback>
        <div class="layout">
          <section class="card task">
            <p class="prompt"></p>
            <dk-bond></dk-bond>
            <p class="eq" hidden></p>
            <div class="frame-host"></div>
            <div class="tools">
              <button type="button" class="help" hidden>💡 Hulp</button>
              <span class="tip"></span>
            </div>
          </section>
          <section class="card side">
            <dk-number-pad></dk-number-pad>
            <button type="button" class="next btn-primary" hidden>Verder</button>
            <button type="button" class="skip btn-outline" hidden>Voorbeeld overslaan</button>
            <p class="kbd">Typ een getal · <kbd>Enter</kbd> controleren<br><kbd>H</kbd> hulp · <kbd>Esc</kbd> terug</p>
          </section>
        </div>`, css);
      this.fb = this.$('dk-feedback');
      this.bond = this.$('dk-bond');
      this.pad = this.$('dk-number-pad');
      this.track = this.$('dk-track');
      this.$('.home').addEventListener('click', () => this.emit('navigate', { to: 'path' }));
      this.$('.help').addEventListener('click', () => this.useHelp());
      this.$('.next').addEventListener('click', () => this.nextAction && this.nextAction());
      this.$('.skip').addEventListener('click', () => this.endDemo());
      this.pad.addEventListener('pad-key', (e) => this.onPad(e.detail.key));
    }

    // ---------- helpers ----------
    say(text, mood = 'neutral') { this.fb.say(text, mood); }

    baseLevel() {
      const id = this.stage.id;
      if (id <= 2) return 0;
      if (id === 3) return DK.storage.get().stages[3].fade;
      return 2;
    }

    // Both parts are visible when the whole is asked, so there is no "outline" step there.
    frameLevel() {
      if (this.level >= 2) return null;
      return this.q.missing === 'whole' ? 'full' : DK.SUPPORT[this.level];
    }

    applyLevel({ interactive = true } = {}) {
      const host = this.$('.frame-host');
      host.innerHTML = '';
      this.frame = null;
      const lvl = this.frameLevel();
      if (lvl) {
        const f = document.createElement('dk-dot-frame');
        host.appendChild(f);
        f.setup({ q: this.q, level: lvl, interactive });
        this.frame = f;
      } else if (this.stage.id === 3) {
        host.innerHTML = '<p class="think">Denk aan de stippen in je hoofd 🧠</p>';
      }
      this.$('.help').hidden = !(this.stage.id >= 3 && this.level > 0 && this.phase === 'answer');
      this.$('.tip').textContent = lvl && interactive ? 'Tik op de stippen om te tellen.' : '';
    }

    renderEq(filled) {
      const q = this.q;
      const eq = this.$('.eq');
      const val = filled ? q.answer : this.input || '?';
      const v = (k) => (q.missing === k ? `<span class="slot ${filled ? 'ok' : ''}">${val}</span>` : `<span>${q[k]}</span>`);
      const op = (o) => `<span class="op">${o}</span>`;
      eq.innerHTML = q.missing === 'whole'
        ? `${v('a')}${op('+')}${v('b')}${op('=')}${v('whole')}`
        : `${v('whole')}${op('=')}${v('a')}${op('+')}${v('b')}`;
      eq.hidden = false;
    }

    refreshInput() {
      this.bond.update({ input: this.input });
      if (!this.$('.eq').hidden) this.renderEq(false);
    }

    showNext(label, action) {
      const btn = this.$('.next');
      btn.textContent = label;
      btn.hidden = false;
      this.$('.side').classList.add('has-next');
      this.nextAction = action;
      btn.focus();
    }

    hideNext() {
      this.$('.next').hidden = true;
      this.$('.side').classList.remove('has-next');
      this.nextAction = null;
    }

    renderProgress() {
      this.track.hidden = false;
      this.$('.demo-tag').hidden = true;
      this.track.update({ n: this.questions.length, results: this.results });
    }

    renderStreak() {
      this.$('.streak').textContent = this.streak >= 2 ? `🔥 ${this.streak} op rij` : '';
    }

    // ---------- question flow ----------
    loadQuestion() {
      const q = (this.q = this.questions[this.index]);
      this.attempts = 0;
      this.input = '';
      this.usedHelp = false;
      this.phase = 'answer';
      this.level = this.baseLevel();
      this.hideNext();
      this.$('.skip').hidden = true;
      this.$('.prompt').textContent = DK.text.prompt(q);
      this.bond.set(q);
      // Stages 1-2 show the written sum only afterwards, as a bridge from picture to notation.
      if (this.stage.id >= 3) this.renderEq(false);
      else this.$('.eq').hidden = true;
      this.applyLevel();
      this.pad.disabled = false;
      this.renderProgress();
      this.renderStreak();
      this.say(DK.text.ask(q), 'neutral');
    }

    useHelp(auto = false) {
      if (this.phase !== 'answer' || this.stage.id < 3 || this.level === 0) return;
      this.level = this.q.missing === 'whole' ? 0 : this.level - 1;
      this.applyLevel();
      this.usedHelp = true;
      DK.storage.update((s) => { s.hintsUsed++; });
      if (!auto) this.say(this.level === 0 ? 'Kijk naar de stippen en tel.' : 'Hier zijn de stippen die je al kent.', 'think');
    }

    // ---------- answering ----------
    onPad(key) {
      if (key === 'ok') this.check();
      else if (key === 'back') this.backspace();
      else this.typeDigit(key);
    }

    typeDigit(d) {
      if (this.phase !== 'answer' || this.input.length >= 2) return;
      this.input = this.input === '0' ? d : this.input + d;
      DK.sound.play('click');
      this.refreshInput();
    }

    backspace() {
      if (this.phase !== 'answer') return;
      this.input = this.input.slice(0, -1);
      this.refreshInput();
    }

    check() {
      if (this.phase !== 'answer') return;
      if (this.input === '') {
        this.say('Typ eerst een getal.', 'think');
        return;
      }
      const answer = parseInt(this.input, 10);
      this.attempts++;
      DK.storage.update((s) => { s.totalAnswered++; });
      if (answer === this.q.answer) this.onCorrect();
      else this.onWrong(answer);
    }

    onCorrect() {
      const q = this.q;
      const sid = this.stage.id;
      const firstTry = this.attempts === 1;
      const noHelp = firstTry && !this.usedHelp;
      let fadeUp = false;
      this.phase = 'done';
      this.pad.disabled = true;
      this.correct++;
      this.results[this.index] = firstTry ? 'star' : 'ok';
      this.streak = firstTry ? this.streak + 1 : 0;
      if (sid === 3) this.fadeStreak = noHelp ? this.fadeStreak + 1 : 0;

      DK.storage.update((s) => {
        s.stages[sid].stars++;
        s.totalCorrect++;
        s.bestStreak = Math.max(s.bestStreak, this.streak);
        if (noHelp && sid >= 3 && this.level >= 2) s.noHelpCorrect++;
        if (sid === 3 && this.fadeStreak >= 2 && s.stages[3].fade < 2) {
          s.stages[3].fade++;
          this.fadeStreak = 0;
          fadeUp = true;
        }
      });
      const badges = DK.storage.collectBadges();
      this.roundBadges.push(...badges);

      DK.sound.play('correct');
      if (DK.confetti) DK.confetti.burst();
      this.bond.update({ state: 'good', input: '' });
      this.renderEq(true);
      if (this.frame) this.frame.lock();
      this.$('.help').hidden = true;
      this.$('.tip').textContent = '';

      let msg = `${DK.pick(DK.PRAISE)} ${DK.text.equation(q)}`;
      if (fadeUp) msg += ' Je kan het al met minder stippen!';
      if (badges.length) msg += ` Nieuwe beker: ${badges.map((b) => `${b.icon} ${b.title}`).join(', ')}!`;
      this.say(msg, 'good');

      this.renderProgress();
      this.renderStreak();
      this.emit('progress-changed');
      this.showNext(this.index + 1 < this.questions.length ? 'Verder →' : 'Klaar!', () => this.next());
    }

    onWrong(answer) {
      const q = this.q;
      DK.sound.play('wrong');
      this.streak = 0;
      this.fadeStreak = 0;
      this.renderStreak();
      this.input = '';
      this.refreshInput();
      this.bond.shake();
      if (this.stage.id === 3) DK.storage.update((s) => { if (s.stages[3].fade > 0) s.stages[3].fade--; });

      if (this.attempts >= 2) {
        this.showSolution();
        return;
      }
      let msg = DK.diagnose(q, answer);
      // Step the support back up after a mistake.
      if (this.level > 0) {
        this.level = q.missing === 'whole' ? 0 : this.level - 1;
        this.applyLevel();
        msg += ' Kijk, ik geef je wat hulp.';
      } else {
        msg += ' Tik op de stippen om te tellen.';
      }
      this.say(msg, 'oops');
    }

    showSolution() {
      const q = this.q;
      this.phase = 'done';
      this.pad.disabled = true;
      this.results[this.index] = 'miss';
      this.level = 0;
      this.applyLevel({ interactive: false });
      if (this.frame) this.frame.showCounts();
      this.bond.update({ state: 'solved', input: '' });
      this.renderEq(true);
      this.say(`Kijk: ${q.a} en ${q.b} is samen ${q.whole}. Dus ${DK.text.equation(q)}. De volgende lukt vast!`, 'think');
      this.renderProgress();
      this.showNext(this.index + 1 < this.questions.length ? 'Verder →' : 'Klaar!', () => this.next());
    }

    next() {
      this.index++;
      if (this.index >= this.questions.length) this.finishRound();
      else this.loadQuestion();
    }

    finishRound() {
      const sid = this.stage.id;
      const perfect = this.results.every((r) => r === 'star');
      DK.storage.update((s) => { s.stages[sid].rounds++; });
      this.roundBadges.push(...DK.storage.collectBadges({ perfectRound: perfect }));
      const hasNext = !!DK.getStage(sid + 1);
      this.emit('round-complete', {
        stageId: sid,
        correct: this.correct,
        total: this.questions.length,
        perfect,
        newlyUnlocked: hasNext && !this.nextUnlockedAtStart && DK.storage.isUnlocked(sid + 1),
        badges: this.roundBadges,
        newThemes: DK.themesUnlockedBetween(this.starsAtStart, DK.storage.totalStars()),
      });
    }

    // ---------- worked example ----------
    async runDemo() {
      const sid = this.stage.id;
      const q = (this.q = DK.makeQuestion(sid, Math.random, DK.DEMOS[sid]));
      this.phase = 'demo';
      this.input = '';
      this.pad.disabled = true;
      this.track.hidden = true;
      this.$('.demo-tag').hidden = false;
      this.$('.skip').hidden = false;
      this.$('.help').hidden = true;
      this.$('.tip').textContent = '';
      this.$('.prompt').textContent = DK.text.prompt(q);
      this.$('.eq').hidden = true;
      this.$('.frame-host').innerHTML = '';
      this.bond.set(q);

      const token = (this.demoToken = {});
      const alive = () => !this.aborted && this.demoToken === token;
      const step = async (text, mood = 'think', ms = 0) => {
        if (!alive()) throw new Error('stop');
        this.say(text, mood);
        await DK.sleep(ms || Math.max(2400, text.length * 65));
        if (!alive()) throw new Error('stop');
      };

      try {
        await step('Kijk, ik doe het eerst voor.', 'neutral', 1800);
        this.bond.update({ highlight: 'whole' });
        await step(`Bovenaan staat ${q.whole}. Dat is het hele getal.`);
        this.bond.update({ highlight: 'a' });
        await step(`Eén deel is ${q.a}. Welk deel hoort er nog bij?`);
        this.bond.update({ highlight: null });
        this.level = 0;
        this.applyLevel({ interactive: false });
        await step(`Ik teken ${q.whole} stippen. ${q.a} zijn blauw, de andere zijn oranje.`);
        this.say('Ik tel de oranje stippen…', 'think');
        await this.frame.countAnimated(650, () => !alive());
        if (!alive()) return;
        this.bond.update({ state: 'solved' });
        await step(`Het zijn er ${q.b}! ${q.whole} is ${q.a} en ${q.b}.`, 'good');
        this.renderEq(true);
        await step(`Zo schrijf je het: ${DK.text.equation(q)}`, 'good');
        if (sid === 3) await step('Straks verdwijnen de stippen. Dan tel je in je hoofd.');
        if (sid >= 4) await step('Soms zoek je het getal bovenaan. Dan doe je de twee delen samen.');
        if (sid >= 3) await step('Lukt het niet? Druk op 💡 Hulp.');
        this.$('.skip').hidden = true;
        this.say('Nu jij!', 'good');
        this.showNext('Nu jij →', () => this.endDemo());
      } catch (e) {
        if (e.message !== 'stop') throw e;
      }
    }

    endDemo() {
      this.demoToken = null;
      DK.storage.update((s) => { s.stages[this.stage.id].seenDemo = true; });
      this.loadQuestion();
    }

    // ---------- keyboard ----------
    onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || DK.isTypingTarget(e)) return;
      const k = e.key;
      if (k === 'Enter') {
        if (DK.isButtonTarget(e)) return; // the focused button handles Enter itself
        e.preventDefault();
        if (this.nextAction && !this.$('.next').hidden) this.nextAction();
        else this.check();
        return;
      }
      if (this.phase !== 'answer') return;
      if (/^[0-9]$/.test(k)) {
        this.pad.flash(k);
        this.typeDigit(k);
      } else if (k === 'Backspace') {
        e.preventDefault();
        this.pad.flash('back');
        this.backspace();
      } else if (k === 'h' || k === 'H') {
        this.useHelp();
      }
    }
  }
  customElements.define('dk-exercise', DkExercise);
})();
