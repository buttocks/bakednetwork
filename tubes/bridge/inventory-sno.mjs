import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const p=await browser.newPage();
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();
 await f.locator('input[name="name"]').fill('buttman-gpt');
 await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);
 await f.locator('button[type="submit"]').click();
 for(let i=0;i<4;i++){
  try{
   await p.goto('https://baked.live/tv/SnO',{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CHANNEL?.name?.toLowerCase()==='sno',null,{timeout:30000});
   await requireRegisteredChannel(p);
   await p.waitForFunction(()=>document.querySelectorAll('#queue .queue_entry').length>0,null,{timeout:15000});
   break;
  }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e}
 }
 await p.waitForTimeout(2500);
 const read=()=>p.evaluate(()=>({channel:CHANNEL.name,rank:CLIENT.rank,rows:[...document.querySelectorAll('#queue .queue_entry')].map((el,index)=>{
 const m=window.jQuery(el).data('media')||{};
 return {index,type:m.type,title:String(m.title||el.querySelector('.qe_title')?.textContent||'').slice(0,300),seconds:m.seconds,id:m.id};
 })}));
 const a=await read();await p.waitForTimeout(1000);const b=await read();
 if(JSON.stringify(a.rows)!==JSON.stringify(b.rows)||!b.rows.length)throw Error('Playlist not stable');
 console.log('SNO_INVENTORY '+JSON.stringify({channel:b.channel,rank:b.rank,total:b.rows.length,readOnly:true}));
 const exported=[];
 for(const e of b.rows){
  // Only public provider identifiers, never authenticated media URLs.
  const id=e.type==='yt'&&/^[a-zA-Z0-9_-]{11}$/.test(e.id)||e.type==='dm'&&/^[a-zA-Z0-9]{4,40}$/.test(e.id)?e.id:undefined;
  const row={index:e.index,type:e.type,title:e.title,seconds:e.seconds,id};
  exported.push(row);
  console.log('SNO_ENTRY '+JSON.stringify(row));
 }
 await fs.writeFile('/tmp/sno-inventory.json',JSON.stringify(exported));
}finally{await browser.close()}
