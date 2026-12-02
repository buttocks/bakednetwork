import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const path='tubes/SnO/catalog.json';
const c=JSON.parse(await fs.readFile(path,'utf8'));
const rows=JSON.parse(await fs.readFile('/tmp/sno-inventory.json','utf8'));
assert.ok(Array.isArray(rows)&&rows.length>0);
const key=e=>e.season+':'+e.episode;
const slots=new Map(c.episodes.map(e=>[key(e),e]));
const added=[],review=[];
for(const e of rows){
 if(!Number.isInteger(e.seconds)||e.seconds<30||e.seconds>14400||!(e.type==='yt'&&/^[a-zA-Z0-9_-]{11}$/.test(e.id)||e.type==='dm'&&/^[a-zA-Z0-9]{4,40}$/.test(e.id)))continue;
 if(c.episodes.some(x=>x.id===e.id))continue;
 let season,episode;
 const title=e.title.trim();
 if(/^(?:Sifl\s*(?:&|and|n)\s*Olly|SnO)[\s_-]/i.test(title)){
  let m=title.match(/\bs(\d{1,2})\s*e(\d{1,3})\b/i);
  const revival=title.match(/\bs4n5\s*e(\d{1,2})\b/i);
  if(revival){const n=Number(revival[1]);season=n<=8?4:5;episode=n<=8?n:n-8;}
  else if(m){season=Number(m[1]);episode=Number(m[2]);}
  else if(/MTV Europe Shorts/i.test(title)){season=3;episode=2;}
 }
 if(!season||!episode||season>20||episode>100){review.push(title);continue;}
 if(slots.has(season+':'+episode)){review.push('alternate source: '+title);continue;}
 // Accept only provider public embeds; never fetch authenticated media URLs.
 const url=e.type==='yt'?'https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+e.id):'https://www.dailymotion.com/services/oembed?format=json&url='+encodeURIComponent('https://www.dailymotion.com/video/'+e.id);
 try{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!r.ok){review.push('embed check '+r.status+': '+title);continue;}const d=await r.json();if(!d.html||d.type!=='video'){review.push('unverified embed: '+title);continue;}}
 catch{review.push('provider unavailable: '+title);continue;}
 const next={type:e.type,id:e.id,title,seconds:e.seconds,season,episode};
 c.episodes.push(next);slots.set(key(next),next);added.push(key(next));
}
if(added.length){c.episodes.sort((a,b)=>a.season-b.season||a.episode-b.episode);await fs.writeFile(path,JSON.stringify(c,null,2)+'\n');}
console.log('SNO_REFRESH '+JSON.stringify({existing:c.episodes.length-added.length,added,review,removed:0,channelWrites:0}));
