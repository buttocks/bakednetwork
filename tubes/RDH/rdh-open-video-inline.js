(function(w,d){
"use strict";
if(!/^\/(tv|r)\/rdh\/?$/i.test(w.location.pathname)||w.__rdhOpenVideoPatch)return;
w.__rdhOpenVideoPatch={version:"1.1"};
const style=d.createElement("style");
style.id="rdh-open-video-inline-style";
style.textContent=
"#queue .rdh-open-video-pill{display:inline-flex!important;align-items:center;justify-content:center;padding:2px 8px;margin:0;border:1px solid #397f90;border-radius:5px;background:#102c35;color:#b6f7ff;font-size:11px;line-height:16px;cursor:pointer;pointer-events:auto!important;vertical-align:middle;position:relative;z-index:20;text-decoration:none!important;-webkit-tap-highlight-color:transparent}"+
"#queue .rdh-open-video-pill:hover,#queue .rdh-open-video-pill:focus-visible{border-color:#7df3ff;color:white;background:#194653}"+
"#queue .native-queue-details{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;flex-wrap:wrap!important;max-width:100%!important}"+
"#queue .rdh-url-line{display:none; margin:0!important;gap:4px!important;align-items:center!important;max-width:100%!important}"+
"#queue .queue_entry.rdh-featured:hover .rdh-url-line,#queue .queue_entry.rdh-featured:focus-within .rdh-url-line{display:inline-flex!important}"+
"@media (hover:none),(pointer:coarse),(max-width:767px){#queue .queue_entry.rdh-featured .rdh-url-line{display:inline-flex!important;flex-wrap:wrap}#queue .rdh-video-url-pill,#queue .rdh-open-video-pill{min-height:44px;padding:4px 10px;font-size:12px;touch-action:manipulation}}";
(d.head||d.documentElement).appendChild(style);
function attach(row){
 const line=row?.querySelector(".rdh-url-line");
 if(!line)return;
 const copy=line.querySelector(".rdh-video-url-pill");
 const raw=line.dataset.url||copy?.title||"";
 let url;try{url=new URL(raw,w.location.href)}catch{return}
 if(!/^https?:$/.test(url.protocol)||url.username||url.password)return;
 const details=row.querySelector(".native-queue-details");
 const uploader=details?.querySelector(".rdh-attribution-group,.native-queue-uploader")||details;
 if(details){if(uploader===details)details.append(line);else uploader.after(line)}
 else {const group=line.closest(".rdh-attribution-group");if(group)group.style.setProperty("display","inline-flex","important")}
 line.style.setProperty("gap","4px","important");
 if(line.querySelector(".rdh-open-video-pill"))return;
 const button=d.createElement("a");button.className="rdh-open-video-pill";button.href=url.href;button.target="_blank";button.rel="noopener noreferrer";
 button.textContent="Open video";button.title="Open source video in a new tab";
 button.setAttribute("aria-label","Open source video in a new tab");
 button.addEventListener("click",event=>event.stopPropagation());
 line.append(button);
}
function scan(){d.querySelectorAll("#queue .queue_entry.rdh-featured").forEach(attach)}
let timer=0;const schedule=()=>{if(timer)return;timer=w.setTimeout(()=>{timer=0;scan()},60)};
scan();new MutationObserver(schedule).observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class"]});
w.setInterval(scan,2000);
})(window,document);
