((r,l)=>{if(/^\/(tv|r)\//i.test(r.location.pathname)&&!r.__scaryTubeRunning){r.__scaryTubeRunning=!0;let o=[{trigger:":scarytube:",title:"SCARYTUBE",description:"The room's own late-night broadcast title",tone:"title",insert:":scarytube: "},{trigger:":slasher:",title:"SLASHER SEASON",description:"A blood-red slasher movie title",tone:"blood",insert:":slasher: "},{trigger:":finalgirl:",title:"FINAL GIRL",description:"Survivor badge",tone:"silver",insert:":finalgirl: "},{trigger:":bloodmoon:",title:"BLOOD MOON",description:"Crimson moon warning",tone:"blood",insert:":bloodmoon: "},{trigger:":possessed:",title:"POSSESSED",description:"Haunted purple lettering",tone:"ghost",insert:":possessed: "},{trigger:":creepy:",title:"SOMETHING IS WRONG",description:"A creepy alert",tone:"ghost",insert:":creepy: "},{trigger:":jumpscare:",title:"JUMP SCARE!",description:"A sudden, bold jump-scare label (no flashing)",tone:"warning",insert:":jumpscare: "},{trigger:":midnight:",title:"AFTER MIDNIGHT",description:"Midnight screening tag",tone:"silver",insert:":midnight: "},{trigger:":vhs:",title:"● REC  VHS",description:"Retro found-tape badge",tone:"vhs",insert:":vhs: "},{trigger:":haunted:",title:"HAUNTED",description:"Ghostly message label",tone:"ghost",insert:":haunted: "},{trigger:":deadinside:",title:"DEAD INSIDE",description:"Cold, unsettling text",tone:"silver",insert:":deadinside: "},{trigger:":vampire:",title:"VAMPIRE HOURS",description:"Blood-red vampire badge",tone:"blood",insert:":vampire: "},{trigger:":zombie:",title:"THE UNDEAD",description:"Undead-green badge",tone:"toxic",insert:":zombie: "},{trigger:":foundfootage:",title:"FOUND FOOTAGE",description:"Camcorder-style film tag",tone:"vhs",insert:":foundfootage: "},{trigger:":itsalive:",title:"IT'S ALIVE!",description:"Mad-scientist announcement",tone:"toxic",insert:":itsalive: "},{trigger:":dontlook:",title:"DON'T LOOK",description:"Ominous warning",tone:"warning",insert:":dontlook: "},{trigger:":behindyou:",title:"BEHIND YOU",description:"Something is lurking behind you",tone:"warning",insert:":behindyou: "},{trigger:":watchout:",title:"WATCH OUT",description:"A danger warning",tone:"warning",insert:":watchout: "},{trigger:":redrum:",title:"REDRUM",description:"A reversed-message-inspired title",tone:"blood",insert:":redrum: "},{trigger:":paranormal:",title:"PARANORMAL ACTIVITY",description:"Unexplained-activity tag",tone:"ghost",insert:":paranormal: "},{trigger:":bodyhorror:",title:"BODY HORROR",description:"Visceral cinema badge",tone:"blood",insert:":bodyhorror: "},{trigger:":screamqueen:",title:"SCREAM QUEEN",description:"Classic horror heroine title",tone:"silver",insert:":screamqueen: "},{trigger:":survive:",title:"SURVIVOR",description:"Survival ribbon",tone:"toxic",insert:":survive: "},{trigger:":ouija:",title:"OUIJA BOARD",description:"Old spirit-board lettering",tone:"ghost",insert:":ouija: "},{trigger:":suspense:",title:"SUSPENSE",description:"Theatrical suspense title",tone:"silver",insert:":suspense: "},{trigger:":theend:",title:"THE END...?",description:"An ominous end card",tone:"vhs",insert:":theend: "},{trigger:"[hwhisper]...[/hwhisper]",tag:"hwhisper",title:"WHISPER",description:"Subtle whispering text",style:"whisper",insert:"[hwhisper]your text[/hwhisper]"},{trigger:"[hglitch]...[/hglitch]",tag:"hglitch",title:"GLITCH",description:"Unsettling glitch-styled text",style:"glitch",insert:"[hglitch]your text[/hglitch]"},{trigger:"[hblood]...[/hblood]",tag:"hblood",title:"BLOOD LETTERS",description:"A blood-red message",style:"blood",insert:"[hblood]your text[/hblood]"},{trigger:"[hstatic]...[/hstatic]",tag:"hstatic",title:"STATIC",description:"TV static lettering",style:"static",insert:"[hstatic]your text[/hstatic]"},{trigger:"[hspoiler]...[/hspoiler]",tag:"hspoiler",title:"HIDDEN SPOILER",description:"Blurred text that reveals on hover/focus",style:"spoiler",insert:"[hspoiler]your text[/hspoiler]"},{trigger:"[hnight]...[/hnight]",tag:"hnight",title:"NIGHT VISION",description:"Green night-vision message",style:"night",insert:"[hnight]your text[/hnight]"}],e=0;function t(){if(r.jQuery&&r.CLIENT&&r.CHANNEL&&r.USEROPTS&&l.querySelector("nav.navbar")&&l.getElementById("chatwrap")&&l.getElementById("videocontrols")){r.__scaryCinemaCss="/* Cinema Chat Mode */\nbody.cinemachat #motdwrap     { display: none; }\nbody.cinemachat #queue        { display: none; }\nbody.cinemachat #footer       { display: none; }\nbody.cinemachat #currenttitle { display: none; }\nbody.cinemachat .toggle-label { display: none; }\nbody.cinemachat .dropLabel    { display: none; }\nbody.cinemachat #videowrap-header { display: none; }\n\n#cinemasizeinc,\n#cinemasizedec,\n#cinematoggle {\n    position: fixed !important;\n    top: 0 !important;\n    font-size: 16px !important;\n    padding: 1px 5px !important;\n    border: 2px solid rgba(255,255,255,0.5) !important;\n    z-index:3000;\n    cursor:pointer;\n}\n\n#cinematoggle  { right: 2px; }\n#cinemasizeinc { right: 31px; }\n#cinemasizedec { right: 60px; }\n\nbody.cinemachat #cinematoggle {\n    text-shadow: 0 0 3px white;\n}\n\nbody.cinemachat.synchtube #cinematoggle {\n    right: calc(%WIDTH% + 2px);\n}\n\nbody.cinemachat #chatwrap {\n    position:fixed !important;\n    top:0 !important;\n    padding:0px !important;\n    width: %WIDTH% !important;\n    height:100% !important;\n    z-index:3001 !important;\n    background-color:#222222 !important;\n}\nbody.cinemachat:not(.synchtube) #chatwrap { left:0 !important; }\nbody.cinemachat.synchtube #chatwrap { right:0 !important; }\n\nbody.cinemachat #chatwrap #messagebuffer,\nbody.cinemachat #chatwrap #userlist {\n    height: calc(100% - 59px) !important;\n}\n\nbody.cinemachat #chatline {\n    width:calc(100% - 1px) !important;\n    position: relative !important;\n}\nbody.cinemachat:not(.synchtube) #chatline { left: 0px !important; }\nbody.cinemachat.synchtube #chatline { right: 0px !important; }\n\n\n\nbody.cinemachat #videowrap .embed-responsive {\n    height:100% !important;\n    width: 100% !important;\n    top: 0 !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap .embed-responsive { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap .embed-responsive { left: 0 !important; }\n\nbody.cinemachat #videowrap {\n    position: fixed !important;\n    top: 0 !important;\n    padding:0 !important;\n    z-index: 3000 !important;\n    background-color:black;\n    height:100% !important;\n    width: calc(100% - %WIDTH%) !important;\n}\nbody.cinemachat:not(.synchtube) #videowrap { right: 0 !important; }\nbody.cinemachat.synchtube #videowrap { left: 0 !important; }\n\n\nbody.cinemachat #pmbar {\n    width: calc(100% - %WIDTH%) !important;\n    bottom: 42px;\n}\nbody.cinemachat:not(.synchtube) #pmbar { left: %WIDTH%; }\n\n\n\n\nbody.cinemachat #pmbar .panel-heading {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat #pmbar .panel {\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.5);\n}\n\nbody.cinemachat .pm-panel:hover {\n    border-color: #bbb;\n}\nbody.cinemachat #pmbar .panel:hover {\n    opacity: 0.9;\n    background-color: rgba(0,0,0,0.77);\n}\n\n/* Active poll atop the video  */\nbody.cinemachat #pollwrap div.active:not(.dismissed) {\n    position:fixed !important;\n    top:  12px !important;\n    z-index:9999 !important;\n    min-width: 400px;\n    opacity: 0.8;\n    background-color: rgba(0,0,0,0.77);\n}\n\nbody.cinemachat:not(.synchtube) #pollwrap div.active:not(.dismissed) {\n    left: calc(%WIDTH% + 32px) !important;\n}\nbody.cinemachat.synchtube #pollwrap div.active:not(.dismissed) {\n    left: 32px !important;\n}\n\nbody:not(.cinemachat) #pollwrap .dismiss {\n    display: none;\n}\n\nbody.cinemachat.cinema-nopoll #pollwrap {\n    display: none!important;\n}\n",!function(){this[CHANNEL.name]||(this[CHANNEL.name]={}),this[CHANNEL.name].branding||(this[CHANNEL.name].branding=$(".navbar-brand").html('<b class="horror-nav-brand">SCARY<span>TUBE</span></b>').css({"background-image":"none","min-width":"155px"})),USEROPTS.sort_rank=1,USEROPTS.sort_afk=1,USEROPTS.qbtn_hide="true",$(".server-msg-reconnect").text("Welcome to ScaryTube. Lights out, volume up."),$(".server-msg-disconnect").text("Your Connection Is Bad!"),$("#showmediaurl").text("Add"),$("#clearplaylist").text("Clear"),$("#mediarefresh").text("Refresh Media"),$("#emotelistbtn").text("Macros")}.call(r);{let i=l.querySelector("nav.navbar");if(i){if(!l.getElementById("horror-banner")){let n=l.createElement("section");n.id="horror-banner",n.setAttribute("aria-label","ScaryTube midnight cinema"),n.innerHTML='<div class="horror-banner-identity"><span class="horror-overline">THE SCARYTUBE MIDNIGHT SHOW</span><strong>SCARY<em>TUBE</em></strong><small>HORROR MOVIES · CULT CLASSICS · LATE-NIGHT SCREAMS</small></div><div class="horror-banner-side" aria-hidden="true"><span class="horror-moon"></span><b>THE AFTER-DARK CHANNEL</b></div>',i.insertAdjacentElement("afterend",n);var e=()=>{var e,t;i.isConnected&&n.isConnected&&(e=i.getBoundingClientRect(),t=n.getBoundingClientRect(),e.bottom>t.top+2)&&e.top<t.bottom&&e.left<t.right&&e.right>t.left&&(n.style.marginTop=(parseFloat(r.getComputedStyle(n).marginTop)||8)+Math.ceil(e.bottom-t.top+8)+"px")};r.requestAnimationFrame(e),r.setTimeout(e,330)}if(!l.getElementById("horror-effects-nav")){e=i.querySelector("ul.navbar-nav")||i.querySelector("ul.nav");if(e){let t=l.createElement("li"),n=(t.id="horror-effects-nav",l.createElement("button")),r=(n.id="horror-effects-toggle",n.type="button",n.textContent="☾ SCARY EFFECTS ▾",n.setAttribute("aria-expanded","false"),n.setAttribute("aria-controls","horror-effects-dropdown"),l.createElement("div"));r.id="horror-effects-dropdown",r.hidden=!0;var s=l.createElement("p");function a(e){r.hidden=!e,n.setAttribute("aria-expanded",String(e))}s.className="horror-menu-intro",s.textContent="Click an effect to insert its trigger in chat. Filters must be installed by the channel admin.",r.appendChild(s),o.forEach((e,t)=>{0!==t&&26!==t||((n=l.createElement("div")).className="horror-menu-heading",n.textContent=0===t?"HORROR STAMPS (26)":"TEXT EFFECTS (6)",r.appendChild(n));var t=l.createElement("button"),n=(t.type="button",t.className="horror-effect-option",t.dataset.insert=e.insert,t.dataset.wrap=e.tag||"",l.createElement("code")),i=(n.textContent=e.trigger,l.createElement("span")),s=(i.className="horror-option-meta",l.createElement("strong")),o=(s.textContent=e.title,l.createElement("small"));o.textContent=e.description,i.appendChild(s),i.appendChild(o),t.appendChild(n),t.appendChild(i),r.appendChild(t)}),t.appendChild(n),t.appendChild(r),e.appendChild(t),n.addEventListener("click",e=>{e.preventDefault(),e.stopPropagation(),a(r.hidden)}),l.addEventListener("click",e=>{t.contains(e.target)||a(!1)}),l.addEventListener("keydown",e=>{"Escape"!==e.key||r.hidden||(a(!1),n.focus())}),r.addEventListener("click",e=>{var t,n,i,s,o=e.target.closest("button[data-insert]");o&&r.contains(o)&&(e.preventDefault(),e=l.getElementById("chatline"))&&(t="number"==typeof e.selectionStart?e.selectionStart:e.value.length,n="number"==typeof e.selectionEnd?e.selectionEnd:t,s=e.value.slice(t,n),s=(i=o.dataset.wrap)&&s?"["+i+"]"+s+"[/"+i+"]":o.dataset.insert,o=(0<t&&e.value[t-1]&&!/\s/.test(e.value[t-1])?" ":"")+s+(i?"":" "),"function"==typeof e.setRangeText?e.setRangeText(o,t,n,"end"):e.value=e.value.slice(0,t)+o+e.value.slice(n),e.dispatchEvent(new Event("input",{bubbles:!0})),e.focus(),a(!1))})}}}}return 1}}function n(){t()||++e<=48&&r.setTimeout(n,250)}"loading"===l.readyState?l.addEventListener("DOMContentLoaded",n,{once:!0}):n()}})(window,document);;



(function(){
 if(!/^\/(?:tv|r)\/ScaryTube\/?$/i.test(location.pathname)||window.__scaryVisualEffectsV2)return;
 window.__scaryVisualEffectsV2=true;
 const tones={'BLOOD MOON':'blood','AFTER MIDNIGHT':'midnight','POSSESSED':'possessed','HAUNTED':'midnight','DEAD INSIDE':'midnight','SOMETHING IS WRONG':'possessed','PARANORMAL ACTIVITY':'midnight','OUIJA BOARD':'possessed','● REC VHS':'static','FOUND FOOTAGE':'static'};
 const classes={'horror-blood':'blood','horror-ghost':'possessed','horror-silver':'midnight','horror-vhs':'static','horror-toxic':'night','horror-warning':'glitch','horror-title':'blood'};
 function styleChip(chip){
  if(chip.dataset.scaryStyled)return;chip.dataset.scaryStyled='1';
  const label=chip.textContent.trim().replace(/\s+/g,' '),tone=tones[label]||Object.entries(classes).find(([c])=>chip.classList.contains(c))?.[1]||'midnight';
  chip.classList.add('scary-visual-text','scary-fx-'+tone);
  const nodes=[];for(let n=chip.nextSibling;n;n=n.nextSibling){if(n.nodeType!==Node.TEXT_NODE)break;nodes.push(n)}
  if(!nodes.some(n=>n.textContent.trim())){chip.textContent=label.toLowerCase().replace(/^./,c=>c.toUpperCase());return}
  const span=document.createElement('span');span.className='scary-visual-text scary-fx-'+tone;chip.after(span);for(const n of nodes)span.append(n);chip.classList.add('scary-fx-consumed');
 }
 const presencePattern=/^(?:\[\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\]\s*)?(?:\[server\]\s*:\s*)?[a-z0-9_-]{1,40}\s+(?:has\s+)?(?:joined|left|disconnected)(?:\s+(?:from\s+)?(?:the\s+)?(?:channel|room))?(?:\s+\(aliases:\s*[^)\r\n]*\))?[.!]?\s*$/i;
 function presence(row){
  if(!row||row.dataset.scaryPresence||row.parentElement?.id!=='messagebuffer')return;
  // RDH's proven native server identity normalization also recognizes chat-msg-_server_.
  const serverClass=[...row.classList].some(c=>c.startsWith('chat-msg-')&&c.slice(9).replace(/[^a-z]/gi,'').toLowerCase()==='server');
  const explicit='.server-msg-join,.server-msg-leave,.server-msg-part,.server-msg-userjoin,.server-msg-userleave';
  const notice=row.matches(explicit)||!!row.querySelector(explicit);
  const typed=row.matches('.server-msg,.server-whisper')||!!row.querySelector('.server-msg,.server-whisper');
  const chat=row.className.includes('chat-msg-')||row.classList.contains('baked-chat-message');
  const username=row.querySelector('.username')?.textContent.trim().replace(/:$/,'')||'';
  const serverName=/^(?:\[server\]|\$server\$|server)$/i.test(username);
  if(!notice&&!serverClass&&!(typed&&(!chat||serverName)))return;
  const text=(row.textContent||'').replace(/\s+/g,' ').trim();
  if(!notice&&!presencePattern.test(text))return;
  row.dataset.scaryPresence='1';row.classList.add('scary-fade-presence');
  setTimeout(()=>{if(row.isConnected){row.style.maxHeight=row.getBoundingClientRect().height+'px';void row.offsetHeight;row.classList.add('scary-fading')}},8000);
  setTimeout(()=>{if(row.isConnected){row.classList.add('scary-gone');row.remove()}},10000);
 }
 const options={':bloodmoon:':['Blood Moon','blood','Blood-red glowing message'],':midnight:':['After Midnight','midnight','Ghostly lettering'],':possessed:':['Possessed','possessed','Haunted shadow distortion'],'[hwhisper]...[/hwhisper]':['Whisper','whisper','Quiet, spectral lettering'],'[hglitch]...[/hglitch]':['Glitch','glitch','Chromatic distortion'],'[hblood]...[/hblood]':['Blood Letters','blood','Crimson glow'],'[hstatic]...[/hstatic]':['Static','static','Old television lettering'],'[hspoiler]...[/hspoiler]':['Hidden Spoiler',null,'Reveal on hover'],'[hnight]...[/hnight]':['Night Vision','night','Green phosphor text']};
 function menu(){
  const panel=document.querySelector('#horror-effects-dropdown');if(!panel||panel.dataset.scaryV2)return;panel.dataset.scaryV2='1';
  const intro=panel.querySelector('.horror-menu-intro');if(intro)intro.textContent='Select text in chat and choose an effect, or use a prefix before your message.';
  const headings=panel.querySelectorAll('.horror-menu-heading');if(headings[0])headings[0].textContent='MESSAGE EFFECTS (3)';if(headings[1])headings[1].textContent='TEXT EFFECTS (6)';
  for(const btn of panel.querySelectorAll('.horror-effect-option')){const key=btn.querySelector('code')?.textContent,entry=options[key];if(!entry){btn.style.display='none';continue}const title=btn.querySelector('.horror-option-meta strong'),desc=btn.querySelector('.horror-option-meta small');if(title){title.textContent=entry[0];if(entry[1])title.classList.add('scary-visual-text','scary-fx-'+entry[1])}if(desc)desc.textContent=entry[2]}
 }
 function scan(){const buffer=document.querySelector('#messagebuffer');if(buffer){for(const chip of buffer.querySelectorAll('.horror-chip:not([data-scary-styled])'))styleChip(chip);for(const row of buffer.children)presence(row)}menu()}
 let queued=false;function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;scan()})}}
 function start(){scan();new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&(r.target.closest?.('#messagebuffer,#horror-effects-dropdown')||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('#messagebuffer,#horror-effects-dropdown')||n.querySelector?.('#messagebuffer,#horror-effects-dropdown'))))))schedule()}).observe(document.body,{childList:true,subtree:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

(function(){
 if(!/^\/(?:tv|r)\/ScaryTube\/?$/i.test(location.pathname)||window.__scaryInlineRules)return;
 window.__scaryInlineRules=true;
 let original=null,pending=false;
 function sync(){pending=false;const banner=document.querySelector('#horror-banner'),source=document.querySelector('#motd .scary-house-rules');if(!banner||!source)return;let menu=banner.querySelector('#scary-inline-rules');if(menu&&source===original)return;const open=!!menu?.open;menu?.remove();menu=source.cloneNode(true);menu.id='scary-inline-rules';menu.open=open;banner.append(menu);original=source}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
 function start(){sync();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#horror-banner,#motd,.scary-house-rules')||n.querySelector?.('#horror-banner,#motd,.scary-house-rules')))))schedule()}).observe(document.body,{childList:true,subtree:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* BEGIN TEMPORARY SHARED EMBIGGEN FIX — remove after verified upstream repair. */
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
