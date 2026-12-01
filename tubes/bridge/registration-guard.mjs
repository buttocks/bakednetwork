// Registration is independent of CLIENT.rank. Temporary channels may grant admin rank.
export async function isUnregisteredChannel(page){
 return page.evaluate(()=>{
  const text=(document.body?.innerText||'').replace(/\s+/g,' ');
  return /This channel is not registered to a CyTube account/i.test(text) ||
   [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,.alert-heading')].some(e=>e.getClientRects().length&&/^Unregistered channel$/i.test(e.textContent.trim()));
 });
}
export async function requireRegisteredChannel(page){
 if(await isUnregisteredChannel(page))throw Error('Unregistered channel — skip all persistent settings changes');
}
