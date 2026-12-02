import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const excluded=new Set(['gallios_lair','trek']);
const targets=['Wrestling','beavisnbutthead','ajpw','joshi','Noah'].filter(slug=>!excluded.has(slug.toLowerCase()));
const reviewedCandidates={};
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
    let opened=false;
    for(const name of ['Mod Menu','Channel Settings']){if(await clickExact(p,name)){opened=true;break}}
    if(!opened){
     for(const width of [1280,900,1600]){
      await p.setViewportSize({width,height:1000});
      await p.waitForTimeout(1000);
      for(const name of ['Mod Menu','Channel Settings']){
       if(await clickExact(p,name)){opened=true;break}
       const control=p.getByRole('button',{name,exact:true});
       for(const item of await control.all())if(await item.isVisible().catch(()=>false)){await item.click({timeout:5000});opened=true;break}
       if(opened)break;
      }
      if(opened)break;
     }
    }
    if(!opened){row.reason='Visible settings trigger unavailable at tested widths';throw Error(row.reason)}
    await p.waitForTimeout(1000);
    if(!await modal.count())await clickExact(p,'Channel Settings');
   }
   await modal.first().waitFor({state:'visible',timeout:10000});
   const m=modal.first();
   if(!await clickExact(m,'Admin Settings'))throw Error('Admin tab unavailable');
   await p.waitForTimeout(1500);
   row.external=await m.evaluate(e=>{
    function read(label){const l=[...e.querySelectorAll('label')].find(x=>x.textContent.trim().toLowerCase()===label.toLowerCase());let input=l?.htmlFor?document.getElementById(l.htmlFor):null;if(!input)input=l?.parentElement?.querySelector('input');if(!input)input=l?.closest('.form-group')?.querySelector('input');if(!input)return {found:false};const v=input.value;let approvedPath=null,reviewedRepoRef=null;try{const u=new URL(v);if(u.origin==='https://buttocks.github.io'&&u.pathname.startsWith('/bakednetwork/')&&!u.search&&!u.hash)approvedPath=u.pathname.slice('/bakednetwork/'.length);if(!u.search&&!u.hash&&!u.username&&!u.password&&u.protocol==='https:'&&u.hostname==='cdn.jsdelivr.net'&&/^\/gh\/buttocks\/bakednetwork@[a-f0-9]{40}\/tubes\/[A-Za-z0-9_./-]+\.(?:css|js)$/.test(u.pathname))reviewedRepoRef=u.pathname.slice('/gh/buttocks/bakednetwork@'.length)}catch{}return {found:true,empty:v==='',approvedPath,reviewedRepoRef}}
    return {css:read('External CSS'),js:read('External Javascript')};
   });
   row.editors={};
   row.reviewedSourceMatches={};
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
    const selected=menu.getByText(matches[0].label,{exact:true});
    if(await selected.count()!==1)throw Error('Editor menu item ambiguous');
    await selected.click({timeout:5000});
    await p.waitForTimeout(3000);
    row.editors[key]=await m.evaluate((e,label)=>{
     const heading=[...e.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(x=>x.textContent.trim().toLowerCase()===label.toLowerCase()&&x.getClientRects().length);
     const boxes=[...e.querySelectorAll('textarea')].filter(x=>x.getClientRects().length);
     return {heading:!!heading,count:boxes.length,bytes:boxes.length===1?new TextEncoder().encode(boxes[0].value).length:null};
    },label);
    if(reviewedCandidates[slug]&&row.editors[key].heading&&row.editors[key].count===1){
     const path=reviewedCandidates[slug]+'/inline-rules.'+key;
     const candidate=(await fs.readFile(path,'utf8')).replace(/\r\n/g,'\n').trim();
     const match=await m.evaluate((e,candidate)=>{
      const boxes=[...e.querySelectorAll('textarea')].filter(x=>x.getClientRects().length);
      if(boxes.length!==1)return false;
      return boxes[0].value.replace(/\r\n/g,'\n').trim()===candidate;
     },candidate);
     row.reviewedSourceMatches[key]={path,exactNormalizedMatch:match};
    }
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
