(function () {
  'use strict';
  const DK = (window.DK = window.DK || {});

  const sharedCss = `
    :host { font-family: var(--font); color: var(--ink); box-sizing: border-box; }
    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button {
      font: inherit; font-size: 1.05rem; font-weight: 700; cursor: pointer;
      border: 1px solid transparent; border-radius: 14px; padding: .7em 1.15em;
      background: var(--surface-2); color: var(--ink);
      transition: transform .12s ease, background-color .15s, box-shadow .15s, border-color .15s;
      touch-action: manipulation; -webkit-tap-highlight-color: transparent;
      -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
    }
    button:hover:not(:disabled) { transform: translateY(-1px); }
    button:active:not(:disabled), button.pressed { transform: translateY(1px) scale(.98); }
    button:disabled { opacity: .45; cursor: not-allowed; }
    button:focus-visible, input:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
    .btn-primary { background: var(--primary); color: #fff; box-shadow: 0 8px 18px -8px var(--primary); }
    .btn-primary:hover:not(:disabled) { background: var(--primary-strong); }
    .btn-outline { background: var(--surface); border-color: var(--line); }
    .card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); padding: 1.5rem; }
    @keyframes pop { 0% { transform: scale(.7); } 70% { transform: scale(1.08); } 100% { transform: scale(1); } }
    @keyframes shake { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-8px); } 40%,80% { transform: translateX(8px); } }
    @keyframes bounce { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }
    @keyframes rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
  `;

  // Shared CSS is inlined first so component styles can override it
  // (adoptedStyleSheets would win over the component's own <style>).
  DK.Base = class extends HTMLElement {
    constructor() {
      super();
      this.root = this.attachShadow({ mode: 'open' });
    }
    render(html, css = '') {
      this.root.innerHTML = `<style>${sharedCss}${css}</style>${html}`;
    }
    $(sel) { return this.root.querySelector(sel); }
    $$(sel) { return Array.from(this.root.querySelectorAll(sel)); }
    emit(name, detail = {}) {
      this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
    }
  };

  DK.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DK.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  DK.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const origin = (e) => (e.composedPath && e.composedPath()[0]) || e.target;
  DK.isTypingTarget = (e) => { const t = origin(e); return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); };
  DK.isButtonTarget = (e) => { const t = origin(e); return !!t && t.tagName === 'BUTTON'; };
})();
