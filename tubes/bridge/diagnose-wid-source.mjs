import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const specs=JSON.parse(await fs.readFile('tubes/WID/variant-review-plan.json','utf8'));
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const compact=s=>norm(s).replace(/\s+/g,'');
const browser=await chromium.launch({channel:'chrome',headless:true});
let failed=0;
try{
 for(const spec of specs){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
  const p=await ctx.newPage();
  try{
   const old=norm(await fs.readFile(spec.dir+'/reviewed-public-originals/channel.js','utf8'));
   if(hash(old)!==spec.jsHash)throw Error('Reviewed original hash mismatch');
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   await p.goto('https://baked.live/tv/'+spec.slug,{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),spec.slug,{timeout:30000});
   await p.waitForTimeout(1500);await requireRegisteredChannel(p);
   for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!window.CLIENT?.modules&&!!window[window.CHANNEL?.name]?.branding))break;await p.waitForTimeout(500)}
   const state=await p.evaluate(()=>({js:window.CHANNEL?.js,css:window.CHANNEL?.css,externaljs:!!window.CHANNEL?.opts?.externaljs,externalcss:!!window.CHANNEL?.opts?.externalcss,inline:[...document.scripts].filter(e=>!e.src&&e.textContent.includes('sequencerLoader')).map(e=>e.textContent)}));
   const compare=s=>{
    const n=norm(s);let prefix=0,suffix=0;
    while(prefix<Math.min(n.length,old.length)&&n[prefix]===old[prefix])prefix++;
    while(suffix<Math.min(n.length,old.length)&&n[n.length-1-suffix]===old[old.length-1-suffix])suffix++;
    return {length:n.length,sha:hash(n),exact:n===old,containsOriginal:n.includes(old),whitespaceEquivalent:compact(n)===compact(old),compactContainsOriginal:compact(n).includes(compact(old)),commonPrefix:prefix,commonSuffix:suffix,legacy:n.includes('sequencerLoader')};
   };
   console.log('WID_SOURCE_COMPARE '+JSON.stringify({channel:spec.slug,reviewedLength:old.length,reviewedHash:spec.jsHash,channelJs:compare(state.js),cssMatches:hash(state.css)===spec.cssHash,externaljs:state.externaljs,externalcss:state.externalcss,inline:state.inline.map(compare)}));
  }catch(e){failed++;console.log('WID_SOURCE_COMPARE '+JSON.stringify({channel:spec.slug,error:String(e.message||e).slice(0,200)}))}
  finally{await ctx.close()}
 }
}finally{await browser.close()}
if(failed)process.exitCode=1;
