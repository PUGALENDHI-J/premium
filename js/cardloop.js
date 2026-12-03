/* Granada Labs — shared "card loop" engine.
   ONE animation used everywhere (Campaigns, Health Checkups, Health Conditions, Most Booked Tests, System by System).

   How it works
   - A single number (the playhead, in card units) drives every card. Each card's position, scale and opacity are
     derived from its distance to the centre, so the centred card is biggest and its neighbours step back.
   - Every card is placed on the very first frame — nothing "arrives one by one".
   - Prev / Next move the playhead immediately (no waiting for a scroll or a pin), so clicks feel instant and fast
     repeated clicks queue up smoothly.
   - Drag / swipe, ←/→ keys, optional autoplay (pauses on hover, focus, off-screen, hidden tab).

   CardLoop.create({ box, items, step, half, shift, falloff, every, onIndex }) → { go, goTo, index, jump, refresh }
     box      element that contains the absolutely-positioned items
     items    array of elements (must be position:absolute; left:50%)
     step()   px distance between neighbouring card centres
     half()   how many cards on each side of the centre stay visible (fades over one more card)
     shift()  offset between the playhead and the centre card (rail with an even count needs .5)
     falloff  scale lost per card of distance from the centre (default .08)
     every    autoplay seconds (0 = off)
     onIndex  called with the centred card index whenever it changes                                            */
(() => {
  const G = window.gsap;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function create(o) {
    const items = o.items, n = items.length, box = o.box;
    const falloff = o.falloff == null ? .08 : o.falloff;
    const S = { v: 0 };                 // the playhead
    let target = 0, tween = null, current = -1;
    let hold = false, onScreen = true, dragging = false, timer = null;
    const half = () => o.half(), step = () => o.step(), shift = () => (o.shift ? o.shift() : 0);
    const wrap = u => { const h = n / 2; return ((u + h) % n + n) % n - h };

    function render() {
      const h = half(), st = step(), sh = shift();
      for (let i = 0; i < n; i++) {
        const el = items[i], u = wrap(i - S.v - sh), a = Math.abs(u), f = clamp(h + 1 - a, 0, 1);
        if (f <= 0) { if (el._on !== 0) { el.style.visibility = 'hidden'; el._on = 0; el.inert = true; el.setAttribute('aria-hidden', 'true') } continue }
        let s, y = 0;
        if (o.slide) {                                     // classic rail: equal cards, the one entering / leaving rises & fades
          const inside = a <= h + .001;
          s = inside ? 1 : .82 + .18 * f; y = inside ? 0 : (1 - f) * (u > 0 ? 34 : 18);
        } else s = 1 - falloff * Math.min(a, h + 1);
        el.style.transform = `translate3d(${(u * st).toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
        el.style.opacity = (f * (1 - Math.min(a, h + 1) * (o.dim || 0))).toFixed(3);
        el.style.zIndex = 100 - Math.round(a * 10);
        if (el._on !== 1) { el.style.visibility = 'visible'; el._on = 1 }
        const live = a <= h + .01;                       // fully visible cards are interactive, fading ones are not
        if (el._live !== live) { el._live = live; el.inert = !live; el.setAttribute('aria-hidden', String(!live)) }
      }
      const idx = ((Math.round(S.v + sh) % n) + n) % n;
      if (idx !== current) { current = idx; o.onIndex && o.onIndex(idx) }
    }

    function aim(v, fast) {
      target = v;
      if (!G || reduced) { S.v = v; render(); return }
      if (tween) tween.kill();
      const dist = Math.abs(v - S.v);
      tween = G.to(S, {
        v, duration: fast ? .35 : clamp(.5 + dist * .08, .5, .8), ease: 'power3.inOut', overwrite: true,
        onUpdate: render, onComplete() { tween = null }
      });
    }
    const go = dir => { aim(Math.round(target) + dir); autoplay() };
    const goTo = (i, fast) => {                          // nearest way round the loop
      const base = Math.round(target), diff = wrap(i - base); aim(base + diff, fast); autoplay();
    };
    const jump = v => { if (tween) tween.kill(); S.v = target = v; render() };
    const index = () => current;

    /* ---- autoplay ---- */
    function autoplay() {
      if (timer) timer.kill();
      if (!o.every || !G || reduced) return;
      timer = G.delayedCall(o.every, () => {
        if (!hold && onScreen && !dragging && !document.hidden) aim(Math.round(target) + 1);
        autoplay();
      });
    }
    if (window.IntersectionObserver) new IntersectionObserver(([e]) => onScreen = e.isIntersecting, { rootMargin: '80px' }).observe(box);
    box.addEventListener('mouseenter', () => hold = true); box.addEventListener('mouseleave', () => hold = false);
    box.addEventListener('focusin', () => hold = true); box.addEventListener('focusout', () => hold = false);

    /* ---- drag / swipe (touch keeps vertical scrolling) ---- */
    let sx = 0, sv = 0, down = false, moved = false, lastX = 0, lastT = 0, vel = 0;
    box.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button) return;
      down = true; moved = false; sx = lastX = e.clientX; sv = S.v; lastT = performance.now(); vel = 0;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; dragging = true; box.classList.add('is-dragging'); if (tween) tween.kill() }
      const now = performance.now(); vel = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
      S.v = target = sv - dx / step(); render();
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (!moved) return;
      dragging = false; box.classList.remove('is-dragging');
      const flick = clamp(-vel * 220 / step(), -1.5, 1.5);          // a quick flick carries the loop a little further
      aim(Math.round(S.v + flick)); autoplay();
    });
    box.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }, true);
    box.addEventListener('dragstart', e => e.preventDefault());

    render(); autoplay();
    return { go, goTo, aim, target: () => target, index, jump, refresh: render, destroy() { timer && timer.kill(); tween && tween.kill() } };
  }

  /* ---------- content rails: Campaigns, Checkups, Conditions, Tests ---------- */
  function rail(host, name, { visible, every = 4 }) {
    const track = host.querySelector('.cat-track');
    const items = [...track.children];
    const n = items.length;
    const slot = host.closest('section') && host.closest('section').querySelector(`[data-arrows="${name}"]`);
    const gap = () => innerWidth < 640 ? 14 : 18;
    let count = 1, cardW = 0, looping = false, loop = null;

    items.forEach(el => { el.classList.add('cat-item'); el.style.visibility = 'visible' });
    host.classList.add('is-cardloop');
    host.tabIndex = 0; host.setAttribute('role', 'group'); host.setAttribute('aria-roledescription', 'carousel');

    function measure() {
      count = Math.max(1, Math.min(n, visible(innerWidth)));
      looping = n > count;
      const w = host.clientWidth || host.parentElement.clientWidth, g = gap();
      cardW = (w - g * (count - 1)) / count;
      items.forEach(e => { e.style.width = cardW + 'px'; e.style.marginLeft = (-cardW / 2) + 'px' });
      track.style.height = Math.max(0, ...items.map(e => e.offsetHeight)) + 'px';
      slot && slot.toggleAttribute('hidden', !looping);
    }
    measure();

    if (!looping) {                                       // everything fits: lay the cards out, no loop needed
      items.forEach((el, i) => { el.style.transform = `translate3d(${(i - (n - 1) / 2) * (cardW + gap())}px,0,0)`; el.style.opacity = 1 });
      addEventListener('resize', () => { measure(); items.forEach((el, i) => el.style.transform = `translate3d(${(i - (n - 1) / 2) * (cardW + gap())}px,0,0)`) });
      return;
    }

    loop = create({
      box: host, items, every, slide: true,
      step: () => cardW + gap(),
      half: () => (count - 1) / 2,
      shift: () => (count - 1) / 2,
      dim: 0
    });
    if (slot) {
      const [prev, next] = slot.querySelectorAll('.arrow');
      prev.onclick = () => loop.go(-1); next.onclick = () => loop.go(1);
    }
    host.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); loop.go(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); loop.go(-1) }
    });

    let lastCount = count, lastW = host.clientWidth, rz;
    const relayout = () => {
      clearTimeout(rz);
      rz = setTimeout(() => {
        const keep = Math.round(loop.index() - (count - 1) / 2);
        measure(); loop.jump(keep); lastCount = count; lastW = host.clientWidth;
      }, 80);
    };
    addEventListener('resize', relayout);
    if (window.ResizeObserver) new ResizeObserver(() => {
      const h = Math.max(0, ...items.map(e => e.offsetHeight)); if (h && Math.abs(h - parseFloat(track.style.height || 0)) > 1) track.style.height = h + 'px';
    }).observe(items[0]);
    addEventListener('load', () => { measure(); loop.refresh() });
    return loop;
  }

  window.CardLoop = { create, rail };
})();
