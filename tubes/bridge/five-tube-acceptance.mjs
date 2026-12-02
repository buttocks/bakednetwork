import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
const specs=[['beavisnbutthead','tubes/BeavisButthead','bbtv-rules'],['MTV','tubes/MTV','mtv-house-rules'],['shoot','tubes/Shoot','shoot-house-rules'],['NJPWALT','tubes/NJPW/secondary/NJPWALT','njpw-house-rules'],['NWA-TNA','tubes/NWA-TNA','nwatna-house-rules']];
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const host='https://buttocks.github.io/bakednetwork/';
const hash=s=>createHash('sha256').update(s).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
const fields=['js','css','motd','externaljs','externalcss','other'];
const same=(a,b)=>fields.every(k=>a[k]===b[k]);
const snapshot=p=>p.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {slug:c.name,user:u.name,rank:u.rank,logged:!!u.logged_in,connected:!!window.socket?.connected,js:c.js,css:c.css,motd:c.motd,externaljs:c.opts?.externaljs||'',externalcss:c.opts?.externalcss||'',other:JSON.stringify(Object.fromEntries(Object.entries(c.opts||{}).filter(([k])=>!['externalcss','externaljs'].includes(k)).sort(([a],[b])=>a.localeCompare(b))))}});
const auth=(s,slug)=>s.connected&&s.logged&&s.user?.toLowerCase()==='buttocks'&&s.rank>=3&&s.slug?.toLowerCase()===slug.toLowerCase();
async function connect(p,slug){
 for(let i=0;i<3;i++)try{
  await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase()&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string',slug,{timeout:30000});
  await requireRegisteredChannel(p);
  for(let n=0;n<30;n++){const allow=p.getByRole('button',{name:'Allow',exact:true}).first();if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500);if(n>=15&&await p.evaluate(()=>!!window.BakedEmbiggenLifecycleFix)&&!await allow.isVisible().catch(()=>false))break}
  await p.waitForTimeout(5000);const s=await snapshot(p);assert.ok(auth(s,slug));return s;
 }catch(e){if(i===2||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(5000*(i+1));}
}
async function headers(p,cls){
 const checks=[];
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});
  await p.waitForTimeout(1500);
  const menu=p.locator('#motd details.'+cls),summary=menu.locator(':scope > summary');
  if(await menu.count()!==1){checks.push({width,pass:false,reason:'menu count'});continue}
  try{
   if(await menu.evaluate(e=>e.open))await summary.click({timeout:5000});
   await summary.scrollIntoViewIfNeeded();
   await p.waitForTimeout(1000);
   const measure=()=>p.evaluate(()=>['#motdwrap','#videowrap','#chatwrap','#queue'].map(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r?[r.top+scrollY,r.height]:null}));
   const a=await measure();
   await summary.click({timeout:5000});await p.waitForTimeout(1200);
   const b=await measure(),panel=await menu.locator(':scope > ol').evaluate(e=>{const r=e.getBoundingClientRect();const x=Math.max(1,Math.min(innerWidth-1,r.left+8)),y=Math.max(1,Math.min(innerHeight-1,r.top+8));return {visible:r.width>0&&r.height>0,position:getComputedStyle(e).position,within:r.left>=-1&&r.right<=innerWidth+1,hit:e.contains(document.elementFromPoint(x,y)),rect:{left:r.left,right:r.right,top:r.top,height:r.height}}});
   const stable=a.every((x,i)=>x&&b[i]&&x.every((v,j)=>Math.abs(v-b[i][j])<3));
   await summary.click({timeout:5000});
   checks.push({width,pass:panel.visible&&panel.within&&panel.hit&&['absolute','fixed'].includes(panel.position)&&stable,panel,stable});
  }catch{
   const hit=await summary.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {visible:r.width>0&&r.height>0,open:e.parentElement.open,hit:t===e||e.contains(t),blockingTag:t?.tagName||null,blockingId:t?.id||null}}).catch(()=>null);
   checks.push({width,pass:false,reason:'summary click or panel verification failed',hit});
   // Reset only the local DOM to allow the next preview, never count this as a pass.
   await menu.evaluate(e=>{e.open=false}).catch(()=>{});
  }
 }
 await p.setViewportSize({width:1440,height:1000});await p.waitForTimeout(1500);return checks;
}
async function emotes(p){
 const b=p.locator('#leftcontrols #ugh'),m=p.locator('#emotelist');
 await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:15000});
 assert.equal(await b.count(),1);
 const base=await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]);
 for(const close of ['button','escape','backdrop']){
  await b.click();await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),[10,80]);
  if(close==='escape')await p.keyboard.press('Escape');else if(close==='backdrop')await m.click({position:{x:5,y:5}});else await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await m.waitFor({state:'hidden',timeout:8000});await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop'),null,{timeout:8000});
  assert.equal(await b.count(),1);assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),base);
 }
 await p.locator('#emotelistbtn').click();await m.waitFor({state:'visible',timeout:8000});await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await m.waitFor({state:'hidden',timeout:8000});assert.equal(await b.count(),1);
}
async function get(p,url,expected){
 const r=await p.request.get(url,{timeout:20000,maxRedirects:0});try{assert.ok(r.ok());assert.equal(hash(await r.text()),hash(expected))}finally{await r.dispose()}
}
async function save(p,slug,from,value){
 await p.waitForTimeout(5000);assert.ok(auth(from,slug)&&same(await snapshot(p),from));await requireRegisteredChannel(p);
 await p.evaluate(({slug,from,value})=>{const c=CHANNEL,u=CLIENT,o=c.opts||{};if(!socket.connected||!u.logged_in||u.rank<3||u.name?.toLowerCase()!=='buttocks'||c.name?.toLowerCase()!==slug.toLowerCase()||c.css!==from.css||c.js!==from.js||c.motd!==from.motd||(o.externalcss||'')!==from.externalcss||(o.externaljs||'')!==from.externaljs)throw Error('Concurrent change');socket.emit('setOptions',{externalcss:value})},{slug,from,value});
 await p.waitForFunction(v=>CHANNEL.opts?.externalcss===v,value,{timeout:20000});
 await p.waitForTimeout(10000);const after=await connect(p,slug);assert.ok(same(after,{...from,externalcss:value}));return after;
}
let halt=false;
try{
 for(const [slug,dir,cls] of specs){
  if(halt)break;
  const row={channel:slug,checks:{},status:'incomplete'},ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
  let before,attempted=false,target;
  try{
   const c=registry.find(x=>x.slug===slug);assert.ok(c?.adminVerified&&c?.backupVerified);
   const stem=dir+'/'+slug.toLowerCase()+'-live',original=await fs.readFile(stem+'.css','utf8'),candidate=await fs.readFile(stem+'-floating.css','utf8'),js=await fs.readFile(stem+'.js','utf8');
   target=host+stem+'-floating.css';
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   before=await connect(p,slug);
   row.checks.assets={inlineJsBytes:Buffer.byteLength(before.js),inlineCssBytes:Buffer.byteLength(before.css),pass:!before.js.trim()&&!before.css.trim()&&before.externaljs===host+stem+'.js'&&[host+stem+'.css',target].includes(before.externalcss)};
   assert.ok(row.checks.assets.pass,'External asset baseline requires separate review');
   await get(p,before.externaljs,js);await get(p,before.externalcss,before.externalcss===target?candidate:original);
   await get(p,target,candidate);
   const baseline=await inspectNativeControls(p);
   row.checks.emotes='pending';await emotes(p);row.checks.emotes='pass';
   let geometry=await headers(p,cls);row.checks.header=geometry;
   if(!geometry.every(x=>x.pass)&&before.externalcss!==target){
    const patch=candidate.slice(original.length);assert.ok(candidate.startsWith(original));
    const style=await p.addStyleTag({content:patch});let preview;try{preview=await headers(p,cls)}finally{await style.evaluate(e=>e.remove())}
    if(preview.every(x=>x.pass)){
     assert.ok(same(await connect(p,slug),before));attempted=true;await save(p,slug,before,target);
     geometry=await headers(p,cls);assert.ok(geometry.every(x=>x.pass),'Live header regression');await emotes(p);row.checks.header=geometry;row.headerRepair='verified';
    }else {row.headerRepair='preview-blocked';row.preview=preview;}
   }
   const controls=await inspectNativeControls(p);row.checks.controls=controls;
   assert.ok(controls.nativeAudio===1&&controls.nativeControls>=5&&controls.embiggen===1&&controls.macros===1&&controls.legacyAudio<=baseline.legacyAudio,'Control regression');
   const layout=await p.evaluate(()=>['#videowrap','#messagebuffer','#queue'].every(q=>!!document.querySelector(q)?.getClientRects().length));row.checks.layout=layout;
   const feed=await p.evaluate(()=>[...document.querySelectorAll('#queue .queue_entry')].some(e=>String(jQuery(e).data('media')?.meta?.embed?.src||'').includes('/feed.html')));row.checks.managedFeedPresent=feed;
   row.checks.playback='not-tested';row.checks.channelFeatures='review-required';
   row.status=geometry.every(x=>x.pass)&&layout?'core-verified-remaining-acceptance':'incomplete';
   row.checks.legacyAudio=controls.legacyAudio?'blocked':'pass';
   row.playlistWrites=0;
  }catch(e){
   row.reason=String(e.message||e).slice(0,150);
   if(attempted){try{const cur=await connect(p,slug);if(same(cur,{...before,externalcss:target}))await save(p,slug,cur,before.externalcss);else assert.ok(same(cur,before));assert.ok(same(await connect(p,slug),before));row.rollback='verified'}catch{row.rollback='unconfirmed';halt=true}}
  }finally{await ctx.close()}
  results.push(row);console.log('FIVE_TUBE_RESULT '+JSON.stringify(row));
  await fs.writeFile('five-tube-report.json',JSON.stringify(results,null,2));
  await new Promise(resolve=>setTimeout(resolve,5000));
 }
}finally{await browser.close()}
console.log('FIVE_TUBE_SUMMARY '+JSON.stringify({requested:5,reported:results.length,results}));
if(halt||results.length!==5||results.some(x=>x.status!=='complete'))process.exitCode=1;
