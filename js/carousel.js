const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function arrows(name){const h=$(`[data-arrows="${name}"]`);h.innerHTML=`<button class="arrow" aria-label="Previous"><i data-lucide="arrow-left"></i></button><button class="arrow" aria-label="Next"><i data-lucide="arrow-right"></i></button>`;return h.children}
/* Every rail uses the shared card-loop animation (js/cardloop.js): all cards are visible immediately,
   the centred card is biggest, and the arrows respond instantly. */
function initCarousels(){
  const rails=[['promo','#promoSwiper',{every:4,visible:w=>w<640?1:w<1000?2:3}],
    ['checkup','#checkupSwiper',{every:3.4,visible:w=>w<640?1:w<1000?2:3}],
    ['cond','#condSwiper',{every:3.8,visible:w=>w<1300?2:3}],
    ['test','#testSwiper',{every:2.6,visible:w=>w<640?1:w<1000?2:w<1300?3:4}]];
  rails.forEach(([name,sel,opt])=>{
    arrows(name);
    const host=$(sel), slot=host.closest('section').querySelector(`[data-arrows="${name}"]`);
    CardLoop.rail(host,name,opt);
    let controls=host.nextElementSibling;
    if(!controls||!controls.classList.contains('controls')){
      controls=document.createElement('div');controls.className='controls';host.after(controls);
    }
    controls.classList.add('rail-controls');controls.append(slot);
  });
  const sys=$('#sysList'),[a,b]=arrows('sys');
  a.onclick=()=>sys.scrollBy({left:-360,behavior:'smooth'});b.onclick=()=>sys.scrollBy({left:360,behavior:'smooth'});
  drag(sys);marquee();
}
/* mouse drag for native scrollers; touch scrolls natively */
function drag(el){let x=null,s=0,moved=false;
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){x=e.clientX;s=el.scrollLeft;moved=false}});
  addEventListener('pointermove',e=>{if(x===null)return;if(Math.abs(e.clientX-x)>5){moved=true;el.classList.add('dragging');el.scrollLeft=s-(e.clientX-x)}});
  addEventListener('pointerup',()=>{x=null;el.classList.remove('dragging')});
  el.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
}
function marquee(){
  const m=$('#marquee');drag(m);
  let hold=false,pos=0,last=0,until=0;
  const set=v=>hold=v;
  m.addEventListener('mouseenter',()=>set(true));m.addEventListener('mouseleave',()=>set(false));
  m.addEventListener('focusin',()=>set(true));m.addEventListener('focusout',()=>set(false));
  ['touchstart','touchmove','wheel','pointerdown'].forEach(e=>m.addEventListener(e,()=>until=performance.now()+2500,{passive:true}));
  requestAnimationFrame(function tick(t){const dt=Math.min(t-last,50);last=t;const half=m.scrollWidth/2;
    if(!reduced&&!hold&&t>until){if(Math.abs(m.scrollLeft-pos)>2)pos=m.scrollLeft;pos+=dt*.035;if(pos>=half)pos-=half;m.scrollLeft=pos}else{pos=m.scrollLeft}
    requestAnimationFrame(tick)});
}
