import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const plan=JSON.parse(await fs.readFile('tubes/bridge/permanent-assets-plan.json','utf8'));
const expected=['MTV','NWA-TNA','shoot'];
const norm=s=>s.replace(/\r\n/g,'\n').trim();
const sha=s=>createHash('sha256').update(norm(s)).digest('hex');
if(JSON.stringify(plan.channels.map(c=>c.channel))!==JSON.stringify(expected))throw Error('Unexpected reviewed batch');
for(const c of plan.channels)for(const k of ['js','css']){
 const s=await fs.readFile('reviewed-artifact/'+c.channel+'/channel.'+k,'utf8');
 if(sha(s)!==c.assetHashes[k]||sha(s)!==c.before[k])throw Error('Source hash mismatch');
 if(k==='js')new Function(s);
 try{await fs.access(c.assets[k]);throw Error('Asset already exists; refuse overwrite')}catch(e){if(e.code!=='ENOENT')throw e}
 await fs.writeFile(c.assets[k],s,{flag:'wx'});
 console.log('Staged exact reviewed source '+c.assets[k]+' '+sha(s));
}
