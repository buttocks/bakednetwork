import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const targets=['roh','wrestling2','wrestling3','Wrestling4','wrestling5'];
const host='https://buttocks.github.io/bakednetwork/';
const browser=await chromium.launch({channel:'chrome',headless:true});
const rows=[];
async function clickExact(scope,name){const l=scope.getByText(name,{exact:true});for(const x of await l.all())if(await x.isVisible().catch(()=>false)){await x.click({timeout:5000});return true}return false}
try{
 for(const slug of targets){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage(),row={channel:slug,status:'blocked',writes:0};
  try{
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.rank>=3&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),slug,{timeout:35000});
   await requireRegisteredChannel(p);await p.waitForTimeout(5000);
   const allow=p.getByRole('button',{name:'Allow',exact:true}).first();if(await allow.isVisible().catch(()=>false))await allow.click({timeout:5000});await p.waitForTimeout(5000);
   const modal=p.locator('.modal:visible').filter({hasText:'Channel Settings'});
   if(!await modal.count()){
    if(!await clickExact(p,'Mod Menu'))throw Error('Mod Menu not found');
    await p.waitForTimeout(1000);
    if(!await modal.count())await clickExact(p,'Channel Settings');
   }
   await modal.first().waitFor({state:'visible',timeout:10000});
   const m=modal.first();
   if(!await clickExact(m,'Admin Settings'))throw Error('Admin tab unavailable');
   await p.waitForTimeout(1500);
   row.external=await m.evaluate(e=>{
    function read(label){const l=[...e.querySelectorAll('label')].find(x=>x.textContent.trim().toLowerCase()===label.toLowerCase());let input=l?.htmlFor?document.getElementById(l.htmlFor):null;if(!input)input=l?.parentElement?.querySelector('input');if(!input)input=l?.closest('.form-group')?.querySelector('input');if(!input)return {found:false};const v=input.value;let approvedPath=null;try{const u=new URL(v);if(u.origin==='https://buttocks.github.io'&&u.pathname.startsWith('/bakednetwork/')&&!u.search&&!u.hash)approvedPath=u.pathname.slice('/bakednetwork/'.length)}catch{}return {found:true,empty:v==='',approvedPath}}
    return {css:read('External CSS'),js:read('External Javascript')};
   });
   row.editors={};
   for(const [key,label] of [['js','JS editor'],['css','CSS editor']]){
    if(!await clickExact(m,'Edit'))throw Error('Edit dropdown unavailable');
    await p.waitForTimeout(500);
    const menu=m.locator('.dropdown-menu:visible');
    const items=menu.locator('a,button,[role="menuitem"]');
    const choices=await items.evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({label:e.textContent.trim(),target:e.getAttribute('href')?.startsWith('#')?e.getAttribute('href'):null})));
    row.menuChoices??={};row.menuChoices[key]=choices;
    const pattern=key==='js'?/\b(?:js|javascript|java script)\b/i:/\b(?:css|stylesheet|style sheet)\b/i;
    const matches=choices.filter(x=>pattern.test(x.label)||pattern.test(x.target||''));
    if(matches.length!==1)throw Error('Editor menu item not uniquely identified');
    const selected=items.filter({hasText:new RegExp('^'+matches[0].label.replace(/[.*+?^${}()|[\]\\]/g,'\\const selected=items.filter({hasText:matches[0].label});')+'
    if(await selected.count()!==1)throw Error('Editor menu item ambiguous');
    await selected.click({timeout:5000});
    await p.waitForTimeout(3000);
    row.editors[key]=await m.evaluate((e,label)=>{
     const heading=[...e.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(x=>x.textContent.trim().toLowerCase()===label.toLowerCase()&&x.getClientRects().length);
     const boxes=[...e.querySelectorAll('textarea')].filter(x=>x.getClientRects().length);
     return {heading:!!heading,count:boxes.length,bytes:boxes.length===1?new TextEncoder().encode(boxes[0].value).length:null};
    },label);
   }
   row.runtime=await p.evaluate(()=>({jsBytes:typeof CHANNEL.js==='string'?new TextEncoder().encode(CHANNEL.js).length:null,cssBytes:typeof CHANNEL.css==='string'?new TextEncoder().encode(CHANNEL.css).length:null}));
   row.status=['js','css'].every(k=>row.editors[k]?.heading&&row.editors[k].count===1&&row.editors[k].bytes===0)&&Object.values(row.external).every(x=>x.found&&x.approvedPath)?'ui-external-only-confirmed':'ui-mismatch-or-incomplete';
  }catch(e){row.reason=String(e.message).split('\n')[0].slice(0,120)}
  finally{await ctx.close()}
  rows.push(row);console.log('ACTUAL_EDITOR_CHECK '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('actual-editor-check.json',JSON.stringify(rows,null,2));
if(rows.some(x=>x.status!=='ui-external-only-confirmed'))process.exitCode=1;
,'i')});
    if(await selected.count()!==1)throw Error('Editor menu item ambiguous');
    await selected.click({timeout:5000});
    await p.waitForTimeout(3000);
    row.editors[key]=await m.evaluate((e,label)=>{
     const heading=[...e.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(x=>x.textContent.trim().toLowerCase()===label.toLowerCase()&&x.getClientRects().length);
     const boxes=[...e.querySelectorAll('textarea')].filter(x=>x.getClientRects().length);
     return {heading:!!heading,count:boxes.length,bytes:boxes.length===1?new TextEncoder().encode(boxes[0].value).length:null};
    },label);
   }
   row.runtime=await p.evaluate(()=>({jsBytes:typeof CHANNEL.js==='string'?new TextEncoder().encode(CHANNEL.js).length:null,cssBytes:typeof CHANNEL.css==='string'?new TextEncoder().encode(CHANNEL.css).length:null}));
   row.status=['js','css'].every(k=>row.editors[k]?.heading&&row.editors[k].count===1&&row.editors[k].bytes===0)&&Object.values(row.external).every(x=>x.found&&x.approvedPath)?'ui-external-only-confirmed':'ui-mismatch-or-incomplete';
  }catch(e){row.reason=String(e.message).split('\n')[0].slice(0,120)}
  finally{await ctx.close()}
  rows.push(row);console.log('ACTUAL_EDITOR_CHECK '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('actual-editor-check.json',JSON.stringify(rows,null,2));
if(rows.some(x=>x.status!=='ui-external-only-confirmed'))process.exitCode=1;
