(()=>{function e(){if(!window.RetroWrestlingMergedV13&&document.body){window.RetroWrestlingMergedV13=!0,document.documentElement.dataset.rwMergedVersion="1.3.5";var e,t,a,s;o(),window.addEventListener("resize",o),"function"==typeof ResizeObserver&&(e=new ResizeObserver(o),t=document.querySelector("#messagebuffer"))&&e.observe(t),setInterval(o,1500),n(),setInterval(n,3e3);try{if((s=document.createElement("script")).src="https://buttocks.github.io/bakednetwork/tubes/shared/modules/PlaylistTools-Standalone.js?v=1.2-tools",s.onerror=()=>console.error("[RetroWrestling] Playlist Tools failed to load"),document.head.appendChild(s),(!window.RetroWrestlingArenaV1||!document.getElementById("rw-header"))&&(window.RetroWrestlingArenaV1=!0,/\/tv\/RetroWrestling\/?$/i.test(location.pathname))){let o=document.createElement("section"),i=(o.id="rw-header",o.setAttribute("aria-label","RetroWrestling arena controls"),o.innerHTML=`
  <div class="rw-headtop"><div><div class="rw-kicker">Baked.live presents · Ringside Network</div>
  <div class="rw-crown">★ RETRO WRESTLING ★</div><div class="rw-kicker">Classic matches · Vintage promos · Main event energy</div></div>
  <div class="rw-headright"><span class="rw-live"><span class="rw-dot"></span> ON AIR</span><div id="rw-viewers" style="margin-top:5px"></div></div></div>
  <div class="rw-now"><strong>NOW SHOWING</strong><span id="rw-song">Waiting for the next match card…</span></div>
  <div class="rw-controls"><a href="#videowrap" id="rw-watch">▣ Watch</a><a href="#chatwrap" id="rw-chat">✉ Chat</a>
  <a href="#queue" id="rw-queue">☷ Playlist</a><button id="rw-share" type="button">↗ Copy Channel Link</button>
  <button id="rw-bell" type="button">◉ Ring Bell</button>
  </div>
  <div id="rw-ticker">WELCOME TO THE ARENA · CLASSIC WRESTLING · THE MAIN EVENT STARTS HERE</div>`,document.querySelector("nav.navbar, .navbar")),r=(i?i.insertAdjacentElement("afterend",o):document.body.insertBefore(o,document.body.firstChild),document.createElement("div"));r.id="rw-nav-spacer",r.setAttribute("aria-hidden","true"),r.style.cssText="display:block;height:0;flex:none;pointer-events:none",o.before(r),l(),window.addEventListener("resize",l),"function"==typeof ResizeObserver&&(a=new ResizeObserver(l),i&&a.observe(i),a.observe(o)),setTimeout(l,500),setTimeout(l,2e3);let s=e=>o.querySelector("#rw-"+e),e=(s("share").addEventListener("click",async()=>{var t=location.origin+location.pathname;try{await navigator.clipboard.writeText(t),s("share").textContent="✓ Link Copied"}catch(e){window.prompt("Copy channel link:",t),s("share").textContent="↗ Copy Channel Link"}setTimeout(()=>s("share").textContent="↗ Copy Channel Link",2300)}),s("bell").addEventListener("click",()=>{try{var e=window.AudioContext||window.webkitAudioContext;if(e){let o=new e,i=o.currentTime;[480,610,790].forEach((e,t)=>{var s=o.createOscillator(),n=o.createGain();s.type="sine",s.frequency.setValueAtTime(e,i),n.gain.setValueAtTime(1e-4,i),n.gain.exponentialRampToValueAtTime(.07/(t+1),i+.015),n.gain.exponentialRampToValueAtTime(1e-4,i+1.6),s.connect(n),n.connect(o.destination),s.start(i),s.stop(i+1.7)}),setTimeout(()=>o.close().catch(()=>{}),2e3)}}catch(e){}}),["MAIN EVENT ENERGY • EVERY NIGHT","FROM THE TERRITORIES TO THE BIG ARENA","THE BELL RINGS • THE CROWD ROARS","OLD-SCHOOL WRESTLING • NO COMMERCIAL BREAKS"]),t=0,n="";function l(){var e,t,s,n;i&&o.isConnected&&(e=i.getBoundingClientRect(),s=o.getBoundingClientRect(),n=getComputedStyle(i).position,t=r.getBoundingClientRect().height,s=s.top+window.scrollY-t,n=("fixed"===n||"sticky"===n)&&0<e.height&&e.top<=2?Math.max(0,Math.ceil(e.bottom+8-s)):0,.5<Math.abs(t-n))&&(r.style.height=n+"px")}function c(){let e=document.querySelector("#currenttitle")?.textContent?.trim()||"";e=(e=(e=e&&!/nothing playing/i.test(e)?e:document.querySelector("#queue .queue_active .qe_title")?.textContent?.trim()||"").replace(/^currently playing\s*:?\s*/i,"").trim())||"Waiting for the next match card…",s("song").textContent=e,n=e;var t=document.querySelector("#usercount")?.textContent?.trim();s("viewers").textContent=t?t+" ringside":"RINGSIDE TV"}c(),setInterval(c,3e3),setInterval(()=>{s("ticker").textContent=e[t++%e.length]+" · "+n.toUpperCase().slice(0,110)},9e3)}}catch(e){console.error("[RetroWrestling] Arena startup:",e)}function n(){document.querySelectorAll(".server-msg-reconnect").forEach(function(e){/welcome to wrestletube/i.test(e.textContent||"")&&(e.textContent="Welcome to RetroWrestling! Enjoy the classics and add your favorite wrestling videos!")})}function o(){var e,t=document.querySelector("#userlist"),s=document.querySelector("#messagebuffer");t&&s&&t.getClientRects().length&&s.getClientRects().length&&(e=t.getBoundingClientRect(),s=s.getBoundingClientRect(),e.width<1||s.height<1||40<(s=Math.round(s.bottom-e.top))&&1<Math.abs(e.height-s)&&(t.style.setProperty("box-sizing","border-box","important"),t.style.setProperty("height",s+"px","important")))}setTimeout(function(){try{window.CHANNEL?.name&&window.CLIENT&&(window[window.CHANNEL.name]=window[window.CHANNEL.name]||{},{options:{designator:{prefix:"geek-",delay:9e4},playlist:Object.assign({},{collapse:false,inlineBlame:false,moveReporting:!0,quickQuality:!1,recentMedia:false,simpleLeader:!0,syncCheck:!0,thumbnails:false,timeEstimates:false,volumeControl:!1},{collapse:false,hidePlaylist:false,inlineBlame:false,thumbnails:false,timeEstimates:false,recentMedia:false},window.CyTube&&window.CyTube.playlist&&window.CyTube.playlist.nativeMarks?{markAlert:!1}:{}),userlist:{autoHider:false},various:{notepad:!0},whispers:{joins:!1,parts:!1}},modules:{settings:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_settings.min.js",done:!0},audio:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_audiolib.js",done:!0},privmsg:{active:0,rank:1,url:"https://resources.pink.horse/js/module_privmsg.min.js",done:!0},whispers:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_whispers.min.js",done:!0,cache:!1},userlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_userlist.min.js",done:!0},md5hash:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_md5.min.js",done:!0},designator:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_designator.min.js",done:!0},playlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_playlist.min.js",done:!0},notifier:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_alerts.min.js",done:!0},hotkeys:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_hotkeys.min.js",done:!0},various:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_various.min.js",done:!0},embedmedia:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_embedmedia.min.js",done:!0},chaticons:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_chaticons.min.js",done:!0},ci_library:{active:0,rank:-1,url:"https://resources.pink.horse/js/library_chaticons.min.js",done:!0,cache:!1},AvtrClient:{active:0,rank:-1,url:"https://resources.pink.horse/js/AvatarClient.min.js",done:!0},fancysheet:{active:0,rank:-1,url:"https://resources.pink.horse/js/custom_fancysheet.min.js",done:!0},time:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_time.min.js",done:!0},search:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_search.min.js",done:!0}},getScript:function(e,t,s=!0){return jQuery.ajax({url:e,cache:s,success:t,type:"GET",dataType:"script"})},initialize:function(){CLIENT.modules||(CLIENT.modules=this,window[CHANNEL.name].modulesOptions=this.options,console.info("[Baked modules]","Begin Loading."),this.index=Object.keys(this.modules),this.sequencerLoader(),this.cache=!1)},sequencerLoader:function(){if(this.state.prev&&(setTimeout(this.modules[this.state.prev].done,0),this.state.prev=""),this.state.pos>=this.index.length)return console.info("[Baked modules]","Loading Complete.");var e,t=this.index[this.state.pos];this.state.pos<this.index.length&&(this.modules[t].active?this.modules[t].rank<=CLIENT.rank?(console.info("[Baked modules]","Loading:",t),this.state.prev=t,this.state.pos++,e=(void 0===this.modules[t].cache?this:this.modules[t]).cache,this.getScript(this.modules[t].url,this.sequencerLoader.bind(this),e)):(0===this.modules[t].rank&&-1===CLIENT.rank&&function(t){socket.once("login",e=>{e.success&&this.getScript(t.url,!1,this.cache)})}(this.modules[t]),this.state.pos++,this.sequencerLoader()):(this.state.pos++,this.sequencerLoader()))},state:{prev:"",pos:0}}.initialize(),$("#navbar-autohide").remove(),$("#navbar-autohide").length||$("<style>").prop("id","navbar-autohide").attr("type","text/css").appendTo("head").text("@media screen and (min-width: 1024px){    nav.navbar:not(:hover) { opacity: 0.15; transition: opacity .5s ease-out;}    nav.navbar:hover { opacity: 1.00; transition: opacity .3s ease-out;}}"),$("#showchansettings").text("Mod Menu"),$(".server-msg-reconnect").text("Welcome to RetroWrestling! Enjoy the classics and add your favorite wrestling videos!"),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showsearch").text("Search"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros"))}catch(e){console.error("[RetroWrestling] Legacy enhancement error:",e)}},200),console.info("[RetroWrestling] v1.3.5 loaded; playlist toolbar and arena initializing.")}}/\/tv\/RetroWrestling\/?$/i.test(location.pathname)&&("loading"===document.readyState?document.addEventListener("DOMContentLoaded",e,{once:!0}):e())})();
;
/* RetroWrestling: place the native rules in the arena now-showing row. */
(function(){
 if(!/^\/(?:tv|r)\/RetroWrestling\/?$/i.test(location.pathname)||window.__rwInlineRules)return;
 window.__rwInlineRules=true;
 let original=null,pending=false;
 function sync(){
  pending=false;
  const row=document.querySelector('#rw-header .rw-now'),source=document.querySelector('#motd .rw-house-rules');
  if(!row||!source)return;
  let menu=row.querySelector('#rw-inline-rules');
  if(menu&&source===original)return;
  const wasOpen=!!menu?.open;menu?.remove();
  let title=row.querySelector('.rw-now-title');
  if(!title){const strong=row.querySelector(':scope>strong'),song=row.querySelector(':scope>#rw-song');if(!strong||!song)return;title=document.createElement('div');title.className='rw-now-title';row.prepend(title);title.append(strong,song)}
  menu=source.cloneNode(true);menu.id='rw-inline-rules';menu.open=wasOpen;row.append(menu);original=source;
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
 function start(){sync();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#rw-header,#motd,.rw-house-rules,.rw-house-bar,.rw-now')||n.querySelector?.('#rw-header,#motd,.rw-house-rules')))))schedule()}).observe(document.body,{childList:true,subtree:true})}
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
