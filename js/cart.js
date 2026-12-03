const $ = (s,c=document)=>c.querySelector(s), $$ = (s,c=document)=>[...c.querySelectorAll(s)];
const icons = ()=>window.lucide&&lucide.createIcons();
const money = n=>'₹'+n.toLocaleString('en-IN');
const off = p=>p.mrp>p.price?Math.round((1-p.price/p.mrp)*100):0;
const byId = id=>PRODUCTS.find(p=>p.id===id);
const store = {get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

const Cart = (()=>{
  const saved = store.get('mg-cart',{});
  const items = Object.fromEntries(Object.entries(saved||{}).filter(([id,q])=>byId(id)&&q>0));
  const count = ()=>Object.values(items).reduce((a,b)=>a+b,0);
  const total = k=>Object.entries(items).reduce((a,[id,q])=>a+byId(id)[k]*q,0);
  function sync(bump){
    store.set('mg-cart',items);
    const b=$('#badge'); b.textContent=count(); b.classList.toggle('on',count()>0);
    if(bump){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
    $$('[data-add]').forEach(btn=>{const has=!!items[btn.dataset.add];btn.classList.toggle('added',has);
      btn.innerHTML=has?'<i data-lucide="check"></i> Added':'Add +';
      btn.setAttribute('aria-label',(has?'Added, view cart: ':'Add to cart: ')+byId(btn.dataset.add).name)});
    icons();
  }
  function add(id){items[id]=(items[id]||0)+1;sync(true);UI.toast(byId(id).name+' added to cart')}
  function change(id,d){items[id]=Math.min(10,(items[id]||0)+d);if(items[id]<=0)delete items[id];sync(d>0);render();}
  function html(){
    if(!count()) return '<div class="empty"><i data-lucide="shopping-bag"></i><h3>Your cart is empty</h3><p>Add a test or checkup to see it here.</p><button class="btn" data-go="#tests">Browse tests</button></div>';
    return '<ul class="lines">'+Object.entries(items).map(([id,q])=>{const p=byId(id);return `<li><div><b>${p.name}</b><span class="num"><s>${money(p.mrp*q)}</s> ${money(p.price*q)}</span></div><div class="qty"><button data-qty="${id}" data-d="-1" aria-label="Decrease ${p.name}">−</button><span class="num">${q}</span><button data-qty="${id}" data-d="1" aria-label="Increase ${p.name}">+</button><button class="link" data-qty="${id}" data-d="-99">Remove</button></div></li>`}).join('')+
    `</ul><dl class="sum">${total('mrp')>total('price')?`<div><dt>Original price</dt><dd class="num"><s>${money(total('mrp'))}</s></dd></div><div class="save"><dt>You save</dt><dd class="num">${money(total('mrp')-total('price'))}</dd></div>`:''}<div class="grand"><dt>Total</dt><dd class="num">${money(total('price'))}</dd></div></dl><div class="sheet__cta"><a class="wa-btn" href="cart.html">${window.GL?GL.icon:''} Checkout on WhatsApp</a><button type="button" class="quick" data-wa-quick>Or send my cart without details</button></div><p class="note">Final price and slot are confirmed by our team on WhatsApp. No online payment.</p>`;
  }
  function render(){ if($('#sheet').dataset.view==='cart'){$('#sheetBody').innerHTML=html();icons()} }
  const open = ()=>UI.sheet('Your cart',html(),'cart');
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-add]'); if(a){a.classList.contains('added')?open():add(a.dataset.add)}
    const q=e.target.closest('[data-qty]'); if(q){const {qty,d}=q.dataset;change(qty,+d);($(`#sheetBody [data-qty="${qty}"][data-d="${d}"]`)||$('#sheetClose')).focus()}
  });
  return {sync,open};
})();

const addBtn = p=>`<button class="add" data-add="${p.id}"></button>`;
const priceBlock = p=>`<div class="price">${off(p)?`<span><s class="num">${money(p.mrp)}</s><em class="off num">${off(p)}% off</em></span>`:''}<strong class="num">${money(p.price)}</strong></div>`;
const row = p=>`<li class="row"><div><b>${p.name}</b><small>${[p.inc?p.inc.length+' tests included':'',p.report||''].filter(Boolean).join(' · ')}</small></div>${priceBlock(p)}${addBtn(p)}</li>`;
