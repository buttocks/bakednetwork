import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {verifyWidRuntime} from './verify-wid-runtime.mjs';
import {requireNativeControls,inspectNativeControls} from './native-control-gate.mjs';

const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const widMain=process.argv.includes('--wid-main-assets');
const plan=JSON.parse(await fs.readFile(widMain?'tubes/bridge/wid-main-permanent-assets-plan.json':process.argv.includes('--wid-variants')?'tubes/bridge/wid-permanent-assets-plan.json':'tubes/bridge/permanent-assets-plan.json','utf8'));
if(widMain&&!(plan.channels.length===1&&plan.channels[0].channel==='WID'&&plan.channels[0].runtime==='wid-main-asset-switch'&&plan.channels[0].previewRun===46791697964))throw Error('Unreviewed WID main plan');
const host='https://buttocks.github.io/bakednetwork/';
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const fields=['externaljs','externalcss','js','css'];
const same=(a,b)=>fields.every(k=>a[k]===b[k])&&a.motd===b.motd;
const denied=new Set(['grindhouse','rdh']);
check(plan.schema===1&&Array.isArray(plan.channels)&&plan.channels.length>0&&plan.channels.length<=31,'No reviewed migration plan');
const seen=new Set();
for(const entry of plan.channels){
 const slug=String(entry.channel||'').toLowerCase();
 check(!denied.has(slug),'Excluded channel: '+slug);
 check(!seen.has(slug),'Duplicate migration entry');
 seen.add(slug);
 const c=registry.find(x=>x.slug===entry.channel);
 const exactScopedBackup=process.argv.includes('--wid-variants')&&entry.runtime==='wid-variant'&&entry.backupScope==='exact-reviewed-public-css-js-only'&&['WIDALT','WID2','WID3'].includes(entry.channel)&&entry.before.externaljs===''&&entry.before.externalcss===''&&['js','css'].every(k=>entry.backups?.[k]===c?.directory+'/reviewed-public-originals/channel.'+k);
 check(c?.adminVerified&&(c?.backupVerified||exactScopedBackup),'Verified admin and backup required');
 for(const k of fields)check(typeof entry.before?.[k]==='string','Missing reviewed baseline');
 for(const k of ['js','css'])check(/^[a-f0-9]{64}$/.test(entry.before[k]),'Invalid baseline hash');
 for(const k of ['js','css']){
  const file=entry.assets?.[k];
  check(typeof file==='string'&&file===c.directory+'/'+c.slug.toLowerCase()+'-live.'+k,'Noncanonical asset path');
 }
}
const password=process.env.RDH_OWNER_PASSWORD;
check(password,'Missing admin credential');
const browser=await chromium.launch({channel:'chrome',headless:true});
let page;
let writesStarted=false;
const auth=(s,slug)=>s.connected&&s.loggedIn&&s.user?.toLowerCase()==='buttocks'&&s.channel?.toLowerCase()===slug.toLowerCase()&&Number(s.rank)>=3;
const snapshot=()=>page.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {channel:c.name,user:u.name,rank:u.rank,connected:!!window.socket?.connected,loggedIn:!!u.logged_in,js:c.js,css:c.css,externaljs:c.opts?.externaljs||'',externalcss:c.opts?.externalcss||'',motd:JSON.stringify(c.motd??null)}});
async function ready(slug){
 await page.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),slug,{timeout:35000});
 const allow=page.getByRole('button',{name:'Allow',exact:true});
 if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
 await page.waitForFunction(()=>typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',null,{timeout:15000});
 await page.waitForTimeout(1500);
 await requireRegisteredChannel(page);
 check(auth(await snapshot(),slug),'Admin not verified');
}
async function reload(slug){
 for(let attempt=1;attempt<=4;attempt++){
  try{
   await page.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
   await ready(slug);
   const state=await snapshot();
   check(auth(state,slug),'Admin not verified after reconnect');
   return state;
  }catch(e){
   if(String(e.message).startsWith('Unregistered channel'))throw e;
   const observed=await snapshot().catch(()=>({}));
   console.log('MIGRATION_RECONNECT '+slug+' '+JSON.stringify({attempt,connected:!!observed.connected,loggedIn:!!observed.loggedIn,accountMatches:observed.user?.toLowerCase()==='buttocks',channelMatches:observed.channel?.toLowerCase()===slug.toLowerCase(),rank:observed.rank??null,jsAvailable:typeof observed.js==='string',cssAvailable:typeof observed.css==='string'}));
   if(attempt===4)throw Error('Independent persisted-settings verification unavailable after four reconnects');
   await page.waitForTimeout(2000*attempt);
  }
 }
}
async function source(url){
 const u=new URL(url,'https://baked.live');
 const reviewedWIDQuery=widMain&&u.href===plan.channels[0].before.externalcss&&u.search==='?utm_source=chatgpt.com';
 check(u.protocol==='https:'&&!u.username&&!u.password&&(!u.search||reviewedWIDQuery)&&!u.hash,'Unreviewed external URL');
 check((u.hostname==='buttocks.github.io'&&u.pathname.startsWith('/bakednetwork/'))||(u.hostname==='cdn.jsdelivr.net'&&/^\/gh\/buttocks\/bakednetwork(?:@[^/]+)?\//.test(u.pathname))||(u.hostname==='raw.githubusercontent.com'&&u.pathname.startsWith('/buttocks/bakednetwork/'))||(u.hostname==='baked.live'&&/^\/(?:js|css)\/channel-loaders\/[a-f0-9]{64}\.(?:js|css)$/.test(u.pathname)),'Unapproved external host/path');
 const r=await page.request.get(u.href,{timeout:20000,maxRedirects:0});
 try{check(r.ok(),'External source unavailable');return await r.text()}finally{await r.dispose()}
}
async function save(slug,from,field,value){
 check(!denied.has(slug.toLowerCase())&&auth(from,slug),'Mutation denied');
 await requireRegisteredChannel(page);
 writesStarted=true;
 console.log('MIGRATION_WRITE '+slug+' '+field);
 const eventResult=await page.evaluate(({from,slug,field,value})=>{
  const c=window.CHANNEL||{},u=window.CLIENT||{},o=c.opts||{};
  if(/This channel is not registered to a CyTube account/i.test(document.body?.innerText||'')||[...document.querySelectorAll('h1,h2,h3,h4,h5,h6,.alert-heading')].some(e=>e.getClientRects().length&&/^Unregistered channel$/i.test(e.textContent.trim())))throw Error('Unregistered channel — no writes');
  if(['rdh','grindhouse'].includes(slug.toLowerCase())||!window.socket?.connected||!u.logged_in||u.name?.toLowerCase()!=='buttocks'||Number(u.rank)<3||c.name?.toLowerCase()!==slug.toLowerCase()||c.js!==from.js||c.css!==from.css||JSON.stringify(c.motd??null)!==from.motd||(o.externaljs||'')!==from.externaljs||(o.externalcss||'')!==from.externalcss)throw Error('Concurrent change or permission mismatch');
  return new Promise(resolve=>{
   const socket=window.socket;
   const event=field.startsWith('external')?'channelOpts':'channelCSSJS';
   const finish=status=>{clearTimeout(timer);socket.off(event,onAck);socket.off('validationError',onValidation);socket.off('errorMsg',onError);resolve(status)};
   const onAck=data=>{if(data?.[field]===value)finish('acknowledged')};
   const onValidation=()=>finish('validationError');
   const onError=()=>finish('errorMsg');
   const timer=setTimeout(()=>finish('ack-timeout'),12000);
   socket.on(event,onAck);socket.on('validationError',onValidation);socket.on('errorMsg',onError);
   if(field==='js')socket.emit('setChannelJS',{js:value});
   else if(field==='css')socket.emit('setChannelCSS',{css:value});
   else socket.emit('setOptions',{[field]:value});
  });
 },{from,slug,field,value});
 console.log('MIGRATION_ACK '+slug+' '+field+' '+eventResult);
 const actual=await reload(slug);
 const expected={...from,[field]:value};
 const differences=[...fields,'motd'].filter(k=>actual[k]!==expected[k]);
 check(!differences.length,'Persisted setting mismatch for '+field+'; differing fields: '+differences.join(',')+'; event: '+eventResult);
 return actual
}
async function widMainAcceptance(entry,target,baseline){
 await verifyWidRuntime(page,entry,target);
 const native=await inspectNativeControls(page);
 check(native.nativeAudio===1&&native.nativeControls>=5&&native.macros===1&&native.embiggen===1&&!native.legacyLoader,'WID native control regression');
 check(native.legacyAudio===0||(baseline&&baseline.legacyAudio>=native.legacyAudio&&native.nativeControls>=baseline.nativeControls),'WID audio regression');
 return {channel:entry.channel,status:native.legacyAudio===0?'settings-verified':'external-assets-verified-audio-blocked',runtime:'verified-except-inherited-audio',fullyMigrated:native.legacyAudio===0,localJsBytes:0,localCssBytes:0,externaljs:target.externaljs,externalcss:target.externalcss,native};
}
async function run(entry){
 const slug=entry.channel;
 check(!denied.has(slug.toLowerCase()),'Excluded channel');
 const target={js:'',css:'',externaljs:host+entry.assets.js,externalcss:host+entry.assets.css};
 for(const k of ['js','css']){
  const local=await fs.readFile(entry.assets[k],'utf8');
  if(k==='js')new Function(local);
  check(hash(await source(target['external'+k]))===hash(local),'Published asset mismatch');
  check(hash(local)===entry.assetHashes?.[k],'Asset changed after review');
 }
 let before;
 for(let attempt=1;attempt<=3;attempt++){
  try{
   await page.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
   await ready(slug);
   before=await snapshot();
   break;
  }catch(error){
   if(String(error.message).startsWith('Unregistered channel'))throw error;
   const observed=await snapshot().catch(()=>({}));
   console.log('MIGRATION_CONNECT '+slug+' '+JSON.stringify({attempt,connected:!!observed.connected,loggedIn:!!observed.loggedIn,accountMatches:observed.user?.toLowerCase()==='buttocks',channelMatches:observed.channel?.toLowerCase()===slug.toLowerCase(),rank:observed.rank??null,jsAvailable:typeof observed.js==='string',cssAvailable:typeof observed.css==='string'}));
   if(attempt===3)throw Error('Connection or admin verification failed before any writes');
   await page.waitForTimeout(1800);
  }
 }
 check(auth(before,slug),'Admin not verified');
 const audioBaseline=widMain?await inspectNativeControls(page):null;
 if(widMain)check(audioBaseline.nativeAudio===1&&audioBaseline.nativeControls>=5,'WID baseline native audio unavailable');
 if(fields.every(k=>before[k]===target[k])){
  if(widMain)return widMainAcceptance(entry,target,audioBaseline);
  if(entry.runtime==='wid-variant')await verifyWidRuntime(page,entry,target);
  await requireNativeControls(page,slug);
  return {channel:slug,status:'already-migrated',runtime:entry.runtime==='wid-variant'?'verified':'not-checked'};
 }
 check(hash(before.js)===entry.before.js&&hash(before.css)===entry.before.css&&before.externaljs===entry.before.externaljs&&before.externalcss===entry.before.externalcss,'Live configuration changed after review');
 for(const k of ['js','css']){
  const url=before['external'+k];
  if(url)check(hash(await source(url))===entry.before['external'+k+'Hash'],'External baseline changed after review');
 }
 // Each original nonempty inline source must be recoverable from a reviewed Git copy.
 for(const k of ['js','css'])if(norm(before[k])){
  const original=entry.backups?.[k];
  check(typeof original==='string'&&hash(await fs.readFile(original,'utf8'))===hash(before[k]),'Original inline source is not backed up exactly');
 }
 let now=before,started=false;
 try{
  for(const k of fields)if(now[k]!==target[k]){started=true;now=await save(slug,now,k,target[k]);}
  const final=await reload(slug);
  check(same(final,{...before,...target}),'Final configuration mismatch');
  if(widMain)return await widMainAcceptance(entry,target,audioBaseline);
  if(entry.runtime==='wid-variant')await verifyWidRuntime(page,entry,target);
  await requireNativeControls(page,slug);
  return {channel:slug,status:'settings-verified',runtime:entry.runtime==='wid-variant'?'verified':'visual/feature checks still required'};
 }catch(error){
  console.error('MIGRATION_FAILURE '+slug+' '+error.message);
  if(started){
   try{
    now=await reload(slug);
    check(auth(now,slug)&&now.motd===before.motd&&fields.every(k=>now[k]===before[k]||now[k]===target[k]),'Rollback unsafe');
    for(const k of [...fields].reverse())if(now[k]!==before[k])now=await save(slug,now,k,before[k]);
    check(same(now,before),'Rollback mismatch');
    throw Error('Migration failed; prior settings verified restored');
   }catch(e){throw Error(e.message==='Migration failed; prior settings verified restored'?e.message:'Migration failed; rollback not confirmed')}
  }
  throw error
 }
}
try{
 let failed=0;
 for(const entry of plan.channels){
  writesStarted=false;
  page=await browser.newPage({viewport:{width:1440,height:1000}});
  try{
   await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const form=page.locator('form[action="/login"]').last();
   await form.locator('input[name="name"]').fill('buttocks');
   await form.locator('input[name="password"]').fill(password);
   await form.locator('button[type="submit"]').click();
   await page.waitForLoadState('domcontentloaded');
   const result=await run(entry);
   console.log('TUBE_MIGRATION '+JSON.stringify(result));
  }catch(error){
   failed++;
   const safe=!writesStarted||error.message==='Migration failed; prior settings verified restored';
   console.log('TUBE_MIGRATION '+JSON.stringify({channel:entry.channel,status:'not-migrated',reason:!writesStarted?(error.message.startsWith('Unregistered channel')?'Unregistered channel — skipped':'Pre-write checks or connection failed'):safe?'Previous settings restored':'Rollback not confirmed'}));
   if(!safe)throw error;
  }finally{await page.close()}
 }
 if(failed)process.exitCode=1;
}catch(error){console.error('Migration stopped: '+error.message);process.exitCode=1}
finally{await browser.close()}
