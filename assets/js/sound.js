/* User-supplied music, gently processed and crossfaded into a local loop. */
(() => {
  'use strict';
  const audio = document.getElementById('background-music');
  audio.loop = true;
  const button = document.getElementById('sound-toggle');
  const status = document.getElementById('sound-status');
  let enabled = false, fade, action = 0;
  const volume = .14;
  function render() {
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền');
    button.querySelector('span').textContent = enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền';
    status.textContent = enabled ? 'Đã bật nhạc nền nhỏ.' : 'Nhạc nền đang tắt.';
  }
  function pause() {
    action++;
    clearInterval(fade);
    audio.pause();
  }
  async function start() {
    if (!enabled || document.hidden) return;
    const currentAction = ++action;
    clearInterval(fade);
    if (!audio.hasAttribute('src')) audio.src = audio.dataset.src;
    audio.volume = 0;
    try {
      await audio.play();
      if (currentAction !== action || !enabled || document.hidden) return;
      const began = performance.now();
      fade = setInterval(() => {
        audio.volume = Math.min(volume, (performance.now()-began)/1300*volume);
        if (audio.volume >= volume) clearInterval(fade);
      }, 50);
    } catch {
      if (currentAction !== action) return;
      enabled = false;
      render();
      status.textContent = 'Chưa phát được nhạc nền. Bạn có thể thử bật lại.';
    }
  }
  button.addEventListener('click', () => {
    enabled = !enabled;
    render();
    if (enabled) start();
    else pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (enabled) start();
  });
  window.addEventListener('pagehide', pause);
  render();
})();
