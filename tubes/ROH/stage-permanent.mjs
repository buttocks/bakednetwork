import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import {requireRegisteredChannel} from '../bridge/registration-guard.mjs';
const dir='roh-permanent-reviewed';
const sharedUrl='https://buttocks.github.io/bakednetwork/tubes/shared/modules/embiggen-lifecycle-fix.js';
const shared=await fs.readFile('tubes/shared/modules/embiggen-lifecycle-fix.js','utf8');
const expectedJs='b90d574d750d43638d5e1d6e25555264ffcb283b509bd134a0bb82cef5d6f360';
const hash=s=>createHash('sha256').update(s).digest('hex');
const require=(condition,message)=>{if(!condition)throw Error(message)};
const entry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels.find(c=>c.slug.toLowerCase()==='roh');
require(entry?.adminVerified&&entry?.backupVerified,'ROH admin and backup records required');
function screen(text,kind){
 // Export only intended public-facing appearance code. Never export settings,
 // login information, full backups, or values flagged by the credential screen.
 const checks=[
  /(?:password|passphrase|client[_-]?secret|access[_-]?token|refresh[_-]?token|api[_-]?key|apikey|authorization|bearer|private[_-]?key|session[_-]?token|credential)\s*["']?\s*[:=]\s*["'][^"']{4,}/i,
  /https?:\/\/[^\s"'<>]+[?&](?:token|key|api[_-]?key|signature|password|auth|secret|sig)=/i,
  /https?:\/\/[^\s/@:]+:[^\s/@]+@/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:ghp_|github_pat_|AKIA|ASIA|xox[baprs]-|sk_live_|sk-proj-)[A-Za-z0-9_-]{12,}/,
  /(?:api\.giphy\.com|api\.tenor\.com)/i,
  /(?:document\.cookie|localStorage\.getItem\(\s*["'](?:auth|token|password)|sessionStorage\.getItem\(\s*["'](?:auth|token|password))/i
 ];
 const categories=['credential-assignment','credential-url-query','credential-url-userinfo','private-key-or-token-pattern','third-party-api-reference','browser-credential-access'];
 const flags=checks.map((r,i)=>r.test(text)?categories[i]:null).filter(Boolean);
 console.log('ROH_SOURCE_SCREEN '+JSON.stringify({kind,flags,pass:flags.length===0}));
 require(!flags.length,kind+' requires private review; no source exported');
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage();
const snapshot=()=>p.evaluate(()=>{
 const c=window.CHANNEL||{},u=window.CLIENT||{};
 return {name:c.name,account:u.name,rank:u.rank,logged:!!u.logged_in,connected:!!window.socket?.connected,js:c.js,css:c.css,motd:c.motd,externaljs:c.opts?.externaljs||'',externalcss:c.opts?.externalcss||'',base:document.baseURI};
});
async function connect(){
 for(let i=1;i<=3;i++)try{
  await p.goto('https://baked.live/tv/roh',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()==='roh'&&window.CLIENT?.rank>=3&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',null,{timeout:30000});
  await requireRegisteredChannel(p);
  for(let n=0;n<20;n++){const a=p.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500)}
  const s=await snapshot();require(s.connected&&s.logged&&s.account?.toLowerCase()==='buttocks'&&s.name?.toLowerCase()==='roh'&&s.rank>=3,'Unauthorized channel');return s;
 }catch(e){if(i===3||String(e.message).startsWith('Unregistered channel'))throw e;await p.waitForTimeout(1500)}
}
function rebase(css,base){
 const root=postcss.parse(css,{from:undefined});let rewrites=0;
 function resolve(raw){
  if(!raw||/^(?:data:|blob:|#|https?:\/\/)/i.test(raw))return raw;
  const u=new URL(raw,base);require(u.protocol==='https:','Non-HTTPS relative asset requires review');rewrites++;return u.href;
 }
 function urls(value){
  const ast=valueParser(value);ast.walk(n=>{
   if(n.type==='function'&&n.value.toLowerCase()==='url'){
    require(n.nodes.length===1&&['word','string'].includes(n.nodes[0].type),'Complex CSS URL requires review');
    n.nodes[0].value=resolve(n.nodes[0].value);
   }
  });return ast.toString();
 }
 root.walkDecls(d=>{d.value=urls(d.value)});
 root.walkAtRules(a=>{
  if(a.name.toLowerCase()==='import'){
   const ast=valueParser(a.params),first=ast.nodes.find(n=>n.type!=='space'&&n.type!=='comment');
   if(first?.type==='string'){first.value=resolve(first.value);a.params=ast.toString()}
   else a.params=urls(a.params);
  }else a.params=urls(a.params);
 });
 return {css:root.toString(),rewrites};
}
let phase='connect';
try{
 await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttocks');await f.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await f.locator('button[type="submit"]').click();
 const a=await connect(),b=await connect();
 require(['js','css','motd','externaljs','externalcss'].every(k=>a[k]===b[k]),'Concurrent settings change; no export');
 require(hash(a.js)===expectedJs,'Original JS changed from reviewed ROH baseline');
 require(a.css.trim()&&a.js.trim()&&a.externaljs===sharedUrl&&!a.externalcss,'Unexpected live asset configuration');
 console.log('ROH_PERMANENT_BASELINE '+JSON.stringify({jsBytes:Buffer.byteLength(a.js),cssBytes:Buffer.byteLength(a.css),jsHash:hash(a.js),cssHash:hash(a.css),motdHash:hash(a.motd),externaljs:a.externaljs,externalcss:a.externalcss}));
 phase='screen';
 const screened=[];
 for(const [kind,body] of [['JS',a.js],['CSS',a.css]]){try{screen(body,kind);screened.push(true)}catch{screened.push(false)}}
 require(screened.every(Boolean),'At least one source requires private review');
 const inlineSpecific=/document\.currentScript|import\.meta|CHANNEL\.(?:js|css)\b/.test(a.js);
 console.log('ROH_SOURCE_COMPATIBILITY '+JSON.stringify({inlineSpecific}));
 require(!inlineSpecific,'Inline-specific code requires review');
 new Function(a.js);new Function(shared);
 const existing=await p.request.get(sharedUrl,{timeout:15000,maxRedirects:0});
 require(existing.ok()&&hash(await existing.text())===hash(shared),'Shared fix differs from reviewed module');
 const rebased=rebase(a.css,a.base);
 const js=a.js+'\n;\n/* BEGIN SHARED EMBIGGEN FIX */\n'+shared+'\n/* END SHARED EMBIGGEN FIX */\n';
 screen(js,'Combined JS');screen(rebased.css,'Combined CSS');new Function(js);postcss.parse(rebased.css);
 phase='stage';
 await fs.mkdir(dir,{recursive:true});
 const manifest={schema:1,channel:'roh',sourceHashes:{js:hash(a.js),css:hash(a.css),motd:hash(a.motd)},before:{externaljs:a.externaljs,externalcss:a.externalcss},candidateHashes:{js:hash(js),css:hash(rebased.css)},cssUrlRewrites:rebased.rewrites,sharedFixHash:hash(shared),legacyLoaderObserved:await p.evaluate(()=>!!window.CLIENT?.modules),noLiveWrites:true};
 for(const [name,data] of Object.entries({'reviewed-original.js':a.js,'reviewed-original.css':a.css,'roh-live.js':js,'roh-live.css':rebased.css,'manifest.json':JSON.stringify(manifest,null,2)+'\n'}))await fs.writeFile(dir+'/'+name,data,{flag:'wx'});
 console.log('ROH_PERMANENT_STAGED '+JSON.stringify(manifest));
}catch(e){console.log('ROH_PERMANENT_BLOCKED '+JSON.stringify({phase,reason:phase==='screen'?'Source screening or compatibility check requires review':phase==='stage'?'Staging failed':'Live state or exact baseline verification failed'}));process.exitCode=1}
finally{await browser.close()}
