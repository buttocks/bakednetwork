this[CHANNEL.name]||(this[CHANNEL.name]={}),this[CHANNEL.name].branding||(this[CHANNEL.name].branding=$(".navbar-brand").html("").css({"background-image":'url("https://i.postimg.cc/fyPsnDQ6/chatlogo.png")',"background-size":"100%","min-width":"35px","background-repeat":"no-repeat","background-position":"center center"})),this[CHANNEL.name].favicon||(this[CHANNEL.name].favicon=$("<link/>").prop("id","favicon").attr("rel","shortcut icon").attr("type","image/png").attr("sizes","64x64").attr("href","https://i.imgur.com/wIBpxF3.png").appendTo("head"));
$("#navbar-autohide").remove(),$("#navbar-autohide").length||$("<style>").prop("id","navbar-autohide").attr("type","text/css").appendTo("head").text("@media screen and (min-width: 1024px){    nav.navbar:not(:hover) { opacity: 0.15; transition: opacity .5s ease-out;}    nav.navbar:hover { opacity: 1.00; transition: opacity .3s ease-out;}}"),{embedCode:".pic",errorCode:"ssc:red ",giphyKey:"dc6zaTOxFJmzC",setupListener:function(){socket.on("chatMsg",this.handleChatMsg.bind(this))},handleChatMsg:function(e){CLIENT.name===e.username&&-1<e.msg.trim().indexOf("$giphy")&&(e=e.msg.trim().split("$giphy").pop(),this.giphySearch(e))},giphySearch:function(e){$.getJSON(`https://api.giphy.com/v1/gifs/search?api_key=${this.giphyKey}&q=`+encodeURIComponent(e)).done(e=>{var t;0<e.data.length?(t=Math.floor(Math.random()*e.data.length),e=e.data[t].images.original.url,socket.emit("chatMsg",{msg:e+this.embedCode,meta:{}})):socket.emit("chatMsg",{msg:this.errorCode+" No gif found for "+search})}).error(function(e){console.error("Giphy error: "+e)})},start:function(){CLIENT.giphy||(CLIENT.giphy=this).setupListener()}}.start(),setInterval(function(){USEROPTS.sort_rank=1,USEROPTS.sort_afk=1,USEROPTS.layout="fluid"},1e3),$("#showchansettings").text("Mod Menu"),$(".server-msg-reconnect").text("Welcome to W.I.D. #1 Sports Network on Baked"),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showsearch").text("Search"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros"),(()=>{var o;function e(){var e,t,i=o("#wid-v3-chat-input-row");i.length&&(e=o("#chatline"),t=i.closest("form"),e.length&&t.length&&e.detach().prependTo(t),o("#wid-v3-chat-tools").children().each(function(){o(this).detach().appendTo("#leftcontrols")}),o("#wid-v3-chat-tools").remove(),i.remove())}window.jQuery&&((o=window.jQuery)(e),setTimeout(e,500))})(),(()=>{var i,r,a,c,l;function t(s){function e(){var e,t,i,o=s.naturalWidth||0,n=s.naturalHeight||0;r<o||a<n?(n=n,e=c,t=l,o=(o=o)&&n?(i=Math.min(1,e/o,t/n),{w:Math.max(1,Math.round(o*i)),h:Math.max(1,Math.round(n*i))}):{w:e,h:t},s.setAttribute("data-big","true"),s.style.setProperty("--wid-emote-hover-w",o.w+"px"),s.style.setProperty("--wid-emote-hover-h",o.h+"px")):(s.removeAttribute("data-big"),s.style.removeProperty("--wid-emote-hover-w"),s.style.removeProperty("--wid-emote-hover-h"))}s&&1===s.nodeType&&s.classList.contains("channel-emote")&&"widschedule"!==(s.getAttribute("title")||"").toLowerCase()&&(s.complete&&s.naturalWidth?e():s.dataset.widResizeBound||(s.dataset.widResizeBound="1",s.addEventListener("load",e,{passive:!0})))}function o(e){(e=e||document).matches&&e.matches(".channel-emote")&&t(e),e.querySelectorAll&&e.querySelectorAll(".channel-emote").forEach(t)}function e(){o(document);var e=document.getElementById("messagebuffer");e&&new MutationObserver(function(e){e.forEach(function(e){e.addedNodes.forEach(function(e){1===e.nodeType&&o(e)})})}).observe(e,{childList:!0,subtree:!0})}window.jQuery&&(r=200,a=120,c=420,l=300,(i=window.jQuery)("#chatwrap").off("click.widV3EmoteInsert",".channel-emote").on("click.widV3EmoteInsert",".channel-emote",function(e){e.preventDefault();var e=i(this).attr("title"),t=i("#chatline");e&&t.length&&(t.val((t.val()||"")+e+" "),t.focus())}),i("#messagebuffer").off("click.widV3UserInsert",".username").on("click.widV3UserInsert",".username",function(e){e.preventDefault();var e=i(this).text(),t=i("#chatline");e&&t.length&&(t.val((t.val()||"")+e+" "),t.focus())}),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",e,{once:!0}):e(),setTimeout(function(){o(document)},750),setTimeout(function(){o(document)},2e3))})(),(()=>{var e,t,o,n,d,r;function a(e){return String(e||"").replace(/^http:\/\//i,"https://").replace(/\/$/,"").toLowerCase()}function u(e){return e&&e.naturalWidth&&e.naturalHeight?String(e.naturalWidth)+"x"+String(e.naturalHeight):""}function c(e){return e&&(e.image||e.url||e.src)||""}function l(e,t){var i;e&&(i=e,i=String(i&&(i.name||i.code||i.id)||c(i)||""))&&!o[i]&&(o[i]=!0,console.warn("[WID V3] Removing broken emote entry:",e.name||i,t||""),socket.emit("removeEmote",e))}function s(s,r,a){var c=[],l=r.length;l?r.forEach(function(e){function t(e){n||(n=!0,i(e||""))}var i,o,n;e=e,i=function(e){e&&c.push(e),0<--l||(c.length===r.length&&c.every(function(e){return e===c[0]})&&(d[s]=c[0],console.info("[WID V3] Learned broken "+s+" placeholder signature:",c[0])),a())},o=new Image,n=!1,o.onload=function(){t(u(o))},o.onerror=function(){t("")},o.src=e}):a()}function i(){(Array.isArray(CHANNEL.emotes)?CHANNEL.emotes.slice():[]).forEach(function(e){var t,i,o,n=c(e),s=a(n);n&&(r[s]?l(e,"known dead URL"):(s=a(s=n),t=/https:\/\/(?:i\.)?imgur\.com\//i.test(s)?"imgur":/https:\/\/i\.ibb\.co\//i.test(s)?"imgbb":"",i=t&&d[t],t&&i&&((o=new Image).onload=function(){u(o)===i&&l(e,t+" static error placeholder")},o.src=n)))})}function m(){i()}window.jQuery&&window.socket&&window.CHANNEL&&window.CLIENT&&(Number(CLIENT.rank||0)<2||(e=window.jQuery,t=".widV3BrokenEmoteRecords",o=Object.create(null),n={imgur:["https://i.imgur.com/uoS0qOm.gif","https://imgur.com/bR75s4Q.gif"],imgbb:["https://i.ibb.co/wRLkpVs/ezgif-com-gif-maker-26.gif","https://i.ibb.co/VpqQ7wPf/1704508202861-removebg-preview-ezgif-com-crop.png"]},d={imgur:"",imgbb:""},r=Object.create(null),["https://i.imgur.com/uoS0qOm.gif","https://i.ibb.co/wRLkpVs/ezgif-com-gif-maker-26.gif","https://imgur.com/bR75s4Q.gif","https://i.ibb.co/VpqQ7wPf/1704508202861-removebg-preview-ezgif-com-crop.png"].forEach(function(e){r[a(e)]=!0}),e(function(){var t,e,i;m(),t=function(){m()},e=Object.keys(n),(i=e.length)?e.forEach(function(e){s(e,n[e],function(){--i||t()})}):t(),setTimeout(m,1500)}),e(document).off(t).on("click"+t,"#emotelistbtn",function(){setTimeout(m,250)}).on("shown.bs.modal"+t,"#emotelist",function(){setTimeout(m,100)})))})(),(()=>{var r,a,c,l,d;function u(){var i;a&&c&&(i=a,d.forEach(function(e){var t=c[e];t.value?i.style.setProperty(e,t.value,t.priority):i.style.removeProperty(e)}),c=a=null)}function m(e,t,i){e.style.getPropertyValue(t)===i&&"important"===e.style.getPropertyPriority(t)||e.style.setProperty(t,i,"important")}function e(){l=!1;var e,t,i,o,n,s=r?r.querySelector(".well.active:not(.dismissed)")||r.querySelector("div.active:not(.dismissed)"):null;r&&document.body&&(r.classList.contains("tmode")||r.classList.contains("tmode2")||document.body.classList.contains("theatre-mode")||(t=document.getElementById("videowrap"),i=document.getElementById("chatwrap"),t&&i?(e=document.documentElement.clientWidth||window.innerWidth,t=t.getBoundingClientRect().width,i=i.getBoundingClientRect().width,900<=e&&.69*e<=t&&110<i&&i<=.31*e&&2.15*i<=t):void 0))&&s?(a!==s&&(u(),o=a=s,n={},d.forEach(function(e){n[e]={value:o.style.getPropertyValue(e),priority:o.style.getPropertyPriority(e)}}),c=n),m(s,"position","fixed"),m(s,"top","50vh"),m(s,"left","50vw"),m(s,"right","auto"),m(s,"bottom","auto"),m(s,"transform","translate(-50%, -50%)"),m(s,"margin","0px"),m(s,"z-index","11000"),m(s,"max-height","calc(100vh - 36px)"),m(s,"overflow-y","auto")):u()}function o(){l||(l=!0,window.requestAnimationFrame(e))}function t(){var e,t,i;r||(r=document.getElementById("pollwrap"))&&((e=new MutationObserver(o)).observe(r,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class"]}),t=new MutationObserver(o),[document.body,document.getElementById("chatwrap"),document.getElementById("videowrap")].forEach(function(e){e&&t.observe(e,{attributes:!0,attributeFilter:["class"]})}),window.ResizeObserver&&(i=new ResizeObserver(o),["chatwrap","videowrap"].forEach(function(e){e=document.getElementById(e);e&&i.observe(e)}),window.__widV3CinemaPollResize=i),window.addEventListener("resize",o,{passive:!0}),window.__widV3CinemaPollObservers=[e,t],o())}window.__widV3CinemaPollPositioner||(c=a=r=null,l=!(window.__widV3CinemaPollPositioner=!0),d=["position","top","left","right","bottom","transform","margin","z-index","max-height","overflow-y"],"loading"===document.readyState?document.addEventListener("DOMContentLoaded",t,{once:!0}):t(),window.setTimeout(t,600),window.setTimeout(o,1e3))})();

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
