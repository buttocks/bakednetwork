import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const origin='https://baked.live';
const url=origin+'/tv/rdh';
const asset='https://buttocks.github.io/bakednetwork/tubes/RDH/rdh-live.js';
const source=await fs.readFile('tubes/RDH/rdh-live.js','utf8');
new Function(source);
for(let i=0;i<24;i++){
 const r=await fetch(asset,{cache:'no-store'}).catch(()=>null);
 if(r?.ok&&(await r.text())===source)break;
 if(i===23)throw Error('Updated permanent asset not published');
 await new Promise(r=>setTimeout(r,5000));
}
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 for(const moderator of [false,true]){
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();
  try{
   if(moderator){
    await page.goto(origin+'/login',{waitUntil:'domcontentloaded',timeout:45000});
    const form=page.locator('form[action="/login"]').last();
    await form.locator('input[name="name"]').fill('buttocks');
    await form.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
    await form.locator('button[type="submit"]').click();
    await page.waitForLoadState('domcontentloaded');
   }
   for(let i=0;i<4;i++){
    try{
     await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(()=>window.socket?.connected&&window.CHANNEL?.name?.toLowerCase()==='rdh'&&document.querySelector('#queue .queue_entry'),null,{timeout:35000});
     const allow=page.getByRole('button',{name:'Allow',exact:true});
     if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
     await page.waitForFunction(()=>window.__rdhPlaylistMetaFix?.version==='1.1.5'&&document.querySelector('#queue .rdh-featured .rdh-url-line'),null,{timeout:25000});
     break;
    }catch(e){if(i===3)throw e}
   }
   const row=page.locator('#queue .queue_entry.rdh-featured:has(.rdh-url-line)').first();
   await row.evaluate(e=>e.scrollIntoView({block:'center'}));
   await row.hover({timeout:8000});
   await page.waitForTimeout(1100);
   const state=await row.evaluate(e=>{
    const q=s=>e.querySelector(s);
    const rect=n=>{const r=n?.getBoundingClientRect();return r?{x:r.x,y:r.y,w:r.width,h:r.height}:null};
    const visible=n=>!!n&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
    const copy=q('.rdh-video-url-pill'),open=q('.rdh-open-video-pill'),group=q('.rdh-url-line'),uploader=q('.native-queue-uploader'),title=q('.qe_title'),clock=q('.rdh-fixed-clock'),controls=q('.rdh-compact-controls');
    return {loggedIn:!!window.CLIENT?.logged_in,rank:window.CLIENT?.rank??null,copyVisible:visible(copy),openVisible:visible(open),copyLabel:copy?.textContent,openLabel:open?.textContent,publicGroups:e.querySelectorAll('.rdh-url-line').length,publicRow:rect(group),uploader:rect(uploader),title:rect(title),clock:rect(clock),moderatorToolbar:visible(controls),toolbar:rect(controls),row:rect(e),validSource:!!open&&/^https?:$/.test(new URL(open.href).protocol)&&open.target==='_blank'};
   });
   console.log('RDH_PUBLIC_CONTROLS '+JSON.stringify({moderator,...state}));
   assert.equal(state.loggedIn,moderator,'Unexpected login state');
   if(moderator)assert.ok(state.rank>=3,'Admin session not verified');
   assert.ok(state.copyVisible&&state.openVisible&&state.validSource,'Public source actions missing');
   assert.equal(state.publicGroups,1,'Unexpected duplicate public group');
   assert.equal(state.copyLabel,'Copy video URL');
   assert.equal(state.openLabel,'Open video');
   const center=r=>r.y+r.h/2;
   assert.ok(state.title&&state.publicRow&&Math.abs(center(state.title)-center(state.publicRow))<10,'Public actions not beside title');
   assert.ok(state.publicRow.x>=state.title.x+state.title.w-2,'Public actions overlap title');
   assert.ok(state.publicRow.x-state.title.x-state.title.w<=12,'Public buttons too far from title');
   assert.ok(state.uploader&&center(state.uploader)>center(state.title),'Uploader not on second row');
   assert.ok(state.row.h<=80,'Featured row unexpectedly tall');
   if(state.clock)assert.ok(Math.abs(center(state.clock)-center(state.uploader))<10,'Countdown not on uploader row');
   assert.ok(!state.moderatorToolbar,'Moderator toolbar must remain hidden on hover for every rank');
   const toolbarVisible=()=>row.evaluate(e=>{
    return [...e.querySelectorAll('.rdh-compact-controls,.btn-group:has(.qbtn-play,.qbtn-next,.qbtn-delete,.qbtn-tmp,.qbtn-original,.qbtn-mark),.native-queue-actions,.native-queue-buttons')].some(n=>n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none');
   });
   assert.ok(!await toolbarVisible(),'Native toolbar unexpectedly visible on hover');
   await row.locator('.qe_title').click({button:'right',timeout:5000});
   await page.waitForTimeout(1400);
   if(moderator){
    assert.ok(await toolbarVisible(),'Moderator right-click did not open toolbar');
    const placement=await row.evaluate(e=>{const t=e.querySelector('.rdh-compact-controls')?.getBoundingClientRect(),u=e.querySelector('.native-queue-uploader')?.getBoundingClientRect();return !!t&&!!u&&Math.abs(t.y+t.height/2-u.y-u.height/2)<10});
    assert.ok(placement,'Moderator toolbar not on second row');
    const gap=await row.evaluate(e=>{const toolbar=e.querySelector('.rdh-compact-controls');const details=toolbar?.parentElement;if(!details)return null;const tr=toolbar.getBoundingClientRect();const prev=[...details.children].filter(n=>n!==toolbar&&n.getClientRects().length&&getComputedStyle(n).display!=='none').map(n=>n.getBoundingClientRect()).filter(r=>r.width>0&&r.right<=tr.left+2);return prev.length?tr.left-Math.max(...prev.map(r=>r.right)):null});
    assert.ok(gap!==null&&gap>=-2&&gap<=12,'Moderator toolbar is not adjacent to lower metadata');
    await page.keyboard.press('Escape');
    assert.ok(!await toolbarVisible(),'Escape did not close toolbar');
    await row.locator('.qe_title').click({button:'right',timeout:5000});
    await page.waitForTimeout(300);
    assert.ok(await toolbarVisible(),'Second right-click did not reopen toolbar');
    await row.locator('.qe_title').click({button:'right',timeout:5000});
    assert.ok(!await toolbarVisible(),'Repeat right-click did not close toolbar');
   }else{
    assert.ok(!await toolbarVisible(),'Guest right-click exposed moderator controls');
   }
   console.log('RDH_CONTEXT_MENU_PASS '+(moderator?'moderator':'guest'));
   await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
   const expectedURL=await row.locator('.rdh-open-video-pill').evaluate(e=>e.href);
   await row.locator('.rdh-video-url-pill').click({timeout:5000});
   const copied=await page.evaluate(async expected=>{try{return (await navigator.clipboard.readText())===expected}catch{return false}},expectedURL);
   assert.ok(copied,'Copy action did not copy the original URL');
   console.log('RDH_PUBLIC_PASS '+(moderator?'moderator':'guest'));
  }finally{await context.close()}
 }
}finally{await browser.close()}
