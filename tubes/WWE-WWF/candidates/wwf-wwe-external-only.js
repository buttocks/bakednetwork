((f,y)=>{if((f.location.pathname.startsWith("/tv/")||f.location.pathname.startsWith("/r/"))&&"2.4"!==f.__wwfWweVisualVersion){f.__wwfWweEnginePortStarted=!0;let b="wwf-wwe-era:"+f.location.pathname.toLowerCase(),v="wwf-wwe-logos:"+f.location.pathname.toLowerCase(),g={wwwf:{label:"WWWF · CLASSIC",years:"1963–1979"},golden:{label:"WWF · GOLDEN",years:"1982–1993"},newgen:{label:"WWF · NEW GENERATION",years:"1993–1997"},attitude:{label:"WWF · ATTITUDE",years:"1997–2002"},modern:{label:"WWE · MODERN",years:"2002–NOW"}},e=0;function t(){if(f.jQuery&&f.CHANNEL&&f.CLIENT&&f.USEROPTS&&y.querySelector("nav.navbar")&&y.querySelector("#chatwrap")&&y.querySelector("#videocontrols")){if(f.__wwfWweEnginePortMounted||(f.__wwfWweEnginePortMounted=!0,f.__wwfWweCinemaCss="/* Cinema Chat Mode */\nbody.cinemachat #motdwrap     { display: none; }\nbody.cinemachat #queue        { display: none; }\nbody.cinemachat #footer       { display: none; }\nbody.cinemachat #currenttitle { display: none; }\nbody.cinemachat .toggle-label { display: none; }\nbody.cinemachat .dropLabel    { display: none; }\nbody.cinemachat #videowrap-header { display: none; }\n\n#cinemasizeinc,\n#cinemasizedec,\n#cinematoggle {\n    position: fixed !important;\n    top: 0 !important;\n    font-size: 16px !important;\n    padding: 1px 5px !important;\n    border: 2px solid rgba(255,255,255,0.5) !important;\n    z-index:3000;\n    cursor:pointer;\n}\n\n#cinematoggle  { right: 2px; }\n#cinemasizeinc { right: 31px; }\n#cinemasizedec { right: 60px; }\n\nbody.cinemachat #cinematoggle {\n    text-shadow: 0 0 3px white;\n}\n\nbody.cinemachat.synchtube #cinematoggle {\n    right: calc(%WIDTH% + 2px);\n}\n\nbody.cinemachat #chatwrap {\n    position:fixed !important;\n    top:0 !important;\n    padding:0px !important;\n    width: %WIDTH% !important;\n    height:100% !important;\n    z-index:3001 !important;\n    background-color:#222222 !important;\n}\nbody.cinemachat:not(.synchtube) #chatwrap { left:0 !important; }\nbody.cinemachat.synchtube #chatwrap { right:0 !important; }\n\nbody.cinemachat #chatwrap #messagebuffer,\nbody.cinemachat #chatwrap #userlist {\n    height: calc(100% - 59px) !important;\n}\n\nbody.cinemachat #chatline {\n    width:calc(100% - 1px) !important;\n    position: relative !important;\n}\nbody.cinemachat:not(.synchtube) #chatline { left: 0px !important; }\nbody.cinemachat.synchtube #chatline { right: 0px !important; }\n\n\n\nbody.cinemachat #videowrap .embed-responsive {\n    height:100% !important;\n    width: 100% !important;\n    top: 0 !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap .embed-responsive { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap .embed-responsive { left: 0 !important; }\n\nbody.cinemachat #videowrap {\n    position: fixed !important;\n    top: 0 !important;\n    padding:0 !important;\n    z-index: 3000 !important;\n    background-color:black;\n    height:100% !important;\n    width: calc(100% - %WIDTH%) !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap { left: 0 !important; }\n\n\nbody.cinemachat #pmbar {\n    width: calc(100% - %WIDTH%) !important;\n    bottom: 42px;\n}\nbody.cinemachat:not(.synchtube) #pmbar { left: %WIDTH%; }\n\n\n\n\nbody.cinemachat #pmbar .panel-heading {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat #pmbar .panel {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat .pm-panel:hover {\n    border-color: #bbb;\n}\nbody.cinemachat #pmbar .panel:hover {\n    opacity: 0.9;\n    background-color: rgba(0,0,0,0.77);\n}\n\n/* Active poll atop the video  */\nbody.cinemachat #pollwrap div.active:not(.dismissed) {\n    position:fixed !important;\n    top:  12px !important;\n    z-index:9999 !important;\n    min-width: 400px;\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.77);\n}\n\nbody.cinemachat:not(.synchtube) #pollwrap div.active:not(.dismissed) {\n    left: calc(%WIDTH% + 32px) !important;\n}\nbody.cinemachat.synchtube #pollwrap div.active:not(.dismissed) {\n    left: 32px !important;\n}\n\nbody:not(.cinemachat) #pollwrap .dismiss {\n    display: none;\n}\n\nbody.cinemachat.cinema-nopoll #pollwrap {\n    display: none!important;\n}\n",function(){this[CHANNEL.name]||(this[CHANNEL.name]={}),$(".navbar-brand").css({"background-image":"none","min-width":"0"}).html('<strong class="wwf-nav-brand">WWF <span>/</span> WWE</strong>'),void 0/* legacy loader retired */,USEROPTS.sort_rank=1,USEROPTS.sort_afk=1,USEROPTS.qbtn_hide="true",$(".server-msg-reconnect").text("Welcome to WWF / WWE! Please add wrestling-related videos."),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros")}.call(f)),"2.4"!==f.__wwfWweVisualVersion){var d=y.querySelector("nav.navbar");if(d){y.querySelectorAll("#wwf-era-strip, #wwf-era-picker").forEach(e=>e.remove());var c=y.createElement("li"),u=(c.id="wwf-era-picker",c.innerHTML='<label for="wwf-era-select">ERA</label><select id="wwf-era-select" aria-label="Wrestling era theme"><option value="wwwf">WWWF · CLASSIC</option><option value="golden">WWF · GOLDEN</option><option value="newgen">WWF · NEW GENERATION</option><option value="attitude">WWF · ATTITUDE</option><option value="modern">WWE · MODERN</option></select><button type="button" id="wwf-logo-switch" title="Toggle background logos">★ LOGOS</button>',d.querySelector("ul.navbar-nav")||d.querySelector("ul.nav"));(u||d).appendChild(c);let s=y.createElement("div"),n=(s.id="wwf-era-strip",s.innerHTML='\n<section class="wwf-restored-hero" aria-label="WWF and WWE Ringside broadcast">\n  <div class="wwf-restored-marks" aria-hidden="true">\n    <img class="wwf-restored-mark-classic" src="https://upload.wikimedia.org/wikipedia/commons/6/68/World_Wrestling_Federation_block_logo.svg" alt="" decoding="async">\n    <img class="wwf-restored-mark-modern" src="https://upload.wikimedia.org/wikipedia/commons/d/df/WWE_white_logo.svg" alt="" decoding="async">\n  </div>\n  <div class="wwf-restored-identity">\n    <div class="wwf-restored-overline">BAKED.LIVE // RINGSIDE BROADCAST</div>\n    <div class="wwf-restored-brand"><span class="wwf-restored-wwf">WWF</span><span class="wwf-restored-slash">/</span><span class="wwf-restored-wwe">WWE</span><span class="wwf-restored-tv">TV</span></div>\n    <div class="wwf-restored-tagline">THE GOLDEN ERA. THE ATTITUDE ERA. THE NEW ERA.</div>\n  </div>\n\n  <div class="wwf-feature-logo" aria-label="Selected wrestling era logo">\n    <span class="wwf-feature-fallback" id="wwf-feature-fallback">WWF</span>\n    <img id="wwf-feature-image" src="https://prowrestlingstories.com/wp-content/uploads/2019/09/WWF-Attitude-Era-Scratch-Logo.jpg" alt="WWF Attitude era logo" decoding="async">\n  </div>\n  <div class="wwf-restored-onair" role="status"><span class="wwf-live-dot"></span><span id="wwf-live-state">STANDBY</span><small id="wwf-live-users">RINGSIDE</small></div>\n</section>\n<div class="wwf-restored-now"><strong>NOW SHOWING</strong><span id="wwf-restored-track">The next main event is being lined up…</span></div>\n<div class="wwf-restored-wire"><strong>RINGSIDE WIRE</strong><span>THEN · NOW · FOREVER · TOGETHER</span><b id="wwf-era-title">WWF · ATTITUDE</b><small id="wwf-era-years">1997–2002</small><span id="wwf-build-label" class="wwf-build-label" title="WWF/WWE theme build">v2.4</span></div>\n',d.insertAdjacentElement("afterend",s),y.body.dataset.wwfVisualVersion="2.4",f.__wwfWweVisualVersion="2.3",y.getElementById("wwf-era-select")),t=y.getElementById("wwf-logo-switch"),o=s.querySelector("#wwf-feature-image"),i=s.querySelector("#wwf-feature-fallback"),a={wwwf:{url:"https://loodibee.com/wp-content/uploads/World-Wide-Wrestling-Federation-WWWF-Logo-1971-1979.png",alt:"WWWF globe logo"},golden:{url:"https://loodibee.com/wp-content/uploads/World-Wrestling-Federation-WWF-Logo-1985-1998-3D.png",alt:"Classic 1980s WWF gold blue 3D logo"},newgen:{url:"https://upload.wikimedia.org/wikipedia/commons/7/7f/WWF_New_Gen_Logo.svg",alt:"WWF New Generation logo"},attitude:{url:"https://prowrestlingstories.com/wp-content/uploads/2019/09/WWF-Attitude-Era-Scratch-Logo.jpg",alt:"WWF Attitude Era scratch logo"},modern:{url:"https://upload.wikimedia.org/wikipedia/commons/d/df/WWE_white_logo.svg",alt:"Modern white WWE logo"}},e=(o.addEventListener("error",()=>{o.hidden=!0,i.hidden=!1}),o.addEventListener("load",()=>{o.hidden=!1,i.hidden=!0}),"attitude"),r=!0;try{var h=f.localStorage.getItem(b);g[h]&&(e=h),r="off"!==f.localStorage.getItem(v)}catch(e){}n.addEventListener("change",()=>w(n.value)),t.addEventListener("click",()=>p(y.body.classList.contains("wwf-logos-off"))),w(e),p(r),m();let l=f.setInterval(()=>{m()||f.clearInterval(l)},8e3);function w(e){e=g[e]?e:"attitude",y.body.dataset.wwfEra=e,n.value=e,y.getElementById("wwf-era-title").textContent=g[e].label,y.getElementById("wwf-era-years").textContent=g[e].years;var t=a[e];t&&(i.textContent="wwwf"===e?"WWWF":"modern"===e?"WWE":"WWF",i.hidden=!0,o.hidden=!1,o.alt=t.alt,o.getAttribute("src")!==t.url&&(o.src=t.url),o.complete)&&0===o.naturalWidth&&(o.hidden=!0,i.hidden=!1);try{f.localStorage.setItem(b,e)}catch(e){}}function p(e){y.body.classList.toggle("wwf-logos-off",!e),t.textContent=e?"★ LOGOS":"☆ LOGOS",t.setAttribute("aria-pressed",String(e));try{f.localStorage.setItem(v,e?"on":"off")}catch(e){}}function m(){var e,t,n;if(s.isConnected)return e=[y.getElementById("currenttitle")?.textContent,y.querySelector("#queue .queue_entry.queue_active .qe_title")?.textContent,y.querySelector("#queue .queue_active .qe_title")?.textContent].map(e=>(e||"").replace(/^\s*(?:currently playing|now playing)\s*:?\s*/i,"").trim()).find(e=>e&&!/^(?:no video|nothing playing|loading\.{0,3})$/i.test(e))||"",t=s.querySelector("#wwf-restored-track"),n=s.querySelector("#wwf-live-state"),t&&t.textContent!==(e||"The next main event is being lined up…")&&(t.textContent=e||"The next main event is being lined up…"),n&&(n.textContent=e?"ON AIR":"STANDBY"),s.classList.toggle("wwf-is-live",!!e),t=y.getElementById("usercount")?.textContent?.trim(),(n=s.querySelector("#wwf-live-users"))&&(n.textContent=t?t+" RINGSIDE":"RINGSIDE"),1}}}return 1}}function n(){t()||(++e<=48?f.setTimeout(n,250):console.warn("[WWF/WWE] Channel controls unavailable; port did not start."))}"loading"===y.readyState?y.addEventListener("DOMContentLoaded",n,{once:!0}):n()}})(window,document);
;
/* WWF-WWE: place the native rules in the arena now-showing row. */
(function(){
 if(!/^\/(?:tv|r)\/WWF-WWE\/?$/i.test(location.pathname)||window.__wwfInlineRules)return;
 window.__wwfInlineRules=true;
 let original=null,pending=false;
 function sync(){
  pending=false;
  const row=document.querySelector('#wwf-era-strip .wwf-restored-now'),source=document.querySelector('#motd .wwf-house-rules');
  if(!row||!source)return;
  let menu=row.querySelector('#wwf-inline-rules');
  if(menu&&source===original)return;
  const wasOpen=!!menu?.open;menu?.remove();
  let title=row.querySelector('.wwf-now-title');
  if(!title){const strong=row.querySelector(':scope>strong'),song=row.querySelector(':scope>#wwf-restored-track');if(!strong||!song)return;title=document.createElement('div');title.className='wwf-now-title';row.prepend(title);title.append(strong,song)}
  menu=source.cloneNode(true);menu.id='wwf-inline-rules';menu.open=wasOpen;row.append(menu);original=source;
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
 function start(){sync();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#wwf-era-strip,#motd,.wwf-house-rules,.wwf-house-bar,.wwf-restored-now')||n.querySelector?.('#wwf-era-strip,#motd,.wwf-house-rules')))))schedule()}).observe(document.body,{childList:true,subtree:true})}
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
