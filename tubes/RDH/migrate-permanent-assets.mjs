import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const root='tubes/RDH/';
const host='https://buttocks.github.io/bakednetwork/'+root;
const target={externaljs:host+'rdh-live.js',externalcss:host+'rdh-live.css',js:'',css:''};
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const normalize=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const js=await readFile(root+'rdh-live.js','utf8'),css=await readFile(root+'rdh-live.css','utf8');
new Function(js);
check(js.includes('__rdhPlaylistMetaFix')&&js.includes('1.8.6-external-only'),'Unexpected JS source');
check(css.includes('RDH v1.8.2'),'Unexpected CSS source');
const knownJs=await Promise.all(['rdh-custom-only-v1.8-giphy.js','rdh-custom-only-v1.8-giphy-key-config.js','rdh-custom-only-v1.8.4.js','rdh-custom-only-v1.8.4-key-config.js','rdh-custom-only-v1.8-consolidated.js','rdh-custom-only-v1.8-consolidated-key-config.js','rdh-custom-only-v1.8.5-playlist-fix.js','rdh-custom-only-v1.8.6-external-only.js','rdh-live.js'].map(f=>readFile(root+f,'utf8')));
const knownCss=await Promise.all(['rdh-neon.css','rdh-neon-consolidated-v1.8.2.css','rdh-live.css'].map(f=>readFile(root+f,'utf8')));
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
let before,expected,stage='preflight',changed=false;
const snapshot=()=>page.evaluate(()=>{const c=window.CHANNEL||{},u=window.CLIENT||{};return {channel:c.name,user:u.name,rank:u.rank,connected:!!window.socket?.connected,loggedIn:!!u.logged_in,externaljs:c.opts?.externaljs||'',externalcss:c.opts?.externalcss||'',js:c.js,css:c.css,motd:JSON.stringify(c.motd??null),version:window.__rdhCustomOnly?.version||null,patch:!!window.__rdhPlaylistMetaFix}});
const auth=s=>s.connected&&s.loggedIn&&Number(s.rank)>=3&&s.channel?.toLowerCase()==='rdh'&&s.user?.toLowerCase()==='buttocks';
const fields=['externaljs','externalcss','js','css'];
const same=(a,b)=>fields.every(k=>a[k]===b[k])&&a.motd===b.motd;
async function ready(){await page.waitForFunction(()=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CHANNEL?.name?.toLowerCase()==='rdh'&&typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',null,{timeout:45000});await page.waitForTimeout(1500);const allow=page.getByRole('button',{name:'Allow',exact:true});if(await allow.count()===1&&await allow.isVisible())await allow.click();check(auth(await snapshot()),'RDH owner not verified')}
async function reload(){await page.reload({waitUntil:'domcontentloaded',timeout:45000});await ready();return snapshot()}
async function code(raw){const u=new URL(raw,'https://baked.live');check(u.protocol==='https:'&&(['buttocks.github.io','cdn.jsdelivr.net','baked.live'].includes(u.hostname)),'Unknown external asset host');check(u.hostname==='baked.live'?/^\/js\/channel-loaders\/[a-f0-9]+\.js$|^\/css\/channel-loaders\/[a-f0-9]+\.css$/.test(u.pathname):(u.hostname==='cdn.jsdelivr.net'?/^\/gh\/buttocks\/bakednetwork(?:@[A-Za-z0-9._-]+)?\/tubes\/RDH\/[A-Za-z0-9._-]+\.(?:js|css)$/.test(u.pathname):/^\/bakednetwork\/tubes\/RDH\/[A-Za-z0-9._-]+\.(?:js|css)$/.test(u.pathname)),'Unknown external asset path');const r=await page.request.get(u.href,{timeout:25000});try{check(r.ok(),'External source unavailable');return await r.text()}finally{await r.dispose()}}
async function save(from,field,value){
 const to={...from,[field]:value};
 await page.evaluate(({from,field,value})=>{const c=window.CHANNEL||{},u=window.CLIENT||{},o=c.opts||{};if(!window.socket?.connected||!u.logged_in||Number(u.rank)<3||u.name?.toLowerCase()!=='buttocks'||c.name?.toLowerCase()!=='rdh'||c.js!==from.js||c.css!==from.css||JSON.stringify(c.motd??null)!==from.motd||(o.externaljs||'')!==from.externaljs||(o.externalcss||'')!==from.externalcss)throw Error('Concurrent settings change');if(field==='js')window.socket.emit('setChannelJS',{js:value});else if(field==='css')window.socket.emit('setChannelCSS',{css:value});else window.socket.emit('setOptions',{[field]:value});},{from,field,value});
 await page.waitForTimeout(1800);
 const after=await reload();check(auth(after)&&same(after,to),'Persisted setting mismatch for '+field);return after
}
try{
 // Require the actual stable URLs to serve the exact reviewed source before any setting change.
 check(normalize(await code(target.externaljs))===normalize(js),'Stable JS not yet published');
 check(normalize(await code(target.externalcss))===normalize(css),'Stable CSS not yet published');
 stage='owner login';check(process.env.RDH_OWNER_PASSWORD,'Missing RDH owner credential');
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});const form=page.locator('form[action="/login"]').last();await form.locator('input[name="name"]').fill('buttocks');await form.locator('input[name="password"]').fill(process.env.RDH_OWNER_PASSWORD);await form.locator('button[type="submit"]').click();await page.waitForLoadState('domcontentloaded');await page.goto('https://baked.live/tv/rdh',{waitUntil:'domcontentloaded',timeout:45000});await ready();before=expected=await snapshot();
 stage='baseline';check(!before.js.trim()||/^\/\* RDH GIPHY channel key \*\/\s*window\.__rdhGiphyChannelKey = "[A-Za-z0-9_-]{16,100}";\s*\/\* END RDH GIPHY channel key \*\/$/.test(before.js.trim()),'Unreviewed local JS; stop without changes');
 if(before.js.trim()){const key=before.js.match(/"([A-Za-z0-9_-]{16,100})"/)[1];check(js.includes('apiKey:'+JSON.stringify(key)),'External GIPHY configuration differs');}
 check(!before.css.trim()||normalize(css).includes(normalize(before.css)),'Unreviewed local CSS; stop without changes');
 if(before.externaljs){const s=normalize(await code(before.externaljs));check(knownJs.some(k=>s.includes(normalize(k))),'Unreviewed external JS; stop without changes')}
 if(before.externalcss){const s=normalize(await code(before.externalcss));check(knownCss.some(k=>s.includes(normalize(k))),'Unreviewed external CSS; stop without changes')}
 await mkdir('rdh-private-migration-backup',{recursive:true});await writeFile('rdh-private-migration-backup/settings.json',JSON.stringify(before,null,2),{mode:0o600});
 stage='settings save';
 for(const field of fields){if(expected[field]===target[field])continue;const prev=expected;expected={...prev,[field]:target[field]};changed=true;expected=await save(prev,field,target[field]);}
 stage='final verify';const final=await reload();check(same(final,{...before,...target}),'Final settings mismatch');
 let runtime=false;try{await page.waitForFunction(()=>window.__rdhCustomOnly?.version==='1.8.6-external-only'&&!!window.__rdhPlaylistMetaFix,null,{timeout:20000});runtime=true}catch{}
 console.log('RDH permanent URLs and empty local editors independently verified; browser runtime '+(runtime?'verified':'unverified')+'. No playlist writes.');
}catch(err){
 console.error('RDH migration stopped at '+stage+': '+err.message);
 if(changed&&before){try{let now=await reload();check(auth(now)&&now.motd===before.motd&&fields.every(k=>now[k]===before[k]||now[k]===target[k]),'Concurrent changes; automatic rollback refused');for(const field of [...fields].reverse()){if(now[field]!==before[field])now=await save(now,field,before[field]);}check(same(now,before),'Rollback mismatch');console.log('Previous settings restored and verified.')}catch{console.error('Rollback could not be verified; review live settings manually.');}}
 process.exitCode=1;
}finally{await browser.close()}
