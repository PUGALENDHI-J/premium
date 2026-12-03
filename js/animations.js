function splitWords(el){
  const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))f.append(' ');else{const o=document.createElement('span');o.className='w';o.innerHTML='<span></span>';o.firstChild.textContent=w;f.append(o)}});c.replaceWith(f)}else walk(c)});
  walk(el);return $$('.w>span',el);
}
function countUp(el){const end=+el.dataset.count,dec=+el.dataset.dec,o={v:0};gsap.to(o,{v:end,duration:1.6,ease:'power2.out',onUpdate:()=>el.textContent=o.v.toFixed(dec)})}
function initAnimations(){
  if(!window.gsap||reduced)return;
  gsap.registerPlugin(ScrollTrigger);
  if(window.Lenis){window.lenis=new Lenis({lerp:.16});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
  const entering=$$('.search--hero,.shortcut');entering.forEach(e=>e.classList.add('is-entering'));
  const tl=gsap.timeline({onComplete:()=>entering.forEach(e=>e.classList.remove('is-entering')),defaults:{ease:'power3.out',duration:.55,clearProps:'transform,opacity'}});
  tl.from('.brand',{x:-24,opacity:0})
    .from('.header__in>*:not(.brand)',{y:-16,opacity:0,stagger:.07},.1)
    .from(splitWords($('.hero__title')),{yPercent:110,stagger:.06},.15)
    .from('.hero .chip,.hero .lead',{y:18,opacity:0,stagger:.1},.35)
    .from('.search--hero',{scale:.92,opacity:0},.55)
    .from('.shortcut',{y:20,opacity:0,stagger:.1},.7)
    .from('.arch',{clipPath:'inset(100% 0 0 0 round 400px 400px 40px 40px)',duration:1.2,clearProps:'clipPath'},.2)
    ;
  const st=(trigger,start='top 86%')=>({trigger,start,once:true});
  $$('.split').forEach(h=>gsap.from(splitWords(h),{yPercent:110,duration:.55,ease:'power3.out',stagger:.03,scrollTrigger:st(h)}));
  [['#catList','.cat'],['#seasonList','.s-card'],['.partners','.panel'],['.faq__grid','.item'],['#trustList','li']].forEach(([p,c])=>{
    const els=$$(c,$(p));els.forEach(e=>e.classList.add('is-entering'));
    gsap.from(els,{onComplete:()=>els.forEach(e=>e.classList.remove('is-entering')),y:28,opacity:0,duration:.5,ease:'power3.out',stagger:.04,clearProps:'transform,opacity',scrollTrigger:st(p)})});
  $$('.t-icon').forEach(e=>e.style.transition='none');
  gsap.from('#trustList .t-icon',{clearProps:'transform',onComplete:()=>$$('.t-icon').forEach(e=>e.style.transition=''),scale:.3,duration:.8,ease:'back.out(2)',stagger:.12,scrollTrigger:st('#trustList')});
  $$('[data-count]').forEach(el=>ScrollTrigger.create({...st(el,'top 92%'),onEnter:()=>countUp(el)}));
  $$('.reveal-img').forEach(el=>gsap.fromTo(el,{clipPath:'inset(18% 12% 18% 12% round 32px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1.1,ease:'power3.out',clearProps:'clipPath',scrollTrigger:st(el,'top 88%')}));
  gsap.fromTo('.parallax',{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:'#season',scrub:true}});
  gsap.to('.arch img,.arch video',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  if(matchMedia('(pointer:fine)').matches)$$('.magnetic').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.3,duration:.3})});
    b.addEventListener('mouseleave',()=>gsap.to(b,{x:0,y:0,duration:.6,ease:'elastic.out(1,.4)'}))});
  addEventListener('load',()=>ScrollTrigger.refresh());
}
