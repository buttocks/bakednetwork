/* RDH v1.8.12: consolidated external-only GIPHY and playlist layout/timer fix. */
/* RDH custom-only channel layer. No Xaekai modules or native playlist overrides. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhCustomOnly)return;
function init(){
 if(!w.CHANNEL?.name||!w.CLIENT||!w.jQuery||!w.socket||!d.body)return false;
 if(w.__rdhCustomOnly)return true;
 const $=w.jQuery, RDH=w[w.CHANNEL.name]=w[w.CHANNEL.name]||{};
 w.__rdhCustomOnly={version:"1.8.12-inline-mod-actions",ready:false};
 try{
     if (!RDH.favicon) {
        $("#favicon").remove();

        RDH.favicon = $("<link/>")
            .prop("id", "favicon")
            .attr("rel", "shortcut icon")
            .attr("type", "image/png")
            .attr("sizes", "64x64")
            .attr("href", "https://i.imgur.com/6pI7lZ6.png")
            .appendTo("head");
    }


     function applyLabels() {
        $("#showchansettings").text("Mod Menu");
        $(".server-msg-reconnect").text(
            "Welcome to Real Dad's Hideout!"
        );
        $(".server-msg-disconnect").text("Your Connection Is Bad!");
        $("#showsearch").text("Search");
        $("#showmediaurl").text("Add");
        $("#clearplaylist").text("Clear");
        $("#mediarefresh").text("Refresh");
        $("#emotelistbtn").text("Macros");
    }

    applyLabels();
    setTimeout(applyLabels, 1000);


 }catch(e){console.error("[RDH] branding",e)}
 // RDH GIPHY public browser configuration; no inline channel JS required.
 try{
    RDH.giphy = Object.assign({enabled:true,embedCode:".pic",errorCode:"ssc:red "}, RDH.giphy || {}, {apiKey:"iGLJRP0lGtnSO1ZSZbTQPS4qF6j9Yq77"});
    if (RDH.giphy.enabled) {
        $.getScript("https://buttocks.github.io/bakednetwork/tubes/shared/modules/GiphySearch.js")
            .fail(function(xhr,status,error){ console.error("[RDH GIPHY module load]",status,error); });
    }
 }catch(e){console.error("[RDH] Giphy",e)}
 try{
 /*!
 * RDH Modern Modules
 * Safe migration layer for Real Dad's Hideout.
 * RDH custom features only; native Baked handles the playlist and controls.
 */
(function () {
    "use strict";

    if (!window.CHANNEL || !window.CLIENT || !window.jQuery) return;

    const $ = window.jQuery;
    const RDH = window[CHANNEL.name] = window[CHANNEL.name] || {};

    if (RDH.modern && RDH.modern.loaded) return;

    const modern = RDH.modern = {
        loaded: true,
        version: "0.1.29",
        modules: {},
        state: {},
        register: function (name, module) {
            this.modules[name] = module;
        },
        start: function (name) {
            const module = this.modules[name];
            if (!module || module.started) return false;
            try {
                if (typeof module.start === "function") module.start();
                module.started = true;
                console.info("[RDH Modern] Started:", name);
                return true;
            } catch (err) {
                console.error("[RDH Modern] Failed:", name, err);
                return false;
            }
        },
        stop: function (name) {
            const module = this.modules[name];
            if (!module || !module.started) return false;
            try {
                if (typeof module.stop === "function") module.stop();
                module.started = false;
                console.info("[RDH Modern] Stopped:", name);
                return true;
            } catch (err) {
                console.error("[RDH Modern] Stop failed:", name, err);
                return false;
            }
        },
        status: function () {
            const result = {};
            Object.keys(this.modules).forEach((name) => {
                result[name] = !!this.modules[name].started;
            });
            return result;
        }
    };

    /* ---------------------------------------------------------
       Diagnostics
       --------------------------------------------------------- */
    modern.register("diagnostics", {
        start: function () {
            RDH.modernStatus = function () {
                const legacy = CLIENT.modules && CLIENT.modules.modules
                    ? Object.keys(CLIENT.modules.modules).filter((name) => CLIENT.modules.modules[name].active)
                    : [];

                const status = {
                    modernVersion: modern.version,
                    modernModules: modern.status(),
                    legacyModulesStillActive: legacy
                };

                console.table(status.modernModules);
                console.info("[RDH Modern] Legacy modules still active:", legacy);
                return status;
            };
        }
    });

    /* ---------------------------------------------------------
       Emote inspector
       Our replacement for the old inline emote-size helper.
       Does not interfere with legacy layout/modules.
       --------------------------------------------------------- */
    modern.register("emotes", {
        observer: null,

        inspect: function (img) {
            if (!img || img.nodeName !== "IMG" || !img.classList.contains("channel-emote")) return;

            const update = function () {
                if (img.naturalWidth > 200 || img.naturalHeight > 120) {
                    img.setAttribute("data-big", "true");
                } else {
                    img.removeAttribute("data-big");
                }
            };

            if (img.complete) update();
            else img.addEventListener("load", update, { once: true });
        },

        scan: function (root) {
            const scope = root && root.querySelectorAll ? root : document;

            if (
                scope.nodeName === "IMG" &&
                scope.classList &&
                scope.classList.contains("channel-emote")
            ) {
                this.inspect(scope);
            }

            scope.querySelectorAll("img.channel-emote").forEach(this.inspect);
        },

        start: function () {
            const self = this;
            self.scan(document);

            self.observer = new MutationObserver(function (mutations) {
                mutations.forEach(function (mutation) {
                    mutation.addedNodes.forEach(function (node) {
                        if (node.nodeType === 1) self.scan(node);
                    });
                });
            });

            self.observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        },

        stop: function () {
            if (this.observer) this.observer.disconnect();
            this.observer = null;
        }
    });

    /* ---------------------------------------------------------
       Chat click helpers
       --------------------------------------------------------- */
    modern.register("chatHelpers", {
        namespace: ".rdhModernChat",

        start: function () {
            const ns = this.namespace;

            $("#chatwrap")
                .off("click" + ns, ".channel-emote")
                .on("click" + ns, ".channel-emote", function (event) {
                    event.preventDefault();

                    const code = $(this).attr("title") || $(this).attr("alt") || "";
                    if (!code) return;

                    const $chatline = $("#chatline");
                    const current = $chatline.val() || "";
                    const spacer = current && !/\s$/.test(current) ? " " : "";

                    $chatline.val(current + spacer + code + " ").trigger("focus");
                });

            $("#messagebuffer")
                .off("click" + ns, ".username")
                .on("click" + ns, ".username", function (event) {
                    event.preventDefault();

                    const name = $(this).text().trim();
                    if (!name) return;

                    const $chatline = $("#chatline");
                    const current = $chatline.val() || "";
                    const spacer = current && !/\s$/.test(current) ? " " : "";

                    $chatline.val(current + spacer + name + " ").trigger("focus");
                });
        },

        stop: function () {
            $("#chatwrap").off(this.namespace);
            $("#messagebuffer").off(this.namespace);
        }
    });

    /* ---------------------------------------------------------
       Playlist featured-show identifiers
       Gives each recurring RDH show its own compact visual marker.
       --------------------------------------------------------- */
    modern.register("premiumPlaylist", {
        observer: null,
        timer: null,
        interval: null,

        types: [
            { key: "wor",  pattern: /(?:^|[^a-z0-9])WOR(?:[^a-z0-9]|$)|wrestling\s+observer\s+radio/i },
            { key: "wol",  pattern: /(?:^|[^a-z0-9])WOL(?:[^a-z0-9]|$)|wrestling\s+observer(?:[^a-z0-9]+|\s+)live/i },
            { key: "f4d",  pattern: /(?:^|[^a-z0-9])F4D(?:[^a-z0-9]|$)|filthy\s+four\s+daily/i },
            { key: "ad",   pattern: /(?:^|[^a-z0-9])AFTER\s+DARK(?:\s+RADIO)?(?:[^a-z0-9]|$)/i },
            { key: "ltbh", pattern: /(?:^|[^a-z0-9])LTB\s*(?:&\s*)?[HD](?=[^a-z0-9]|$)|lions\s*,?\s*tigers\s*,?\s*bears\s*(?:&|and)\s*(?:head|dirt|disco)\b/i },
            { key: "bvv",  pattern: /(?:^|[^a-z0-9])BVV(?:[^a-z0-9]|$)|big\s+vinny\s+v/i },
            { key: "bv",   pattern: /(?:^|[^a-z0-9])B\s*&\s*V(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])BVT(?:[^a-z0-9]|$)|^\s*bryan\s*(?:&|and)\s+/i },
            { key: "ctm",  pattern: /castrating\s+the\s+marks/i }
        ],

        getType: function (title) {
            const raw = String(title || "");
            const normalized = raw
                .replace(/[\u200B-\u200D\uFEFF]/g, "")
                .replace(/\u00a0/g, " ")
                .replace(/[–—]/g, "-")
                .replace(/\s+/g, " ")
                .trim();
            const upper = normalized.toUpperCase();

            // Direct recurring-show aliases first. These intentionally avoid
            // relying on punctuation-sensitive regexes because older playlist
            // titles use several inconsistent naming formats.
            if (/^WOR\b/.test(upper) || upper.includes("WRESTLING OBSERVER RADIO")) return "wor";
            if (/(?:^|[^A-Z0-9])WOL(?:[^A-Z0-9]|$)/.test(upper) || /WRESTLING\s+OBSERVER(?:[^A-Z0-9]+|\s+)LIVE/.test(upper)) return "wol";
            if (/^F4D\b/.test(upper) || upper.includes("FILTHY FOUR DAILY") || upper.includes("FIGURE FOUR DAILY")) return "f4d";
            if (upper.includes("AFTER DARK")) return "ad";
            // Lions, Tigers, Bears & Head (new name) / Dirt or Disco (older name).
            // Group both eras under the same featured-show category.
            if (/(?:^|[^A-Z0-9])LTB\s*(?:&\s*)?[HD](?=[^A-Z0-9]|$)/.test(upper) ||
                /LIONS\s*,?\s*TIGERS\s*,?\s*BEARS\s*(?:&|AND)\s*(?:HEAD|DIRT|DISCO)\b/.test(upper)) return "ltbh";
            if (upper.startsWith("BIG VINNY V") || /(?:^|[^A-Z0-9])BVV(?:[^A-Z0-9]|$)/.test(upper)) return "bvv";
            if (/(?:^|[^A-Z0-9])BVT(?:[^A-Z0-9]|$)/.test(upper)) return "bv";
            if (/^B\s*&\s*V\b/.test(upper)) return "bv";
            if (/^BRYAN\s*(?:&|AND)\s+/.test(upper) || /(?:^|\b)BRYAN\s*(?:&|AND)\s+VINNY(?:\s+SHOW)?\b/.test(upper)) return "bv";
            if (upper.includes("CASTRATING THE MARKS")) return "ctm";

            for (let i = 0; i < this.types.length; i++) {
                if (this.types[i].pattern.test(normalized)) return this.types[i].key;
            }
            return "";
        },

        stats: {fullScans:0,rowScans:0},
        pending: new Set(),
        scanRow: function(row) {
            if(!row?.matches("#queue .queue_entry"))return;
            this.stats.rowScans++;
            const title=(row.querySelector(".qe_title")?.textContent||row.textContent).trim();
            const type=this.getType(title);
            const wanted=type?"rdh-featured-"+type:"";
            const old=[...row.classList].filter(c=>c==="rdh-featured"||c.startsWith("rdh-featured-"));
            if((type&&old.length===2&&old.includes("rdh-featured")&&old.includes(wanted))||(!type&&!old.length))return;
            row.classList.remove(...old);
            if(type)row.classList.add("rdh-featured",wanted);
        },
        scan: function() {
            this.stats.fullScans++;
            document.querySelectorAll("#queue .queue_entry").forEach(row=>this.scanRow(row));
        },
        scheduleScan: function(records) {
            const self=this;
            for(const r of records){
                const target=r.target.nodeType===1?r.target:r.target.parentElement;
                const row=target?.closest("#queue .queue_entry");
                if(row)self.pending.add(row);
                for(const n of r.addedNodes){
                    if(n.nodeType!==1)continue;
                    if(n.matches("#queue .queue_entry"))self.pending.add(n);
                    if(n.matches("#queue")||n.closest("#queue")||n.querySelector("#queue"))
                        n.querySelectorAll(".queue_entry").forEach(e=>{if(e.closest("#queue"))self.pending.add(e)});
                }
            }
            if(!self.pending.size||self.timer)return;
            self.timer=setTimeout(()=>{self.timer=null;const rows=[...self.pending];self.pending.clear();rows.forEach(row=>self.scanRow(row));},80);
        },
        start: function() {
            const self=this;
            self.scan();
            self.observer=new MutationObserver(records=>self.scheduleScan(records));
            self.observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class"]});
            // Infrequent fallback for native row recycling without DOM mutations.
            self.interval=setInterval(()=>self.scan(),15000);
        },

        stop: function () {
            clearTimeout(this.timer);
            clearInterval(this.interval);
            this.interval = null;
            if (this.observer) this.observer.disconnect();
            this.observer = null;
            $("#queue .rdh-featured, #queue [class*='rdh-featured-']")
                .removeClass("rdh-featured rdh-featured-wor rdh-featured-wol rdh-featured-bv rdh-featured-bvv rdh-featured-ltbh rdh-featured-ctm rdh-featured-f4d rdh-featured-ad rdh-featured-bsc");
        }
    });





    modern.start("diagnostics");
    modern.start("emotes");
    // Native MOTD toggle remains under visitor control.
    // Saved compact MOTD contains native details; no legacy rearrangement.
    modern.start("premiumPlaylist");
})();
 }catch(e){console.error("[RDH] custom modules",e)}
 w.__rdhCustomOnly.ready=!!RDH.modern?.modules?.premiumPlaylist?.started;
 return true;
}
if(!init()){let n=0;const t=w.setInterval(()=>{if(init()||++n>=120)w.clearInterval(t)},250)}
})(window,document);


/* Tagged-show original URL control. Uses the existing native media model. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhTaggedUrl)return;
w.__rdhTaggedUrl=true;
const style=d.createElement("style");
style.id="rdh-tagged-url-style";
style.textContent=
"#queue .rdh-video-url-pill,#queue .rdh-open-video-pill{display:inline-flex!important;align-items:center;justify-content:center;padding:2px 7px;margin:0;max-width:100%;border:1px solid #397f90;border-radius:5px;background:#102c35;color:#b6f7ff;font-size:11px;line-height:16px;cursor:pointer;pointer-events:auto!important;vertical-align:middle;position:relative;z-index:20;text-decoration:none!important;-webkit-tap-highlight-color:transparent}"+
"#queue .rdh-video-url-pill:hover,#queue .rdh-video-url-pill:focus-visible,#queue .rdh-open-video-pill:hover,#queue .rdh-open-video-pill:focus-visible{border-color:#7df3ff;color:white;background:#194653}"+
"#queue .rdh-attribution-group{display:flex!important;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex:1 1 100%;width:100%;max-width:100%;text-align:left}"+

"#queue .rdh-url-line{display:none;align-items:center;gap:4px;margin:0 4px 0 0;vertical-align:middle;text-align:left;white-space:normal;flex:0 1 auto;max-width:100%}"+
"#queue .queue_entry.rdh-featured:hover .rdh-url-line,#queue .queue_entry.rdh-featured:focus-within .rdh-url-line{display:inline-flex}"+
"#queue .rdh-url-line.rdh-url-fallback{margin-left:0;clear:both}"+
"#queue .rdh-url-line input{background:#081a21;color:#d2f6ff;border:1px solid #397f90;border-radius:3px;font-size:12px;width:min(220px,48vw);padding:2px 4px}"+
"@media (hover:none), (pointer:coarse), (max-width:767px){#queue .queue_entry.rdh-featured .rdh-url-line{display:inline-flex!important;max-width:100%;flex-wrap:wrap}#queue .rdh-video-url-pill,#queue .rdh-open-video-pill{min-height:44px;padding:4px 10px;touch-action:manipulation;font-size:12px}}";
(d.head||d.documentElement).appendChild(style);
function urlFor(row){
 const original=row.querySelector("a.qbtn-original[href]");
 const media=w.jQuery?.(row).data("media");
 let raw=original?.getAttribute("href");
 if(!raw&&media&&typeof w.formatURL==="function"){try{raw=w.formatURL(media)}catch(e){}}
 if(!raw||raw==="#")return null;
 try{const url=new URL(raw);return /^(https?):$/.test(url.protocol)&&!url.username&&!url.password?url.href:null}catch(e){return null}
}
function placeSourceLinks(row,line){
 // Public Copy/Open belongs beside the title, not in the moderator toolbar.
 const titleline=row.querySelector(".rdh-compact-titleline");
 if(titleline){
  const duration=titleline.querySelector(".qe_time");
  if(line.parentElement!==titleline||line.nextElementSibling!==duration)titleline.insertBefore(line,duration||null);
  return;
 }
 const details=row.querySelector(".native-queue-details");
 if(details){if(line.parentElement!==details)details.append(line);return}
 // Older playlist markup has no details row; use the attribution fallback.
 const attribution=[...row.querySelectorAll("span,div,small,p")].filter(el=>!el.closest(".btn-group,.rdh-url-line")&&/^\s*Added by\s*:/i.test(el.textContent)&&el.textContent.trim().length<130&&el.getClientRects().length).sort((a,b)=>a.textContent.length-b.textContent.length).find(el=>!el.querySelector(".qe_title"));
 if(!attribution){line.classList.add("rdh-url-fallback");if(line.parentElement!==row)row.append(line);return}
 let group=attribution.querySelector(":scope > .rdh-attribution-group");
 if(!group){
  group=d.createElement("span");group.className="rdh-attribution-group";
  const nodes=[...attribution.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()||n.nodeType===1&&!n.matches(".btn-group,.rdh-url-line")&&!n.querySelector("button,a.btn,.btn-group"));
  if(nodes.length){attribution.insertBefore(group,nodes[0]);for(const n of nodes)group.append(n)}else attribution.prepend(group);
 }
 if(line.parentElement!==group)group.append(line);
}
function ensure(row){
 if(!row?.matches("#queue .queue_entry.rdh-featured"))return null;
 const url=urlFor(row);if(!url)return null;
 let line=row.querySelector(".rdh-url-line");
 if(line&&line.dataset.url===url){placeSourceLinks(row,line);return line}
 if(line)line.remove();
 line=d.createElement("span");line.className="rdh-url-line";line.dataset.url=url;line.style.setProperty("margin-left","0","important");
 const btn=d.createElement("button");btn.type="button";btn.className="rdh-video-url-pill";btn.textContent="Copy video URL";btn.title=url;
 btn.setAttribute("aria-label","Copy original video URL");
 btn.addEventListener("click",async e=>{
  e.preventDefault();e.stopPropagation();
  try{if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(url);btn.textContent="Copied!";w.setTimeout(()=>{btn.textContent="Copy video URL"},1400)}
  catch(err){let field=line.querySelector("input");if(!field){field=d.createElement("input");field.type="text";field.readOnly=true;field.value=url;field.setAttribute("aria-label","Original video URL");line.append(field)}field.focus();field.select();btn.textContent="Copy selected URL";}
 });
 const open=d.createElement("a");open.className="rdh-open-video-pill";open.href=url;open.target="_blank";open.rel="noopener noreferrer";open.style.setProperty("display","inline-flex","important");open.textContent="Open video";open.title="Open source video in a new tab";open.setAttribute("aria-label","Open source video in a new tab");open.addEventListener("click",e=>e.stopPropagation());
 line.append(btn,open);
 placeSourceLinks(row,line);
 return line;
}
function targetRow(node){return node?.closest?.("#queue .queue_entry")||null}
d.addEventListener("pointerover",e=>{const row=targetRow(e.target);if(row)ensure(row)},true);
d.addEventListener("focusin",e=>{const row=targetRow(e.target);if(row)ensure(row)},true);
// Rows can be recycled; remove stale controls whenever the classifier changes or native media changes.
function refresh(){for(const line of d.querySelectorAll("#queue .rdh-url-line")){const row=line.closest(".queue_entry");if(!row?.matches(".rdh-featured")||line.dataset.url!==urlFor(row))line.remove()}for(const row of d.querySelectorAll("#queue .queue_entry.rdh-featured"))ensure(row)}
let pendingRefresh=false;
function scheduleRefresh(){if(!pendingRefresh){pendingRefresh=true;w.setTimeout(()=>{pendingRefresh=false;refresh()},100)}}
new MutationObserver(records=>{
 if(records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return !!el?.closest("#queue")||[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==="queue"||n.querySelector("#queue")))}))scheduleRefresh();
}).observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","href"]});
scheduleRefresh();
w.setInterval(refresh,15000);
})(window,document);


/* Restore RDH stylesheet identity hooks without overriding the native userlist. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhFlairHooks)return;
w.__rdhFlairHooks=true;
function userlist(){
 const $=w.jQuery;if(!$)return;
 for(const row of d.querySelectorAll("#userlist .userlist_item")){
  const name=$(row).data("name");
  if(typeof name!=="string"||!/^[a-zA-Z0-9_-]{1,40}$/.test(name))continue;
  // Native CyTube stores username in its second child. Verify its text before styling.
  const label=[...row.children].find(el=>el.textContent.trim()===name);
  if(!label)continue;
  const cls="userlist-"+name;
  for(const c of [...label.classList])if(c.startsWith("userlist-")&&c!==cls)label.classList.remove(c);
  if(!label.classList.contains(cls))label.classList.add(cls);
  if(!row.id||row.id.startsWith("useritem-")){if(row.id!=="useritem-"+name)row.id="useritem-"+name}
  if(!label.id||label.id.startsWith("userlist-")){if(label.id!==cls)label.id=cls}
 }
}
function clean(root){
 if(!root||root.nodeType!==1)return;
 const nodes=[];
 if(root.matches("[title],[data-original-title]"))nodes.push(root);
 nodes.push(...root.querySelectorAll("[title],[data-original-title]"));
 for(const el of nodes){
  if(!el.closest("#queue .queue_entry"))continue;
  for(const attr of ["title","data-original-title"]){
   if(/^\s*added\s+by\s*:/i.test(el.getAttribute(attr)||""))el.removeAttribute(attr);
  }
 }
}
function install(){
 if(!d.body||!w.jQuery)return false;
 let scheduled=false,usersDirty=true;const dirty=new Set();
 function update(){scheduled=false;if(usersDirty){usersDirty=false;userlist()}for(const root of dirty)if(root.isConnected)clean(root);dirty.clear()}
 function schedule(){if(!scheduled){scheduled=true;w.setTimeout(update,50)}}
 const queue=d.querySelector("#queue");if(queue)dirty.add(queue);update();
 new MutationObserver(records=>{
  for(const r of records){
   const el=r.target.nodeType===1?r.target:r.target.parentElement;
   if(el?.closest("#userlist"))usersDirty=true;
   if(el?.closest("#queue")){
    if(r.type==="attributes"&&r.attributeName!=="class")dirty.add(el);
    else if(r.type==="childList")for(const n of r.addedNodes)if(n.nodeType===1)dirty.add(n);
   }
   for(const n of r.addedNodes)if(n.nodeType===1){
    if(n.matches("#userlist")||n.querySelector("#userlist"))usersDirty=true;
    if(n.matches("#queue"))dirty.add(n);else if(n.querySelector("#queue"))dirty.add(n.querySelector("#queue"));
   }
  }
  if(usersDirty||dirty.size)schedule();
 }).observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","title","data-original-title"]});
 w.setInterval(()=>{usersDirty=true;const q=d.querySelector("#queue");if(q)dirty.add(q);schedule()},15000);
 return true;
}
if(!install()){let n=0;const t=w.setInterval(()=>{if(install()||++n>=120)w.clearInterval(t)},250)}
})(window,document);


/* RDH native presence notifications: no Xaekai hooks or chat renderer overrides. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhPresenceDissolve)return;
const state=w.__rdhPresenceDissolve={delay:7000,duration:850,marked:0};
const seen=new WeakSet();
const pattern=/^(?:\[\d{1,2}:\d{2}(?::\d{2})?\]\s*)?(?:\[server\]\s*:\s*)?[a-z0-9_-]{1,40}\s+(?:has\s+)?(?:joined|left|disconnected)(?:\s+(?:from\s+)?(?:the\s+)?(?:channel|room))?(?:\s+\(aliases:\s*[^)\r\n]*\))?[.!]?\s*$/i;
function install(){
 if(!d.body)return false;
 const style=d.createElement("style");style.id="rdh-presence-dissolve";
 style.textContent="#messagebuffer .rdh-presence-dissolve{overflow:hidden!important;box-sizing:border-box;transition:opacity .85s ease,max-height .85s ease,margin .85s ease,padding .85s ease,transform .85s ease,border-color .85s ease!important}"+
 "#messagebuffer .rdh-presence-fading{opacity:0!important;max-height:0!important;min-height:0!important;margin-top:0!important;margin-bottom:0!important;padding-top:0!important;padding-bottom:0!important;border-color:transparent!important;transform:translateY(-3px);pointer-events:none!important}"+
 "@media(prefers-reduced-motion:reduce){#messagebuffer .rdh-presence-dissolve{transition:opacity .15s linear!important}}";
 (d.head||d.documentElement).appendChild(style);
 function mark(row){
  if(!row||seen.has(row)||row.parentElement?.id!=="messagebuffer")return;
  // The native server renderer may use escaped [server] class names.
  const serverClass=[...row.classList].some(c=>c.startsWith("chat-msg-")&&c.slice(9).replace(/[^a-z]/gi,"").toLowerCase()==="server");
  const typed=row.matches(".server-msg,.server-whisper")||!!row.querySelector(".server-whisper,.server-msg");
  if(!serverClass&&!typed)return;
  // Timestamp and message can each carry server-whisper; inspect the full row,
  // not the first matching span (which is often just the timestamp).
  const text=(row.textContent||"").replace(/\s+/g," ").trim();
  if(!pattern.test(text))return;
  seen.add(row);state.marked++;row.dataset.rdhPresenceDissolve="pending";
  w.setTimeout(()=>{
   if(!row.isConnected)return;
   row.style.maxHeight=row.getBoundingClientRect().height+"px";
   row.classList.add("rdh-presence-dissolve");void row.offsetHeight;
   row.dataset.rdhPresenceDissolve="fading";row.classList.add("rdh-presence-fading");
   w.setTimeout(()=>{if(row.isConnected&&row.dataset.rdhPresenceDissolve==="fading")row.remove()},state.duration+80);
  },state.delay);
 }
 function scan(){const b=d.getElementById("messagebuffer");if(b)for(const row of b.children)mark(row)}
 let queued=false;
 function schedule(){if(!queued){queued=true;w.setTimeout(()=>{queued=false;scan()},30)}}
 scan();
 new MutationObserver(records=>{
  for(const r of records){const el=r.target.nodeType===1?r.target:r.target.parentElement;if(el?.closest("#messagebuffer")||[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==="messagebuffer"||n.querySelector("#messagebuffer")))){schedule();break}}
 }).observe(d.body,{childList:true,subtree:true,characterData:true});
 return true;
}
if(!install()){let n=0;const t=w.setInterval(()=>{if(install()||++n>=120)w.clearInterval(t)},250)}
})(window,document);


/* RDH clickable newsletter commands. A deliberate click sends the same
   chat command as typing it; the bot's existing private reply is unchanged. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhNewsletterCommands)return;
const state=w.__rdhNewsletterCommands={lastSend:0};
const commands=new Set(["!won","!torch"]);
function install(){
 if(!d.body)return false;
 const style=d.createElement("style");style.id="rdh-newsletter-command-style";
 style.textContent="#motd .rdh-newsletter-command{display:inline-flex!important;align-items:center;justify-content:center;vertical-align:baseline;padding:2px 7px;margin:0 2px;border:1px solid #397f90;border-radius:4px;background:#102c35;color:#a1f9ff;font:inherit;font-weight:700;line-height:1.3;cursor:pointer;white-space:nowrap}"+
 "#motd .rdh-newsletter-command:hover,#motd .rdh-newsletter-command:focus-visible{color:#fff;border-color:#7df3ff;background:#194653;outline-offset:2px}"+
 "#motd .rdh-newsletter-status{display:block;color:#a1f9ff;font-size:11px;line-height:1.4;margin-top:4px}"+
 "@media (pointer:coarse),(hover:none){#motd .rdh-newsletter-command{min-height:44px;min-width:44px;padding:4px 9px;touch-action:manipulation}}";
 (d.head||d.documentElement).appendChild(style);
 function status(rules,msg){
  const host=d.querySelector("#motd .rdh-newsletter-controls")?.parentElement||rules;
  let el=host.querySelector(".rdh-newsletter-status");
  if(!el){el=d.createElement("span");el.className="rdh-newsletter-status";el.setAttribute("role","status");el.setAttribute("aria-live","polite");(host===rules?(rules.querySelector(":scope > div")||rules):host).append(el)}
  el.textContent=msg;
 }
 function wire(){
  const motd=d.getElementById("motd");if(!motd)return;
  const rules=[...motd.querySelectorAll("details")].find(e=>/House Rules/i.test(e.querySelector("summary")?.textContent||""));if(!rules)return;
  for(const el of [...motd.querySelectorAll(".rdh-newsletter-controls b,.rdh-newsletter-controls strong,.rdh-newsletter-controls code,details b,details strong,details code")]){
   const cmd=el.textContent.trim().toLowerCase();
   if(!commands.has(cmd)||el.closest(".rdh-newsletter-command")||!el.parentElement)continue;
   const btn=d.createElement("button");btn.type="button";btn.className="rdh-newsletter-command";btn.dataset.command=cmd;btn.textContent=cmd;
   btn.setAttribute("aria-label",cmd==="!won"?"Request Wrestling Observer newsletter link":"Request Pro Wrestling Torch newsletter link");
   btn.addEventListener("click",e=>{
    e.preventDefault();e.stopPropagation();
    if(!w.socket?.connected||!w.CLIENT?.logged_in){status(rules,"Sign in and connect to chat to request a newsletter.");return}
    const now=Date.now();if(now-state.lastSend<2500){status(rules,"Please wait a moment before requesting again.");return}
    try{
     w.socket.emit("chatMsg",{msg:cmd,meta:{}});
     state.lastSend=now;status(rules,"Request sent. Check your private messages for the bot's reply.");
    }catch(err){status(rules,"Could not send the request. Try again when connected.")}
   });
   el.replaceWith(btn);
  }
 }
 let queued=false;
 const schedule=()=>{if(!queued){queued=true;w.setTimeout(()=>{queued=false;wire()},40)}};
 wire();
 new MutationObserver(records=>{
  if(records.some(r=>r.target.closest?.("#motd")||[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==="motd"||n.querySelector("#motd")))))schedule();
 }).observe(d.body,{childList:true,subtree:true});
 return true;
}
if(!install()){let n=0;const t=w.setInterval(()=>{if(install()||++n>=120)w.clearInterval(t)},250)}
})(window,document);


/* Legacy filter output compatibility. Native Baked chat stays authoritative. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhMediaCompat)return;
const state=w.__rdhMediaCompat={videos:0,audio:0};
const scope="#messagebuffer,#pmbar,.baked-pm-messages";
function url(raw){try{const u=new URL(raw);return /^(https?):$/.test(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
function senderRank(el){
 const row=el.closest('[class*="chat-msg-"]');
 const cls=[...(row?.classList||[])].find(x=>x.startsWith("chat-msg-"));
 const name=cls?.slice(9);if(!name||!w.jQuery)return -2;
 try{const item=typeof w.findUserlistItem==="function"?w.findUserlistItem(name):null;const rank=item&&Number(w.jQuery(item).data("rank"));return Number.isFinite(rank)?rank:-2}catch{return -2}
}
function video(img){
 let source=url(img.getAttribute("data-src")||img.getAttribute("src"));
 if(!source)return;
 const rank=senderRank(img),flags=img.getAttribute("data-params")||"";
 const el=d.createElement("video");el.className="webm rdh-embedded-video";el.preload="none";el.playsInline=true;el.controls=!(rank>=2&&flags.includes("c"));el.muted=!(rank>=1&&flags.includes("m"));el.loop=rank>=1&&flags.includes("l");el.autoplay=rank>=1&&flags.includes("a")&&(el.muted||rank>=2);el.volume=.33;
 if(img.classList.contains("imgur")){
  const u=new URL(source);if(u.hostname!=="i.imgur.com")return;
  u.pathname=u.pathname.replace(/\.(?:gifv|mp4|webm)$/i,"");
  for(const ext of ["mp4","webm"]){const child=d.createElement("source");child.src=u.href.replace(/([?#].*)?$/,(_,tail)=>"."+ext+(tail||""));child.type="video/"+ext;el.append(child);}
 }else el.src=source;
 const anchor=img.closest("a");if(anchor){anchor.after(el);img.remove();if(!anchor.textContent.trim()&&!anchor.querySelector("span")){anchor.textContent="Open video";}}else img.replaceWith(el);
 state.videos++;
}
function sound(span){
 if(span.classList.contains("rdh-media-parsed")||span.querySelector("audio"))return;
 const source=url((span.getAttribute("data-proto")||"")+(span.getAttribute("data-path")||""));if(!source)return;
 const audio=d.createElement("audio");audio.preload="none";audio.volume=.4;audio.src=source;audio.controls=true;audio.className="rdh-embedded-audio";
 // Do not create unrestricted autoplay from anonymous/unknown senders.
 if(span.classList.contains("autoplay")&&senderRank(span)>=1)audio.autoplay=true;
 span.classList.add("rdh-media-parsed","parsed");span.style.removeProperty("display");span.append(audio);state.audio++;
}
function install(){
 if(!d.body)return false;
 const style=d.createElement("style");style.id="rdh-media-compat-style";style.textContent="#messagebuffer video.rdh-embedded-video,#pmbar video.rdh-embedded-video,.baked-pm-messages video.rdh-embedded-video{display:block;max-width:100%;max-height:360px;height:auto} .rdh-media-parsed{display:inline-block!important;max-width:100%;vertical-align:middle} .rdh-embedded-audio{display:block;max-width:100%;width:250px;height:38px}";
 (d.head||d.documentElement).append(style);
 function scan(){for(const root of d.querySelectorAll(scope)){root.querySelectorAll("img.webm").forEach(video);root.querySelectorAll(".sound-embed:not(.rdh-media-parsed)").forEach(sound)}}
 let queued=false;function schedule(){if(!queued){queued=true;w.setTimeout(()=>{queued=false;scan()},30)}}
 scan();new MutationObserver(records=>{if(records.some(r=>r.target.closest?.(scope)||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(scope)||n.querySelector(scope)))))schedule()}).observe(d.body,{childList:true,subtree:true});
 return true;
}
if(!install()){let n=0;const t=w.setInterval(()=>{if(install()||++n>=120)w.clearInterval(t)},250)}
})(window,document);


/* RDH chat editing hotkeys: scoped to chat/PM inputs, no legacy moderation hooks. */
(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhChatHotkeys)return;
w.__rdhChatHotkeys={version:"1.1"};
const isInput=e=>!!e?.matches?.("#chatline,.pm-input")&&typeof e.selectionStart==="number"&&!e.disabled&&!e.readOnly;
const plain={p:".pic",b:"**",i:"__",s:"spoiler",m:"flop",f:"flip","/":"tilt-forward","\\":"tilt-reverse","\x60":"~~"};
const shifted={b:"blur",s:"shake"};
const braced=new Set(["spoiler","flop","flip","tilt-forward","tilt-reverse","blur","shake"]);
let shift=false;
function edit(el,insert,start,end,selectStart,selectEnd){
 el.setRangeText(insert,start,end,"end");
 el.setSelectionRange(selectStart,selectEnd);
 el.dispatchEvent(new Event("input",{bubbles:true}));
}
w.addEventListener("keydown",e=>{
 shift=e.shiftKey||e.key==="Shift";
 if(!isInput(e.target)||!e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const key=e.key.toLowerCase(),tag=(e.shiftKey?shifted:plain)[key];if(!tag)return;
 const el=e.target,start=el.selectionStart,end=el.selectionEnd,selected=el.value.slice(start,end);
 const wrap=braced.has(tag),suffix=tag===".pic",open=suffix?"":wrap?"["+tag+"]\u200a":tag,close=suffix?tag:wrap?"\u200a[/"+tag+"]":tag;
 const replacement=open+selected+close;
 const caret=suffix?start+replacement.length:start+open.length;
 e.preventDefault();e.stopImmediatePropagation();
 edit(el,replacement,start,end,caret,selected&&!suffix?caret+selected.length:caret);
},true);
w.addEventListener("keyup",e=>{shift=e.shiftKey&&e.key!=="Shift"},true);
w.addEventListener("blur",()=>{shift=false});
w.addEventListener("paste",e=>{
 const el=e.target;if(!isInput(el)||!shift)return;
 const text=e.clipboardData?.getData("text/plain");if(!text||text!==text.trim())return;
 let u;try{u=new URL(text)}catch{return}
 if(!/^https?:$/.test(u.protocol)||u.username||u.password)return;
 const suffix=/\.(?:png|gif|jpe?g|webp|avif)$/i.test(u.pathname)?".pic":/\.(?:mp4|webm|m4v)$/i.test(u.pathname)?".vid":u.hostname==="i.imgur.com"&&/\.gifv$/i.test(u.pathname)?".embed":"";
 if(!suffix)return;
 const start=el.selectionStart,end=el.selectionEnd,out=text+suffix;
 e.preventDefault();e.stopImmediatePropagation();edit(el,out,start,end,start+out.length,start+out.length);
},true);
})(window,document);

/* RDH playlist layout and countdown fix v1.1.5.
 * Append after the existing RDH custom JavaScript. Remove this block to revert.
 * Only modifies presentation in the RDH channel; never changes queue contents.
 */
(function (w, d) {
  'use strict';
  if (!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname) || w.__rdhPlaylistMetaFix) return;
  w.__rdhPlaylistMetaFix = { version: '1.1.5' };
  const style = d.createElement('style');
  style.id = 'rdh-playlist-meta-fix';
  style.textContent = `
    /* Featured-show source actions are public, independent of native mod permissions. */
    #queue li.queue_entry.rdh-featured .rdh-url-line {
      order: 1 !important; align-items: center !important; gap: 4px !important;
      flex: 0 0 auto !important; flex-wrap: nowrap !important; min-width: 0 !important;
      margin: 0 !important; white-space: nowrap !important;
      visibility: visible !important; pointer-events: auto !important;
    }
    #queue li.queue_entry.rdh-featured:hover .rdh-url-line,
    #queue li.queue_entry.rdh-featured:focus-within .rdh-url-line {
      display: inline-flex !important;
    }
    #queue li.queue_entry.rdh-featured .rdh-url-line > .rdh-video-url-pill,
    #queue li.queue_entry.rdh-featured .rdh-url-line > .rdh-open-video-pill {
      flex: 0 0 auto !important; min-width: 0 !important; min-height: 0 !important;
      height: 21px; padding: 1px 7px !important; white-space: nowrap !important;
    }
    @media (hover:none), (pointer:coarse) {
      #queue li.queue_entry.rdh-featured .rdh-url-line { display:inline-flex !important; }
      #queue li.queue_entry.rdh-featured .rdh-url-line > .rdh-video-url-pill,
      #queue li.queue_entry.rdh-featured .rdh-url-line > .rdh-open-video-pill { min-height:32px !important; }
    }
    @media (max-width:600px) {
      #queue li.queue_entry.rdh-featured .native-queue-details { flex-wrap:wrap !important; }
    }
    #queue .queue_entry .rdh-attribution-group { display: contents !important; }
    #queue .queue_entry .rdh-fixed-details {
      display: flex !important; align-items: center; justify-content: flex-start !important;
      gap: 4px 8px; flex-wrap: wrap; min-width: 0; max-width: 100%;
    }
    #queue .queue_entry .rdh-fixed-meta {
      display: inline-flex !important; align-items: center; justify-content: flex-start;
      flex: 0 1 auto; flex-wrap: wrap; gap: 4px 7px; min-width: 0;
      max-width: 100%; vertical-align: middle; font-size: 11px;
      line-height: 18px; margin: 0; text-align: left;
    }
    #queue .queue_entry > .rdh-fixed-meta { display: flex !important; }
    #queue .queue_entry .rdh-fixed-clock { white-space: nowrap; font-variant-numeric: tabular-nums; }
    #queue .queue_entry .rdh-fixed-actions {
      display: inline-flex !important; align-items: center; flex: 0 0 auto;
      gap: 4px; visibility: hidden;
    }
    #queue .queue_entry:hover .rdh-fixed-actions,
    #queue .queue_entry:focus-within .rdh-fixed-actions { visibility: visible; }
    #queue .queue_entry .rdh-fixed-button {
      display: inline-flex !important; align-items: center; justify-content: center;
      white-space: nowrap !important; word-break: normal !important; overflow-wrap: normal !important;
      flex: 0 0 auto !important; width: auto !important; min-width: max-content;
      height: 21px; box-sizing: border-box; padding: 1px 7px !important;
      margin: 0 !important; font-size: 11px; line-height: 17px;
      border: 1px solid #397f90; border-radius: 4px; color: #b6f7ff;
      background: #102c35; cursor: pointer; text-decoration: none !important;
    }
    #queue .queue_entry .rdh-fixed-button:hover,
    #queue .queue_entry .rdh-fixed-button:focus-visible { color: white; background: #194653; border-color: #7df3ff; }
    /* Override the native multi-column grid only for compact rows. */
    #queue li.queue_entry.rdh-compact-row {
      display: grid !important; grid-template-columns: minmax(0, 1fr) !important;
      grid-template-rows: auto auto !important; grid-auto-rows: auto !important;
      grid-template-areas: none !important; align-items: center !important;
      row-gap: 1px !important; column-gap: 0 !important;
      min-height: 0 !important; height: auto !important;
    }
    #queue li.queue_entry.rdh-compact-row > * {
      grid-column: 1 / -1 !important; grid-row: auto !important; grid-area: auto / 1 / auto / -1 !important;
      min-width: 0 !important;
    }
    #queue li.queue_entry.rdh-compact-row > .rdh-compact-titleline {
      display: flex !important; align-items: center !important; gap: 5px !important;
      width: 100% !important; margin: 0 !important; padding: 0 !important;
      height: auto !important; min-height: 23px !important;
    }
    #queue li.queue_entry.rdh-compact-row .rdh-compact-titleline > .qe_title {
      flex: 0 1 auto !important; min-width: 0 !important; width: auto !important; max-width: none !important;
      display: block !important; overflow: hidden !important; text-overflow: ellipsis !important;
      white-space: nowrap !important; float: none !important; margin: 0 !important;
    }
    #queue li.queue_entry.rdh-compact-row .rdh-compact-titleline > .qe_time {
      order: 2 !important; float: none !important; flex: 0 0 auto !important; margin: 0 0 0 auto !important;
      white-space: nowrap !important;
    }
    #queue li.queue_entry.rdh-compact-row .native-queue-details > .rdh-compact-controls {
      display: none !important; float: none !important; clear: none !important;
      width: auto !important; min-width: 0 !important; max-width: 68% !important;
      order: 3 !important; margin: 0 !important; padding: 0 !important; height: auto !important;
      flex: 0 1 auto !important; align-items: center !important; flex-wrap: nowrap !important;
      overflow-x: auto !important; overflow-y: hidden !important; scrollbar-width: thin;
      white-space: nowrap !important;
    }
    /* Native playlist actions are closed by default, including during hover.
       Only an authenticated moderator's explicit context-menu gesture opens them. */
    #queue li.queue_entry:not(.rdh-mod-actions-open) .rdh-compact-controls,
    #queue li.queue_entry:not(.rdh-mod-actions-open) .btn-group:has(.qbtn-play,.qbtn-next,.qbtn-delete,.qbtn-tmp,.qbtn-original,.qbtn-mark),
    #queue li.queue_entry:not(.rdh-mod-actions-open) .native-queue-actions,
    #queue li.queue_entry:not(.rdh-mod-actions-open) .native-queue-buttons {
      display: none !important;
    }
    #queue.rdh-mod-actions-authorized li.queue_entry.rdh-compact-row.rdh-mod-actions-open .native-queue-details > .rdh-compact-controls {
      display: inline-flex !important;
    }
    #queue:not(.rdh-mod-actions-authorized) li.queue_entry .rdh-compact-controls,
    #queue:not(.rdh-mod-actions-authorized) li.queue_entry .btn-group:has(.qbtn-play,.qbtn-next,.qbtn-delete,.qbtn-tmp,.qbtn-original,.qbtn-mark),
    #queue:not(.rdh-mod-actions-authorized) li.queue_entry .native-queue-actions,
    #queue:not(.rdh-mod-actions-authorized) li.queue_entry .native-queue-buttons {
      display: none !important;
    }
    #queue li.queue_entry.rdh-compact-row .rdh-compact-controls > .btn,
    #queue li.queue_entry.rdh-compact-row .rdh-compact-controls > button,
    #queue li.queue_entry.rdh-compact-row .rdh-compact-controls > a {
      display: inline-flex !important; align-items: center !important; float: none !important;
      flex: 0 0 auto !important; min-width: 0 !important; width: auto !important;
      white-space: nowrap !important; padding: 1px 4px !important;
      margin: 0 !important; line-height: 18px !important; height: 22px !important;
    }
    #queue li.queue_entry.rdh-compact-row .rdh-compact-controls .qbtn-original { padding-inline: 3px !important; }
    #queue li.queue_entry.rdh-compact-row .native-queue-details,
    #queue li.queue_entry.rdh-compact-row .rdh-fixed-details {
      display: flex !important; flex-wrap: nowrap !important; align-items: center !important;
      justify-content: flex-start !important; gap: 2px 8px !important;
      min-height: 19px !important; padding: 0 !important; margin: 0 !important;
      width: 100% !important; min-width: 0 !important;
    }
    #queue li.queue_entry.rdh-compact-row .rdh-fixed-meta {
      flex: 0 0 auto !important; flex-wrap: nowrap !important; gap: 3px !important;
    }
    #queue .queue_entry .rdh-fixed-actions { display: none !important; }
    #queue li.queue_entry.rdh-compact-row .rdh-fixed-meta { order: 1 !important; }
    #queue li.queue_entry.rdh-compact-row .native-queue-uploader {
      flex: 0 0 auto !important; width: auto !important; max-width: 100% !important;
      margin: 0 !important; white-space: nowrap !important;
    }
    #queue li.queue_entry.rdh-compact-row > .qe_clear,
    #queue li.queue_entry.rdh-compact-row .rdh-compact-empty { display: none !important; }
    @media (hover:none), (pointer:coarse) {
      #queue.rdh-mod-actions-authorized li.queue_entry.rdh-compact-row.rdh-mod-actions-open .native-queue-details > .rdh-compact-controls {
        max-width: 57% !important;
      }
      #queue li.queue_entry.rdh-compact-row .rdh-compact-controls > .btn { min-height: 32px !important; }
    }
    #queue .queue_entry .rdh-hidden-native-time { display: none !important; }
    @media (hover: none), (pointer: coarse) {
      #queue .queue_entry .rdh-fixed-actions { visibility: visible; }
      #queue .queue_entry .rdh-fixed-button { height: 32px; }
    }
  `;
  (d.head || d.documentElement).appendChild(style);
  const rowsSelector = '#queue .queue_entry';
  const nativePattern = /^\s*(?:Time\s+left|Time\s+till\s+plays)\s*[:.…]*\s*(?:(\d+(?::\d{1,2}){1,2}))?\s*$/i;
  function parseTime(value) {
    const m = String(value ?? '').trim().match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
    if (!m || +m[2] >= 60 || (m[3] !== undefined && +m[3] >= 60)) return null;
    return m[3] === undefined ? +m[1] * 60 + +m[2] : +m[1] * 3600 + +m[2] * 60 + +m[3];
  }
  function formatTime(seconds) {
    const n = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
  }
  function mediaFor(row) { try { return w.jQuery?.(row).data('media') || null; } catch (_) { return null; } }
  function durationFor(row) {
    const media = mediaFor(row);
    for (const raw of [media?.seconds, media?.duration]) {
      if (raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw)) && Number(raw) > 0) return Number(raw);
    }
    const n = parseTime(row.querySelector('.qe_time')?.textContent);
    return n !== null && n > 0 ? n : null;
  }
  function keyFor(row) {
    if (!row) return null;
    try { const uid = w.jQuery?.(row).data('uid'); if (uid !== undefined && uid !== null) return 'uid:' + uid; } catch (_) {}
    return row;
  }
  function nativeTimer(row) {
    const els = row.querySelectorAll('span, small, div, p');
    for (let i = els.length - 1; i >= 0; i--) {
      const el = els[i];
      if (el.closest('.rdh-fixed-meta,.rdh-url-line,.btn-group') || el.querySelector('button,a,input,.qe_title')) continue;
      const match = el.textContent.match(nativePattern);
      if (match) return { el, value: match[1] ? parseTime(match[1]) : null };
    }
    return null;
  }
  function sourceURL(row) {
    let raw = row.querySelector('a.qbtn-original[href]')?.getAttribute('href') || row.querySelector('.rdh-url-line')?.dataset.url;
    if (!raw && typeof w.formatURL === 'function') { try { raw = w.formatURL(mediaFor(row)); } catch (_) {} }
    if (!raw || raw === '#') return null;
    try { const url = new URL(raw, w.location.href); return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : null; } catch (_) { return null; }
  }
  async function copyURL(url) {
    if (w.navigator.clipboard?.writeText) { try { await w.navigator.clipboard.writeText(url); return; } catch (_) {} }
    const field = d.createElement('textarea'); field.value = url; field.style.cssText = 'position:fixed;left:-9999px;top:0';
    d.body.append(field); field.select();
    try { if (!d.execCommand('copy')) throw Error('Copy failed'); } finally { field.remove(); }
  }
  function setActions(meta, row) {
    const url = row.matches('.rdh-featured') ? sourceURL(row) : null;
    let actions = meta.querySelector('.rdh-fixed-actions');
    if (!url) { actions?.remove(); return; }
    if (actions?.dataset.url === url) return;
    actions?.remove();
    actions = d.createElement('span'); actions.className = 'rdh-fixed-actions'; actions.dataset.url = url;
    const copy = d.createElement('button'); copy.type = 'button'; copy.className = 'rdh-fixed-button'; copy.textContent = 'Copy video URL'; copy.title = url;
    copy.addEventListener('click', async e => {
      e.preventDefault(); e.stopPropagation();
      try { await copyURL(url); copy.textContent = 'Copied!'; }
      catch (_) { copy.textContent = 'Copy failed'; }
      w.setTimeout(() => { copy.textContent = 'Copy video URL'; }, 1400);
    });
    const open = d.createElement('a'); open.className = 'rdh-fixed-button'; open.href = url; open.target = '_blank'; open.rel = 'noopener noreferrer'; open.textContent = 'Open video';
    open.addEventListener('click', e => e.stopPropagation());
    actions.append(copy, open); meta.append(actions);
  }
  function compactRow(row) {
    const title = row.querySelector('.qe_title'), time = row.querySelector('.qe_time');
    if (!title || !time) return;
    const original = row.querySelector('a.qbtn-original,button.qbtn-original');
    if (original) {
      original.setAttribute('aria-label','Open original video');
      original.setAttribute('title','Open original video');
      // Keep the actual icon and event handlers; replace only the label.
      for (const node of [...original.childNodes]) {
        if (node.nodeType === 3 && /open\s+original/i.test(node.textContent)) node.textContent = ' Original';
        else if (node.nodeType === 1 && !node.matches('i,svg,.glyphicon,.fa,[class*="icon"]') && /^\s*open\s+original\s*$/i.test(node.textContent)) node.textContent = 'Original';
      }
    }
    const probe = original || row.querySelector('.qbtn-play,.qbtn-next,.qbtn-delete,.qbtn-tmp');
    // Ordinary viewers may have no native action buttons at all.
    // Still compact featured rows so public URL actions stay beside the title.
    let controls = probe?.closest('.btn-group,.native-queue-actions,.native-queue-buttons') || null;
    if (controls && (controls===row || !row.contains(controls) || controls.contains(title) || controls.contains(time))) controls=null;
    if (!controls && !row.matches('.rdh-featured')) return;
    const outer = controls?.parentElement;
    if (outer && outer !== row && outer.matches('.native-queue-actions,.native-queue-buttons') && !outer.contains(title) && !outer.contains(time)) controls = outer;
    let line = row.querySelector('.rdh-compact-titleline');
    const oldParents = [title.parentElement,time.parentElement,controls?.parentElement];
    if (!line) {
      line = d.createElement('div'); line.className = 'rdh-compact-titleline';
      let root=title;
      while(root.parentElement && root.parentElement!==row)root=root.parentElement;
      if(root.parentElement!==row)return;
      row.insertBefore(line,root);
    }
    controls?.classList.add('rdh-compact-controls');
    if(title.parentElement!==line)line.prepend(title);
    const details=row.querySelector('.native-queue-details');
    if(controls && details && controls.parentElement!==details)details.append(controls);
    const publicLinks=row.querySelector('.rdh-url-line');
    if(publicLinks && publicLinks.parentElement!==line)line.append(publicLinks);
    if(time.parentElement!==line || line.lastElementChild!==time)line.append(time);
    row.classList.add('rdh-compact-row');
    for (const parent of oldParents) {
      if (!parent || parent===row || parent===line || !row.contains(parent)) continue;
      if (!parent.textContent.trim() && !parent.querySelector('button,a,input,img,svg')) parent.classList.add('rdh-compact-empty');
    }
    // The public tagged-show group is separate from the native moderator toolbar.
    const meta=row.querySelector('.rdh-fixed-meta');
    meta?.querySelector('.rdh-fixed-actions')?.remove();
  }
  function updateRow(row, label, native) {
    let meta = row.querySelector('.rdh-fixed-meta');
    const host = row.querySelector('.native-queue-details') || native?.el.parentElement || row;
    if (host !== row && !host.matches('.rdh-attribution-group')) host.classList.add('rdh-fixed-details');
    if (!meta) { meta = d.createElement('span'); meta.className = 'rdh-fixed-meta'; }
    if (meta.parentElement !== host) host.append(meta);
    let clock = meta.querySelector('.rdh-fixed-clock');
    if (!clock) { clock = d.createElement('span'); clock.className = 'rdh-fixed-clock'; meta.prepend(clock); }
    if (clock.textContent !== label) clock.textContent = label;
    if (native?.el && !native.el.contains(meta)) native.el.classList.add('rdh-hidden-native-time');
    compactRow(row);
    // Public URL actions are managed by the tagged-show layer, not the timer.
  }
  let anchor = null, attached = null;
  function attachSocket() {
    const sock = w.socket;
    if (!sock || typeof sock.on !== 'function' || attached === sock) return;
    attached = sock;
    sock.on('changeMedia', () => { anchor = null; });
    sock.on('setCurrent', () => { anchor = null; });
    sock.on('mediaUpdate', data => {
      const row = d.querySelector(rowsSelector + '.queue_active');
      if (!row || typeof data?.currentTime !== 'number' || !Number.isFinite(data.currentTime) || data.currentTime < 0 || typeof data.paused !== 'boolean') return;
      const media = mediaFor(row);
      if (data.id && media?.id && data.id !== media.id) return;
      anchor = { key: keyFor(row), time: data.currentTime, paused: data.paused, at: w.performance.now() };
    });
  }
  function tick() {
    attachSocket();
    const rows = [...d.querySelectorAll(rowsSelector)];
    const active = rows.findIndex(row => row.classList.contains('queue_active'));
    if (active < 0) return;
    const playing = rows[active], native = nativeTimer(playing), total = durationFor(playing);
    let remaining = native?.value ?? null;
    if (anchor && anchor.key === keyFor(playing) && total !== null) {
      const elapsed = anchor.time + (anchor.paused ? 0 : (w.performance.now() - anchor.at) / 1000);
      remaining = Math.max(0, Math.min(total, total - elapsed));
    }
    // Without a trustworthy playback reference leave the native timer alone.
    if (remaining === null) return;
    let eta = remaining;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      compactRow(row);
      if (i < active) {
        row.querySelector('.rdh-fixed-meta')?.remove();
        row.querySelectorAll('.rdh-hidden-native-time').forEach(el => el.classList.remove('rdh-hidden-native-time'));
        continue;
      }
      const old = i === active ? native : nativeTimer(row);
      const label = i === active ? 'Time left: ' + formatTime(remaining) : 'Time till plays: ' + (eta === null ? 'Unavailable' : formatTime(eta));
      updateRow(row, label, old);
      if (i > active) { const length = durationFor(row); eta = eta === null || length === null ? null : eta + length; }
    }
  }
  let openModRow = null;
  function canModerate() {
    return !!w.CLIENT?.logged_in && Number(w.CLIENT.rank) >= 2;
  }
  function closeModActions() {
    if (openModRow) openModRow.classList.remove('rdh-mod-actions-open');
    openModRow = null;
    d.querySelectorAll('#queue .rdh-mod-actions-open').forEach(row=>row.classList.remove('rdh-mod-actions-open'));
  }
  function syncModAccess() {
    const allowed=canModerate();
    const queue=d.querySelector('#queue');
    queue?.classList.toggle('rdh-mod-actions-authorized',allowed);
    if (!allowed || (openModRow && !openModRow.isConnected)) closeModActions();
    return allowed;
  }
  d.addEventListener('contextmenu',e=>{
    const row=e.target?.closest?.(rowsSelector);
    if (!row || !syncModAccess()) return;
    if (e.target.closest('.rdh-url-line,.rdh-compact-controls,input,textarea')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const wasOpen=row===openModRow;
    closeModActions();
    if(wasOpen)return;
    compactRow(row);
    openModRow=row;
    row.classList.add('rdh-mod-actions-open');
    w.requestAnimationFrame(()=>{if(openModRow===row&&syncModAccess())compactRow(row)});
  },true);
  d.addEventListener('pointerdown',e=>{
    if(openModRow && !openModRow.contains(e.target))closeModActions();
  },true);
  d.addEventListener('keydown',e=>{if(e.key==='Escape')closeModActions()},true);
  function safeTick() { try { syncModAccess(); tick(); } catch (error) { console.warn('[RDH playlist fix]', error); } }
  // Native action groups are created lazily in some Baked layouts.
  const refreshCompact = e => { const row=e.target?.closest?.(rowsSelector); if(row) w.requestAnimationFrame(()=>compactRow(row)); };
  d.addEventListener('pointerover', refreshCompact, true);
  d.addEventListener('focusin', refreshCompact, true);
  safeTick();
  w.setInterval(safeTick, 1000);
})(window, document);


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
