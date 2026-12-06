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
  const android = httpsUrl(config.androidUrl);
  document.querySelectorAll("[data-download-android]").forEach(link => {
    if (!android) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", event => event.preventDefault());
      return;
    }
    link.href = android;
    link.removeAttribute("target");
    link.setAttribute("download", "");
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
    link.addEventListener("click", () => track("download_click", { platform: "android", cta_location: link.dataset.location || "download" }));
  });
  const ios = httpsUrl(config.iosUrl) || httpsUrl(config.webUrl);
  const iosLink = document.getElementById("ios-link");
  if (ios) {
    iosLink.href = ios;
    iosLink.target = "_blank";
    iosLink.rel = "noopener noreferrer";
    iosLink.removeAttribute("aria-disabled");
    iosLink.addEventListener("click", () => track("web_open_click", { platform: "ios", cta_location: "download" }));
  } else {
    iosLink.removeAttribute("href");
    iosLink.setAttribute("aria-disabled", "true");
    iosLink.addEventListener("click", event => event.preventDefault());
  }
  const guideViews = new Set();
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
  document.querySelectorAll('[data-open-platform]').forEach(button => {
    button.addEventListener('click', () => {
      openDialog(document.getElementById(button.dataset.openPlatform));
      const platform = button.dataset.platform;
      if (!guideViews.has(platform)) {
        guideViews.add(platform);
        track('install_guide_view', { platform });
      }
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
