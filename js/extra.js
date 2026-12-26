/* Tabs, index explorer, service jump bar, swipe dots and scroll progress */
(() => {
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  all('.tabs').forEach(box => {
    const tabs = all('[role=tab]', box), panels = all('[role=tabpanel]', box);
    const show = n => tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const n = (i + step + tabs.length) % tabs.length; show(n); tabs[n].focus();
      });
    });
    show(0);
  });

  const picks = all('.idx-pick button'), say = document.querySelector('.idx-say');
  const pick = b => {
    picks.forEach(x => x.setAttribute('aria-pressed', x === b));
    say.querySelector('b').textContent = b.textContent; say.querySelector('span').textContent = b.dataset.info;
  };
  picks.forEach(b => b.addEventListener('click', () => pick(b)));
  if (picks.length) pick(picks[0]);

  const links = all('.jump a');
  if (links.length) {
    const watch = new IntersectionObserver(found => found.forEach(f => {
      if (!f.isIntersecting) return;
      links.forEach(a => {
        const on = a.hash === '#' + f.target.id; a.classList.toggle('on', on);
        if (on) a.parentElement.scrollTo({ left: a.offsetLeft - 40, behavior: 'smooth' });
      });
    }), { rootMargin: '-35% 0px -55% 0px' });
    all('.row').forEach(r => watch.observe(r));
  }

  all('.c-tile .cat-list').forEach(list => {
    const dots = document.createElement('div'); dots.className = 'swipe'; dots.setAttribute('aria-hidden', 'true');
    const items = all('li', list); items.forEach(() => dots.append(document.createElement('i'))); list.after(dots);
    const mark = () => {
      const max = list.scrollWidth - list.clientWidth;
      const n = max > 0 ? Math.round(list.scrollLeft / max * (items.length - 1)) : 0;
      all('i', dots).forEach((d, i) => d.classList.toggle('on', i === n));
    };
    list.addEventListener('scroll', mark, { passive: true }); mark();
  });

  // Tuck the phone dock away once the footer (which has the same actions) comes into view
  const dock = document.querySelector('.dock'), foot = document.querySelector('.foot');
  if (dock && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => dock.classList.toggle('off', e.isIntersecting),
      { rootMargin: '0px 0px -140px 0px' }).observe(foot);
  }

  const bar = document.querySelector('.progress');
  const grow = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
  };
  addEventListener('scroll', grow, { passive: true }); grow();
})();
