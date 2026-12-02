import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {requireRegisteredChannel} from './registration-guard.mjs';
const config=JSON.parse(await fs.readFile('tubes/shared/wrestling-chat-sync.json','utf8'));
const root='tubes/bridge/backup/chat-sync';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function ordered(x){
 if(Array.isArray(x))return x.map(ordered);
 if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordered(x[k])]));
 return x;
}
function grouped(list,key){
 const map=new Map();
 for(const x of list){
  if(typeof x[key]!=='string')throw Error('Invalid '+key);
  if(!map.has(x[key]))map.set(x[key],[]);
  map.get(x[key]).push(x);
 }
 return map;
}
const sorted=x=>x.map(ordered).sort((a,b)=>{
 const aa=JSON.stringify(a),bb=JSON.stringify(b);return aa<bb?-1:aa>bb?1:0;
});
function duplicateSummary(list){
 const groups=grouped(list,'name');
 const duplicates=[...groups].filter(([,v])=>v.length>1);
 return {uniqueNames:groups.size,duplicateNames:duplicates.length,duplicateEntries:duplicates.reduce((n,[,v])=>n+v.length-1,0),conflictingNames:duplicates.filter(([,v])=>new Set(v.map(x=>sha(ordered(x)))).size>1).length};
}
export async function inventoryChatSync({page,request}){
 if(![config.master,...config.targets,...(config.manualImportTargets||[])].includes(request.channel))throw Error('Outside wrestling sync scope');
 await requireRegisteredChannel(page);
 const readState=()=>page.evaluate(()=>({channel:window.CHANNEL?.name,connected:!!window.socket?.connected,loggedIn:!!window.CLIENT?.logged_in,username:window.CLIENT?.name,rank:window.CLIENT?.rank,emotes:window.CHANNEL?.emotes}));
 let state=await readState();
 let emptyMacrosConfirmed=false;
 // An initially empty client array may simply mean the server has not sent
 // its emoteList yet. Reconnect and require actual empty server data.
 if(request.channel!==config.master&&Array.isArray(state.emotes)&&state.emotes.length===0){
  let lastServerCount=null;
  const inspect=raw=>{
   for(const frame of String(raw).split('\x1e')){
    const start=frame.indexOf('["emoteList",');
    if(start<0)continue;
    try{const a=JSON.parse(frame.slice(start));if(Array.isArray(a[1]))lastServerCount=a[1].length;}catch{}
   }
  };
  const onSocket=ws=>ws.on('framereceived',f=>inspect(f.payload));
  const onResponse=async response=>{
   try{if(/socket\.io|engine\.io/i.test(response.url()))inspect(await response.text());}catch{}
  };
  page.on('websocket',onSocket);page.on('response',onResponse);
  try{
   await page.reload({waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(c=>window.socket?.connected&&window.CLIENT?.logged_in&&String(window.CLIENT?.name).toLowerCase()==='buttman-gpt'&&String(window.CHANNEL?.name).toLowerCase()===c.toLowerCase(),request.channel,{timeout:30000});
   await page.waitForTimeout(2200);
   await requireRegisteredChannel(page);
   for(let i=0;i<20;i++){
    state=await readState();
    if(state.emotes?.length>0||lastServerCount===0)break;
    await page.waitForTimeout(500);
   }
   state=await readState();
   emptyMacrosConfirmed=lastServerCount===0&&Array.isArray(state.emotes)&&state.emotes.length===0;
   if(Array.isArray(state.emotes)&&state.emotes.length===0&&!emptyMacrosConfirmed)throw Error('Empty destination macro list not confirmed by server: '+request.channel);
   console.log('MACRO_RECONNECT '+JSON.stringify({channel:request.channel,serverCount:lastServerCount,clientCount:state.emotes?.length,emptyMacrosConfirmed}));
  }finally{page.off('websocket',onSocket);page.off('response',onResponse);}
 }
 if(!state.connected||!state.loggedIn||state.rank<3||String(state.username).toLowerCase()!=='buttman-gpt'||String(state.channel).toLowerCase()!==request.channel.toLowerCase())throw Error('Admin identity unverified');
 if(!Array.isArray(state.emotes))throw Error('Macro list unavailable');
 const macros=state.emotes.map(e=>{if(typeof e.name!=='string'||typeof e.image!=='string')throw Error('Invalid macro entry');return {name:e.name,image:e.image,...(e.source===undefined?{}:{source:e.source})}});
 const duplicateStats=duplicateSummary(macros);
 const filters=await page.evaluate(()=>new Promise((resolve,reject)=>{
  const socket=window.socket;
  if(!socket?.connected)return reject(Error('Disconnected'));
  const done=items=>{clearTimeout(timer);Array.isArray(items)?resolve(items):reject(Error('Invalid filter response'))};
  const timer=setTimeout(()=>{socket.off?.('chatFilters',done);reject(Error('Filter request timed out'))},15000);
  socket.once('chatFilters',done);socket.emit('requestChatFilters');
 }));
 // Inspect the site's existing import/export controls without invoking imports.
 const protocol=await page.evaluate(()=>{
  const controls=[...document.querySelectorAll('button,input[type=button],a')].filter(e=>/import|export/i.test((e.id||'')+' '+(e.textContent||e.value||''))&&/filter|emote|macro/i.test((e.id||'')+' '+(e.textContent||e.value||'')));
  const jq=window.jQuery;
  return controls.map(e=>{
   const handlers=jq&&typeof jq._data==='function'?(jq._data(e,'events')?.click||[]).map(h=>String(h.handler)):[];
   return {id:e.id,text:(e.textContent||e.value||'').trim().slice(0,100),handlers,inline:e.getAttribute('onclick')};
  });
 });
 const current={channel:request.channel,filters,macros,rawEmotes:state.emotes,emptyMacrosConfirmed,duplicateStats,protocol,at:new Date().toISOString()};
 await fs.mkdir(root,{recursive:true});
 await fs.writeFile(root+'/'+request.channel+'.json',JSON.stringify(current,null,2)+'\n');
 const result={channel:request.channel,status:'inventoried',filters:filters.length,macros:macros.length,filterHash:sha(ordered(filters)),macroHash:sha(sorted(macros)),...duplicateStats};
 if(request.channel!==config.master){
  const master=JSON.parse(await fs.readFile(root+'/'+config.master+'.json','utf8'));
  const m=grouped(master.macros,'name'),d=grouped(macros,'name');
  result.macrosMissing=[...m.keys()].filter(k=>!d.has(k)).length;
  result.macrosExtra=[...d.keys()].filter(k=>!m.has(k)).length;
  result.macrosDifferent=[...m.keys()].filter(k=>d.has(k)&&sha(sorted(m.get(k)))!==sha(sorted(d.get(k)))).length;
  result.filtersExact=sha(ordered(master.filters))===result.filterHash;
 }
 result.filterFieldSets=[...new Set(filters.map(f=>Object.keys(f).sort().join(',')))];
 result.macroFieldSets=[...new Set(state.emotes.map(f=>Object.keys(f).sort().join(',')))];
 result.importControls=protocol.filter(x=>/import/i.test(x.id+' '+x.text)).map(x=>({id:x.id,events:[...new Set([...x.handlers,x.inline||''].flatMap(h=>Array.from(h.matchAll(/\.emit\s*\(\s*['"]([^'"]+)['"]/g),m=>m[1])))]}));
 result.exportControls=protocol.filter(x=>/export/i.test(x.id+' '+x.text)).map(x=>x.id);
 console.log('CHAT_SYNC_INVENTORY '+JSON.stringify(result));
 return result;
}
