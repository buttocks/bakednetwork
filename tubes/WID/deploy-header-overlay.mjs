import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const asset='https://buttocks.github.io/bakednetwork/tubes/WID/header-overlay.css';
const css=await fs.readFile('tubes/WID/header-overlay.css','utf8');
const rule='@import url("'+asset+'");';
const selector='#motd .wid-compact > details.wid-compact-rules';
const browser=await chromium.launch({channel:'chrome',headless:true});
const snapshot=p=>p.evaluate(()=>{const c=window.CHANNEL,o=c?.opts||{};return {name:c?.name,css:c?.css,js:c?.js,motd:c?.motd,externalcss:o.externalcss||'',externaljs:o.externaljs||'',rank:Number(window.CLIENT?.rank||0),account:window.CLIENT?.name,connected:!!window.socket?.connected,logged:!!window.CLIENT?.logged_in}});
const authorized=(s,account)=>s.connected&&s.logged&&s.account?.toLowerCase()===account&&s.name?.toLowerCase()==='wid'&&s.rank>=3;
const same=(a,b)=>['css','js','motd','externalcss','externaljs'].every(k=>a[k]===b[k]);
async function connect(p,account){
 for(let i=1;i<=4;i++){
  try{
   await p.goto('https://baked.live/tv/WID',{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(account=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()===account&&window.CHANNEL?.name?.toLowerCase()==='wid',account,{timeout:30000});
   await p.waitForFunction(()=>typeof window.CHANNEL.css==='string'&&document.querySelector('#motd'),null,{timeout:15000});
   // CHANNEL.css and the empty MOTD container can arrive before the MOTD event.
   await p.waitForFunction(()=>typeof window.CHANNEL?.motd==='string'&&window.CHANNEL.motd.length>0,null,{timeout:25000});
   await p.waitForFunction(sel=>[1].includes(document.querySelectorAll(sel).length),selector,{timeout:25000});
   const menus=await p.locator(selector).count();
   console.log('WID_OVERLAY_CONNECT '+JSON.stringify({account,attempt:i,menus}));
   assert.ok([1].includes(menus),'Unexpected header structure');
   await p.waitForTimeout(1200);await requireRegisteredChannel(p);return;
  }catch(e){
   const state=await p.evaluate(()=>({connected:!!window.socket?.connected,logged:!!window.CLIENT?.logged_in,account:window.CLIENT?.name||'',channel:window.CHANNEL?.name||'',hasCss:typeof window.CHANNEL?.css==='string',menus:document.querySelectorAll('#motd .wt-info-bar.wt-sections-v5>details').length,summaryCount:document.querySelectorAll('#motd summary').length,motdBytes:typeof window.CHANNEL?.motd==='string'?window.CHANNEL.motd.length:0,storedDetails:typeof window.CHANNEL?.motd==='string'?new DOMParser().parseFromString(window.CHANNEL.motd,'text/html').querySelectorAll('details').length:0,domDetails:document.querySelectorAll('details').length,headerClasses:[...document.querySelectorAll('#motd [class]')].map(e=>e.className).filter(x=>typeof x==='string'&&/^wt-/.test(x)).slice(0,12)})).catch(()=>({}));
   console.log('WID_OVERLAY_CONNECT '+JSON.stringify({account,attempt:i,...state,error:String(e.message||e).slice(0,150)}));
   if(i===4)throw e;
  }
 }
}
async function session(account,password){
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});
 const p=await ctx.newPage();
 try{assert.ok(password,'Missing account secret');await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill(account);await f.locator('input[name="password"]').fill(password);await f.locator('button[type="submit"]').click();await connect(p,account);assert.ok(authorized(await snapshot(p),account));return {ctx,p}}catch(e){await ctx.close();throw e}
}
async function verify(p){
 const menus=p.locator(selector);
 const menuCount=await menus.count();
 assert.ok([1].includes(menuCount),'Unexpected menu count');
 const labels=await menus.locator('summary').allTextContents();
 assert.ok(['House Rules'].every(label=>labels.some(x=>x.trim()===label)),'Expected menu labels missing');
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:900});
  for(const e of await menus.all())if(await e.evaluate(x=>x.open))await e.locator('summary').click();
  const geometry=()=>p.evaluate(()=>{const bar=document.querySelector('#motd .wid-compact'),wrap=document.querySelector('#motdwrap'),active=bar.querySelector('details[open]'),panel=active?.querySelector('ol');const rect=e=>{const r=e?.getBoundingClientRect();return r?{top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height}:null};return {bar:rect(bar),wrap:rect(wrap),player:rect(document.querySelector('#videowrap')),chat:rect(document.querySelector('#chatwrap')),queue:rect(document.querySelector('#queue')),panel:rect(panel),position:panel?getComputedStyle(panel).position:null,button:rect(active?.querySelector('summary')),width:innerWidth,visible:!!panel?.getClientRects().length}});
  const baseline=await geometry();
  for(const e of await menus.all()){
   await e.locator('summary').click();
   const x=await geometry();
   assert.ok(x.visible&&x.position==='absolute','Panel is not overlay');
   assert.ok(Math.abs(x.wrap.height-baseline.wrap.height)<2&&Math.abs(x.bar.height-baseline.bar.height)<2,'Header changed height');
   for(const k of ['player','chat','queue'])if(x[k]&&baseline[k])assert.ok(Math.abs(x[k].top-baseline[k].top)<2,k+' moved');
   assert.ok(x.panel.left>=-1&&x.panel.right<=width+1&&x.panel.top>=x.button.bottom-1,'Overlay outside viewport horizontally or overlaps buttons');
   await e.locator('summary').click();
  }
  console.log('WID_OVERLAY_VIEWPORT '+JSON.stringify({width,headerHeight:baseline.wrap.height,menus:menuCount,layoutStable:true}));
 }
 await p.setViewportSize({width:1440,height:900});
}
async function write(p,expected,value){
 await requireRegisteredChannel(p);
 await p.evaluate(({expected,value})=>{const c=window.CHANNEL,o=c?.opts||{};if(/This channel is not registered to a CyTube account/i.test(document.body?.innerText||'')||!window.socket?.connected||!window.CLIENT?.logged_in||window.CLIENT.name?.toLowerCase()!=='buttocks'||window.CLIENT.rank<3||c.name?.toLowerCase()!=='wid'||c.css!==expected.css||c.js!==expected.js||c.motd!==expected.motd||(o.externalcss||'')!==expected.externalcss||(o.externaljs||'')!==expected.externaljs)throw Error('Concurrent settings change; refusing write');window.socket.emit('setChannelCSS',{css:value})},{expected,value});
 for(let i=0;i<80;i++){if((await snapshot(p)).css===value)return;await p.waitForTimeout(250)}
 throw Error('CSS save not acknowledged');
}
let reader,owner,before,next,written=false;
try{
 reader=await session('buttman-gpt',process.env.BAKED_LIVE_PASSWORD);
 before=await snapshot(reader.p);
 const response=await reader.p.request.get(asset,{timeout:15000});
 assert.ok(response.ok(),'Hosted overlay asset unavailable');
 assert.equal((await response.text()).trim(),css.trim(),'Published CSS does not match candidate');
 const style=await reader.p.addStyleTag({content:css});
 try{await verify(reader.p)}finally{await style.evaluate(e=>e.remove())}
 next=before.css.includes(rule)?before.css:rule+'\n'+before.css;
 assert.ok(Buffer.byteLength(next)<=19980,'Inline CSS limit; defer to permanent migration');
 if(next!==before.css){
  owner=await session('buttocks',process.env.RDH_OWNER_PASSWORD);
  const current=await snapshot(owner.p);
  assert.ok(same(before,current),'Settings changed since read-only preview');
  await write(owner.p,current,next);written=true;
  await connect(owner.p,'buttocks');
  const saved=await snapshot(owner.p);
  assert.ok(same(saved,{...before,css:next}),'Saved CSS or unrelated settings mismatch');
 }
 await connect(reader.p,'buttman-gpt');
 assert.ok(same(await snapshot(reader.p),{...before,css:next}),'Read-only reload mismatch');
 await verify(reader.p);
 console.log('WID_OVERLAY_RESULT '+JSON.stringify({status:'verified',cssImportOnly:true,settingsWrites:written?1:0,readAccount:'buttman-gpt',writeAccount:'buttocks',motdPreserved:true,jsPreserved:true,queueWrites:0}));
}catch(e){
 console.log('WID_OVERLAY_BLOCKED '+String(e.message||e));
 if(owner&&before&&next&&written){try{const current=await snapshot(owner.p);if(same(current,{...before,css:next})){await write(owner.p,current,before.css);console.log('WID_OVERLAY_ROLLBACK verified')}}catch{console.log('WID_OVERLAY_ROLLBACK blocked')}}
 throw e;
}finally{await browser.close()}
