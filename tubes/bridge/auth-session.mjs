/* Shared authentication for buttman-gpt; encrypted cache format is compatible with bridge v1. */
import fs from 'node:fs/promises';
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
const SITE='https://baked.live',USERNAME='buttman-gpt';
async function login(page,password){
  await page.goto(SITE+'/login',{waitUntil:'domcontentloaded',timeout:45000});
  // Baked.live serves a header login form as well as the main login form.
  // Scope all fields and submit to one form to avoid strict-selector collisions.
  const form=page.locator('form[action="/login"]').last();
  const user=form.locator('input[name="name"]');
  const pass=form.locator('input[name="password"]');
  await user.waitFor({state:'visible',timeout:20000});
  await user.fill(USERNAME);
  await pass.fill(password);
  await form.locator('button[type="submit"]').click();
  await page.waitForLoadState('domcontentloaded');
  const body=await page.locator('body').innerText();
  if(/Login Failed|Invalid username\/password/i.test(body))throw Error('Baked.live login failed');
  // The channel's CLIENT state below provides the authoritative login/rank check.
}
// Only encrypted authentication state may leave the ephemeral runner.
const SESSION_AAD=Buffer.from('bakednetwork/buttman-gpt/session/v1');
export function sealSession(state,key){
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(SESSION_AAD);
  const data=Buffer.concat([cipher.update(JSON.stringify(state),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),data]);
}
export function unsealSession(data,key){
  if(data.length<29||data.length>2*1024*1024)throw Error('Invalid encrypted session length');
  const decipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
  decipher.setAAD(SESSION_AAD);decipher.setAuthTag(data.subarray(12,28));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8'));
}
export function scopedState(state){
  return {
    cookies:state.cookies.filter(c=>['baked.live','.baked.live'].includes(c.domain)),
    origins:state.origins.filter(o=>o.origin===SITE)
  };
}
export async function openSession(scaryVerify=false){
  if(!process.env.BAKED_LIVE_PASSWORD)throw Error('Missing BAKED_LIVE_PASSWORD');
  const path=process.env.BAKED_SESSION_PATH,keyText=process.env.BAKED_SESSION_KEY;
  let key=null,state=null;
  if(keyText){
    if(!path||!/^[a-f0-9]{64}$/i.test(keyText))throw Error('Invalid BAKED_SESSION_KEY or missing session path');
    key=Buffer.from(keyText,'hex');
    let data;
    try{data=await fs.readFile(path);}catch(error){if(error.code!=='ENOENT')throw Error('Cannot read encrypted session');}
    if(data){
      try{state=scopedState(unsealSession(data,key));}catch{throw Error('Encrypted session could not be opened; review key/cache before retrying');}
    }
  }
  if(process.env.BAKED_SESSION_REQUIRE_REUSE==='1'&&!state)throw Error('Session reuse test requires existing encrypted state; password login disabled');
  const {chromium}=await import('playwright');
  const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(scaryVerify?{channel:'chrome'}:{})});
  try{
    const context=await browser.newContext({viewport:{width:1380,height:880},acceptDownloads:false,...(state?{storageState:state}:{})});
    return {browser,context,key,path,restored:!!state,authenticated:false,loginAttempted:false};
  }catch(error){await browser.close();throw error;}
}
export async function authenticateChannel(page,session,channel,{snapshot,waitFor,retryDisconnected=false}){
  const identity=s=>s.connected&&s.loggedIn&&String(s.username||'').toLowerCase()===USERNAME&&String(s.channel||'').toLowerCase()===channel.toLowerCase();
  const navigate=()=>page.goto(SITE+'/tv/'+channel,{waitUntil:'domcontentloaded',timeout:45000});
  const loginOnce=async()=>{
    if(process.env.BAKED_SESSION_REQUIRE_REUSE==='1')throw Error('Session reuse test forbids password login');
    if(session.loginAttempted)throw Error('Login already attempted; refusing repeated password login');
    session.loginAttempted=true;
    console.log('Authentication: submitting password once');
    await login(page,process.env.BAKED_LIVE_PASSWORD);
  };
  if(!session.restored&&!session.authenticated)await loginOnce();
  await navigate();
  let initial;
  const confirm=async()=>{
    try{return await waitFor(page,identity,'Could not confirm authenticated account and channel connection',30000);}
    catch(error){
      if(!retryDisconnected)throw error;
      const s=await snapshot(page).catch(()=>({}));
      if(s.connected||s.loggedIn)throw error;
      console.log('Disconnected socket; retrying channel navigation once');
      await page.reload({waitUntil:'domcontentloaded',timeout:45000});
      return await waitFor(page,identity,'Could not confirm authenticated account on navigation retry',30000);
    }
  };
  try{initial=await confirm();}
  catch(error){
    // Only a confirmed guest on the intended channel permits replacing an expired
    // restored session. A timeout, wrong identity or broken socket is not proof.
    const s=await snapshot(page);
    if(!session.restored||session.authenticated||session.loginAttempted||!s.connected||s.loggedIn||String(s.channel||'').toLowerCase()!==channel.toLowerCase())throw error;
    await session.context.clearCookies();
    await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
    await loginOnce();
    await navigate();
    initial=await waitFor(page,identity,'Could not confirm authenticated account after session renewal',30000);
  }
  if(!session.authenticated)console.log(session.loginAttempted?'Authentication: verified password session':'Authentication: verified restored session without password login');
  session.authenticated=true;
  if(session.key){
    const state=scopedState(await session.context.storageState());
    const data=sealSession(state,session.key);
    await fs.writeFile(session.path+'.tmp',data,{mode:0o600});
    await fs.rename(session.path+'.tmp',session.path);
    await fs.writeFile(session.path+'.verified','verified\n',{mode:0o600});
  }
  return initial;
}
