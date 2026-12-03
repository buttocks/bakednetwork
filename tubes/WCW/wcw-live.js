((i,t)=>{if(/^\/(tv|r)\//i.test(i.location.pathname)&&!i.__wcwTubeRunning){i.__wcwTubeRunning=!0;let e=0;function n(){(()=>{if(i.jQuery&&i.CLIENT&&i.CHANNEL&&i.USEROPTS&&t.querySelector("nav.navbar")&&t.getElementById("chatwrap")&&t.getElementById("videocontrols")){i.__wcwCinemaCss="/* Cinema Chat Mode */\nbody.cinemachat #motdwrap     { display: none; }\nbody.cinemachat #queue        { display: none; }\nbody.cinemachat #footer       { display: none; }\nbody.cinemachat #currenttitle { display: none; }\nbody.cinemachat .toggle-label { display: none; }\nbody.cinemachat .dropLabel    { display: none; }\nbody.cinemachat #videowrap-header { display: none; }\n\n#cinemasizeinc,\n#cinemasizedec,\n#cinematoggle {\n    position: fixed !important;\n    top: 0 !important;\n    font-size: 16px !important;\n    padding: 1px 5px !important;\n    border: 2px solid rgba(255,255,255,0.5) !important;\n    z-index:3000;\n    cursor:pointer;\n}\n\n#cinematoggle  { right: 2px; }\n#cinemasizeinc { right: 31px; }\n#cinemasizedec { right: 60px; }\n\nbody.cinemachat #cinematoggle {\n    text-shadow: 0 0 3px white;\n}\n\nbody.cinemachat.synchtube #cinematoggle {\n    right: calc(%WIDTH% + 2px);\n}\n\nbody.cinemachat #chatwrap {\n    position:fixed !important;\n    top:0 !important;\n    padding:0px !important;\n    width: %WIDTH% !important;\n    height:100% !important;\n    z-index:3001 !important;\n    background-color:#222222 !important;\n}\nbody.cinemachat:not(.synchtube) #chatwrap { left:0 !important; }\nbody.cinemachat.synchtube #chatwrap { right:0 !important; }\n\nbody.cinemachat #chatwrap #messagebuffer,\nbody.cinemachat #chatwrap #userlist {\n    height: calc(100% - 59px) !important;\n}\n\nbody.cinemachat #chatline {\n    width:calc(100% - 1px) !important;\n    position: relative !important;\n}\nbody.cinemachat:not(.synchtube) #chatline { left: 0px !important; }\nbody.cinemachat.synchtube #chatline { right: 0px !important; }\n\n\n\nbody.cinemachat #videowrap .embed-responsive {\n    height:100% !important;\n    width: 100% !important;\n    top: 0 !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap .embed-responsive { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap .embed-responsive { left: 0 !important; }\n\nbody.cinemachat #videowrap {\n    position: fixed !important;\n    top: 0 !important;\n    padding:0 !important;\n    z-index: 3000 !important;\n    background-color:black;\n    height:100% !important;\n    width: calc(100% - %WIDTH%) !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap { left: 0 !important; }\n\n\nbody.cinemachat #pmbar {\n    width: calc(100% - %WIDTH%) !important;\n    bottom: 42px;\n}\nbody.cinemachat:not(.synchtube) #pmbar { left: %WIDTH%; }\n\n\n\n\nbody.cinemachat #pmbar .panel-heading {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat #pmbar .panel {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat .pm-panel:hover {\n    border-color: #bbb;\n}\nbody.cinemachat #pmbar .panel:hover {\n    opacity: 0.9;\n    background-color: rgba(0,0,0,0.77);\n}\n\n/* Active poll atop the video  */\nbody.cinemachat #pollwrap div.active:not(.dismissed) {\n    position:fixed !important;\n    top:  12px !important;\n    z-index:9999 !important;\n    min-width: 400px;\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.77);\n}\n\nbody.cinemachat:not(.synchtube) #pollwrap div.active:not(.dismissed) {\n    left: calc(%WIDTH% + 32px) !important;\n}\nbody.cinemachat.synchtube #pollwrap div.active:not(.dismissed) {\n    left: 32px !important;\n}\n\nbody:not(.cinemachat) #pollwrap .dismiss {\n    display: none;\n}\n\nbody.cinemachat.cinema-nopoll #pollwrap {\n    display: none!important;\n}\n",!function(){this[CHANNEL.name]||(this[CHANNEL.name]={}),this[CHANNEL.name].branding||(this[CHANNEL.name].branding=$(".navbar-brand").html('<b class="wcw-navbar-logo">WCW</b>').css({"background-image":"none","min-width":"88px"})),this[CHANNEL.name].favicon||(this[CHANNEL.name].favicon=$("<link>").attr({rel:"shortcut icon",type:"image/svg+xml",href:"https://upload.wikimedia.org/wikipedia/commons/3/3a/WCW_%281988-1999%29_Logo.svg"}).appendTo("head")),void 0/* legacy loader retired */,USEROPTS.sort_rank=1,USEROPTS.sort_afk=1,USEROPTS.qbtn_hide="true",$(".server-msg-reconnect").text("Welcome to WCW Tube! Keep the playlist wrestling-related."),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros")}.call(i);let o=t.querySelector("nav.navbar");if(!t.getElementById("wcw-banner")){let s=t.createElement("div");function e(){var e,t,n;s.isConnected&&o.isConnected&&(n=o.getBoundingClientRect(),e=s.getBoundingClientRect(),!(n.left<e.right&&n.right>e.left)||n.bottom<=e.top+2||n.top>=e.bottom||(t=parseFloat(i.getComputedStyle(s).marginTop)||7,0<(n=Math.ceil(n.bottom-e.top+9))&&s.style.setProperty("margin-top",t+n+"px")))}s.id="wcw-banner",s.innerHTML='<img class="wcw-mark" src="https://upload.wikimedia.org/wikipedia/commons/3/3a/WCW_%281988-1999%29_Logo.svg" alt="WCW" decoding="async"><div class="wcw-broadcast-text"><strong>WORLD CHAMPIONSHIP WRESTLING</strong><small>MONDAY NITRO · THUNDER · SATURDAY NIGHT</small></div><img class="wcw-watermark" src="https://upload.wikimedia.org/wikipedia/commons/8/82/WCW_%281999-2001%29_Logo.svg" alt="" decoding="async" loading="lazy">',o.insertAdjacentElement("afterend",s),i.requestAnimationFrame(e),i.setTimeout(e,350)}return 1}})()||++e<=48&&i.setTimeout(n,250)}"loading"===t.readyState?t.addEventListener("DOMContentLoaded",n,{once:!0}):n()}})(window,document);
;
(function(){
 if(!/^\/(?:tv|r)\/WCW\/?$/i.test(location.pathname)||window.__wcwInlineRules)return;
 window.__wcwInlineRules=true;
 let original=null,pending=false;
 function sync(){pending=false;const banner=document.querySelector('#wcw-banner'),source=document.querySelector('#motd .wcw-house-rules');if(!banner||!source)return;let menu=banner.querySelector('#wcw-inline-rules');if(menu&&source===original)return;const open=!!menu?.open;menu?.remove();menu=source.cloneNode(true);menu.id='wcw-inline-rules';menu.open=open;banner.append(menu);original=source}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
 function start(){sync();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#wcw-banner,#motd,.wcw-house-rules')||n.querySelector?.('#wcw-banner,#motd,.wcw-house-rules')))))schedule()}).observe(document.body,{childList:true,subtree:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
;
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
