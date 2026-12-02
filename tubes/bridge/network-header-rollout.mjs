import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels.filter(c=>c.adminVerified);
const asset='tubes/bridge/classic-header-floating.css';
const url='https://buttocks.github.io/bakednetwork/'+asset,rule='@import url("'+url+'");\n';
const css=await fs.readFile(asset,'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const password=process.env.RDH_OWNER_PASSWORD;
assert.ok(password,'Existing owner credential required');
const browser=await chromium.launch({channel:'chrome',headless:true});
const report=[];
const denied=new Set(['rdh','grindhouse']);
const fields=['css','js','motd','externalcss','externaljs'];
const same=(a,b)=>fields.every(k=>a[k]===b[k]);
const snapshot=p=>p.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {name:c.name,account:u.name,rank:u.rank,connected:!!window.socket?.connected,logged:!!u.logged_in,css:c.css,js:c.js,motd:c.motd,externalcss:c.opts?.externalcss||'',externaljs:c.opts?.externaljs||''}});
const auth=(s,slug)=>s.connected&&s.logged&&s.rank>=3&&s.account?.toLowerCase()==='buttocks'&&s.name?.toLowerCase()===slug.toLowerCase();
async function login(p){
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=p.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill('buttocks');
 await form.locator('input[name="password"]').fill(password);
 await form.locator('button[type="submit"]').click();await p.waitForLoadState('domcontentloaded');
}
async function connect(p,slug){
 for(let i=1;i<=3;i++)try{
  await p.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),slug,{timeout:30000});
  await requireRegisteredChannel(p);
  for(let n=0;n<3;n++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
  await p.waitForFunction(()=>typeof CHANNEL?.css==='string'&&typeof CHANNEL?.js==='string'&&typeof CHANNEL?.motd==='string'&&!!document.querySelector('#videowrap')&&!!document.querySelector('#motd'),null,{timeout:15000});
  const state=await snapshot(p);assert.ok(auth(state,slug),'Owner authorization missing');return state;
 }catch(e){if(String(e.message).startsWith('Unregistered channel')||i===3)throw e;await p.waitForTimeout(i*1500)}
}
async function geometry(p){
 const rows=[];
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});
  const result=await p.evaluate(async()=>{
   const menus=[...new Set(document.querySelectorAll('#motd details,#header details'))].filter(e=>e.querySelector(':scope > summary')&&e.getClientRects().length&&!e.parentElement.closest('details'));
   const wait=async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await new Promise(r=>setTimeout(r,180))};
   const measure=()=>Object.fromEntries(['#motdwrap','#header','#videowrap','#chatwrap','#queue'].map(s=>{const b=document.querySelector(s)?.getBoundingClientRect();return [s,b?{top:b.top,height:b.height}:null]}));
   const original=menus.map(d=>d.open);menus.forEach(d=>d.open=false);await wait();
   const base=measure(),out=[];
   try{
    for(const d of menus){
     d.open=true;await wait();
     const after=measure(),panels=[...d.children].filter(e=>e.tagName!=='SUMMARY');
     const moved=Object.keys(base).filter(k=>base[k]&&after[k]&&(Math.abs(base[k].height-after[k].height)>2||Math.abs(base[k].top-after[k].top)>2));
     const panel=panels[0],b=panel?.getBoundingClientRect(),visible=!!b&&b.width>0&&b.height>0;
     const x=b&&Math.max(1,b.left+Math.min(10,b.width/2)),y=b&&Math.max(1,b.top+Math.min(10,b.height/2));
     const inView=visible&&y<innerHeight&&x<innerWidth;
     const hit=inView?panel.contains(document.elementFromPoint(x,y)):false;
     out.push({label:d.querySelector(':scope > summary').textContent.trim().slice(0,80),supported:!!d.closest('#motd')&&panels.length===1,position:panel?getComputedStyle(panel).position:null,moved,visible,within:visible&&b.left>=-1&&b.right<=innerWidth+1,hit,ok:moved.length===0&&visible&&b.left>=-1&&b.right<=innerWidth+1&&hit});
     d.open=false;await wait();
    }
    return {base,menus:out};
   }finally{menus.forEach((d,i)=>d.open=original[i]);await wait()}
  });
  rows.push({width,...result});
 }
 await p.setViewportSize({width:1440,height:1000});return rows;
}
const allMenus=rows=>rows.flatMap(x=>x.menus);
const passes=rows=>allMenus(rows).length>0&&allMenus(rows).every(x=>x.ok);
const unchanged=(a,b)=>a.length===b.length&&a.every((x,i)=>x.width===b[i].width&&x.menus.length===b[i].menus.length&&Object.keys(x.base).every(k=>x.base[k]&&b[i].base[k]?Math.abs(x.base[k].top-b[i].base[k].top)<=2&&Math.abs(x.base[k].height-b[i].base[k].height)<=2:x.base[k]===b[i].base[k]));
async function write(p,slug,expected,value){
 await requireRegisteredChannel(p);
 await p.evaluate(({slug,expected,value})=>{
  const c=window.CHANNEL,u=window.CLIENT,o=c?.opts||{};
  if(!window.socket?.connected||!u?.logged_in||u.rank<3||u.name?.toLowerCase()!=='buttocks'||c?.name?.toLowerCase()!==slug.toLowerCase()||c.css!==expected.css||c.js!==expected.js||c.motd!==expected.motd||(o.externalcss||'')!==expected.externalcss||(o.externaljs||'')!==expected.externaljs)throw Error('Concurrent settings or authorization change');
  window.socket.emit('setChannelCSS',{css:value});
 },{slug,expected,value});
 await p.waitForFunction(v=>window.CHANNEL?.css===v,value,{timeout:20000});
}
async function saveReport(row){
 report.push(row);console.log('NETWORK_HEADER '+JSON.stringify(row));
 await fs.writeFile('network-header-report.json',JSON.stringify(report,null,2)+'\n');
}
let rollbackBlocked=false;
try{
 for(const entry of registry){
  if(rollbackBlocked)break;
  const slug=entry.slug,context=await browser.newContext({viewport:{width:1440,height:1000}}),p=await context.newPage();
  let before,next,attempted=false,initial;
  try{
   await login(p);before=await connect(p,slug);initial=await geometry(p);
   const menus=allMenus(initial);
   const base={channel:slug,menuCount:initial[0].menus.length,observations:initial.map(({width,menus})=>({width,menus})),cssHash:hash(before.css)};
   if(!menus.length){await saveReport({...base,status:'no-native-header-menus'});continue}
   if(passes(initial)){await saveReport({...base,status:'already-verified'});continue}
   if(denied.has(slug.toLowerCase())||!entry.backupVerified){await saveReport({...base,status:'review-needed',reason:'protected channel or missing verified backup'});continue}
   if(!menus.every(m=>m.supported)||!menus.some(m=>m.moved.length)){await saveReport({...base,status:'review-needed',reason:'nonstandard header or non-flow issue'});continue}
   if(menus.some(m=>m.ok)&&initial.every(x=>x.menus.some(m=>m.ok)&&x.menus.some(m=>!m.ok))){await saveReport({...base,status:'review-needed',reason:'mixed working and broken menus; targeted patch required'});continue}
   if(!before.css.trim()||before.css.includes(rule)||/^\s*@charset/i.test(before.css)){await saveReport({...base,status:'review-needed',reason:'external-only, already patched, or special stylesheet; preserve existing asset model'});continue}
   next=rule+before.css;
   if(Buffer.byteLength(next)>=19980){await saveReport({...base,status:'review-needed',reason:'CSS size limit'});continue}
   const style=await p.addStyleTag({content:css});let preview;
   try{preview=await geometry(p)}finally{await style.evaluate(x=>x.remove())}
   if(!passes(preview)||!unchanged(initial,preview)){await saveReport({...base,status:'review-needed',reason:'fallback failed preview',preview:preview.map(({width,menus})=>({width,menus}))});continue}
   const current=await connect(p,slug);assert.ok(same(current,before),'Settings changed during preview');
   // The only change is a reversible import prefix; the entire prior CSS remains intact.
   // Record exact baseline and proposed hashes before mutation, not source or credentials.
   console.log('NETWORK_HEADER_DELTA '+JSON.stringify({channel:slug,originalHash:hash(before.css),targetHash:hash(next),operation:'prepend exact import',asset:url}));
   attempted=true;await write(p,slug,current,next);
   const final=await connect(p,slug);assert.ok(same(final,{...before,css:next}),'Persisted settings mismatch');
   const verified=await geometry(p);assert.ok(passes(verified)&&unchanged(initial,verified),'Live geometry differs from approved preview');
   await saveReport({...base,status:'repaired-verified',settingsWrites:1,motdPreserved:true,jsPreserved:true,playlistWrites:0,verified:verified.map(({width,menus})=>({width,menus}))});
  }catch(e){
   let status='review-needed';
   if(attempted){
    try{
     const now=await connect(p,slug);
     if(same(now,{...before,css:next}))await write(p,slug,now,before.css);
     else assert.ok(same(now,before),'Concurrent modification prevents rollback');
     assert.ok(same(await connect(p,slug),before),'Rollback verification failed');status='rollback-verified';
    }catch{status='rollback-unconfirmed';rollbackBlocked=true}
   }
   // Avoid echoing page content or credential-related error details.
   await saveReport({channel:slug,status,reason:attempted?'post-write validation failed':'connection or verification failed'});
  }finally{await context.close()}
 }
}finally{await browser.close()}
const counts={};for(const x of report)counts[x.status]=(counts[x.status]||0)+1;
console.log('NETWORK_HEADER_SUMMARY '+JSON.stringify({registered:registry.length,reported:report.length,counts}));
if(rollbackBlocked||report.length!==registry.length||report.some(x=>!['already-verified','no-native-header-menus','repaired-verified'].includes(x.status)))process.exitCode=1;
