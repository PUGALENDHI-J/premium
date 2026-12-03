const rep=p=>(p.report||'').replace(/^Report:\s*/i,'')||'Same day';
const mx=p=>`<div class="mx"><div><small>${p.inc?'Includes':'Test code'}</small><b>${p.inc?p.inc.length+' Tests':(p.code||'Single test')}</b></div><div><small>Reports within</small><b>${rep(p)}</b></div></div>`;
const img=(n,alt)=>`<img src="${GLPhotos.source(n)}" alt="${alt}" loading="lazy" decoding="async" draggable="false">`;
const productImg=(p,photo)=>`<img src="${photo?photo.src:GLPhotos.forProduct(p)}" alt="" loading="lazy" decoding="async" draggable="false">`;
const heroPhoto=document.querySelector('[data-photo="hero-doctor"]');
if(heroPhoto){heroPhoto.src=GLPhotos.source('hero-doctor');heroPhoto.alt=GLPhotos.alt('hero-doctor')}
const viewBtn=p=>`<button type="button" class="vd" data-quick="p:${p.id}" aria-label="View details: ${p.name}">View details <i data-lucide="arrow-right"></i></button>`;
const slide=h=>`<div class="swiper-slide">${h}</div>`;
function render(){
  const featuredCheckups=PRODUCTS.filter(p=>p.type==='checkup'&&p.feat),checkupPhotos=GLPhotos.assignProducts(featuredCheckups);
  const featuredTests=['hba1c','tft','b12','vitd','cbc','lipid'].map(byId),testPhotos=GLPhotos.assignProducts(featuredTests);
  $('#promoList').innerHTML=PROMOS.map(([tag,k,h,cta,i],n)=>slide(`<article class="promo promo--${n}">${img(i,'')}<div class="promo__text"><span>${k}</span><h3>${h}</h3></div><button class="promo__cta" data-tag="${tag}" data-label="${k}">${cta}<i data-lucide="arrow-right"></i></button></article>`)).join('');
  $('#trustList').innerHTML=TRUST.map(([ic,v,dec,suf,l])=>`<li><span class="t-icon"><i data-lucide="${ic}"></i></span><div><strong class="num">${v!==null?`<span data-count="${v}" data-dec="${dec}">${v}</span>`:''}${suf}</strong><small>${l}</small></div></li>`).join('');
  $('#checkupList').innerHTML=featuredCheckups.map((p,i)=>slide(`<article class="card card--${i}"><h3>${p.name}</h3><ul class="meta">${p.inc?`<li><i data-lucide="list-checks"></i><span><b class="num">${p.inc.length}</b> tests included</span></li>`:''}${p.report?`<li><i data-lucide="clock-3"></i><span>${p.report}</span></li>`:''}</ul>${mx(p)}<div class="card__foot">${priceBlock(p)}${addBtn(p)}</div>${viewBtn(p)}</article>`)).join('');
  $('#testList').innerHTML=featuredTests.map((p,i)=>slide(`<article class="test"><h3>${p.name}</h3><p>${p.report||''}</p>${mx(p)}<div class="card__foot">${priceBlock(p)}${addBtn(p)}</div>${viewBtn(p)}</article>`)).join('');
  $('#catList').innerHTML=CATS.map(([k,n])=>`<button class="cat" data-tag="${k}" data-label="${n}"><span class="ring"><span>${img('cat-'+k,'')}</span></span><b>${n}</b></button>`).join('');
  $('#condList').innerHTML=CONDS.map(([k,n])=>slide(`<button class="cond cond--${k}" data-tag="${k}" data-label="${n}">${img('cond-'+k,'')}<h3>${n}</h3><span class="cond__go"><i data-lucide="arrow-up-right"></i></span></button>`)).join('');
  $('#sysList').innerHTML=SYSTEMS.map((s,i)=>`<button class="sys" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" data-sys="${s.toLowerCase()}" style="--i:${i}"><span>${img('sys-'+s.toLowerCase(),'')}</span><b>${s}</b></button>`).join('');
  $('#seasonList').innerHTML=PRODUCTS.filter(p=>p.type==='season').slice(0,6).map(p=>`<article class="s-card"><div><h3>${p.name}</h3><p>${p.report||''}</p><button type="button" class="vd vd--inline" data-quick="p:${p.id}" aria-label="View details: ${p.name}">View details <i data-lucide="arrow-right"></i></button></div>${priceBlock(p)}${addBtn(p)}</article>`).join('');
}
function showSystem(k){
  $$('.sys').forEach(b=>{const on=b.dataset.sys===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  const r=PRODUCTS.filter(p=>p.tags.includes(k));
  $('#sysPanel').innerHTML=`<p><b>${k[0].toUpperCase()+k.slice(1)}</b> · ${r.length} option${r.length>1?'s':''}</p><ul>${r.slice(0,3).map(row).join('')}</ul>${r.length>3?`<button class="link" data-tag="${k}">See all ${r.length} <i data-lucide="arrow-right"></i></button>`:''}`;
  Cart.sync();
}
render();
$$('[data-search]').forEach(createSearch);
UI.init();
showSystem('blood');
$('#sysList').addEventListener('click',e=>{const b=e.target.closest('.sys');if(b)showSystem(b.dataset.sys)});
$('#sysList').addEventListener('keydown',e=>{const f=$$('.sys'),i=f.indexOf(e.target);if(i<0||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const n=f[(i+(e.key==='ArrowRight'?1:f.length-1))%f.length];n.focus();showSystem(n.dataset.sys)});
Cart.sync();
initCarousels();
icons();
initAnimations();

/* keep Add-to-cart buttons inside the "View details" pop-up in sync with the cart */
(()=>{const mo=new MutationObserver(()=>{const pq=document.querySelector('.pq .pq__panel');if(pq&&pq.children.length&&!pq.dataset.synced){pq.dataset.synced='1';Cart.sync()}else if(pq&&!pq.children.length){delete pq.dataset.synced}});
const start=()=>{const r=document.querySelector('.pq');if(r)mo.observe(r,{childList:true,subtree:true});else setTimeout(start,400)};start()})();
