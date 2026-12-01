import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const key=process.env.RDH_GIPHY_API_KEY;
const password=process.env.RDH_OWNER_PASSWORD;
const check=(condition,message)=>{if(!condition)throw Error(message)};
check(key&&/^[A-Za-z0-9_-]{16,100}$/.test(key),'RDH_GIPHY_API_KEY missing or invalid');
check(password,'RDH_OWNER_PASSWORD missing');
const variants=await Promise.all([
 ['1.8-giphy','4588a8e054ed6f1fa4719df4fb684d388aa2f413','502c8a36c46556f84f7d9a6bf8a3060671a10ea0'],
 ['1.8.4','8e877fbfca04487b1b55cb84722b3fe7f26beb01','f94eb402ca33f8730b4b7840237dcd678be849f7'],
 ['1.8-consolidated','90f37406bdb136ec7316349db19bb23df12c2bd6','5e1e8f28de179cf2f2030ef9f445eeb39ffe10fe']
].map(async ([v,oldCommit,newCommit])=>{
 const file='tubes/RDH/rdh-custom-only-v'+v;
 const old=await readFile(file+'.js','utf8'), next=await readFile(file+'-key-config.js','utf8');
 new Function(next);
 return {old,next,oldUrl:'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@'+oldCommit+'/'+file+'.js',newUrl:'https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@'+newCommit+'/'+file+'-key-config.js',version:v+'-key-config'};
}));
const normalize=s=>s.replace(/\r\n/g,'\n').trim();
const matches=(a,b)=>normalize(a).includes(normalize(b));
const start='/* RDH GIPHY channel key */',end='/* END RDH GIPHY channel key */';
function prefix(js){
 if(js.includes(start)||js.includes(end)){
  check(js.startsWith(start)&&js.split(start).length===2&&js.split(end).length===2&&js.indexOf(end)>0,'Unexpected key marker');
  js=js.slice(js.indexOf(end)+end.length).replace(/^\r?\n/,'');
 }
 return start+'\nwindow.__rdhGiphyChannelKey = '+JSON.stringify(key)+';\n'+end+'\n'+js;
}
function inline(js){
 const a=' // Optional shared GIPHY module;',b=' }catch(e){console.error("[RDH] Giphy",e)}';
 const i=js.indexOf(a),j=js.indexOf(b,i);
 check(i>=0&&j>i&&js.split(a).length===2,'Unrecognized inline GIPHY block');
 const block=js.slice(i,j+b.length);
 const mask=s=>s.replace(/apiKey:\s*"[A-Za-z0-9_-]+"/g,'apiKey:"KEY"');
 check(variants.some(v=>mask(v.old).includes(mask(block)))&&[...block.matchAll(/apiKey:\s*"[A-Za-z0-9_-]+"/g)].length===1,'Unreviewed inline block');
 return js.slice(0,i)+block.replace(/apiKey:\s*"[A-Za-z0-9_-]+"/,'apiKey: '+JSON.stringify(key))+js.slice(j+b.length);
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const state=()=>page.evaluate(()=>({
 channel:window.CHANNEL?.name,user:window.CLIENT?.name,rank:window.CLIENT?.rank,
 connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,
 externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',
 js:window.CHANNEL?.js,css:window.CHANNEL?.css,motd:window.CHANNEL?.motd,
 version:window.__rdhCustomOnly?.version||null,
 loaded:!!window.CLIENT?.giphySearchModuleLoaded,
 ignored:!!window.USEROPTS?.ignore_channeljs,
 configured:!!window[window.CHANNEL?.name]?.giphy?.apiKey
}));
const auth=s=>s.connected&&s.loggedIn&&Number(s.rank)>=3&&s.channel?.toLowerCase()==='rdh'&&s.user?.toLowerCase()==='buttocks';
const stable=(a,b)=>a.css===b.css&&a.motd===b.motd&&a.externalcss===b.externalcss;
async function ready(){
 await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CHANNEL?.name?.toLowerCase()==='rdh'&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',null,{timeout:45000});
 await page.waitForTimeout(3000);
 const allow=page.getByRole('button',{name:'Allow',exact:true});
 if(await allow.count()===1&&await allow.isVisible())await allow.click();
 check(auth(await state()),'RDH owner login not verified');
}
function externalUrl(s){
 if(/^\/js\/channel-loaders\/[a-f0-9]{64}\.js$/.test(s))return 'https://baked.live'+s;
 if(/^https:\/\/cdn\.jsdelivr\.net\/gh\/buttocks\/bakednetwork@[0-9a-f]{40}\/tubes\/RDH\/rdh-custom-only-v1\.8(?:\.[34]|-giphy|-consolidated)(?:-key-config)?\.js$/.test(s))return s;
 throw Error('Unknown external source');
}
async function code(url){
 const r=await page.request.get(url,{timeout:25000});
 try{check(r.ok(),'Pinned source unavailable');return await r.text()}finally{await r.dispose()}
}
async function save(before,field,value){
 check(auth(before),'Not authorized');
 await page.evaluate(({before,field,value})=>{
  const c=window.CHANNEL||{},o=c.opts||{},u=window.CLIENT||{};
  if(!window.socket?.connected||!u.logged_in||Number(u.rank)<3||u.name?.toLowerCase()!=='buttocks'||c.name?.toLowerCase()!=='rdh'||c.js!==before.js||c.css!==before.css||c.motd!==before.motd||(o.externaljs||'')!==before.externaljs||(o.externalcss||'')!==before.externalcss)throw Error('Concurrent channel settings change');
  window.__rdhKeyRejected=false;
  window.socket.once('validationError',()=>{window.__rdhKeyRejected=true});
  if(field==='js')window.socket.emit('setChannelJS',{js:value});
  else window.socket.emit('setOptions',{externaljs:value});
 },{before,field,value});
 await page.waitForTimeout(1500);
 check(!await page.evaluate(()=>window.__rdhKeyRejected),'Settings rejected');
 await page.reload({waitUntil:'domcontentloaded',timeout:45000});await ready();
 const after=await state();
 check(stable(after,before),'Unrelated settings changed');
 if(field==='js')check(after.js===value&&after.externaljs===before.externaljs,'Inline save not verified');
 else check(after.js===before.js,'External save changed inline JS');
 return after;
}
let initial,current,newInline,variant,externalAttempt=false,inlineAttempt=false,previousUrl,previousCode,stage='login';
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=page.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill('buttocks');
 await form.locator('input[name="password"]').fill(password);
 await form.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 await page.goto('https://baked.live/tv/rdh',{waitUntil:'domcontentloaded',timeout:45000});await ready();
 initial=current=await state();
 console.log('RDH baseline '+JSON.stringify({external:!!initial.externaljs,version:initial.version,loaded:initial.loaded,ignored:initial.ignored,configured:initial.configured}));
 stage='GIPHY API preflight';
 const result=await page.evaluate(async k=>{
  try{
   const u=new URL('https://api.giphy.com/v1/gifs/search');
   u.search=new URLSearchParams({api_key:k,q:'taco',limit:'1',rating:'r'});
   const r=await fetch(u,{signal:AbortSignal.timeout(20000)});
   if(!r.ok)return {ok:false,status:r.status};
   const j=await r.json();return {ok:Array.isArray(j.data)&&j.data.length>0,status:r.status};
  }catch{return {ok:false,status:0}}
 },key);
 console.log('GIPHY preflight HTTP '+result.status+'; usable result: '+result.ok);
 check(result.ok,'Replacement key failed preflight');
 stage='baseline verification';
 if(initial.externaljs){
  const live=await code(externalUrl(initial.externaljs));
  variant=variants.find(v=>matches(live,v.old)||matches(live,v.next));
  check(variant,'Unrecognized live external source');
  const already=matches(live,variant.next);
  previousUrl=already?variant.newUrl:variant.oldUrl;previousCode=already?variant.next:variant.old;
  check(matches(await code(previousUrl),previousCode),'Rollback source mismatch');
  check(matches(await code(variant.newUrl),variant.next),'New source mismatch');
  newInline=prefix(initial.js);
 }else newInline=inline(initial.js);
 new Function(newInline);
 stage='inline settings save';
 if(newInline!==initial.js){inlineAttempt=true;current=await save(current,'js',newInline)}
 if(variant&&!matches(await code(externalUrl(current.externaljs)),variant.next)){
  stage='external settings save';externalAttempt=true;
  current=await save(current,'externaljs',variant.newUrl);
  check(matches(await code(externalUrl(current.externaljs)),variant.next),'External save not verified');
 }
 stage='runtime verification';
 let runtimeVerified=false;
 try{
  await page.waitForFunction(k=>window.CLIENT?.giphySearchModuleLoaded&&window[window.CHANNEL?.name]?.giphy?.apiKey===k,key,{timeout:35000});
  runtimeVerified=true;
 }catch{
  const observation=await state();
  console.log('RDH runtime '+JSON.stringify({version:observation.version,loaded:observation.loaded,ignored:observation.ignored,configured:observation.configured}));
  // Only defer runtime verification if neither the original nor updated channel
  // scripts executed in this isolated visitor browser. A partial startup is a failure.
  check(!initial.version&&!initial.loaded&&!initial.configured&&!observation.version&&!observation.loaded&&!observation.configured,'Channel runtime mismatch');
 }
 const final=await state();
 check(auth(final)&&stable(final,initial)&&final.js===newInline,'Final settings not verified');
 if(variant){
  check(matches(await code(externalUrl(final.externaljs)),variant.next),'Final external source mismatch');
  if(runtimeVerified)check(final.version===variant.version,'Wrong RDH runtime version');
 }
 console.log(runtimeVerified?'RDH GIPHY key rotated; API and live configuration verified. No chat or playlist writes.':'RDH settings saved and API validated; visitor runtime unverified. Test from an enabled RDH browser.');
}catch{
 console.error('RDH GIPHY rotation failed during '+stage+'.');
 try{
  if(initial&&(externalAttempt||inlineAttempt)){
   let now=await state();check(auth(now)&&stable(now,initial),'Rollback unsafe');
   if(externalAttempt){
    const live=await code(externalUrl(now.externaljs));
    if(matches(live,variant.next)){check(now.js===newInline,'Rollback inline mismatch');now=await save(now,'externaljs',previousUrl)}
    else check(matches(live,previousCode),'Rollback external mismatch');
   }
   if(inlineAttempt&&now.js===newInline)now=await save(now,'js',initial.js);
   check(now.js===initial.js&&stable(now,initial),'Rollback not verified');
   if(variant)check(matches(await code(externalUrl(now.externaljs)),previousCode),'Rollback source not verified');
   console.log('Prior channel settings restored.');
  }
 }catch{console.error('Rollback not confirmed; review channel settings manually.')}
 process.exitCode=1;
}finally{await browser.close()}
