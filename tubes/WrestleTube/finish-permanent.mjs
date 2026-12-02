import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
import {inspectNativeControls} from '../bridge/native-control-gate.mjs';
const dir='tubes/WrestleTube/permanent',host='https://buttocks.github.io/bakednetwork/';
const fields=['externaljs','externalcss','js','css'];
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const lines=s=>norm(s).split('\n').map(x=>x.trim()).filter(Boolean).join('\n');
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const file=async n=>fs.readFile(dir+'/'+n,'utf8');
const old={js:await file('previous-external.js'),css:await file('previous-external.css')};
const supplied={js:await file('reviewed-original.js'),css:await file('reviewed-original.css')};
const candidate={js:await file('wrestling-live.js'),css:await file('wrestling-live.css')};
const motd=await file('reviewed-motd.html');
const target={js:'',css:'',externaljs:host+dir+'/wrestling-live.js',externalcss:host+dir+'/wrestling-live.css'};
const oldUrl={externaljs:host+'tubes/WrestleTube/wrestling-live.js',externalcss:'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@72a28c8b075659e26dcd91d26f379b3ee460ff1b/tubes/WrestleTube/addons/wrestling-chat-filters/channel-css-plus-filters.css'};
new Function(candidate.js);assert.ok(!/sequencerLoader|CLIENT\.modules/.test(candidate.js));
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
const snapshot=()=>p.evaluate(()=>({channel:CHANNEL.name,user:CLIENT.name,rank:CLIENT.rank,connected:!!socket.connected,loggedIn:!!CLIENT.logged_in,js:CHANNEL.js,css:CHANNEL.css,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||'',motd:JSON.stringify(CHANNEL.motd??null),other:JSON.stringify(Object.fromEntries(Object.entries(CHANNEL.opts||{}).filter(([k])=>!['externaljs','externalcss'].includes(k)).sort(([a],[b])=>a.localeCompare(b))))}));
const auth=s=>s.connected&&s.loggedIn&&s.user?.toLowerCase()==='buttocks'&&s.channel?.toLowerCase()==='wrestling'&&s.rank>=3;
const same=(a,b)=>fields.every(k=>a[k]===b[k])&&a.motd===b.motd&&a.other===b.other;
async function connect(){
 for(let i=0;i<4;i++)try{
  await p.goto('https://baked.live/tv/Wrestling',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='wrestling'&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string',null,{timeout:35000});
  const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click();
  await requireRegisteredChannel(p);await p.waitForTimeout(1800);const s=await snapshot();assert.ok(auth(s));return s;
 }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
}
async function save(from,field,value){
 assert.ok(auth(from));await requireRegisteredChannel(p);
 assert.ok(same(await snapshot(),from),'Concurrent settings change');
 const ack=await p.evaluate(({from,field,value})=>{
  const c=window.CHANNEL,u=window.CLIENT,o=c.opts||{};
  if(!socket.connected||!u.logged_in||u.name?.toLowerCase()!=='buttocks'||u.rank<3||c.name?.toLowerCase()!=='wrestling'||c.js!==from.js||c.css!==from.css||JSON.stringify(c.motd??null)!==from.motd||(o.externaljs||'')!==from.externaljs||(o.externalcss||'')!==from.externalcss)throw Error('Concurrent change or authorization mismatch');
  return new Promise(resolve=>{
   const event=field.startsWith('external')?'channelOpts':'channelCSSJS';
   const done=x=>{clearTimeout(timer);socket.off(event,onAck);socket.off('validationError',err);socket.off('errorMsg',err);resolve(x)};
   const onAck=x=>{if(x?.[field]===value)done('acknowledged')};const err=()=>done('error');const timer=setTimeout(()=>done('timeout'),12000);
   socket.on(event,onAck);socket.on('validationError',err);socket.on('errorMsg',err);
   if(field==='js')socket.emit('setChannelJS',{js:value});
   else if(field==='css')socket.emit('setChannelCSS',{css:value});
   else socket.emit('setOptions',{[field]:value});
  });
 },{from,field,value});
 console.log('WT_WRITE '+field+' '+ack);
 const actual=await connect();assert.ok(same(actual,{...from,[field]:value}),'Persisted field mismatch: '+field);return actual;
}
async function runtime(preview){
 for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3'&&window.__wtExclusiveMotd))break;await p.waitForTimeout(500)}
 await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3'&&window.__wtExclusiveMotd,null,{timeout:15000});
 const state=await p.evaluate(()=>({legacy:!!window.CLIENT?.modules,branding:!!window[CHANNEL.name]?.branding,chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue'),logo:!!document.querySelector('.wt-brand-logo'),menus:document.querySelectorAll('#motd .wt-info-bar>details').length,scroll:document.querySelectorAll('#native-queue-current').length,macros:document.querySelectorAll('#emotelistbtn').length,embiggen:document.querySelectorAll('#leftcontrols #ugh').length,theme:getComputedStyle(document.body).getPropertyValue('--wt-accent').trim()}));
 assert.ok(!state.legacy&&state.branding&&state.chat&&state.queue&&state.logo&&state.menus===3&&state.macros===1&&state.embiggen===1&&state.scroll===1&&state.theme==='#d93c4b','Runtime regression '+JSON.stringify(state));
 const native=await inspectNativeControls(p);
 assert.ok(native.nativeAudio===1&&native.nativeControls>=5&&native.macros===1&&native.embiggen===1&&!native.legacyLoader,'Native controls regression '+JSON.stringify(native));
 await p.waitForTimeout(500);
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});
  const menus=p.locator('#motd .wt-info-bar>details');
  for(const menu of await menus.all()){
   const summary=menu.locator(':scope > summary');assert.ok(await summary.isVisible());
   if(await menu.evaluate(e=>e.open))await summary.click();
   await summary.scrollIntoViewIfNeeded();
   const measure=()=>p.evaluate(()=>Object.fromEntries(['#motdwrap','#videowrap','#chatwrap','#queue'].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return [s,r?{top:r.top+scrollY,height:r.height}:null]})));
   const a=await measure();await summary.click();await p.waitForTimeout(150);const b=await measure();
   const panel=await menu.evaluate(e=>{const x=[...e.children].find(c=>c.tagName!=='SUMMARY'),r=x?.getBoundingClientRect();return {position:getComputedStyle(x).position,left:r.left,right:r.right,visible:r.width>0&&r.height>0}});
   assert.ok(panel.visible&&['absolute','fixed'].includes(panel.position)&&panel.left>=-1&&panel.right<=width+1,'Dropdown overlay regression '+JSON.stringify({width,panel}));
   for(const k of Object.keys(a))if(a[k]&&b[k])assert.ok(Math.abs(a[k].top-b[k].top)<3&&Math.abs(a[k].height-b[k].height)<3,'Dropdown moved '+k);
   await summary.click();
  }
 }
 await p.setViewportSize({width:1440,height:1000});
 const modal=p.locator('#emotelist');
 for(const method of ['button','escape','backdrop']){
  await p.locator('#leftcontrols #ugh').click();
  await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  if(method==='escape')await p.keyboard.press('Escape');else if(method==='backdrop')await modal.click({position:{x:5,y:5}});else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop')&&!document.body.classList.contains('modal-open'),null,{timeout:8000});
  await modal.waitFor({state:'hidden',timeout:8000});
 }
 await p.locator('#emotelistbtn').click();await modal.waitFor({state:'visible',timeout:8000});await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await modal.waitFor({state:'hidden',timeout:8000});
 console.log('WT_RUNTIME '+JSON.stringify({preview,...state,native,expandedCycles:3,normalCycle:1}));return native;
}
let before,started=false;
try{
 for(const k of ['js','css']){
  let published=false;
  for(let i=0;i<30;i++){try{const r=await p.request.get(target['external'+k],{timeout:15000});published=r.ok()&&hash(await r.text())===hash(candidate[k]);await r.dispose()}catch{}if(published)break;await p.waitForTimeout(10000)}
  assert.ok(published,'Published asset mismatch');
 }
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 before=await connect();
 if(fields.every(k=>before[k]===target[k])){const native=await runtime(false);console.log('WT_RESULT '+JSON.stringify({status:'already-externalized',native}));}
 else{
  for(const k of ['js','css']){
   assert.equal(before['external'+k],oldUrl['external'+k],'Original URL changed');
   console.log('WT_SOURCE_MATCH '+JSON.stringify({kind:k,liveHash:hash(before[k]),suppliedHash:hash(supplied[k]),lineEquivalent:lines(before[k])===lines(supplied[k])}));
   assert.equal(hash(before[k]),hash(supplied[k]),'User supplied '+k+' differs from live; do not clear editor');
   const r=await p.request.get(before['external'+k],{timeout:20000});assert.ok(r.ok());assert.equal(hash(await r.text()),hash(old[k]),'Old external asset mismatch');
  }
  const motdMatch=await p.evaluate(html=>{const t=document.createElement('template');t.innerHTML=html;const norm=x=>x.replace(/\s+/g,' ').trim();return norm(t.content.textContent)===norm(document.querySelector('#motd').textContent)},motd);
  assert.ok(motdMatch,'MOTD text differs from supplied version');
  const baseline=await inspectNativeControls(p);
  console.log('WT_BASELINE '+JSON.stringify({localJsBytes:before.js.length,localCssBytes:before.css.length,motdMatched:true,native:baseline}));
  const hits={js:0,css:0};
  for(const k of ['js','css']){
   const u=new URL(before['external'+k]);
   await ctx.route(v=>v.origin===u.origin&&v.pathname===u.pathname,async r=>{const res=await r.fetch({timeout:20000});assert.ok(res.ok());assert.equal(hash(await res.text()),hash(old[k]));hits[k]++;await r.fulfill({response:res,contentType:k==='js'?'application/javascript':'text/css',body:candidate[k]+(k==='js'?'\n;window.__wtPermanentPreview=true;':'\nbody{--wt-permanent-preview:1}')})});
  }
  await connect();
  for(let i=0;i<30;i++){
   const allow=p.getByRole('button',{name:'Allow',exact:true}).first();
   if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});
   if(await p.evaluate(()=>window.__wtPermanentPreview===true&&getComputedStyle(document.body).getPropertyValue('--wt-permanent-preview').trim()==='1'))break;
   await p.waitForTimeout(500);
  }
  const observed=await p.evaluate(()=>({js:window.__wtPermanentPreview===true,css:getComputedStyle(document.body).getPropertyValue('--wt-permanent-preview').trim()==='1',legacy:!!window.CLIENT?.modules}));
  console.log('WT_PREVIEW_LOAD '+JSON.stringify({hits,...observed}));
  if(observed.js&&observed.css&&hits.js>0&&hits.css>0){
  const removed=await p.evaluate(src=>{const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();let n=0;for(const e of document.querySelectorAll('style'))if(norm(e.textContent)===norm(src)){e.remove();n++}return n},before.css);
  assert.ok(removed>0,'Inline CSS not isolated in preview');
  const preview=await runtime(true);assert.ok(preview.legacyAudio<=baseline.legacyAudio,'Legacy audio regression');
  assert.ok(same(await snapshot(),before),'Settings changed during preview');
  console.log('WT_PREVIEW passed; no settings writes');
  }else{
   // Some classic viewers resolve channel assets through a transformed loader.
   // Do not claim a full browser preview in that case. Exact source matches,
   // published bytes, syntax checks, and an in-memory rollback remain mandatory.
   // Preview the actual merged stylesheet in this disposable browser only.
   await ctx.unrouteAll({behavior:'wait'});
   await connect();
   assert.ok(same(await snapshot(),before),'Settings changed before scoped CSS preview');
   await p.addStyleTag({content:candidate.css+'\nbody{--wt-css-only-preview:1}'});
   await p.waitForFunction(()=>getComputedStyle(document.body).getPropertyValue('--wt-css-only-preview').trim()==='1',null,{timeout:5000});
   const visual=await p.evaluate(()=>({accent:getComputedStyle(document.body).getPropertyValue('--wt-accent').trim(),menus:document.querySelectorAll('#motd .wt-info-bar>details').length,logo:!!document.querySelector('.wt-brand-logo'),chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue')}));
   assert.ok(visual.accent==='#d93c4b'&&visual.menus===3&&visual.logo&&visual.chat&&visual.queue,'Merged stylesheet preview failed');
   assert.ok(same(await snapshot(),before),'Settings changed during scoped preview');
   console.log('WT_PREVIEW CSS checked; full JS/runtime acceptance deferred to transactional live check with rollback');
  }
  await ctx.unrouteAll({behavior:'wait'});let current=await connect();assert.ok(same(current,before));
  started=true;
  for(const k of fields)if(current[k]!==target[k])current=await save(current,k,target[k]);
  const final=await connect();assert.ok(same(final,{...before,...target}),'Final persisted settings mismatch');
  const native=await runtime(false);assert.ok(native.legacyAudio<=baseline.legacyAudio);
  console.log('WT_RESULT '+JSON.stringify({status:'externalized',localJsBytes:final.js.length,localCssBytes:final.css.length,externaljs:final.externaljs,externalcss:final.externalcss,motdUnchanged:true,otherOptionsUnchanged:true,native,fullyMigrated:native.legacyAudio===0}));
 }
}catch(e){
 console.error('WT_FAILURE '+String(e.message).slice(0,500));
 if(started&&before){
  try{await ctx.unrouteAll({behavior:'wait'});let current=await connect();assert.ok(auth(current)&&current.motd===before.motd&&current.other===before.other&&fields.every(k=>current[k]===before[k]||current[k]===target[k]),'Concurrent settings change; stop rollback');for(const k of [...fields].reverse())if(current[k]!==before[k])current=await save(current,k,before[k]);assert.ok(same(current,before));console.log('WT_ROLLBACK verified');}
  catch(err){console.error('WT_ROLLBACK not confirmed: '+String(err.message).slice(0,200));}
 }
 process.exitCode=1;
}finally{await browser.close()}
