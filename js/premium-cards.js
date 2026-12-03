/* Granada Labs — premium cards + pop-up detail card for the inner pages (tests, packages, categories).
   - PC.card(p, i)      product card markup (tests & packages)
   - PC.catCard(c, i)   category card markup
   - Clicking a card (or "View details") opens a pop-up with sub-cards: key facts, health areas, pairs-well-with.
   - Category pop-ups list every test / package in that category as sub-cards; each opens its own detail (Back returns).
   All facts shown come from the catalogue data in js/data.js (sample data — verified details come from the lab). */
(() => {
  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const off = p => p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const priceHTML = p => `<strong class="num">${money(p.price)}</strong>${off(p) ? `<s class="num">${money(p.mrp)}</s>` : ''}`;
  const byId = id => PRODUCTS.find(p => p.id === id);
  const tints = ['#FDEDEF', '#FCF0D6', '#FBE6EA', '#FFF6E3'];

  const IC = {
    flask: '<path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 19l-5-10V3"/><path d="M7.5 15h9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    cart: '<path d="M6 7h13l-1.5 9H8L6 3H3"/><circle cx="9" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.2"/>'
  };
  const svg = (n, s = 18) => `<svg class="pi" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

  /* tag -> illustration + label */
  const TAGIMG = { blood: 'sys-blood', heart: 'sys-heart', kidney: 'sys-kidney', liver: 'sys-liver', thyroid: 'sys-thyroid', hormonal: 'sys-hormonal', nutrition: 'sys-nutrition', bone: 'sys-bone', immunity: 'sys-immunity', respiratory: 'sys-respiratory', diabetes: 'cond-diabetes', vitamin: 'sys-nutrition', hair: 'cond-hair', joint: 'cond-joint', allergy: 'cond-allergy', fever: 'season', women: 'cat-women', men: 'cat-men', seniors: 'cat-seniors', kids: 'cat-kids' };
  const TAGNAME = { blood: 'Blood', heart: 'Heart', kidney: 'Kidney', liver: 'Liver', thyroid: 'Thyroid', hormonal: 'Hormonal', nutrition: 'Nutrition', bone: 'Bone', immunity: 'Immunity', respiratory: 'Respiratory', diabetes: 'Diabetes', vitamin: 'Vitamins', hair: 'Hair', joint: 'Joints', allergy: 'Allergy', fever: 'Fever', women: 'Women', men: 'Men', seniors: 'Seniors', kids: 'Kids' };
  const AUDIENCE = ['women', 'men', 'seniors', 'kids'];
  const PHOTO = {
    'pkg-advanced':'lab-vials','pkg-essential':'consultation','pkg-male':'doctor-male','pkg-female':'women-health',
    'cat-kids':'child-checkup','cat-men':'doctor-male','cat-seniors':'family-senior','cat-women':'women-health',
    'doctor':'consultation','team':'medical-team','centre-2':'lab-scientist',
    'cond-allergy':'doctor-portrait','cond-diabetes':'glucose-test','cond-hair':'consultation','cond-joint':'mri-scan','cond-thyroid':'consultation',
    'sys-blood':'blood-tubes','sys-bone':'mri-scan','sys-heart':'blood-pressure','sys-hormonal':'women-health',
    'sys-immunity':'doctor-portrait','sys-kidney':'lab-vials','sys-liver':'blood-sample','sys-nutrition':'family-senior',
    'sys-respiratory':'consultation','sys-thyroid':'lab-vials'
  };
  const imgPath = n => PHOTO[n] ? `assets/images/photos/${PHOTO[n]}.jpg` : `assets/images/${n}.svg`;
  window.GLPhotos = window.GLPhotos || {
    source: n => PHOTO[n] ? `assets/images/photos/${PHOTO[n]}.jpg` : `assets/images/${n}.svg`
  };
  const art = p => p.img || TAGIMG[p.tags.find(t => TAGIMG[t] && !AUDIENCE.includes(t))] || 'sys-blood';
  const isIcon = n => !PHOTO[n];
  const areas = p => p.tags.filter(t => TAGIMG[t] && !AUDIENCE.includes(t));
  const audience = p => p.tags.filter(t => AUDIENCE.includes(t));
  const kindOf = p => p.type === 'checkup' ? 'Health package' : p.type === 'season' ? 'Seasonal test' : 'Diagnostic test';

  const metaItems = p => [
    p.inc ? [IC.list, `${p.inc.length} tests included`] : null,
    p.code ? [IC.tag, `Code ${p.code}`] : null,
    p.report ? [IC.clock, p.report] : null,
    [IC.home, 'Home or centre']
  ].filter(Boolean);

  /* ---------- cards ---------- */
  function card(p, i = 0) {
    const a = art(p), icon = isIcon(a), ad = areas(p).slice(0, 3);
    return `<article class="pcard" data-quick="p:${p.id}" data-flip-id="${p.id}" style="--tint:${tints[i % 4]}">
  <div class="pcard__art${icon ? ' is-icon' : ''}">
    <span class="pcard__chip">${kindOf(p)}</span><span class="pcard__save"${off(p) ? '' : ' hidden'}>${off(p)}% off</span>
    <img src="${imgPath(a)}" alt="" loading="lazy" decoding="async" draggable="false">
    <span class="pcard__peek">${svg('eye', 16)} Quick view</span>
  </div>
  <div class="pcard__body">
    <h3>${esc(p.name)}</h3>
    <ul class="pcard__meta">${metaItems(p).map(([ic, t]) => `<li><svg class="pi" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>${esc(t)}</li>`).join('')}</ul>
    ${ad.length ? `<div class="pcard__tags">${ad.map(t => `<span>${TAGNAME[t]}</span>`).join('')}</div>` : ''}
  </div>
  <div class="pcard__foot">
    <div class="pcard__price">${priceHTML(p)}</div>
    <div class="pcard__act">
      <button type="button" class="pcard__add" data-add="${p.id}">Add to cart</button>
      <button type="button" class="wa-mini" data-wa-item="${p.id}" aria-label="Book ${esc(p.name)} on WhatsApp" title="Book on WhatsApp">${window.GL ? GL.icon : ''}</button>
      <button type="button" class="pcard__view" data-quick="p:${p.id}">View details ${svg('arrow', 15)}</button>
    </div>
  </div>
</article>`;
  }

  const CATIMG = { women: 'cat-women', men: 'cat-men', seniors: 'cat-seniors', kids: 'cat-kids', heart: 'sys-heart', diabetes: 'cond-diabetes', thyroid: 'sys-thyroid', nutrition: 'sys-nutrition' };
  const inCat = c => PRODUCTS.filter(p => p.tags.some(t => c.tags.includes(t)));
  function catCard(c, i = 0) {
    const list = inCat(c), tests = list.filter(p => p.type !== 'checkup').length, pk = list.length - tests;
    return `<article class="ccard" data-quick="c:${c.key}" style="--tint:${tints[i % 4]}">
  <div class="ccard__ring"><span><img src="${imgPath(CATIMG[c.key])}" alt="" loading="lazy" decoding="async" draggable="false"></span></div>
  <div class="ccard__body">
    <h3>${esc(c.name)}</h3>
    <p>${esc(c.desc)}</p>
    <div class="ccard__stats"><span><b class="num">${tests}</b> tests</span><span><b class="num">${pk}</b> packages</span></div>
  </div>
  <button type="button" class="ccard__go" data-quick="c:${c.key}" aria-label="Open ${esc(c.name)}">${svg('arrow', 20)}</button>
</article>`;
  }

  /* ---------- pop-up ---------- */
  let root = null, stack = [], lastFocus = null;

  function build() {
    root = document.createElement('div');
    root.className = 'pq'; root.hidden = true;
    root.innerHTML = '<div class="pq__scrim" data-pq-close></div><section class="pq__panel" role="dialog" aria-modal="true" aria-labelledby="pqTitle" tabindex="-1"></section>';
    document.body.append(root);
    root.addEventListener('click', e => {
      if (e.target.closest('[data-pq-close]')) return close();
      if (e.target.closest('[data-pq-back]')) return back();
      const go = e.target.closest('[data-pq-go]');
      if (go) { e.preventDefault(); push(go.dataset.pqGo) }
    });
    document.addEventListener('keydown', e => {
      if (root.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close() }
      if (e.key === 'Tab') {                              // keep focus inside the pop-up
        const f = [...root.querySelectorAll('button,a[href],[tabindex="0"]')].filter(x => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === a || document.activeElement === root.firstElementChild.nextElementSibling)) { e.preventDefault(); z.focus() }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
      }
    });
  }

  const sub = (ic, k, v) => `<div class="pq__fact"><span class="pq__fic">${svg(ic, 20)}</span><small>${k}</small><b>${v}</b></div>`;
  const mini = p => `<div class="pq__mini">
    <button type="button" class="pq__minimain" data-pq-go="p:${p.id}"><span class="pq__miniart${isIcon(art(p)) ? ' is-icon' : ''}"><img src="${imgPath(art(p))}" alt="" loading="lazy" draggable="false"></span>
    <span class="pq__mininame"><b>${esc(p.name)}</b><small>${esc(kindOf(p))}${p.inc ? ' · ' + p.inc.length + ' tests' : ''}</small></span></button>
    <span class="pq__miniprice num">${money(p.price)}</span>
    <button type="button" class="pq__miniadd" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">Add</button></div>`;

  function productView(p) {
    const a = art(p), ad = areas(p), au = audience(p);
    const rel = PRODUCTS.filter(x => x.id !== p.id && (p.inc ? x.type === 'checkup' : x.type !== 'checkup')).map(x => [x, x.tags.filter(t => p.tags.includes(t)).length]).filter(([, n]) => n).sort((m, n) => n[1] - m[1]).slice(0, 3).map(([x]) => x);
    const lead = p.type === 'checkup'
      ? (p.inc ? 'A bundled checkup that brings ' + p.inc.length + ' tests into one booking — see everything included below.' : 'A bundled checkup that brings several related tests into one booking. We confirm the exact inclusions when you book.')
      : 'A single diagnostic test. Your doctor or the laboratory can tell you whether it suits your situation and how to prepare.';
    return `<div class="pq__art${isIcon(a) ? ' is-icon' : ''}" style="--tint:${tints[PRODUCTS.indexOf(p) % 4]}">
    <span class="pcard__chip">${kindOf(p)}</span><span class="pcard__save"${off(p) ? '' : ' hidden'}>${off(p)}% off</span>
    <img src="${imgPath(a)}" alt="" draggable="false"></div>
  <div class="pq__main">
    <div class="pq__scroll" data-lenis-prevent>
      <h2 id="pqTitle">${esc(p.name)}</h2>
      <p class="pq__lead">${lead}</p>
      <div class="pq__facts">
        ${sub('tag', 'Test code', esc(p.code || '—'))}
        ${sub('clock', 'Turnaround', esc(p.report ? p.report.replace(/^Sample:\s*/i, '') : 'Confirmed on WhatsApp'))}
        ${sub('home', 'Collection', 'Home or centre')}
        ${sub('shield', 'Preparation', 'As advised by your clinician or lab')}
      </div>
      ${p.inc ? `<h4>What’s included</h4><ul class="pq__inc">${p.inc.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${ad.length ? `<h4>Health areas</h4><div class="pq__areas">${ad.map(t => `<span class="pq__area"><img src="${imgPath(TAGIMG[t])}" alt="" draggable="false"><b>${TAGNAME[t]}</b></span>`).join('')}</div>` : ''}
      ${au.length ? `<h4>Often explored by</h4><div class="pq__chips">${au.map(t => `<span>${TAGNAME[t]}</span>`).join('')}</div>` : ''}
      ${rel.length ? `<h4>Related options</h4><div class="pq__list">${rel.map(mini).join('')}</div>` : ''}
      <p class="pq__note">Net rates in ₹. Final price, sample requirements and preparation are confirmed at booking. Not medical advice.</p>
    </div>
    <div class="pq__bar">
      <div class="pcard__price">${priceHTML(p)}</div>
      <div class="pq__acts">
        <a class="pq__full" href="test-detail.html?id=${encodeURIComponent(p.id)}">Full page ${svg('arrow', 15)}</a>
        <button type="button" class="wa-mini" data-wa-item="${p.id}" aria-label="Book on WhatsApp" title="Book on WhatsApp">${window.GL ? GL.icon : ''}</button>
        <button type="button" class="pcard__add pq__cta" data-add="${p.id}">${svg('cart', 17)} Add to cart</button>
      </div>
    </div>
  </div>`;
  }

  function categoryView(c) {
    const list = inCat(c), tests = list.filter(p => p.type !== 'checkup'), pk = list.filter(p => p.type === 'checkup');
    const from = list.length ? Math.min(...list.map(p => p.price)) : 0;
    return `<div class="pq__art is-icon is-cat" style="--tint:${tints[PCATS.indexOf(c) % 4]}"><span class="pq__ring"><img src="${imgPath(CATIMG[c.key])}" alt="" draggable="false"></span></div>
  <div class="pq__main">
    <div class="pq__scroll" data-lenis-prevent>
      <h2 id="pqTitle">${esc(c.name)}</h2>
      <p class="pq__lead">${esc(c.desc)}</p>
      <div class="pq__facts pq__facts--3">
        ${sub('flask', 'Tests', tests.length)}
        ${sub('list', 'Packages', pk.length)}
        ${sub('tag', 'Starting from', from ? money(from) : '—')}
      </div>
      ${pk.length ? `<h4>Health packages</h4><div class="pq__list">${pk.slice(0, 8).map(mini).join('')}</div>` : ''}
      ${tests.length ? `<h4>Diagnostic tests</h4><div class="pq__list">${tests.slice(0, 12).map(mini).join('')}</div>${tests.length > 12 ? `<p class="pq__note">Showing 12 of ${tests.length} tests.</p>` : ''}` : ''}
      <p class="pq__note">Test selection should be guided by a qualified clinician. Net rates in ₹.</p>
    </div>
    <div class="pq__bar">
      <span class="pq__count num">${list.length} options</span>
      <div class="pq__acts"><a class="pq__cta pq__cta--link" href="tests.html?tag=${c.tags.join(',')}&label=${encodeURIComponent(c.name)}">See all in catalogue ${svg('arrow', 16)}</a></div>
    </div>
  </div>`;
  }

  function paint() {
    const [k, id] = stack[stack.length - 1].split(':');
    const panel = root.querySelector('.pq__panel');
    const html = k === 'p' ? (byId(id) ? productView(byId(id)) : '') : (PCATS.find(c => c.key === id) ? categoryView(PCATS.find(c => c.key === id)) : '');
    if (!html) return close();
    panel.innerHTML = (stack.length > 1 ? `<button type="button" class="pq__back" data-pq-back aria-label="Back">${svg('back', 18)} Back</button>` : '') +
      `<button type="button" class="pq__x" data-pq-close aria-label="Close">${svg('close', 20)}</button>` + html;
    panel.classList.remove('pq-swap'); void panel.offsetWidth; panel.classList.add('pq-swap');
    const sc = panel.querySelector('.pq__scroll'); sc && (sc.scrollTop = 0);
  }
  function open(v) {
    if (!root) build();
    lastFocus = document.activeElement;
    stack = [v];
    root.hidden = false; void root.offsetWidth; root.classList.add('on');
    document.documentElement.classList.add('pq-lock');
    window.lenis && lenis.stop();
    paint();
    root.querySelector('.pq__panel').focus({ preventScroll: true });
  }
  function push(v) { stack.push(v); paint() }
  function back() { if (stack.length > 1) { stack.pop(); paint() } }
  function close() {
    if (!root || root.hidden) return;
    root.classList.remove('on');
    document.documentElement.classList.remove('pq-lock');
    window.lenis && lenis.start();
    setTimeout(() => { root.hidden = true; root.querySelector('.pq__panel').innerHTML = '' }, 220);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  /* open from any card (but never from its Add / WhatsApp / link buttons) */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-add],[data-wa-item],a[href],.pq')) return;
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); open(q.dataset.quick) }
  });

  const PCATS = [
    { key: 'women', name: 'Women’s Health', desc: 'Preventive topics and relevant tests for women.', tags: ['women'] },
    { key: 'men', name: 'Men’s Health', desc: 'General wellness and preventive screening topics.', tags: ['men'] },
    { key: 'seniors', name: 'Senior Health', desc: 'Discuss age-appropriate screening with a clinician.', tags: ['seniors'] },
    { key: 'kids', name: 'Children’s Health', desc: 'Paediatric tests should be selected with a qualified clinician.', tags: ['kids'] },
    { key: 'heart', name: 'Heart Health', desc: 'Explore lipid and cardiovascular-related tests.', tags: ['heart'] },
    { key: 'diabetes', name: 'Diabetes', desc: 'Explore glucose monitoring tests.', tags: ['diabetes'] },
    { key: 'thyroid', name: 'Thyroid', desc: 'Explore thyroid-related testing.', tags: ['thyroid'] },
    { key: 'nutrition', name: 'Nutrition & Vitamins', desc: 'Explore common nutritional markers.', tags: ['nutrition', 'vitamin'] }
  ];

  window.PC = { card, catCard, cats: PCATS, open, close, TAGNAME };
})();
