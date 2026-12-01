(function () {
  'use strict';
  const DK = (window.DK = window.DK || {});

  const BASE = {
    '--primary': '#6d5efc',
    '--primary-strong': '#5a4ae6',
    '--primary-soft': '#efedff',
    '--focus': '#6d5efc',
    '--link': '#6d5efc',
    '--bg': '#f5f6fb',
    '--bg-dot': '#dfe3ee',
    '--page-ink': '#1f2937',
    '--page-muted': '#6b7280',
    '--header-bg': 'rgba(255,255,255,.85)',
    '--track': '#d4d9e4',
  };

  // Themes unlock with the total number of stars. walkerTf makes the walker face/move to the right.
  DK.THEMES = [
    {
      id: 'dino', name: 'Dino', stars: 0, walker: '🦖', walkerTf: 'scaleX(-1)', goal: '🎂', mascot: '🦖',
      finish: 'Dino is bij de taart! Hap! 🎂', vars: {},
    },
    {
      id: 'tennis', name: 'Tennis', stars: 15, walker: '🎾', walkerTf: 'none', goal: '🏆', mascot: '🎾',
      finish: 'Game, set en match! Jij wint de beker! 🏆',
      vars: { '--primary': '#65a30d', '--primary-strong': '#4d7c0f', '--primary-soft': '#ecfccb', '--focus': '#65a30d', '--link': '#4d7c0f', '--bg': '#f6f9ee', '--bg-dot': '#dbe6c4', '--track': '#c8d9a6' },
    },
    {
      id: 'politie', name: 'Politie', stars: 30, walker: '🚓', walkerTf: 'scaleX(-1)', goal: '🦹', mascot: '👮',
      finish: 'Gevangen! De boef gaat mee naar het bureau. 🚔',
      vars: { '--primary': '#2563eb', '--primary-strong': '#1d4ed8', '--primary-soft': '#dbeafe', '--focus': '#2563eb', '--link': '#1d4ed8', '--bg': '#f1f5fc', '--bg-dot': '#d3dcee', '--track': '#bfcde6' },
    },
    {
      id: 'ruimte', name: 'Ruimte', stars: 50, walker: '🚀', walkerTf: 'rotate(45deg)', goal: '🪐', mascot: '🧑‍🚀',
      finish: 'De raket is geland op de planeet! 🪐',
      vars: {
        '--primary': '#6366f1', '--primary-strong': '#4f46e5', '--primary-soft': '#e0e7ff', '--focus': '#a5b4fc', '--link': '#a5b4fc',
        '--bg': '#0f1733', '--bg-dot': 'rgba(255,255,255,.3)', '--page-ink': '#f1f5f9', '--page-muted': '#b6c2d9',
        '--header-bg': 'rgba(15,23,51,.85)', '--track': 'rgba(255,255,255,.35)',
      },
    },
    {
      id: 'superheld', name: 'Spidey', stars: 80, walker: '🦸', walkerTf: 'none', goal: '🐱', mascot: '🕷️',
      finish: 'Spidey heeft de kat gered! 🕸️',
      vars: { '--primary': '#dc2626', '--primary-strong': '#b91c1c', '--primary-soft': '#fee2e2', '--focus': '#1d4ed8', '--link': '#b91c1c', '--bg': '#fbf3f3', '--bg-dot': '#efcfcf', '--track': '#e8b4b4' },
    },
  ];

  DK.getTheme = (id) => DK.THEMES.find((t) => t.id === id) || DK.THEMES[0];
  DK.isThemeUnlocked = (t) => DK.storage.totalStars() >= t.stars;
  DK.theme = () => {
    const t = DK.getTheme(DK.storage.get().theme);
    return DK.isThemeUnlocked(t) ? t : DK.THEMES[0];
  };
  DK.nextTheme = () => DK.THEMES.find((t) => !DK.isThemeUnlocked(t));
  DK.themesUnlockedBetween = (before, after) => DK.THEMES.filter((t) => t.stars > before && t.stars <= after);

  DK.applyTheme = () => {
    const t = DK.theme();
    const style = document.documentElement.style;
    Object.entries({ ...BASE, ...t.vars }).forEach(([k, v]) => style.setProperty(k, v));
    document.documentElement.dataset.theme = t.id;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t.id === 'ruimte' ? '#0f1733' : '#ffffff';
  };
})();
