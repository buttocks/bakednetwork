import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const registry=JSON.parse(await fs.readFile('tubes/channels.json','utf8')).channels;
const excluded=new Set(['rdh','mtv','nwa-tna','shoot','njpwalt','grindhouse']);
const hashes=JSON.parse(await fs.readFile('tubes/bridge/pending-inline-hashes.json','utf8'));
const targets=new Map();
for(const c of registry.filter(c=>c.backupVerified&&c.adminVerified&&!excluded.has(c.slug.toLowerCase()))){
 const entry=hashes[c.slug];if(!entry)continue;
 for(const k of ['js','css']){
  const h=entry[k];if(!h)continue;
  if(!targets.has(h))targets.set(h,[]);
  targets.get(h).push({channel:c.slug,kind:k});
 }
}
const result={schema:1,matches:[],unmatched:[]};
const seen=new Set();
const found=new Set();
const objects=execFileSync('git',['rev-list','--objects','--all'],{encoding:'utf8',maxBuffer:64*1024*1024});
const candidates=objects.split('\n').map(l=>{const i=l.indexOf(' ');return i<0?null:{oid:l.slice(0,i),path:l.slice(i+1)}}).filter(x=>x&&/\.(js|css)$/i.test(x.path)&&x.path.startsWith('tubes/'));
for(const c of candidates){
 if(seen.has(c.oid))continue;seen.add(c.oid);
 const size=Number(execFileSync('git',['cat-file','-s',c.oid],{encoding:'utf8'}));
 if(size>2000000)continue;
 const blob=spawnSync('git',['cat-file','blob',c.oid],{encoding:'utf8',maxBuffer:3*1024*1024});
 if(blob.status!==0)continue;
 const h=createHash('sha256').update(blob.stdout.replace(/\r\n/g,'\n').trim()).digest('hex');
 if(!targets.has(h))continue;
 if(found.has(h))continue;found.add(h);
 for(const target of targets.get(h))result.matches.push({...target,sha256:h,blob:c.oid,originalPath:c.path});
}
for(const [h,entries] of targets)if(!found.has(h))for(const e of entries)result.unmatched.push({...e,sha256:h});
await fs.writeFile('historical-asset-matches.json',JSON.stringify(result,null,2)+'\n');
console.log('HISTORICAL_ASSET_RESULT '+JSON.stringify(result));
