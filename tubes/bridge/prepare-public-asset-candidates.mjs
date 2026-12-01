import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const eligible=new Set(['ajpw','boxing','ddt','DG','DGalt','indies','joshi','joshi2','MTV','NJPW','NJPWALT','NWA-TNA','puro','roh','shoot']);
const hash=s=>createHash('sha256').update(String(s).replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext();
const page=await context.newPage();
const findings=[];
function review(js,css){
 if(/(?:password|passphrase|client[_-]?secret|access[_-]?token|refresh[_-]?token|api[_-]?key|authorization|bearer|private[_-]?key|session[_-]?token)\s*["']?\s*[:=]\s*["'][^"']{6,}/i.test(js+css))return 'credential-like literal';
 if(/https?:\/\/[^\s"'<>]+[?&](?:token|key|signature|password|auth|secret|sig)=/i.test(js+css))return 'credential-like URL';
 if(/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:ghp_|github_pat_|AKIA|xox[baprs]-)[A-Za-z0-9_]{12,}/.test(js+css))return 'credential-like token';
 if(/document\.currentScript|import\.meta|CHANNEL\.js\b|CHANNEL\.css\b/.test(js))return 'inline-context dependency';
 for(const match of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)){
  const u=match[2].trim();
  if(u&&!/^(?:https?:\/\/|\/\/|data:|#)/i.test(u))return 'relative CSS URL';
 }
 if(/@import\s+["'](?!https?:\/\/|\/\/)/i.test(css))return 'relative CSS import';
 try{new Function(js)}catch{return 'JS syntax review required'}
 return null
}
try{
 for(const c of registry.filter(c=>eligible.has(c.slug)&&c.backupVerified&&c.adminVerified)){
  let result={channel:c.slug,directory:c.directory};
  try{
   // Anonymous visitor only. Never extract authenticated settings or credentials.
   await page.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(slug=>window.socket?.connected&&window.CHANNEL?.name?.toLowerCase()===slug.toLowerCase()&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',c.slug,{timeout:25000});
   const s=await page.evaluate(()=>({loggedIn:!!window.CLIENT?.logged_in,js:window.CHANNEL.js,css:window.CHANNEL.css,externaljs:window.CHANNEL.opts?.externaljs||'',externalcss:window.CHANNEL.opts?.externalcss||''}));
   if(s.loggedIn||s.externaljs||s.externalcss||!s.js.trim()||!s.css.trim())result.status='not eligible for simple migration';
   else{
    const reason=review(s.js,s.css);
    if(reason){result.status='review-required';result.reason=reason}
    else{
     result.status='public-source-candidate';result.hashes={js:hash(s.js),css:hash(s.css)};
     // These are visitor-delivered public sources, not full admin backups.
     const dir='public-tube-candidates/'+c.slug;await fs.mkdir(dir,{recursive:true});
     await fs.writeFile(dir+'/channel.js',s.js,'utf8');await fs.writeFile(dir+'/channel.css',s.css,'utf8');
    }
   }
  }catch{result.status='visitor-source-unavailable'}
  findings.push(result);console.log('PUBLIC_CANDIDATE '+JSON.stringify(result));
 }
 await fs.mkdir('public-tube-candidates',{recursive:true});
 await fs.writeFile('public-tube-candidates/manifest.json',JSON.stringify(findings,null,2));
}finally{await browser.close()}
