/* Granada Labs — cart page → WhatsApp booking, enquiry forms → WhatsApp, admin lead log */
(() => {
  const app = document.getElementById('pageApp');
  if (!app || !window.GL) return;
  const kind = app.dataset.page;
  const q = (s, c = app) => c.querySelector(s), qa = (s, c = app) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = GL.money, G = window.gsap;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = () => window.lucide && lucide.createIcons();
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const pop = (els, o = {}) => { if (G && !reduced) G.from(els, { y: 26, opacity: 0, duration: .7, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity', ...o }) };

  /* Indian mobile numbers: 10 digits starting 6-9, optional +91 / 0 prefix */
  const cleanPhone = v => { let n = String(v).replace(/\D/g, ''); if (n.length === 12 && n.startsWith('91')) n = n.slice(2); if (n.length === 11 && n[0] === '0') n = n.slice(1); return /^[6-9]\d{9}$/.test(n) ? n : null };
  const today = () => { const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); return t.toISOString().slice(0, 10) };

  /* ================= CART / CHECKOUT ================= */
  function cartPage() {
    const profile = read('gl-profile', {});
    const cities = (typeof CITIES !== 'undefined' ? CITIES : []).concat(['Coimbatore', 'Other']).filter((c, i, a) => a.indexOf(c) === i);
    const savedCity = read('mg-city', '');
    let done = null;

    function render(animate) {
      if (done) return renderDone();
      const L = GL.lines(), T = GL.totals(L);
      if (!L.length) {
        app.innerHTML = `<div class="co__card co__empty"><i data-lucide="shopping-bag"></i><h2 style="justify-content:center">Your cart is empty</h2><p class="muted">Add a test or health checkup, then book it on WhatsApp in under a minute.</p><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><a class="btn" href="tests.html">Browse tests</a><a class="btn btn--dark" href="packages.html">View checkups</a></div></div>`;
        icons(); animate && pop(q('.co__card')); return;
      }
      app.innerHTML = `
      <div class="co">
        <div>
          <section class="co__card" aria-labelledby="coSel">
            <h2 id="coSel">Your selection <small>${T.count} item${T.count > 1 ? 's' : ''}</small></h2>
            <ul class="co__lines">${L.map(({ p, q: n }) => `
              <li class="co__line" data-id="${esc(p.id)}">
                <div><b>${esc(p.name)}</b><small>${p.type === 'checkup' ? 'Health package' : 'Diagnostic test'}${p.params ? ' · ' + p.params + ' parameter' + (p.params > 1 ? 's' : '') : ''}</small></div>
                <div class="co__qty" role="group" aria-label="Quantity for ${esc(p.name)}"><button type="button" data-d="-1" aria-label="Decrease quantity">−</button><span aria-live="polite">${n}</span><button type="button" data-d="1" aria-label="Increase quantity">+</button></div>
                <div class="co__price"><s>${money(p.mrp * n)}</s><br>${money(p.price * n)}</div>
                <button type="button" class="co__rm" data-d="-99">Remove</button>
              </li>`).join('')}
            </ul>
          </section>
          <section class="co__card" aria-labelledby="coDet">
            <h2 id="coDet">Your details <small>So our team can confirm your booking</small></h2>
            <form id="coForm" novalidate>
              <div class="co__grid">
                <div class="co__f"><label class="field-label" for="coName">Full name</label><input class="field" id="coName" name="name" autocomplete="name" required value="${esc(profile.name || '')}"><p class="co__err" id="coNameE" role="alert"></p></div>
                <div class="co__f"><label class="field-label" for="coPhone">WhatsApp number</label><input class="field" id="coPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="98765 43210" required value="${esc(profile.phone || '')}"><p class="co__err" id="coPhoneE" role="alert"></p></div>
                <div class="co__f"><label class="field-label" for="coCity">City</label><select class="field" id="coCity" name="city" required><option value="">Select your city</option>${cities.map(c => `<option${c === (profile.city || savedCity) ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select><p class="co__err" id="coCityE" role="alert"></p></div>
                <div class="co__f"><label class="field-label" for="coDate">Preferred date</label><input class="field" id="coDate" name="date" type="date" min="${today()}" required><p class="co__err" id="coDateE" role="alert"></p></div>
                <div class="co__f full"><span class="field-label" id="coModeL">Sample collection</span>
                  <div class="co__modes" role="radiogroup" aria-labelledby="coModeL">
                    <label class="co__opt"><input type="radio" name="mode" value="home" checked><span><b>Home collection</b><small>Subject to your area</small></span></label>
                    <label class="co__opt"><input type="radio" name="mode" value="centre"><span><b>Visit a centre</b><small>We share the nearest one</small></span></label>
                  </div></div>
                <div class="co__f"><label class="field-label" for="coSlot">Preferred time</label><select class="field" id="coSlot" name="slot" required><option value="">Select a time slot</option>${Object.entries(GL.SLOTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><p class="co__err" id="coSlotE" role="alert"></p></div>
                <div class="co__f" id="coAddrWrap"><label class="field-label" for="coAddr">Collection address</label><textarea class="field" id="coAddr" name="address" rows="2" autocomplete="street-address" placeholder="House / street / area / pincode"></textarea><p class="co__err" id="coAddrE" role="alert"></p></div>
                <div class="co__f full"><label class="field-label" for="coNotes">Notes for our team <span class="muted">(optional)</span></label><textarea class="field" id="coNotes" name="notes" rows="2" placeholder="Doctor's prescription, fasting questions, anything else"></textarea></div>
              </div>
              <label class="co__check"><input type="checkbox" id="coOk" required><span>I agree to be contacted on WhatsApp / phone about this booking. I understand final prices and slots are confirmed by Granada Labs.</span></label>
              <p class="co__err" id="coOkE" role="alert"></p>
            </form>
          </section>
        </div>
        <aside class="co__aside"><section class="co__card" aria-labelledby="coSum">
          <h2 id="coSum">Order summary</h2>
          <div class="co__sum">${T.mrp > T.price ? `<div><span>Original price</span><span><s>${money(T.mrp)}</s></span></div><div class="save"><span>You save</span><span>${money(T.mrp - T.price)}</span></div>` : ''}<div class="grand"><span>Total</span><span>${money(T.price)}</span></div></div>
          <button class="wa-btn" type="submit" form="coForm">${GL.icon} Book on WhatsApp</button>
          <ul class="co__trust">
            <li><i data-lucide="message-circle"></i><span>Your request opens in WhatsApp — tap <b>Send</b> and our team replies to confirm.</span></li>
            <li><i data-lucide="shield-check"></i><span>No payment is taken on this site. Payment options are shared on WhatsApp.</span></li>
            <li><i data-lucide="info"></i><span>Prices shown are indicative until confirmed by the laboratory.</span></li>
          </ul>
        </section></aside>
      </div>`;
      icons(); wire(); animate && pop(qa('.co__card'));
    }

    function wire() {
      const form = q('#coForm');
      const modeSync = () => { const home = form.mode.value === 'home'; q('#coAddrWrap').style.display = home ? '' : 'none'; };
      qa('input[name=mode]').forEach(r => r.addEventListener('change', modeSync)); modeSync();
      form.addEventListener('input', e => { if (e.target.matches('.field')) { e.target.removeAttribute('aria-invalid'); const err = q('#' + e.target.id + 'E'); err && (err.textContent = '') } });
      form.addEventListener('submit', onSubmit);
    }

    function fail(id, msg) { const el = q('#' + id); const err = q('#' + id + 'E'); if (el) el.setAttribute('aria-invalid', 'true'); if (err) err.textContent = msg; return el }

    function onSubmit(e) {
      e.preventDefault();
      const f = e.target, v = n => (f[n] && f[n].value || '').trim();
      qa('.co__err').forEach(x => x.textContent = ''); qa('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      const bad = [];
      if (v('name').length < 2) bad.push(fail('coName', 'Please enter your name.'));
      const phone = cleanPhone(v('phone')); if (!phone) bad.push(fail('coPhone', 'Enter a valid 10-digit mobile number.'));
      if (!v('city')) bad.push(fail('coCity', 'Please choose your city.'));
      if (!v('date')) bad.push(fail('coDate', 'Pick a preferred date.')); else if (v('date') < today()) bad.push(fail('coDate', 'Choose today or a later date.'));
      if (!v('slot')) bad.push(fail('coSlot', 'Pick a time slot.'));
      if (v('mode') !== 'centre' && f.mode.value === 'home' && v('address').length < 8) bad.push(fail('coAddr', 'Add your full address for home collection.'));
      if (!q('#coOk').checked) { q('#coOkE').textContent = 'Please tick the consent box to continue.'; bad.push(q('#coOk')) }
      if (bad.length) {
        const first = bad.find(Boolean); first && first.focus();
        if (G && !reduced) G.fromTo(bad.filter(x => x && x.classList.contains('field')), { x: -7 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)', clearProps: 'transform' });
        return;
      }
      const details = { name: v('name'), phone: '+91 ' + phone.slice(0, 5) + ' ' + phone.slice(5), city: v('city'), mode: f.mode.value, date: v('date'), slot: v('slot'), address: f.mode.value === 'home' ? v('address') : '', notes: v('notes') };
      write('gl-profile', { name: details.name, phone, city: details.city });
      const { lead, text } = GL.booking(details);
      GL.saveLead(lead);
      const url = GL.open(text);                // must run inside the click/submit gesture
      GL.setCart({});
      done = { lead, url };
      render(true);
    }

    function renderDone() {
      const { lead, url } = done;
      app.innerHTML = `<div class="co__card co__done" role="status">
        <span class="tick"><i data-lucide="check"></i></span>
        <h2>Almost done — tap Send in WhatsApp</h2>
        <p>We opened WhatsApp with your booking request pre-filled. <b>Please press Send</b> so our team receives it and can confirm your slot and final price.</p>
        <span class="ref">Ref ${esc(lead.id)}</span>
        <div class="row-btns"><a class="wa-btn" href="${esc(url)}" target="_blank" rel="noopener" data-no-pt>${GL.icon} Open WhatsApp again</a><a class="btn btn--dark" href="tests.html">Browse more tests</a></div>
        <p class="muted">Didn't open? Call or WhatsApp us on <a href="tel:+${GL.number()}">+${GL.number().replace(/^(\d{2})(\d{5})(\d{5})$/, '$1 $2 $3')}</a>.</p></div>`;
      icons();
      if (G && !reduced) {
        G.from('.co__done .tick', { scale: 0, duration: .8, ease: 'back.out(2.2)' });
        G.from('.co__done > *:not(.tick)', { y: 22, opacity: 0, duration: .6, stagger: .08, delay: .2, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
      scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }

    app.addEventListener('click', e => {
      const b = e.target.closest('[data-d]'); if (!b) return;
      const id = b.closest('.co__line').dataset.id, c = GL.cart(), dlt = +b.dataset.d;
      c[id] = Math.min(10, (c[id] || 0) + dlt); if (c[id] <= 0) delete c[id];
      GL.setCart(c);
      const hadForm = q('#coForm'), keep = hadForm && Object.fromEntries(new FormData(hadForm));
      render(false);
      const f = q('#coForm'); if (f && keep) { Object.entries(keep).forEach(([k, val]) => { const el = f.elements[k]; if (!el) return; if (el.length && el[0] && el[0].type === 'radio') [...el].forEach(r => r.checked = r.value === val); else if (el.type !== 'checkbox') el.value = val }); f.mode.value === 'home' ? q('#coAddrWrap').style.display = '' : q('#coAddrWrap').style.display = 'none' }
      const again = q(`.co__line[data-id="${id}"] [data-d="${dlt}"]`); again && again.focus();
    });
    render(true);
  }

  /* ================= ENQUIRY FORMS → WHATSAPP ================= */
  function enquiryForm() {
    const f = q('#demoForm'); if (!f) return;
    const title = (q('.form-panel h2') || {}).textContent || 'Enquiry';
    const note = q('.form-panel .muted'); if (note) note.textContent = 'Your enquiry opens in WhatsApp — tap Send and our team replies directly.';
    const btn = q('button.btn', f); if (btn) { btn.className = 'wa-btn wa-btn--sm'; btn.type = 'submit'; btn.style.marginTop = '20px'; btn.innerHTML = GL.icon + ' Send on WhatsApp' }
    const msg = q('#formMsg');
    f.onsubmit = e => {
      e.preventDefault();
      const pairs = qa('.field', f).map(el => [(el.previousElementSibling || {}).textContent || 'Detail', el.value]);
      const ph = pairs.find(([k]) => /phone|mobile/i.test(k));
      GL.enquiry(title, pairs, ph && ph[1]);
      if (msg) msg.textContent = 'WhatsApp opened with your enquiry. Please tap Send so our team receives it.';
      f.reset();
    };
  }

  /* ================= ADMIN: WHATSAPP LEAD LOG ================= */
  function leadsPanel() {
    const draw = () => {
      const L = GL.leads();
      const rows = L.map(l => {
        const ph = (l.phone || '').replace(/\D/g, '');
        const reply = ph ? `<a href="https://wa.me/${ph.length === 10 ? '91' + ph : ph}?text=${encodeURIComponent('Hello ' + (l.name || '') + ', this is Granada Labs regarding your request ' + l.id + '.')}" target="_blank" rel="noopener" data-no-pt>Reply</a>` : '—';
        const sel = l.items && l.items.length ? l.items.map(i => esc(i.name) + (i.qty > 1 ? ' ×' + i.qty : '')).join(', ') : esc(l.title || 'Enquiry');
        return `<tr><td>${esc(l.id)}</td><td>${new Date(l.ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(l.type)}</td><td>${esc(l.name || '—')}<br><small class="muted">${esc(l.phone || '')}</small></td><td>${sel}</td><td>${l.total ? money(l.total) : '—'}</td><td>${esc(l.source || '')}</td><td>${reply}</td></tr>`;
      }).join('');
      host.innerHTML = `<div class="leads-bar"><div><h2>WhatsApp leads</h2><p class="muted">Every WhatsApp booking, quick enquiry and form is logged here in this browser only. Connect a backend or the WhatsApp Business API to capture leads centrally.</p></div><button type="button" id="clearLeads">Clear log</button></div>` +
        (L.length ? `<div class="leads-wrap"><table class="page-table"><thead><tr><th>Ref</th><th>Time</th><th>Type</th><th>Contact</th><th>Selection</th><th>Total</th><th>Source</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p style="margin-top:14px">No leads yet. Add a test to the cart and use “Book on WhatsApp” to see one appear here.</p>');
      const c = q('#clearLeads', host); c && (c.onclick = () => { if (confirm('Clear the local lead log?')) { GL.clearLeads(); draw() } });
    };
    const host = document.createElement('div'); host.className = 'form-panel'; host.style.marginTop = '24px';
    app.append(host); draw();
  }

  if (kind === 'cart') cartPage();
  if (kind === 'doctors' || kind === 'corporate' || kind === 'careers') enquiryForm();
  if (kind === 'admin') leadsPanel();
})();
