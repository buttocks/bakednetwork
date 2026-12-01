import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const eligible=new Set(['ajpw','boxing','ddt','DG','DGalt','indies','joshi','joshi2','NJPW','NJPWALT','puro','roh']);
const hash=s=>createHash('sha256').update(String(s).replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const findings=[];
const expected={"ajpw":{"js":"15e6a0f97165f532e53d2e945521e1b86a7bc0a461016e2121cbb627c1d6737f","css":"7cd3d8d1735d2bb6e27b1ac0f0ffb23976a56ab4fafae852634ac5cca1959bac"},"boxing":{"js":"83a1ddc02d8310280c820eb5469d82387d4117e44b41116ac0d53505b5c1213a","css":"d65e1a75c140fad338beb5fd91c55128f7fea47870fe5f8d40a56b5f77b4c4dd"},"ddt":{"js":"5da6a8d6b39da8c97dd3c7937ee09d438a7000b42e5953d9b4473c5ad3e8a61f","css":"3560aca9834c3cbfe1198c6bf28515681b1781a27b08afb77de0fb5fa53c5f5b"},"DG":{"js":"7ec43405bfae6758fd308845899a427d3577357ca5c3395ac5faea82eece4536","css":"da175d0fd20de430557124c144af314dc2d65c0eadc586dc2414c6ce4c762fe6"},"DGalt":{"js":"7ec43405bfae6758fd308845899a427d3577357ca5c3395ac5faea82eece4536","css":"d79fce5767a2ea29e47897c57c7146b7a780a11a58d3f32bb4317c675cd9d0c4"},"indies":{"js":"b60c7c7626efff721ca82da4535eefd37ed66343fe4415ef1cdc4e987b3675b7","css":"54b0ef87a3f636ffd716b29b9e9cf01b4f475f44e4b1104bb75bf803ae4b07d1"},"joshi":{"js":"0f109930b177106289315994f7483e8ab74ab03e16b5a2c18df6d0b393769eef","css":"315adfbef8932d67a447b0218ae49f6be96049395e02fe8609c0ee0b1e3d7b40"},"joshi2":{"js":"ea37b3a6fd4b97b8fc7dd1896617cf006bc4021373884baa5c20f17389d02434","css":"581319cf07bd103fb6aca0dd825ce7d159a944b18b3ce6d090095b0b4b7d8ce4"},"MTV":{"js":"f8119240b328f62ef357acc27f6255cae47977fb8fbb4c62f1f8fd3a03a2a1c0","css":"6641ada2e3e39a7921644f467eaca47741aead55271242594c0cb4fb52bff227"},"NJPW":{"js":"32086deda221e9aaaa4b80a54c583974fc42596f77f02ef68687b2497b00d4df","css":"7a5cdaaebcaeb9639b830d30739decd2f35cb73dbb0a55b91f3b0bacd00b14f8"},"NJPWALT":{"js":"7f0fd82634096400cebd6d8db6c2e733eaa4dea4c3a99b96d6b4f39a6fa2d59e","css":"7a5cdaaebcaeb9639b830d30739decd2f35cb73dbb0a55b91f3b0bacd00b14f8"},"NWA-TNA":{"js":"c467498ce7d231139cbff182735de9d3a4da134a09b27d92a6c787e99e9c596b","css":"10dbb9dd901fc40dcc85af9befeee76370b1ca0f1e7ee0d133e3c14ab1224869"},"puro":{"js":"301432b2cba2eb6e34220a16f385cc390847e0bdba1e982c427e127dcd63a8f7","css":"c54008e07b6d85543b3f1d4cded7f3a03ea023aedce6b1f69b0b1e57e10e5ed5"},"roh":{"js":"b90d574d750d43638d5e1d6e25555264ffcb283b509bd134a0bb82cef5d6f360","css":"bd7be2456d31cd94e72d955b80744f8665ce267556e62f1deb96594e0463055f"},"shoot":{"js":"7b87ec98f98163479591ca6cacc9f155a7b5139eaab260d931d625bd671e3fe4","css":"66c27e3d8d5aac966bb5ff1b4e0a8b7ffd03bd59cecb3ef2c1aad4fc92ca204a"}};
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
  const context=await browser.newContext();
  const page=await context.newPage();
  try{
   // Anonymous visitor only. Never extract authenticated settings or credentials.
   let s={js:'',css:'',loggedIn:false,externaljs:'',externalcss:''};
   const e=expected[c.slug];
   for(let attempt=1;attempt<=4;attempt++){
    try{
     await page.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(slug=>window.socket?.connected&&window.CHANNEL?.name?.toLowerCase()===slug.toLowerCase(),c.slug,{timeout:30000});
     const allow=page.getByRole('button',{name:'Allow',exact:true});
     if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
     await page.waitForFunction(()=>typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string'&&window.CHANNEL.js.length>0&&window.CHANNEL.css.length>0,null,{timeout:15000}).catch(()=>{});
     s=await page.evaluate(()=>({loggedIn:!!window.CLIENT?.logged_in,js:window.CHANNEL?.js||'',css:window.CHANNEL?.css||'',externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',styles:[...document.querySelectorAll('style')].map(e=>e.textContent),scripts:[...document.querySelectorAll('script:not([src])')].map(e=>e.textContent)}));
     if(e){s.js=[s.js,...s.scripts].find(x=>hash(x)===e.js)||s.js;s.css=[s.css,...s.styles].find(x=>hash(x)===e.css)||s.css;}
     if(s.loggedIn||s.externaljs||s.externalcss||(e&&hash(s.js)===e.js&&hash(s.css)===e.css))break;
    }catch{}
    await page.waitForTimeout(1000*attempt);
   }
   result.observation={jsBytes:s.js.length,cssBytes:s.css.length,hasExternalJs:!!s.externaljs,hasExternalCss:!!s.externalcss,loggedIn:s.loggedIn};
   if(s.loggedIn||s.externaljs||s.externalcss||!s.js.trim()||!s.css.trim())result.status='not eligible for simple migration';
   else if(!e||hash(s.js)!==e.js||hash(s.css)!==e.css){result.status='authenticated baseline mismatch'}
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
  }catch{result.status='visitor-source-unavailable'}finally{await context.close()}
  findings.push(result);console.log('PUBLIC_CANDIDATE '+JSON.stringify(result));
 }
 await fs.mkdir('public-tube-candidates',{recursive:true});
 await fs.writeFile('public-tube-candidates/manifest.json',JSON.stringify(findings,null,2));
}finally{await browser.close()}
