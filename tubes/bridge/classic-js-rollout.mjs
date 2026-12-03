import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
const plan=JSON.parse(await fs.readFile('tubes/bridge/classic-js-candidates.json','utf8'));
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const apply=process.argv.includes('--apply');
const allowlist=new Set(['WCW','WWF-WWE','RetroWrestling']);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const norm=s=>s.replace(/\r\n/g,'\n').trim();
const host='https://buttocks.github.io/bakednetwork/';
const pin='https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
check(plan.previewRun===47000676858&&plan.rows.length===3,'Unreviewed plan');
check(new Set(plan.rows.map(x=>x.channel)).size===3,'Duplicate targets');
for(const e of plan.rows){
 check(allowlist.has(e.channel),'Channel excluded');
 const c=registry.find(c=>c.slug===e.channel);
 check(c?.adminVerified&&c?.backupVerified,'Admin or backup gate');
 check(e.permanentPath===c.directory+'/'+e.slug+'-live.js'&&e.helperPath===c.directory+'/inline-rules.js','Unexpected path');
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[];
async function clickExact(scope,name){for(const x of await scope.getByText(name,{exact:true}).all())if(await x.isVisible().catch(()=>false)){await x.click({timeout:5000});return true}return false}
async function ui(p,helper){
 const modal=p.locator('.modal:visible').filter({hasText:'Channel Settings'});
 if(!await modal.count()){
  let opened=false;for(const name of ['Mod Menu','Channel Settings'])if(await clickExact(p,name)){opened=true;break}
  check(opened,'Visible settings trigger unavailable');await p.waitForTimeout(1000);if(!await modal.count())await clickExact(p,'Channel Settings');
 }
 const m=modal.first();await m.waitFor({state:'visible',timeout:10000});
 check(await clickExact(m,'Admin Settings'),'Admin Settings unavailable');await p.waitForTimeout(1500);
 const external=await m.evaluate(e=>{
  const l=[...e.querySelectorAll('label')].find(x=>x.textContent.trim().toLowerCase()==='external javascript');
  const input=(l?.htmlFor&&document.getElementById(l.htmlFor))||l?.parentElement?.querySelector('input')||l?.closest('.form-group')?.querySelector('input');
  return input?.value??null;
 });
 check(await clickExact(m,'Edit'),'Edit unavailable');await p.waitForTimeout(500);
 const menu=m.locator('.dropdown-menu:visible');const entry=menu.getByText('Javascript',{exact:true});
 check(await entry.count()===1&&await entry.isVisible(),'JS editor unavailable');await entry.click();await p.waitForTimeout(3000);
 const data=await m.evaluate((e,helper)=>{
  const h=[...e.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(x=>x.textContent.trim().toLowerCase()==='js editor'&&x.getClientRects().length);
  const boxes=[...e.querySelectorAll('textarea')].filter(x=>x.getClientRects().length);
  if(!h||boxes.length!==1)return null;
  const s=boxes[0].value;return {bytes:new TextEncoder().encode(s).length,matched:s.replace(/\r\n/g,'\n').trim()===helper};
 },norm(helper));
 check(data,'JS editor ambiguous');
 const close=m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first();
 check(await close.isVisible(),'Visible settings close unavailable');await close.click();await m.waitFor({state:'hidden',timeout:8000});
 return {...data,external};
}
async function snapshot(p,e,helper){
 return p.evaluate(async({slug,helper})=>{
  const c=window.CHANNEL||{},u=window.CLIENT||{},o=c.opts||{};
  if(!window.socket?.connected||!u.logged_in||u.name?.toLowerCase()!=='buttocks'||Number(u.rank)<3||c.name?.toLowerCase()!==slug.toLowerCase()||typeof c.js!=='string'||typeof c.css!=='string')return null;
  const j=c.js;if(j!==''&&j.replace(/\r\n/g,'\n').trim()!==helper)return null;
  const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
  return {js:j,externaljs:o.externaljs||'',cssHash:await hash(c.css),externalCssHash:await hash(o.externalcss||''),motdHash:await hash(JSON.stringify(c.motd??null))};
 },{slug:e.channel,helper:norm(helper)});
}
const same=(a,b)=>!!a&&!!b&&['js','externaljs','cssHash','externalCssHash','motdHash'].every(k=>a[k]===b[k]);
async function connect(p,e,helper){
 for(let i=1;i<=3;i++){
  try{
   await p.goto('https://baked.live/tv/'+e.channel,{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(s=>window.socket?.connected&&CLIENT.logged_in&&CLIENT.rank>=3&&CLIENT.name?.toLowerCase()==='buttocks'&&CHANNEL.name?.toLowerCase()===s.toLowerCase(),e.channel,{timeout:35000});
   await requireRegisteredChannel(p);
   for(let n=0;n<10;n++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000});await p.waitForTimeout(500)}
   await p.waitForTimeout(5000);
   const state=await snapshot(p,e,helper);check(state,'Unexpected or unreviewed live JS');return state;
  }catch(err){if(i===3||String(err.message).includes('Unregistered channel'))throw Error('Reconnect or source verification blocked');await wait(i*5000)}
 }
}
async function fetchExact(p,url,expected,attempts=1){
 for(let i=0;i<attempts;i++){
  try{const q=await p.request.get(url,{timeout:20000,maxRedirects:0});try{if(q.ok()&&blob(await q.text())===expected)return true}finally{await q.dispose()}}catch{}
  if(i+1<attempts)await wait(10000);
 }return false;
}
async function save(p,e,helper,from,field,value){
 check(apply&&allowlist.has(e.channel)&&['js','externaljs'].includes(field),'Write denied');
 await requireRegisteredChannel(p);await p.waitForTimeout(5000);
 check(same(await snapshot(p,e,helper),from),'Concurrent change; no write');
 // Recheck identity, reviewed JS and untouched settings at the point of mutation.
 const ack=await p.evaluate(async({from,field,value,slug})=>{
  const c=window.CHANNEL||{},u=window.CLIENT||{},o=c.opts||{};
  const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
  const css=await hash(c.css),externalCss=await hash(o.externalcss||''),motd=await hash(JSON.stringify(c.motd??null));
  if(!['WCW','WWF-WWE','RetroWrestling'].includes(slug)||!window.socket?.connected||!u.logged_in||u.name?.toLowerCase()!=='buttocks'||Number(u.rank)<3||c.name?.toLowerCase()!==slug.toLowerCase()||c.js!==from.js||(o.externaljs||'')!==from.externaljs||css!==from.cssHash||externalCss!==from.externalCssHash||motd!==from.motdHash)throw Error('Concurrent change or owner mismatch');
  if(/This channel is not registered to a CyTube account/i.test(document.body?.innerText||''))throw Error('Unregistered channel');
  return new Promise(resolve=>{
   const sock=window.socket,ev=field==='js'?'channelCSSJS':'channelOpts';
   const finish=s=>{clearTimeout(timer);sock.off(ev,onAck);sock.off('validationError',onError);sock.off('errorMsg',onError);resolve(s)};
   const onAck=x=>{if(x?.[field]===value)finish('ack')};const onError=()=>finish('rejected');
   const timer=setTimeout(()=>finish('timeout'),12000);sock.on(ev,onAck);sock.on('validationError',onError);sock.on('errorMsg',onError);
   if(field==='js')sock.emit('setChannelJS',{js:value});else sock.emit('setOptions',{externaljs:value});
  });
 },{from,field,value,slug:e.channel});
 await p.waitForTimeout(10000);
 const actual=await connect(p,e,helper);
 check(same(actual,{...from,[field]:value}),'Persisted mismatch: '+field+' ('+ack+')');
 return actual;
}
async function emotes(p){
 const b=p.locator('#leftcontrols #ugh'),m=p.locator('#emotelist');await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:15000});
 check(await b.count()===1,'Duplicate or missing Embiggen');
 const base=await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]);
 for(const method of ['button','escape','backdrop']){
  await b.click();await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),[10,80]);
  if(method==='escape')await p.keyboard.press('Escape');else if(method==='backdrop')await m.click({position:{x:5,y:5}});else await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await m.waitFor({state:'hidden',timeout:8000});await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop'),null,{timeout:8000});check(await b.count()===1,'Embiggen removed');assert.deepEqual(await p.evaluate(()=>[EMOTELIST.cols,EMOTELIST.itemsPerPage]),base);
 }
 await p.locator('#emotelistbtn').click();await m.waitFor({state:'visible',timeout:8000});await m.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await m.waitFor({state:'hidden',timeout:8000});
}
async function layout(p,e){
 const selectors={WCW:['#wcw-banner','#wcw-inline-rules'],'WWF-WWE':['#wwf-era-strip','#wwf-inline-rules'],RetroWrestling:['#rw-header','#rw-inline-rules']}[e.channel];
 const result=[];
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});await p.waitForTimeout(1000);
  result.push(await p.evaluate(({width,selectors})=>({width,visible:[...selectors,'#videowrap','#messagebuffer','#queue'].every(q=>!!document.querySelector(q)?.getClientRects().length),menuCount:document.querySelectorAll(selectors[1]).length,era:!!document.querySelector('#wwf-era-picker'),overflow:document.documentElement.scrollWidth>innerWidth+4}),{width,selectors}));
 }
 await p.setViewportSize({width:1440,height:1000});await p.waitForTimeout(1000);return result;
}
try{
 for(const e of plan.rows){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();let before,helper,started=false,unsafe=false;const row={channel:e.channel,status:'blocked',writes:0,mode:apply?'apply':'preflight'};
  try{
   helper=await fs.readFile(e.helperPath,'utf8');const source=await fs.readFile(e.permanentPath,'utf8');
   check(blob(helper)===e.helperBlob&&blob(source)===e.candidateBlob,'Reviewed source changed');new Function(source);
   const old=pin+e.baseRef+'/tubes/bridge/cleaned-loaders/'+e.slug+'.js',target=host+e.permanentPath;
   check(await fetchExact(p,old,e.baseBlob),'Pinned baseline content changed');
   check(await fetchExact(p,target,e.candidateBlob,7),'Permanent asset unpublished or mismatched');
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   before=await connect(p,e,helper);const editor=await ui(p,helper);
   check(before.externaljs===old&&before.js!==''&&editor.matched&&editor.external===old,'Live JS source or visible editor mismatch');
   const controls=await inspectNativeControls(p),visual=await layout(p,e);
   check(controls.nativeAudio===1&&controls.nativeControls>=15&&visual.every(x=>x.visible&&x.menuCount===1),'Baseline native or visual gate');
   row.status='preflight-pass';row.inlineBytes=editor.bytes;row.rollback='reviewed matching source and exact original runtime formatting retained only in process memory';row.baselineControls=controls;
   if(apply){
    let now=before;
    started=true;row.writes++;now=await save(p,e,helper,now,'externaljs',target);
    row.writes++;now=await save(p,e,helper,now,'js','');
    const end=await ui(p,helper);check(end.bytes===0&&end.external===target,'Visible final JS editor not empty or permanent URL missing');
    const after=await inspectNativeControls(p);
    check(after.nativeAudio===1&&after.nativeControls>=controls.nativeControls&&after.legacyAudio<=controls.legacyAudio&&after.embiggen===1&&after.macros===1&&!after.legacyLoader,'Native controls regressed');
    check(JSON.stringify(await layout(p,e))===JSON.stringify(visual),'Layout regression');await emotes(p);
    check(same(await snapshot(p,e,helper),{...before,externaljs:target,js:''}),'Final state mismatch');
    row.status='js-only-verified-css-still-blocked';row.native=after;row.inlineBytes=0;
   }
  }catch(err){
   row.reason=String(err.message).split('\n')[0].slice(0,140);
   row.status='blocked';
   if(started){
    try{
     let now=await connect(p,e,helper);const target=host+e.permanentPath;
     check(now.cssHash===before.cssHash&&now.externalCssHash===before.externalCssHash&&now.motdHash===before.motdHash&&[before.js,''].includes(now.js)&&[before.externaljs,target].includes(now.externaljs),'Concurrent change; rollback unsafe');
     if(now.js!==before.js){row.writes++;now=await save(p,e,helper,now,'js',before.js)}
     if(now.externaljs!==before.externaljs){row.writes++;now=await save(p,e,helper,now,'externaljs',before.externaljs)}
     check(same(now,before),'Rollback mismatch');const u=await ui(p,helper);check(u.matched&&u.external===before.externaljs,'Visible rollback not verified');row.status='rolled-back';
    }catch{row.status='rollback-unconfirmed';unsafe=true}
   }
  }finally{await ctx.close()}
  rows.push(row);console.log('CLASSIC_JS_ROLLOUT '+JSON.stringify(row));await fs.writeFile('classic-js-rollout.json',JSON.stringify(rows,null,2));
  if(unsafe)break;await wait(5000);
 }
}finally{await browser.close()}
if(rows.length!==plan.rows.length||rows.some(x=>x.status!==(apply?'js-only-verified-css-still-blocked':'preflight-pass')))process.exitCode=1;
