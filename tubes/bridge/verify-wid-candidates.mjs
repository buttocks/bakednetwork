import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {requireRegisteredChannel} from './registration-guard.mjs';
const specs=JSON.parse(await fs.readFile('tubes/WID/variant-review-plan.json','utf8'));
const hash=s=>createHash('sha256').update(String(s??'').replace(/\r\n/g,'\n').trim()).digest('hex');
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
 for(const spec of specs){
  const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await ctx.newPage();
  let result={channel:spec.slug,status:'blocked'},jsIntercepted=0,cssIntercepted=0;
  try{
   const js=await fs.readFile(spec.dir+'/native-only-candidate.js','utf8');
   const css=await fs.readFile(spec.dir+'/external-css-candidate.css','utf8');
   assert.equal(hash(await fs.readFile(spec.dir+'/reviewed-public-originals/channel.js','utf8')),spec.jsHash);
   assert.equal(hash(await fs.readFile(spec.dir+'/reviewed-public-originals/channel.css','utf8')),spec.cssHash);
   assert.equal(hash(css),spec.externalCssHash);
   new Function(js);assert.ok(!/sequencerLoader|CLIENT\.modules/.test(js));
   // Capture the actual server-transformed inline script in this isolated
   // browser. Stored CHANNEL.js is verified separately against the backup.
   const original=await fs.readFile(spec.dir+'/reviewed-public-originals/channel.js','utf8');
   const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
   await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const login=page.locator('form[action="/login"]').last();
   await login.locator('input[name="name"]').fill('buttocks');
   await login.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);
   await login.locator('button[type="submit"]').click();
   await page.goto('https://baked.live/tv/'+spec.slug,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),spec.slug,{timeout:30000});
   await page.waitForTimeout(1500);await requireRegisteredChannel(page);
   for(let i=0;i<40;i++){
    const a=page.getByRole('button',{name:'Allow',exact:true}).first();
    if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});
    if(await page.evaluate(()=>[...document.scripts].some(e=>!e.src&&e.textContent.includes('sequencerLoader')&&e.textContent.includes('navbar-autohide'))))break;
    await page.waitForTimeout(500);
   }
   const baseline=await page.evaluate(()=>({js:window.CHANNEL?.js,css:window.CHANNEL?.css,externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',inline:[...document.scripts].filter(e=>!e.src&&e.textContent.includes('sequencerLoader')&&e.textContent.includes('navbar-autohide')).map(e=>e.textContent)}));
   assert.equal(hash(baseline.js),spec.jsHash);assert.equal(hash(baseline.css),spec.cssHash);assert.equal(baseline.externaljs,'');assert.equal(baseline.externalcss,'');
   assert.equal(baseline.inline.length,1,'Expected exactly one transformed channel script');
   const transformed=norm(baseline.inline[0]);
   const knownTransformed={WIDALT:'ec9e733014ec3b40e41967b66c7eb530361f51c97259b0c941867e84e20ab050',WID2:'6e1287fa69f3f8bb061da4bab96733ec54d151c0597110290c0771384f7b8eaf',WID3:'b6108c46fd44ef2315f27a0dcf78d0db029a3471f84225c5710f15b3af813e4c'};
   assert.equal(hash(transformed),knownTransformed[spec.slug],'Transformed script changed since diagnosis');
   console.log('WID_TRANSFORMED_BASELINE '+JSON.stringify({channel:spec.slug,hash:hash(transformed),length:transformed.length}));
   const replacement=js+'\n;window.__widCandidateExecuted=true;';
   // Use exact matching, not global loader suppression or a broad pattern.
   await ctx.addInitScript(({original,transformed,replacement})=>{
    const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
    const replace=s=>{
     if(typeof s!=='string')return s;
     const n=norm(s);
     for(const expected of [transformed,original]){
      if(n.includes(expected)){window.__widInlineReplaced=(window.__widInlineReplaced||0)+1;return n.replace(expected,replacement);}
     }
     return s;
    };
    const oldEval=window.eval;window.eval=function(s){return oldEval.call(window,replace(s))};
    const F=window.Function;
    window.Function=new Proxy(F,{
     apply(t,self,args){if(args.length)args[args.length-1]=replace(args[args.length-1]);return Reflect.apply(t,self,args)},
     construct(t,args,nt){if(args.length)args[args.length-1]=replace(args[args.length-1]);return Reflect.construct(t,args,nt)}
    });
    for(const [proto,key] of [[HTMLScriptElement.prototype,'text'],[Node.prototype,'textContent'],[Element.prototype,'innerHTML']]){
     const d=Object.getOwnPropertyDescriptor(proto,key);
     if(d?.set&&d.configurable)Object.defineProperty(proto,key,{...d,set(value){return d.set.call(this,this.tagName==='SCRIPT'?replace(value):value)}});
    }
    function prepare(node){if(node?.tagName==='SCRIPT'&&!node.src&&node.textContent){const before=node.textContent,after=replace(before);if(after!==before)node.textContent=after}}
    for(const [proto,key] of [[Node.prototype,'appendChild'],[Node.prototype,'insertBefore'],[Node.prototype,'replaceChild'],[Element.prototype,'append'],[Element.prototype,'prepend']]){
     const fn=proto[key];if(typeof fn==='function')proto[key]=function(...args){prepare(args[0]);return fn.apply(this,args)};
    }
   },{original:norm(original),transformed,replacement});
   // Some channel scripts may be delivered as part of the initial HTML.
   await ctx.route(url=>url.hostname==='baked.live'&&url.pathname.toLowerCase()==='/tv/'+spec.slug.toLowerCase(),async route=>{
    if(route.request().resourceType()!=='document')return route.continue();
    const response=await route.fetch({timeout:30000});
    const body=await response.text();
    for(const expected of [transformed,norm(original)]){
     if(body.includes(expected)){jsIntercepted++;return route.fulfill({response,body:body.replace(expected,()=>replacement)});}
    }
    return route.fulfill({response});
   });
   await ctx.route('**/channel-loaders/**',async route=>{
    const u=new URL(route.request().url());
    if(u.hostname!=='baked.live'||!/\.(js|css)$/.test(u.pathname))return route.continue();
    try{
     const response=await route.fetch({timeout:15000});const body=await response.text(),digest=hash(body),n=norm(body),expected=norm(original);
     if(digest===spec.jsHash||n.includes(expected)||n.includes(transformed)){jsIntercepted++;return route.fulfill({response,contentType:'application/javascript',body:n.replace(n.includes(transformed)?transformed:expected,()=>replacement)})}
     if(digest===spec.cssHash){cssIntercepted++;return route.fulfill({response,contentType:'text/css',body:'body{--wid-candidate-css:1}\n'+css})}
     return route.fulfill({response});
    }catch{return route.continue()}
   });
   for(let attempt=1;attempt<=3;attempt++){
    try{
     await page.goto('https://baked.live/tv/'+spec.slug,{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(s=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===s.toLowerCase(),spec.slug,{timeout:30000});
     await page.waitForTimeout(1500);await requireRegisteredChannel(page);
     for(let i=0;i<40;i++){const a=page.getByRole('button',{name:'Allow',exact:true}).first();if(await a.isVisible().catch(()=>false))await a.click({timeout:3000}).catch(()=>{});if(await page.evaluate(()=>!!window.__widCandidateExecuted&&!!window[window.CHANNEL?.name]?.branding&&!!document.querySelector('#messagebuffer')))break;await page.waitForTimeout(750)}
     await page.waitForFunction(()=>!!window.__widCandidateExecuted&&!!window[window.CHANNEL?.name]?.branding,null,{timeout:15000});break;
    }catch(e){const diag=await page.evaluate(()=>({connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,legacy:!!window.CLIENT?.modules,branding:!!window[window.CHANNEL?.name]?.branding,inlineReplaced:window.__widInlineReplaced||0,candidate:!!window.__widCandidateExecuted,ignoreChannelJs:!!window.USEROPTS?.ignore_channeljs,scriptCount:document.scripts.length,wrapperSeen:window.__widWrapperSeen||0,delivery:[...document.scripts].filter(e=>e.src&&/channel-loader/i.test(e.src)).map(e=>new URL(e.src).pathname),inlineLoaderCount:[...document.scripts].filter(e=>!e.src&&e.textContent.includes('sequencerLoader')).length})).catch(()=>({}));console.log('WID_CONNECT '+JSON.stringify({channel:spec.slug,attempt,...diag}));if(attempt===3||String(e.message).startsWith('Unregistered channel'))throw e}
   }
   // If CSS is injected inline rather than fetched through a loader, preview the corrected
   // stylesheet locally; the original and corrected versions differ only by absolute URLs.
   if(!cssIntercepted){
    // The old stylesheets have a trailing TEST: token (WID3 also ends
    // inside a rule). Place the marker first, not after malformed EOF.
    const el=await page.addStyleTag({content:'body{--wid-candidate-css:1}\n'+css});
    const parsed=await el.evaluate(e=>{
     const rules=Array.from(e.sheet?.cssRules||[]);
     return {rules:rules.length,marker:rules.some(r=>r.style?.getPropertyValue('--wid-candidate-css')==='1'),spoiler:rules.some(r=>r.selectorText==='.spoiler:hover'&&r.style?.backgroundImage?.includes('https://baked.live/images/spoilers.png')),shuffle:rules.some(r=>r.selectorText==='#shuffleplaylist'&&r.style?.display==='none')};
    });
    console.log('WID_CSS_PARSED '+JSON.stringify({channel:spec.slug,...parsed}));
    assert.ok(parsed.rules>20&&parsed.marker&&parsed.spoiler&&parsed.shuffle,'Candidate stylesheet did not parse as expected');
   }
   await page.waitForFunction(()=>getComputedStyle(document.body).getPropertyValue('--wid-candidate-css').trim()==='1',null,{timeout:5000});
   const state=await page.evaluate(()=>({js:window.CHANNEL?.js,css:window.CHANNEL?.css,externaljs:window.CHANNEL?.opts?.externaljs||'',externalcss:window.CHANNEL?.opts?.externalcss||'',inlineReplaced:window.__widInlineReplaced||0,legacy:!!window.CLIENT?.modules,branding:!!window[window.CHANNEL?.name]?.branding,giphy:!!window.CLIENT?.giphy,scroll:!!document.querySelector('#scroll-btn')&&typeof window.scrollQueue==='function',chat:!!document.querySelector('#messagebuffer'),queue:!!document.querySelector('#queue'),cssApplied:getComputedStyle(document.body).getPropertyValue('--wid-candidate-css').trim()==='1'}));
   assert.equal(hash(state.js),spec.jsHash);assert.equal(hash(state.css),spec.cssHash);assert.equal(state.externaljs,'');assert.equal(state.externalcss,'');
   const {js:_,css:__,externaljs:___,externalcss:____,...safe}=state;
   result={...result,...safe,jsIntercepted,cssIntercepted,jsHash:hash(js),cssHash:hash(css)};
   assert.ok((jsIntercepted>0||safe.inlineReplaced>0)&&!safe.legacy&&safe.branding&&safe.giphy&&safe.scroll&&safe.chat&&safe.queue&&safe.cssApplied);
   result.status='verified';
  }catch(e){result.error=String(e.message||e).slice(0,180);result.jsIntercepted=jsIntercepted;result.cssIntercepted=cssIntercepted}
  finally{await ctx.close()}
  results.push(result);console.log('WID_NATIVE_RESULT '+JSON.stringify(result));
 }
}finally{await browser.close()}
if(results.some(x=>x.status!=='verified'))process.exitCode=1;
