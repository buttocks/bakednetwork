import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const page=await ctx.newPage();
await fs.mkdir('viewer-comparison',{recursive:true});
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=page.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
 for(const mode of ['classic','modern']){
  await page.goto('https://baked.live/tv/mtv'+(mode==='modern'?'?viewer=modern':''),{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForTimeout(5000);
  for(let i=0;i<12;i++){const a=page.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await page.waitForTimeout(750)}
  const data=await page.evaluate(()=>{
   const vis=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
   const label=e=>String(e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText||e.value||'').replace(/\s+/g,' ').trim().slice(0,100);
   const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
   const desc=e=>({tag:e.tagName.toLowerCase(),id:e.id||undefined,cls:typeof e.className==='string'?e.className.slice(0,130):undefined,label:label(e),rect:rect(e)});
   const ids=['wrap','mainpage','navbar','motd','motdrow','videowrap','ytapiplayer','videocontrols','chatwrap','chatheader','messagebuffer','userlist','chatline','chatinput','queue','playlistwrap','pollwrap','currenttitle','emotelistbtn','showchansettings','showmediaurl','pmbar','horror-banner','customSettingsModalTrigger'];
   const visibleControls=[...document.querySelectorAll('button,a,[role="button"],input[type="button"],summary')].filter(vis).map(desc).filter(e=>e.label||e.id).slice(0,130);
   const regions=[...document.querySelectorAll('header,nav,main,aside,section,[role="main"],[role="region"],[role="complementary"],[role="toolbar"],[role="tablist"]')].filter(vis).map(e=>({...desc(e),label:e.getAttribute('aria-label')||e.querySelector('h1,h2,h3')?.textContent?.slice(0,80)||''})).slice(0,75);
   const known=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)?{visible:vis(document.getElementById(id)),rect:rect(document.getElementById(id))}:null]));
   return {url:location.pathname+location.search,title:document.title,viewport:[innerWidth,innerHeight],connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,channel:window.CHANNEL?.name||null,bodyClass:document.body.className,globals:Object.fromEntries(['CLIENT','CHANNEL','USEROPTS','socket','CyTube','jQuery','scrollQueue','PLAYER'].map(k=>[k,typeof window[k]])),known,regions,visibleControls,scriptPaths:[...document.scripts].map(s=>{try{const u=new URL(s.src);return u.origin+u.pathname}catch{return ''}}).filter(Boolean),stylePaths:[...document.querySelectorAll('link[rel="stylesheet"]')].map(e=>{try{const u=new URL(e.href);return u.origin+u.pathname}catch{return ''}}).filter(Boolean)};
  });
  console.log('VIEWER_COMPARE '+JSON.stringify({mode,...data}));
  await fs.writeFile('viewer-comparison/'+mode+'.json',JSON.stringify(data,null,2));
  // Capture layout only, masking user-generated content and media for public-run privacy.
  await page.screenshot({path:'viewer-comparison/'+mode+'.png',animations:'disabled',mask:[page.locator('#messagebuffer'),page.locator('#userlist'),page.locator('#queue'),page.locator('video'),page.locator('iframe'),page.locator('[class*="message-list"]'),page.locator('[class*="user-list"]'),page.locator('[class*="playlist-list"]')]});
 }
}finally{await browser.close()}
