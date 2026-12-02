import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
import {verifyWidRuntime} from '../bridge/verify-wid-runtime.mjs';
import {inspectNativeControls} from '../bridge/native-control-gate.mjs';
const dir='tubes/WID',slug='WID';
const js=await fs.readFile(dir+'/native-only-external-candidate.js','utf8'),css=await fs.readFile(dir+'/external-css-merged-candidate.css','utf8'),local=await fs.readFile(dir+'/reviewed-public-originals/channel.css','utf8');
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const jsHash='856d1c38554400329da397cec8a829424758ba0d55f9e63c28cf2f9828d3b33c';
const cssHash='9a91a5296a41baefbe00bddc0a7f3ed21fa0dd0d1b02eba22ef4a5dc7774e937';
const inlineHash='a1a6efd2da886bd56a958ff18ead0fb901cdae230524ecc89ceafb56bf20e507';
new Function(js);assert.equal(hash(local),inlineHash);
assert.ok(!/sequencerLoader|CLIENT\.modules|widV3LegacyEmbiggen/.test(js));
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
const snapshot=()=>p.evaluate(()=>({js:CHANNEL.js,css:CHANNEL.css,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||'',rank:CLIENT.rank}));
async function connect(){
 for(let i=0;i<3;i++)try{
  await p.goto('https://baked.live/tv/WID',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='wid'&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string',null,{timeout:30000});
  await requireRegisteredChannel(p);await p.waitForTimeout(1500);assert.ok((await snapshot()).rank>=3);return;
 }catch(e){if(i===2||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
}
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 await connect();const before=await snapshot();assert.equal(norm(before.js),'');assert.equal(hash(before.css),inlineHash);
 assert.equal(before.externaljs,'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@969cb185f134f7f5a059cf856a5e6b25245ea135/tubes/bridge/cleaned-loaders/wid.js');
 assert.equal(before.externalcss,'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@449b0ca386f28e74287684899a7ddc54d8d23a2a/wid/v3/wid-v3.css?utm_source=chatgpt.com');
 let jsHits=0,cssHits=0,inlineHits=0;
 for(const [kind,expected,body] of [['js',jsHash,js+'\n;window.__widMainCandidate=true;'],['css',cssHash,'body{--wid-main-preview:1}\n'+css]]){
  const u=new URL(before['external'+kind]);
  await ctx.route(v=>v.origin===u.origin&&v.pathname===u.pathname,async r=>{
   const res=await r.fetch({timeout:20000});assert.ok(res.ok());assert.equal(hash(await res.text()),expected);
   if(kind==='js')jsHits++;else cssHits++;
   await r.fulfill({response:res,contentType:kind==='js'?'application/javascript':'text/css',body});
  });
 }
 await connect();
 for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!window.__widMainCandidate))break;await p.waitForTimeout(500)}
 await p.waitForFunction(()=>window.__widMainCandidate===true&&getComputedStyle(document.body).getPropertyValue('--wid-main-preview').trim()==='1',null,{timeout:15000});
 assert.ok(jsHits>0&&cssHits>0,'Both external assets must be previewed');
 inlineHits=await p.evaluate(source=>{const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();let n=0;for(const e of document.querySelectorAll('style'))if(norm(e.textContent)===norm(source)){e.remove();n++}return n},local);
 assert.ok(inlineHits>0,'Exact old inline stylesheet was not located; cannot prove external-only CSS');
 const nativeBefore=await inspectNativeControls(p);
 console.log('WID_MAIN_CONTROL_INVENTORY '+JSON.stringify(nativeBefore));
 await verifyWidRuntime(p,{channel:slug},{});
 assert.deepEqual(await snapshot(),before,'Live configuration changed');
 const native=await inspectNativeControls(p);
 const audioPass=native.nativeAudio===1&&native.legacyAudio===0&&native.nativeControls>=5;
 console.log('WID_MAIN_PREVIEW '+JSON.stringify({status:audioPass?'verified':'audio-blocked',jsHits,cssHits,inlineHits,native,jsHash:hash(js),cssHash:hash(css),settingsWrites:0}));
 assert.ok(audioPass,'Inherited duplicate audio remains; no deployment');
}finally{await browser.close()}
