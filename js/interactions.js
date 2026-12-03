const UI = (()=>{
  let back=null,t;
  const sheet=$('#sheet');
  function open(title,html,view=''){
    if(!sheet.classList.contains('open'))back=document.activeElement;
    $('#sheetTitle').innerHTML=title;$('#sheetBody').innerHTML=html;sheet.dataset.view=view;sheet.inert=false;
    sheet.classList.add('open');$('#scrim').classList.add('on');document.documentElement.classList.add('locked');window.lenis&&lenis.stop();
    Cart.sync();$('#sheetClose').focus({preventScroll:true});
  }
  function close(){if(!sheet.classList.contains('open'))return;sheet.classList.remove('open');sheet.inert=true;sheet.dataset.view='';$('#scrim').classList.remove('on');document.documentElement.classList.remove('locked');window.lenis&&lenis.start();back&&back.focus({preventScroll:true})}
  function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('on');clearTimeout(t);t=setTimeout(()=>el.classList.remove('on'),2600)}
  const list=(title,arr)=>open(title,arr.length?`<ul class="lines">${arr.slice(0,40).map(row).join('')}</ul>${arr.length>40?`<p class="note"><a href="tests.html"><b>Showing 40 of ${arr.length} — browse the full price list →</b></a></p>`:''}<p class="note">Offer prices in ₹. Final price confirmed at booking.</p>`:'<div class="empty"><i data-lucide="search-x"></i><h3>Nothing found</h3><p>Try a different word, such as “thyroid”.</p></div>');
  const tag=(c,label)=>{const tags=c.split(' ');list((label||c[0].toUpperCase()+c.slice(1))+' tests',PRODUCTS.filter(p=>tags.some(x=>p.tags.includes(x))))};
  const info=(title,text)=>open(title,`<p>${text}</p>`);
  function go(sel){close();const el=$(sel);window.lenis?lenis.scrollTo(el,{offset:-70,force:true}):el.scrollIntoView({behavior:reduced?'auto':'smooth'})}
  $('#sheetClose').onclick=close;$('#scrim').onclick=close;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){close();menu(false);loc(false)}
    if(e.key==='Tab'&&sheet.classList.contains('open')){const f=$$('button,a,input',sheet),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  });
  /* location */
  function loc(v){$('#locPanel').classList.toggle('open',v);$('#locBtn').setAttribute('aria-expanded',v)}
  function setCity(c,save=true){
    $('#locName').textContent=c;$('#locNote').textContent='Sample coverage';$('#citySelect').value=c;
    $('#cityName').innerHTML=`<span>Sample centres in</span> ${c}`;
    const cards=CENTRE_ZONES.map((z,i)=>`<figure class="centre"><button data-centre="${c} ${z}"><img src="${GLPhotos.source(`centre-${i+1}`)}" alt="Photograph of diagnostic laboratory services" loading="lazy" decoding="async" draggable="false"></button><figcaption><b>${c} ${z}</b><small>Contact us for the nearest collection point</small></figcaption></figure>`).join('');
    const m=$('#marquee');m.innerHTML=cards+cards;m.scrollLeft=0;
    $$('.centre',m).slice(5).forEach(f=>{f.setAttribute('aria-hidden','true');$('button',f).tabIndex=-1});
    $$('[data-city]').forEach(b=>b.classList.toggle('on',b.dataset.city===c));
    if(save)store.set('mg-city',c);
  }
  function menu(v){$('#header').classList.toggle('menu',v);$('#burger').setAttribute('aria-expanded',v)}
  function accordion(id,data){
    const host=$(id);
    host.innerHTML=data.map(([q,a],i)=>`<div class="item"><h3><button id="${host.id}b${i}" aria-expanded="false" aria-controls="${host.id}p${i}">${q}<i data-lucide="chevron-down"></i></button></h3><div class="item__panel" id="${host.id}p${i}" role="region" aria-labelledby="${host.id}b${i}"><div><p>${a}</p></div></div></div>`).join('');
    host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const it=b.closest('.item'),was=it.classList.contains('open');$$('.item',host).forEach(x=>{x.classList.remove('open');$('button',x).setAttribute('aria-expanded',false)});if(!was){it.classList.add('open');b.setAttribute('aria-expanded',true)}setTimeout(()=>window.ScrollTrigger&&ScrollTrigger.refresh(),500)});
    host.addEventListener('keydown',e=>{const f=$$('h3 button',host),i=f.indexOf(e.target);if(i<0||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();f[(i+(e.key==='ArrowDown'?1:f.length-1))%f.length].focus()});
  }
  function init(){
    $('#locPanel').innerHTML='<p>Choose your city</p>'+CITIES.map(c=>`<button data-city="${c}">${c}<i data-lucide="map-pin"></i></button>`).join('')+'<small>Availability shown is sample data.</small>';
    $('#citySelect').innerHTML=CITIES.map(c=>`<option>${c}</option>`).join('');
    const saved=store.get('mg-city',null),city=CITIES.includes(saved)?saved:CITIES[0];setCity(city,false);
    if(!saved){$('#locName').textContent='Add location';$('#locNote').textContent='Check availability'}
    $('#locBtn').onclick=()=>{menu(false);loc(!$('#locPanel').classList.contains('open'))};
    $('#citySelect').onchange=e=>setCity(e.target.value);
    $('#burger').onclick=()=>{loc(false);menu(!$('#header').classList.contains('menu'))};
    $('#cartBtn').onclick=Cart.open;
    $('#userBtn').onclick=()=>info('Your account','Sign-in and report history are not connected in this demo.');
    $('#viewAll').onclick=()=>list('All diagnostic tests',PRODUCTS.filter(p=>p.type==='test'));
    $('#findCentre').onclick=()=>info('Nearest centre',`Centre search for ${$('#citySelect').value} needs real addresses and coordinates. The gallery shows sample centres until they are supplied.`);
    accordion('#infoAcc',INFO);accordion('#faqAcc',FAQS);
    $('#footCols').innerHTML=Object.entries(FOOTER).map(([h,l])=>`<div><h3>${h}</h3>${l.map(x=>`<button data-foot="${x}">${x}</button>`).join('')}</div>`).join('');
    $('#social').innerHTML=['facebook','instagram','linkedin','youtube'].map(s=>s==='instagram'?`<a class="icon-btn ig" href="https://www.instagram.com/granadahealthlabs/" target="_blank" rel="noopener" aria-label="Instagram @granadahealthlabs"><i data-lucide="instagram"></i></a>`:`<button class="icon-btn" data-social="${s}" aria-label="${s}"><i data-lucide="${s}"></i></button>`).join('');
    $('#news').addEventListener('submit',e=>{e.preventDefault();const i=$('#email'),m=$('#newsMsg'),ok=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim());i.setAttribute('aria-invalid',!ok);m.className=ok?'ok':'bad';m.textContent=ok?'That email looks valid. Subscriptions are not connected in this demo, so nothing was sent or saved.':'Enter an email address in the form name@example.com.';if(!ok)i.focus()});
    const routes={'Diagnostic Tests':'#tests','Health Checkups':'#checkups','Our Laboratories':'#centres','Corporate Wellness':'#partners','Healthcare Professionals':'#partners','Corporate Partnerships':'#partners'};
    document.addEventListener('click',e=>{
      const q=s=>e.target.closest(s);let x;
      if(!q('.loc'))loc(false);
      if(x=q('[data-city]')){setCity(x.dataset.city);loc(false);$('#locBtn').focus()}
      if(x=q('a[href^="#"]:not(.skip)')){e.preventDefault();menu(false);go(x.getAttribute('href'))}
      if(x=q('[data-go]'))go(x.dataset.go);
      if(x=q('[data-tag]'))tag(x.dataset.tag,x.dataset.label);
      if(x=q('[data-foot]')){const n=x.dataset.foot;routes[n]?go(routes[n]):info(n,'Content for this page is to be supplied by the laboratory.')}
      if(x=q('[data-social]'))info('Social profile','Add your '+x.dataset.social+' profile link here.');
      if(x=q('[data-info]'))info(x.dataset.info==='clinic'?'Clinical partnerships':'Corporate wellness','Partnership enquiries are not connected yet. Add your enquiry form or contact details here.');
      if(x=q('[data-centre]'))info(x.dataset.centre+' (sample)','Address, opening hours and services are to be supplied.');
    });
    const head=$('#header'),top=$('#toTop');
    const onScroll=()=>{head.classList.toggle('scrolled',scrollY>(head.classList.contains('scrolled')?20:60));head.classList.toggle('past',scrollY>520);top.classList.toggle('on',scrollY>700)};
    addEventListener('scroll',onScroll,{passive:true});onScroll();
    top.onclick=()=>go('#top');
  }
  return {sheet:open,close,toast,list,tag,info,init};
})();
