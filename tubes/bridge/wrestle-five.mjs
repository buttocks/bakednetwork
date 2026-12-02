import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
const names=['Wrestling','wrestling2','wrestling3','Wrestling4','wrestling5'];
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const host='https://buttocks.github.io/bakednetwork/';
const hash=s=>createHash('sha256').update(s).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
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

const rows=[];
try{
 for(const slug of names){
  const row={channel:slug,status:'incomplete',playlistWrites:0},ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
  try{
   assert.ok(registry.some(c=>c.slug===slug&&c.adminVerified&&c.backupVerified));
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   for(let i=1;i<=3;i++)try{
    await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(s=>window.socket?.connected&&CLIENT.logged_in&&CLIENT.rank>=3&&CLIENT.name?.toLowerCase()==='buttocks'&&CHANNEL.name?.toLowerCase()===s.toLowerCase()&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string',slug,{timeout:35000});
    await requireRegisteredChannel(p);break;
   }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(i*5000)}
   for(let i=0;i<30;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
   await p.waitForTimeout(5000);
   const live=await p.evaluate(()=>({jsBytes:new TextEncoder().encode(CHANNEL.js).length,cssBytes:new TextEncoder().encode(CHANNEL.css).length,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||''}));
   const main=slug==='Wrestling',dir='tubes/WrestleTube/';
   row.assets={jsBytes:live.jsBytes,cssBytes:live.cssBytes,exactHosted:{}};
   for(const k of ['js','css']){
    const paths=main?[dir+'permanent/wrestling-live.'+k]:k==='css'?[dir+'secondary/numbered-live.css']:[];
    const actual=paths.find(x=>live['external'+k]===host+x);
    if(!actual){row.assets.exactHosted[k]=false;continue}
    const r=await p.request.get(host+actual,{timeout:20000,maxRedirects:0});row.assets.exactHosted[k]=r.ok()&&hash(await r.text())===hash(await fs.readFile(actual,'utf8'));await r.dispose();
   }
   row.controls=await inspectNativeControls(p);
   row.emotes='pending';
   try{await emotes(p);row.emotes='pass'}catch{row.emotes='blocked'}
   row.header=[];
   for(const width of [1440,900,390]){
    await p.setViewportSize({width,height:1000});await p.waitForTimeout(1500);
    const menus=p.locator('#motd .wt-info-bar>details');const report={width,count:await menus.count(),panels:[]};
    for(const menu of await menus.all()){
     const summary=menu.locator(':scope > summary');
     try{
      if(await menu.evaluate(e=>e.open))await summary.click({timeout:5000});
      await summary.scrollIntoViewIfNeeded();
      const measure=()=>p.evaluate(()=>['#motdwrap','#videowrap','#chatwrap','#queue'].map(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r?[r.top+scrollY,r.height]:null}));
      await p.waitForTimeout(500);const a=await measure();await summary.click({timeout:5000});await p.waitForTimeout(1000);const b=await measure();
      const panel=await menu.evaluate(e=>{const q=[...e.children].find(x=>x.tagName!=='SUMMARY'),r=q?.getBoundingClientRect();return r?{position:getComputedStyle(q).position,within:r.left>=-1&&r.right<=innerWidth+1,visible:r.width>0&&r.height>0,hit:q.contains(document.elementFromPoint(r.left+Math.min(8,r.width/2),r.top+Math.min(8,r.height/2)))}:null});
      report.panels.push({pass:!!panel&&panel.visible&&panel.within&&panel.hit&&['absolute','fixed'].includes(panel.position)&&a.every((x,i)=>x&&b[i]&&x.every((v,j)=>Math.abs(v-b[i][j])<=2)),panel});await summary.click({timeout:5000});
     }catch{report.panels.push({pass:false});await menu.evaluate(e=>e.open=false).catch(()=>{})}
    }
    report.pass=report.count===3&&report.panels.every(x=>x.pass);row.header.push(report);
   }
   row.branding=await p.evaluate(()=>({logo:!!document.querySelector('.wt-brand-logo')?.naturalWidth,number:document.querySelector('.wt-channel-number')?.textContent.trim()||null,chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue'),currentItem:document.querySelectorAll('#native-queue-current').length}));
   const assets=row.assets.jsBytes===0&&row.assets.cssBytes===0&&Object.values(row.assets.exactHosted).every(Boolean);
   row.status=assets&&row.emotes==='pass'&&row.header.every(x=>x.pass)&&row.branding.logo&&row.branding.chat&&row.branding.queue&&row.controls.nativeAudio===1&&!row.controls.legacyLoader?'core-verified-remaining-acceptance':'incomplete';
   row.sourceBlocker=live.jsBytes>0?'Reviewed exact inline JS required before clearing editor':null;
  }catch{row.reason='Connection or interface verification failed'}
  finally{await ctx.close()}
  rows.push(row);console.log('WRESTLE_FIVE_RESULT '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('wrestle-five-results.json',JSON.stringify(rows,null,2));
if(rows.some(r=>r.status!=='core-verified-remaining-acceptance'))process.exitCode=1;
