/* Pointer-driven 3D tilt for cards (skipped for touch and reduced motion) */
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover:hover)').matches)return;
  const sel='.card,.test,.page-card';
  document.addEventListener('pointermove',e=>{
    const c=e.target.closest&&e.target.closest(sel);if(!c)return;
    const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    c.style.setProperty('--ry',(px*8).toFixed(2)+'deg');c.style.setProperty('--rx',(-py*8).toFixed(2)+'deg');
  });
  document.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest(sel);if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
})();
