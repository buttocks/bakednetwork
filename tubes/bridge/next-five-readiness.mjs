import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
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
   row.assets={jsBytes:Buffer.byteLength(live.js),cssBytes:Buffer.byteLength(live.css),reviewedBaseline:['js','css'].every(k=>hash(live[k])===entry.before[k]&&live['external'+k]===entry.before['external'+k]),alreadyTarget:['js','css'].every(k=>live[k]===''&&live['external'+k]===host+entry.assets[k]),published:{}};
   for(const k of ['js','css']){
    const local=await fs.readFile(entry.assets[k],'utf8');if(k==='js')new Function(local);
    const response=await p.request.get(host+entry.assets[k],{timeout:20000,maxRedirects:0});
    row.assets.published[k]=response.ok()&&hash(await response.text())===hash(local)&&hash(local)===entry.assetHashes[k];await response.dispose();
   }
   row.controls=await inspectNativeControls(p);
   // Inspect rendered panel structure and public script origins only; no private settings or code exported.
   row.audio=await p.evaluate(()=>{
    const panel=document.getElementById('AudioNoticeControls')||document.querySelector('[data-title="Audio Notifications Settings"]');
    const root=panel?.closest('.panel')||panel;
    return {panelPresent:!!panel,rootTag:root?.tagName||null,controls:root?.querySelectorAll('input,select,button').length||0,audioElements:root?.querySelectorAll('audio').length||0,legacyObject:!!window[CHANNEL.name]?.audioNotice,publicSiteScripts:[...document.scripts].map(s=>{try{const u=new URL(s.src);return u.origin===location.origin&&!u.pathname.includes('channel-loaders')?u.pathname:null}catch{return null}}).filter(Boolean)};
   });
   row.status=(row.assets.reviewedBaseline||row.assets.alreadyTarget)&&Object.values(row.assets.published).every(Boolean)?'reviewed-assets-ready':'baseline-or-publication-mismatch';
   row.fullAcceptance=false;
  }catch(e){row.reason='Connection, review or asset verification failed'}
  finally{await ctx.close()}
  report.push(row);console.log('NEXT_FIVE_READINESS '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('next-five-readiness.json',JSON.stringify(report,null,2));
if(report.some(r=>r.status!=='reviewed-assets-ready'))process.exitCode=1;
