import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const origin='https://baked.live',url=origin+'/tv/MTV';
const source=await fs.readFile('tubes/MTV/mtv-native-only-candidate.js','utf8');
new Function(source);
assert.ok(!/sequencerLoader|CLIENT\.modules|resources\.pink\.horse/.test(source));
const browser=await chromium.launch({channel:'chrome',headless:true});
async function inspect(candidate){
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage();
 let intercepted=0;
 if(candidate)await context.route('https://buttocks.github.io/bakednetwork/tubes/MTV/mtv-live.js*',route=>{intercepted++;return route.fulfill({status:200,contentType:'application/javascript',body:source})});
 try{
  await page.goto(origin+'/login',{waitUntil:'domcontentloaded',timeout:45000});
  const form=page.locator('form[action="/login"]').last();
  await form.locator('input[name="name"]').fill('buttocks');
  await form.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
  await form.locator('button[type="submit"]').click();
  for(let attempt=1;attempt<=4;attempt++){
   try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
    await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='mtv',null,{timeout:35000});
    const allow=page.getByRole('button',{name:'Allow',exact:true});
    if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
    await page.waitForFunction(()=>window.jQuery&&window.CHANNEL&&document.querySelector('#queue .queue_entry')&&document.querySelector('#messagebuffer'),null,{timeout:25000});
    if(candidate){
      // Test only the intercepted external script; never execute the legacy loader in its place.
      await page.waitForFunction(()=>window[window.CHANNEL.name]?.branding,null,{timeout:15000});
      assert.ok(intercepted,'Production URL was not intercepted');
    }
    break;
   }catch(e){const state=await page.evaluate(()=>({connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,channel:window.CHANNEL?.name||'',branding:!!window[window.CHANNEL?.name]?.branding,ignoreChannelJs:!!window.USEROPTS?.ignore_channeljs,queue:!!document.querySelector('#queue .queue_entry'),legacyLoader:!!window.CLIENT?.modules,consentButtons:[...document.querySelectorAll('button')].filter(x=>/allow|accept|enable/i.test(x.textContent)&&x.getClientRects().length).map(x=>x.textContent.trim().slice(0,50)).slice(0,10)})).catch(()=>({}));console.log('MTV_CONNECT '+JSON.stringify({candidate,attempt,intercepted,...state}));if(attempt===4)throw e}
  }
  await page.waitForTimeout(7000);
  const control=page.getByRole('button',{name:/^Channel Control$/i}).first();
  await control.click({timeout:8000});
  await page.waitForTimeout(700);
  const result=await page.evaluate(()=>{
   const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
   const label=e=>(e.innerText||e.value||'').replace(/\s+/g,' ').trim();
   const buttons=[...document.querySelectorAll('button,a,[role="button"],input[type="button"]')].filter(visible);
   const modal=[...document.querySelectorAll('.modal')].find(e=>visible(e)&&/Custom Channel Settings|Channel Control/i.test(e.textContent));
   const panels=modal?[...modal.querySelectorAll('.panel-heading,[data-title],h3,h4,legend')].filter(visible).map(e=>label(e)).filter(s=>s.length<90):[];
   const audioNative=!!modal&&/Optional sounds, saved in this browser/i.test(modal.textContent)&&/Marked videos/i.test(modal.textContent);
   const audioLegacy=!!modal&&/Audio Notifications Settings/i.test(modal.textContent);
   const nativeExtras=!!modal&&/Channel extras/i.test(modal.textContent)&&/Notepad/i.test(modal.textContent);
   return {legacyLoader:!!window.CLIENT?.modules,branding:!!window[window.CHANNEL.name]?.branding,logo:document.querySelector('.navbar-brand')?.style.backgroundImage.includes('UpFjKdr'),emoteControls:buttons.filter(e=>/^(?:embiggen|ensmallen|shrink|restore|unembiggen) emote list$/i.test(label(e))).length,channelControls:buttons.filter(e=>/^Channel Control$/i.test(label(e))).length,audioNative,audioLegacy,nativeExtras,panels,queue:!!document.querySelector('#queue .queue_entry'),chat:!!document.querySelector('#messagebuffer'),rank:window.CLIENT?.rank};
  });
  console.log('MTV_NATIVE_PILOT '+JSON.stringify({candidate,intercepted,...result}));
  if(candidate){
   assert.ok(intercepted,'Candidate not loaded');
   assert.ok(!result.legacyLoader,'Legacy loader still active');
   assert.ok(result.branding&&result.logo&&result.queue&&result.chat,'Branding or basic channel functionality missing');
   assert.equal(result.emoteControls,1,'Expected one visible emote sizing button');
   assert.equal(result.channelControls,1,'Expected one Channel Control button');
   assert.ok(result.audioNative&&!result.audioLegacy,'Native audio settings not exclusively present');
   assert.ok(result.nativeExtras,'Native notepad setting unavailable');
  }
  return result;
 }finally{await context.close()}
}
try{
 const baseline=await inspect(false).catch(e=>{console.log('MTV_BASELINE_BLOCKED '+e.name);return null});
 const candidate=await inspect(true);
 console.log('MTV_NATIVE_RESULT '+JSON.stringify({status:'candidate-verified',liveWrites:0,baseline,candidate}));
}finally{await browser.close()}
