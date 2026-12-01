import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {requireRegisteredChannel} from './registration-guard.mjs';
const targets=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels.filter(x=>x.adminVerified&&x.slug.toLowerCase()!=='grindhouse');
const browser=await chromium.launch({channel:'chrome',headless:true});
async function audit(c){
 const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();
 try{
  await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
  await p.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),c.slug,{timeout:25000});
  await p.waitForTimeout(2500);await requireRegisteredChannel(p);
  const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});
  const result=await p.evaluate(async()=>{
   const menus=[...document.querySelectorAll('#motd details,#header details')].filter(e=>e.querySelector(':scope > summary')&&e.getClientRects().length);
   const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const measure=()=>Object.fromEntries(['#motdwrap','#header','#videowrap','#chatwrap','#queue'].map(s=>{const e=document.querySelector(s),b=e?.getBoundingClientRect();return [s,b?{top:b.top,height:b.height}:null]}));
   const out=[];
   for(const d of menus){const was=d.open;d.open=false;await wait();const before=measure();d.open=true;await wait();const after=measure();const children=[...d.children].filter(e=>e.tagName!=='SUMMARY').map(e=>({class:e.className,position:getComputedStyle(e).position,tag:e.tagName}));const moved=Object.keys(before).filter(k=>before[k]&&after[k]&&(Math.abs(before[k].height-after[k].height)>2||Math.abs(before[k].top-after[k].top)>2));out.push({label:d.querySelector('summary').textContent.trim().slice(0,80),class:d.className,children,moved});d.open=was;await wait();}
   return out;
  });
  console.log('HEADER_OVERLAY_AUDIT '+JSON.stringify({channel:c.slug,status:'checked',menus:result}));
 }catch(e){console.log('HEADER_OVERLAY_AUDIT '+JSON.stringify({channel:c.slug,status:'blocked',error:String(e.message||e).slice(0,150)}))}finally{await ctx.close()}
}
try{for(let i=0;i<targets.length;i+=3)await Promise.all(targets.slice(i,i+3).map(audit))}finally{await browser.close()}
