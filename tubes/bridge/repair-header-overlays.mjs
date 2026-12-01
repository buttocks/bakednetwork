import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const plan=JSON.parse(await fs.readFile('tubes/bridge/header-overlay-repair-plan.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
const snapshot=p=>p.evaluate(()=>{const c=window.CHANNEL,o=c?.opts||{};return {name:c?.name,css:c?.css,js:c?.js,motd:c?.motd,externalcss:o.externalcss||'',externaljs:o.externaljs||'',rank:Number(window.CLIENT?.rank||0),account:window.CLIENT?.name,connected:!!window.socket?.connected,logged:!!window.CLIENT?.logged_in}});
const authorized=(s,account,channel)=>s.connected&&s.logged&&s.account?.toLowerCase()===account&&s.name?.toLowerCase()===channel.toLowerCase()&&s.rank>=3;
const same=(a,b)=>['css','js','motd','externalcss','externaljs'].every(k=>a[k]===b[k]);
async function session(account,password){
 const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill(account);await f.locator('input[name="password"]').fill(password);await f.locator('button[type="submit"]').click();return {ctx,p,account};
}
async function connect(s,e){
 const p=s.p;
 for(let i=1;i<=3;i++)try{
  await p.goto('https://baked.live/tv/'+encodeURIComponent(e.channel),{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(({channel,account})=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()===account&&window.CHANNEL?.name?.toLowerCase()===channel.toLowerCase(),{channel:e.channel,account:s.account},{timeout:25000});
  await p.waitForTimeout(1500);await requireRegisteredChannel(p);
  const allow=p.getByRole('button',{name:'Allow',exact:true}).first();if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});
  await p.waitForFunction(({selector,count})=>document.querySelectorAll(selector).length===count&&typeof window.CHANNEL?.css==='string'&&typeof window.CHANNEL?.motd==='string',e,{timeout:15000});
  assert.ok(authorized(await snapshot(p),s.account,e.channel));return;
 }catch(err){if(i===3||String(err.message).startsWith('Unregistered channel'))throw err;await p.waitForTimeout(2500);}
}
async function verify(p,e){
 const menus=p.locator(e.selector);assert.equal(await menus.count(),e.count);
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:900});
  for(const d of await menus.all())if(await d.evaluate(x=>x.open))await d.locator(':scope > summary').click();
  const measure=()=>p.evaluate(()=>Object.fromEntries(['#motdwrap','#videowrap','#chatwrap','#queue'].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return [s,r?{top:r.top,height:r.height}:null]})));
  const before=await measure();
  for(const d of await menus.all()){
   await d.locator(':scope > summary').click();
   const panel=d.locator(':scope > '+e.panel);
   const rect=await panel.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,width:r.width,height:r.height,position:getComputedStyle(el).position,hit:!!document.elementFromPoint(Math.max(1,r.left+Math.min(10,r.width/2)),Math.max(1,Math.min(innerHeight-1,r.top+5)))?.closest('details')}});
   const after=await measure();
   assert.ok(rect.position==='absolute'&&rect.width>0&&rect.height>0&&rect.left>=-1&&rect.right<=width+1&&rect.hit,'Panel clipped, covered or outside viewport: '+JSON.stringify(rect));
   for(const k of Object.keys(before))if(before[k]&&after[k])assert.ok(Math.abs(before[k].top-after[k].top)<2&&Math.abs(before[k].height-after[k].height)<2,'Layout moved: '+k);
   await d.locator(':scope > summary').click();
  }
  console.log('HEADER_REPAIR_VIEWPORT '+JSON.stringify({channel:e.channel,width,menus:e.count,layoutStable:true}));
 }
 await p.setViewportSize({width:1440,height:900});
}
async function write(p,e,expected,value){
 await requireRegisteredChannel(p);
 await p.evaluate(({channel,expected,value})=>{
  const c=window.CHANNEL,o=c?.opts||{};
  if(/This channel is not registered to a CyTube account/i.test(document.body?.innerText||'')||!window.socket?.connected||!window.CLIENT?.logged_in||window.CLIENT.name?.toLowerCase()!=='buttocks'||window.CLIENT.rank<3||c.name?.toLowerCase()!==channel.toLowerCase()||c.css!==expected.css||c.js!==expected.js||c.motd!==expected.motd||(o.externalcss||'')!==expected.externalcss||(o.externaljs||'')!==expected.externaljs)throw Error('Concurrent state or authorization changed');
  window.socket.emit('setChannelCSS',{css:value});
 },{channel:e.channel,expected,value});
 await p.waitForFunction(v=>window.CHANNEL?.css===v,value,{timeout:20000});
}
let reader,owner,failures=0;
try{
 reader=await session('buttman-gpt',process.env.BAKED_LIVE_PASSWORD);
 owner=await session('buttocks',process.env.RDH_OWNER_PASSWORD);
 for(const e of plan){
  let before,next,attempted=false;
  try{
   await connect(reader,e);before=await snapshot(reader.p);
   const css=await fs.readFile(e.path,'utf8'),url='https://buttocks.github.io/bakednetwork/'+e.path,rule='@import url("'+url+'");';
   const r=await reader.p.request.get(url,{timeout:15000});assert.ok(r.ok());assert.equal((await r.text()).trim(),css.trim());
   const style=await reader.p.addStyleTag({content:css});
   try{await verify(reader.p,e)}finally{await style.evaluate(x=>x.remove())}
   next=before.css.includes(rule)?before.css:rule+'\n'+before.css;
   assert.ok(Buffer.byteLength(next)<19980,'Inline CSS size limit');
   if(next!==before.css){
    await connect(owner,e);assert.ok(same(await snapshot(owner.p),before),'Settings changed since preview');
    attempted=true;await write(owner.p,e,before,next);
   }
   await connect(reader,e);assert.ok(same(await snapshot(reader.p),{...before,css:next}),'Persisted settings differ');
   await verify(reader.p,e);
   console.log('HEADER_REPAIR_RESULT '+JSON.stringify({channel:e.channel,status:'verified',settingsWrites:attempted?1:0,motdPreserved:true,jsPreserved:true}));
  }catch(err){
   failures++;
   if(attempted){
    try{
     await connect(owner,e);const cur=await snapshot(owner.p);
     if(same(cur,{...before,css:next}))await write(owner.p,e,cur,before.css);
     else assert.ok(same(cur,before),'Concurrent change prevents rollback');
     await connect(owner,e);assert.ok(same(await snapshot(owner.p),before));
     console.log('HEADER_REPAIR_ROLLBACK '+JSON.stringify({channel:e.channel,status:'verified'}));
    }catch{console.log('HEADER_REPAIR_ROLLBACK '+JSON.stringify({channel:e.channel,status:'unconfirmed'}));throw Error('Stop: rollback not confirmed');}
   }
   console.log('HEADER_REPAIR_RESULT '+JSON.stringify({channel:e.channel,status:'blocked',error:String(err.message||err).slice(0,200)}));
  }
 }
}finally{await browser.close()}
if(failures)process.exitCode=1;
