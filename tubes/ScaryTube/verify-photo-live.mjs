import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const host='https://buttocks.github.io/bakednetwork/tubes/ScaryTube/';
const url=host+'assets/rydQVdwcgUQ.webp';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=page.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
 for(let i=1;i<=4;i++){try{
  await page.goto('https://baked.live/tv/ScaryTube',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()==='scarytube',null,{timeout:30000});
  await page.waitForTimeout(1500);await requireRegisteredChannel(page);
  for(let j=0;j<40;j++){const a=page.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await page.evaluate(()=>!!document.querySelector('#scary-inline-rules')&&!!document.querySelector('#horror-effects-toggle')))break;await page.waitForTimeout(750)}
  await page.waitForFunction(()=>!!document.querySelector('#scary-inline-rules')&&!!document.querySelector('#horror-effects-toggle'),null,{timeout:15000});break;
 }catch(e){if(i===4||String(e.message).startsWith('Unregistered channel'))throw e}}
 assert.ok(await page.evaluate(src=>new Promise(resolve=>{const i=new Image();const t=setTimeout(()=>resolve(false),15000);i.onload=()=>{clearTimeout(t);resolve(i.naturalWidth>=2000)};i.onerror=()=>{clearTimeout(t);resolve(false)};i.src=src}),url),'Photo failed to load');
 await page.waitForFunction(src=>getComputedStyle(document.body).backgroundImage.includes(src),url,{timeout:15000});
 const s=await page.evaluate(()=>({css:window.CHANNEL?.opts?.externalcss,js:window.CHANNEL?.opts?.externaljs,inlineCSS:window.CHANNEL?.css,inlineJS:window.CHANNEL?.js,legacy:!!window.CLIENT?.modules,wrap:getComputedStyle(document.querySelector('#wrap')).backgroundColor,chat:getComputedStyle(document.querySelector('#messagebuffer')).backgroundColor,bodyImage:getComputedStyle(document.body).backgroundImage}));
 assert.equal(s.css,host+'scarytube-live.css');assert.equal(s.js,host+'scarytube-live.js');assert.equal(s.inlineCSS,'');assert.equal(s.inlineJS,'');assert.equal(s.legacy,false);assert.equal(s.wrap,'rgba(0, 0, 0, 0)');
 const measure=()=>page.evaluate(()=>Object.fromEntries(['#horror-banner','#videowrap','#chatwrap','#queue'].map(q=>{const e=document.querySelector(q);if(!e)return [q,null];const r=e.getBoundingClientRect();return [q,[Math.round(r.top+scrollY),Math.round(r.height)]]})));
 const verifyOverlay=async(width,height)=>{
  await page.setViewportSize({width,height});await page.waitForTimeout(350);
  const trigger=page.locator('#scary-inline-rules summary');const before=await measure();
  await trigger.click();assert.ok(await page.locator('#scary-inline-rules').evaluate(e=>e.open));
  const panel=await page.locator('#scary-inline-rules>ol').evaluate(e=>{const r=e.getBoundingClientRect();return {position:getComputedStyle(e).position,left:r.left,right:r.right,width:r.width,height:r.height,viewport:innerWidth}});
  assert.equal(panel.position,'absolute');assert.ok(panel.width>0&&panel.height>0&&panel.left>=-1&&panel.right<=panel.viewport+1,'Rules overflow viewport');
  assert.deepEqual(await measure(),before,'Opening rules changed the page layout');
  await trigger.click();assert.equal(await page.locator('#scary-inline-rules').evaluate(e=>e.open),false);
  assert.deepEqual(await measure(),before,'Closing rules changed the page layout');
  console.log('SCARY_RULES_OVERLAY '+JSON.stringify({width,height,stable:true,panel}));
 };
 for(const [width,height] of [[1440,900],[900,900],[390,844]])await verifyOverlay(width,height);
 await page.setViewportSize({width:1440,height:1000});
 await page.locator('#horror-effects-toggle').click();assert.ok(await page.locator('#horror-effects-dropdown').isVisible());await page.keyboard.press('Escape');
 await fs.mkdir('scary-photo-review',{recursive:true});await page.screenshot({path:'scary-photo-review/desktop.png',animations:'disabled'});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await page.screenshot({path:'scary-photo-review/mobile.png',animations:'disabled'});
 console.log('SCARY_PHOTO_LIVE '+JSON.stringify({status:'verified',background:true,rules:true,effects:true,legacy:false,wrap:s.wrap,chat:s.chat}));
}finally{await browser.close()}
