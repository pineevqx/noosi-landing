(() => {
  "use strict";
  const config = window.NOOSI_CONFIG || {};
  const track = (name, parameters) => window.NOOSI_ANALYTICS?.track(name, parameters);
  document.querySelectorAll("[data-wave]").forEach((wave, waveIndex) => {
    const fragment = document.createDocumentFragment();
    const count = Number(wave.dataset.wave);
    for (let i = 0; i < count; i++) {
      const bar = document.createElement("i");
      const envelope = .35 + .65 * Math.sin(Math.PI * i / count);
      bar.style.setProperty("--h", (7 + Math.abs(Math.sin(i * 2.13 + waveIndex * .67)) * 44 * envelope).toFixed(1) + "px");
      bar.style.setProperty("--delay", "-" + ((i * 137) % 950) + "ms");
      fragment.append(bar);
    }
    wave.append(fragment);
  });
  function httpsUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" ? parsed.href : null;
    } catch { return null; }
  }
  const webApp = httpsUrl(config.webUrl);
  document.querySelectorAll("[data-open-web]").forEach(link => {
    if (!webApp) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", event => event.preventDefault());
      return;
    }
    link.href = webApp;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
    link.addEventListener("click", () => track("web_open_click", { platform: "web", cta_location: link.dataset.location || "release" }));
  });
  const guideViews = new Set();
  function trackGuideView(platform) {
    if (guideViews.has(platform)) return;
    guideViews.add(platform);
    track('install_guide_view', { platform });
  }
  const homeGuide = document.getElementById('home-screen-guide');
  const homeOptions = document.getElementById('home-install-options');
  const homeTabs = [...homeGuide.querySelectorAll('[role="tab"]')];
  function selectHomeTab(tab, focus = false) {
    homeTabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
    if (homeGuide.open && homeOptions.open) trackGuideView(tab.dataset.platform);
  }
  homeTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectHomeTab(tab));
    tab.addEventListener('keydown', event => {
      const next = { ArrowRight: (index + 1) % homeTabs.length, ArrowLeft: (index + homeTabs.length - 1) % homeTabs.length, Home: 0, End: homeTabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectHomeTab(homeTabs[next], true);
    });
  });
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) selectHomeTab(homeTabs[1]);
  homeOptions.addEventListener('toggle', () => {
    if (homeGuide.open && homeOptions.open) trackGuideView(homeGuide.querySelector('[role="tab"][aria-selected="true"]').dataset.platform);
  });
  let originalPadding = '';
  function openDialog(dialog) {
    if (dialog.open) return;
    if (!document.body.classList.contains('has-modal')) {
      originalPadding = document.body.style.paddingRight;
      const scrollbar = innerWidth - document.documentElement.clientWidth;
      if (scrollbar) document.body.style.paddingRight = scrollbar + 'px';
    }
    dialog.showModal();
    document.body.classList.add('has-modal');
  }
  document.querySelectorAll('[data-open-home-guide]').forEach(button => {
    button.addEventListener('click', () => {
      homeOptions.open = false;
      openDialog(homeGuide);
    });
  });
  const dialog = document.getElementById("privacy-dialog");
  const policyTabs = [...dialog.querySelectorAll('[role="tab"]')];
  function selectPolicyTab(tab, focus = false) {
    policyTabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    dialog.querySelector('.policy-body').scrollTop = 0;
    if (focus) tab.focus();
  }
  policyTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectPolicyTab(tab));
    tab.addEventListener('keydown', event => {
      const next = { ArrowRight: (index + 1) % policyTabs.length, ArrowLeft: (index + policyTabs.length - 1) % policyTabs.length, Home: 0, End: policyTabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectPolicyTab(policyTabs[next], true);
    });
  });
  const officialPolicy = httpsUrl(config.appPrivacyUrl);
  
  document.querySelectorAll("[data-open-privacy]").forEach(button => {
    button.addEventListener("click", () => {
      if (officialPolicy) window.open(officialPolicy, "_blank", "noopener,noreferrer");
      else openDialog(dialog);
    });
  });
  document.querySelectorAll('dialog').forEach(modal => {
    modal.querySelector('.dialog-close').addEventListener('click', () => modal.close());
    let backdropPress = false;
    const outside = event => {
      const box = modal.getBoundingClientRect();
      return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    };
    modal.addEventListener('pointerdown', event => { backdropPress = outside(event); });
    modal.addEventListener('pointerup', event => {
      if (backdropPress && outside(event)) modal.close();
      backdropPress = false;
    });
    modal.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('has-modal');
        document.body.style.paddingRight = originalPadding;
      }
    });
  });
})();
