import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../../bridge/registration-guard.mjs';
import {inspectNativeControls} from '../../bridge/native-control-gate.mjs';
const dir='tubes/WrestleTube/secondary',host='https://buttocks.github.io/bakednetwork/';
const css=await fs.readFile(dir+'/numbered-live.css','utf8'),url=host+dir+'/numbered-live.css';
const hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const browser=await chromium.launch({channel:'chrome',headless:true});
const fields=['externalcss','css','motd','externaljs','js'];let failures=0;
try{
 for(const slug of ['wrestling2','wrestling3','Wrestling4','wrestling5']){
  const n=slug.toLowerCase(),number=n.slice(-1);assert.ok(registry.some(x=>x.slug===slug&&x.adminVerified));
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
  const auth=s=>s.connected&&s.loggedIn&&s.user?.toLowerCase()==='buttocks'&&s.channel?.toLowerCase()===n&&s.rank>=3;
  const snapshot=()=>p.evaluate(()=>({channel:CHANNEL.name,user:CLIENT.name,rank:CLIENT.rank,connected:!!socket.connected,loggedIn:!!CLIENT.logged_in,js:CHANNEL.js,css:CHANNEL.css,motd:CHANNEL.motd,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||''}));
  const same=(a,b)=>fields.every(k=>a[k]===b[k]);
  const canonical=async html=>p.evaluate(html=>{const t=document.createElement('template');t.innerHTML=html;const walk=n=>n.nodeType===3?(n.textContent.trim()?['text',n.textContent.replace(/\s+/g,' ').trim()]:null):n.nodeType===1?[n.tagName,[...n.attributes].map(x=>[x.name,x.value]).sort((a,b)=>a[0].localeCompare(b[0])),[...n.childNodes].map(walk).filter(Boolean)]:null;return JSON.stringify([...t.content.childNodes].map(walk).filter(Boolean))},html);
  async function connect(){
   for(let i=0;i<4;i++)try{
    await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(n=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===n&&typeof CHANNEL.css==='string'&&typeof CHANNEL.js==='string'&&typeof CHANNEL.motd==='string'&&CHANNEL.motd.length>0,n,{timeout:35000});
    await requireRegisteredChannel(p);const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:5000});await p.waitForTimeout(1800);
    const s=await snapshot();assert.ok(auth(s));return s;
   }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
  }
  async function save(from,field,value){
   assert.ok(['externalcss','css','motd'].includes(field));assert.ok(auth(from)&&same(await snapshot(),from));await requireRegisteredChannel(p);
   await p.evaluate(({from,field,value,n})=>{const c=CHANNEL,o=c.opts||{},u=CLIENT;if(!socket.connected||!u.logged_in||u.rank<3||u.name.toLowerCase()!=='buttocks'||c.name.toLowerCase()!==n||c.css!==from.css||c.js!==from.js||c.motd!==from.motd||(o.externalcss||'')!==from.externalcss||(o.externaljs||'')!==from.externaljs)throw Error('Concurrent settings change');if(field==='css')socket.emit('setChannelCSS',{css:value});else if(field==='motd')socket.emit('setMotd',{motd:value});else socket.emit('setOptions',{externalcss:value})},{from,field,value,n});
   await p.waitForTimeout(2000);const actual=await connect(),expected={...from,[field]:value};
   const diff=fields.filter(k=>actual[k]!==expected[k]);
   if(field==='motd'&&diff.includes('motd')){
    const equivalent=await canonical(actual.motd)===await canonical(value);
    if(equivalent)diff.splice(diff.indexOf('motd'),1);
    else console.log('WT_NUMBERED_MOTD_DIAGNOSTIC '+JSON.stringify(await p.evaluate(({actual,expected})=>{const structure=html=>{const t=document.createElement('template');t.innerHTML=html;return [...t.content.querySelectorAll('*')].map(e=>[e.tagName,[...e.attributes].map(a=>a.name).sort()])};const a=structure(actual),b=structure(expected);return {actualCount:a.length,expectedCount:b.length,differences:a.flatMap((x,i)=>JSON.stringify(x)===JSON.stringify(b[i])?[]:[{i,actual:x,expected:b[i]}]).slice(0,12)}},{actual:actual.motd,expected:value})));
   }
   console.log('WT_NUMBERED_WRITE '+JSON.stringify({slug,field,diff}));assert.equal(diff.length,0,'Persisted mismatch');return actual;
  }
  async function validate(baseline){
   await p.locator('.wt-brand-logo').evaluate(e=>e.decode());
   assert.equal(await p.locator('.wt-channel-number').innerText(),number);
   assert.equal(await p.locator('#motd .wt-info-bar>details').count(),3);
   const native=await inspectNativeControls(p);
   assert.ok(native.nativeAudio===1&&native.nativeControls>=5&&native.macros===baseline.macros&&native.embiggen===baseline.embiggen&&native.legacyAudio<=baseline.legacyAudio,'Native control regression');
   for(const width of [1440,900,390]){
    await p.setViewportSize({width,height:1000});
    const menus=p.locator('#motd .wt-info-bar>details');
    for(const m of await menus.all()){
     const summary=m.locator(':scope > summary');if(await m.evaluate(e=>e.open))await summary.click();
     await summary.scrollIntoViewIfNeeded();await p.waitForTimeout(150);
     const measure=()=>p.evaluate(()=>Object.fromEntries(['#motdwrap','#videowrap','#chatwrap','#queue'].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return [s,r?{top:r.top+scrollY,height:r.height}:null]})));
     const a=await measure();await summary.click();await p.waitForTimeout(150);const b=await measure();
     const panel=await m.evaluate(e=>{const x=e.querySelector(':scope > div'),r=x?.getBoundingClientRect();return {position:getComputedStyle(x).position,left:r.left,right:r.right,visible:r.width>0&&r.height>0}});
     assert.ok(panel.visible&&['absolute','fixed'].includes(panel.position)&&panel.left>=-1&&panel.right<=width+1,'Dropdown geometry '+JSON.stringify({width,panel}));
     for(const k of Object.keys(a))if(a[k]&&b[k])assert.ok(Math.abs(a[k].top-b[k].top)<3&&Math.abs(a[k].height-b[k].height)<3,'Dropdown moved '+k);
     await summary.click();
    }
   }
   await p.setViewportSize({width:1440,height:1000});
   assert.ok(await p.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--wt-accent').trim()==='#d93c4b'&&['#videowrap','#messagebuffer','#queue'].every(s=>document.querySelector(s)?.getClientRects().length)));
   return native;
  }
  let before,target,started=false;
  try{
   let published=false;for(let i=0;i<30;i++){try{const r=await p.request.get(url,{timeout:15000});published=r.ok()&&hash(await r.text())===hash(css);await r.dispose()}catch{}if(published)break;await p.waitForTimeout(10000)}
   assert.ok(published,'Published CSS mismatch');
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   before=await connect();
   const baseline=await inspectNativeControls(p);
   // Rebuild only the header wrapper. Retain all three existing menu bodies,
   // rules, links, images and chat help; do not copy another tube's content.
   const next=await p.evaluate(({html,number})=>{
    const t=document.createElement('template');t.innerHTML=html;
    const bar=t.content.querySelector('.wts-bar,.wt-info-bar');
    if(!bar)throw Error('No recognized existing header bar');
    const menus=[...bar.children].filter(e=>e.tagName==='DETAILS');
    const names=menus.map(e=>e.querySelector(':scope > summary')?.textContent.trim());
    if(JSON.stringify(names)!==JSON.stringify(['House Rules','Playlist & Playback','Chat Tools']))throw Error('Unexpected menu list; preserve original');
    const header=t.content.querySelector('.wts-header,.wt-broadcast-header');
    if(!header)throw Error('No recognized header');
    const meaningful=[...t.content.children].filter(e=>e!==bar&&e!==header&&e.tagName!=='BR'&&e.textContent.trim());
    if(meaningful.length)throw Error('Additional header content requires review');
    const h=document.createElement('div');h.className='wt-broadcast-header';h.innerHTML='<div class="wt-identity"><div class="wt-kicker">THE BAKED NETWORK&#39;S</div><div class="wt-numbered-brand"><img class="wt-brand-logo" src="https://buttocks.github.io/bakednetwork/tubes/WrestleTube/assets/wordmark-web.png" alt="WrestleTube"><span class="wt-channel-number"></span></div><div class="wt-tagline">LIVE EVENTS · 24/7 WRESTLING · COMMUNITY PLAYLIST</div></div>';h.querySelector('.wt-channel-number').textContent=number;h.querySelector('img').alt='WrestleTube '+number;
    const nav=document.createElement('div');nav.className='wt-info-bar wt-sections-v5';
    menus.forEach((m,i)=>{m.className=['wt-house-rules','wt-info-menu wt-playlist-menu','wt-info-menu wt-chat-menu'][i];m.removeAttribute('open');m.removeAttribute('name');const body=[...m.children].find(e=>e.tagName!=='SUMMARY');if(!body||body.tagName!=='DIV')throw Error('Unrecognized menu body');body.className=i===0?'wt-rules-panel':i===2?'wt-info-panel wt-chat-guide':'wt-info-panel';nav.append(m)});
    const result=document.createElement('div');result.append(h,nav);return result.innerHTML;
   },{html:before.motd,number});
   target={...before,externalcss:url,css:'',motd:next};
   // The JS is deliberately untouched for this visual-only rollout.
   if(before.externalcss===url&&before.css===''&&await canonical(before.motd)===await canonical(next)){const native=await validate(baseline);console.log('WT_NUMBERED_RESULT '+JSON.stringify({slug,status:'already-verified',localCssBytes:0,localJsBytes:before.js.length,native}));continue}
   // Preview candidate style without old channel stylesheet in this browser.
   await p.evaluate(({html,oldCss,oldExternal})=>{const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();document.querySelector('#motd').innerHTML=html;for(const e of document.querySelectorAll('style'))if(norm(e.textContent)===norm(oldCss)&&norm(oldCss))e.remove();for(const e of document.querySelectorAll('link[rel=stylesheet]'))if(e.href===oldExternal)e.disabled=true;},{html:next,oldCss:before.css,oldExternal:before.externalcss});
   await p.addStyleTag({content:css});await validate(baseline);
   assert.ok(same(await snapshot(),before),'Settings changed during preview');console.log('WT_NUMBERED_PREVIEW '+slug+' verified');
   let current=await connect();assert.ok(same(current,before));started=true;
   // Persist and verify the MOTD before changing CSS settings.
   for(const field of ['motd','externalcss','css'])if(current[field]!==target[field]){current=await save(current,field,target[field]);if(field==='motd')target.motd=current.motd}
   const final=await connect();assert.ok(same(final,target));const native=await validate(baseline);
   console.log('WT_NUMBERED_RESULT '+JSON.stringify({slug,status:'live-verified',localCssBytes:final.css.length,localJsBytes:final.js.length,externalcss:final.externalcss,jsPreserved:final.js===before.js&&final.externaljs===before.externaljs,playlistWrites:0,native}));
  }catch(e){
   failures++;console.error('WT_NUMBERED_FAILURE '+slug+' '+String(e.message).slice(0,300));
   if(started&&before)try{let cur=await connect();assert.ok(auth(cur)&&cur.js===before.js&&cur.externaljs===before.externaljs&&['externalcss','css'].every(k=>cur[k]===before[k]||cur[k]===target[k])&&(await canonical(cur.motd)===await canonical(before.motd)||await canonical(cur.motd)===await canonical(target.motd)));for(const k of ['css','externalcss','motd'])if(cur[k]!==before[k])cur=await save(cur,k,before[k]);assert.ok(cur.css===before.css&&cur.externalcss===before.externalcss&&await canonical(cur.motd)===await canonical(before.motd));console.log('WT_NUMBERED_ROLLBACK '+slug+' verified')}catch(err){console.error('WT_NUMBERED_ROLLBACK_DETAIL '+slug+' '+String(err.message).slice(0,300));throw Error('Rollback unconfirmed for '+slug)}
  }finally{await ctx.close()}
 }
}finally{await browser.close()}
if(failures)process.exitCode=1;
