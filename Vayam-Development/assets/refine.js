'use strict';
// Catalogue-specific alternative names also used when matching pasted lists.
const aliases={
 0:['elaichi','green elaichi','cardamom','elakki'],1:['kali mirch','peppercorns','black peppercorns'],2:['jeera','cumin','whole cumin','jeerige'],
 3:['dhania','coriander','dhania seeds'],4:['dry red chilli','red chilli','whole red chilli','dry chilli'],5:['laung'],6:['cinnamon','cassia','dalchini'],
 7:['saunf','fennel'],8:['methi','fenugreek'],9:['rai','mustard'],10:['turmeric','haldi','haldi powder','arishina'],11:['chili powder','red chilli powder','mirchi powder'],
 12:['dhania powder','ground coriander'],13:['jeera powder','ground cumin'],14:['ground black pepper'],18:['sambar powder','sambar masala'],20:['basmati'],21:['sona masuri','sona masuri rice','sona masoori'],22:['dal','dals','lentils'],23:['millets','millet']
};
const tips={
 0:'Do you need intact green pods for retail, or seeds for a blend? Tell us how you’ll use them so we can ask about pod size and splits.',
 1:'Whole pepper is often quoted by bulk density. If your specification lists a value in grams per litre, include it here.',
 2:'For retail packs, tell us how you want the seeds cleaned and what level of broken seeds you accept.',
 4:'If you use a particular chilli for colour or heat, tell us the variety and whether to leave the stems on.',
 10:'If colour or curcumin matters for your application, include your target and the test report you need.',
 11:'A chilli chosen for colour can be quite different from one chosen for heat. Tell us which matters more for your recipe.',
 15:'Tell us whether you have a house recipe or want to evaluate a sample blend before deciding.',
 16:'Tell us which biryani style you’re making and whether you want a ground blend or whole spices too.',
 18:'A sambar powder for a restaurant may need a different roast, chilli level or pulse mix from one for a retail shelf.',
 19:'Start with the dish and flavour you have in mind. We can discuss ingredients and sample requirements before you share a recipe.',
 20:'For a consistent cooked grain, specify the variety and processing you want, along with any ageing requirement.',
 21:'Let us know if you prefer raw, steamed or parboiled rice and whether it is for retail or kitchen use.',
 28:'Share your pack weight, label language and whether you already have artwork.'
};
const examplesById={0:'Whole green pods, 25 kg bags',1:'Whole berries, 25 kg bags',2:'Cleaned whole seeds, 25 kg bags',10:'Fine grind, 1 kg packs',11:'Medium heat, 500 g packs',18:'Medium roast, 1 kg packs',20:'Aged, 5 kg retail bags',21:'Raw, 10 kg bags'};
let noticeTimer,removed=null;
function notifyBuyer(text,undo=false){
 const el=$('#notice');
 el.innerHTML=esc(text)+(undo?btn('undo','Undo','inline'):'');
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{el.textContent='';removed=null},6500);
}
function removeItem(id){
 const item=basket.get(id);
 if(!item)return;
 removed=[id,item];
 basket.delete(id);
 if(!modal.open)notifyBuyer((item.name||'Item')+' removed.',true);
}
function refreshContact(){
 // Keep the site greeting on the floating button. The detailed order is shared only from Review.
 const count=basket.size;
 $('.quote span').textContent=count?'My enquiry':'Enquire';
 $('.quote b').hidden=!count;
 $('.quote').setAttribute('aria-label',count?'My enquiry, '+count+' selected':'Start an enquiry');
 $('.wa').title='Open a prefilled WhatsApp chat with Vayam';
 const existing=$('.entry');
 if(existing)$('#entries').setAttribute('aria-label',count+' products in your enquiry');
}
function detail(i){
 const p=P[i],x=basket.get(i);
 const tip=tips[i]||'Tell us how you plan to use this product and how you want it packed. A reference sample or a target specification helps us check the options.';
 const msg=`Hello Vayam Global Exim, could you please share the available options, minimum order and packing details for ${p.name}?`;
 sheet(p.name,`<div class="detail-body"><div>${pic(i,p.alt,'productshot',true)}<div class="kicker">${cats[p.category]} · ${formNames[i]}</div><p>${tip}</p><small class="reference">Reference image. Grade and availability are confirmed per order.</small></div>
 <div><h3>What to specify</h3><ul>${notes[i].split(', ').map(t=>t.replace(/^and /,'')).map(t=>`<li>${t[0].toUpperCase()+t.slice(1)}</li>`).join('')}</ul>
 <label>Quantity and unit<input maxlength="50" id="itemQty" value="${esc(x?.qty)}" placeholder="e.g. 250 kg"></label>
 <label>Grade and packing<input maxlength="500" id="itemSpec" value="${esc(x?.spec)}" placeholder="${examplesById[i]||'Grade, pack size or sample request'}"></label>
 <div class="cta">${btn('include:'+i,(x?'Update enquiry':'Add to enquiry')+' '+arrow)}${btn('continue:'+i,'Save & browse','minor')}</div>
 </div></div><div class="detail-links">${btn('back',icon('ArrowLeft')+' Back to products','inline')}${whatsButton(msg,'Ask about this product','ask')}</div>`,true);
 const updateQuestion=()=>{
  const qty=$('#itemQty').value.trim(),spec=$('#itemSpec').value.trim();
  const text=[msg,qty?'Quantity: '+qty:null,spec?'Details: '+spec:null].filter(Boolean).join('\n');
  $('.ask').href=whatsLink(text)
 };
 $('#itemQty').oninput=updateQuestion;$('#itemSpec').oninput=updateQuestion;updateQuestion();
}
function saveProduct(i){
 const qty=$('#itemQty').value.trim(),spec=$('#itemSpec').value.trim();
 add(i);Object.assign(basket.get(i),{qty,spec});renderEntries()
}
const feature=$('#special');
if(v===2){
 feature.innerHTML=`<section class="blend-guide wrap"><div class="blend-copy"><div class="kicker">${floral} From the spice counter</div><h2>Which blend suits <br><em>your kitchen?</em></h2>
 <div class="switches" role="group" aria-label="Blend guide">${[[18,'Sambar'],[16,'Biryani'],[19,'Your recipe']].map(([i,n])=>btn('blend:'+i,n,'minor')).join('')}</div><div id="blendText" aria-live="polite"></div></div><div id="blendPhoto"></div></section>`;
 chooseBlend(18);
}
function chooseBlend(i){
 $$('.switches button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='blend:'+i));
 const title={18:'Sambar-style blend',16:'Biryani masala',19:'A custom formulation'}[i];
 $('#blendText').innerHTML=`<h3>${title}</h3><p>${tips[i]}</p>${btn('guide:'+i,'Specify this blend '+go,'inline')}`;
 $('#blendPhoto').innerHTML=pic(i,P[i].alt,'',true)+`<span>${floral} ${title}</span>`;
}
if(v===8){
 feature.innerHTML=`<section class="plant-guide wrap"><div class="plant">${pic('bot.webp','Botanical illustration of a flowering green cardamom plant and pods')}${[['Flower',70,19],['Pods',46,48],['Seeds',56,87]].map(([t,x,y],i)=>`<button class="pin" aria-label="Learn about cardamom ${t.toLowerCase()}" data-act="plant:${i}" style="top:${y}%;left:${x}%">${icon('Plus',15)}<span>${t}</span></button>`).join('')}</div>
 <div class="plant-copy"><div class="kicker">${floral} Field notes &nbsp; / &nbsp; 01</div><h2>Green <em>cardamom</em></h2><i>Elettaria cardamomum</i>
 <div class="switches" role="group" aria-label="Cardamom guide">${['Flower','Pods','Seeds'].map((t,i)=>btn('plant:'+i,t,'minor')).join('')}</div><div id="plantText" aria-live="polite"></div>${btn('guide:0','Explore green cardamom '+arrow)}</div></section>`;
 choosePart(1)
}
function choosePart(i){
 $$('[data-act^="plant:"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='plant:'+i));
 const [title,copy]=[
 ['From flower to pod','The pod in a spice box is the fruit of the cardamom plant. Split it open and you’ll find a cluster of small, aromatic seeds.'],
 ['Whole pods for retail','If shoppers will see the pods through the pack, size, colour and the proportion of split pods can matter. Tell us what your customers expect.'],
 ['Seeds for a blend','The small dark seeds inside the pod carry the aroma. If you grind them for a blend, tell us whether you need whole pods or just the seeds.']
 ][i];$('#plantText').innerHTML=`<h3>${title}</h3><p>${copy}</p>`;
}
if(v===3){
 feature.innerHTML=`<section class="bulk wrap" id="quick"><div class="section-title"><div><div class="kicker">${icon('ClipboardList',17)} Quick order</div><h2>Enter your quantities</h2></div><p>Enter a quantity for each item you need. We’ll keep your entries as you switch categories.</p></div>
 <div class="switches" role="group" aria-label="Quick order categories">${groups.map((g,i)=>btn('bulk:'+g,ranges[i],'minor')).join('')}</div>
 <div class="bulk-grid">${P.map((p,i)=>`<label class="bulk-row" data-group="${p.category}" hidden>${pic(i)}<b>${p.name}</b><input maxlength="50" data-qty="${i}" aria-label="Quantity of ${p.name}" placeholder="Qty + unit"></label>`).join('')}</div>
 <div class="bulk-footer"><span id="bulkCount" role="status"></span>${btn('bulkAdd','Add to enquiry '+arrow)}${pasteLink}</div></section>`;
 $('.bulk-grid').addEventListener('input',updateBulk);
 $('.v3 .hero .cta').insertAdjacentHTML('beforeend','<a class="inline" href="#quick">Quick order '+down+'</a>');
 chooseGroup('whole');updateBulk()
}
function chooseGroup(group){
 $$('.bulk .switches button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='bulk:'+group));
 $$('.bulk-row').forEach(el=>el.hidden=el.dataset.group!==group)
}
function updateBulk(){
 const items=$$('[data-qty]').filter(el=>el.value.trim());
 $('#bulkCount').textContent=items.length?items.length+' selected · Quantities replace earlier amounts for these items.':'Include units, for example 250 kg or 10 cases.';
 return items
}
function importBulk(){
 const items=updateBulk();
 if(!items.length){$('#bulkCount').textContent='Enter at least one quantity.';$('.bulk-row:not([hidden]) input').focus();return}
 items.forEach(el=>{const i=+el.dataset.qty;add(i);basket.get(i).qty=el.value.trim();el.value=''});
 updateBulk();brief()
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('button[data-act]');
 if(!target)return;
 const [act,param]=target.dataset.act.split(':');
 switch(act){
 case 'gst':
  try{await navigator.clipboard.writeText(B.gst);notifyBuyer('GSTIN copied · '+B.gst)}
  catch{const range=document.createRange();range.selectNodeContents(target);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);notifyBuyer('GSTIN selected. Use Copy to keep it.')}
  break;
 case 'undo':if(removed){basket.set(removed[0],removed[1]);removed=null;renderEntries();$('#notice').textContent=''}break;
 case 'continue':saveProduct(+param);choose(category,query);break;
 case 'blend':chooseBlend(+param);break;
 case 'guide':category=P[+param].category;query='';detail(+param);break;
 case 'plant':choosePart(+param);break;
 case 'bulk':chooseGroup(param);break;
 case 'bulkAdd':importBulk();break;
 }
});
document.addEventListener('focusin',e=>{if(e.target.matches('input,textarea,select'))document.body.classList.add('typing')});
document.addEventListener('focusout',()=>document.body.classList.remove('typing'));
renderEntries();
