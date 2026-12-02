import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
import {validate} from './validate-config.mjs';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8'));
const channel=registry.channels.find(x=>x.slug.toLowerCase()==='wrestling4'&&x.adminVerified===true).slug;
const row={channel:channel.toLowerCase(),enabled:true,preset:'halloween',start:'2026-01-01T00:00Z',end:'2099-01-01T00:00Z'};
const enabled={enabled:true,channels:[row]},disabled={enabled:false,channels:[]};
const canonical=validate(enabled,registry);
assert.equal(canonical.channels[0].channel,channel);
assert.equal(canonical.channels[0].start,'2026-01-01T00:00:00.000Z');
for(const bad of [{...enabled,extra:true},{...enabled,channels:[row,row]},{...enabled,channels:[{...row,channel:'not-a-real-tube'}]},{...enabled,channels:[{...row,preset:'unknown'}]},{...enabled,channels:[{...row,start:'2026-02-30T00:00Z'}]},{...enabled,channels:[{...row,end:row.start}]},{...enabled,channels:[{...row,enabled:'yes'}]}])assert.throws(()=>validate(bad,registry));
assert.deepEqual(validate(disabled,registry),disabled);
console.log('SEASONAL_CONFIG_TEST_PASS canonical duplicate unknown invalid-date invalid-preset exact-fields default-off');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const p=await browser.newPage();
 let response=disabled,code=200,requests=0;
 await p.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin==='https://baked.live')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body><button id="play">Play</button></body></html>'});
  if(url.origin==='https://raw.githubusercontent.com'&&url.pathname.endsWith('/published-config.json')){
   requests++;return route.fulfill({status:code,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(response)});
  }
  return route.abort();
 });
 await p.goto('https://baked.live/tv/wrestling4');
 await p.addScriptTag({path:'tubes/shared/seasonal/seasonal-manager.js'});
 await p.addScriptTag({path:'tubes/shared/seasonal/runtime.js'});
 await p.waitForFunction(()=>BakedSeasonalRuntime.status().state==='disabled');
 const count=()=>p.locator('[data-baked-seasonal-layer]').count();
 const refresh=()=>p.evaluate(()=>BakedSeasonalRuntime.refresh());
 assert.equal(await count(),0);
 response=enabled;await refresh();assert.equal(await count(),1);
 response=disabled;await refresh();assert.equal(await count(),0);
 response=enabled;await refresh();assert.equal(await count(),1);
 code=503;await refresh();assert.equal(await count(),0);
 assert.equal(await p.evaluate(()=>BakedSeasonalRuntime.status().state),'unavailable-fail-closed');
 code=200;await refresh();assert.equal(await count(),1);
 response={enabled:true,channels:[row,row]};await refresh();assert.equal(await count(),0);
 response=enabled;await refresh();assert.equal(await count(),1);
 await p.evaluate(()=>history.pushState({},'', '/tv/wrestling3'));await refresh();assert.equal(await count(),0);
 await p.evaluate(()=>history.pushState({},'', '/tv/wrestling4'));await refresh();assert.equal(await count(),1);
 await p.evaluate(()=>BakedSeasonalRuntime.stop());assert.equal(await count(),0);
 const prior=requests;await refresh();assert.equal(requests,prior);
 console.log('SEASONAL_RUNTIME_TEST_PASS default-off activation disable fetch-failure recovery duplicate channel-navigation stop');
}finally{await browser.close()}
