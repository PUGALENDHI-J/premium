function createSearch(root,n){
  const words=['blood tests','health checkups','vitamin tests','thyroid tests','complete body profiles'];
  root.innerHTML=`<div class="search__box"><i data-lucide="search" class="search__icon"></i><div class="search__field"><input id="q${n}" type="text" role="combobox" aria-expanded="false" aria-controls="list${n}" aria-autocomplete="list" aria-label="Search tests and checkups" autocomplete="off"><span class="search__ph" aria-hidden="true">Search for <em>${words[0]}</em>...</span></div><button type="button" class="search__clear" aria-label="Clear search" hidden><i data-lucide="x"></i></button><button type="button" class="search__go" aria-label="Show results"><i data-lucide="arrow-right"></i></button></div><div class="search__drop"><p class="search__label"></p><ul id="list${n}" role="listbox"></ul></div>`;
  const input=$('input',root),ph=$('.search__ph',root),em=$('em',ph),list=$('ul',root),label=$('.search__label',root),clear=$('.search__clear',root);
  let active=-1,found=[],w=0;
  setInterval(()=>{if(input.value||document.hidden)return;ph.classList.add('out');setTimeout(()=>{em.textContent=words[++w%words.length];ph.classList.remove('out')},300)},2600);
  const kind={test:'Test',checkup:'Health checkup',season:'Seasonal profile'};
  function match(q){
    if(!q) return PRODUCTS.filter(p=>['hba1c','tft','vitd','cbc','drl083'].includes(p.id));
    const terms=q.toLowerCase().split(/\s+/).filter(Boolean);
    const test=h=>terms.every(t=>h.includes(t.replace(/s$/,'')));
    const byName=PRODUCTS.filter(p=>test((p.name+' '+p.code+' '+(p.dept||'')).toLowerCase()));
    const rest=PRODUCTS.filter(p=>test((p.name+' '+kind[p.type]+' '+p.tags.join(' ')+(p.type==='checkup'?' complete body profile':'')+(p.tags.includes('blood')?' blood test':'')).toLowerCase()));
    return [...byName,...rest.filter(p=>!byName.includes(p))];
  }
  function mark(name,q){const i=name.toLowerCase().indexOf(q.toLowerCase());return q&&i>-1?name.slice(0,i)+'<mark>'+name.slice(i,i+q.length)+'</mark>'+name.slice(i+q.length):name}
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function render(){
    const q=input.value.trim(); found=match(q).slice(0,6); active=-1; input.removeAttribute('aria-activedescendant');
    clear.hidden=!input.value; ph.hidden=!!input.value;
    const cats=[...new Set(match(q).flatMap(p=>p.tags))].slice(0,4);
    label.innerHTML=!q?'Popular searches':found.length?'Matching categories: '+cats.map(c=>`<button type="button" data-cat="${c}">${c}</button>`).join(''):'';
    list.innerHTML=found.length?found.map((p,i)=>`<li id="o${n}-${i}" role="option" aria-selected="false" data-i="${i}" style="--i:${i}"><i data-lucide="${p.type==='checkup'?'clipboard-check':'flask-conical'}"></i><span><b>${mark(p.name,q)}</b><small>${kind[p.type]}</small></span><span class="num"><s>${money(p.mrp)}</s> ${money(p.price)}</span></li>`).join('')
      :`<li class="search__empty" role="presentation"><i data-lucide="search-x"></i><b>No results for “${esc(q)}”</b><small>Try “thyroid”, “vitamin” or “full body”.</small></li>`;
    icons();
  }
  const open=()=>{root.classList.add('open');input.setAttribute('aria-expanded','true');render()};
  const close=()=>{root.classList.remove('open');input.setAttribute('aria-expanded','false')};
  function pick(p){close();input.blur();{const u=(p.type==='checkup'?'package-detail.html':'test-detail.html')+'?id='+encodeURIComponent(p.id);window.PT?PT.go(u):location.href=u}}
  function all(){const q=input.value.trim(),r=match(q);close();UI.list(q?`Results for “${esc(q)}”`:'Popular searches',r)}
  input.addEventListener('focus',open);
  input.addEventListener('click',()=>root.classList.contains('open')||open());
  input.addEventListener('input',open);
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!root.classList.contains('open'))open();if(!found.length)return;active=e.key==='ArrowDown'?(active+1)%found.length:(active<=0?found.length:active)-1;
      $$('[role=option]',list).forEach((li,i)=>li.setAttribute('aria-selected',i===active));input.setAttribute('aria-activedescendant',`o${n}-${active}`);$(`#o${n}-${active}`).scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'){e.preventDefault();active>-1?pick(found[active]):all()}
    else if(e.key==='Escape')close();
  });
  clear.addEventListener('click',()=>{input.value='';input.focus();open()});
  $('.search__go',root).addEventListener('click',all);
  $('.search__box',root).addEventListener('click',e=>{if(!e.target.closest('button'))input.focus()});
  $('.search__drop',root).addEventListener('mousedown',e=>e.preventDefault());
  $('.search__drop',root).addEventListener('click',e=>{const li=e.target.closest('[data-i]'),c=e.target.closest('[data-cat]');if(li)pick(found[li.dataset.i]);if(c){close();UI.tag(c.dataset.cat)}});
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))close()});
}
