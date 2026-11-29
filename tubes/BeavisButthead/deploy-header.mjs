import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {backupCurrentSkin} from '../bridge/skin-backup.mjs';

const slug='beavisnbutthead';
const dir='beavis-header-review';
const request={schema:1,request_id:'beavis_header_skin_20261129',channel:slug,action:'deploy_skin'};
await fs.mkdir(dir,{recursive:true});
const header=await fs.readFile('tubes/BeavisButthead/header.html','utf8');
const layer=(await fs.readFile('tubes/BeavisButthead/header.css','utf8')).trim();
const begin='/* BEGIN BEAVIS & BUTT-HEAD CHANNEL SKIN */';
const end='/* END BEAVIS & BUTT-HEAD CHANNEL SKIN */';
assert.ok(layer.includes(begin)&&layer.includes(end),'Managed CSS markers missing');
function replaceLayer(css){
 const start=css.indexOf(begin);
 if(start<0)return css.trimEnd()+'\n\n'+layer;
 const finish=css.indexOf(end,start);
 if(finish<0)throw Error('Managed CSS block is incomplete');
 return css.slice(0,start)+layer+css.slice(finish+end.length);
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const p=await browser.newPage({viewport:{width:1440,height:980}});
let before,after,targetCss,targetMotd,cssWritten=false,motdWritten=false;

const state=()=>p.evaluate(()=>{
 const c=window.CHANNEL||{},o=c.opts||{};
 const entries=[...document.querySelectorAll('#queue .queue_entry')].map(el=>{
  const q=window.jQuery?.(el),m=q?.data('media')||{};
  return {uid:q?.data('uid')??null,title:m.title||el.querySelector('.qe_title')?.textContent||'',
   type:m.type||null,id:m.id||null,src:m.meta?.embed?.src||null};
 });
 return {name:c.name||'',css:typeof c.css==='string'?c.css:'',
  js:typeof c.js==='string'?c.js:'',motd:typeof c.motd==='string'?c.motd:'',
  externalCss:o.externalcss||'',externalJs:o.externaljs||'',
  rank:window.CLIENT?.rank,user:window.CLIENT?.name||'',
  connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,
  entries,playing:window.PL_CURRENT??null};
});
const authorized=x=>x.connected&&x.loggedIn&&x.rank>=3&&
 x.user.toLowerCase()==='buttman-gpt'&&x.name.toLowerCase()===slug;
async function write(field,expected,next,other){
 await p.evaluate(({slug,field,expected,next,other,js,externalCss,externalJs})=>{
  const c=window.CHANNEL,o=c?.opts||{},second=field==='css'?'motd':'css';
  if(!window.socket?.connected||!window.CLIENT?.logged_in||window.CLIENT?.rank<3||
    window.CLIENT?.name?.toLowerCase()!=='buttman-gpt'||
    c?.name?.toLowerCase()!==slug||c[field]!==expected||c[second]!==other||
    c.js!==js||(o.externalcss||'')!==externalCss||(o.externaljs||'')!==externalJs)
    throw Error('Channel changed after backup; refusing write');
  window.socket.emit(field==='css'?'setChannelCSS':'setMotd',{[field]:next});
 },{slug,field,expected,next,other,js:before.js,externalCss:before.externalCss,externalJs:before.externalJs});
 for(let i=0;i<100;i++){
  const x=await state();
  if(x[field]===next)return x;
  if(field==='motd'&&x.motd.includes('bbtv-banner')&&x.motd.includes('bbtv-rules'))return x;
  await p.waitForTimeout(250);
 }
 throw Error('Save was not confirmed: '+field);
}
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=p.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill('buttman-gpt');
 await form.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);
 await form.locator('button[type="submit"]').click();
 await p.waitForLoadState('domcontentloaded');
 await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&
   window.CLIENT?.rank>=3&&window.CHANNEL?.name?.toLowerCase()===s,
   slug,{timeout:45000});
 await p.waitForTimeout(4500);
 before=await state();
 assert.ok(authorized(before),'Channel admin verification failed');
 assert.ok(before.css!==undefined&&before.motd!==undefined&&before.js!==undefined,
  'Unable to capture original channel settings');
 await fs.writeFile(dir+'/before.css',before.css);
 await fs.writeFile(dir+'/before-motd.html',before.motd);
 await fs.writeFile(dir+'/before-state.json',JSON.stringify({
  channel:before.name,user:before.user,rank:before.rank,entries:before.entries,playing:before.playing,
  externalCss:before.externalCss,externalJs:before.externalJs},null,2));
 await p.screenshot({path:dir+'/before.png',fullPage:true,animations:'disabled'});
 const backup=await backupCurrentSkin({page:p,request,initial:{rank:before.rank}});
 if(backup.status!=='skin-backed-up')throw Error('Complete private skin backup failed');
 targetCss=replaceLayer(before.css);
 targetMotd=header.trim();
 assert.ok(Buffer.byteLength(targetCss)<=19980,'Channel CSS limit would be exceeded');

 // Render the proposed header inside the live page before saving.
 const motd=p.locator('#motd');
 if(!await motd.count())throw Error('Channel MOTD container was not found');
 await fs.writeFile(dir+'/proposed-motd.html',targetMotd);
 await fs.writeFile(dir+'/proposed.css',targetCss);
 const original=await motd.evaluate(el=>el.innerHTML);
 const style=await p.addStyleTag({content:layer});
 try{
  await motd.evaluate((el,html)=>el.innerHTML=html,targetMotd);
  await p.waitForTimeout(500);
  await p.screenshot({path:dir+'/preview.png',fullPage:true,animations:'disabled'});
 }finally{
  await motd.evaluate((el,html)=>el.innerHTML=html,original);
  await style.evaluate(el=>el.remove());
 }

 if(targetCss!==before.css){await write('css',before.css,targetCss,before.motd);cssWritten=true}
 if(targetMotd!==before.motd){await write('motd',before.motd,targetMotd,targetCss);motdWritten=true}
 await p.waitForTimeout(800);
 after=await state();
 assert.ok(authorized(after),'Channel authorization changed');
 assert.equal(after.js,before.js,'Channel JavaScript changed');
 assert.equal(after.externalCss,before.externalCss,'External CSS setting changed');
 assert.equal(after.externalJs,before.externalJs,'External JS setting changed');
 assert.deepEqual(after.entries,before.entries,'Playlist changed');
 assert.deepEqual(after.playing,before.playing,'Current playback changed');
 assert.ok(after.motd.includes('bbtv-rules'),'Six-rule House Rules menu missing');
 assert.equal((after.motd.match(/<li>/g)||[]).length,6,'Expected six numbered rules');
 await p.waitForFunction(()=>{const i=document.querySelector('#motd .bbtv-logo');return i?.complete&&i.naturalWidth>50},null,{timeout:20000});
 const rules=p.locator('#motd .bbtv-rules');
 await rules.locator('summary').click();
 assert.ok(await rules.evaluate(e=>e.open),'House Rules did not open');
 await rules.locator('summary').click();
 await p.screenshot({path:dir+'/after.png',fullPage:true,animations:'disabled'});
 await p.setViewportSize({width:390,height:844});
 await p.waitForTimeout(300);
 await p.screenshot({path:dir+'/mobile.png',fullPage:true,animations:'disabled'});
 console.log('BEAVIS_HEADER_RESULT '+JSON.stringify({
  status:'deployed-and-verified',channel:after.name,rank:after.rank,
  cssBytes:Buffer.byteLength(after.css),motdRules:6,transparentLogoLoaded:true,
  playlistItems:after.entries.length,playbackPreserved:true,
  channelJsPreserved:true,backupStatus:backup.status
 }));
}catch(error){
 if(motdWritten)try{await write('motd',targetMotd,before.motd,targetCss)}catch(e){console.error('MOTD_ROLLBACK_FAILED '+e.message)}
 if(cssWritten)try{await write('css',targetCss,before.css,before.motd)}catch(e){console.error('CSS_ROLLBACK_FAILED '+e.message)}
 throw error;
}finally{await browser.close()}
