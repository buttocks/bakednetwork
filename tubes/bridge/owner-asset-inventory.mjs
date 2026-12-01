import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const norm=s=>String(s??'').replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const known=new Map();
for(const path of execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(p=>/\.(?:js|css)$/i.test(p))){
 const source=await fs.readFile(path,'utf8'), h=hash(source);
 if(!known.has(h))known.set(h,[]);
 known.get(h).push(path);
}
function describe(source){
 const digest=hash(source);
 return {bytes:Buffer.byteLength(source),sha256:digest,repoMatches:known.get(digest)||[]};
}
const password=process.env.RDH_OWNER_PASSWORD;
if(!password)throw Error('Missing existing admin secret');
const browser=await chromium.launch({channel:'chrome',headless:true});
let page;
const results=[];
async function describeExternal(raw){
 if(!raw)return {configured:false};
 try{
  const u=new URL(raw,'https://baked.live');
  if(u.username||u.password||u.search||u.hash)return {configured:true,review:'URL requires private review'};
  const trusted=u.protocol==='https:'&&(
    (u.hostname==='buttocks.github.io'&&u.pathname.startsWith('/bakednetwork/'))||
    (u.hostname==='cdn.jsdelivr.net'&&/^\/gh\/buttocks\/bakednetwork(?:@[^/]+)?\//.test(u.pathname))||
    (u.hostname==='raw.githubusercontent.com'&&u.pathname.startsWith('/buttocks/bakednetwork/'))||
    (u.hostname==='baked.live'&&/^\/(?:js|css)\/channel-loaders\/[a-f0-9]{64}\.(?:js|css)$/.test(u.pathname))
  );
  if(!trusted)return {configured:true,review:'Noncanonical external source requires review'};
  const r=await page.request.get(u.href,{timeout:15000,maxRedirects:0});
  try{
   if(!r.ok())return {configured:true,url:u.href,http:r.status()};
   const body=await r.text();
   return {configured:true,url:u.href,rawUrl:raw,...describe(body)};
  }finally{await r.dispose()}
 }catch{return {configured:true,review:'External source unavailable'}}
}
const completed=new Set(['rdh','mtv','nwa-tna','shoot','njpwalt','grindhouse']);
try{
 for(const c of registry.filter(c=>c.adminVerified&&c.backupVerified&&!completed.has(c.slug.toLowerCase()))){
  let row={channel:c.slug,directory:c.directory,recordedBackup:!!c.backupVerified};
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  page=await context.newPage();
  try{
   await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
   const form=page.locator('form[action="/login"]').last();
   await form.locator('input[name="name"]').fill('buttocks');
   await form.locator('input[name="password"]').fill(password);
   await form.locator('button[type="submit"]').click();
   await page.waitForLoadState('domcontentloaded');
   let state;
   for(let attempt=1;attempt<=3;attempt++){
    try{
     await page.goto('https://baked.live/tv/'+encodeURIComponent(c.slug),{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(slug=>window.socket?.connected&&window.CLIENT?.logged_in&&window.CLIENT?.name?.toLowerCase()==='buttocks'&&window.CHANNEL?.name?.toLowerCase()===slug.toLowerCase(),c.slug,{timeout:30000});
     const allow=page.getByRole('button',{name:'Allow',exact:true});
     if(await allow.count()===1&&await allow.isVisible())await allow.click({timeout:5000});
     await page.waitForFunction(()=>typeof window.CHANNEL?.js==='string'&&typeof window.CHANNEL?.css==='string',null,{timeout:15000});
     await page.waitForTimeout(1500);
     state=await page.evaluate(()=>({rank:Number(window.CLIENT?.rank||0),js:window.CHANNEL.js,css:window.CHANNEL.css,externaljs:window.CHANNEL.opts?.externaljs||'',externalcss:window.CHANNEL.opts?.externalcss||''}));
     break;
    }catch(e){if(attempt===3)throw Error('Connection failed after three attempts')}
   }
   if(state.rank<3)row.status='admin-not-verified';
   else row={...row,status:'inventoried',rank:state.rank,localJs:describe(state.js),localCss:describe(state.css),externalJs:await describeExternal(state.externaljs),externalCss:await describeExternal(state.externalcss)};
  }catch{row.status='inventory-failed'}
  finally{await context.close()}
  results.push(row);
  console.log('OWNER_ASSET_INVENTORY '+JSON.stringify(row));
 }
 await fs.writeFile('owner-asset-inventory.json',JSON.stringify({schema:1,readOnly:true,results},null,2)+'\n');
}finally{await browser.close()}
