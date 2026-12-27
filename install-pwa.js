/* Only offer installation when the browser says it is available. */
(function(){
  'use strict';
  const button=document.getElementById('install');
  const modes=['standalone','fullscreen','minimal-ui','window-controls-overlay'].map(mode=>window.matchMedia('(display-mode: '+mode+')'));
  let pending=null,installedThisPage=false,prompting=false;
  function inApp(){return navigator.standalone===true||modes.some(m=>m.matches)}
  function refresh(){button.hidden=inApp()||installedThisPage||prompting||!pending}
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    pending=event;
    refresh();
  });
  window.addEventListener('appinstalled',()=>{
    installedThisPage=true;
    pending=null;
    refresh();
  });
  for(const mode of modes){
    if(mode.addEventListener)mode.addEventListener('change',refresh);
    else if(mode.addListener)mode.addListener(refresh);
  }
  window.addEventListener('pageshow',refresh);
  button.addEventListener('click',async()=>{
    if(!pending||inApp()||installedThisPage||prompting)return;
    const event=pending;
    pending=null;
    prompting=true;
    refresh();
    try{
      await event.prompt();
      const choice=await event.userChoice;
      if(choice?.outcome==='accepted')installedThisPage=true;
    }catch(error){console.warn('Installation prompt unavailable:',error)}
    finally{prompting=false;refresh()}
  });
  refresh();
})();
