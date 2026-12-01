import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {isUnregisteredChannel} from './registration-guard.mjs';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const done=new Set(['rdh','mtv','shoot','njpwalt','nwa-tna','grindhouse','beavisnbutthead']);
const requested=new Set((process.env.ROLLOUT_CHANNELS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean));
const targets=registry.filter(c=>!done.has(c.slug.toLowerCase())&&(!requested.size||requested.has(c.slug.toLowerCase()))).sort((a,b)=>Number(b.slug==='beavisnbutthead')-Number(a.slug==='beavisnbutthead'));
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const known=new Map();
for(const path of execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(p=>p.startsWith('tubes/')&&/\.(js|css)$/i.test(p))){
 const source=await fs.readFile(path,'utf8');if(source.length<2000000&&!known.has(hash(source)))known.set(hash(source),{source,path});
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const root='reviewed-public-rollout-sources';await fs.mkdir(root,{recursive:true});
const findings=[];
function screen(s,kind){
 if(/(?:password|passphrase|client[_-]?secret|access[_-]?token|refresh[_-]?token|api[_-]?key|authorization|bearer|private[_-]?key|session[_-]?token)\s*["']?\s*[:=]\s*["'][^"']{6,}/i.test(s)||/https?:\/\/[^\s"'<>]+[?&](?:token|key|signature|password|auth|secret|sig)=/i.test(s)||/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:ghp_|github_pat_|AKIA|xox[baprs]-)[A-Za-z0-9_]{12,}/.test(s))return 'credential-like literal';
 if(kind==='js'){try{new Function(s)}catch{return 'syntax review needed'}if(/document\.currentScript|import\.meta|CHANNEL\.js\b|CHANNEL\.css\b/.test(s))return 'inline-context dependency';}
 if(kind==='css')for(const m of s.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)){if(m[2].trim()&&!/^(?:https?:\/\/|\/\/|data:|#)/i.test(m[2].trim()))return 'relative CSS URL';}
 return null;
}
async function open(p,slug,account){
 for(let attempt=1;attempt<=3;attempt++){
  try{
   await p.goto('https://baked.live/tv/'+encodeURIComponent(slug),{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(({slug,account})=>window.socket?.connected&&window.CHANNEL?.name?.toLowerCase()===slug.toLowerCase()&&(account?window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()===account:!window.CLIENT?.logged_in),{slug,account},{timeout:30000});
   await p.waitForFunction(()=>typeof window.CHANNEL?.css==='string'&&typeof window.CHANNEL?.js==='string',null,{timeout:10000}).catch(()=>{});
   return;
  }catch(e){if(attempt===3)throw e}
 }
}
async function capture(p){
 return p.evaluate(()=>({js:window.CHANNEL?.js||'',css:window.CHANNEL?.css||'',externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',rank:Number(window.CLIENT?.rank||0),logged:!!window.CLIENT?.logged_in,styles:[...document.querySelectorAll('style')].map(e=>e.textContent),scripts:[...document.querySelectorAll('script:not([src])')].map(e=>e.textContent)}));
}
try{
 for(const c of targets){
  let row={channel:c.slug,directory:c.directory,status:'unverified'};
  const admin=await browser.newContext(),guest=await browser.newContext();
  try{
   const p=await admin.newPage();await p.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const f=p.locator('form[action="/login"]').last();await f.locator('input[name="name"]').fill('buttman-gpt');await f.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);await f.locator('button[type="submit"]').click();
   await open(p,c.slug,'buttman-gpt');await p.waitForTimeout(1800);
   if(await isUnregisteredChannel(p)){row.status='unregistered-skip';findings.push(row);console.log('ROLLOUT_SOURCE '+JSON.stringify(row));continue;}
   const a=await capture(p);if(a.rank<3)throw Error('Read account not authorized');
   row.adminVerified=true;row.local={js:{bytes:a.js.length,sha256:hash(a.js)},css:{bytes:a.css.length,sha256:hash(a.css)}};
   row.external={js:!!a.externaljs,css:!!a.externalcss};
   const g=await guest.newPage();const responseBodies=[];
   g.on('response',async r=>{try{const u=new URL(r.url());if(u.hostname==='baked.live'&&/^\/(?:js|css)\/channel-loaders\/[a-f0-9]{64}\.(js|css)$/.test(u.pathname)&&r.ok()){const s=await r.text();if(s.length<2000000)responseBodies.push(s)}}catch{}});
   let visitor={js:'',css:'',scripts:[],styles:[],logged:false};
   try{
    await open(g,c.slug,null);
    for(let i=0;i<16;i++){
     const allow=g.getByRole('button',{name:'Allow',exact:true}).first();
     if(await allow.isVisible().catch(()=>false))await allow.click({timeout:3000}).catch(()=>{});
     visitor=await capture(g);
     if(['js','css'].every(k=>!a[k].trim()||known.has(hash(a[k]))||[visitor[k],...visitor.scripts,...visitor.styles,...responseBodies].some(s=>hash(s)===hash(a[k]))))break;
     await g.waitForTimeout(750);
    }
   }catch{}
   row.sources={};
   for(const k of ['js','css']){
    if(!a[k].trim()){row.sources[k]={status:'empty'};continue}
    const h=hash(a[k]),existing=known.get(h);
    if(existing){row.sources[k]={status:'exact-git-match',path:existing.path,sha256:h};continue}
    const publicSource=!visitor.logged&&[visitor[k],...visitor.scripts,...visitor.styles,...responseBodies].find(s=>hash(s)===h);
    if(typeof publicSource!=='string'){row.sources[k]={status:'no-verifiable-public-copy'};continue}
    const issue=screen(publicSource,k);
    if(issue){
     row.sources[k]={status:'review-required',reason:issue};
     // Relative URLs are a compatibility issue, not a credential finding.
     // Keep exact visitor-delivered CSS in a review-only artifact, never deploy it directly.
     if(k==='css'&&issue==='relative CSS URL'&&process.env.ROLLOUT_RELATIVE_CSS_REVIEW==='1'){
      const d=root+'/'+c.slug;await fs.mkdir(d,{recursive:true});await fs.writeFile(d+'/channel-relative-review.css',publicSource);
      row.sources[k].sha256=h;
      row.sources[k].baseURI=await g.evaluate(()=>document.baseURI);
      row.sources[k].reviewArtifact=true;
     }
     continue
    }
    const d=root+'/'+c.slug;await fs.mkdir(d,{recursive:true});await fs.writeFile(d+'/channel.'+k,publicSource);
    row.sources[k]={status:'public-visitor-copy',sha256:h};
   }
   row.status=Object.values(row.sources).every(v=>['empty','exact-git-match','public-visitor-copy'].includes(v.status))?'originals-recovered':'review-needed';
  }catch{row.status='connection-or-verification-failed'}
  finally{await admin.close();await guest.close()}
  findings.push(row);console.log('ROLLOUT_SOURCE '+JSON.stringify(row));
 }
 await fs.writeFile(root+'/manifest.json',JSON.stringify(findings,null,2)+'\n');
}finally{await browser.close()}
