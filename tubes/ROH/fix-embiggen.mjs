import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
import {inspectNativeControls} from '../bridge/native-control-gate.mjs';
const source=await fs.readFile('tubes/shared/modules/embiggen-lifecycle-fix.js','utf8');
new Function(source);
const moduleUrl='https://buttocks.github.io/bakednetwork/tubes/shared/modules/embiggen-lifecycle-fix.js';
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
let loads=[];
p.on('response',r=>{if(r.url().split('?')[0]===moduleUrl)loads.push({status:r.status()})});
p.on('requestfailed',r=>{if(r.url().split('?')[0]===moduleUrl)loads.push({failed:true})});
const fields=['css','js','motd','externalcss','externaljs'];
const same=(a,b)=>fields.every(k=>a[k]===b[k]);
const hash=s=>createHash('sha256').update(s).digest('hex');
const snapshot=()=>p.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {name:c.name,user:u.name,rank:u.rank,logged:!!u.logged_in,connected:!!window.socket?.connected,js:c.js,css:c.css,motd:c.motd,externalcss:c.opts?.externalcss||'',externaljs:c.opts?.externaljs||''}});
const auth=s=>s.name?.toLowerCase()==='roh'&&s.user?.toLowerCase()==='buttocks'&&s.rank>=3&&s.logged&&s.connected;
async function connect(){
 for(let i=1;i<=3;i++)try{
  loads=[];
  await p.goto('https://baked.live/tv/roh',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='roh',null,{timeout:30000});
  await requireRegisteredChannel(p);
  // Native UI may exist before the asynchronous channel-script consent prompt.
  // Explicitly honor Allow in this authorized test browser, then verify execution.
  for(let n=0;n<40;n++){
   const a=p.getByRole('button',{name:'Allow',exact:true}).first();
   if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});
   await p.waitForTimeout(500);
   const ready=await p.evaluate(()=>!!window.EMOTELIST&&!!document.querySelector('#leftcontrols #ugh')&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string'&&(!window.CHANNEL?.opts?.externaljs||!!window.BakedEmbiggenLifecycleFix));
   if(n>=15&&ready&&!await a.isVisible().catch(()=>false))break;
  }
  await p.locator('#leftcontrols #ugh').waitFor({state:'visible',timeout:10000});await p.waitForTimeout(1500);
  const s=await snapshot();assert.ok(auth(s)&&fields.every(k=>typeof s[k]==='string'));return s;
 }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(i*1500)}
}
const diagnostic=()=>p.evaluate(()=>{
 const b=document.getElementById('ugh'),m=document.getElementById('emotelist'),l=window.EMOTELIST;
 return {count:document.querySelectorAll('#ugh').length,version:window.BakedEmbiggenLifecycleFix?.version||null,legacyLoader:!!window.CLIENT?.modules,cols:l?.cols,items:l?.itemsPerPage,fluid:!!m?.querySelector('.modal-dialog')?.classList.contains('modal-dialog-fluid'),nonfluid:!!m?.querySelector('.modal-dialog')?.classList.contains('modal-dialog-nonfluid'),handlers:(b&&window.jQuery?window.jQuery._data(b,'events')?.click||[]:[]).map(x=>({removes:/\.remove\s*\(/.test(String(x.handler)),emote:/emotelist|EMOTELIST|embiggen/i.test(String(x.handler))}))};
});
async function cycles(phase){
 const base=await diagnostic();assert.equal(base.count,1);assert.equal(base.version,'1.0.3');
 const modal=p.locator('#emotelist'),button=p.locator('#leftcontrols #ugh');
 const beforeUses=await p.evaluate(()=>window.BakedEmbiggenLifecycleFix.uses);
 const widths=[];
 for(const method of ['button','escape','backdrop']){
  await button.click();await modal.waitFor({state:'visible',timeout:8000});
  await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  assert.equal(await button.count(),1);assert.ok(await p.evaluate(()=>EMOTELIST.cols===10&&EMOTELIST.itemsPerPage===80));
  widths.push(await modal.locator('.modal-dialog').evaluate(e=>Math.round(e.getBoundingClientRect().width)));
  if(method==='escape')await p.keyboard.press('Escape');
  else if(method==='backdrop')await modal.click({position:{x:5,y:5}});
  else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await modal.waitFor({state:'hidden',timeout:8000});
  await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop')&&!document.body.classList.contains('modal-open'),null,{timeout:8000});
  await button.waitFor({state:'visible',timeout:8000});assert.equal(await button.count(),1);
  const after=await diagnostic();for(const k of ['cols','items','fluid','nonfluid'])assert.equal(after[k],base[k]);
 }
 assert.ok(widths.every(w=>w>0&&Math.abs(w-widths[0])<=2));
 await p.locator('#emotelistbtn').click();await modal.waitFor({state:'visible',timeout:8000});
 const normal=await diagnostic();for(const k of ['cols','items','fluid','nonfluid'])assert.equal(normal[k],base[k]);
 await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await modal.waitFor({state:'hidden',timeout:8000});
 assert.equal(await button.count(),1);assert.equal(await p.evaluate(()=>window.BakedEmbiggenLifecycleFix.uses),beforeUses+3);
 console.log('ROH_EMBIGGEN_CYCLES '+JSON.stringify({phase,expanded:3,normal:1,widths,buttonCount:1}));
}
async function headers(){
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});
  const d=p.locator('#motd details.roh-rules');assert.equal(await d.count(),1);
  const measure=()=>p.evaluate(()=>['#motdwrap','#videowrap','#chatwrap','#queue'].map(s=>{const b=document.querySelector(s)?.getBoundingClientRect();return b?[b.top,b.height]:null}));
  if(await d.evaluate(e=>e.open))await d.locator('summary').click();
  await p.waitForTimeout(200);const a=await measure();await d.locator('summary').click();await p.waitForTimeout(200);
  const b=await measure(),panel=await d.locator('.roh-rules-content').evaluate(e=>{const r=e.getBoundingClientRect();return {position:getComputedStyle(e).position,w:r.width,h:r.height,left:r.left,right:r.right}});
  assert.ok(panel.position==='absolute'&&panel.w>0&&panel.h>0&&panel.left>=-1&&panel.right<=width+1);
  assert.ok(a.every((x,i)=>x&&b[i]&&x.every((v,j)=>Math.abs(v-b[i][j])<=2)));
  await d.locator('summary').click();
 }
 await p.setViewportSize({width:1440,height:1000});console.log('ROH_HEADER_REGRESSION_PASS');
}
async function write(expected,externaljs){
 await requireRegisteredChannel(p);
 await p.evaluate(({expected,externaljs})=>{
  const c=window.CHANNEL,u=window.CLIENT,o=c?.opts||{};
  if(!window.socket?.connected||!u?.logged_in||u.rank<3||u.name?.toLowerCase()!=='buttocks'||c?.name?.toLowerCase()!=='roh'||c.js!==expected.js||c.css!==expected.css||c.motd!==expected.motd||(o.externaljs||'')!==expected.externaljs||(o.externalcss||'')!==expected.externalcss)throw Error('Concurrent change or unauthorized');
  window.socket.emit('setOptions',{externaljs});
 },{expected,externaljs});
 await p.waitForFunction(v=>(window.CHANNEL?.opts?.externaljs||'')===v,externaljs,{timeout:20000});
}
let before,next,attempted=false,phase='connect';
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 before=await connect();const initial=await diagnostic();console.log('ROH_EMBIGGEN_BASELINE '+JSON.stringify({...initial,inlineBytes:Buffer.byteLength(before.js),hasExternal:!!before.externaljs}));
 phase='preview';
 if(initial.version==='1.0.3'){await cycles('existing');await headers();}
 else{
  assert.ok(!initial.version&&initial.count===1&&initial.handlers.some(h=>h.removes&&h.emote),'Unrecognized Embiggen handler; no writes');
  assert.ok(!before.js.includes('BakedEmbiggenLifecycleFix'),'Existing fix requires review');
  assert.equal(before.externaljs,'','Existing external script requires separate review');
  const response=await p.request.get(moduleUrl,{timeout:15000,maxRedirects:0});assert.ok(response.ok());assert.equal((await response.text()).trim(),source.trim());
  next=moduleUrl;
  await p.addScriptTag({url:moduleUrl});await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:5000});await cycles('external-preview');await headers();
  phase='persist';const current=await connect();assert.ok(same(current,before),'Settings changed');
  console.log('ROH_EMBIGGEN_DELTA '+JSON.stringify({beforeInlineHash:hash(before.js),operation:'set previously empty external JS URL',asset:moduleUrl}));
  attempted=true;await write(current,next);
  phase='live';const final=await connect();assert.ok(same(final,{...before,externaljs:next}));
  await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:25000});
  await cycles('live');await headers();
 }
 const controls=await inspectNativeControls(p);
 assert.ok(controls.embiggen===1&&controls.macros===1&&controls.nativeAudio===1&&controls.nativeControls>=5);
 console.log('ROH_EMBIGGEN_RESULT '+JSON.stringify({status:'verified',writes:attempted?1:0,header:'pass',controls,playlistWrites:0,fullTubeAcceptance:false}));
}catch(e){
 console.log('ROH_EMBIGGEN_BLOCKED '+JSON.stringify({phase,reason:String(e.message||e).slice(0,150),moduleResponses:loads,bootstrap:await p.evaluate(()=>window.__rohEmbiggenBootstrap||null).catch(()=>null),allowVisible:await p.getByRole('button',{name:'Allow',exact:true}).first().isVisible().catch(()=>false)}));
 if(attempted){try{const current=await connect();if(same(current,{...before,externaljs:next}))await write(current,before.externaljs);else assert.ok(same(current,before));assert.ok(same(await connect(),before));console.log('ROH_EMBIGGEN_ROLLBACK verified');}catch{console.log('ROH_EMBIGGEN_ROLLBACK unconfirmed');}}
 process.exitCode=1;
}finally{await browser.close()}
