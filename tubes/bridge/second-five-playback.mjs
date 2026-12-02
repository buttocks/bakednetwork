import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const names=['ScaryTube','WID','WIDALT','WID2','WID3'];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const rows=[];
try{
 for(const slug of names){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage(),row={channel:slug,decoded:false,playlistWrites:0};
  try{
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();
   await f.locator('input[name="name"]').fill('buttocks');
   await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
   await f.locator('button[type="submit"]').click();
   for(let i=1;i<=3;i++)try{
    await p.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.rank>=3&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),slug,{timeout:35000});
    await requireRegisteredChannel(p);break;
   }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(i*5000)}
   for(let i=0;i<30;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
   await p.waitForTimeout(5000);
   row.state=await p.evaluate(()=>({queueEntries:document.querySelectorAll('#queue .queue_entry').length,active:!!document.querySelector('#queue .queue_entry.queue_active,#queue .queue_entry.active'),player:!!document.querySelector('#videowrap'),inlineJsBytes:typeof CHANNEL.js==='string'?CHANNEL.js.length:null,inlineCssBytes:typeof CHANNEL.css==='string'?CHANNEL.css.length:null}));
   // Observe only. Do not press play, skip, seek, queue, or send settings commands.
   const seen=new Map(),until=Date.now()+90000;
   while(Date.now()<until&&!row.decoded){
    for(const frame of p.frames()){
     if(frame!==p.mainFrame()){
      let top=frame;
      while(top.parentFrame()&&top.parentFrame()!==p.mainFrame())top=top.parentFrame();
      const element=await top.frameElement().catch(()=>null);
      if(!element||!await element.evaluate(e=>!!e.closest('#videowrap')&&!!e.getClientRects().length).catch(()=>false))continue;
     }
     const videos=await frame.evaluate(main=>[...document.querySelectorAll(main?'#videowrap video':'video')].map((v,i)=>({i,src:v.currentSrc,time:v.currentTime,duration:v.duration,width:v.videoWidth,height:v.videoHeight,paused:v.paused,ready:v.readyState,visible:!!v.getClientRects().length&&!v.hidden})),frame===p.mainFrame()).catch(()=>[]);
     for(const v of videos){
      if(!v.visible||v.paused||v.ready<2||!v.width||!v.height)continue;
      const key=frame.url()+'|'+v.i+'|'+v.src;
      const prev=seen.get(key);
      if(prev!==undefined&&v.time>prev+1){row.decoded=true;row.proof={width:v.width,height:v.height,delta:v.time-prev};break}
      if(prev===undefined)seen.set(key,v.time);
     }
     if(row.decoded)break;
    }
    if(!row.decoded)await p.waitForTimeout(1000);
   }
   row.status=row.decoded?'moving-video-observed':'inconclusive-no-moving-video-observed';
  }catch{row.status='connection-or-inspection-blocked'}
  finally{await ctx.close()}
  rows.push(row);console.log('SECOND_BATCH_PLAYBACK '+JSON.stringify(row));await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('second-batch-playback.json',JSON.stringify(rows,null,2));
if(rows.some(r=>!r.decoded))process.exitCode=1;
