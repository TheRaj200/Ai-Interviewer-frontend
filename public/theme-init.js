(() => {
  let theme = 'system';
  try { theme = localStorage.getItem('interviewer-theme') || 'system'; } catch {}
  const dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
