import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const source=await fs.readFile('tubes/shared/modules/embiggen-lifecycle-fix.js','utf8');
new Function(source);
const specs=[{"path":"tubes/RDH/rdh-live.js","channel":"rdh"},{"path":"tubes/MTV/mtv-live.js","channel":"MTV"},{"path":"tubes/Shoot/shoot-live.js","channel":"shoot"},{"path":"tubes/NJPW/secondary/NJPWALT/njpwalt-live.js","channel":"NJPWALT"},{"path":"tubes/NWA-TNA/nwa-tna-live.js","channel":"NWA-TNA"},{"path":"tubes/BeavisButthead/beavisnbutthead-live.js","channel":"beavisnbutthead"},{"path":"tubes/ScaryTube/scarytube-live.js","channel":"ScaryTube"}];
for(const s of specs){const live=await fs.readFile(s.path,'utf8');assert.ok(live.includes(source.trimEnd()),'Shared block mismatch: '+s.path);new Function(live)}
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
 for(const spec of specs){const channel=spec.channel;
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
  const p=await ctx.newPage();let result={channel,status:'blocked'},phase='connect';
  try{
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
   for(let attempt=1;attempt<=3;attempt++){try{
    await p.goto('https://baked.live/tv/'+channel,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===c.toLowerCase(),channel,{timeout:30000});
    await p.waitForTimeout(1500);await requireRegisteredChannel(p);
    for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!document.querySelector('#leftcontrols #ugh')&&!!window[window.CHANNEL?.name]?.branding))break;await p.waitForTimeout(500)}
    await p.locator('#leftcontrols #ugh').waitFor({state:'visible',timeout:10000});break;
   }catch(e){if(attempt===3||String(e.message).startsWith('Unregistered channel'))throw e}}
   assert.equal(await p.locator('#ugh').count(),1);
   assert.ok(await p.evaluate(()=>!window.CLIENT?.modules));
   await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:20000});
   assert.ok(await p.evaluate(()=>!window.CLIENT?.modules));
   const modal=p.locator('#emotelist');
   const diagnostic=()=>p.evaluate(()=>{const b=document.getElementById('ugh'),m=document.getElementById('emotelist'),list=window.EMOTELIST;return {button:!!b,modalClass:m?.className,ariaHidden:m?.getAttribute('aria-hidden'),dialog:m?.querySelector('.modal-dialog')?.className,cols:list?.cols,items:list?.itemsPerPage,uses:window.BakedEmbiggenLifecycleFix?.uses,closes:window.BakedEmbiggenLifecycleFix?.closes,busy:window.BakedEmbiggenLifecycleFix?.busy,shown:window.BakedEmbiggenLifecycleFix?.shown,focusInModal:m?.contains(document.activeElement),handlerShape:(b&&window.jQuery?window.jQuery._data(b,'events')?.click||[]:[]).map(x=>({removes:/\.remove\s*\(/.test(String(x.handler)),emote:/emotelist|EMOTELIST|embiggen/i.test(String(x.handler))})),modalOptions:{keyboard:window.jQuery?.(m).data('bs.modal')?.options?.keyboard,backdrop:window.jQuery?.(m).data('bs.modal')?.options?.backdrop}}});
   console.log('EMBIGGEN_STATE '+JSON.stringify({channel,phase:'initial',...await diagnostic()}));
   async function close(method){
    phase='close-'+method;
    if(method==='escape')await p.keyboard.press('Escape');
    else if(method==='backdrop')await modal.click({position:{x:5,y:5}});
    else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
    await modal.waitFor({state:'hidden',timeout:8000});
    await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop')&&!document.body.classList.contains('modal-open'),null,{timeout:8000});
    console.log('EMBIGGEN_STATE '+JSON.stringify({channel,phase,...await diagnostic()}));
    await p.locator('#leftcontrols #ugh').waitFor({state:'visible',timeout:8000});
    assert.equal(await p.locator('#ugh').count(),1);
    assert.ok(await p.evaluate(()=>window.EMOTELIST.cols===5&&window.EMOTELIST.itemsPerPage===25&&document.querySelector('#emotelist .modal-dialog').classList.contains('modal-dialog-nonfluid')),'Normal emote sizing not restored');
   }
   const widths=[];
   for(const method of ['button','escape','backdrop']){
    phase='open-'+method;
    await p.locator('#leftcontrols #ugh').click();
    await modal.waitFor({state:'visible',timeout:8000});
    await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
    console.log('EMBIGGEN_STATE '+JSON.stringify({channel,phase,...await diagnostic()}));
    assert.equal(await p.locator('#ugh').count(),1,'Existing control disappeared');
    const width=await modal.locator('.modal-dialog').evaluate(e=>Math.round(e.getBoundingClientRect().width));widths.push(width);
    await close(method);
   }
   assert.ok(widths.every(w=>w>0&&Math.abs(w-widths[0])<=2),'Expanded dialog width changed across opens');
   await p.locator('#emotelistbtn').click();
   await modal.waitFor({state:'visible',timeout:8000});await close('button');
   const uses=await p.evaluate(()=>window.BakedEmbiggenLifecycleFix.uses);assert.equal(uses,3);assert.equal(await p.evaluate(()=>window.BakedEmbiggenLifecycleFix.closes),3);
   result={channel,status:'verified',expandedCycles:3,normalCycle:1,buttons:await p.locator('#ugh').count(),widths,uses};
  }catch(e){result.phase=phase;result.error=String(e.message||e).slice(0,320)}
  finally{await ctx.close()}
  results.push(result);console.log('EMBIGGEN_FIX '+JSON.stringify(result));
 }
}finally{await browser.close()}
if(results.some(r=>r.status!=='verified'))process.exitCode=1;
