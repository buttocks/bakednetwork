import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const channels=registry.filter(c=>c.backupVerified&&c.adminVerified&&c.slug.toLowerCase()!=='grindhouse');
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
 for(const c of channels){
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const p=await context.newPage();
  let result={channel:c.slug,status:'unverified'};
  try{
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();
   await f.locator('input[name="name"]').fill('buttocks');
   await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
   await f.locator('button[type="submit"]').click();
   for(let attempt=1;attempt<=2;attempt++){
    try{
     await p.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});
     await p.waitForFunction(slug=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===slug.toLowerCase(),c.slug,{timeout:30000});
     const allow=p.getByRole('button',{name:'Allow',exact:true});
     if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
     await p.waitForTimeout(6500);
     const state=await p.evaluate(()=>{
      const label=e=>(e.textContent.trim()||e.value||'').replace(/\s+/g,' ').trim();
      const controls=[...document.querySelectorAll('button,a,[role="button"],input[type="button"]')].filter(e=>/^(?:embiggen|ensmallen|shrink|restore|unembiggen) emote list$/i.test(label(e))).map(e=>({id:e.id,classes:typeof e.className==='string'?e.className:'',parent:e.parentElement?.id||'',label:label(e),visible:e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'}));
      return {controls,visible:controls.filter(e=>e.visible).length,legacyVarious:!!window.CLIENT?.modules?.modules?.various?.active,guard:!!window.__mtvEmbiggenGuard};
     });
     result={...result,...state,status:state.visible>1?'duplicate':state.visible===1?'single':'not-visible'};break;
    }catch(e){if(attempt===2)throw e}
   }
  }catch{result.status='connection-or-render-failed'}
  finally{await context.close()}
  results.push(result);console.log('EMOTE_CONTROL_AUDIT '+JSON.stringify(result));
 }
 await fs.writeFile('emote-control-audit.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
