import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const presets=new Set(['halloween','christmas','celebration']);
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===keys.slice().sort().join(',');
const stamp=s=>{
 assert.ok(typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?Z$/.test(s),'UTC timestamp required');
 const d=new Date(s);assert.ok(Number.isFinite(+d)&&d.toISOString().slice(0,19)===(s.length===17?s.slice(0,16)+':00':s.slice(0,19)),'Invalid UTC timestamp');return d.toISOString();
};
export function validate(value,registry){
 assert.ok(exactKeys(value,['enabled','channels'])&&typeof value.enabled==='boolean'&&Array.isArray(value.channels),'Invalid root configuration');
 const known=new Map(registry.channels.filter(x=>x.adminVerified===true).map(x=>[x.slug.toLowerCase(),x.slug]));
 assert.ok(value.channels.length<=known.size,'Too many schedules');
 const seen=new Set(),channels=[];
 for(const row of value.channels){
  assert.ok(exactKeys(row,['channel','enabled','preset','start','end']),'Invalid schedule fields');
  const c=typeof row.channel==='string'&&known.get(row.channel.toLowerCase());
  assert.ok(c&&!seen.has(c),'Unknown or duplicate channel');
  assert.ok(typeof row.enabled==='boolean'&&presets.has(row.preset),'Invalid effect or enabled flag');
  const start=stamp(row.start),end=stamp(row.end);assert.ok(start<end,'End must follow start');
  seen.add(c);channels.push({channel:c,enabled:row.enabled,preset:row.preset,start,end});
 }
 return {enabled:value.enabled,channels:channels.sort((a,b)=>a.channel.localeCompare(b.channel))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const raw=await fs.readFile(process.argv[2],'utf8');assert.ok(Buffer.byteLength(raw)<=50000,'Configuration too large');
 const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8'));
 const config=validate(JSON.parse(raw),registry);
 process.stdout.write(JSON.stringify(config,null,2)+'\n');
}
