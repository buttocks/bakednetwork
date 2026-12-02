import assert from 'node:assert/strict';
export async function verifyWidRuntime(p,entry,target){
 const channel=entry.channel;
 const allow=p.getByRole('button',{name:'Allow',exact:true}).first();
 for(let i=0;i<40;i++){
  if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});
  if(await p.evaluate(()=>!!window[window.CHANNEL?.name]?.branding&&window.BakedEmbiggenLifecycleFix?.version==='1.0.3'))break;
  await p.waitForTimeout(500);
 }
 await p.waitForFunction(()=>!!window[window.CHANNEL?.name]?.branding&&window.BakedEmbiggenLifecycleFix?.version==='1.0.3',null,{timeout:15000});
 const state=await p.evaluate(()=>({legacy:!!window.CLIENT?.modules,branding:!!window[window.CHANNEL?.name]?.branding,giphy:!!window.CLIENT?.giphy,scroll:document.querySelectorAll('#native-queue-current').length===1||document.querySelectorAll('#scroll-btn').length===1&&typeof window.scrollQueue==='function',chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue'),css:[...document.styleSheets].some(s=>s.href===window.CHANNEL?.opts?.externalcss)||[...document.querySelectorAll('link[rel=stylesheet]')].some(e=>e.href===window.CHANNEL?.opts?.externalcss&&!!e.sheet),macros:document.querySelectorAll('#emotelistbtn').length,embiggen:document.querySelectorAll('#leftcontrols #ugh').length}));
 assert.ok(!state.legacy&&state.branding&&state.giphy&&state.scroll&&state.chat&&state.queue&&state.css&&state.macros===1&&state.embiggen===1,'WID runtime checks failed: '+JSON.stringify(state));
 const scroll=await p.evaluate(()=>{
  const native=document.querySelectorAll('#native-queue-current'),legacy=document.querySelectorAll('#scroll-btn');
  return {native:native.length,legacy:legacy.length,nativeLabel:native[0]?.title||native[0]?.getAttribute('aria-label')||'',nativeVisible:!!native[0]?.getClientRects().length,legacyVisible:!!legacy[0]?.getClientRects().length};
 });
 console.log('WID_SCROLL_CONTROLS '+JSON.stringify({channel,...scroll}));
 if(channel==='WID'){
  assert.equal(scroll.native,1,'Native current-item control missing');
  assert.equal(scroll.legacy,0,'Do not reintroduce redundant legacy scroll button');
  assert.ok(scroll.nativeVisible,'Native current-item control is not visible');
  const q=p.locator('#queue'),active=q.locator('.queue_entry.queue_active,.queue_entry.active').first();
  if(await active.count()){
   await q.evaluate(e=>{e.scrollTop=0});
   await p.locator('#native-queue-current').click();
   await p.waitForFunction(()=>{
    const q=document.getElementById('queue'),a=q?.querySelector('.queue_entry.queue_active,.queue_entry.active');
    if(!a)return false;
    const r=q.getBoundingClientRect(),b=a.getBoundingClientRect();
    return b.bottom>r.top&&b.top<r.bottom;
   },null,{timeout:5000});
   console.log('WID_NATIVE_SCROLL verified-current-visible');
  }else throw Error('Current queue item unavailable; native scroll behavior not verified');
 }
 const modal=p.locator('#emotelist');
 const base=await p.evaluate(()=>({cols:window.EMOTELIST.cols,items:window.EMOTELIST.itemsPerPage}));
 for(const method of ['button','escape','backdrop']){
  await p.locator('#leftcontrols #ugh').click();
  await p.waitForFunction(()=>window.BakedEmbiggenLifecycleFix?.shown===true,null,{timeout:8000});
  if(method==='escape')await p.keyboard.press('Escape');
  else if(method==='backdrop')await modal.click({position:{x:5,y:5}});
  else await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();
  await p.waitForFunction(()=>!window.BakedEmbiggenLifecycleFix?.busy&&!document.querySelector('.modal-backdrop')&&!document.body.classList.contains('modal-open'),null,{timeout:8000});
  await modal.waitFor({state:'hidden',timeout:8000});
  assert.equal(await p.locator('#ugh').count(),1);
  assert.deepEqual(await p.evaluate(()=>({cols:window.EMOTELIST.cols,items:window.EMOTELIST.itemsPerPage})),base);
 }
 await p.locator('#emotelistbtn').click();await modal.waitFor({state:'visible',timeout:8000});
 await modal.locator('.modal-header button.close,.modal-header [data-dismiss="modal"]').first().click();await modal.waitFor({state:'hidden',timeout:8000});
 const menus=p.locator('#motd details,#header details');
 for(const width of [1440,900,390]){
  await p.setViewportSize({width,height:1000});
  for(const d of await menus.all()){
   const summary=d.locator(':scope > summary');
   if(!(await summary.isVisible()))continue;
   if(await d.evaluate(e=>e.open))await summary.click();
   const measure=()=>p.evaluate(()=>Object.fromEntries(['#motdwrap','#header','#videowrap','#chatwrap','#queue'].map(s=>{const e=document.querySelector(s),r=e?.getBoundingClientRect();return [s,r?{top:r.top,height:r.height}:null]})));
   await summary.scrollIntoViewIfNeeded();
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const before=await measure(),scrollBefore=await p.evaluate(()=>({x:scrollX,y:scrollY}));
   await summary.click();
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const after=await measure(),scrollAfter=await p.evaluate(()=>({x:scrollX,y:scrollY}));
   const panel=await d.evaluate(e=>{const child=[...e.children].find(c=>c.tagName!=='SUMMARY');const r=child?.getBoundingClientRect();return r?{position:getComputedStyle(child).position,left:r.left,right:r.right,visible:r.width>0&&r.height>0}:null});
   assert.ok(panel?.visible&&['absolute','fixed'].includes(panel.position)&&panel.left>=-1&&panel.right<=width+1,'Non-overlay header dropdown');
   console.log('WID_HEADER_GEOMETRY '+JSON.stringify({channel,width,summary:await summary.innerText(),before,after,scrollBefore,scrollAfter,panel}));
   for(const k of Object.keys(before))if(before[k]&&after[k])assert.ok(Math.abs(before[k].top+scrollBefore.y-after[k].top-scrollAfter.y)<2&&Math.abs(before[k].height-after[k].height)<2,'Header dropdown changed '+k);
   await summary.click();
  }
 }
 await p.setViewportSize({width:1440,height:1000});
 console.log('WID_RUNTIME '+JSON.stringify({channel,status:'verified',...state,expandedCycles:3,normalCycle:1,headerMenus:await menus.count()}));
}
