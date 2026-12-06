(() => {
  'use strict';
  const collage = document.querySelector('.app-collage');
  const backdrop = document.querySelector('.depth-backdrop');
  const release = document.querySelector('.orbit-release');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = value => Math.max(0,Math.min(1,value));
  let visible = false, releaseVisible = false, frame = 0;
  const updateRelease = () => release?.classList.toggle('release-active', releaseVisible && !document.hidden && !reduced.matches);
  function draw() {
    frame = 0;
    if (document.hidden) return;
    const top = collage.getBoundingClientRect().top;
    const assembly = reduced.matches ? 1 : clamp((innerHeight*.92-top)/(innerHeight*.72));
    collage.style.setProperty('--assembly',assembly.toFixed(4));
    backdrop.style.setProperty('--backdrop-shift',(reduced.matches?0:-clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))*32).toFixed(2)+'px');
    if (release) {
      const distance=(innerHeight*.5-release.getBoundingClientRect().top)/(innerHeight+release.offsetHeight);
      release.style.setProperty('--release-shift',(reduced.matches?0:Math.max(-1,Math.min(1,distance))*28).toFixed(2)+'px');
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  collage.addEventListener('pointermove',event => {
    if (!pointer.matches || reduced.matches || !visible) return;
    const box=collage.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width-.5,y=(event.clientY-box.top)/box.height-.5;
    collage.style.setProperty('--look-x',(x*14).toFixed(2)+'px');
    collage.style.setProperty('--look-y',(y*10).toFixed(2)+'px');
    collage.style.setProperty('--look-turn',(x*5).toFixed(2)+'deg');
  },{passive:true});
  const reset = () => { collage.style.removeProperty('--look-x');collage.style.removeProperty('--look-y');collage.style.removeProperty('--look-turn'); };
  collage.addEventListener('pointerleave',reset);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible=entry.isIntersecting;if(!visible)reset();schedule(); }).observe(collage);
  if (release && 'IntersectionObserver' in window) new IntersectionObserver(([entry]) => { releaseVisible=entry.isIntersecting;updateRelease();schedule(); }).observe(release);
  else if (release) { releaseVisible=true;updateRelease(); }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  document.addEventListener('visibilitychange',() => { reset();updateRelease();schedule(); });
  reduced.addEventListener('change',() => { reset();updateRelease();schedule(); });
  document.fonts?.ready.then(schedule);
  schedule();
})();
