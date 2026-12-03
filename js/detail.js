(()=>{
const q=new URLSearchParams(location.search),id=q.get('id'),p=PRODUCTS.find(x=>x.id===id),host=document.querySelector('#detailApp');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),money=n=>'₹'+Number(n).toLocaleString('en-IN');
const PDF='assets/Granada-Labs-Price-List.pdf',pk=p&&p.type==='checkup';
if(!p){document.title='Item not found | Granada Labs';host.innerHTML='<div class="detailbox"><h1>Item not found</h1><p>Choose an item from the catalogue.</p><a class="btn" href="tests.html">Browse tests</a></div>'}
else{
  const save=p.mrp>p.price?Math.round((1-p.price/p.mrp)*100):0,rel=PRODUCTS.filter(x=>x.id!==p.id&&(pk?x.type==='checkup':x.type!=='checkup')).map(x=>[x,x.tags.filter(t=>p.tags.includes(t)).length]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([x])=>x);
  const desc=`${p.name}${pk?' health package':' blood test'} at Granada Labs, Bengaluru — ${money(p.price)}${save?` (MRP ${money(p.mrp)}, ${save}% off)`:''}.${p.report?' '+p.report+'.':''} Home sample collection and WhatsApp booking.`;
  document.title=`${p.name} – ${money(p.price)} | Granada Labs`;
  const setMeta=(sel,attr,val,mk)=>{let el=document.querySelector(sel);if(!el){el=document.createElement(mk[0]);for(const k in mk[1])el.setAttribute(k,mk[1][k]);document.head.append(el)}el.setAttribute(attr,val)};
  setMeta('meta[name=description]','content',desc,['meta',{name:'description'}]);
  setMeta('meta[property="og:title"]','content',document.title,['meta',{property:'og:title'}]);
  setMeta('meta[property="og:description"]','content',desc,['meta',{property:'og:description'}]);
  setMeta('link[rel=canonical]','href',location.origin&&location.origin.startsWith('http')?location.origin+location.pathname+'?id='+encodeURIComponent(p.id):location.href,['link',{rel:'canonical'}]);
  setMeta('meta[property="og:url"]','content',location.href,['meta',{property:'og:url'}]);
  const ld=document.createElement('script');ld.type='application/ld+json';
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.name,sku:p.code,category:p.dept||'Diagnostic test',description:desc,brand:{'@type':'Brand',name:'Granada Labs'},offers:{'@type':'Offer',priceCurrency:'INR',price:p.price,availability:'https://schema.org/InStock',seller:{'@type':'Organization',name:'Granada Labs'}}});
  document.head.append(ld);
  host.innerHTML=`<article class="detailbox"><span class="pill">${pk?'HEALTH PACKAGE':p.type==='season'?'SEASONAL TEST':'DIAGNOSTIC TEST'}</span><h1>${esc(p.name)}</h1>
  <figure class="detail-photo"><img src="${GLPhotos.forProduct(p)}" alt="${esc(GLPhotos.altForProduct(p))}" loading="lazy" decoding="async"></figure>
  <p class="detail-lead">${pk&&p.inc?`A ${p.inc.length}-test health package in a single booking.`:pk?'A bundled health package. We confirm the exact inclusions when you book.':'A single diagnostic test with home or centre sample collection.'}</p>
  <div class="detailgrid"><div><b>${money(p.price)}</b>Net rate${save?` · <s>${money(p.mrp)}</s> MRP · ${save}% off`:''}</div>${p.report?`<div><b>${esc(p.report.replace(/^Report:\s*/,''))}</b>Report time</div>`:''}<div><b>${esc(p.code)}</b>Test code</div><div><b>${esc(p.dept||'—')}</b>Department</div></div>
  ${p.inc?`<h2>What’s included</h2><ul class="inc-list">${p.inc.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}
  <h2>Preparation</h2><p>Fasting and preparation needs differ by test. Follow your doctor’s advice, or ask us when you book and we will tell you exactly what to do.</p>
  <h2>Sample collection &amp; reports</h2><p>Book a home collection or visit a centre. Reports are shared digitally once ready${p.report?` — typically <b>${esc(p.report.replace(/^Report:\s*/,'').toLowerCase())}</b>`:''}.</p>
  <div class="detail-acts"><button class="btn" id="add">Add to cart · ${money(p.price)}</button> <button type="button" class="wa-btn wa-btn--sm" data-wa-item="${esc(p.id)}">${window.GL?GL.icon:''} Book on WhatsApp</button> <a class="btn btn--ghost" href="${PDF}" download="Granada-Labs-Price-List.pdf" data-no-pt>Download price list (PDF)</a></div>
  <p class="muted" id="status" role="status"></p><p class="muted">Net rates in ₹; final price confirmed at booking. Not medical advice — consult your doctor for interpretation.</p>
  ${rel.length?`<h2>Related ${pk?'packages':'tests'}</h2><div class="rel-list">${rel.map(x=>`<a class="rel-card" href="${x.type==='checkup'?'package-detail.html':'test-detail.html'}?id=${encodeURIComponent(x.id)}"><b>${esc(x.name)}</b><span class="num">${money(x.price)}</span></a>`).join('')}</div>`:''}</article>`;
  document.querySelector('#add').onclick=()=>{let c={};try{c=JSON.parse(localStorage.getItem('mg-cart')||'{}')}catch{};c[p.id]=(c[p.id]||0)+1;try{localStorage.setItem('mg-cart',JSON.stringify(c))}catch{};window.dispatchEvent(new Event('cart:change'));document.querySelector('#status').innerHTML='Added to your cart. <a href="cart.html"><b>Checkout on WhatsApp →</b></a>'}
}
})();
