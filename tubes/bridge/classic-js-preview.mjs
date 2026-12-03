import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
const specs=[
 {channel:'WCW',slug:'wcw',header:'#wcw-banner',menu:'#wcw-inline-rules',path:'tubes/WCW/candidates/wcw-external-only.js'},
 {channel:'WWF-WWE',slug:'wwf-wwe',header:'#wwf-era-strip',menu:'#wwf-inline-rules',path:'tubes/WWE-WWF/candidates/wwf-wwe-external-only.js'},
 {channel:'RetroWrestling',slug:'retrowrestling',header:'#rw-header',menu:'#rw-inline-rules',path:'tubes/RetroWrestling/candidates/retrowrestling-external-only.js'}
];
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[];
const host='https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@969cb185f134f7f5a059cf856a5e6b25245ea135/tubes/bridge/cleaned-loaders/';
async function emotes(p){
 const b=p.locator('#leftcontrols #ugh'),m=p.locator('#emotelist');
 await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:15000});
 assert.equal(await b.count(),1,'Exactly one native Embiggen button required');
 const base=await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]);
 for(const close of ['button','escape','backdrop']){
  await b.click();await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),[10,80]);
  if(close==='escape')await p.keyboard.press('Escape');else if(close==='backdrop')await m.click({position:{x:5,y:5}});else await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await m.waitFor({state:'hidden',timeout:8000});await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop'),null,{timeout:8000});
  assert.equal(await b.count(),1,'Exactly one native Embiggen button required');assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),base);
 }
 await p.locator('#emotelistbtn').click();await m.waitFor({state:'visible',timeout:8000});await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await m.waitFor({state:'hidden',timeout:8000});assert.equal(await b.count(),1,'Exactly one native Embiggen button required');
}
async function observe(spec,preview){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
 const p=await ctx.newPage();const row={phase:preview?'candidate':'baseline',status:'blocked',intercepts:0,settingsWrites:0};
 let errors=0;p.on('pageerror',()=>errors++);
 try{
  const url=host+spec.slug+'.js';
  const body=await fs.readFile(spec.path,'utf8');new Function(body);
  const expected=new URL(url);
  const matches=u=>u.origin===expected.origin&&u.pathname===expected.pathname&&[...u.searchParams].every(([k,v])=>k==='_'&&/^\d+$/.test(v));
  row.requests=[];
  p.on('request',req=>{try{const u=new URL(req.url());if(u.origin===expected.origin&&u.pathname===expected.pathname)row.requests.push({type:req.resourceType(),method:req.method(),queryKeys:[...u.searchParams.keys()],matched:matches(u)});}catch{}});
  if(preview)await p.route(matches,async route=>{
   const req=route.request();
   if(req.method()!=='GET'||!['script','xhr','fetch'].includes(req.resourceType()))return route.continue();
   row.intercepts++;await route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',headers:{'access-control-allow-origin':'*'},body:body+'\n;window.__classicCandidateExecuted=true;\n'});
  });
  await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
  const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
  await p.goto('https://baked.live/tv/'+spec.channel,{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(s=>window.socket?.connected&&CLIENT.logged_in&&CLIENT.rank>=3&&CLIENT.name?.toLowerCase()==='buttocks'&&CHANNEL.name?.toLowerCase()===s.toLowerCase(),spec.channel,{timeout:35000});
  await requireRegisteredChannel(p);
  for(let i=0;i<20;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
  await p.waitForTimeout(5000);
  assert.equal(await p.evaluate(()=>CHANNEL.opts?.externaljs),url,'Pinned external JS changed');
  if(preview){assert.equal(row.intercepts,1,'Candidate request did not match the pinned script route');await p.waitForFunction(()=>window.__classicCandidateExecuted===true,null,{timeout:10000});}
  row.controls=await inspectNativeControls(p);
  row.layout=[];
  for(const width of [1440,900,390]){
   await p.setViewportSize({width,height:1000});await p.waitForTimeout(1000);
   row.layout.push(await p.evaluate(({width,header,menu})=>{
    const h=document.querySelector(header),m=document.querySelector(menu);
    return {width,header:!!h?.getClientRects().length,menuCount:document.querySelectorAll(menu).length,menuVisible:!!m?.getClientRects().length,player:!!document.querySelector('#videowrap')?.getClientRects().length,chat:!!document.querySelector('#messagebuffer')?.getClientRects().length,queue:!!document.querySelector('#queue')?.getClientRects().length,era:!!document.querySelector('#wwf-era-picker'),overflow:document.documentElement.scrollWidth>innerWidth+4};
   },{width,header:spec.header,menu:spec.menu}));
  }
  await p.setViewportSize({width:1440,height:1000});await p.waitForTimeout(1000);
  if(preview){await emotes(p);row.emotes='3 expanded and 1 normal passed'}
  row.status='observed';
 }catch(e){row.reason=String(e.message||e).split('\n')[0].slice(0,180)}
 finally{row.pageErrors=errors;await ctx.close()}
 return row;
}
try{
 for(const spec of specs){
  const baseline=await observe(spec,false);await new Promise(r=>setTimeout(r,5000));
  const candidate=await observe(spec,true);
  const equivalent=baseline.status==='observed'&&candidate.status==='observed'&&candidate.controls.nativeAudio===1&&candidate.controls.nativeControls>=baseline.controls.nativeControls&&candidate.controls.legacyAudio<=baseline.controls.legacyAudio&&candidate.controls.embiggen===1&&candidate.controls.macros===1&&!candidate.controls.legacyLoader&&JSON.stringify(baseline.layout)===JSON.stringify(candidate.layout)&&candidate.pageErrors<=baseline.pageErrors&&candidate.layout.every(x=>x.header&&x.menuCount===1&&x.menuVisible&&x.player&&x.chat&&x.queue)&&candidate.emotes==='3 expanded and 1 normal passed';
  const row={channel:spec.channel,baseline,candidate,status:equivalent?'preview-pass-loader-retired-inline-helper-still-present':'blocked',scope:'browser-only substitution; existing inline JS and CSS unchanged; not deployment approval'};
  rows.push(row);console.log('CLASSIC_JS_PREVIEW '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('classic-js-preview.json',JSON.stringify(rows,null,2));
if(rows.some(x=>x.status==='blocked'))process.exitCode=1;
