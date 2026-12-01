import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const p=await ctx.newPage();
const js=await fs.readFile('tubes/ScaryTube/scarytube-native-only-candidate.js','utf8');
const css=await fs.readFile('tubes/ScaryTube/scarytube-native-only-candidate.css','utf8');
const oldJS='https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@969cb185f134f7f5a059cf856a5e6b25245ea135/tubes/bridge/cleaned-loaders/scarytube.js';
const oldCSS='https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@72a28c8b075659e26dcd91d26f379b3ee460ff1b/tubes/ScaryTube/skin.css';
const live=process.argv.includes('--live');
const host='https://buttocks.github.io/bakednetwork/tubes/ScaryTube/';
let intercepted=0,cssIntercepted=0;
const marker='__scaryNativeCandidateVerified';
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
 if(!live)await ctx.route(oldJS+'*',async r=>{intercepted++;await r.fulfill({status:200,contentType:'application/javascript',body:js+'\n;window.'+marker+'=true;'})});
 if(!live)await ctx.route(oldCSS+'*',r=>{cssIntercepted++;return r.fulfill({status:200,contentType:'text/css',body:css})});
 for(let attempt=1;attempt<=4;attempt++){
  try{
   await p.goto('https://baked.live/tv/ScaryTube',{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CLIENT?.rank>=3&&window.CHANNEL?.name?.toLowerCase()==='scarytube',null,{timeout:30000});
   await p.waitForTimeout(1500);
   await requireRegisteredChannel(p);
   for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(live=>(live||!!window.__scaryNativeCandidateVerified)&&!!document.querySelector('#horror-banner')&&!!window.__scaryInlineRules&&!!document.querySelector('#horror-effects-toggle'),live))break;await p.waitForTimeout(750)}
   await p.waitForFunction(()=>!!document.querySelector('#horror-banner')&&!!document.querySelector('#scary-inline-rules')&&!!document.querySelector('#horror-effects-toggle')&&!!window.__scaryVisualEffectsV2,null,{timeout:15000});
   break;
  }catch(e){const state=await p.evaluate(()=>({candidateExecuted:!!window.__scaryNativeCandidateVerified,legacy:!!window.CLIENT?.modules,banner:!!document.querySelector('#horror-banner'),rules:!!document.querySelector('#scary-inline-rules'),effects:!!document.querySelector('#horror-effects-toggle'),chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue')})).catch(()=>({}));console.log('SCARY_CONNECT '+JSON.stringify({attempt,intercepted,cssIntercepted,...state,error:String(e.message||e).slice(0,160)}));if(attempt===4||String(e.message).startsWith('Unregistered channel'))throw e}
 }
 const s=await p.evaluate(()=>({js:window.CHANNEL.js,css:window.CHANNEL.css,externaljs:window.CHANNEL.opts?.externaljs||'',externalcss:window.CHANNEL.opts?.externalcss||'',legacy:!!window.CLIENT?.modules,banner:!!document.querySelector('#horror-banner'),rules:!!document.querySelector('#scary-inline-rules'),effects:!!document.querySelector('#horror-effects-toggle'),chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue')}));
 if(live){
  assert.equal(s.js,'');assert.equal(s.css,'');assert.equal(s.externaljs,host+'scarytube-live.js');assert.equal(s.externalcss,host+'scarytube-live.css');
 }else{
  assert.equal(hash(s.js),'55d259d206459e446d3de2cd1dece139a235fd4e7ddd8676a5d241af8165f0d1');assert.equal(hash(s.css),'a7c6d43ad18bc9c20d8f26372a3ffd724948fa36f8291cfe05d3ebb9ca138bc5');assert.equal(s.externaljs,oldJS);assert.equal(s.externalcss,oldCSS);
  assert.ok(intercepted>0&&cssIntercepted>0&&await p.evaluate(()=>!!window.__scaryNativeCandidateVerified));
 }
 console.log('SCARY_STATE '+JSON.stringify({live,intercepted,cssIntercepted,legacy:s.legacy,banner:s.banner,rules:s.rules,effects:s.effects,chat:s.chat,queue:s.queue}));
 assert.ok(!s.legacy&&s.banner&&s.rules&&s.effects&&s.chat&&s.queue);
 await p.locator('#horror-effects-toggle').click();assert.ok(await p.locator('#horror-effects-dropdown').isVisible());await p.keyboard.press('Escape');
 await p.locator('#scary-inline-rules summary').click();assert.ok(await p.locator('#scary-inline-rules').evaluate(e=>e.open));await p.locator('#scary-inline-rules summary').click();
 console.log('SCARY_NATIVE_CANDIDATE '+JSON.stringify({status:'verified',live,intercepted,banner:s.banner,rules:s.rules,effects:s.effects,legacy:s.legacy,jsHash:hash(js),cssHash:hash(css)}));
}finally{await browser.close()}
