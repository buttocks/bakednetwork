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
let before,saved,changed=false;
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
 await page.locator('#showchansettings').click();
 await page.locator('#cs-edit-dd-toggle').click();
 await page.locator('a[href="#cs-jseditor"]').click();
 const editor=page.locator('#cs-jstext');
 await editor.waitFor({state:'visible',timeout:10000});
 assert.equal(await editor.inputValue(),before.js,'JS editor does not match the backed-up script');
 await editor.fill(target);
 assert.equal(await editor.inputValue(),target,'JS editor did not accept the cleaned script');
 await page.locator('#cs-jssubmit').click();
 changed=true;
 await page.waitForTimeout(1200);
 await page.reload({waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(c=>window.socket?.connected&&
  window.CHANNEL?.name?.toLowerCase()===c,channel,{timeout:45000});
 saved=await state();
 if(saved.js!==target)throw Error('Updated JavaScript did not persist after reload');
 await page.waitForFunction(c=>window.CLIENT?.logged_in&&window.CLIENT?.rank>=3&&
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
   await page.locator('#showchansettings').click();
   await page.locator('#cs-edit-dd-toggle').click();
   await page.locator('a[href="#cs-jseditor"]').click();
   const editor=page.locator('#cs-jstext');
   await editor.waitFor({state:'visible',timeout:10000});
   const current=await editor.inputValue();
   if(current!==target)throw Error('Changed channel script differs from expected; safe rollback blocked');
   await editor.fill(before.js);
   await page.locator('#cs-jssubmit').click();
   console.error('JS_ROLLBACK_SUBMITTED');
  }catch(rollback){console.error('JS_ROLLBACK_FAILED '+rollback.message)}
 }
 throw error;
}finally{await browser.close()}
