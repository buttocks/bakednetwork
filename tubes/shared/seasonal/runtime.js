/* Opt-in channel bootstrap. Reads only the authorized published configuration. */
(function(w,d){
 'use strict';
 if(w.BakedSeasonalRuntime||!/^https:\/\/baked\.live$/i.test(w.location.origin))return;
 const slug=()=>w.location.pathname.match(/^\/(?:tv|r)\/([^/]+)\/?$/i)?.[1]?.toLowerCase()||'';
 if(!slug()||!w.BakedSeasonal)return;
 const url='https://raw.githubusercontent.com/buttocks/bakednetwork/main/tubes/shared/seasonal/published-config.json';
 const pollMs=60000,timeoutMs=8000;
 let stopped=false,timer=null,controller=null,last='',lastSuccess=null,state='starting';
 function off(reason){w.BakedSeasonal.stop();last='';state=reason}
 async function refresh(){
  if(stopped||controller)return;
  const channel=slug();if(!channel){off('channel-mismatch');return}
  if(w.BakedSeasonal.status().running&&w.BakedSeasonal.status().channel!==channel)off('channel-mismatch');
  controller=new AbortController();const current=controller;
  const timeout=w.setTimeout(()=>current.abort(),timeoutMs);
  try{
   const response=await w.fetch(url+'?t='+Math.floor(Date.now()/pollMs),{cache:'no-store',credentials:'omit',redirect:'error',signal:current.signal});
   if(!response.ok)throw Error('Configuration unavailable');
   const body=await response.text();if(body.length>50000)throw Error('Configuration too large');
   const c=JSON.parse(body);
   if(typeof c?.enabled!=='boolean'||!Array.isArray(c.channels))throw Error('Invalid configuration');
   if(stopped)return;
   if(channel!==slug()){off('channel-mismatch');return;}
   const relevant=c.channels.filter(x=>typeof x?.channel==='string'&&x.channel.toLowerCase()===channel);
   if(relevant.length>1)throw Error('Duplicate channel');
   const scoped={enabled:c.enabled,channels:relevant};
   const next=JSON.stringify({channel,...scoped});
   if(next!==last){
    if(c.enabled&&relevant.length===1&&relevant[0].enabled===true)w.BakedSeasonal.start(scoped,channel);
    else w.BakedSeasonal.stop();
    last=next;
   }
   lastSuccess=Date.now();state=c.enabled?'loaded':'disabled';
  }catch{if(!stopped)off('unavailable-fail-closed')}
  finally{w.clearTimeout(timeout);if(controller===current)controller=null}
 }
 function stop(){stopped=true;w.clearInterval(timer);controller?.abort();off('stopped')}
 w.BakedSeasonalRuntime=Object.freeze({version:'0.1.0',refresh,stop,status:()=>({state,lastSuccess,channel:slug(),effect:w.BakedSeasonal.status()})});
 timer=w.setInterval(refresh,pollMs);refresh();
})(window,document);
