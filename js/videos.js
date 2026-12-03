/* Plays home page videos only while visible; pause button on each; static poster for reduced motion. */
(() => {
  const vids = [...document.querySelectorAll('video[data-autoplay]')];
  if (!vids.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = new WeakSet();
  const play = v => { if (!reduce && !paused.has(v)) v.play().catch(() => {}); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!v_loaded(e.target)) load(e.target); play(e.target); } else e.target.pause();
  }), { threshold: .25 }) : null;
  const v_loaded = v => v.dataset.loaded === '1';
  const load = v => { const s = v.querySelector('source[data-src]'); if (s) { s.src = s.dataset.src; v.load(); } v.dataset.loaded = '1'; };
  vids.forEach(v => {
    v.muted = true;
    if (v.dataset.eager !== undefined) v.dataset.loaded = '1';
    if (io) io.observe(v); else { load(v); play(v); }
    const btn = v.parentElement.querySelector('.vid-toggle');
    if (!btn) return;
    if (reduce) btn.setAttribute('aria-pressed', 'true');
    btn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', on ? 'Play video' : 'Pause video');
      if (on) { paused.add(v); v.pause(); } else { paused.delete(v); v.play().catch(() => {}); }
    });
  });
  if (window.lucide) lucide.createIcons();
})();
