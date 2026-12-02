import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
import {inspectNativeControls} from '../bridge/native-control-gate.mjs';
const source=await fs.readFile('tubes/shared/modules/embiggen-lifecycle-fix.js','utf8');
new Function(source);
const host='https://buttocks.github.io/bakednetwork/';
const dir='tubes/ROH/permanent/';
const manifest=JSON.parse(await fs.readFile(dir+'css-manifest.json','utf8'));
const candidate={js:await fs.readFile(dir+'roh-live.js','utf8'),css:await fs.readFile(dir+'roh-live.css','utf8')};
const moduleUrl=host+'tubes/shared/modules/embiggen-lifecycle-fix.js';
const target={js:'',css:'',externaljs:host+dir+'roh-live.js',externalcss:host+dir+'roh-live.css'};
assert.ok(candidate.js.includes(source)&&!candidate.js.includes('sequencerLoader')&&!candidate.js.includes('resources.pink.horse'));
new Function(candidate.js);
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
let loads=[];
p.on('response',r=>{if(r.url().split('?')[0]===moduleUrl)loads.push({status:r.status()})});
p.on('requestfailed',r=>{if(r.url().split('?')[0]===moduleUrl)loads.push({failed:true})});
const fields=['externaljs','externalcss','js','css','motd','other'];
const same=(a,b)=>fields.every(k=>a[k]===b[k]);
const hash=s=>createHash('sha256').update(s).digest('hex');
const describe=s=>({jsBytes:Buffer.byteLength(s.js),cssBytes:Buffer.byteLength(s.css),jsHash:hash(s.js),cssHash:hash(s.css),motdHash:hash(s.motd),externaljs:s.externaljs===target.externaljs?'target':s.externaljs===manifest.before.externaljs?'original':'unexpected',externalcss:s.externalcss===target.externalcss?'target':s.externalcss===manifest.before.externalcss?'original':'unexpected'});
const diff=(a,b)=>{const x=JSON.parse(a.other),y=JSON.parse(b.other);return {fields:fields.filter(k=>a[k]!==b[k]),optionKeys:[...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]))}};
const snapshot=()=>p.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {name:c.name,user:u.name,rank:u.rank,logged:!!u.logged_in,connected:!!window.socket?.connected,js:c.js,css:c.css,motd:c.motd,externalcss:c.opts?.externalcss||'',externaljs:c.opts?.externaljs||'',other:JSON.stringify(Object.fromEntries(Object.entries(c.opts||{}).filter(([k])=>!['externaljs','externalcss'].includes(k)).sort(([a],[b])=>a.localeCompare(b))))}});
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
  await p.locator('#leftcontrols #ugh').waitFor({state:'visible',timeout:10000});await p.waitForTimeout(5000);
  const s=await snapshot();assert.ok(auth(s)&&fields.every(k=>typeof s[k]==='string'));return s;
 }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(i*5000)}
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
  await p.setViewportSize({width,height:1000});await p.waitForTimeout(1500);
  const d=p.locator('#motd details.roh-rules');assert.equal(await d.count(),1);
  const measure=()=>p.evaluate(()=>['#motdwrap','#videowrap','#chatwrap','#queue'].map(s=>{const b=document.querySelector(s)?.getBoundingClientRect();return b?[b.top,b.height]:null}));
  if(await d.evaluate(e=>e.open))await d.locator('summary').click();
  await p.waitForTimeout(1200);const a=await measure();await d.locator('summary').click();await p.waitForTimeout(1200);
  const b=await measure(),panel=await d.locator('.roh-rules-content').evaluate(e=>{const r=e.getBoundingClientRect();return {position:getComputedStyle(e).position,w:r.width,h:r.height,left:r.left,right:r.right}});
  console.log('ROH_HEADER_GEOMETRY '+JSON.stringify({width,panel,stable:a.every((x,i)=>x&&b[i]&&x.every((v,j)=>Math.abs(v-b[i][j])<=2))}));
  assert.ok(panel.position==='absolute'&&panel.w>0&&panel.h>0&&panel.left>=-1&&panel.right<=width+1,'Floating header geometry');
  assert.ok(a.every((x,i)=>x&&b[i]&&x.every((v,j)=>Math.abs(v-b[i][j])<=2)));
  await d.locator('summary').click();
 }
 await p.setViewportSize({width:1440,height:1000});console.log('ROH_HEADER_REGRESSION_PASS');
}
const assetFields=['externaljs','externalcss','js','css'];
async function save(from,field,value){
 await p.waitForTimeout(5000);
 assert.ok(auth(from)&&same(await snapshot(),from),'Concurrent change before save');
 await requireRegisteredChannel(p);
 await p.evaluate(({from,field,value})=>{
  const c=window.CHANNEL,u=window.CLIENT,o=c?.opts||{};
  if(!window.socket?.connected||!u?.logged_in||u.rank<3||u.name?.toLowerCase()!=='buttocks'||c?.name?.toLowerCase()!=='roh'||c.js!==from.js||c.css!==from.css||c.motd!==from.motd||(o.externaljs||'')!==from.externaljs||(o.externalcss||'')!==from.externalcss)throw Error('Concurrent change or unauthorized');
  if(field==='js')socket.emit('setChannelJS',{js:value});
  else if(field==='css')socket.emit('setChannelCSS',{css:value});
  else socket.emit('setOptions',{[field]:value});
 },{from,field,value});
 await p.waitForFunction(({field,value})=>(field.startsWith('external')?(window.CHANNEL?.opts?.[field]||''):window.CHANNEL?.[field])===value,{field,value},{timeout:20000});
 await p.waitForTimeout(10000);
 const actual=await connect(),expected={...from,[field]:value};
 if(!same(actual,expected)){console.log('ROH_PERSISTENCE_DIFF '+JSON.stringify({field,...diff(actual,expected),observed:describe(actual)}));throw Error('Persistence mismatch '+field)}
 console.log('ROH_ASSET_WRITE '+field+' verified');return actual;
}
async function published(){
 assert.equal(hash(candidate.css),manifest.candidateHashes.css);
 for(const k of ['js','css']){
  let ok=false;
  for(let i=0;i<30;i++){try{const r=await p.request.get(target['external'+k],{timeout:15000,maxRedirects:0});ok=r.ok()&&hash(await r.text())===hash(candidate[k]);await r.dispose()}catch{}if(ok)break;await p.waitForTimeout(10000)}
  assert.ok(ok,'Published asset mismatch '+k);
 }
}
async function runtime(phase,baseline){
 await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3'&&!!window[CHANNEL.name]?.branding,null,{timeout:20000});
 await cycles(phase);await p.waitForTimeout(1500);await headers();
 const controls=await inspectNativeControls(p);
 assert.ok(!controls.legacyLoader&&controls.nativeAudio===1&&controls.nativeControls>=5&&controls.embiggen===1&&controls.macros===1,'Native controls regression');
 assert.ok(controls.legacyAudio<=baseline.legacyAudio,'Legacy audio regression');
 const visual=await p.evaluate(()=>({
  logo:!!document.querySelector('.roh-original-logo')?.naturalWidth,
  visible:['#videowrap','#messagebuffer','#queue'].every(q=>!!document.querySelector(q)?.getClientRects().length),
  branding:!!window[CHANNEL.name]?.branding,
  macros:document.querySelector('#emotelistbtn')?.textContent.trim(),
  legacy:!!window.CLIENT?.modules,
  stream:[...document.querySelectorAll('#queue .queue_entry')].some(el=>{const t=document.createElement('textarea');t.innerHTML=String(jQuery(el).data('media')?.meta?.embed?.src||'');return t.value.includes('/tubes/ROH/feed.html')})
 }));
 assert.ok(visual.logo&&visual.visible&&visual.branding&&visual.macros==='Macros'&&!visual.legacy&&visual.stream,'ROH identity or managed stream regression');
 return {controls,visual};
}
let before,started=false,phase='publish';
try{
 await published();
 phase='connect';
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 before=await connect();
 const baseline=await inspectNativeControls(p);
 assert.ok(baseline.nativeAudio===1&&baseline.nativeControls>=5,'Baseline native controls unavailable');
 if(assetFields.every(k=>before[k]===target[k])){
  phase='acceptance';console.log('ROH_RECONCILED_STATE '+JSON.stringify(describe(before)));
  const live=await runtime('existing',baseline);
  console.log('ROH_PERMANENT_RESULT '+JSON.stringify({status:'already-externalized',localJsBytes:0,localCssBytes:0,...live,fullTubeAcceptance:false,giphy:'pending approved configuration'}));
 }else{
  phase='preflight';
  console.log('ROH_RECONCILED_STATE '+JSON.stringify(describe(before)));
  for(const k of ['js','css']){
   assert.ok([manifest.before['external'+k],target['external'+k]].includes(before['external'+k]),'Unknown external asset '+k);
   assert.ok(hash(before[k])===manifest.sourceHashes[k]||(before[k]===''&&before['external'+k]===target['external'+k]),'Unknown inline asset '+k);
  }
  assert.equal(hash(before.motd),manifest.sourceHashes.motd);
  assert.ok(same(await connect(),before),'Live settings unstable');
  // Original state stays only in the authenticated runner's memory.
  // No private source is committed or logged. Exact original hashes gate the transaction.
  console.log('ROH_PERMANENT_PREFLIGHT '+JSON.stringify({jsHash:hash(before.js),cssHash:hash(before.css),motdHash:hash(before.motd),baseline,owner:'buttocks'}));
  phase='migration';started=true;let current=before;
  // Set external assets before clearing the corresponding inline editors.
  for(const k of ['externalcss','css','externaljs','js'])if(current[k]!==target[k])current=await save(current,k,target[k]);
  phase='acceptance';
  const final=await connect();assert.ok(same(final,{...before,...target}));
  const live=await runtime('live',baseline);
  console.log('ROH_PERMANENT_RESULT '+JSON.stringify({status:'externalized',localJsBytes:0,localCssBytes:0,externaljs:final.externaljs,externalcss:final.externalcss,motdPreserved:true,otherOptionsPreserved:true,playlistWrites:0,...live,fullTubeAcceptance:false,giphy:'pending approved configuration'}));
 }
}catch(e){
 console.log('ROH_PERMANENT_FAILURE '+JSON.stringify({phase,reason:phase==='acceptance'?'Live acceptance failed':phase==='migration'?'Asset persistence failed':'Preflight failed'}));
 if(started&&before){
  try{
   let now=await connect();assert.ok(now.motd===before.motd&&now.other===before.other&&assetFields.every(k=>now[k]===before[k]||now[k]===target[k]),'Rollback unsafe');
   for(const k of ['js','externaljs','css','externalcss'])if(now[k]!==before[k])now=await save(now,k,before[k]);
   assert.ok(same(await connect(),before),'Rollback state mismatch');console.log('ROH_PERMANENT_ROLLBACK verified');
  }catch{const observed=await snapshot().catch(()=>null);console.log('ROH_PERMANENT_ROLLBACK unconfirmed '+JSON.stringify(observed?{...describe(observed),...diff(observed,before)}:{}))}
 }
 process.exitCode=1;
}finally{await browser.close()}
