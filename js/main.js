const PHOTO_ASSETS={
  'hero-doctor':'doctor-portrait','doctor':'consultation','team':'medical-team','season':'wellness-yoga',
  'promo-athlete':'fitness','promo-diabetes':'glucose-test','promo-hair':'consultation','promo-vitamin':'lab-scientist',
  'pkg-advanced':'lab-vials','pkg-essential':'consultation','pkg-male':'doctor-male','pkg-female':'women-health',
  'cat-kids':'child-checkup','cat-men':'doctor-male','cat-seniors':'family-senior','cat-women':'women-health',
  'cond-allergy':'doctor-portrait','cond-diabetes':'glucose-test','cond-hair':'consultation','cond-joint':'mri-scan','cond-thyroid':'consultation',
  'sys-blood':'blood-tubes','sys-bone':'mri-scan','sys-heart':'blood-pressure','sys-hormonal':'women-health',
  'sys-immunity':'doctor-portrait','sys-kidney':'lab-vials','sys-liver':'blood-sample','sys-nutrition':'family-senior',
  'sys-respiratory':'consultation','sys-thyroid':'lab-vials',
  'centre-1':'consultation','centre-2':'lab-scientist','centre-3':'lab-centrifuge','centre-4':'lab-vials','centre-5':'blood-sample'
};
const TAG_PHOTOS={diabetes:'glucose-test',heart:'blood-pressure',blood:'blood-tubes',thyroid:'lab-vials',vitamin:'lab-scientist',hormonal:'women-health',kidney:'lab-vials',liver:'blood-sample',bone:'mri-scan',joint:'mri-scan',nutrition:'family-senior',respiratory:'consultation',immunity:'doctor-portrait',allergy:'doctor-portrait',hair:'consultation',women:'women-health',men:'doctor-male',kids:'child-checkup',seniors:'family-senior'};
window.GLPhotos={
  source(name){return PHOTO_ASSETS[name]?`assets/images/photos/${PHOTO_ASSETS[name]}.jpg`:`assets/images/${name}.svg`},
  forProduct(product){
    const priority=['diabetes','heart','blood','thyroid','vitamin','hormonal','kidney','liver','bone','joint','nutrition','respiratory','immunity','allergy','hair','women','men','kids','seniors'];
    const tag=priority.find(key=>product.tags&&product.tags.includes(key));
    return `assets/images/photos/${TAG_PHOTOS[tag]||'lab-vials'}.jpg`;
  }
};
const img=(n,alt)=>`<img src="${GLPhotos.source(n)}" alt="${alt}" loading="lazy" decoding="async" draggable="false">`;
const slide=h=>`<div class="swiper-slide">${h}</div>`;
function render(){
  $('#promoList').innerHTML=PROMOS.map(([tag,k,h,cta,i],n)=>slide(`<article class="promo promo--${n}">${img(i,'')}<div class="promo__text"><span>${k}</span><h3>${h}</h3></div><button class="promo__cta" data-tag="${tag}" data-label="${k}">${cta}<i data-lucide="arrow-right"></i></button></article>`)).join('');
  $('#trustList').innerHTML=TRUST.map(([ic,v,dec,suf,l])=>`<li><span class="t-icon"><i data-lucide="${ic}"></i></span><div><strong class="num">${v!==null?`<span data-count="${v}" data-dec="${dec}">${v}</span>`:''}${suf}</strong><small>${l}</small></div></li>`).join('');
  $('#checkupList').innerHTML=PRODUCTS.filter(p=>p.type==='checkup'&&p.feat).map((p,i)=>slide(`<article class="card card--${i}"><div class="card__art">${img(p.img,'')}</div><h3>${p.name}</h3><ul class="meta">${p.inc?`<li><i data-lucide="list-checks"></i><span><b class="num">${p.inc.length}</b> tests included</span></li>`:''}${p.report?`<li><i data-lucide="clock-3"></i><span>${p.report}</span></li>`:''}</ul><div class="card__foot">${priceBlock(p)}${addBtn(p)}</div></article>`)).join('');
  $('#testList').innerHTML=['hba1c','tft','b12','vitd','cbc','lipid'].map(byId).map((p,i)=>slide(`<article class="test"><div class="test__art"><img src="${GLPhotos.forProduct(p)}" alt="" loading="lazy" decoding="async" draggable="false"><span class="test__ic"><i data-lucide="${['droplet','activity','pill','sun','microscope','heart-pulse'][i]}"></i></span></div><h3>${p.name}</h3><p>${p.report||''}</p><div class="card__foot">${priceBlock(p)}${addBtn(p)}</div></article>`)).join('');
  $('#catList').innerHTML=CATS.map(([k,n])=>`<button class="cat" data-tag="${k}" data-label="${n}"><span class="ring"><span>${img('cat-'+k,'')}</span></span><b>${n}</b></button>`).join('');
  $('#condList').innerHTML=CONDS.map(([k,n])=>slide(`<button class="cond cond--${k}" data-tag="${k}" data-label="${n}">${img('cond-'+k,'')}<h3>${n}</h3><span class="cond__go"><i data-lucide="arrow-up-right"></i></span></button>`)).join('');
  $('#sysList').innerHTML=SYSTEMS.map((s,i)=>`<button class="sys" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" data-sys="${s.toLowerCase()}" style="--i:${i}"><span>${img('sys-'+s.toLowerCase(),'')}</span><b>${s}</b></button>`).join('');
  $('#seasonList').innerHTML=PRODUCTS.filter(p=>p.type==='season').slice(0,6).map(p=>`<article class="s-card"><div><h3>${p.name}</h3><p>${p.report||''}</p></div>${priceBlock(p)}${addBtn(p)}</article>`).join('');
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
