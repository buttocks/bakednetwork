/* MXC house-rules dropdown: match the wrestling tube accordion behavior. */
(function(){
 "use strict";
 if(!/^\/(?:tv|r)\/mxc\/?$/i.test(location.pathname)||window.__mxcExclusiveMotd)return;
 window.__mxcExclusiveMotd=true;
 const selector="#motd .mxc-house-rules";
 function closeOthers(detail){
  if(!detail.open||!detail.parentElement?.matches("#motd .mxc-motd"))return;
  for(const sibling of detail.parentElement.children)
   if(sibling!==detail&&sibling.matches("details[open]"))sibling.open=false;
 }
 document.addEventListener("toggle",e=>{
  if(e.target instanceof HTMLDetailsElement&&e.target.matches(selector))closeOthers(e.target);
 },true);
 document.addEventListener("click",e=>{
  const open=document.querySelector(selector+"[open]");
  if(open&&!open.contains(e.target))open.open=false;
 });
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
   const open=document.querySelector(selector+"[open]");
   if(open){open.open=false;open.querySelector("summary")?.focus();}
  }
 });
})();