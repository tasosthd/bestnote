/* Apply saved theme before first paint: zero flash (external file, CSP-safe) */
(function () {
  try {
    var s = JSON.parse(localStorage.getItem('notes.settings.v1') || '{}');
    var t = s.theme || 'system';
    if (t === 'system') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    if (s.accent) document.documentElement.style.setProperty('--accent', s.accent);
  } catch (e) {}
})();
