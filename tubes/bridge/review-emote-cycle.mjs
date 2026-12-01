import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 for(const channel of ['beavisnbutthead','ScaryTube','MTV']){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
  let phase='login';
  const state=()=>p.evaluate(()=>{
   const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
   const controls=[...document.querySelectorAll('button,a,[role="button"]')].filter(e=>/^(?:embiggen|ensmallen|shrink|restore|unembiggen) emote list$/i.test((e.innerText||e.textContent||'').trim())||e.id==='ugh'||e.id==='emotelistbtn').map(e=>({id:e.id,label:e.textContent.trim().slice(0,80),visible:visible(e),display:getComputedStyle(e).display,disabled:!!e.disabled,parent:e.parentElement?.id||e.parentElement?.className?.toString().slice(0,80)}));
   const panels=[...document.querySelectorAll('.modal,[id*="emotelist"],[id*="emote-list"],[id*="emoteList"],[id*="emote_list"]')].filter(e=>e.tagName!=='BUTTON'&&(e.matches('.modal')?/emote|macro/i.test(e.querySelector('.modal-title,.modal-header')?.textContent||e.id):true)).map(e=>{const r=e.getBoundingClientRect();return {id:e.id,cls:e.className?.toString().slice(0,100),visible:visible(e),width:Math.round(r.width),height:Math.round(r.height)}});
   return {controls,panels,legacy:!!window.CLIENT?.modules,emoteKeys:Object.keys(localStorage).filter(k=>/emote|embiggen/i.test(k)),bodyClass:document.body.className.replace(/\buser-\S+/g,'')};
  });
  const log=async(label)=>console.log('EMOTE_CYCLE '+JSON.stringify({channel,phase:label,...await state()}));
  const toggle=()=>p.locator('#ugh').or(p.getByRole('button',{name:/^(?:embiggen|ensmallen|shrink|restore|unembiggen) emote list$/i})).first();
  const macros=()=>p.locator('#emotelistbtn').first();
  const close=async()=>{
   const modal=p.locator('.modal:visible').filter({has:p.locator('.modal-title,.modal-header').filter({hasText:/emote|macro/i})}).first();
   if(await modal.isVisible().catch(()=>false)){
    const btn=modal.locator('[data-dismiss="modal"],button.close').first();
    if(await btn.isVisible().catch(()=>false)){await btn.click();await p.waitForTimeout(500);return;}
    await p.keyboard.press('Escape');await p.waitForTimeout(500);return;
   }
   if(await macros().isVisible())await macros().click({timeout:4000}).catch(()=>{});
   await p.waitForTimeout(500);
  };
  try{
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
   phase='connect';
   for(let attempt=1;attempt<=3;attempt++){try{
    await p.goto('https://baked.live/tv/'+channel,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===c.toLowerCase(),channel,{timeout:30000});
    await p.waitForTimeout(1500);await requireRegisteredChannel(p);
    for(let i=0;i<30;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await toggle().isVisible().catch(()=>false)&&await macros().isVisible().catch(()=>false))break;await p.waitForTimeout(500)}
    await toggle().waitFor({state:'visible',timeout:10000});await macros().waitFor({state:'visible',timeout:10000});break;
   }catch(e){if(attempt===3||String(e.message).startsWith('Unregistered channel'))throw e}}
   phase='cycles';await log('initial');
   for(let i=1;i<=3;i++){
    if(!await macros().isVisible().catch(()=>false)){await log('macros-missing-'+i);break}
    await macros().click({timeout:5000});await p.waitForTimeout(600);await log('macros-open-'+i);
    await close();await log('macros-close-'+i);
    if(!await toggle().isVisible().catch(()=>false)){await log('embiggen-missing-'+i);break}
    if(i===1){await toggle().click({timeout:5000});await p.waitForTimeout(600);await log('embiggen-click');}
   }
  }catch(e){console.log('EMOTE_CHECK_ERROR '+JSON.stringify({channel,phase,error:String(e.message||e).slice(0,200)}))}
  finally{await ctx.close()}
 }
}finally{await browser.close()}
