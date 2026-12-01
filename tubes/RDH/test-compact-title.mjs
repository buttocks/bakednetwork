import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const candidate=await fs.readFile('tubes/RDH/rdh-custom-only-v1.8.7-compact-title.js','utf8');
new Function(candidate);
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const dir='rdh-compact-review';await fs.mkdir(dir,{recursive:true});
let intercepted=0;
await context.route('https://buttocks.github.io/bakednetwork/tubes/RDH/rdh-live.js*',async route=>{
 intercepted++;
 await route.fulfill({status:200,contentType:'application/javascript',body:candidate});
});
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=page.locator('form[action="/login"]').last();
 await f.locator('input[name="name"]').fill('buttocks');
 await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
 await f.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 for(let i=0;i<4;i++){
  try{
   await page.goto('https://baked.live/tv/rdh',{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='rdh'&&document.querySelector('#queue .queue_entry'),null,{timeout:35000});
   const allow=page.getByRole('button',{name:'Allow',exact:true});if(await allow.count()===1&&await allow.isVisible())await allow.click();
   await page.waitForFunction(()=>window.__rdhPlaylistMetaFix?.version==='1.1.0'&&document.querySelector('#queue .rdh-compact-titleline'),null,{timeout:20000});break;
  }catch(e){if(i===3)throw e}
 }
 assert.ok(intercepted,'Candidate asset not loaded');
 await page.waitForFunction(()=>document.querySelector('#queue .queue_entry.rdh-featured'),null,{timeout:30000});
 const featured=page.locator('#queue .queue_entry.rdh-featured').first();
 await featured.evaluate(e=>e.scrollIntoView({block:'center'}));
 await featured.hover({timeout:5000});await page.waitForTimeout(1800);
 // Report only DOM structure and geometry, never user chat or media URLs.
 const structure=await featured.evaluate(e=>{
  function describe(n,depth=0){
   if(depth>5)return null;
   const r=n.getBoundingClientRect(),style=getComputedStyle(n);
   return {tag:n.tagName,classes:n.className,display:style.display,position:style.position,flex:style.flex,width:Math.round(r.width),height:Math.round(r.height),children:[...n.children].slice(0,30).map(x=>describe(x,depth+1)).filter(Boolean)};
  }
  return describe(e);
 });
 console.log('RDH_FEATURED_STRUCTURE '+JSON.stringify(structure));
 const selector='#queue .queue_entry.rdh-featured.rdh-compact-row';
 const count=await page.locator(selector).count();assert.ok(count,'No featured compact rows after hover');
 const checks=[];
 for(const width of [1440,1100,900]){
  await page.setViewportSize({width,height:1000});
  const row=page.locator(selector).first();
  await row.evaluate(e=>e.scrollIntoView({block:'center'}));
  await row.hover({timeout:5000});await page.waitForTimeout(1300);
  const result=await row.evaluate(e=>{
   const rect=x=>{const r=x?.getBoundingClientRect();return r?{x:r.x,y:r.y,w:r.width,h:r.height}:null};
   const title=e.querySelector('.qe_title'),time=e.querySelector('.qe_time'),group=e.querySelector('.rdh-compact-controls'),clock=e.querySelector('.rdh-fixed-clock'),original=e.querySelector('.qbtn-original');
   return {row:rect(e),title:rect(title),duration:rect(time),actions:rect(group),clock:rect(clock),original:original?.textContent.trim(),controls:group?[...group.querySelectorAll('button,a')].map(x=>({class:x.className,text:x.textContent.trim()})):[],detailClasses:[...e.children].map(x=>x.className),groupDisplay:group&&getComputedStyle(group).display};
  });
  console.log('RDH_COMPACT_CHECK '+JSON.stringify({width,...result}));checks.push({width,...result});
  assert.ok(result.title&&result.duration&&result.actions&&result.actions.w>0,'Missing visible title or native controls');
  assert.ok(Math.abs((result.title.y+result.title.h/2)-(result.actions.y+result.actions.h/2))<8,'Actions not beside title');
  assert.ok(result.original==='Original','Original label not compact');
  if(result.clock)assert.ok(result.clock.y>=result.title.y&&result.row.h<100,'Countdown misplaced or row too tall');
  await page.screenshot({path:dir+'/rdh-'+width+'.png'});
 }
 await fs.writeFile(dir+'/checks.json',JSON.stringify(checks,null,2));
 console.log('RDH_COMPACT_RESULT '+JSON.stringify({status:'candidate-browser-verified',widths:[1440,1100,900],liveWrites:0}));
}finally{await browser.close()}
