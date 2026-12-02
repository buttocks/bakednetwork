/* BEGIN WRESTLETUBE HEADER ACCORDION */
(function(){
 if(!/^\/(tv|r)\/wrestling\/?$/i.test(location.pathname)||window.__wtHeaderAccordion)return;
 window.__wtHeaderAccordion=true;
 const selector='#motd .wt-info-bar.wt-sections-v5>details';
 document.addEventListener('toggle',function(e){
  const menu=e.target;
  if(!(menu instanceof HTMLDetailsElement)||!menu.open||!menu.matches(selector))return;
  for(const other of document.querySelectorAll(selector))if(other!==menu&&other.open)other.open=false;
 },true);
})();
/* END WRESTLETUBE HEADER ACCORDION */

/* Exclusive native MOTD dropdowns. Preserve existing content and layout. */
(function(){
 "use strict";
 if(!/^\/(?:tv|r)\/wrestling[2-5]?\/?$/i.test(location.pathname)||window.__wtExclusiveMotd)return;
 window.__wtExclusiveMotd=true;
 const selector="#motd .wts-bar,#motd .wt-info-bar";
 function closeOthers(detail){
  if(!detail.open||!detail.parentElement?.matches(selector))return;
  for(const sibling of detail.parentElement.children)if(sibling!==detail&&sibling.matches("details[open]"))sibling.open=false;
 }
 document.addEventListener("toggle",e=>{if(e.target instanceof HTMLDetailsElement)closeOthers(e.target)},true);
})();
