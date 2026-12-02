import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
import {verifyWidRuntime} from './verify-wid-runtime.mjs';
import assert from 'node:assert/strict';
const planFiles=['permanent-assets-plan.json','wid-main-permanent-assets-plan.json','wid-permanent-assets-plan.json'];
const plans=[];
for(const file of planFiles)plans.push(...JSON.parse(await fs.readFile('tubes/bridge/'+file,'utf8')).channels);
const names=['ScaryTube','WID','WIDALT','WID2','WID3'];
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const host='https://buttocks.github.io/bakednetwork/';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report=[];
try{
 for(const slug of names){
  const entry=plans.find(x=>x.channel===slug),reg=registry.find(x=>x.slug===slug);
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
  const row={channel:slug,status:'blocked'};
  try{
   if(!entry||!reg?.adminVerified)throw Error('No reviewed plan or authorized channel');
   row.backup=reg.backupVerified?'full':entry.backupScope||'unverified';
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const form=p.locator('form[action="/login"]').last();
   await form.locator('input[name="name"]').fill('buttocks');
   await form.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
   await form.locator('button[type="submit"]').click();
   for(let attempt=1;attempt<=3;attempt++)try{
    await p.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CLIENT?.rank>=3&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase()&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string',slug,{timeout:35000});
    await requireRegisteredChannel(p);
    break;
   }catch(e){if(attempt===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(5000*attempt)}
   for(let i=0;i<30;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
   await p.waitForTimeout(5000);
   const live=await p.evaluate(()=>({js:CHANNEL.js,css:CHANNEL.css,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||''}));
   row.assets={jsBytes:Buffer.byteLength(live.js),cssBytes:Buffer.byteLength(live.css),exactHosted:{}};
   assert.equal(live.js,'');assert.equal(live.css,'');
   for(const k of ['js','css']){
    const paths=[entry.assets[k]];
    if(['WIDALT','WID2','WID3'].includes(slug))paths.push(reg.directory+'/theme-v2/'+slug.toLowerCase()+'-live.'+k);
    const actual=paths.find(x=>live['external'+k]===host+x);
    if(!actual){row.assets.exactHosted[k]=false;continue}
    const local=await fs.readFile(actual,'utf8');if(k==='js')new Function(local);
    const response=await p.request.get(host+actual,{timeout:20000,maxRedirects:0});
    const match=response.ok()&&hash(await response.text())===hash(local);await response.dispose();
    row.assets.exactHosted[k]=match;row.assets[k+'Path']=actual;
   }
   assert.ok(Object.values(row.assets.exactHosted).every(Boolean),'Current external assets not matched to approved repository paths');
   row.controls=await inspectNativeControls(p);
   assert.ok(!row.controls.legacyLoader&&row.controls.nativeAudio===1&&row.controls.nativeControls>=5);
   row.runtime='pending';
   if(slug==='ScaryTube'){
    await p.waitForFunction(()=>!!window.__scaryVisualEffectsV2&&!!document.querySelector('#horror-banner')&&!!document.querySelector('#scary-inline-rules')&&window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:20000});
    const modal=p.locator('#emotelist'),button=p.locator('#leftcontrols #ugh');
    const base=await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]);
    for(const method of ['button','escape','backdrop']){
     await button.click();await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
     if(method==='escape')await p.keyboard.press('Escape');else if(method==='backdrop')await modal.click({position:{x:5,y:5}});else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
     await modal.waitFor({state:'hidden',timeout:8000});await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop'),null,{timeout:8000});
     assert.equal(await button.count(),1);assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),base);
    }
    await p.locator('#emotelistbtn').click();await modal.waitFor({state:'visible',timeout:8000});await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await modal.waitFor({state:'hidden',timeout:8000});
    row.emotes='pass';row.header=[];
    for(const width of [1440,900,390]){
     await p.setViewportSize({width,height:1000});await p.waitForTimeout(1500);
     const menu=p.locator('#scary-inline-rules'),summary=menu.locator('summary').first();
     if(await menu.evaluate(e=>e.open))await summary.click({timeout:5000});
     await summary.scrollIntoViewIfNeeded();
     const measure=()=>p.evaluate(()=>['#motdwrap','#videowrap','#chatwrap','#queue'].map(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r?[r.top+scrollY,r.height]:null}));
     const before=await measure();await summary.click({timeout:5000});await p.waitForTimeout(1000);
     const after=await measure();
     const panel=await menu.evaluate(e=>{const q=[...e.children].find(x=>x.tagName!=='SUMMARY'),r=q?.getBoundingClientRect();return r?{position:getComputedStyle(q).position,within:r.left>=-1&&r.right<=innerWidth+1,visible:r.width>0&&r.height>0,hit:q.contains(document.elementFromPoint(r.left+Math.min(8,r.width/2),r.top+Math.min(8,r.height/2)))}:null});
     const pass=!!panel&&panel.visible&&panel.within&&panel.hit&&['absolute','fixed'].includes(panel.position)&&before.every((x,i)=>x&&after[i]&&x.every((v,j)=>Math.abs(v-after[i][j])<=2));
     row.header.push({width,pass,panel});await summary.click({timeout:5000});
    }
    await p.setViewportSize({width:1440,height:1000});
    // Existing optional visual effects are preserved; test menu only, not effects activation.
    const toggle=p.locator('#horror-effects-toggle');await toggle.click();assert.ok(await p.locator('#horror-effects-dropdown').isVisible());await p.keyboard.press('Escape');
    row.runtime=row.header.every(x=>x.pass)?'core-verified':'header-blocked';
   }else{
    await verifyWidRuntime(p,entry,live);
    row.runtime='core-verified';
   }
   row.status=row.runtime==='core-verified'?'core-verified-remaining-acceptance':'incomplete';
   row.fullAcceptance=false;row.playlistWrites=0;
  }catch(e){row.reason=row.runtime==='pending'?'Live feature or header test failed':'Connection or external asset verification failed'}
  finally{await ctx.close()}
  report.push(row);console.log('NEXT_FIVE_LIVE '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('next-five-live.json',JSON.stringify(report,null,2));
if(report.some(r=>r.status!=='core-verified-remaining-acceptance'))process.exitCode=1;
