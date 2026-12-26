let rawList='',proposed=[];
function normal(s){return s.trim().toLowerCase().replace(/chil{1,2}(ies|y|i|is)/g,'chilli').replace(/[^a-z0-9]+/g,' ').trim()}
function parseRows(text){
 return text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{
 const qty=line.match(/\d[\d,.]*\s*(kg|kilograms?|mt|tonnes?|tons?|g|packs?|bags?|cases?|cartons?|units?)\b/i);
 const name=normal((qty?line.replace(qty[0],''):line).replace(/^\s*\d+[.)]\s*/,''));
 const found=P.findIndex((p,i)=>normal(p.name)===name||(aliases[i]||[]).some(a=>normal(a)===name));
 return {line,qty:qty?.[0]||'',id:found}
 })
}
function paste(){
 sheet('Paste a product list',`<p>Use one line per product or paste two columns from a spreadsheet. Common names such as jeera and haldi work too. Check the matches before adding them.</p><label>Product list<textarea id="paste" maxlength="6000" rows="8" placeholder="Cumin seeds 250 kg&#10;Basmati rice 2 MT">${esc(rawList)}</textarea></label><div class="cta">${btn('parse','Check matches '+arrow)}${btn('example','Try an example','inline')}</div>`);
}
function matches(){
 sheet('Check your list',`<p>Match each line, keep it as a custom item or explicitly skip it. Existing enquiry items are kept unchanged. Combine duplicate quantities in the next step.</p><div id="pairs">${proposed.map((r,j)=>`<div class="match"><strong>${esc(r.line)}</strong><select aria-label="Product for line ${j+1}"><option value="-1">Choose a match</option><option value="-2">Keep as other product</option><option value="-3">Skip this line</option>${P.map((p,i)=>`<option value="${i}" ${r.id===i?'selected':''}>${p.name}${basket.has(i)?' (already in list)':''}</option>`).join('')}</select><input aria-label="Quantity for line ${j+1}" maxlength="50" value="${esc(r.qty)}" placeholder="Qty and unit"></div>`).join('')}</div><div class="cta">${btn('confirmrows','Add selected '+arrow)}${btn('paste','Edit list','inline')}</div>`,true)
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button');
 if(!target)return;
 switch(target.dataset.act){
 case 'paste':paste();break;
 case 'example':$('#paste').value='Cumin seeds 250 kg\nBasmati rice 2 MT\nBlack pepper 100 kg';break;
 case 'parse':
 rawList=$('#paste').value;proposed=parseRows(rawList);
 if(!proposed.length||proposed.length>32){$('#status').textContent='Enter between 1 and 32 product lines.';break}
 matches();break;
 case 'confirmrows':{
 const rows=$$('.match').map((el,j)=>[+el.querySelector('select').value,el.querySelector('input').value.trim(),j]);
 if(rows.some(([id])=>id===-1)){$('#status').textContent='Choose what to do with each unmatched line.';return}
 const chosen=rows.filter(([id])=>id!==-3);
 if(!chosen.length){$('#status').textContent='Select a matching product first.';break}
 const known=chosen.filter(([id])=>id>=0);
 if(new Set(known.map(([id])=>id)).size!==known.length){
 $('#status').textContent='Choose each product once. Combine the quantities or skip the duplicate.';break}
 for(const [id,qty,j] of chosen){if(id===-2){const n=custom--;add(n);basket.set(n,{name:proposed[j].line.replace(proposed[j].qty,'').trim().slice(0,100),qty,spec:''})}else if(!basket.has(id)){add(id);basket.get(id).qty=qty}}
 rawList='';proposed=[];brief();break
 }
 }
});
