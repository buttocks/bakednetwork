// RDH targeted GIPHY deployment. Existing workflow supplies the account secret.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const login='buttocks';
const variants=await Promise.all([
 {old:'1.8',next:'1.8-giphy',version:'1.8-giphy',commit:'4588a8e054ed6f1fa4719df4fb684d388aa2f413'},
 {old:'1.8.3',next:'1.8.4',version:'1.8.4',commit:'8e877fbfca04487b1b55cb84722b3fe7f26beb01'}
].map(async v=>({...v,
 previousCode:await readFile('tubes/RDH/rdh-custom-only-v'+v.old+'.js','utf8'),
 candidateCode:await readFile('tubes/RDH/rdh-custom-only-v'+v.next+'.js','utf8'),
 source:'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@'+v.commit+'/tubes/RDH/rdh-custom-only-v'+v.next+'.js',
 rollbackSource:'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@'+v.commit+'/tubes/RDH/rdh-custom-only-v'+v.old+'.js'
})));
let source,previousCode,candidateCode,version,variant;
const normalize=s=>s.replace(/\r\n/g,'\n').trim();
const matchesCode=(actual,expected)=>normalize(actual).includes(normalize(expected));
assert.ok(process.env.RDH_OWNER_PASSWORD,'Missing RDH_OWNER_PASSWORD owner credential');
for(const v of variants)new Function(v.candidateCode);
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const state=()=>page.evaluate(()=>({
 channel:window.CHANNEL?.name,user:window.CLIENT?.name,rank:window.CLIENT?.rank,
 connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,
 externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',
 css:window.CHANNEL?.css,js:window.CHANNEL?.js,motd:window.CHANNEL?.motd,
 version:window.__rdhCustomOnly?.version,customReady:!!window.__rdhCustomOnly?.ready,
 giphyLoaded:!!window.CLIENT?.giphySearchModuleLoaded,
 legacyGiphy:!!window.CLIENT?.giphy,
 giphyConfigured:!!window[window.CHANNEL?.name]?.giphy?.apiKey,
 giphyEnabled:window[window.CHANNEL?.name]?.giphy?.enabled===true,
 rows:document.querySelectorAll('#queue .queue_entry').length,
 openButtons:document.querySelectorAll('#queue a.rdh-open-video-pill[href]').length
}));
const auth=s=>s.connected&&s.loggedIn&&Number(s.rank)>=3&&s.channel?.toLowerCase()==='rdh'&&s.user?.toLowerCase()===login;
async function ready(){
 try{await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CHANNEL?.name?.toLowerCase()==='rdh'&&Number(window.CLIENT?.rank)>=3,null,{timeout:45000});}catch(e){const s=await state();console.error('RDH_AUTH_STATE '+JSON.stringify({channel:s.channel,user:s.user,rank:s.rank,connected:s.connected,loggedIn:s.loggedIn}));throw e;}
 // Use the site's normal permission prompt if present in this test session.
 const allow=page.getByRole('button',{name:'Allow',exact:true});
 if(await allow.count()===1&&await allow.isVisible())await allow.click();
}
async function fetchCode(url){
 const res=await page.request.get(url,{timeout:25000});
 try{assert.ok(res.ok(),'Script unavailable: HTTP '+res.status());return await res.text()}finally{await res.dispose()}
}
function externalUrl(value){
 if(/^\/js\/channel-loaders\/[a-f0-9]{64}\.js$/.test(value))return 'https://baked.live'+value;
 if(/^https:\/\/cdn\.jsdelivr\.net\/gh\/buttocks\/bakednetwork@[0-9a-f]{40}\/tubes\/RDH\/rdh-custom-only-v1\.8(?:\.[34]|-giphy)?\.js$/.test(value))return value;
 throw Error('Unrecognized live external script; refusing deployment: '+String(value).slice(0,240));
}
const fields=['js','css','motd','externalcss'];
function preserve(a,b){for(const k of fields)assert.equal(a[k],b[k],'Unexpected change to '+k)}
async function saveExternal(before,url){
 await page.evaluate(({expected,url,login})=>{
  const c=window.CHANNEL||{},o=c.opts||{},u=window.CLIENT||{};
  if(!window.socket?.connected||!u.logged_in||Number(u.rank)<3||u.name?.toLowerCase()!==login||c.name?.toLowerCase()!=='rdh'||
     (o.externaljs||'')!==expected.externaljs||c.js!==expected.js||c.css!==expected.css||c.motd!==expected.motd||(o.externalcss||'')!==expected.externalcss)
    throw Error('Concurrent settings change; no write');
  window.__rdhGiphyDeployRejected=false;
  window.socket.once('validationError',()=>{window.__rdhGiphyDeployRejected=true});
  // Only update external JavaScript. Do not rewrite inline JS or other options.
  window.socket.emit('setOptions',{externaljs:url});
 },{expected:before,url,login});
 await page.waitForTimeout(1200);
 assert.ok(!await page.evaluate(()=>window.__rdhGiphyDeployRejected),'Server rejected external JS');
 await page.reload({waitUntil:'domcontentloaded',timeout:45000});
 await ready();
}
async function verifyRuntime(){
 await page.waitForFunction(expected=>window.__rdhCustomOnly?.version===expected&&window.CLIENT?.giphySearchModuleLoaded&&!window.CLIENT?.giphy,version,{timeout:25000});
 const after=await state();
 assert.ok(auth(after)&&after.giphyConfigured&&after.giphyEnabled&&after.giphyLoaded,'GIPHY initialization not confirmed');
 return after;
}
let before,writeAttempted=false,previousUrl;
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=page.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill(login);
 await form.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
 await form.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 const loginText=await page.locator('body').innerText();
 if(/Login Failed|Invalid username\/password/i.test(loginText))throw Error('Baked.live deployment-account login failed');
 await page.goto('https://baked.live/tv/rdh',{waitUntil:'domcontentloaded',timeout:45000});
 await ready();
 before=await state();assert.ok(auth(before),'RDH admin session not confirmed');
 assert.equal(typeof before.js,'string','Inline JS not observable');
 const currentCode=await fetchCode(externalUrl(before.externaljs));
 variant=variants.find(v=>matchesCode(currentCode,v.previousCode)||matchesCode(currentCode,v.candidateCode));
 assert.ok(variant,'Live source is not a reviewed baseline; refusing overwrite');
 ({source,previousCode,candidateCode,version}=variant);
 assert.ok(matchesCode(await fetchCode(source),candidateCode),'Candidate source mismatch');
 if(matchesCode(currentCode,candidateCode)){
  const after=await verifyRuntime();preserve(after,before);
  console.log('RDH_GIPHY_RESULT '+JSON.stringify({status:'already-deployed-and-initialized',version:after.version,giphyLoaded:true,queueWrites:0}));
 }else{
  assert.ok(matchesCode(currentCode,previousCode),'Live source is not the expected baseline; refusing overwrite');
  // For a proxied loader, use the known exact prior source pinned to the deployment checkout.
  previousUrl=before.externaljs.startsWith('https://')?before.externaljs:variant.rollbackSource;
  assert.ok(matchesCode(await fetchCode(previousUrl),previousCode),'Rollback source unavailable or mismatched');
  writeAttempted=true;
  await saveExternal(before,source);
  const after=await verifyRuntime();preserve(after,before);
  assert.ok(matchesCode(await fetchCode(externalUrl(after.externaljs)),candidateCode),'Live source not confirmed');
  if(before.openButtons>0)assert.ok(after.openButtons>0,'Open-video controls missing');
  console.log('RDH_GIPHY_RESULT '+JSON.stringify({status:'deployed-and-initialized',version:after.version,giphyLoaded:true,inlineJsPreserved:true,cssPreserved:true,motdPreserved:true,queueWrites:0}));
 }
}catch(e){
 console.error('RDH_GIPHY_ERROR '+e.message);
 if(writeAttempted&&before&&previousUrl){
  try{
   const now=await state();assert.ok(auth(now));preserve(now,before);
   const code=await fetchCode(externalUrl(now.externaljs));
   if(matchesCode(code,candidateCode)){
    await saveExternal(now,previousUrl);
    const restored=await state();preserve(restored,before);
    assert.ok(matchesCode(await fetchCode(externalUrl(restored.externaljs)),previousCode),'Rollback not confirmed');
    console.log('RDH_GIPHY_ROLLBACK confirmed');
   }else if(matchesCode(code,previousCode))console.log('RDH_GIPHY_ROLLBACK prior version still active');
   else console.error('RDH_GIPHY_ROLLBACK refused: unexpected live source');
  }catch(err){console.error('RDH_GIPHY_ROLLBACK unconfirmed: '+err.message)}
 }
 process.exitCode=1;
}finally{await browser.close()}
