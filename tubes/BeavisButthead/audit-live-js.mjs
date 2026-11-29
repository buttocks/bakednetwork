import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';

const channel='beavisnbutthead';
const out='beavis-js-audit';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1360,height:900}});
try{
 await page.goto('https://baked.live/login',{waitUntil:'domcontentloaded',timeout:45000});
 const form=page.locator('form[action="/login"]').last();
 await form.locator('input[name="name"]').fill('buttman-gpt');
 await form.locator('input[name="password"]').fill(process.env.BAKED_LIVE_PASSWORD);
 await form.locator('button[type="submit"]').click();
 await page.waitForLoadState('domcontentloaded');
 await page.goto('https://baked.live/tv/'+channel,{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&
  window.CLIENT?.rank>=3&&window.CLIENT?.name?.toLowerCase()==='buttman-gpt'&&
  window.CHANNEL?.name?.toLowerCase()===c,channel,{timeout:45000});
 await page.waitForTimeout(3000);
 const state=await page.evaluate(()=>({name:CHANNEL?.name||'',rank:CLIENT?.rank,js:CHANNEL?.js||''}));
 if(state.name.toLowerCase()!==channel||state.rank<3||!state.js)
  throw Error('Verified admin channel script not available');
 await fs.writeFile(out+'/channel.js',state.js,'utf8');
 const sha256=createHash('sha256').update(state.js).digest('hex');
 const count=(re)=>(state.js.match(re)||[]).length;
 const report={
  channel:state.name,scriptBytes:Buffer.byteLength(state.js),sha256,
  lines:state.js.split(/\r?\n/).length,
  intervals:count(/setInterval\s*\(/g),timeouts:count(/setTimeout\s*\(/g),
  jqueryBindings:count(/\.on\s*\(/g)+count(/\.click\s*\(/g),
  documentBindings:count(/document\.(?:addEventListener|on)\s*\(/g),
  socketEmits:count(/socket\.(?:emit|once|on)\s*\(/g),
  ajaxCalls:count(/(?:fetch\s*\(|\$\.ajax\s*\(|\$\.get\s*\()/g),
  legacyPrefixes:count(/(?:moz|webkit|ms|o)[A-Z-]/g),
  commentLines:state.js.split(/\r?\n/).filter(x=>/^\s*(?:\/\/|\/\*|\*)/.test(x)).length,
  capturedAt:new Date().toISOString()
 };
 await fs.writeFile(out+'/audit.json',JSON.stringify(report,null,2)+'\n');
 console.log('BEAVIS_JS_AUDIT '+JSON.stringify(report));
}finally{await browser.close()}
