(() => {
  'use strict';
  const config = window.NOOSI_CONFIG || {};
  const preview = window.self !== window.top && new URLSearchParams(location.search).get('noosi_preview') === '1';
  const enabled = !preview && /^G-[A-Z0-9]+$/.test(config.gaMeasurementId || '');
  const debug = !preview && new URLSearchParams(location.search).get('analytics_debug') === '1';
  const names = new Set(['cta_click', 'download_click', 'web_open_click', 'install_guide_view', 'story_select', 'section_view', 'social_click']);
  const keys = new Set(['platform', 'cta_location', 'section_id', 'story_type']);
  const once = new Set();
  const events = [];

  function track(name, parameters = {}, onceKey) {
    if (preview || !names.has(name) || (onceKey && once.has(onceKey))) return;
    if (onceKey) once.add(onceKey);
    const safe = Object.fromEntries(Object.entries(parameters).filter(([key, value]) => keys.has(key) && typeof value === 'string').map(([key, value]) => [key, value.slice(0, 60)]));
    if (debug) {
      events.push({ name, parameters: safe, time: new Date().toISOString(), queued: enabled });
      if (events.length > 100) events.shift();
    }
    if (enabled) window.gtag('event', name, debug ? { ...safe, debug_mode: true } : safe);
  }
  window.NOOSI_ANALYTICS = Object.freeze({ enabled, debug, events, track });

  if (enabled) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // config owns the single page_view. No manual duplicate page_view is sent.
    window.gtag('config', config.gaMeasurementId, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      ...(debug ? { debug_mode: true } : {})
    });
    const loader = document.createElement('script');
    loader.async = true;
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.gaMeasurementId);
    document.head.append(loader);
  }
  document.querySelectorAll('[data-cta]').forEach(link => link.addEventListener('click', () => {
    track('cta_click', { cta_location: link.dataset.cta });
  }));
  document.querySelectorAll('[data-social]').forEach(link => link.addEventListener('click', () => {
    track('social_click', { platform: link.dataset.social, cta_location: link.dataset.location });
  }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.intersectionRatio < .2) return;
        track('section_view', { section_id: entry.target.id }, 'view:' + entry.target.id);
        observer.unobserve(entry.target);
      });
    }, { threshold: .2 });
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
})();
