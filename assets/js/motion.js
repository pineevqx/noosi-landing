(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const hero = document.querySelector('.hero');
  const heroScene = document.querySelector('.hero-scene');
  const flow = document.getElementById('story-flow');
  const message = document.querySelector('.brand-message');
  const art = document.querySelector('.flow-art');
  const visual = document.getElementById('flow-visual');
  const carousel = document.getElementById('flow-copy');
  const panels = [...document.querySelectorAll('[data-story]')];
  const buttons = [...document.querySelectorAll('[data-story-target]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const captions = ['Một khoảnh khắc của bạn.', 'Gửi đi bằng giọng mình.', 'Thành kỷ niệm của nhau.'];
  const storyNames = ['record', 'share', 'listen'];
  const links = [...header.querySelectorAll('a[href^="#"]')];
  const sections = ['home','ve-noosi','trai-nghiem','tui-minh','ung-dung','tham-gia'].map(id => document.getElementById(id));
  let frame = 0, previousTime = 0, current = 0, active = -1;
  let centers = [], geometryDirty = true, heroVisible = true, flowVisible = false;
  let pointerX = 0, pointerY = 0, gesture = false, gestureTimer;
  let revealObserver;
  const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

  function closeMenu(returnFocus = false) {
    const open = menu.getAttribute('aria-expanded') === 'true';
    header.classList.remove('menu-open');
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Mở điều hướng');
    if (returnFocus && open) menu.focus();
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    header.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open ? 'Đóng điều hướng' : 'Mở điều hướng');
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true); });
  document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); });
  header.addEventListener('focusout', () => requestAnimationFrame(() => {
    if (!header.contains(document.activeElement)) closeMenu();
  }));
  function measure() {
    document.documentElement.style.setProperty('--site-header-height',header.getBoundingClientRect().height+'px');
    centers = panels.map(panel => {
      const box = panel.getBoundingClientRect();
      return box.top + scrollY + box.height / 2;
    });
    geometryDirty = false;
  }
  function targetProgress() {
    if (mobile.matches) {
      const range = carousel.scrollWidth - carousel.clientWidth;
      return range > 0 ? clamp(carousel.scrollLeft / range) : 0;
    }
    const line = scrollY + Math.min(innerHeight * .53, 500);
    if (line <= centers[0]) return 0;
    if (line >= centers[2]) return 1;
    const start = line < centers[1] ? 0 : 1;
    return (start + clamp((line-centers[start]) / (centers[start+1]-centers[start]))) / 2;
  }
  function updateActive(index) {
    if (index === active) return;
    active = index;
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
    panels.forEach((panel,i) => panel.classList.toggle('is-active',i === index));
    document.getElementById('flow-index').textContent = String(index+1).padStart(2,'0') + ' / 03';
    document.getElementById('flow-caption').textContent = captions[index];
    visual.dataset.scene = String(index);
    if (mobile.matches && gesture) window.NOOSI_ANALYTICS?.track('story_select',{story_type:storyNames[index]});
  }
  function selectScene(index, focus = false) {
    gesture = false;
    clearTimeout(gestureTimer);
    const behavior = reduced.matches ? 'instant' : 'smooth';
    if (mobile.matches) {
      carousel.scrollTo({ left:index*carousel.clientWidth, behavior });
    } else {
      if (geometryDirty) measure();
      window.scrollTo({ top:Math.max(0,centers[index]-Math.min(innerHeight*.53,500)), behavior });
    }
    if (focus) buttons[index].focus();
    window.NOOSI_ANALYTICS?.track('story_select',{story_type:storyNames[index]});
    schedule();
  }
  buttons.forEach((button,index) => {
    button.addEventListener('click', () => selectScene(index));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index+1)%3;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index+2)%3;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = 2;
      else return;
      event.preventDefault();
      selectScene(next,true);
    });
  });
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const index = panels.findIndex(panel => '#' + panel.id === link.hash);
    closeMenu();
    if (mobile.matches && index >= 0) {
      event.preventDefault();
      selectScene(index);
      window.scrollTo({ top:flow.getBoundingClientRect().top+scrollY-header.offsetHeight-10, behavior:reduced.matches?'instant':'smooth' });
    }
  }));
  carousel.addEventListener('pointerdown', () => { gesture = true; }, { passive:true });
  carousel.addEventListener('scroll', () => {
    schedule();
    clearTimeout(gestureTimer);
    gestureTimer = setTimeout(() => { gesture=false; },180);
  }, { passive:true });

  function draw(time) {
    frame = 0;
    if (geometryDirty) measure();
    const target = targetProgress();
    const delta = Math.min(64,Math.max(1,time-previousTime || 16));
    previousTime = time;
    current = reduced.matches || document.hidden ? target : current + (target-current)*(1-Math.exp(-delta/90));
    if (Math.abs(current-target)<.0005) current=target;
    art.style.setProperty('--flow-progress',current.toFixed(5));
    art.style.setProperty('--flow-peers',clamp((current-.14)/.4).toFixed(4));
    art.style.setProperty('--flow-collective',clamp((current-.52)/.35).toFixed(4));
    updateActive(Math.round(target*2));
    const range=document.documentElement.scrollHeight-innerHeight;
    const progress=range>0?clamp(scrollY/range):0;
    header.style.setProperty('--scroll-progress',progress.toFixed(4));
    header.classList.toggle('is-scrolled',scrollY>12);
    const reading=header.offsetHeight+64;
    const visible=progress>=.995?sections.at(-1):[...sections].reverse().find(section=>section.getBoundingClientRect().top<=reading)||sections[0];
    links.forEach(link=>{
      if(link.hash==='#'+visible.id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if (!reduced.matches && heroVisible && !document.hidden) {
      heroScene.style.setProperty('--depth',Math.max(-25,-scrollY*.055).toFixed(2)+'px');
      heroScene.style.setProperty('--pointer-x',pointerX.toFixed(2)+'px');
      heroScene.style.setProperty('--pointer-y',pointerY.toFixed(2)+'px');
    }
    const ribbon=document.querySelector('.ribbon-visual');
    if (ribbon) {
      const position=clamp(1-ribbon.getBoundingClientRect().top/innerHeight,-.5,1.5);
      ribbon.style.setProperty('--ribbon-turn',(reduced.matches?0:position*20).toFixed(2)+'deg');
    }
    const messageBox = message.getBoundingClientRect();
    const messageProgress = clamp((innerHeight - messageBox.top) / (innerHeight + messageBox.height));
    message.style.setProperty('--message-progress', (reduced.matches ? .5 : messageProgress).toFixed(4));
    if (current!==target && !document.hidden) schedule();
  }
  function schedule() { if(!frame)frame=requestAnimationFrame(draw); }
  function layoutChanged() { geometryDirty=true; schedule(); }
  function configureMotion() {
    const enabled=!reduced.matches;
    document.documentElement.classList.toggle('motion-ready',enabled);
    hero.classList.toggle('hero-in-view',enabled&&heroVisible);
    art.classList.toggle('ambient-active',enabled&&flowVisible);
    if(!enabled){
      heroScene.style.removeProperty('--depth');
      heroScene.style.removeProperty('--pointer-x');
      heroScene.style.removeProperty('--pointer-y');
    }
    schedule();
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',layoutChanged,{passive:true});
  window.addEventListener('load',layoutChanged,{once:true});
  document.fonts?.ready.then(layoutChanged);
  if('ResizeObserver'in window)new ResizeObserver(layoutChanged).observe(document.body);
  document.querySelector('.hero-visual').addEventListener('pointermove',event=>{
    if(reduced.matches||!finePointer.matches)return;
    const box=event.currentTarget.getBoundingClientRect();
    pointerX=((event.clientX-box.left)/box.width-.5)*18;
    pointerY=((event.clientY-box.top)/box.height-.5)*16;
    schedule();
  },{passive:true});
  document.querySelector('.hero-visual').addEventListener('pointerleave',()=>{pointerX=pointerY=0;schedule();});
  if('IntersectionObserver'in window){
    const backgroundMotion = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-lit', entry.isIntersecting);
    }));
    document.querySelectorAll('.depth-element').forEach(element => backgroundMotion.observe(element));
    new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;configureMotion();}).observe(hero);
    new IntersectionObserver(([entry])=>{flowVisible=entry.isIntersecting;configureMotion();}).observe(visual);
    const ambient=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('in-view',entry.isIntersecting)));
    document.querySelectorAll('.orbit-transition,.download-echo,.brand-message').forEach(element=>ambient.observe(element));
    revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}
    }),{threshold:.05,rootMargin:'0px 0px -12px 0px'});
    if(!reduced.matches)document.querySelectorAll('.brand-message h2,.privacy-cards,.release-download').forEach(element=>{
      if(element.getBoundingClientRect().top<innerHeight-12)return;
      element.classList.add('reveal');revealObserver.observe(element);
    });
  }
  document.addEventListener('focusin',event=>{
    const region=event.target.closest('.reveal');
    if(region){region.classList.add('is-visible');revealObserver?.unobserve(region);}
  });
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('motion-paused',document.hidden);configureMotion();
  });
  reduced.addEventListener('change',configureMotion);
  mobile.addEventListener('change',()=>{closeMenu();layoutChanged();});
  configureMotion();
  layoutChanged();
})();
