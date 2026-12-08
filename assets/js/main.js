/* SK Tours and Holidays – site script (no database; enquiries go to WhatsApp) */
(function(){
const WA='919933254076';
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const css=document.querySelector('link[href$="assets/css/style.css"]');
const BASE=css?css.getAttribute('href').replace('assets/css/style.css',''):'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>'₹'+Number(n).toLocaleString('en-IN');

/* WhatsApp links */
$$('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});

/* nav */
const nav=$('#nav'),burger=$('#burger'),shade=$('#navShade');
function navSet(o){nav.classList.toggle('open',o);burger&&burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''}
if(burger)burger.onclick=()=>navSet(!nav.classList.contains('open'));
if(shade)shade.onclick=()=>navSet(false);
$$('.dd-t').forEach(b=>b.onclick=e=>{e.preventDefault();b.parentElement.classList.toggle('open')});

/* reveal + counters */
function count(el){const to=+el.dataset.c,x=el.dataset.x||'',t0=performance.now();(function f(t){const k=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+x;if(k<1)requestAnimationFrame(f)})(t0)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');if(e.target.dataset.c)count(e.target)}),{threshold:.1});
$$('.rv,[data-c]').forEach(e=>io.observe(e));

/* videos play only when visible */
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{threshold:.25});
$$('.reel video,.ph video,.hero-bg[src$=".mp4"]').forEach(v=>vio.observe(v));

/* progress + back to top */
const prog=$('#prog'),tt=$('#totop'),ttc=$('#ttc');
function sc(){const m=document.documentElement.scrollHeight-innerHeight,k=m>0?scrollY/m:0;if(prog)prog.style.transform=`scaleX(${k})`;if(tt){tt.classList.toggle('on',scrollY>600);ttc.style.strokeDashoffset=150.8*(1-k)}}
addEventListener('scroll',sc,{passive:true});sc();
if(tt)tt.onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* tilt + shine */
document.addEventListener('pointermove',e=>{if(!fine||still)return;const c=e.target.closest('.pk,.tile');$$('.pk.tl,.tile.tl').forEach(x=>{if(x!==c){x.style.transform='';x.classList.remove('tl')}});if(!c)return;
 if(!c.querySelector('.shine'))c.insertAdjacentHTML('beforeend','<i class="shine"></i>');
 const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;c.classList.add('tl');
 c.style.transform=`perspective(900px) rotateX(${(.5-y)*5}deg) rotateY(${(x-.5)*5}deg) translateY(-5px)`;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});

/* ripple */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height),s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),600)});

/* lightbox: videos + gallery images */
const lb=$('#lb'),lbv=$('#lbv'),lbi=$('#lbi');
function lbOpen(){lb.classList.add('on');document.body.style.overflow='hidden'}
function lbClose(){lb.classList.remove('on','img');lbv.pause();document.body.style.overflow=''}
function openReel(r){const v=$('video',r),t=$('span',r).textContent;lb.classList.remove('img');lbv.src=v.getAttribute('src');lbv.poster=v.poster;$('#lbt').textContent=t;$('#lbw').href=wa(`Hi SK Tours, I saw the "${t}" video on your website. I'd like to plan an Andaman trip.`);lbOpen();lbv.play().catch(()=>{})}
$$('.reel').forEach(r=>{r.addEventListener('click',()=>openReel(r));r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openReel(r)}})});
document.addEventListener('click',e=>{const g=e.target.closest('[data-img]');if(!g)return;e.preventDefault();lb.classList.add('img');lbi.src=g.getAttribute('href');lbi.alt=$('img',g).alt;lbOpen()});
if(lb){$('#lbx').onclick=lbClose;lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-in'))lbClose()})}

/* search */
const so=$('#search'),sq=$('#sq'),sres=$('#sres');let sSel=0;
function sOpen(){so.classList.add('on');document.body.style.overflow='hidden';sq.value='';sRender();setTimeout(()=>sq.focus(),30)}
function sClose(){so.classList.remove('on');document.body.style.overflow=''}
function sRender(){const q=sq.value.trim().toLowerCase(),idx=window.SK_INDEX||[];let r;
 if(!q)r=idx.filter(x=>x.k==='Package').slice(0,6);
 else{const w=q.split(/\s+/);r=idx.map(x=>{const h=(x.t+' '+x.d+' '+x.k).toLowerCase(),b=(x.s||'').toLowerCase();let sc=0;for(const t of w){if(h.includes(t))sc+=3;else if(b.includes(t))sc+=1;else return null}return [sc,x]}).filter(Boolean).sort((a,b)=>b[0]-a[0]).map(a=>a[1]).slice(0,12)}
 sSel=0;sres.innerHTML=r.length?r.map((x,i)=>`<a href="${BASE+x.u}"${i===0?' class="on"':''}><em>${esc(x.k)}</em><span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span></a>`).join(''):`<p>No results for “${esc(sq.value)}”. Try “honeymoon”, “Havelock” or “scuba”.</p>`}
if(so){$('#sBtn').onclick=sOpen;$('#sX').onclick=sClose;so.addEventListener('click',e=>{if(e.target===so)sClose()});sq.addEventListener('input',sRender);
 sq.addEventListener('keydown',e=>{const a=$$('a',sres);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sSel=(sSel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('on',i===sSel));a[sSel]&&a[sSel].scrollIntoView({block:'nearest'})}if(e.key==='Enter'&&a[sSel]){location.href=a[sSel].href}})}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(so&&so.classList.contains('on'))sClose();if(lb&&lb.classList.contains('on'))lbClose();if(nav.classList.contains('open'))navSet(false)}
 if(e.key==='/'&&so&&!so.classList.contains('on')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();sOpen()}});

/* home trip search: date defaults */
const tf=$('#tsFrom'),tto=$('#tsTo');
if(tf){const today=new Date().toISOString().slice(0,10);tf.min=today;tto.min=today;tf.onchange=()=>{tto.min=tf.value;if(tto.value&&tto.value<tf.value)tto.value=''}}

/* package listing: filters + sort */
const gT=$('#gT');
if(gT&&$('#filters')){
 const cards=$$('.pk',gT),P=new URLSearchParams(location.search),st={dur:'',type:''};
 const sel={b:$('#fBudget'),d:$('#fDest'),c:$('#fCat'),m:$('#fMonth'),w:$('#fWater'),s:$('#lSort')};
 if(P.get('dest'))sel.d.value=P.get('dest');if(P.get('cat'))sel.c.value=P.get('cat');if(P.get('budget'))sel.b.value=P.get('budget');
 const f=P.get('from'),t=P.get('to');
 if(f&&t){const n=Math.round((new Date(t)-new Date(f))/864e5);if(n>0){st.dur=n<=3?'2-3':n<=5?'4-5':n<=7?'6-7':'8-99';const m=new Date(f).toLocaleString('en',{month:'long'});sel.m.value=m}}
 if(f||P.get('adults')){const a=P.get('adults')||2,c=P.get('children')||0,r=P.get('rooms')||1;const info=$('#lInfo');info.hidden=false;info.innerHTML=`${ic('info')} Searching for <b>${a} adult${a>1?'s':''}${+c?`, ${c} child${c>1?'ren':''}`:''}</b>, ${r} room${r>1?'s':''}${f?` from <b>${new Date(f).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</b>`:''}${t?` to <b>${new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</b>`:''}. Prices are per person; we confirm totals on WhatsApp.`}
 if(P.get('q')){const q=P.get('q').toLowerCase();cards.forEach(c=>{c.dataset.q=c.textContent.toLowerCase().includes(q)?1:0})}
 $$('.f-chips').forEach(g=>{g.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;st[g.dataset.k]=b.dataset.v;apply()})});
 Object.values(sel).forEach(x=>x.addEventListener('change',apply));$$('[name=fH]').forEach(x=>x.addEventListener('change',apply));
 $('#fReset').onclick=()=>{st.dur='';st.type='';sel.b.value=sel.d.value=sel.c.value=sel.m.value='';sel.w.checked=false;$$('[name=fH]').forEach(x=>x.checked=false);history.replaceState(null,'',location.pathname);cards.forEach(c=>delete c.dataset.q);apply()};
 const fl=$('#filters');$('#fOpen').onclick=()=>fl.classList.add('on');$('#fApply').onclick=()=>fl.classList.remove('on');
 function apply(){
  $$('.f-chips').forEach(g=>$$('.chip',g).forEach(b=>b.classList.toggle('on',b.dataset.v===st[g.dataset.k])));
  $('#fMonthNote').hidden=!['June','July','August','September'].includes(sel.m.value);
  const [bl,bh]=(sel.b.value||'0-1e9').split('-').map(Number),[dl,dh]=(st.dur||'0-99').split('-').map(Number),H=$$('[name=fH]:checked').map(x=>x.value);let n=0;
  cards.forEach(c=>{const d=c.dataset,ok=(+d.p>=bl&&+d.p<=bh)&&(+d.n>=dl&&+d.n<=dh)&&(!sel.d.value||d.d.split(',').includes(sel.d.value))&&(!sel.c.value||d.cat.split(',').includes(sel.c.value))&&(!H.length||H.includes(d.h))&&(!sel.w.checked||d.w==='1')&&(!st.type||d.t.split(',').includes(st.type))&&(d.q!=='0');c.hidden=!ok;if(ok)n++});
  const k=sel.s.value,key={pa:c=>+c.dataset.p,pd:c=>-c.dataset.p,dur:c=>+c.dataset.n,pop:c=>-c.dataset.pop}[k];
  const sorted=key?[...cards].sort((a,b)=>key(a)-key(b)):cards;sorted.forEach(c=>gT.appendChild(c));
  $('#lCount').textContent=`${n} package${n===1?'':'s'}`;$('#lEmpty').hidden=n>0}
 apply();
}

/* package page: tabs highlight + expand all */
const tabs=$('#ptabs');
if(tabs){const links=$$('a',tabs),secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
 const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));const on=$('a.on',tabs);on&&tabs.firstElementChild.scrollTo({left:on.offsetLeft-20,behavior:'smooth'})}}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>tio.observe(s))}
const ea=$('#expAll');if(ea)ea.onclick=()=>{const all=$$('.dday'),open=!all.every(d=>d.open);all.forEach(d=>d.open=open);ea.textContent=open?'Collapse all':'Expand all'};

/* enquiry forms -> WhatsApp */
$$('form.eform').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const v=n=>(f.elements[n]&&f.elements[n].value.trim())||'';
 if(v('website'))return;
 if(!f.reportValidity())return;
 const id='SKT-'+new Date().toISOString().slice(2,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
 const pkg=f.dataset.pkg||v('pkg');
 const L=[`Hi SK Tours, new holiday enquiry (${id})`,'',`Name: ${v('name')}`,`Mobile: ${v('phone')}`];
 if(v('wa'))L.push(`WhatsApp: ${v('wa')}`);if(v('email'))L.push(`Email: ${v('email')}`);if(v('city'))L.push(`From: ${v('city')}`);
 L.push(`Package: ${pkg||'-'}`,`Travel date: ${v('date')||'-'}`,`Adults: ${v('adults')||'-'} · Children: ${v('children')||'0'}`);
 if(v('hotel'))L.push(`Hotel: ${v('hotel')}`);if(v('budget'))L.push(`Budget: ${f.elements.budget.selectedOptions[0].text}`);if(v('msg'))L.push('',v('msg'));
 window.open(wa(L.join('\n')),'_blank','noopener')}));

/* custom trip builder */
const cf=$('#cForm');
if(cf){
 const steps=$$('.cstep',cf),dots=$$('.b-steps li'),bar=$('#cBar'),prev=$('#cPrev'),next=$('#cNext'),send=$('#cSend'),err=$('#cErr');let cur=0;
 const S={dest:new Set(),type:'',hotel:'',acts:new Set(),budget:'',extra:new Set()};
 const today=new Date().toISOString().slice(0,10);$('#cFrom').min=today;$('#cTo').min=today;
 cf.addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o)return;const g=o.parentElement;
  if(g.dataset.multi){const s=S[g.dataset.multi];s.has(o.dataset.v)?s.delete(o.dataset.v):s.add(o.dataset.v);o.classList.toggle('on')}
  else{S[g.dataset.single]=o.dataset.v;$$('.opt',g).forEach(x=>x.classList.toggle('on',x===o))}sum()});
 const N=$('#cN');
 function nights(){N.style.setProperty('--p',(N.value-2)/10*100+'%');$('#cNv').textContent=`${N.value}N / ${+N.value+1}D`}
 N.oninput=()=>{nights();sum()};
 ['#cFrom','#cTo'].forEach(s=>$(s).addEventListener('change',()=>{const f=$('#cFrom').value,t=$('#cTo').value;if(f)$('#cTo').min=f;if(f&&t){const n=Math.round((new Date(t)-new Date(f))/864e5);if(n>=2&&n<=12){N.value=n;nights();$('#cNhint').textContent=`Set from your dates: ${n} nights.`}}sum()}));
 cf.addEventListener('input',sum);
 function val(){err.hidden=true;
  if(cur===0&&!S.dest.size)return'Pick at least one destination (or "Not sure").';
  if(cur===1&&!$('#cFrom').value&&!$('#cFlex').checked)return'Choose your arrival date, or tick "My dates are flexible".';
  if(cur===3&&!S.type)return'Choose a travel type.';
  if(cur===5&&!S.hotel)return'Choose a hotel category.';
  if(cur===7&&!S.budget)return'Choose a budget range.';
  if(cur===9){if(!$('#cName').value.trim())return'Please enter your name.';if(!/^[+\d][\d\s-]{7,}$/.test($('#cPhone').value.trim()))return'Please enter a valid mobile number.'}
  return''}
 function go(i){steps.forEach((s,k)=>s.classList.toggle('on',k===i));dots.forEach((d,k)=>{d.classList.toggle('on',k===i);d.classList.toggle('done',k<i)});cur=i;bar.style.width=((i+1)/steps.length*100)+'%';prev.disabled=i===0;next.hidden=i===steps.length-1;send.hidden=i!==steps.length-1;const r=$('.b-main').getBoundingClientRect();if(r.top<0)scrollTo({top:scrollY+r.top-110,behavior:'smooth'})}
 next.onclick=()=>{const m=val();if(m){err.textContent=m;err.hidden=false;return}go(cur+1)};prev.onclick=()=>go(cur-1);
 dots.forEach((d,k)=>d.onclick=()=>{if(k<cur)go(k)});
 function data(){const f=$('#cFrom').value,t=$('#cTo').value;return[
  ['Destinations',[...S.dest].join(', ')],['Dates',f?`${f}${t?' → '+t:''}${$('#cFlex').checked?' (flexible)':''}`:($('#cFlex').checked?'Flexible':'')],
  ['Travellers',`${$('#cAd').value} adults${+$('#cCh').value?`, ${$('#cCh').value} children`:''}${+$('#cIn').value?`, ${$('#cIn').value} infants`:''}`],
  ['Travel type',S.type],['Duration',`${N.value} nights / ${+N.value+1} days`],['Hotels',S.hotel],['Activities',[...S.acts].join(', ')],['Budget / person',S.budget],
  ['Extras',[...S.extra].join(', ')],['Notes',$('#cNote').value.trim()]].filter(x=>x[1])}
 function sum(){$('#cSum').innerHTML=data().map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')||'<dd>Start choosing — your plan builds here.</dd>'}
 cf.onsubmit=e=>{e.preventDefault();const m=val();if(m){err.textContent=m;err.hidden=false;return}if($('#cHp').value)return;
  const id='SKT-'+new Date().toISOString().slice(2,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const L=[`Hi SK Tours, custom trip request (${id})`,'',...data().map(([k,v])=>`${k}: ${v}`),'',`Name: ${$('#cName').value.trim()}`,`Mobile: ${$('#cPhone').value.trim()}`];
  if($('#cEmail').value)L.push(`Email: ${$('#cEmail').value.trim()}`);if($('#cCity').value)L.push(`From: ${$('#cCity').value.trim()}`);L.push('','Please send a personalised quotation.');
  const u=wa(L.join('\n'));$('#cId').textContent=id;$('#cLink').href=u;cf.hidden=true;$('.b-prog').hidden=true;$('#cDone').hidden=false;window.open(u,'_blank','noopener')};
 nights();sum();
}
})();
