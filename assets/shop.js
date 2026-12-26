'use strict';
const modal=$('#modal'),basket=new Map();
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let category='all',query='',custom=-1,inBrief=false;
function sheet(title,content,wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML=`<div class="sheetbar"><span class="kicker">Vayam Global Exim</span>${circle('close','X','Close')}</div><div class="sheet"><h2 id="modal-title" tabindex="-1">${title}</h2>${content}<div id="status" role="status"></div></div>`;
 if(!modal.open)modal.showModal();
 $('#modal-title').focus({preventScroll:true});modal.scrollTop=0;
}
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()});
function add(i){if(!basket.has(i))basket.set(i,{qty:'',spec:'',name:P[i]?.name||''})}
function sync(){
 const n=basket.size;
 $('#port').setCustomValidity('');
 $$('[data-count]').forEach(x=>x.textContent=n);
 $('#subtotal').textContent=n?`${n} product${n===1?'':'s'}${$('#port').value.trim()?'  →  '+$('#port').value.trim():''}`:'Add a product to get started';
 $('#dock').hidden=!n||inBrief;
 $('.feedback').textContent='';
 refreshContact();
 syncPicker();
}
function renderEntries(){
 $('#entries').innerHTML=Array.from(basket,([i,x])=>`<div class="entry" data-id="${i}"><div>${i>=0?pic(i)+'<b>'+P[i].name+'</b>':`<input aria-label="Other product name" placeholder="Product name" data-field="name" maxlength="100" value="${esc(x.name)}">`}${circle('remove:'+i,'Trash2','Remove '+(P[i]?.name||'other product'))}</div><div class="inputs"><label>Quantity<input data-field="qty" value="${esc(x.qty)}" maxlength="50" placeholder="e.g. 250 kg"></label><label>Grade, packing & other details<input data-field="spec" value="${esc(x.spec)}" maxlength="500" placeholder="e.g. 25 kg bags"></label></div><small>${i>=0?'Useful details · '+notes[i]+'.':'Describe the product, grade and pack you have in mind.'}</small></div>`).join('')||'<p class="missing">Add a single ingredient or a mixed order. You can also paste a list with quantities.</p>';
 sync();
}
function brief(){
 if(modal.open)modal.close();
 renderEntries();$('#briefTitle').focus({preventScroll:true});$('#enquiry').scrollIntoView();
}
$('#entries').addEventListener('input',e=>{
 if(e.target.dataset.field)basket.get(+e.target.closest('.entry').dataset.id)[e.target.dataset.field]=e.target.value;
 sync();
});
$('#port').addEventListener('input',sync);
new IntersectionObserver(es=>{inBrief=es.some(e=>e.isIntersecting)||$('#enquiry').getBoundingClientRect().top<innerHeight;syncDock()}).observe($('#enquiry'));
function syncDock(){$('#dock').hidden=!basket.size||inBrief}
function review(){
 const fail=(msg,field)=>{
  $('.feedback').textContent=msg;
  if(field){field.focus({preventScroll:true});field.scrollIntoView({block:'center'})}
 };
 if(!basket.size){choose();return}
 for(const [id,x] of basket)for(const key of ['name','qty'])if(!x[key].trim()){
  const field=$('[data-id="'+id+'"] [data-field="'+key+'"]');
  const msg=key==='qty'?'Add a quantity or estimate for '+x.name+'.':'Enter a product name.';
  field.setCustomValidity(msg);field.oninput=()=>field.setCustomValidity('');fail(msg,field);field.reportValidity();return
 }
 const val=id=>$('#'+id).value.trim();
 if(!$('#email').reportValidity())return;
 if(!val('port')){const field=$('#port');const msg='Enter a port or city and country.';field.setCustomValidity(msg);fail(msg,field);field.reportValidity();return}
 const lines=Array.from(basket.values(),(x,i)=>`${i+1}. ${x.name.trim()} — ${x.qty.trim()}${x.spec.trim()?' · '+x.spec.trim():''}`);
 const output=['Hello Vayam team,','','Could you please quote for the following items?',...lines,'','Destination: '+val('port'),val('message')||null,'','Please confirm availability, packing options, lead time and delivery terms.','','Thank you,',val('buyer')||null,val('email')||null].filter(x=>x!==null).join('\n');
 const link=whatsLink(output);
 const handoff=link.length<1950?handoffButton('Open in WhatsApp','full-order'):whatsButton('Hello Vayam team, I have a detailed sourcing enquiry to share.','Open WhatsApp','long-order');
 const note=link.length<1950?'Check your draft below. WhatsApp will open with this message ready for you to send.':'This order is long. Copy the full text below, then paste it into WhatsApp or your email.';
 sheet('Review your enquiry',`<p>${note}</p><textarea id="draft" rows="13" aria-label="Enquiry draft" readonly>${esc(output)}</textarea><div class="cta handoff">${handoff}${btn('copy','Copy enquiry '+icon('Copy'),'minor')}${btn('download','Save text '+icon('Download'),'minor')}${btn('close','Edit order','inline')}</div><small>Prefer email? Send the copied draft to <a href="mailto:${B.email}">${B.email}</a>.</small>`,true)
 const send=$('.full-order');
 if(send)send.onclick=()=>openWhatsApp(output);
 document.dispatchEvent(new Event('vayam:quote-ready'));
}
function menu(on){$('#nav').classList.toggle('reveal',on);$('.hamburger').setAttribute('aria-expanded',on)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-act]');
 if(!target||target.dataset.act!=='menu')menu(false);
 if(!target)return;
 const [act,key]=target.dataset.act.split(':'),i=+key;
 switch(act){
 case 'menu':menu(!$('#nav').classList.contains('reveal'));break;
 case 'brief':brief();break;
 case 'group':choose(key);break;
 case 'search':choose();break;
 case 'back':returnToPicker(i);break;
 case 'close':modal.close();break;
 case 'detail':openDetail(i,target);break;
 case 'include':saveProduct(i);brief();break;
 case 'add':toggleItem(i);break;
 case 'other':add(custom--);brief();$$('.entry [data-field=name]').at(-1).focus();break;
 case 'remove':removeItem(i);renderEntries();break;
 case 'review':review();break;
 case 'copy':try{await navigator.clipboard.writeText($('#draft').value);$('#status').textContent='Copied.'}catch{$('#draft').select();$('#status').textContent='Draft selected. Use your device’s Copy command.'}break;
 case 'download':{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#draft').value],{type:'text/plain;charset=utf-8'}));a.download='Vayam-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}

 }
});
