(() => {
  'use strict';
  const icon = document.getElementById('site-favicon');
  if (!icon) return;
  const theme = matchMedia('(prefers-color-scheme: dark)');
  const update = () => {
    icon.href = theme.matches ? icon.dataset.dark : icon.dataset.light;
  };
  update();
  theme.addEventListener('change', update);
})();
