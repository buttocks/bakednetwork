import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const url='https://buttocks.github.io/suplex-baked-player/sno.html',title='Sifl & Olly 24/7';
const markup='<iframe src="'+url+'" width="1280" height="720" frameborder="0" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const p=await browser.newPage();
 const response=await p.request.get(url,{timeout:20000});assert.ok(response.ok(),'Published player unavailable');assert.ok((await response.text()).includes('sno-schedule.mjs'),'Wrong published player');
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 async function connect(){
  for(let i=0;i<4;i++)try{
   await p.goto('https://baked.live/tv/SnO',{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CLIENT.rank>=3&&window.CHANNEL?.name?.toLowerCase()==='sno',null,{timeout:30000});
   await requireRegisteredChannel(p);
   await p.waitForFunction(()=>document.querySelectorAll('#queue .queue_entry').length>0,null,{timeout:15000});
   await p.waitForTimeout(2000);return;
  }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e}
 }
 const read=()=>p.evaluate(()=>({current:window.PL_CURRENT,rows:[...document.querySelectorAll('#queue .queue_entry')].map(el=>{const q=window.jQuery(el),m=q.data('media')||{};return {uid:q.data('uid'),type:m.type,title:m.title||el.querySelector('.qe_title')?.textContent||'',temp:!!q.data('temp'),match:m.type==='cu'&&JSON.stringify(m).includes('https://buttocks.github.io/suplex-baked-player/sno.html')}})}));
 await connect();const before=await read();assert.ok(before.rows.length>0&&before.rows.every(e=>e.uid!=null));
 const existing=before.rows.filter(e=>e.match||e.title===title);
 if(existing.length){assert.equal(existing.length,1);assert.ok(existing[0].type==='cu'&&!existing[0].temp,'Existing entry is not a permanent custom embed');console.log('SNO_EMBED_RESULT '+JSON.stringify({status:'already-present',count:before.rows.length,entry:existing[0],writes:0}));}
 else{
  const panel=p.locator('#customembed');
  if(!(await panel.isVisible()))await p.locator('#showcustomembed').click();
  await panel.waitFor({state:'visible',timeout:8000});
  await panel.locator('#customembed-title').fill(title);
  await panel.locator('#customembed-content').fill(markup);
  await panel.locator('input.add-temp').uncheck();
  assert.ok(await panel.locator('#ce_queue_end').isEnabled());
  await requireRegisteredChannel(p);
  assert.deepEqual((await read()).rows,before.rows,'Playlist changed before add');
  await panel.locator('#ce_queue_end').click();
  await p.waitForFunction(title=>[...document.querySelectorAll('#queue .queue_entry')].some(el=>{const m=window.jQuery(el).data('media')||{};return m.type==='cu'&&m.title===title}),title,{timeout:20000});
  await connect();const after=await read();
  const matches=after.rows.filter(e=>e.title===title&&e.type==='cu');
  assert.equal(matches.length,1);assert.ok(!matches[0].temp,'Embed was not permanent');
  assert.deepEqual(after.rows.filter(e=>e.uid!==matches[0].uid),before.rows,'Existing playlist changed');
  console.log('SNO_EMBED_RESULT '+JSON.stringify({status:'queued-and-reloaded',before:before.rows.length,after:after.rows.length,entry:matches[0],currentPreserved:before.current===after.current,existingOrderPreserved:true,writes:1}));
 }
}finally{await browser.close()}
