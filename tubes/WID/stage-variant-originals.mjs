import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='wid-reviewed-artifact';
const manifest=JSON.parse(await fs.readFile(root+'/manifest.json','utf8'));
const hash=s=>createHash('sha256').update(String(s).replace(/\r\n/g,'\n').trim()).digest('hex');
const expected={
 WIDALT:['97f934a14efe097d607a47148961b1d3f069e15da3e0584dad3fcbb94d1dceaf','efe455ccd4a6d7a8936c8c746050fd5b302e2da339eddee04e6a8df6592d6ff7'],
 WID2:['d37dd62a8bb8e1dc74ee364e29256ea06b34276fdf467e43f5b2a215cf2fdf64','cca946181259cb46b84f5c7e500c953581b2fa83ccb57b12b80426f3f0caa251'],
 WID3:['c76c348439b20d6405ed53ea2fde0f063d97a731488ef3d9aec6605d821a4a21','b80a92fdd846fb615cdd611bcdb27a1f2aa57798643b8ce5cf91a0ffedbe4d7e']
};
for(const [slug,[jh,ch]] of Object.entries(expected)){
 const row=manifest.find(r=>r.channel===slug);assert.ok(row?.adminVerified&&row.sources.css.reviewArtifact);
 const js=await fs.readFile(root+'/'+slug+'/channel.js','utf8'),css=await fs.readFile(root+'/'+slug+'/channel-relative-review.css','utf8');
 assert.equal(hash(js),jh);assert.equal(hash(css),ch);new Function(js);
 const base=row.sources.css.baseURI;assert.equal(base,'https://baked.live/tv/'+slug);
 const urls=[];
 const fixed=css.replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi,(full,q,value)=>{
  const u=value.trim();if(!u||/^(?:https?:\/\/|\/\/|data:|#)/i.test(u))return full;
  if(/[\s\\'"()]/.test(u))throw Error('Complex relative URL needs manual review');
  const abs=new URL(u,base);assert.equal(abs.origin,'https://baked.live');
  assert.ok(!abs.search&&!abs.hash);urls.push(abs.href);
  return 'url("'+abs.href+'")';
 });
 assert.ok(!/@import\s+["'](?!https?:\/\/|\/\/)/i.test(fixed),'Relative import needs review');
 const dir='tubes/WID/secondary/'+slug;await fs.mkdir(dir+'/reviewed-public-originals',{recursive:true});
 await fs.writeFile(dir+'/reviewed-public-originals/channel.js',js,{flag:'wx'});
 await fs.writeFile(dir+'/reviewed-public-originals/channel.css',css,{flag:'wx'});
 await fs.writeFile(dir+'/external-css-candidate.css',fixed,{flag:'wx'});
 const info={slug,jsHash:jh,cssHash:ch,externalCssHash:hash(fixed),relativeURLs:urls,legacyLoader:js.includes('sequencerLoader'),loaderStarts:[...js.matchAll(/(?:\(\{options:|,\{options:|\{options:)/g)].map(m=>m.index).slice(0,6),loaderEnds:[...js.matchAll(/\.initialize\(\)/g)].map(m=>m.index).slice(0,6)};
 await fs.writeFile(dir+'/reviewed-public-originals/manifest.json',JSON.stringify(info,null,2)+'\n');
 console.log('WID_REVIEW '+JSON.stringify(info));
}
