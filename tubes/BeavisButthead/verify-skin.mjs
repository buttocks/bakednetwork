import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome',headless:true});
const p=await browser.newPage({viewport:{width:1440,height:900}});
const live=process.argv.includes('--live');
const host='https://buttocks.github.io/bakednetwork/tubes/BeavisButthead/';
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
 for(let attempt=1;attempt<=4;attempt++){try{await p.goto('https://baked.live/tv/beavisnbutthead',{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&window.CLIENT?.rank>=3&&window.CHANNEL?.name?.toLowerCase()==='beavisnbutthead'&&!!document.querySelector('#motd .bbtv-banner'),null,{timeout:30000});break}catch(e){if(attempt===4)throw e}}
 for(let i=0;i<20;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>!!window[window.CHANNEL?.name]?.branding))break;await p.waitForTimeout(500)}
 await p.waitForFunction(()=>!!window[window.CHANNEL?.name]?.branding&&!!document.querySelector('#messagebuffer'),null,{timeout:15000});
 const navbar=()=>p.evaluate(()=>[...document.querySelectorAll('nav.navbar,.navbar-brand,#nav-collapsible')].map(e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.backgroundImage,s.color,s.borderColor,s.fontSize,s.height]}));
 const before=await navbar();
 const image='https://i.imgur.com/XUOa8S9.png';
 assert.ok(await p.evaluate(src=>new Promise(resolve=>{const i=new Image(),t=setTimeout(()=>resolve(false),15000);i.onload=()=>{clearTimeout(t);resolve(i.naturalWidth>100)};i.onerror=()=>{clearTimeout(t);resolve(false)};i.src=src}),image),'Supplied background failed to load');
 if(!live)await p.addStyleTag({content:await fs.readFile('tubes/BeavisButthead/bright-skin.css','utf8')});
 await p.waitForFunction(src=>getComputedStyle(document.body).backgroundImage.includes(src),image,{timeout:15000});
 assert.deepEqual(await navbar(),before,'Navbar styling changed');
 assert.equal(await p.locator('#motd .bbtv-rules li').count(),6);
 assert.ok(await p.locator('#motd .bbtv-banner').isVisible());
 if(live){
  await p.waitForFunction(({host})=>window.CHANNEL?.opts?.externaljs===host+'beavisnbutthead-live.js'&&window.CHANNEL?.opts?.externalcss===host+'beavisnbutthead-live.css'&&window.CHANNEL.js===''&&window.CHANNEL.css==='',{host},{timeout:15000});
  assert.ok(await p.evaluate(()=>!window.CLIENT?.modules&&!!window[window.CHANNEL?.name]?.giphy?.enabled),'Legacy loader remains or Giphy missing');
 }
 await p.setViewportSize({width:390,height:844});assert.ok(await p.locator('#motd .bbtv-banner').evaluate(e=>e.getBoundingClientRect().width<=innerWidth));
 console.log('BEAVIS_SKIN '+JSON.stringify({live,status:'verified',background:true,navbarUnchanged:true,rules:6}));
}finally{await browser.close()}
