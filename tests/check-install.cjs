const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('install-pwa.js','utf8');
function setup(standalone=false,ios=false){
  const events={},clicks={},modes={};
  const button={hidden:true,addEventListener:(n,f)=>clicks[n]=f};
  const window={matchMedia:q=>modes[q]={matches:standalone&&q==='(display-mode: standalone)',addEventListener(n,f){this.change=f}},addEventListener:(n,f)=>events[n]=f};
  vm.runInNewContext(source,{window,navigator:{standalone:ios},document:{getElementById:()=>button},console});
  const offer=outcome=>events.beforeinstallprompt({preventDefault(){},prompt:async()=>{},userChoice:Promise.resolve({outcome})});
  return {button,events,clicks,modes,offer};
}
(async()=>{
  let t=setup();assert(t.button.hidden,'Hidden before browser offer');t.offer('accepted');assert(!t.button.hidden,'Visible only after offer');await t.clicks.click();assert(t.button.hidden,'Hidden after accepted');t.events.appinstalled();assert(t.button.hidden,'Hidden after installation');
  t=setup(true);t.offer('accepted');assert(t.button.hidden,'Hidden in standalone app');
  t=setup(false,true);t.offer('accepted');assert(t.button.hidden,'Hidden in iOS standalone');
  t=setup();t.offer('dismissed');await t.clicks.click();assert(t.button.hidden,'Hide consumed prompt');t.offer('dismissed');assert(!t.button.hidden,'Show when browser offers again');
  t=setup();t.offer('accepted');const mode=t.modes['(display-mode: standalone)'];mode.matches=true;mode.change();assert(t.button.hidden,'Hide on display mode change');
  console.log('PWA install visibility: all cases passed');
})().catch(e=>{console.error(e);process.exitCode=1});
