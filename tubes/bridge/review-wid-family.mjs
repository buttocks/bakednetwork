import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {isUnregisteredChannel} from './registration-guard.mjs';
const targets=['ScaryTube','WID','WIDALT','WID1','WID2','WID3'];
const hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const findings=[];
const dir='wid-family-review';await fs.mkdir(dir,{recursive:true});
function trusted(raw){
 try{const u=new URL(raw,'https://baked.live');if(u.protocol!=='https:'||u.username||u.password||u.hash)return null;
 if([...u.searchParams].some(([k,v])=>!/^(v|version|rev|t|cache|cb)$/i.test(k)||!/^[\w.-]{1,64}$/.test(v)))return null;
 if((u.hostname==='buttocks.github.io'&&u.pathname.startsWith('/bakednetwork/'))||(u.hostname==='cdn.jsdelivr.net'&&/^\/gh\/buttocks\/bakednetwork(?:@[^/]+)?\//.test(u.pathname))||(u.hostname==='raw.githubusercontent.com'&&u.pathname.startsWith('/buttocks/bakednetwork/'))||(u.hostname==='baked.live'&&/^\/(?:js|css)\/channel-loaders\/[a-f0-9]{64}\.(?:js|css)$/.test(u.pathname)))return u;
 }catch{}return null;
}
async function external(p,raw){
 if(!raw)return {configured:false};
 const u=trusted(raw);if(!u)return {configured:true,status:'review-required'};
 try{const r=await p.request.get(u.href,{timeout:15000,maxRedirects:0});if(!r.ok())return {configured:true,status:'unavailable',http:r.status()};return {configured:true,status:'verified-host',url:raw,sha256:hash(await r.text())}}catch{return {configured:true,status:'unavailable'}}
}
async function inspect(slug){
 const ctx=await browser.newContext(),p=await ctx.newPage();
 let row={requested:slug,status:'unverified'};
 try{
  await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
  let state;
  for(let i=1;i<=2;i++){
   try{
    await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),slug,{timeout:15000});
    await p.waitForTimeout(2000);
    if(await isUnregisteredChannel(p)){row.status='unregistered-skip';console.log('WID_FAMILY '+JSON.stringify(row));return row;}
    state=await p.evaluate(()=>({slug:window.CHANNEL?.name,rank:Number(window.CLIENT?.rank||0),js:window.CHANNEL?.js,css:window.CHANNEL?.css,externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||''}));
    if(state.rank>=3&&typeof state.js==='string'&&typeof state.css==='string')break;
   }catch{}
  }
  if(!state)row.status='not-confirmed';else if(state.rank<3)row.status='admin-not-verified';else if(typeof state.js!=='string'||typeof state.css!=='string')row.status='settings-unavailable';else{
   row={...row,slug:state.slug,status:'admin-verified',rank:state.rank,local:{js:{bytes:state.js.length,sha256:hash(state.js)},css:{bytes:state.css.length,sha256:hash(state.css)}},external:{js:await external(p,state.externaljs),css:await external(p,state.externalcss)}};
  }
 }catch{row.status='connection-failed'}finally{await ctx.close()}
 console.log('WID_FAMILY '+JSON.stringify(row));return row;
}
try{for(let i=0;i<targets.length;i+=3)findings.push(...await Promise.all(targets.slice(i,i+3).map(inspect)));await fs.writeFile(dir+'/manifest.json',JSON.stringify(findings,null,2)+'\n')}finally{await browser.close()}
