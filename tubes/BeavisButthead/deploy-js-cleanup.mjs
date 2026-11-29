import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {backupCurrentSkin} from '../bridge/skin-backup.mjs';

const channel='beavisnbutthead';
const dir='beavis-js-review';
const request={schema:1,request_id:'beavis_js_cleanup_20261129',channel,action:'deploy_skin'};
await fs.mkdir(dir,{recursive:true});
const target=await fs.readFile('tubes/BeavisButthead/channel.js','utf8');
assert.ok(target.includes("Sequenced Module Loader"));
assert.ok(target.includes('setupListener')&&target.includes('giphySearch'));
assert.ok(target.includes('CLIENT.modules'),'Existing channel modules were not retained');
assert.ok(!target.includes('Navbar Autohider')&&!target.includes('navbar-autohide'));
assert.ok(!target.includes('amazonaws.com')&&!target.includes('abajournal.com'));

const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1360,height:900}});
const state=()=>page.evaluate(()=>{
 const c=window.CHANNEL||{},o=c.opts||{};
 const entries=[...document.querySelectorAll('#queue .queue_entry')].map(el=>{
  const q=window.jQuery?.(el),m=q?.data('media')||{};
  return {uid:q?.data('uid')??null,title:m.title||el.querySelector('.qe_title')?.textContent||'',
   type:m.type||null,id:m.id||null,src:m.meta?.embed?.src||null};
 });
 return {name:c.name||'',css:c.css||'',js:c.js||'',motd:c.motd||'',
  externalCss:o.externalcss||'',externalJs:o.externaljs||'',rank:window.CLIENT?.rank,
  user:window.CLIENT?.name||'',connected:!!window.socket?.connected,
  loggedIn:!!window.CLIENT?.logged_in,entries,playing:window.PL_CURRENT??null};
});
const authorized=x=>x.connected&&x.loggedIn&&x.rank>=3&&
 x.user.toLowerCase()==='buttman-gpt'&&x.name.toLowerCase()===channel;
let before,changed=false;
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=page.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill('buttman-gpt');
 await form.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);
 await form.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 await page.goto('https://baked.live/tv/'+channel,{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&
  window.CLIENT?.rank>=3&&window.CHANNEL?.name?.toLowerCase()===c,
  channel,{timeout:45000});
 await page.waitForTimeout(3500);
 before=await state();
 assert.ok(authorized(before),'Verified Beavis channel admin required');
 assert.ok(before.js&&before.css&&before.motd,'Unable to read channel configuration');
 assert.notEqual(before.js,target,'Cleaned script already installed');
 await fs.writeFile(dir+'/before.js',before.js,'utf8');
 await fs.writeFile(dir+'/after.js',target,'utf8');
 await fs.writeFile(dir+'/before-state.json',JSON.stringify({
  channel:before.name,rank:before.rank,entries:before.entries,playing:before.playing,
  css:before.css,motd:before.motd,externalCss:before.externalCss,externalJs:before.externalJs
 },null,2));
 await page.screenshot({path:dir+'/before.png',fullPage:true,animations:'disabled'});
 const backup=await backupCurrentSkin({page,request,initial:{rank:before.rank}});
 if(backup.status!=='skin-backed-up')throw Error('Complete private pre-change backup failed');
 assert.ok(Buffer.byteLength(target)<20000,'Channel JS limit would be exceeded');
 const saveEvent=await page.evaluate(({channel,expected,next,css,motd,externalCss,externalJs})=>new Promise((resolve,reject)=>{
  const c=window.CHANNEL,o=c?.opts||{};
  if(!window.socket?.connected||!window.CLIENT?.logged_in||window.CLIENT?.rank<3||
   window.CLIENT?.name?.toLowerCase()!=='buttman-gpt'||c?.name?.toLowerCase()!==channel||
   c.js!==expected||c.css!==css||c.motd!==motd||
   (o.externalcss||'')!==externalCss||(o.externaljs||'')!==externalJs)
   return reject(Error('Channel settings changed after backup; refusing JS update'));
  const timer=setTimeout(()=>reject(Error('Timed out waiting for the JS save event')),10000);
  window.socket.once('channelCSSJS',data=>{
   clearTimeout(timer);
   resolve({jsMatches:data?.js===next,cssMatches:data?.css===css,
    jsBytes:String(data?.js||'').length});
  });
  window.socket.emit('setChannelJS',{js:next});
 }),{channel,expected:before.js,next:target,css:before.css,motd:before.motd,
  externalCss:before.externalCss,externalJs:before.externalJs});
 console.log('BEAVIS_JS_SAVE_ACK '+JSON.stringify(saveEvent));
 if(!saveEvent.jsMatches||!saveEvent.cssMatches)throw Error('Channel JS save was not confirmed');
 changed=true;

 // Reload only this admin preview, then confirm preserved modules and command are initialized.
 await page.reload({waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&
  window.CHANNEL?.name?.toLowerCase()===c&&window.CHANNEL?.js?.includes('sequencerLoader')&&
  window.CLIENT?.modules&&window.CLIENT?.giphy,channel,{timeout:45000});
 await page.waitForTimeout(2500);
 const after=await state();
 const live=await page.evaluate(()=>({
  legacyAutohide:!!document.querySelector('#navbar-autohide'),
  customModules:!!window.CLIENT?.modules,
  giphyCommand:!!window.CLIENT?.giphy,
  visible:['#videowrap','#messagebuffer','#queue'].every(s=>!!document.querySelector(s)?.getClientRects().length)
 }));
 assert.ok(authorized(after),'Channel admin state changed during verification');
 assert.equal(after.js,target,'Cleaned script did not persist');
 assert.equal(after.css,before.css,'Channel CSS changed');
 assert.equal(after.motd,before.motd,'Channel MOTD changed');
 assert.equal(after.externalCss,before.externalCss);
 assert.equal(after.externalJs,before.externalJs);
 assert.deepEqual(after.entries,before.entries,'Playlist changed');
 assert.deepEqual(after.playing,before.playing,'Current playback changed');
 assert.ok(live.customModules&&live.giphyCommand&&live.visible,'Retained channel behavior did not initialize');
 assert.ok(!live.legacyAutohide,'Old navbar injection is still present');
 await page.screenshot({path:dir+'/after.png',fullPage:true,animations:'disabled'});
 await fs.writeFile(dir+'/after-state.json',JSON.stringify({
  channel:after.name,rank:after.rank,entries:after.entries,playing:after.playing,live
 },null,2));
 console.log('BEAVIS_JS_RESULT '+JSON.stringify({
  status:'deployed-and-verified',channel:after.name,
  bytesBefore:Buffer.byteLength(before.js),bytesAfter:Buffer.byteLength(target),
  oldLogoAndFaviconOverridesRemoved:true,oldNavbarHideInjectionRemoved:true,
  moduleLoaderPreserved:true,giphyCommandPreserved:true,
  playlistAndPlaybackPreserved:true
 }));
}catch(error){
 if(changed){
  try{
   await page.evaluate(({channel,expected,next,css})=>{
    const c=window.CHANNEL;
    if(c?.name?.toLowerCase()!==channel||c.js!==expected)throw Error('Changed channel script; safe rollback blocked');
    window.socket.emit('setChannelJS',{js:next});
   },{channel,expected:target,next:before.js,css:before.css});
  }catch(rollback){console.error('JS_ROLLBACK_FAILED '+rollback.message)}
 }
 throw error;
}finally{await browser.close()}
