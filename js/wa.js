/* Granada Labs — WhatsApp lead engine
   Builds booking messages from the cart, opens wa.me with the message pre-filled
   and keeps a local lead log (demo only — see README for the production path). */
(() => {
  const CART_KEY = 'mg-cart', LEAD_KEY = 'gl-leads', UTM_KEY = 'gl-utm';
  const number = () => (typeof CONTACT !== 'undefined' && CONTACT.tel) || '919686706653';
  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };

  /* Remember where the visitor came from (utm_*), used for lead attribution */
  try {
    const sp = new URLSearchParams(location.search), u = {};
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(k => sp.get(k) && (u[k] = sp.get(k)));
    if (Object.keys(u).length) sessionStorage.setItem(UTM_KEY, JSON.stringify(u));
  } catch {}
  const utm = () => { try { return JSON.parse(sessionStorage.getItem(UTM_KEY)) || {} } catch { return {} } };

  const cart = () => read(CART_KEY, {}) || {};
  const setCart = c => { write(CART_KEY, c); window.dispatchEvent(new Event('cart:change')) };
  const lines = () => Object.entries(cart())
    .map(([id, q]) => ({ p: PRODUCTS.find(x => x.id === id), q: +q }))
    .filter(x => x.p && x.q > 0);
  const totals = ls => ({
    price: ls.reduce((s, x) => s + x.p.price * x.q, 0),
    mrp: ls.reduce((s, x) => s + x.p.mrp * x.q, 0),
    count: ls.reduce((s, x) => s + x.q, 0)
  });

  const ref = () => 'GL-' + Date.now().toString(36).toUpperCase().slice(-4) + Math.random().toString(36).toUpperCase().slice(2, 4);
  const link = text => `https://wa.me/${number()}?text=${encodeURIComponent(text)}`;
  const open = text => { const w = window.open(link(text), '_blank'); if (!w) location.href = link(text); return link(text) };

  const leads = () => read(LEAD_KEY, []);
  const saveLead = l => { const all = leads(); all.unshift(l); write(LEAD_KEY, all.slice(0, 200)); return l };
  const clearLeads = () => write(LEAD_KEY, []);
  const source = () => (location.pathname.split('/').pop() || 'index.html') + (utm().utm_source ? ' · ' + utm().utm_source : '');

  const SLOTS = {
    early: 'Early morning (6–9 AM)', morning: 'Morning (9 AM–12 PM)',
    afternoon: 'Afternoon (12–4 PM)', evening: 'Evening (4–7 PM)'
  };
  const fmtDate = v => { if (!v) return ''; const d = new Date(v + 'T00:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) };

  function bookingText(l) {
    const t = ['Hello Granada Labs 👋', `I'd like to book the following (Ref ${l.id}):`, ''];
    l.items.forEach((it, i) => t.push(`${i + 1}. ${it.name} × ${it.qty} — ${money(it.price * it.qty)}${it.mrp > it.price ? ` (original price ${money(it.mrp * it.qty)})` : ''}`));
    t.push('', `*Total: ${money(l.total)}*` + (l.mrp > l.total ? ` (original price ${money(l.mrp)})` : ''));
    if (l.name || l.phone || l.city || l.mode || l.address || l.date || l.slot || l.notes) t.push('');
    if (l.name) t.push(`*Name:* ${l.name}`);
    if (l.phone) t.push(`*Mobile:* ${l.phone}`);
    if (l.city) t.push(`*City:* ${l.city}`);
    if (l.mode) t.push(`*Collection:* ${l.mode === 'home' ? 'Home sample collection' : 'Visit a centre'}`);
    if (l.address) t.push(`*Address:* ${l.address}`);
    if (l.date || l.slot) t.push(`*Preferred slot:* ${[fmtDate(l.date), SLOTS[l.slot]].filter(Boolean).join(', ')}`);
    if (l.notes) t.push(`*Notes:* ${l.notes}`);
    t.push('', 'Please confirm availability, final price and my slot. Thank you!');
    if (utm().utm_source) t.push(`(via ${utm().utm_source})`);
    return t.join('\n');
  }
  const itemRow = ({ p, q }) => ({ id: p.id, name: p.name, qty: q, price: p.price, mrp: p.mrp });

  /* Booking from the checkout form */
  function booking(details) {
    const ls = lines(), tt = totals(ls);
    const lead = { id: ref(), ts: Date.now(), type: 'booking', ...details, items: ls.map(itemRow), total: tt.price, mrp: tt.mrp, source: source(), utm: utm() };
    return { lead, text: bookingText(lead) };
  }
  /* One-tap "send my cart" without the form */
  function quickCart() {
    const ls = lines(); if (!ls.length) return general();
    const tt = totals(ls);
    const lead = { id: ref(), ts: Date.now(), type: 'quick', items: ls.map(itemRow), total: tt.price, mrp: tt.mrp, source: source(), utm: utm() };
    saveLead(lead); return open(bookingText(lead));
  }
  /* One product, straight from a card or detail page */
  function quickItem(p) {
    const id = ref();
    saveLead({ id, ts: Date.now(), type: 'item', items: [{ id: p.id, name: p.name, qty: 1, price: p.price, mrp: p.mrp }], total: p.price, mrp: p.mrp, source: source(), utm: utm() });
    return open(`Hello Granada Labs 👋\nI'm interested in *${p.name}* (offer ${money(p.price)}, original ${money(p.mrp)}, Ref ${id}).\nCould you share slot availability and sample-collection options?` + (utm().utm_source ? `\n(via ${utm().utm_source})` : ''));
  }
  /* Floating button / generic CTA */
  function general() {
    return open(`Hello Granada Labs 👋\nI need help choosing the right test or health checkup.\n(I'm on: ${document.title})` + (utm().utm_source ? `\n(via ${utm().utm_source})` : ''));
  }
  /* Free-form enquiry (doctors / corporate / careers) */
  function enquiry(title, pairs, phone) {
    const id = ref();
    const body = pairs.filter(([, v]) => v && v.trim()).map(([k, v]) => `*${k}:* ${v.trim()}`);
    saveLead({ id, ts: Date.now(), type: 'enquiry', title, name: (pairs[0] || [])[1] || '', phone: phone || '', items: [], total: 0, mrp: 0, source: source(), utm: utm(), details: body });
    return open([`Hello Granada Labs 👋`, `${title} (Ref ${id})`, '', ...body].join('\n'));
  }

  const icon = '<svg class="wa-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><g transform="translate(7.2 7.1) scale(.4)"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke-width="2.6"/></g></svg>';

  window.GL = { number, money, cart, setCart, lines, totals, link, open, booking, bookingText, quickCart, quickItem, general, enquiry, leads, saveLead, clearLeads, SLOTS, fmtDate, icon };
})();
