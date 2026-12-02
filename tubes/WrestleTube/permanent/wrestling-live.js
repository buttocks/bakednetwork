this[CHANNEL.name]||(this[CHANNEL.name]={}),this[CHANNEL.name].branding||(this[CHANNEL.name].branding=$(".navbar-brand").html("").css({"background-image":'url("https://i.imgur.com/E2r6gvt.png")',"background-size":"96%","min-width":"150px","background-repeat":"no-repeat","background-position":"center center"})),this[CHANNEL.name].favicon||(this[CHANNEL.name].favicon=$("<link/>").prop("id","favicon").attr("rel","shortcut icon").attr("type","image/png").attr("sizes","64x64").attr("href","https://i.imgur.com/r47qL1x.png").appendTo("head"));
$("#navbar-autohide").remove(),$("#navbar-autohide").length||$("<style>").prop("id","navbar-autohide").attr("type","text/css").appendTo("head").text("@media screen and (min-width: 1024px){    nav.navbar:not(:hover) { opacity: 0.15; transition: opacity .5s ease-out;}    nav.navbar:hover { opacity: 1.00; transition: opacity .3s ease-out;}}"),setInterval(function(){USEROPTS.sort_rank=1,USEROPTS.sort_afk=1,USEROPTS.layout="fluid"},1e3),USEROPTS.qbtn_hide="true",$("#showchansettings").text("Mod Menu"),$(".server-msg-reconnect").text("Welcome to WrestleTube! Please add wrestling related videos to the playlist!"),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showsearch").text("Search"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros");

/* BEGIN TEMPORARY SHARED EMBIGGEN FIX */
/* Temporary classic Embiggen compatibility fix. Keep the native button.
   Wait for the Bootstrap modal's complete hide lifecycle before reopening.
   Remove when the upstream one-shot handler is fixed. */
(function(w,d){
 'use strict';
 if(w.BakedEmbiggenLifecycleFix||!w.jQuery||!w.CHANNEL)return;
 const $=w.jQuery,ns='.bakedEmbiggenLifecycle';
 let original=null,uses=0,closes=0,pending=false,bound=null,watch=null,timer=null,shown=false;
 const button=()=>d.querySelector('#leftcontrols #ugh');
 const modal=()=>d.getElementById('emotelist');
 const visible=m=>!!m&&getComputedStyle(m).display!=='none';
 function restore(){
  if(!original)return;
  const s=original;original=null;
  if(s.dialog.isConnected){
   s.dialog.classList.toggle('modal-dialog-nonfluid',s.nonfluid);
   s.dialog.classList.toggle('modal-dialog-fluid',s.fluid);
  }
  s.list.cols=s.cols;s.list.itemsPerPage=s.items;
 }
 function finish(){
  if(!original)return;
  clearTimeout(timer);timer=null;shown=false;restore();closes++;
  if(pending){pending=false;setTimeout(()=>{const b=button();if(b&&!visible(modal()))b.click()},0)}
 }
 function scheduleFallback(){
  clearTimeout(timer);
  // Some legacy modal handlers do not dispatch a bubbling hidden event.
  // Only use the fallback when the dialog AND its backdrop have gone.
  timer=setTimeout(()=>{if(!original)return;if(!visible(modal())&&!d.querySelector('.modal-backdrop')&&!d.body.classList.contains('modal-open'))finish();else scheduleFallback()},180);
 }
 function bind(m){
  if(bound===m)return;
  if(bound)$(bound).off(ns);
  watch?.disconnect();bound=m;
  $(m).on('hidden.bs.modal'+ns,finish).on('shown.bs.modal'+ns,function(){if(!original)return;shown=true;if(!m.contains(d.activeElement))m.focus({preventScroll:true})});
  watch=new MutationObserver(()=>{if(original&&!visible(m))scheduleFallback()});
  watch.observe(m,{attributes:true,attributeFilter:['class','style','aria-hidden']});
 }
 function click(e){
  const btn=e.target?.closest?.('#leftcontrols #ugh');
  if(!btn||btn!==button())return;
  const m=modal(),dialog=m?.querySelector('.modal-dialog'),normal=d.getElementById('emotelistbtn'),list=w.EMOTELIST;
  if(!m||!dialog||!normal||!list||typeof list.cols!=='number'||typeof list.itemsPerPage!=='number')return;
  const events=typeof $._data==='function'?$._data(btn,'events'):null;
  const handlers=(events?.click||[]).map(x=>String(x.handler||''));
  if(!handlers.some(s=>/\.remove\s*\(/.test(s)&&/emotelist|EMOTELIST|embiggen/i.test(s)))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(original){if(!m.classList.contains('in')&&!m.classList.contains('show'))pending=true;return}
  if(visible(m))return;
  bind(m);
  original={dialog,nonfluid:dialog.classList.contains('modal-dialog-nonfluid'),fluid:dialog.classList.contains('modal-dialog-fluid'),list,cols:list.cols,items:list.itemsPerPage};
  dialog.classList.remove('modal-dialog-nonfluid');dialog.classList.add('modal-dialog-fluid');
  list.cols=10;list.itemsPerPage=80;uses++;shown=false;
  $(normal).trigger('click');
 }
 d.addEventListener('click',click,true);
 w.BakedEmbiggenLifecycleFix={version:'1.0.3',get shown(){return shown},get uses(){return uses},get closes(){return closes},get busy(){return !!original},dispose(){pending=false;clearTimeout(timer);watch?.disconnect();if(bound)$(bound).off(ns);restore();d.removeEventListener('click',click,true);delete w.BakedEmbiggenLifecycleFix}};
})(window,document);
/* END TEMPORARY SHARED EMBIGGEN FIX */

/* Exclusive native MOTD dropdowns. Preserve existing content and layout. */
(function(){
 "use strict";
 if(!/^\/(?:tv|r)\/wrestling[2-5]?\/?$/i.test(location.pathname)||window.__wtExclusiveMotd)return;
 window.__wtExclusiveMotd=true;
 const selector="#motd .wts-bar,#motd .wt-info-bar";
 function closeOthers(detail){
  if(!detail.open||!detail.parentElement?.matches(selector))return;
  for(const sibling of detail.parentElement.children)if(sibling!==detail&&sibling.matches("details[open]"))sibling.open=false;
 }
 document.addEventListener("toggle",e=>{if(e.target instanceof HTMLDetailsElement)closeOthers(e.target)},true);
})();
