import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from '../../bridge/registration-guard.mjs';
import {verifyWidRuntime} from '../../bridge/verify-wid-runtime.mjs';
import {inspectNativeControls} from '../../bridge/native-control-gate.mjs';
const specs=[{channel:'WIDALT',preview:'same-run isolated preview'}];
const host='https://buttocks.github.io/bakednetwork/',hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const fields=['externaljs','externalcss','motd','js','css'];
let failures=0;
try{
 for(const spec of specs){
  const slug=spec.channel,dir='tubes/WID/secondary/'+slug,n=slug.toLowerCase();
  const old={externaljs:host+dir+'/'+n+'-live.js',externalcss:host+dir+'/'+n+'-live.css'};
  const target={externaljs:host+dir+'/theme-v2/'+n+'-live.js',externalcss:host+dir+'/theme-v2/'+n+'-live.css',motd:(await fs.readFile(dir+'/compact-motd.html','utf8')).trim(),js:'',css:''};
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
  const auth=s=>s.connected&&s.loggedIn&&s.user?.toLowerCase()==='buttocks'&&s.channel?.toLowerCase()===n&&s.rank>=3;
  const snap=()=>p.evaluate(()=>({channel:CHANNEL.name,user:CLIENT.name,rank:CLIENT.rank,connected:!!socket.connected,loggedIn:!!CLIENT.logged_in,js:CHANNEL.js,css:CHANNEL.css,motd:CHANNEL.motd,externaljs:CHANNEL.opts?.externaljs||'',externalcss:CHANNEL.opts?.externalcss||''}));
  const same=(a,b)=>fields.every(k=>a[k]===b[k]);
  // Baked sanitizes HTML on save; compare the complete parsed tree, not
  // serialization trivia such as self-closing tags or entity spelling.
  async function equivalentMotd(a,b){
   if(a===b)return true;
   return p.evaluate(({a,b})=>{
    const canonical=html=>{
     const t=document.createElement('template');t.innerHTML=html;
     const walk=n=>{
      if(n.nodeType===3){const text=n.textContent.replace(/\s+/g,' ').trim();return text?['text',text]:null}
      if(n.nodeType!==1)return null;
      return [n.tagName,[...n.attributes].map(x=>[x.name,x.value]).sort((a,b)=>a[0].localeCompare(b[0])),[...n.childNodes].map(walk).filter(Boolean)];
     };
     return JSON.stringify([...t.content.childNodes].map(walk).filter(Boolean));
    };
    return canonical(a)===canonical(b);
   },{a,b});
  }
  async function describeMotd(html){
   return p.evaluate(html=>{
    const t=document.createElement('template');t.innerHTML=html;
    return {rootClasses:[...t.content.children].map(e=>e.className),summary:[...t.content.querySelectorAll('summary')].map(e=>e.textContent.trim()),logo:[...t.content.querySelectorAll('img')].map(e=>({className:e.className,alt:e.alt})),ruleCount:t.content.querySelectorAll('li').length,tagCounts:[...t.content.querySelectorAll('*')].reduce((a,e)=>(a[e.tagName]=(a[e.tagName]||0)+1,a),{})};
   },html);
  }
  async function connect(){
   for(let i=0;i<4;i++)try{
    await p.goto('https://baked.live/tv/'+slug,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===c&&typeof CHANNEL.js==='string'&&typeof CHANNEL.css==='string'&&typeof CHANNEL.motd==='string'&&CHANNEL.motd.length>0,n,{timeout:35000});
    await requireRegisteredChannel(p);
    const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:5000});
    await p.waitForTimeout(1800);const s=await snap();assert.ok(auth(s));return s;
   }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(2000)}
  }
  async function save(from,field,value){
   assert.ok(auth(from));await requireRegisteredChannel(p);assert.ok(same(await snap(),from),'Concurrent settings change');
   const ack=await p.evaluate(({from,field,value,n})=>{
    const c=window.CHANNEL,u=window.CLIENT,o=c.opts||{};
    if(!socket.connected||!u.logged_in||u.name?.toLowerCase()!=='buttocks'||u.rank<3||c.name?.toLowerCase()!==n||c.js!==from.js||c.css!==from.css||c.motd!==from.motd||(o.externaljs||'')!==from.externaljs||(o.externalcss||'')!==from.externalcss)throw Error('Concurrent change or permission mismatch');
    const event=field==='motd'?'setMotd':'channelOpts';
    return new Promise(resolve=>{
     const done=x=>{clearTimeout(timer);socket.off(event,onAck);socket.off('validationError',err);socket.off('errorMsg',err);resolve(x)};
     const onAck=x=>{if(x===value||x?.[field]===value)done('acknowledged')};const err=()=>done('error');const timer=setTimeout(()=>done('timeout'),12000);
     socket.on(event,onAck);socket.on('validationError',err);socket.on('errorMsg',err);
     if(field==='motd')socket.emit('setMotd',{motd:value});else socket.emit('setOptions',{[field]:value});
    });
   },{from,field,value,n});
   const actual=await connect();const expected={...from,[field]:value};const difference=fields.filter(k=>actual[k]!==expected[k]);
   if(field==='motd'&&difference.includes('motd')){
    const equivalent=await equivalentMotd(actual.motd,value);
    console.log('WID_MOTD_NORMALIZATION '+JSON.stringify({channel:slug,equivalent,expectedHash:hash(value),actualHash:hash(actual.motd),actual:await describeMotd(actual.motd)}));
    if(equivalent)difference.splice(difference.indexOf('motd'),1);
   }
   console.log('WID_THEME_WRITE '+JSON.stringify({channel:slug,field,ack,difference}));
   assert.equal(difference.length,0,'Persisted mismatch '+field);return actual;
  }
  let before,started=false;
  try{
   spec.newMotdHash=hash(target.motd);
   for(const k of ['js','css']){
    const source=await fs.readFile(dir+'/theme-v2/'+n+'-live.'+k,'utf8');
    spec[k+'Hash']=hash(source);if(k==='js')new Function(source);
    let published=false;
    for(let i=0;i<30;i++){try{const r=await p.request.get(target['external'+k],{timeout:15000});published=r.ok()&&hash(await r.text())===hash(source);await r.dispose()}catch{}if(published)break;await p.waitForTimeout(10000)}
    assert.ok(published,'Asset not published');
   }
   await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
   before=await connect();
   assert.equal(before.js,'');assert.equal(before.css,'');
   const baseline=await inspectNativeControls(p);
   assert.ok(baseline.nativeAudio===1&&baseline.nativeControls>=5&&baseline.macros===1&&baseline.embiggen===1);
   const isNewMotd=await equivalentMotd(before.motd,target.motd);
   if(!isNewMotd){
    // Only retire the same old standard header reviewed on WID2 and WID3.
    const header=await p.evaluate(html=>{
     const t=document.createElement('template');t.innerHTML=html;
     const clean=x=>String(x??'').replace(/\s+/g,' ').trim();
     const rules=clean(t.content.querySelector('#rules .modal-body')?.textContent);
     const links=[...t.content.querySelectorAll('#links a')].map(a=>a.getAttribute('href'));
     return {rules,links,dialogs:[...t.content.querySelectorAll('.modal')].map(e=>e.id).sort(),textLength:clean(t.content.textContent).length};
    },before.motd);
    console.log('WIDALT_HEADER_REVIEW '+JSON.stringify(header));
    assert.equal(header.rules,"Have fun!: Use your ad blockers accordingly. We change streams constantly and they use different ads Some might require you to disable them. Don't be a jackass! or you will go on the list. All times are Pacific standard time PST External Javascript is provided by Xaekai support them on Patreon",'Different legacy rules; preserve until reviewed');
    assert.deepEqual(header.links,['http://boards.baked.live/','http://baked.live/tv/rdh','http://baked.live/tv/Wrestling','https://discord.gg/U6GZx9V'],'Different legacy links; preserve until reviewed');
    assert.deepEqual(header.dialogs,['links','rules'],'Unexpected legacy dialogs');
    spec.motdHash=hash(before.motd);
   }
   console.log('WID_THEME_RECOVERY '+JSON.stringify({channel:slug,jsURL:before.externaljs===target.externaljs?'target':before.externaljs===old.externaljs?'original':'unexpected',cssURL:before.externalcss===target.externalcss?'target':before.externalcss===old.externalcss?'original':'unexpected',motdHash:hash(before.motd),matchesOld:hash(before.motd)===spec.motdHash,matchesNew:isNewMotd,structure:await describeMotd(before.motd)}));
   // Preserve Baked's persisted serialization if it is structurally identical.
   if(isNewMotd)target.motd=before.motd;
   if(!same(before,target)){
    for(const k of ['js','css']){
     const field='external'+k;assert.ok(before[field]===old[field]||before[field]===target[field],'Unexpected asset URL');
     const path=before[field]===old[field]?dir+'/'+n+'-live.'+k:dir+'/theme-v2/'+n+'-live.'+k;
     const r=await p.request.get(before[field],{timeout:20000});assert.ok(r.ok());assert.equal(hash(await r.text()),hash(await fs.readFile(path,'utf8')));await r.dispose();
    }
    assert.ok(hash(before.motd)===spec.motdHash||hash(before.motd)===spec.newMotdHash,'MOTD changed since preview');
    let current=await connect();assert.ok(same(current,before));
    const hits={js:0,css:0};
    for(const k of ['js','css']){
     const u=new URL(before['external'+k]),oldSource=await fs.readFile(dir+'/'+n+'-live.'+k,'utf8'),nextSource=await fs.readFile(dir+'/theme-v2/'+n+'-live.'+k,'utf8');
     await ctx.route(v=>v.origin===u.origin&&v.pathname===u.pathname,async r=>{
      const res=await r.fetch({timeout:20000});assert.ok(res.ok());assert.equal(hash(await res.text()),hash(before['external'+k]===old['external'+k]?oldSource:nextSource));hits[k]++;
      await r.fulfill({response:res,contentType:k==='js'?'application/javascript':'text/css',body:nextSource+(k==='js'?'\n;window.__widaltPreview=true;':'\nbody{--widalt-preview:1}')});
     });
    }
    await connect();
    for(let i=0;i<40;i++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await p.evaluate(()=>window.__widaltPreview===true&&getComputedStyle(document.body).getPropertyValue('--widalt-preview').trim()==='1'))break;await p.waitForTimeout(500)}
    await p.waitForFunction(()=>window.__widaltPreview===true&&getComputedStyle(document.body).getPropertyValue('--widalt-preview').trim()==='1',null,{timeout:15000});
    assert.ok(hits.js>0&&hits.css>0);
    await p.locator('#motd').evaluate((e,html)=>{e.innerHTML=html},target.motd);
    await p.locator('.wid-compact-logo').evaluate(e=>e.decode());
    await verifyWidRuntime(p,spec,target);
    const previewNative=await inspectNativeControls(p);
    assert.ok(previewNative.nativeAudio===1&&previewNative.nativeControls>=5&&previewNative.legacyAudio<=baseline.legacyAudio&&previewNative.macros===1&&previewNative.embiggen===1&&!previewNative.legacyLoader);
    assert.deepEqual(await p.evaluate(()=>({native:document.querySelectorAll('#native-queue-current').length,old:document.querySelectorAll('#scroll-btn').length})),{native:1,old:0});
    assert.ok(same(await snap(),before),'Live settings changed during preview');
    console.log('WIDALT_PREVIEW verified; zero writes');
    await ctx.unrouteAll({behavior:'wait'});current=await connect();assert.ok(same(current,before));
    started=true;
    for(const field of ['externalcss','externaljs','motd'])if(current[field]!==target[field]){
     current=await save(current,field,target[field]);
     if(field==='motd')target.motd=current.motd;
    }
   }
   const final=await connect();assert.ok(same(final,target),'Final persisted mismatch');
   await p.locator('.wid-compact-logo').evaluate(e=>e.decode());
   await verifyWidRuntime(p,spec,target);
   const native=await inspectNativeControls(p);
   assert.ok(native.nativeAudio===1&&native.nativeControls>=5&&native.legacyAudio<=baseline.legacyAudio&&native.macros===1&&native.embiggen===1&&!native.legacyLoader);
   const scroll=await p.evaluate(()=>({native:document.querySelectorAll('#native-queue-current').length,old:document.querySelectorAll('#scroll-btn').length}));
   assert.deepEqual(scroll,{native:1,old:0});
   console.log('WID_THEME_RESULT '+JSON.stringify({channel:slug,status:'live-verified',previewRun:spec.preview,localJsBytes:final.js.length,localCssBytes:final.css.length,externaljs:final.externaljs,externalcss:final.externalcss,motdHash:hash(final.motd),native,scroll,fullyMigrated:native.legacyAudio===0}));
  }catch(e){
   failures++;console.error('WID_THEME_FAILURE '+slug+' '+String(e.message).slice(0,350));
   if(started&&before)try{
    let current=await connect();
    const allowedMotd=await equivalentMotd(current.motd,before.motd)||await equivalentMotd(current.motd,target.motd);
    assert.ok(auth(current)&&allowedMotd&&fields.filter(k=>k!=='motd').every(k=>current[k]===before[k]||current[k]===target[k]),'Unexpected concurrent settings change');
    for(const field of ['motd','externaljs','externalcss'])if(current[field]!==before[field])current=await save(current,field,before[field]);
    assert.ok(fields.filter(k=>k!=='motd').every(k=>current[k]===before[k])&&await equivalentMotd(current.motd,before.motd));console.log('WID_THEME_ROLLBACK '+slug+' verified');
   }catch(err){console.error('WID_THEME_ROLLBACK '+slug+' not confirmed: '+String(err.message).slice(0,180));throw Error('Stop after unconfirmed rollback')}
  }finally{await ctx.close()}
 }
}finally{await browser.close()}
if(failures)process.exitCode=1;
