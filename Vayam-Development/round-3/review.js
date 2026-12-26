'use strict';
(()=>{
 const pick=document.querySelector('#fav'),comment=document.querySelector('#why'),result=document.querySelector('#feedback');
 for(const [id,title] of designs)pick.add(new Option(id+' · '+title,id));
 const msg=()=>{const item=designs.find(([id])=>id===pick.value);
 return item?'My pick for Vayam is '+item[0]+' — '+item[1]+'.'+(comment.value.trim()?'\n'+comment.value.trim():''):''};
 const reset=()=>{result.textContent='';document.querySelector('#plainReply')?.remove()};
 pick.onchange=comment.oninput=reset;
 document.querySelector('#copy').onclick=async()=>{
  reset();const reply=msg();
  if(!reply){result.textContent='Choose your favourite design first.';pick.focus();return}
  try{await navigator.clipboard.writeText(reply);result.textContent='Copied. Paste your reply in your chat.'}
  catch{const box=document.createElement('textarea');box.readOnly=true;box.value=reply;box.id='plainReply';box.setAttribute('aria-label','Your reply');box.rows=4;
   document.querySelector('.reply').append(box);box.select();result.textContent='Select Copy, then paste it in your chat.'}
 };
})();
