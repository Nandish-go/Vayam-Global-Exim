'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pendingPin=null,pinOpener=null,returnPoint=null;
const panelTitle=()=>category==='all'?'Find products':ranges[groups.indexOf(category)];
const searchIndex=P.map((p,i)=>normal([p.name,formNames[i],cats[p.category],...(aliases[i]||[])].join(' ')));

function syncPicker(){
 for(const pin of $$('.boxPins .pin'))pin.classList.toggle('selected',basket.has(+pin.dataset.act.split(':')[1]));
 for(const el of $$('.range .category')){
  const key=el.dataset.act.split(':')[1];
  const count=Array.from(basket.keys()).filter(i=>P[i]?.category===key).length;
  el.classList.toggle('picked',count>0);
  const label=el.querySelector('small');
  label.dataset.original??=label.textContent;
  label.textContent=count?count+' selected':label.dataset.original
 }
 if(!modal.open||!modal.classList.contains('catalogue'))return;
 for(const row of $$('#results .row')){
  const i=+row.dataset.i,entry=basket.get(i);
  const pick=row.querySelector('.pick'),field=row.querySelector('.quickQty');
  if(document.activeElement!==field)field.value=entry?.qty||'';
  if(pick.getAttribute('aria-pressed')===String(!!entry))continue;
  pick.setAttribute('aria-pressed',!!entry);
  pick.setAttribute('aria-label',(entry?'Remove ':'Add ')+P[i].name+(entry?' from enquiry':' to enquiry'));
  pick.title=entry?'Remove from enquiry':'Add to enquiry';
  pick.innerHTML=entry?icon('Check',17)+' Added':icon('Plus',17)+' Add';
  field.hidden=!entry;
  row.classList.toggle('kept',!!entry);
 }
}
function renderResults(){
 const tokens=normal(query).split(' ').filter(Boolean);
 const matches=searchIndex.map((_,i)=>i).filter(i=>(category==='all'||category===P[i].category)&&tokens.every(t=>searchIndex[i].includes(t)));
 $('#totals').textContent=matches.length+' '+(matches.length===1?'match':'matches');
 $('#modal-title').textContent=panelTitle();
 $('#results').innerHTML=matches.map(i=>`<div class="row" data-i="${i}">
  <button type="button" class="inspect" data-act="detail:${i}">${pic(i)}<span><b>${P[i].name} ${icon('ArrowUpRight',14)}</b><small>${formNames[i]}</small></span></button>
  <input class="quickQty" type="text" aria-label="Quantity and unit for ${P[i].name}" maxlength="50" placeholder="Qty + unit" hidden>
  <button type="button" class="minor pick" data-act="add:${i}"></button>
 </div>`).join('') || `<div class="emptyResults"><p>No matching products. Try another name or add your own item.</p>${category!=='all'?btn('everywhere','Search all categories '+arrow,'inline'):btn('clearSearch','Clear search','inline')}</div>`;
 $('#results').scrollTop=0;syncPicker()
}
function choose(group='all',q='',resume=null){
 category=group;query=q;returnPoint=null;
 sheet(panelTitle(),`<div class="searchgrid">
 <div class="filterText">${icon('Search',17)}<input type="search" aria-label="Search products in the selected category" placeholder="Search products" id="query" value="${esc(query)}"></div>
 <select id="category" aria-label="Category">${Object.entries(cats).map(([id,t])=>`<option value="${id}" ${id===category?'selected':''}>${t}</option>`).join('')}</select>
 </div>
 <div class="summary"><span id="totals" aria-live="polite"></span>${btn('other','Other product '+icon('Plus',15),'inline')}</div>
 <div id="results" role="region" aria-label="Matching products" tabindex="0"></div>
 <div class="footline">${btn('close','Keep browsing','inline')}${btn('brief','My enquiry (<span data-count aria-live="polite">'+basket.size+'</span>) '+arrow)}</div>`,true);
 modal.classList.add('catalogue');
 renderResults();
 $('#query').oninput=e=>{query=e.target.value;renderResults()};
 $('#category').onchange=e=>{category=e.target.value;query='';$('#query').value='';renderResults()};
 if(resume){
  $('#results').scrollTop=resume.top;
  $('#results [data-act="detail:'+resume.id+'"]')?.focus({preventScroll:true})
 }else if(group==='all')$('#query').focus({preventScroll:true})
}
modal.addEventListener('input',e=>{
 const field=e.target.closest('.quickQty');
 if(!field)return;
 const i=+field.closest('.row').dataset.i;
 if(!basket.has(i))return;
 basket.get(i).qty=field.value;
 const other=$('#entries [data-id="'+i+'"] [data-field="qty"]');
 if(other){other.value=field.value;other.setCustomValidity('')}
});
modal.addEventListener('click',e=>{
 const act=e.target.closest('button')?.dataset.act;
 if(act==='everywhere'||act==='clearSearch'){
  if(act==='everywhere'){category='all';$('#category').value=category}
  else {query='';$('#query').value=''}
  renderResults();$('#query').focus({preventScroll:true})
 }
});
function toggleItem(i){
 if(basket.has(i))removeItem(i);else add(i);
 renderEntries()
}
function openDetail(i,target){
 if(pendingPin)return;
 returnPoint=target.closest('#results')?{top:$('#results').scrollTop,id:i,category,query}:null;
 const show=()=>{
  pendingPin=null;detail(i);
  if(returnPoint){
   const back=document.createElement('button');
   back.className='inline backToRange';back.type='button';back.dataset.act='back:'+i;
   back.innerHTML=icon('ArrowLeft',16)+' Back to results';
   $('.sheetbar .kicker').replaceWith(back)
  }
 };
 if(target.classList.contains('pin')){
  pinOpener=target;target.setAttribute('aria-expanded','true');
  if(!reduced.matches){pendingPin=setTimeout(show,170);return}
 }
 show()
}
function returnToPicker(i){
 const previous=returnPoint;
 choose(previous?.category||P[i]?.category||'all',previous?.query||'',previous)
}
function releasePin(){
 if(pendingPin)clearTimeout(pendingPin);
 pendingPin=null;pinOpener?.setAttribute('aria-expanded','false');pinOpener=null
}
for(const pin of $$('.boxPins .pin')){
 pin.setAttribute('aria-haspopup','dialog');pin.setAttribute('aria-expanded','false')
}
modal.addEventListener('close',()=>{releasePin();returnPoint=null});
modal.addEventListener('cancel',e=>{
 if(returnPoint&&$('#itemQty')){e.preventDefault();returnToPicker(returnPoint.id)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pendingPin)releasePin()});
document.addEventListener('pointerdown',e=>{if(pendingPin&&!pinOpener?.contains(e.target))releasePin()},true);

// Native summary retains keyboard and screen-reader behaviour. Reverse from the current height on quick taps.
for(const fold of $$('details')){
 const summary=fold.querySelector('summary'),answer=fold.querySelector('.answer');
 let animation=null,wanted=fold.open;
 summary.addEventListener('click',e=>{
  e.preventDefault();
  const previous=fold.offsetHeight;
  animation?.cancel();wanted=!wanted;fold.open=true;
  fold.classList.toggle('closing',!wanted);
  const done=()=>{fold.open=wanted;fold.classList.remove('closing');animation=null};
  if(reduced.matches){done();return}
  const target=summary.offsetHeight+(wanted?answer.offsetHeight:0)+1;
  animation=fold.animate([{height:previous+'px'},{height:previous+'px',offset:.2},{height:target+'px'}],{duration:370,easing:'cubic-bezier(.35,.08,.2,1)'});
  animation.onfinish=done
 })
}
const stages=$$('main section[id],#about,footer');
const navUpdate=()=>{
 const y=$('header').offsetHeight+innerHeight*.28;
 const visible=stages.filter(s=>s.getBoundingClientRect().top<=y).at(-1)?.id;
 for(const link of $$('#nav a')){
  if(link.hash==='#'+visible)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current')
 }
};
let scrollJob=false;
window.addEventListener('scroll',()=>{if(!scrollJob){scrollJob=true;requestAnimationFrame(()=>{navUpdate();scrollJob=false})}},{passive:true});
renderEntries();navUpdate();
