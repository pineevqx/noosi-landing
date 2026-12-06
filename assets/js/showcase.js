(() => {
  'use strict';
  const collage = document.querySelector('.app-collage');
  const screens = [...collage.querySelectorAll('[data-screen]')];
  let visible = false;
  const update = () => collage.classList.toggle('is-moving', visible && !document.hidden);
  const close = () => screens.forEach(screen => { screen.classList.remove('is-caption-open'); screen.setAttribute('aria-expanded','false'); });
  screens.forEach(screen => screen.addEventListener('click',() => {
    const wasOpen = screen.classList.contains('is-caption-open');
    close();
    if (!wasOpen) { screen.classList.add('is-caption-open'); screen.setAttribute('aria-expanded','true'); }
  }));
  document.addEventListener('click',event => { if (!collage.contains(event.target)) close(); });
  document.addEventListener('keydown',event => { if (event.key === 'Escape') close(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold:.1 }).observe(collage);
  else { visible = true; update(); }
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pagehide',() => collage.classList.remove('is-moving'));
})();
