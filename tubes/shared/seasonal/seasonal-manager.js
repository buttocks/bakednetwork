/* Baked Network seasonal effects. Optional, isolated, no automatic activation. */
(function(root){
  'use strict';
  if(root.BakedSeasonal)return;
  const presets=Object.freeze({
    halloween:Object.freeze({symbols:['🕷','🕸'],count:12,duration:18}),
    christmas:Object.freeze({symbols:['❄','❅','❆'],count:22,duration:14}),
    celebration:Object.freeze({symbols:['✦','◆','●','▲'],count:18,duration:11})
  });
  const normalize=s=>String(s||'').trim().toLowerCase();
  const channelFromPath=()=>normalize((root.location?.pathname||'').match(/^\/(?:tv|r)\/([^/]+)\/?$/i)?.[1]);
  const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?Z$/.test(s)?Date.parse(s):NaN;
  function select(config,channel,now=Date.now()){
    if(config?.enabled!==true||!Array.isArray(config.channels)||!Number.isFinite(now)||!normalize(channel))return null;
    const rows=config.channels.filter(x=>x&&normalize(x.channel)===normalize(channel));
    if(rows.length!==1)return null;
    const row=rows[0],start=date(row.start),end=date(row.end);
    if(row.enabled!==true||!Object.hasOwn(presets,row.preset)||!Number.isFinite(start)||!Number.isFinite(end)||start>=end||now<start||now>=end)return null;
    return row.preset;
  }
  let config=null,channel='',timer=null,layer=null,style=null,active=null,media=null,stopped=true;
  function clear(){
    layer?.remove();style?.remove();layer=style=null;active=null;
  }
  function render(name){
    const d=root.document;
    if(!name||!d?.body||media?.matches){clear();return;}
    if(active===name&&layer?.isConnected&&style?.isConnected)return;
    clear();
    const p=presets[name];
    style=d.createElement('style');
    style.dataset.bakedSeasonal='owned';
    style.textContent='[data-baked-seasonal-layer]{position:fixed;inset:0;overflow:hidden;pointer-events:none!important;z-index:1019;contain:strict;}[data-baked-seasonal-layer] span{position:absolute;top:-2em;pointer-events:none!important;user-select:none;animation:bakedSeasonalFall linear infinite;will-change:transform;opacity:.65;}@keyframes bakedSeasonalFall{from{transform:translate3d(0,-3vh,0) rotate(0deg)}to{transform:translate3d(var(--bs-drift),110vh,0) rotate(90deg)}}@media(prefers-reduced-motion:reduce){[data-baked-seasonal-layer]{display:none!important}}';
    layer=d.createElement('div');layer.dataset.bakedSeasonalLayer=name;layer.setAttribute('aria-hidden','true');layer.setAttribute('inert','');
    for(let i=0;i<p.count;i++){
      const e=d.createElement('span');e.textContent=p.symbols[i%p.symbols.length];
      e.style.left=(100*(i+.5)/p.count)+'%';
      e.style.fontSize=(14+(i*7%13))+'px';
      e.style.animationDuration=(p.duration+i%7)+'s';
      e.style.animationDelay=(-i*1.37)+'s';
      e.style.setProperty('--bs-drift',((i%2?-1:1)*(12+i%4*8))+'px');
      layer.append(e);
    }
    (d.head||d.documentElement).append(style);d.body.append(layer);active=name;
  }
  function refresh(){
    if(stopped)return;
    render(select(config,channel));
  }
  function stop(){
    stopped=true;if(timer!==null)root.clearInterval(timer);timer=null;
    media?.removeEventListener?.('change',refresh);media=null;config=null;channel='';clear();
  }
  function start(settings,slug=channelFromPath()){
    stop();
    if(!root.document||!normalize(slug)||normalize(slug)!==channelFromPath()||settings?.enabled!==true)return false;
    try{config=JSON.parse(JSON.stringify(settings))}catch{return false}
    channel=normalize(slug);stopped=false;
    media=root.matchMedia?.('(prefers-reduced-motion: reduce)')||null;
    media?.addEventListener?.('change',refresh);
    refresh();timer=root.setInterval(refresh,1000);
    return true;
  }
  root.BakedSeasonal=Object.freeze({version:'0.1.0',select,start,stop,status:()=>({running:!stopped,channel,active}),presets:Object.freeze(Object.keys(presets))});
})(globalThis);
