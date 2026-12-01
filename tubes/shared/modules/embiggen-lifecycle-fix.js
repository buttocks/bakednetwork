/* Temporary compatibility fix for Baked classic's one-shot Embiggen control.
   Retain the native handler; restore only when native code removes the control.
   Remove this module when the upstream fix is available. */
(function(w,d){
 'use strict';
 if(w.BakedEmbiggenLifecycleFix||!w.jQuery||!w.CHANNEL)return;
 const $=w.jQuery;
 let saved=null,anchor=null,parent=null,next=null;
 let restored=0;
 const find=()=>d.querySelector('#leftcontrols #ugh');
 const modal=()=>d.getElementById('emotelist');
 const active=()=>{const m=modal();return !!m&&(m.classList.contains('in')||m.classList.contains('show')||m.getAttribute('aria-hidden')==='false'&&getComputedStyle(m).display!=='none')};
 function capture(e){
  const btn=e.target?.closest?.('#leftcontrols #ugh');
  if(!btn||btn!==find()||active())return;
  // jQuery.remove() discards its events, so capture a deep event-preserving
  // clone before the native click handler executes.
  saved=$(btn).clone(true,true);
  parent=btn.parentElement;next=btn.nextSibling;anchor=btn.previousElementSibling;
 }
 function restore(){
  if(!saved||active())return;
  if(find()){saved=null;return;} // native fixed: leave its control alone
  const container=d.getElementById('leftcontrols');
  if(!container)return;
  const node=saved[0];
  if(parent===container&&next?.parentNode===container)container.insertBefore(node,next);
  else if(anchor?.parentNode===container)anchor.after(node);
  else if(d.getElementById('emotelistbtn')?.parentNode===container)d.getElementById('emotelistbtn').after(node);
  else container.appendChild(node);
  saved=null;restored++;
 }
 d.addEventListener('click',capture,true);
 $(d).on('hidden.bs.modal.bakedEmbiggenLifecycle','#emotelist',function(){restore()});
 w.BakedEmbiggenLifecycleFix={version:'1.0.0',get restored(){return restored},dispose(){d.removeEventListener('click',capture,true);$(d).off('.bakedEmbiggenLifecycle');saved=null;delete w.BakedEmbiggenLifecycleFix}};
})(window,document);
