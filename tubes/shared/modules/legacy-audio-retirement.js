/* Temporary retirement of the inherited classic legacy notifier.
   Scope: the verified Xaekai audioNotice instance only. No native changes,
   no CSS hiding, no localStorage writes, no server settings mutations. */
(function(w,d){
 'use strict';
 if(w.BakedLegacyAudioRetirement)return;
 const types={Squee:'chatMsg',Poll:'newPoll',Priv:'pm',Video:'changeMedia',Marked:'setCurrent'};
 let status='waiting',retired=0,removed=0;
 const api={version:'1.0.0',get status(){return status},get retired(){return retired},get removed(){return removed}};
 w.BakedLegacyAudioRetirement=api;
 function attempt(){
  const n=w[w.CHANNEL?.name]?.audioNotice;
  const panel=d.getElementById('AudioNoticeControls');
  if(!n||!panel){status='not-present';return}
  const sock=w.socket;
  const keys=Object.keys(types);
  if(n.controls?.[0]!==panel||panel.getAttribute('data-title')!=='Audio Notifications Settings'||!n.initialized||!keys.every(k=>typeof n.handler?.[k]==='function'&&n[k]?.audio?.[0]?.tagName==='AUDIO')||typeof sock?.listeners!=='function'||typeof sock?.off!=='function'){status='unrecognized-notifier';return}
  const matches=keys.map(k=>{
   const event=types[k],expected='data=>{this.handler["'+k+'"](data)}';
   const found=sock.listeners(event).filter(fn=>String(fn).replace(/\s+/g,'').replace(/'/g,'"')===expected);
   return {k,event,found};
  });
  if(matches.some(x=>x.found.length!==1)){status='unrecognized-listeners';return}
  for(const {event,found} of matches){sock.off(event,found[0]);removed++}
  for(const k of keys){
   n[k].toggleState=false;
   const audio=n[k].audio[0];audio.pause();audio.remove();
  }
  n.Squee.toggleButton?.[0]?.remove();
  const wrapper=panel.closest('.panel');
  if(wrapper?.querySelector('.panel-heading')?.textContent.trim()==='Audio Notifications Settings')wrapper.remove();
  else panel.remove();
  retired++;status='retired';
 }
 api.check=attempt;
 attempt();
})(window,document);
