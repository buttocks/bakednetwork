import assert from 'node:assert/strict';
export async function inspectNativeControls(p){
 const read=()=>p.evaluate(()=>{
  const headings=[...document.querySelectorAll('.panel-heading,.modal-title,h3,h4,h5,legend')];
  const eq=(e,s)=>e.textContent.trim().toLowerCase()===s;
  const native=headings.filter(e=>eq(e,'audio notifications'));
  const legacy=headings.filter(e=>eq(e,'audio notifications settings'));
  const stagedLegacy=document.querySelectorAll('#AudioNoticeControls,[data-title="Audio Notifications Settings"]').length;
  const stagedNative=[...document.querySelectorAll('[data-title]')].filter(e=>e.getAttribute('data-title').trim().toLowerCase()==='audio notifications');
  const panels=native.map(e=>e.closest('.panel')||e.parentElement).concat(stagedNative);
  const controls=Math.max(0,...panels.map(e=>e.querySelectorAll('input[type=checkbox],select,input[type=range]').length));
  return {nativeAudio:native.length||stagedNative.length,legacyAudio:Math.max(legacy.length,stagedLegacy),nativeControls:controls,legacyLoader:!!window.CLIENT?.modules,embiggen:[...document.querySelectorAll('#leftcontrols button,#leftcontrols a.btn')].filter(e=>e.id==='ugh'||/embiggen/i.test([e.textContent,e.title,e.getAttribute('aria-label')].join(' '))).length,macros:document.querySelectorAll('#emotelistbtn').length,settingsTriggers:[...document.querySelectorAll('button,a.btn')].filter(e=>/custom settings|channel control/i.test([e.textContent,e.title,e.getAttribute('aria-label')].join(' '))).filter(e=>e.getClientRects().length).length};
 });
 const trigger=p.locator('#customSettingsModalTrigger:visible').first();
 let opened=false;
 try{
  if(await trigger.isVisible().catch(()=>false)){await trigger.click();opened=true;await p.waitForTimeout(650)}
  return await read();
 }finally{
  if(opened){const close=p.locator('.modal.in .modal-header [data-dismiss="modal"],.modal.show .modal-header [data-dismiss="modal"]').first();if(await close.isVisible().catch(()=>false))await close.click().catch(()=>{});}
 }
}
export async function requireNativeControls(p,channel){
 const s=await inspectNativeControls(p);
 console.log('NATIVE_CONTROL_GATE '+JSON.stringify({channel,...s}));
 assert.ok(s.nativeAudio===1&&s.legacyAudio===0&&s.nativeControls>=5&&s.embiggen===1&&s.macros===1&&!s.legacyLoader,'Native control gate failed: '+JSON.stringify(s));
 return s;
}
