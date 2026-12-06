(() => {
  'use strict';
  const svg = document.querySelector('.brand-orbits');
  if (!svg) return;
  const system = svg.querySelector('.orbit-text-system');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  // Two nested tracks stay in the same plane. Each uses two whole-ribbon copies.
  // Only four offsets change each frame; no per-letter layout or mutation.
  const phrases = ['NHỮNG ĐIỀU BÌNH THƯỜNG', 'MỘT CÂU HÁT VU VƠ', 'MỘT CHUYỆN NHỎ HẰNG NGÀY', 'MỘT GIỌNG NÓI THÂN QUEN', 'MỘT LỜI HỎI THĂM', 'THÊM MỘT CHÚT GẦN NHAU'];
  system.replaceChildren();
  const tracks=[{rx:285,ry:110,phrases:phrases.slice(0,3),offset:0},{rx:245,ry:72,phrases:phrases.slice(3),offset:.31}].map((track,trackIndex)=>{
    const path=document.createElementNS(ns,'path');
    path.id='poetry-ribbon-path-'+trackIndex;
    path.setAttribute('d',`M300 ${426-track.ry}a${track.rx} ${track.ry} 0 1 0 0 ${track.ry*2}a${track.rx} ${track.ry} 0 1 0 0 ${-track.ry*2}`);
    svg.querySelector('defs').append(path);
    const length=path.getTotalLength();
    const copies=[0,1].map(()=>{
      const text=document.createElementNS(ns,'text');
      text.setAttribute('class','poetry-ribbon poetry-ribbon-'+trackIndex);
      const textPath=document.createElementNS(ns,'textPath');
      textPath.setAttribute('href','#'+path.id);
      textPath.setAttribute('textLength',(length-18).toFixed(2));
      textPath.setAttribute('lengthAdjust','spacing');
      textPath.textContent=(track.phrases.join('  ·  ')+'  ·  ').repeat(2);
      text.append(textPath);system.append(text);return textPath;
    });
    return {...track,length,copies};
  });
  let phase = .12, last = 0, frame = 0, visible = false;
  function draw() {
    tracks.forEach(track=>track.copies.forEach((node,index)=>node.setAttribute('startOffset',(((phase+track.offset)%1-index)*track.length).toFixed(2))));
  }
  function tick(now) { if (!last || now-last>=33) { if (last) phase = (phase + Math.min(now-last,100) / 84000) % 1; last=now; draw(); } frame=requestAnimationFrame(tick); }
  function update() {
    cancelAnimationFrame(frame); last=0;
    if (visible && !document.hidden && !reduced.matches) frame=requestAnimationFrame(tick);
    else draw();
  }
  draw();
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(document.querySelector('.hero'));
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
})();
