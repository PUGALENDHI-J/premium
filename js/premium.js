/* Granada Labs — premium layer (loads on every page, after GSAP)
   1) Header hides on scroll down / returns on scroll up   (ScrollTrigger + paused tween)
   2) Page transition: SVG path morph covers & reveals     (GSAP attr tween on the path's "d")
   3) Menu: panels slide in, then fall away                (single timeline, .clear() + rebuild)
   + floating WhatsApp button, cart badge, add-to-cart nudge */
(() => {
  const d = document, root = d.documentElement;
  const q = (s, c = d) => c.querySelector(s), qa = (s, c = d) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  if (G) G.registerPlugin(...[window.ScrollTrigger, window.Flip].filter(Boolean));

  const isSub = !!(q('#pageApp') || q('#detailApp'));
  d.body.classList.toggle('is-sub', isSub);
  const WA = window.GL ? GL.icon : '';

  /* Smooth scrolling on inner pages (the home page sets up its own Lenis) */
  if (G && window.Lenis && window.ScrollTrigger && !window.lenis && !reduced) {
    window.lenis = new Lenis({ lerp: .11 });
    lenis.on('scroll', ScrollTrigger.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }

  /* ---------- header icons + cart badge (inner pages) ---------- */
  qa('a.icon-btn[href="cart.html"]').forEach(a => {
    if (a.querySelector('.badge')) return;
    a.classList.add('pm-cart'); a.setAttribute('aria-label', 'Cart');
    a.innerHTML = '<i data-lucide="shopping-bag"></i><span class="badge" data-cart-badge>0</span>';
  });
  qa('a.icon-btn[href="account.html"]').forEach(a => { a.setAttribute('aria-label', 'Account'); a.innerHTML = '<i data-lucide="user-round"></i>' });
  const cartCount = () => window.GL ? GL.totals(GL.lines()).count : 0;
  const paintBadge = () => qa('[data-cart-badge]').forEach(b => { const n = cartCount(); b.textContent = n; b.classList.toggle('on', n > 0) });
  paintBadge();
  ['cart:change', 'storage', 'pageshow'].forEach(e => addEventListener(e, paintBadge));

  /* ---------- 1. header hide / show on scroll ---------- */
  const header = q('.header');
  let menuOpen = false;
  if (G && window.ScrollTrigger && header && !reduced) {
    const show = G.from(header, { yPercent: -100, paused: true, duration: .25, ease: 'power2.out' }).progress(1);
    ScrollTrigger.create({
      start: 'top top', end: 'max',
      onUpdate: self => {
        const typing = header.contains(d.activeElement) && d.activeElement.matches('input,select,textarea');
        if (menuOpen || typing || self.scroll() < 120 || self.direction === -1) show.play();
        else show.reverse();
      }
    });
  }

  /* ---------- 2. page transition ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const D_START = 'M 0 100 V 100 Q 50 100 100 100 V 100 z';
  const D_MID = 'M 0 100 V 50 Q 50 0 100 50 V 100 z';
  const D_END = 'M 0 100 V 0 Q 50 0 100 0 V 100 z';
  const pt = d.createElement('div');
  pt.className = 'pt'; pt.setAttribute('aria-hidden', 'true');
  pt.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="ptGrad" x1="0" y1="0" x2="99" y2="99" gradientUnits="userSpaceOnUse"><stop offset="0.12" stop-color="rgb(204,31,63)"/><stop offset="0.55" stop-color="rgb(244,163,178)"/><stop offset="0.92" stop-color="rgb(252,240,214)"/></linearGradient></defs><path class="pt-path" stroke="url(#ptGrad)" fill="url(#ptGrad)" stroke-width="2" vector-effect="non-scaling-stroke" d="${D_START}"/></svg>`;
  d.body.append(pt);
  const ptPath = q('.pt-path', pt);
  const SS = { get: k => { try { return sessionStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch {} }, del: k => { try { sessionStorage.removeItem(k) } catch {} } };
  let leaving = false;

  function go(url) {
    if (leaving) return; leaving = true;
    if (!G || reduced) { location.href = url; return }
    SS.set('gl-pt', '1');
    pt.classList.add('on');
    G.timeline({ onComplete: () => { location.href = url } })
      .to(ptPath, { attr: { d: D_MID }, duration: .16, ease: 'power2.in' })
      .to(ptPath, { attr: { d: D_END }, duration: .16, ease: 'power2.out' });
    setTimeout(() => { location.href = url }, 900);           // safety net
  }
  function reveal() {
    root.classList.remove('pt-in');
    if (!G || reduced) { pt.classList.remove('on'); return }
    pt.classList.add('on');
    G.set(ptPath, { attr: { d: D_END } });
    G.timeline({ onComplete: () => pt.classList.remove('on') })
      .to(ptPath, { attr: { d: D_MID }, duration: .2, ease: 'power2.in' }, 0)
      .to(ptPath, { attr: { d: D_START }, duration: .26, ease: 'power2.out' });
  }
  if (SS.get('gl-pt')) { SS.del('gl-pt'); reveal() } else root.classList.remove('pt-in');
  addEventListener('pageshow', e => {                          // back/forward cache
    if (e.persisted) { leaving = false; pt.classList.remove('on'); root.classList.remove('pt-in'); G && G.set(ptPath, { attr: { d: D_START } }) }
  });
  d.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-pt')) return;
    const href = a.getAttribute('href');
    if (!href || href[0] === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    if (a.protocol !== location.protocol || a.host !== location.host) return;
    if (a.pathname === location.pathname && a.search === location.search) return;
    e.preventDefault(); go(a.href);
  });
  window.PT = { go };

  /* ---------- 3. menu ---------- */
  const here = location.pathname.split('/').pop() || 'index.html';
  const LINKS = [['Lab Tests', 'tests.html'], ['Health Checkups', 'packages.html'], ['Categories', 'categories.html'], ['Centres', 'centres.html'], ['About', 'about.html'], ['FAQs', 'faq.html']];
  const items = LINKS.map(([n, h], i) => `<li class="pm-item"><a class="pm-link" href="${h}"${h === here ? ' aria-current="page"' : ''}>${n}<small>0${i + 1}</small></a></li>`).join('');
  const bars = (cls = '') => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><line class="bar bar-top" x1="3" y1="7" x2="17" y2="7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><line class="bar bar-mid" x1="3" y1="10" x2="17" y2="10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><line class="bar bar-bot" x1="3" y1="13" x2="17" y2="13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const waNum = window.GL ? GL.number() : '918660563381';
  const menu = d.createElement('div');
  menu.className = 'pm'; menu.id = 'pm'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Site menu'); menu.setAttribute('data-lenis-prevent', '');
  menu.innerHTML = `
    <div class="pm-bg"></div>
    <button class="pm-close" type="button" aria-label="Close menu">${bars()}</button>
    <div class="pm-panel pm-top"><ul class="pm-list">${items}</ul>
      <div class="pm-more"><a href="doctors.html">For Doctors</a><a href="corporate.html">Corporate</a><a href="careers.html">Careers</a><a href="blogs.html">Health Insights</a><a href="account.html">Login / Create Account</a></div></div>
    <div class="pm-panel pm-mid"><div class="pm-mid-h">Book in minutes</div>
      <div class="pm-card"><span class="pm-badge">${WA}</span><div><b>Checkout on WhatsApp</b><small>Send your tests, we confirm the slot and final price.</small></div></div>
      <div class="pm-acts"><button type="button" class="pri" data-wa-general>Chat now</button><a href="cart.html">Open cart <span data-cart-count></span></a></div></div>
    <div class="pm-panel pm-bot"><ul class="pm-soc"><li><a href="https://wa.me/${waNum}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="tel:+${waNum}">Call us</a></li><li><a href="mailto:info@GranadaHealthLabs.com">Email</a></li><li><a href="centres.html">Find us</a></li></ul>
      <div class="pm-art" aria-hidden="true"><i data-lucide="heart-pulse"></i></div></div>`;
  d.body.append(menu);

  const burger = d.createElement('button');
  burger.type = 'button'; burger.className = 'icon-btn pm-burger'; burger.setAttribute('aria-label', 'Open menu'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'pm');
  burger.innerHTML = bars();
  (q('.header .actions') || q('.header__in') || d.body).append(burger);
  const closeBtn = q('.pm-close', menu);

  let isOpen = false;
  const tl = G ? G.timeline() : null;
  const lock = v => { root.classList.toggle('pm-locked', v); window.lenis && (v ? lenis.stop() : lenis.start()) };
  const shut = () => { menu.style.visibility = 'hidden'; menu.style.pointerEvents = 'none'; lock(false) };

  function openMenu() {
    tl.set(menu, { visibility: 'visible', pointerEvents: 'auto' })
      .fromTo('.pm-bg', { opacity: 0 }, { opacity: 1, duration: .4, ease: 'power2.out' }, 0)
      .fromTo('.pm-panel', { x: '101%', y: 0, rotation: 0 }, { x: '0%', duration: .6, ease: 'back.out', stagger: .2 }, 0)
      .fromTo('.pm-item', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1.2, ease: 'expo.out', stagger: .03 }, .1)
      .fromTo('.pm-close .bar-top', { attr: { x1: 3, y1: 7, x2: 17, y2: 7 } }, { attr: { x1: 5, y1: 5, x2: 15, y2: 15 }, duration: .35, ease: 'back.out(1.4)' }, .06)
      .fromTo('.pm-close .bar-bot', { attr: { x1: 3, y1: 13, x2: 17, y2: 13 } }, { attr: { x1: 15, y1: 5, x2: 5, y2: 15 }, duration: .35, ease: 'back.out(1.4)' }, .06)
      .fromTo('.pm-close .bar-mid', { opacity: 1 }, { opacity: 0, duration: .15 }, .06)
      .fromTo('.pm-more', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, ease: 'power3.out' }, .4);
  }
  function closeMenu() {
    tl.to('.pm-close .bar-top', { attr: { x1: 3, y1: 7, x2: 17, y2: 7 }, duration: .2, ease: 'power3.in' })
      .to('.pm-close .bar-bot', { attr: { x1: 3, y1: 13, x2: 17, y2: 13 }, duration: .2, ease: 'power3.in' }, '<')
      .to('.pm-close .bar-mid', { opacity: 1, duration: .2 }, '<')
      .to('.pm-panel', { y: '160vh', rotation: 'random(-15, 15)', duration: 1, ease: 'power3.in', stagger: { from: 'end', each: .02 } }, '<')   // panels fall
      .to('.pm-bg', { opacity: 0, duration: .3, ease: 'power2.in' }, '<0.1')
      .add(shut);
  }
  function toggle(force) {
    const next = typeof force === 'boolean' ? force : !isOpen;
    if (next === isOpen) return;
    isOpen = menuOpen = next;
    burger.setAttribute('aria-expanded', isOpen); burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    paintMenuCount();
    if (!G || reduced) {                                         // no-motion fallback
      menu.style.visibility = isOpen ? 'visible' : 'hidden'; menu.style.pointerEvents = isOpen ? 'auto' : 'none';
      qa('.pm-bg,.pm-panel,.pm-item,.pm-more', menu).forEach(el => { el.style.transform = 'none'; el.style.opacity = 1 });
      lock(isOpen);
    } else {
      tl.clear();
      if (isOpen) { menu.style.visibility = 'visible'; menu.style.pointerEvents = 'auto'; lock(true); openMenu() } else closeMenu();
    }
    if (isOpen) closeBtn.focus({ preventScroll: true }); else burger.focus({ preventScroll: true });
  }
  function paintMenuCount() { const n = cartCount(), el = q('[data-cart-count]', menu); if (el) el.textContent = n ? `(${n})` : '' }
  burger.addEventListener('click', () => toggle(true));
  closeBtn.addEventListener('click', () => toggle(false));
  q('.pm-bg', menu).addEventListener('click', () => toggle(false));
  menu.addEventListener('click', e => { const a = e.target.closest('a,[data-wa-general]'); if (a && isOpen && a.matches('[data-wa-general]')) toggle(false) });
  d.addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); toggle(false) }
    if (e.key === 'Tab') {                                       // keep focus inside the open menu
      const f = qa('a[href],button', menu).filter(x => x.offsetParent !== null || x === closeBtn);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus() }
    }
  });

  /* ---------- WhatsApp: floating button + click delegation ---------- */
  if (window.GL) {
    const fab = d.createElement('button');
    fab.type = 'button'; fab.className = 'wa-fab'; fab.setAttribute('aria-label', 'Chat on WhatsApp');
    fab.innerHTML = `${WA}<span>Chat on WhatsApp</span>`;
    d.body.append(fab);
    if (G && !reduced) G.from(fab, { scale: 0, duration: .7, ease: 'back.out(2)', delay: 1.1, clearProps: 'transform' });
    fab.addEventListener('click', () => GL.lines().length ? GL.quickCart() : GL.general());

    d.addEventListener('click', e => {
      let x;
      if ((x = e.target.closest('[data-wa-item]'))) { const p = PRODUCTS.find(p => p.id === x.dataset.waItem); p && GL.quickItem(p) }
      if ((x = e.target.closest('[data-wa-quick]'))) GL.quickCart();
      if ((x = e.target.closest('[data-wa-general]'))) GL.general();
    });
  }

  /* ---------- add-to-cart nudge on inner pages (home page has its own toast) ---------- */
  if (isSub) {
    const toast = d.createElement('div');
    toast.className = 'pm-toast'; toast.setAttribute('role', 'status');
    d.body.append(toast);
    let t;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-add],#add'); if (!b) return;
      setTimeout(() => {
        paintBadge();
        toast.innerHTML = 'Added to your cart <a href="cart.html">Checkout on WhatsApp</a>';
        toast.classList.add('on'); clearTimeout(t); t = setTimeout(() => toast.classList.remove('on'), 4200);
        const bd = q('.pm-cart .badge'); if (bd && G) G.fromTo(bd, { scale: 1.7 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      }, 0);
    });
  }

  qa('.wa-ic-slot').forEach(el => el.outerHTML = WA);
  window.lucide && lucide.createIcons();
})();
