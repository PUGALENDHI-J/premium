/* Granada Labs — "System by System" card loop (pinned section).
   Uses the shared card-loop engine (js/cardloop.js) — the same animation as every other carousel on the page.
   - The section pins; scrolling moves the playhead directly, so the cards follow the scroll with no extra lag.
   - Prev / Next / arrow keys / tapping a card move the cards IMMEDIATELY and sync the scroll position silently.
   - The centred card drives the existing showSystem() panel (tests, prices, Add to Cart).
   - Falls back to the original tab row when motion is reduced, the screen is short or a library is missing. */
(() => {
  const d = document, G = window.gsap;
  const host = d.querySelector('#systems'), tabs = d.querySelector('#sysList'), panel = d.querySelector('#sysPanel');
  const slot = d.querySelector('[data-arrows="sys"]'), head = host && host.querySelector('.head');
  if (!G || !window.ScrollTrigger || !window.CardLoop || !host || !tabs || !panel || !head || !slot) return;
  if (typeof SYSTEMS === 'undefined' || typeof showSystem !== 'function') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(min-height: 620px)').matches) return;
  G.registerPlugin(ScrollTrigger);

  const N = SYSTEMS.length, keys = SYSTEMS.map(s => s.toLowerCase());
  const tints = ['#FDEDEF', '#FCF0D6', '#FBE6EA', '#FFF6E3'];
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- markup ---------- */
  host.classList.add('is-sysloop');
  tabs.hidden = true;                                  // original tab row stays in the DOM as the no-motion fallback
  panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Tests for the selected body system');
  slot.innerHTML =
    `<span class="sysloop__count num" aria-hidden="true"><b>01</b> / ${pad(N)}</span>` +
    `<button class="arrow" type="button" data-dir="-1" aria-label="Previous system"><i data-lucide="arrow-left"></i></button>` +
    `<button class="arrow" type="button" data-dir="1" aria-label="Next system"><i data-lucide="arrow-right"></i></button>`;
  slot.classList.add('sysloop__ctrl');

  const stage = d.createElement('div');
  stage.className = 'sysloop';
  stage.innerHTML =
    `<div class="sysloop__cards" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Body systems. Scroll, drag or use the arrow keys.">` +
    `<ul>${SYSTEMS.map((s, i) =>
      `<li style="--tint:${tints[i % 4]}"><img src="${GLPhotos.source(`sys-${keys[i]}`)}" alt="" draggable="false" decoding="async"><b>${s}</b></li>`).join('')}</ul></div>` +
    `<p class="sr-only" aria-live="polite"></p>`;
  head.after(stage);
  const cardsBox = stage.querySelector('.sysloop__cards'), live = stage.querySelector('[aria-live]');
  const cards = [...stage.querySelectorAll('li')], counter = slot.querySelector('.sysloop__count b');
  const prevBtn = slot.querySelector('[data-dir="-1"]'), nextBtn = slot.querySelector('[data-dir="1"]');
  if (window.icons) icons();

  /* ---------- the loop ---------- */
  const cardW = () => cards[0].offsetWidth;
  let active = -1;
  const loop = CardLoop.create({
    box: cardsBox, items: cards, falloff: .07, dim: .05,
    step: () => cardW() * .86,                          // neighbours overlap just a little, so every card stays big
    half: () => innerWidth < 640 ? 1.6 : 3,
    shift: () => 0,
    onIndex(i) {
      if (i === active) return;
      active = i;
      counter.textContent = pad(i + 1);
      showSystem(keys[i]);                              // re-uses the page's own panel: tests, prices, Add to Cart
      live.textContent = `${SYSTEMS[i]}, ${i + 1} of ${N}`;
      prevBtn.toggleAttribute('aria-disabled', i === 0);
      nextBtn.toggleAttribute('aria-disabled', i === N - 1);
    }
  });
  loop.jump(0);

  /* ---------- pin; scroll = playhead ---------- */
  const perCard = () => Math.max(220, innerHeight * .3);
  let dragging = false, lock = false, lockCall = null;
  const st = ScrollTrigger.create({
    trigger: host, start: 'top top', end: () => '+=' + (N - 1) * perCard(),
    pin: true, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: self => { if (!dragging && !lock) loop.jump(self.progress * (N - 1)) }
  });
  ScrollTrigger.sort();

  const scrollFor = i => st.start + (i / (N - 1)) * (st.end - st.start);
  function setScroll(y, smooth) {
    if (window.lenis) lenis.scrollTo(y, smooth ? { duration: .45, force: true, easing: t => 1 - Math.pow(1 - t, 3) } : { immediate: true, force: true });
    else scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' });
  }
  /* Move to card i NOW: the cards animate straight away, the page scroll is synced silently underneath. */
  function goTo(i) {
    i = clamp(Math.round(i), 0, N - 1);
    lock = true; lockCall && lockCall.kill();
    loop.aim(i, true);
    setScroll(scrollFor(i), false);
    lockCall = G.delayedCall(.5, () => { lock = false });
  }
  const here = () => clamp(Math.round(loop.target()), 0, N - 1);

  // when scrolling stops between two cards, settle on the nearest one
  ScrollTrigger.addEventListener('scrollEnd', () => {
    if (dragging || lock || !st.isActive) return;
    const i = Math.round(st.progress * (N - 1));
    if (Math.abs(scrollFor(i) - st.scroll()) > 2) goTo(i);
  });

  /* ---------- buttons, keys, click a card ---------- */
  slot.addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (b) goTo(here() + +b.dataset.dir) });
  cardsBox.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(here() + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(here() - 1) }
  });
  let downX = 0;
  cardsBox.addEventListener('pointerdown', e => { downX = e.clientX; dragging = false });
  addEventListener('pointermove', e => { if (e.buttons && Math.abs(e.clientX - downX) > 6 && cardsBox.classList.contains('is-dragging')) dragging = true });
  addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    goTo(Math.round(loop.target()));                    // the drag already moved the playhead; now align the scroll to it
  });
  cardsBox.addEventListener('click', e => {             // tap a side card to bring it forward
    const li = e.target.closest('li'); if (!li) return;
    const i = cards.indexOf(li); if (i !== here()) goTo(i);
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
