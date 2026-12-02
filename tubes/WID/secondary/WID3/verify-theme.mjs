import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../../../bridge/registration-guard.mjs';
import {verifyWidRuntime} from '../../../bridge/verify-wid-runtime.mjs';
import {inspectNativeControls} from '../../../bridge/native-control-gate.mjs';
const dir='tubes/WID/secondary/WID3';
const css=await fs.readFile(dir+'/theme-candidate.css','utf8'),js=await fs.readFile(dir+'/theme-candidate.js','utf8'),html=(await fs.readFile(dir+'/compact-motd.html','utf8')).trim();
const host='https://buttocks.github.io/bakednetwork/'+dir+'/';
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const originalJS=await fs.readFile(dir+'/wid3-live.js','utf8'),originalCSS=await fs.readFile(dir+'/wid3-live.css','utf8');
new Function(js);
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
const snapshot=()=>p.evaluate(()=>({js:CHANNEL.js,css:CHANNEL.css,motd:CHANNEL.motd,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||'',rank:CLIENT.rank}));
async function connect(){
 for(let i=0;i<4;i++)try{
  await p.goto('https://baked.live/tv/WID3',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()==='wid3'&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string'&&typeof CHANNEL.motd==='string'&&CHANNEL.motd.length>0,null,{timeout:30000});
  await requireRegisteredChannel(p);assert.ok((await snapshot()).rank>=3);return;
 }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e}
}
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
 await connect();const before=await snapshot();assert.equal(norm(before.js),'');assert.equal(norm(before.css),'');assert.equal(before.externaljs,host+'wid3-live.js');assert.equal(before.externalcss,host+'wid3-live.css');
 const legacy=await p.evaluate(source=>{
  const d=new DOMParser().parseFromString(source,'text/html');
  return {welcome:d.body.innerText.trim().slice(0,350),rules:d.querySelector('#rules .modal-body')?.innerText?.trim()||'',links:[...d.querySelectorAll('#links a')].map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')})),headers:[...d.querySelectorAll('img')].map(a=>a.getAttribute('src')).slice(0,10)};
 },before.motd);
 console.log('WID3_OLD_HEADER '+JSON.stringify({hash:hash(before.motd),bytes:before.motd.length,...legacy}));
 const hits={js:0,css:0};
 for(const [kind,original,body] of [['js',originalJS,js+'\n;window.__wid3ThemePreview=true;'],['css',originalCSS,'body{--wid3-theme-preview:1}\n'+css]]){
  const url=new URL(before['external'+kind]);
  await ctx.route(u=>u.origin===url.origin&&u.pathname===url.pathname,async r=>{
   const res=await r.fetch({timeout:20000});assert.ok(res.ok());assert.equal(hash(await res.text()),hash(original));hits[kind]++;await r.fulfill({response:res,contentType:kind==='js'?'application/javascript':'text/css',body});
  });
 }
 await connect();
 for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!window.__wid3ThemePreview))break;await p.waitForTimeout(500)}
 await p.waitForFunction(()=>window.__wid3ThemePreview===true&&getComputedStyle(document.body).getPropertyValue('--wid3-theme-preview').trim()==='1',null,{timeout:15000});
 assert.ok(hits.js>0&&hits.css>0);
 await p.locator('#motd').evaluate((e,markup)=>{e.innerHTML=markup},html);
 await p.locator('.wid-compact-logo').evaluate(e=>e.decode());
 await verifyWidRuntime(p,{channel:'WID3'},{});
 const native=await inspectNativeControls(p);
 assert.ok(native.nativeAudio===1&&native.embiggen===1&&native.macros===1&&!native.legacyLoader);
 const scroll=await p.evaluate(()=>({native:document.querySelectorAll('#native-queue-current').length,old:document.querySelectorAll('#scroll-btn').length}));assert.deepEqual(scroll,{native:1,old:0});
 assert.deepEqual(await snapshot(),before);
 console.log('WID3_THEME_PREVIEW '+JSON.stringify({status:'visual-runtime-verified',motdHash:hash(before.motd),candidateMotdHash:hash(html),jsHash:hash(js),cssHash:hash(css),native,scroll,localEditorsEmpty:true,settingsWrites:0}));
}finally{await browser.close()}
