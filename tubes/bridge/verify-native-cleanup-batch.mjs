import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base='https://buttocks.github.io/bakednetwork/';
const specs=[
 {channel:'MTV',path:'tubes/MTV/mtv-live.js',brand:'UpFjKdr',production:true},
 {channel:'shoot',path:'tubes/Shoot/shoot-live.js',brand:'jticAvS',giphy:true},
 {channel:'NJPWALT',path:'tubes/NJPW/secondary/NJPWALT/njpwalt-live.js',brand:'jE73OHu',giphy:true},
 {channel:'NWA-TNA',path:'tubes/NWA-TNA/nwa-tna-live.js',brand:'NWA-TNA',playlistTools:true}
];
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
 for(const spec of specs){
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();
  let intercepted=0,result={channel:spec.channel,production:!!spec.production,status:'blocked'};
  try{
   const source=await fs.readFile(spec.production?spec.path:spec.path.replace('-live.js','-native-only-candidate.js'),'utf8');
   new Function(source);
   assert.ok(!/sequencerLoader|CLIENT\.modules|module_alerts\.min\.js/.test(source));
   if(!spec.production)await context.route(base+spec.path+'*',route=>{intercepted++;return route.fulfill({status:200,contentType:'application/javascript',body:source})});
   await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=page.locator('form[action="/login"]').last();
   await f.locator('input[name="name"]').fill('buttman-gpt');
   await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);
   await f.locator('button[type="submit"]').click();
   for(let attempt=1;attempt<=4;attempt++){
    try{
     await page.goto('https://baked.live/tv/'+spec.channel,{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===c.toLowerCase(),spec.channel,{timeout:30000});
     // Consent may appear after channel data. Wait for the actual prompt; never bypass it.
     let ready=false;
     for(let poll=0;poll<40;poll++){
      const allow=page.getByRole('button',{name:'Allow',exact:true}).first();
      if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});
      ready=await page.evaluate(()=>!!window[window.CHANNEL?.name]?.branding&&!!document.querySelector('#queue .queue_entry')&&!!document.querySelector('#messagebuffer')).catch(()=>false);
      if(ready)break;
      await page.waitForTimeout(750);
     }
     if(!ready)throw Error('Channel custom script did not initialize after consent checks');
     if(!spec.production)assert.ok(intercepted);
     break;
    }catch(e){const diagnostics=await page.evaluate(()=>({connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,channel:window.CHANNEL?.name||'',branding:!!window[window.CHANNEL?.name]?.branding,queue:!!document.querySelector('#queue .queue_entry'),chat:!!document.querySelector('#messagebuffer'),ignoreChannelJs:!!window.USEROPTS?.ignore_channeljs,legacyLoader:!!window.CLIENT?.modules,allowVisible:[...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='Allow'&&e.getClientRects().length)})).catch(()=>({}));console.log('NATIVE_BATCH_CONNECT '+JSON.stringify({channel:spec.channel,attempt,intercepted,...diagnostics}));if(attempt===4)throw e}
   }
   if(spec.playlistTools)await page.waitForFunction(()=>window.BakedPlaylistToolsV1&&document.getElementById('bpt-root'),null,{timeout:15000});
   await page.waitForTimeout(4000);
   const controls=page.getByRole('button',{name:/^Channel Control$/i});
   await controls.first().click({timeout:8000});
   await page.waitForTimeout(500);
   const state=await page.evaluate(s=>{
    const vis=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
    const label=e=>(e.innerText||e.value||'').replace(/\s+/g,' ').trim();
    const buttons=[...document.querySelectorAll('button,a,[role="button"],input[type="button"]')].filter(vis);
    const modal=[...document.querySelectorAll('.modal')].find(e=>vis(e)&&/Channel Control|Custom Channel Settings/i.test(e.textContent));
    const nav=document.querySelector('.navbar-brand');
    return {legacyLoader:!!window.CLIENT?.modules,brand:!!nav&&(nav.style.backgroundImage.includes(s.brand)||nav.textContent.includes(s.brand)),emoteControls:buttons.filter(e=>/^(?:embiggen|ensmallen|shrink|restore|unembiggen) emote list$/i.test(label(e))).length,channelControls:buttons.filter(e=>/^Channel Control$/i.test(label(e))).length,audioNative:!!modal&&/Optional sounds, saved in this browser/i.test(modal.textContent),audioLegacy:!!modal&&/Audio Notifications Settings/i.test(modal.textContent),extras:!!modal&&/Channel extras/i.test(modal.textContent)&&/Notepad/i.test(modal.textContent),chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue .queue_entry'),giphy:!!window.CLIENT?.giphy,playlistTools:!!window.BakedPlaylistToolsV1&&!!document.getElementById('bpt-root')};
   },spec);
   result={...result,...state,intercepted};
   assert.ok(!state.legacyLoader&&state.brand&&state.chat&&state.queue,'Legacy loader or core feature failure');
   assert.equal(state.emoteControls,1);assert.equal(state.channelControls,1);
   assert.ok(state.audioNative&&!state.audioLegacy&&state.extras,'Native settings missing or duplicate');
   if(spec.giphy)assert.ok(state.giphy,'Custom Giphy feature missing');
   if(spec.playlistTools)assert.ok(state.playlistTools,'Standalone playlist tools missing');
   result.status='verified';
  }catch(e){result.error=String(e.message||e).slice(0,180)}
  finally{await context.close()}
  results.push(result);console.log('NATIVE_BATCH_RESULT '+JSON.stringify(result));
 }
}finally{await browser.close()}
if(results.some(r=>r.status!=='verified'))process.exitCode=1;
