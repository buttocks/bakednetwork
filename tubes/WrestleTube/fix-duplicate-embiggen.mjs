import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const slug='Wrestling',asset='https://buttocks.github.io/bakednetwork/tubes/WrestleTube/wrestling-live.js';
const original=(await fs.readFile('tubes/WrestleTube/reviewed-public-originals/pinned-loader-969cb185.js','utf8')).trim();
const candidate=await fs.readFile('tubes/WrestleTube/wrestling-live.js','utf8');
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const state=p=>p.evaluate(()=>{const c=window.CHANNEL||{},o=c.opts||{},u=window.CLIENT||{};return {channel:c.name,rank:u.rank,user:u.name,connected:!!window.socket?.connected,logged:!!u.logged_in,js:c.js,css:c.css,motd:c.motd,externaljs:o.externaljs||'',externalcss:o.externalcss||''}});
const same=(a,b)=>['js','css','motd','externaljs','externalcss'].every(k=>a[k]===b[k]);
async function session(account,password){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill(account);await f.locator('input[name="password"]').fill(password);await f.locator('button[type="submit"]').click();
 return {ctx,p,account};
}
async function connect(s){
 const p=s.p;
 for(let i=0;i<3;i++)try{
  await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(account=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()===account&&window.CHANNEL?.name?.toLowerCase()==='wrestling'&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',s.account,{timeout:30000});
  await p.waitForTimeout(1500);await requireRegisteredChannel(p);
  for(let j=0;j<40;j++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!window[window.CHANNEL?.name]?.branding&&!!document.querySelector('#leftcontrols #ugh')))break;await p.waitForTimeout(500)}
  assert.ok((await state(p)).rank>=3,'Admin verification failed');return;
 }catch(e){if(i===2||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
}
async function buttons(p){
 return p.evaluate(()=>[...document.querySelectorAll('#leftcontrols button,#leftcontrols a.btn')].filter(e=>e.id==='ugh'||/embiggen/i.test([e.textContent,e.title,e.getAttribute('aria-label')].join(' '))).map(e=>({id:e.id,label:e.textContent.trim(),visible:!!e.getClientRects().length,handlers:(window.jQuery?window.jQuery._data(e,'events')?.click||[]:[]).map(x=>({removes:/\.remove\s*\(/.test(String(x.handler)),emote:/emotelist|EMOTELIST/i.test(String(x.handler))}))})));
}
async function verify(p){
 await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3'&&window.CLIENT?.modules?.state?.pos>=window.CLIENT?.modules?.index?.length,null,{timeout:30000});
 await p.waitForTimeout(1500);
 const b=await buttons(p);assert.equal(b.length,1,'Duplicate or missing Embiggen: '+JSON.stringify(b));assert.equal(b[0].id,'ugh');
 const modal=p.locator('#emotelist');
 const baseline=await p.evaluate(()=>({cols:EMOTELIST.cols,items:EMOTELIST.itemsPerPage}));
 for(const method of ['button','escape','backdrop']){
  await p.locator('#leftcontrols #ugh').click();await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  if(method==='escape')await p.keyboard.press('Escape');else if(method==='backdrop')await modal.click({position:{x:5,y:5}});else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await modal.waitFor({state:'hidden',timeout:8000});await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop')&&!document.body.classList.contains('modal-open'),null,{timeout:8000});
  assert.equal((await buttons(p)).length,1);assert.deepEqual(await p.evaluate(()=>({cols:EMOTELIST.cols,items:EMOTELIST.itemsPerPage})),baseline);
 }
 await p.locator('#emotelistbtn').click();await modal.waitFor({state:'visible',timeout:8000});await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await modal.waitFor({state:'hidden',timeout:8000});
 assert.equal((await buttons(p)).length,1);
 console.log('WT_EMBIGGEN_VERIFIED '+JSON.stringify({buttons:1,expandedCycles:3,normalCycle:1,branding:await p.evaluate(()=>!!window[window.CHANNEL.name]?.branding)}));
}
async function write(p,expected,value){
 await requireRegisteredChannel(p);
 await p.evaluate(({expected,value})=>{const c=CHANNEL,o=c.opts||{};if(/This channel is not registered to a CyTube account/i.test(document.body?.innerText||'')||!socket.connected||!CLIENT.logged_in||CLIENT.name.toLowerCase()!=='buttocks'||CLIENT.rank<3||c.name.toLowerCase()!=='wrestling'||c.js!==expected.js||c.css!==expected.css||c.motd!==expected.motd||(o.externaljs||'')!==expected.externaljs||(o.externalcss||'')!==expected.externalcss)throw Error('State changed');socket.emit('setOptions',{externaljs:value})},{expected,value});
 await p.waitForFunction(v=>window.CHANNEL?.opts?.externaljs===v,value,{timeout:20000});
}
let reader,owner,before,attempted=false;
try{
 reader=await session('buttman-gpt',process.env.BAKED_LIVE_PASSWORD);await connect(reader);before=await state(reader.p);
 const hosted=await reader.p.request.get(asset,{timeout:20000});assert.ok(hosted.ok());assert.equal(hash(await hosted.text()),hash(candidate));
 const url=new URL(before.externaljs,'https://baked.live');
 const trusted=url.protocol==='https:'&&!url.username&&!url.password&&!url.search&&!url.hash&&((url.hostname==='baked.live'&&/^\/js\/channel-loaders\/[a-f0-9]{64}\.js$/.test(url.pathname))||(url.hostname==='cdn.jsdelivr.net'&&url.pathname.startsWith('/gh/buttocks/bakednetwork@'))||(url.hostname==='buttocks.github.io'&&url.pathname.startsWith('/bakednetwork/')));
 assert.ok(trusted,'Unknown external source; no writes');
 const current=await reader.p.request.get(url.href,{timeout:20000});assert.ok(current.ok());const actual=await current.text();
 await reader.p.waitForTimeout(2500);
 console.log('WT_EMBIGGEN_BASELINE '+JSON.stringify({buttons:await buttons(reader.p),legacy:await reader.p.evaluate(()=>!!window.CLIENT?.modules),externalHash:hash(actual),expectedHash:hash(original),inlineJsHash:hash(before.js),inlineJsBytes:before.js.length,externalPath:url.pathname}));
 if(before.externaljs===asset){await verify(reader.p);console.log('WT_EMBIGGEN_RESULT already-fixed');}
 else{
  assert.equal(hash(actual),'5bb3c5fdd85f80518f19705b9976d883166427fe2481db781b06670c7bedb59d','Current loader changed since diagnosis; no writes');
  assert.equal(hash(actual),hash(original),'Current loader differs from exact pinned Git source; no writes');
  assert.equal(hash(before.js),'10d7f624930d5da4e78f6850e956de7488dff05e5d3b86b089c1b4f8f3ac44bd','Inline JS changed since reviewed live baseline; no writes');
  let interceptions=0;
  await reader.ctx.route(u=>u.origin===url.origin&&u.pathname===url.pathname,async r=>{interceptions++;await r.fulfill({status:200,contentType:'application/javascript',body:candidate})});
  await connect(reader);assert.ok(interceptions>0,'Preview loader not intercepted');await verify(reader.p);
  await reader.ctx.unrouteAll();
  owner=await session('buttocks',process.env.RDH_OWNER_PASSWORD);await connect(owner);assert.ok(same(before,await state(owner.p)),'Settings changed during preview');
  attempted=true;await write(owner.p,before,asset);await connect(owner);assert.ok(same(await state(owner.p),{...before,externaljs:asset}));
  await connect(reader);assert.ok(same(await state(reader.p),{...before,externaljs:asset}));await verify(reader.p);
  console.log('WT_EMBIGGEN_RESULT '+JSON.stringify({status:'verified',onlyExternalJSChanged:true,legacyEmbiggenDisabled:true}));
 }
}catch(e){
 console.log('WT_EMBIGGEN_BLOCKED '+String(e.message||e).slice(0,300));
 if(attempted&&owner&&before){
  await connect(owner);const current=await state(owner.p);
  if(same(current,{...before,externaljs:asset}))await write(owner.p,current,before.externaljs);
  else assert.ok(same(current,before),'Rollback unsafe');
  await connect(owner);assert.ok(same(await state(owner.p),before));console.log('WT_EMBIGGEN_ROLLBACK verified');
 }
 throw e;
}finally{await browser.close()}
