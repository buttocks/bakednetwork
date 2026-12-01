import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const specs=JSON.parse(await fs.readFile('tubes/WID/variant-review-plan.json','utf8'));
const hash=s=>createHash('sha256').update(s.replace(/\r\n/g,'\n').trim()).digest('hex');
const fix=(await fs.readFile('tubes/shared/modules/embiggen-lifecycle-fix.js','utf8')).trimEnd();
const overlay=await fs.readFile('tubes/WID/header-overlay.css','utf8');
const channels=[];
for(const s of specs){
 const backups={js:s.dir+'/reviewed-public-originals/channel.js',css:s.dir+'/reviewed-public-originals/channel.css'};
 const assets={js:s.dir+'/'+s.slug.toLowerCase()+'-live.js',css:s.dir+'/'+s.slug.toLowerCase()+'-live.css'};
 const read=p=>fs.readFile(p,'utf8');
 const originalJS=await read(backups.js),originalCSS=await read(backups.css),js=await read(assets.js),css=await read(assets.css);
 const candidateJS=await read(s.dir+'/native-only-candidate.js'),candidateCSS=await read(s.dir+'/external-css-candidate.css');
 assert.equal(hash(originalJS),s.jsHash);assert.equal(hash(originalCSS),s.cssHash);assert.equal(hash(candidateCSS),s.externalCssHash);
 const expectedJS=candidateJS.trimEnd()+'\n\n/* BEGIN TEMPORARY SHARED EMBIGGEN FIX */\n'+fix+'\n/* END TEMPORARY SHARED EMBIGGEN FIX */\n';
 const expectedCSS=(candidateCSS.replace(/\nTEST:\s*$/,'\n')+(s.slug==='WID3'?'\n}\n':'')).trimEnd()+'\n\n'+overlay;
 assert.equal(js,expectedJS);assert.equal(css,expectedCSS);
 new Function(js);assert.ok(!/sequencerLoader|CLIENT\.modules/.test(js));
 channels.push({channel:s.slug,before:{js:s.jsHash,css:s.cssHash,externaljs:'',externalcss:''},assets,assetHashes:{js:hash(js),css:hash(css)},backups});
}
console.log(JSON.stringify({schema:1,channels},null,2));
