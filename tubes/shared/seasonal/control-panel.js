/* Draft-only configuration editor. Never writes channel settings. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const presets=new Set(['halloween','christmas','celebration']);
let channels=[],draft={enabled:false,channels:[]},ready=false;
const selected=new Set();
const normalize=s=>String(s).toLowerCase();
const utc=s=>{if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s))return null;const d=new Date(s+'Z');return Number.isFinite(+d)&&d.toISOString().slice(0,16)===s?d.toISOString():null};
const iso=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,16)===s.slice(0,16);
const message=(s,error=false)=>{$('status').textContent=s;$('status').classList.toggle('error',error)};
const visible=()=>channels.filter(c=>normalize(c).includes(normalize($('filter').value.trim())));
const configText=()=>JSON.stringify(draft,null,2)+'\n';
function drawChannels(){
 const frag=document.createDocumentFragment();
 for(const c of visible()){
  const l=document.createElement('label');l.className='inline';
  const i=document.createElement('input');i.type='checkbox';i.checked=selected.has(c);i.value=c;
  i.addEventListener('change',()=>{if(i.checked)selected.add(c);else selected.delete(c);draw()});
  l.append(i,document.createTextNode(c));frag.append(l);
 }
 $('channels').replaceChildren(frag);$('count').textContent=selected.size+' selected / '+channels.length+' registered';
}
function draw(){
 drawChannels();$('enabled').checked=draft.enabled;
 for(const id of ['all','none','apply','remove','download','copy','import'])$(id).disabled=!ready||(['apply','remove','none'].includes(id)&&!selected.size);
 const frag=document.createDocumentFragment();
 for(const row of draft.channels){
  const tr=document.createElement('tr');
  for(const value of [row.channel,row.preset,row.start,row.end,!draft.enabled||!row.enabled?'Disabled':Date.now()<Date.parse(row.start)?'Scheduled':Date.now()>=Date.parse(row.end)?'Expired':'Active if deployed']){
   const td=document.createElement('td');td.textContent=value;tr.append(td);
  }
  const td=document.createElement('td'),b=document.createElement('button');b.textContent='Remove';b.setAttribute('aria-label','Remove '+row.channel);b.onclick=()=>{draft.channels=draft.channels.filter(x=>x.channel!==row.channel);draw()};td.append(b);tr.append(td);frag.append(tr);
 }
 $('rows').replaceChildren(frag);$('json').textContent=configText();
}
function validate(value){
 if(!value||typeof value.enabled!=='boolean'||!Array.isArray(value.channels))throw Error('Invalid configuration');
 const seen=new Set(),rows=[];
 for(const x of value.channels){
  const c=channels.find(c=>normalize(c)===normalize(x?.channel));
  if(!c||seen.has(c)||typeof x.enabled!=='boolean'||!presets.has(x.preset)||!iso(x.start)||!iso(x.end)||Date.parse(x.start)>=Date.parse(x.end))throw Error('Invalid or duplicate channel schedule');
  seen.add(c);rows.push({channel:c,enabled:x.enabled,preset:x.preset,start:new Date(x.start).toISOString(),end:new Date(x.end).toISOString()});
 }
 return {enabled:value.enabled,channels:rows.sort((a,b)=>a.channel.localeCompare(b.channel))};
}
$('filter').oninput=drawChannels;
$('all').onclick=()=>{visible().forEach(c=>selected.add(c));draw()};
$('none').onclick=()=>{selected.clear();draw()};
$('apply').onclick=()=>{
 const start=utc($('start').value),end=utc($('end').value);
 if(!start||!end||Date.parse(start)>=Date.parse(end)){message('Enter valid UTC start and end times; end must be later.',true);return}
 const rows=draft.channels.filter(x=>!selected.has(x.channel));
 for(const channel of selected)rows.push({channel,enabled:true,preset:$('preset').value,start,end});
 draft=validate({enabled:draft.enabled,channels:rows});draw();message('Draft updated. No live changes.');
};
$('remove').onclick=()=>{draft.channels=draft.channels.filter(x=>!selected.has(x.channel));draw();message('Selected draft schedules removed.')};
$('enabled').onchange=()=>{draft.enabled=$('enabled').checked;draw();message('Draft only; export does not deploy.')};
$('kill').onclick=()=>{draft.enabled=false;draw();message('All draft effects disabled. Live channels unchanged.')};
$('reset').onclick=()=>{draft={enabled:false,channels:[]};selected.clear();draw();message('Draft reset.')};
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([configText()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='seasonal-config.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Draft exported.')};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(configText());message('Draft copied.')}catch{message('Clipboard unavailable. Use Export JSON instead.',true)}};
$('import').onchange=async()=>{try{const f=$('import').files[0];if(!f)return;if(f.size>1000000)throw Error('File too large');draft=validate(JSON.parse(await f.text()));draft.enabled=false;draw();message('Draft imported with global enable OFF. Review before enabling.')}catch(e){message(e.message,true)}finally{$('import').value=''}};
$('show-preview').onclick=()=>{
 const host=$('preview');
 if(host.querySelector('iframe')){host.replaceChildren();host.hidden=true;$('show-preview').textContent='Preview locally';return}
 const frame=document.createElement('iframe');frame.title='Local effect preview';frame.sandbox='allow-scripts';frame.src='preview.html#'+encodeURIComponent($('preset').value);host.hidden=false;host.replaceChildren(frame);$('show-preview').textContent='Stop preview';
};
$('preset').onchange=()=>{const f=$('preview').querySelector('iframe');if(f)f.src='preview.html#'+encodeURIComponent($('preset').value)};
fetch('../../channels.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Registry unavailable');return r.json()}).then(j=>{
 if(!Array.isArray(j.channels))throw Error('Invalid registry');
 channels=[...new Set(j.channels.filter(x=>x.adminVerified===true&&typeof x.slug==='string').map(x=>x.slug))].sort((a,b)=>a.localeCompare(b));
 if(!channels.length)throw Error('No verified channels');
 ready=true;draw();message('Ready. All effects disabled by default.');
}).catch(e=>{message(e.message+'; export disabled.',true);$('count').textContent='Registry unavailable'});
draw();
})();
