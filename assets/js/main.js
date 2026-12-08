/* SK Tours and Holidays – site script */
(function(){
const WA='919933254076';
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* WhatsApp links: real href for no-JS, prefilled text when JS runs */
$$('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});

/* nav */
const nav=$('#nav'),burger=$('#burger');
if(burger)burger.onclick=()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
$$('.dd-t').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));

/* reveal + counters */
function count(el){const to=+el.dataset.c,x=el.dataset.x||'',t0=performance.now();(function f(t){const k=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+x;if(k<1)requestAnimationFrame(f)})(t0)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');if(e.target.dataset.c)count(e.target)}),{threshold:.12});
$$('.rv,[data-c]').forEach(e=>io.observe(e));

/* autoplay videos in view */
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{threshold:.3});
$$('.reel video,.ph video').forEach(v=>vio.observe(v));

/* progress + back to top */
const prog=$('#prog'),tt=$('#totop'),ttc=$('#ttc');
function sc(){const m=document.documentElement.scrollHeight-innerHeight,k=m>0?scrollY/m:0;if(prog)prog.style.transform=`scaleX(${k})`;if(tt){tt.classList.toggle('on',scrollY>600);ttc.style.strokeDashoffset=150.8*(1-k)}}
addEventListener('scroll',sc,{passive:true});sc();
if(tt)tt.onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* hero parallax */
const col=$('#collage');
if(fine&&!still&&col){col.closest('.hero').addEventListener('mousemove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;col.querySelectorAll('[data-d]').forEach(el=>{const d=+el.dataset.d;el.style.translate=`${-x*d}px ${-y*d}px`})})}

/* tilt + shine */
document.addEventListener('pointermove',e=>{if(!fine||still)return;const c=e.target.closest('.pk,.tile');$$('.pk.tl,.tile.tl').forEach(x=>{if(x!==c){x.style.transform='';x.classList.remove('tl')}});if(!c)return;
 if(!c.querySelector('.shine'))c.insertAdjacentHTML('beforeend','<i class="shine"></i>');
 const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;c.classList.add('tl');
 c.style.transform=`perspective(900px) rotateX(${(.5-y)*7}deg) rotateY(${(x-.5)*7}deg) translateY(-6px)`;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});

/* ripple */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height),s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),600)});

/* video lightbox */
const lb=$('#lb'),lbv=$('#lbv');
function lbOpen(r){const v=r.querySelector('video'),t=r.querySelector('span').textContent;lbv.src=v.getAttribute('src');lbv.poster=v.poster;$('#lbt').textContent=t;$('#lbw').href=wa(`Hi SK Tours, I saw the "${t}" video on your website. I'd like to plan an Andaman trip.`);lb.classList.add('on');lbv.play().catch(()=>{});document.body.style.overflow='hidden'}
function lbClose(){lb.classList.remove('on');lbv.pause();document.body.style.overflow=''}
$$('.reel').forEach(r=>{r.addEventListener('click',()=>lbOpen(r));r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();lbOpen(r)}})});
if(lb){$('#lbx').onclick=lbClose;lb.addEventListener('click',e=>{if(e.target===lb)lbClose()});addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('on'))lbClose()})}

/* package filter */
const chips=$('#chips');
if(chips)chips.addEventListener('click',e=>{const c=e.target.closest('[data-f]');if(!c)return;$$('#chips .chip').forEach(x=>x.classList.toggle('on',x===c));$$('#gT .pk').forEach(p=>p.hidden=!(c.dataset.f==='All'||p.dataset.t===c.dataset.f))});

/* enquiry form -> WhatsApp */
const form=$('#form');
if(form)form.onsubmit=e=>{e.preventDefault();const v=id=>$(id).value.trim();
 const msg=`Hi SK Tours, new holiday enquiry:\n\nName: ${v('#fn')}\nPhone: ${v('#fph')||'-'}\nTravel date: ${v('#fd')||'-'}\nTravellers: ${v('#ft')||'-'}\nPackage: ${$('#fp').value}\n\n${v('#fm')}`;
 window.open(wa(msg),'_blank','noopener')};

/* trip planner */
if($('#pn')){
 const T=[{n:'Port Blair Heritage Tour',p:'₹14,500',u:'port-blair-heritage'},{n:'Neil Island Escape',p:'₹22,400',u:'neil-island-escape'},{n:'Havelock Island Retreat',p:'₹28,900',u:'havelock-retreat'},{n:'Baratang Limestone Caves Tour',p:'₹9,800',u:'baratang-limestone-caves'}];
 const INT=[['beach','waves','Beaches'],['dive','mask','Scuba & snorkel'],['hist','landmark','History'],['nature','leaf','Nature & caves'],['honey','heart','Honeymoon'],['family','users','Family fun']],GRP=['Couple','Family','Friends','Solo'];
 let pin=new Set(['beach','dive']),ptr=2,pgrp='Couple';
 $('#pi').innerHTML=INT.map(([k,i,l])=>`<button type="button" class="opt" data-i="${k}" aria-pressed="false">${ic(i)}${l}</button>`).join('');
 $('#pg').innerHTML=GRP.map(g=>`<button type="button" class="opt" data-g="${g}">${g}</button>`).join('');
 const ROUTES={2:[['Port Blair',2]],3:[['Port Blair',1],['Havelock',2]],4:[['Port Blair',2],['Havelock',2]],5:[['Port Blair',2],['Havelock',2],['Neil Island',1]],6:[['Port Blair',2],['Havelock',2],['Neil Island',2]],7:[['Port Blair',3],['Havelock',2],['Neil Island',2]],8:[['Port Blair',3],['Havelock',3],['Neil Island',2]]};
 const ICO={'Port Blair':'landmark','Havelock':'waves','Neil Island':'sun'},SUB={'Port Blair':'Arrival · Cellular Jail · Ross Island','Havelock':'Radhanagar · Elephant Beach','Neil Island':'Natural Bridge · Bharatpur'};
 const HL={beach:'Radhanagar beach sunset',dive:'Scuba intro dive at Havelock',hist:'Cellular Jail light & sound show',nature:'Baratang caves & mangroves',honey:'Candle-light dinner & sunset cruise',family:'Glass-bottom boat & sea walk'};
 const PK={beach:2,dive:2,hist:0,nature:3,honey:1,family:1};
 const base=(document.querySelector('link[rel=stylesheet][href$="style.css"]').getAttribute('href')||'').replace('assets/css/style.css','');
 function plan(){const n=+$('#pn').value;$('#pn').style.setProperty('--p',(n-2)/6*100+'%');$('#pnv').textContent=`${n}N / ${n+1}D`;$('#pt').textContent=ptr;
  $$('[data-i]').forEach(b=>{const on=pin.has(b.dataset.i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$$('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===pgrp));
  const rt=ROUTES[n],extra=(pin.has('nature')&&n>=4)?' + Baratang day trip':'';
  $('#proute').innerHTML=rt.map(([p,k],i)=>`<div class="stop" style="animation-delay:${i*.08}s"><i>${ic(ICO[p])}</i><span><b>${p}</b><small>${SUB[p]}</small></span><em>${k}N</em></div>`).join('')+(extra?`<div class="stop" style="animation-delay:${rt.length*.08}s"><i>${ic('leaf')}</i><span><b>Baratang</b><small>Day trip from Port Blair</small></span><em>Day</em></div>`:'');
  $('#phl').innerHTML=[...pin].map(k=>`<span>${ic('check')}${HL[k]}</span>`).join('')||'<span>Pick what you love to see highlights</span>';
  const first=[...pin][0],t=T[first!==undefined?PK[first]:2];$('#psugg').innerHTML=`Closest package: <a href="${base}packages/${t.u}/"><b>${t.n}</b></a> · from ${t.p}/person`;
  const msg=`Hi SK Tours, I planned this on your website:\n\n• ${n} nights / ${n+1} days\n• Route: ${rt.map(([p,k])=>`${p} ${k}N`).join(' → ')}${extra}\n• Interests: ${[...pin].map(k=>INT.find(x=>x[0]===k)[2]).join(', ')||'-'}\n• Travellers: ${ptr} (${pgrp})\n\nPlease share the best price and dates.`;
  $('#psend').href=wa(msg)}
 $('#pn').oninput=plan;$('#pm').onclick=()=>{ptr=Math.max(1,ptr-1);plan()};$('#pp').onclick=()=>{ptr=Math.min(30,ptr+1);plan()};
 document.addEventListener('click',e=>{const i=e.target.closest('[data-i]'),g=e.target.closest('[data-g]');if(i){pin.has(i.dataset.i)?pin.delete(i.dataset.i):pin.add(i.dataset.i);plan()}if(g){pgrp=g.dataset.g;plan()}});
 plan();
}
})();
