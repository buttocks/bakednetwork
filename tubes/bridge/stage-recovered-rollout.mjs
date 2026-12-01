import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='reviewed-rollout-artifact';
const manifest=JSON.parse(await fs.readFile(root+'/manifest.json','utf8'));
const norm=s=>s.replace(/\r\n/g,'\n').trim();
const hash=s=>createHash('sha256').update(norm(s)).digest('hex');
const beavis=manifest.find(x=>x.channel==='beavisnbutthead');
assert.equal(beavis?.status,'originals-recovered');
assert.equal(beavis.local.js.sha256,'75fc417ea29036152566963c57f25a0812ad80edfacd24369ca09fbf93f4d285');
assert.equal(beavis.local.css.sha256,'ed2e26b077f379f7457bc0eda3e4155a4bb9eb9b745eec6ae7f0edef1242c6ab');
const dir='tubes/BeavisButthead';
const js=await fs.readFile(dir+'/channel.js','utf8');
const css=await fs.readFile(root+'/beavisnbutthead/channel.css','utf8');
assert.equal(hash(js),beavis.local.js.sha256);
assert.equal(hash(css),beavis.local.css.sha256);
const bright=await fs.readFile(dir+'/bright-skin.css','utf8');
const candidate=await fs.readFile(dir+'/beavisnbutthead-native-only-candidate.js','utf8');
new Function(candidate);
assert.ok(!/sequencerLoader|CLIENT\.modules/.test(candidate));
assert.ok(candidate.includes('www.abajournal.com/images/main_images/673px-MTV-Logo.svg_.png')&&candidate.includes('GiphySearch.js'));
assert.ok(bright.includes('https://i.imgur.com/XUOa8S9.png'));
assert.ok(!/navbar|#nav-collapsible|\.nav\b/i.test(bright.replace(/\/\*[\s\S]*?\*\//g,'')));
const finalCss=css.trimEnd()+'\n\n'+bright;
await fs.writeFile(dir+'/original-public.css',css,{flag:'wx'});
await fs.writeFile(dir+'/beavisnbutthead-live.css',finalCss,{flag:'wx'});
await fs.writeFile(dir+'/beavisnbutthead-live.js',candidate,{flag:'wx'});
const plan={schema:1,channels:[{channel:beavis.channel,before:{js:hash(js),css:hash(css),externaljs:'',externalcss:''},assets:{js:dir+'/beavisnbutthead-live.js',css:dir+'/beavisnbutthead-live.css'},assetHashes:{js:hash(candidate),css:hash(finalCss)},backups:{js:dir+'/channel.js',css:dir+'/original-public.css'}}]};
await fs.writeFile(dir+'/permanent-plan.json',JSON.stringify(plan,null,2)+'\n');
for(const slug of ['Gallios_Lair','ScaryTube','Trek','WID']){
 const row=manifest.find(x=>x.channel===slug);assert.equal(row?.status,'originals-recovered');
 const d=row.directory+'/reviewed-public-originals';await fs.mkdir(d,{recursive:true});
 for(const k of ['js','css']){
  if(row.sources[k].status==='empty')continue;
  assert.equal(row.sources[k].status,'public-visitor-copy');
  const s=await fs.readFile(root+'/'+slug+'/channel.'+k,'utf8');
  assert.equal(hash(s),row.local[k].sha256);
  if(k==='js')new Function(s);
  await fs.writeFile(d+'/channel.'+k,s,{flag:'wx'});
 }
 await fs.writeFile(d+'/manifest.json',JSON.stringify(row,null,2)+'\n');
}
console.log('STAGED_ROLLOUT '+JSON.stringify({beavis:plan.channels[0],additionalOriginals:['Gallios_Lair','ScaryTube','Trek','WID']}));
