import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
import {inspectNativeControls} from './native-control-gate.mjs';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const preview=process.argv.includes('--preview-audio-retirement');
const targets=registry.filter(c=>c.adminVerified&&c.slug.toLowerCase()!=='grindhouse'&&(!preview||['wrestling','mtv','wid2'].includes(c.slug.toLowerCase())));
const patch=preview?await fs.readFile('tubes/shared/modules/legacy-audio-retirement.js','utf8'):null;
let previewFailures=0;
const browser=await chromium.launch({channel:'chrome',headless:true});
async function inspect(c){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
 try{
  await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
  for(let i=0;i<3;i++)try{
   await p.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),c.slug,{timeout:25000});await p.waitForTimeout(1500);await requireRegisteredChannel(p);break;
  }catch(e){if(i===2||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
  for(let i=0;i<24;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!document.querySelector('#emotelistbtn')&&!!document.querySelector('#leftcontrols #ugh')))break;await p.waitForTimeout(500)}
  await p.waitForTimeout(2500);
  if(preview){
   const before=await inspectNativeControls(p);
   const shape=await p.evaluate(()=>{
    const n=window[window.CHANNEL?.name]?.audioNotice,s=window.socket;
    const events={Squee:'chatMsg',Poll:'newPoll',Priv:'pm',Video:'changeMedia',Marked:'setCurrent'};
    return {object:!!n,initialized:!!n?.initialized,controlsMatch:n?.controls?.[0]===document.getElementById('AudioNoticeControls'),listenersAvailable:typeof s?.listeners==='function',matches:Object.entries(events).map(([k,event])=>({type:k,exact:typeof s?.listeners==='function'?s.listeners(event).filter(fn=>String(fn).replace(/\s+/g,'').replace(/'/g,'"')==='data=>{this.handler["'+k+'"](data)}').length:0}))};
   });
   await p.addScriptTag({content:patch});
   const after=await inspectNativeControls(p);
   const retirement=await p.evaluate(()=>({status:window.BakedLegacyAudioRetirement?.status,retired:window.BakedLegacyAudioRetirement?.retired,removed:window.BakedLegacyAudioRetirement?.removed}));
   const pass=retirement.status==='retired'&&retirement.removed===5&&after.nativeAudio===1&&after.legacyAudio===0&&after.nativeControls===before.nativeControls&&after.embiggen===before.embiggen&&after.macros===before.macros;
   if(!pass)previewFailures++;
   console.log('LEGACY_AUDIO_PREVIEW '+JSON.stringify({channel:c.slug,before,shape,after,retirement,pass}));
   return;
  }
  const s=await inspectNativeControls(p);
  const config=await p.evaluate(()=>({inlineJsBytes:typeof CHANNEL.js==='string'?CHANNEL.js.length:null,inlineCssBytes:typeof CHANNEL.css==='string'?CHANNEL.css.length:null,externalJs:!!CHANNEL.opts?.externaljs,externalCss:!!CHANNEL.opts?.externalcss}));
  console.log('NATIVE_CONTROL_AUDIT '+JSON.stringify({channel:c.slug,status:'checked',...s,...config,pass:s.nativeAudio===1&&s.legacyAudio===0&&s.nativeControls>=5&&s.embiggen===1&&s.macros===1&&!s.legacyLoader}));
 }catch(e){if(preview)previewFailures++;console.log('NATIVE_CONTROL_AUDIT '+JSON.stringify({channel:c.slug,status:String(e.message).startsWith('Unregistered channel')?'unregistered-skip':'blocked',error:String(e.message||e).slice(0,150)}))}
 finally{await ctx.close()}
}
try{for(const c of targets)await inspect(c)}finally{await browser.close()}

if(preview&&previewFailures)process.exitCode=1;
