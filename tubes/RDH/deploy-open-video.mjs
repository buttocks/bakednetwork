import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const login='buttocks';
const source=`https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@${process.env.GITHUB_SHA}/tubes/RDH/rdh-custom-only-v1.8.3.js`;
const previous='https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@cc229cd2e0ede537051e3d71ea4d3b2d3c61f7cf/tubes/RDH/rdh-custom-only-v1.8.js';
const knownExternal=value=>value===previous||/^https:\/\/cdn\.jsdelivr\.net\/gh\/buttocks\/bakednetwork@[0-9a-f]{40}\/tubes\/RDH\/rdh-custom-only(?:-v\d+(?:\.\d+)*)?\.js$/.test(value);
assert.match(process.env.GITHUB_SHA||'',/^[0-9a-f]{40}$/,'GITHUB_SHA is required to pin the deployed script');
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const state=()=>page.evaluate(()=>({
 channel:window.CHANNEL?.name,
 user:window.CLIENT?.name,
 rank:window.CLIENT?.rank,
 globalRank:window.CLIENT?.global_rank??null,
 channelOwner:window.CHANNEL?.owner??null,
 connected:!!window.socket?.connected,
 loggedIn:!!window.CLIENT?.logged_in,
 externaljs:window.CHANNEL?.opts?.externaljs||'',
 externalcss:window.CHANNEL?.opts?.externalcss||'',
 css:window.CHANNEL?.css,
 js:window.CHANNEL?.js,
 motd:window.CHANNEL?.motd,
 rows:document.querySelectorAll('#queue .queue_entry').length,
 openButtons:document.querySelectorAll('#queue .rdh-open-video-pill').length,
 openAnchors:document.querySelectorAll('#queue a.rdh-open-video-pill[href]').length,
 sourceRows:[...document.querySelectorAll('#queue .queue_entry.rdh-featured')].filter(row=>{
  const line=row.querySelector('.rdh-url-line');
  return line&&!line.closest('.btn-group')&&
   (!!line.closest('.native-queue-details,.rdh-attribution-group')||line.classList.contains('rdh-url-fallback'));
 }).length,
 customReady:!!window.__rdhCustomOnly?.ready
}));
const auth=s=>s.connected&&s.loggedIn&&Number(s.rank)>=3&&
 s.channel?.toLowerCase()==='rdh'&&s.user?.toLowerCase()===login;
async function ready(){
 await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&
  window.CHANNEL?.name?.toLowerCase()==='rdh'&&document.querySelector('#queue .queue_entry'),
  null,{timeout:45000});
 await page.waitForTimeout(2500);
 await page.waitForFunction(()=>Number(window.CLIENT?.rank)>=3,null,{timeout:15000});
}
function stripLegacyOpenVideoShim(js){
 const marker='w.__rdhOpenVideoPatch';
 const at=js.indexOf(marker);
 if(at<0||js.indexOf(marker,at+marker.length)>=0)throw Error('Expected one legacy Open-video shim in channel JS');
 const start=js.lastIndexOf('(function(w,d){',at);
 const close='})(window,document);';
 const end=js.indexOf(close,at);
 if(start<0||end<0)throw Error('Could not isolate the legacy Open-video shim');
 const block=js.slice(start,end+close.length);
 if(!block.includes('rdh-url-line')||!block.includes('Open video'))throw Error('Refusing to remove an unexpected inline script');
 return js.slice(0,start)+js.slice(end+close.length);
}
let before;
async function setExternal(expected,value,nextJs,b){
 await page.evaluate(({expected,value,nextJs,b,login})=>{
  const c=window.CHANNEL||{},o=c.opts||{};
  if(!window.socket?.connected||!window.CLIENT?.logged_in||Number(window.CLIENT?.rank)<3||
     window.CLIENT?.name?.toLowerCase()!==login||c.name?.toLowerCase()!=='rdh'||
     (o.externaljs||'')!==expected||c.js!==b.js||c.css!==b.css||c.motd!==b.motd||
     (o.externalcss||'')!==b.externalcss)
    throw Error('Concurrent RDH setting change; refusing external-JS write');
  window.__rdhOpenVideoEvidence=[];
  for(const name of ['validationPassed','validationError'])
   window.socket.on(name,data=>window.__rdhOpenVideoEvidence.push({name,data}));
  window.socket.emit('setOptions',{externaljs:value,js:nextJs});
 },{expected,value,nextJs,login,b:{js:b.js,css:b.css,motd:b.motd,externalcss:b.externalcss}});
 await page.waitForTimeout(900);
 const evidence=await page.evaluate(()=>window.__rdhOpenVideoEvidence||[]);
 console.log('RDH_OPEN_VIDEO_SAVE_RESPONSE '+JSON.stringify(evidence));
 const rejected=evidence.find(e=>e.name==='validationError');
 if(rejected)throw Error('Baked.live rejected external-JS save: '+String(rejected.data?.message||'validation error'));
 await page.reload({waitUntil:'domcontentloaded',timeout:45000});
 await ready();
 const observed=await state();
 if(observed.externaljs===value)return observed;
 if(/^\/js\/channel-loaders\/[a-f0-9]{64}\.js$/.test(observed.externaljs)){
  const loaded=await page.request.get('https://baked.live'+observed.externaljs,{timeout:15000});
  const code=await loaded.text();
  await loaded.dispose();
  if(loaded.ok()&&code.includes('rdh-open-video-pill')&&code.includes('Open video'))return observed;
 }
 const detail=await page.evaluate(()=>({events:window.__rdhOpenVideoEvidence||[],connected:!!window.socket?.connected,rank:window.CLIENT?.rank,channel:window.CHANNEL?.name,externaljs:window.CHANNEL?.opts?.externaljs||''}));
 console.log('RDH_OPEN_VIDEO_SETTINGS_EVIDENCE '+JSON.stringify(detail));
 throw Error('RDH external JavaScript change was not confirmed after reconnect');
}
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=page.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill(login);
 await form.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD||'');
 await form.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 await page.goto('https://baked.live/tv/rdh',{waitUntil:'domcontentloaded',timeout:45000});
 await ready();
 before=await state();
 console.log('RDH_OPEN_VIDEO_BEFORE '+JSON.stringify({...before,jsBytes:String(before.js||'').length}));
 assert.ok(auth(before),'RDH admin session not confirmed');
 assert.equal(typeof before.js,'string');
 // Preserve the existing inline Open-video shim and all channel settings.
 assert.ok(knownExternal(before.externaljs),
  'Unexpected current external script; refusing to replace');
 const cleanJs=stripLegacyOpenVideoShim(before.js);
 const response=await page.request.get(source,{timeout:25000});
 assert.ok(response.ok(),'Candidate external script is unavailable');
 const code=await response.text();
 await response.dispose();
 new Function(code);
 assert.ok(code.includes('__rdhCustomOnly')&&code.includes('rdh-open-video-pill')&&code.includes('placeSourceLinks')&&code.includes('Open video')&&!code.includes('rdh-action-row'),
  'Candidate script does not preserve native controls and tagged source links');
 await setExternal(before.externaljs,source,cleanJs,before);
 await page.waitForFunction(()=>document.querySelector('#queue .rdh-open-video-pill'),null,{timeout:20000});
 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(200);
 const after=await state();
 assert.ok(auth(after));
 assert.ok(after.externaljs===source||/^\/js\/channel-loaders\/[a-f0-9]{64}\.js$/.test(after.externaljs));
 assert.equal(after.js,cleanJs);
 for(const k of ['css','motd','externalcss'])assert.equal(after[k],before[k]);
 assert.ok(after.openButtons>0,'Open video button was not added to tagged queue rows');
 assert.ok(after.openAnchors>0,'Open video is not a direct link');
 const mobileLink=await page.locator('#queue a.rdh-open-video-pill[href]').first().evaluate(el=>({href:el.href,target:el.target,height:el.getBoundingClientRect().height}));
 assert.ok(/^https?:$/.test(new URL(mobileLink.href).protocol),'Open video link has an invalid URL');
 assert.equal(mobileLink.target,'_blank');
 assert.ok(mobileLink.height>=44,'Open video tap target is smaller than 44px at mobile width');
 assert.ok(after.sourceRows>0,'Copy/Open controls were not kept out of native action controls');
 console.log('RDH_OPEN_VIDEO_RESULT '+JSON.stringify({
  status:'deployed-and-verified',
  rank:after.rank,
  openButtons:after.openButtons,
  mobileTapTarget:mobileLink.height,
  legacyOpenVideoShimRemoved:true,
  externalCssPreserved:true,
  cssPreserved:true,
  motdPreserved:true,
  queueWrites:0
 }));
}catch(e){
 console.log('RDH_OPEN_VIDEO_ERROR '+e.message);
 throw e;
}finally{await browser.close()}
