/* Temporary compatibility fix for the classic one-shot Embiggen control.
   Keep the existing button and normal emote modal; no duplicate controls.
   Remove when Baked fixes the native handler. */
(function(w,d){
 'use strict';
 if(w.BakedEmbiggenLifecycleFix||!w.jQuery||!w.CHANNEL)return;
 const $=w.jQuery;
 let original=null,uses=0;
 const button=()=>d.querySelector('#leftcontrols #ugh');
 const modal=()=>d.getElementById('emotelist');
 function restore(){
  if(!original)return;
  const s=original;original=null;
  if(s.dialog.isConnected){
   s.dialog.classList.toggle('modal-dialog-nonfluid',s.nonfluid);
   s.dialog.classList.toggle('modal-dialog-fluid',s.fluid);
  }
  if(s.list){s.list.cols=s.cols;s.list.itemsPerPage=s.items}
 }
 function click(e){
  const btn=e.target?.closest?.('#leftcontrols #ugh');
  if(!btn||btn!==button())return;
  const m=modal(),dialog=m?.querySelector('.modal-dialog'),normal=d.getElementById('emotelistbtn'),list=w.EMOTELIST;
  if(!m||!dialog||!normal||!list||typeof list.cols!=='number'||typeof list.itemsPerPage!=='number')return;
  if(m.classList.contains('in')||m.classList.contains('show'))return;
  // Only replace the inherited one-shot handler. If it is changed upstream,
  // leave the native behavior in charge.
  const events=typeof $._data==='function'?$._data(btn,'events'):null;
  const handlers=(events?.click||[]).map(x=>String(x.handler||''));
  if(!handlers.some(s=>/\.remove\s*\(/.test(s)&&/emotelist|EMOTELIST|embiggen/i.test(s)))return;
  e.preventDefault();e.stopImmediatePropagation();
  restore();
  original={dialog,nonfluid:dialog.classList.contains('modal-dialog-nonfluid'),fluid:dialog.classList.contains('modal-dialog-fluid'),list,cols:list.cols,items:list.itemsPerPage};
  dialog.classList.remove('modal-dialog-nonfluid');dialog.classList.add('modal-dialog-fluid');
  list.cols=10;list.itemsPerPage=80;
  uses++;
  $(normal).trigger('click');
 }
 d.addEventListener('click',click,true);
 $(d).on('hidden.bs.modal.bakedEmbiggenLifecycle','#emotelist',restore);
 w.BakedEmbiggenLifecycleFix={version:'1.0.1',get uses(){return uses},dispose(){restore();d.removeEventListener('click',click,true);$(d).off('.bakedEmbiggenLifecycle');delete w.BakedEmbiggenLifecycleFix}};
})(window,document);
