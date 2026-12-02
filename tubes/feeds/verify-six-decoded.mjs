import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const entries=[['beavisnbutthead','BeavisButthead',null],['mtv','MTV','mtv'],['shoot','Shoot','shoot'],['njpwalt','NJPW/secondary/NJPWALT','njpwalt'],['nwa-tna','NWA-TNA','nwa-tna'],['nwa-tna-early','NWA-TNA','nwa-tna-early'],['roh','ROH','roh']];
const host='https://buttocks.github.io/bakednetwork/tubes/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const results=[];
try{
 for(const [key,dir,channel] of entries){
  const ctx=await browser.newContext({viewport:{width:1280,height:800}}),page=await ctx.newPage();
  const url=host+dir+'/feed.html'+(channel?'?channel='+channel+'&embed=standard':'');
  const row={key,verified:false},errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,200)));
  try{
   const catalog=channel?JSON.parse(await fs.readFile('tubes/'+dir+'/programs.json','utf8')).channels[channel].programs:null;
   await page.route(host+'decoded-test-parent.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><iframe allow="autoplay; fullscreen; picture-in-picture" style="width:95vw;height:90vh;border:0" src="'+url.replaceAll('&','&amp;')+'"></iframe>'}));
   await page.goto(host+'decoded-test-parent.html',{waitUntil:'domcontentloaded',timeout:45000});
   const seen=new Map(),deadline=Date.now()+100000;
   while(Date.now()<deadline&&!row.verified){
    const feed=page.frames().find(f=>f.url()===url);
    if(feed){
     const state=await feed.evaluate(()=>({title:document.querySelector('#program-name')?.textContent,provider:document.querySelector('#channel-name')?.textContent,hidden:document.querySelector('#status')?.hidden})).catch(()=>null);
     row.state=state;
     const program=catalog?.find(x=>x.title===state?.title&&state?.provider?.toLowerCase().includes(String(x.source==='YouTube'?'youtube':x.source==='Dailymotion'?'dailymotion':'direct').toLowerCase()));
     if(state?.hidden&&(!catalog||program)){
      for(const frame of page.frames().filter(f=>f===feed||(()=>{let p=f.parentFrame();while(p){if(p===feed)return true;p=p.parentFrame()}return false})())){
       if(catalog&&program.source==='Dailymotion'&&!/dailymotion\.com|dmcdn\.net/.test(frame.url()))continue;
       if(catalog&&program.source==='YouTube'&&!/youtube(?:-nocookie)?\.com/.test(frame.url()))continue;
       if((!catalog||!['Dailymotion','YouTube'].includes(program.source))&&frame!==feed)continue;
       const videos=await frame.evaluate(()=>[...document.querySelectorAll('video')].map((v,i)=>({i,src:v.currentSrc,time:v.currentTime,duration:v.duration,width:v.videoWidth,height:v.videoHeight,paused:v.paused,ready:v.readyState}))).catch(()=>[]);
       for(const v of videos){
        if(v.paused||v.ready<2||!v.width||!v.height||!Number.isFinite(v.duration))continue;
        if(program&&Math.abs(v.duration-program.duration)>Math.max(5,program.duration*.03))continue;
        const id=state.title+'|'+frame.url()+'|'+v.i+'|'+v.src;
        const prev=seen.get(id);
        if(prev!==undefined&&v.time>prev+1){row.verified=true;row.proof={width:v.width,height:v.height,delta:v.time-prev,duration:v.duration,provider:state.provider,title:state.title};break}
        if(prev===undefined)seen.set(id,v.time);
       }
       if(row.verified)break;
      }
     }
    }
    if(!row.verified)await page.waitForTimeout(1000);
   }
  }catch(e){row.error=String(e.message).slice(0,200)}
  row.errors=errors;results.push(row);console.log('DECODED_FEED_RESULT '+JSON.stringify(row));await ctx.close();await new Promise(r=>setTimeout(r,5000));
 }
}finally{await browser.close()}
await fs.writeFile('decoded-feed-results.json',JSON.stringify(results,null,2));
if(results.some(r=>!r.verified||r.errors.length))process.exitCode=1;
