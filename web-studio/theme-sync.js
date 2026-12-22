(function syncSaarthiAppearance() {
  const VALID_THEMES = [
    'saarthi-navy',
    'karya-daylight',
    'saffron-indigo',
    'emerald-nocturne',
    'arctic-frost',
    'sunset-copper',
    'nordic-slate',
    'warm-parchment',
  ];
  const VALID_BGS = ['aurora', 'blueprint', 'dots', 'mesh', 'clean'];
  const VALID_SURFACES = ['crisp', 'glass'];

  const savedTheme = localStorage.getItem('saarthi_theme');
  const activeTheme = VALID_THEMES.includes(savedTheme) ? savedTheme : 'saarthi-navy';

  const savedBg = localStorage.getItem('saarthi_bg');
  const activeBg = VALID_BGS.includes(savedBg) ? savedBg : 'aurora';

  const savedSurface = localStorage.getItem('saarthi_surface');
  const activeSurface = VALID_SURFACES.includes(savedSurface) ? savedSurface : 'crisp';

  document.documentElement.setAttribute('data-theme', activeTheme);
  document.documentElement.setAttribute('data-bg', activeBg);
  document.documentElement.setAttribute('data-surface', activeSurface);
})();
