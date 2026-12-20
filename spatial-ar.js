import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
let busy=false;
function animal(kind){
 const root=new T.Group(), body=new T.Group();root.add(body);
 const owl=kind==='Сова',fox=kind==='Лиса',cat=kind==='Кот',rabbit=kind==='Заяц',mouse=kind==='Мышь';
 const fur=owl?0xc38a48:fox?0xef8736:cat?0xe6a45c:rabbit?0xd9dce6:mouse?0x9ea5b6:0xd9b080;
 function ball(x,y,z,a,b,c,color,parent=body){const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color,roughness:.7}));m.position.set(x,y,z);m.scale.set(a,b,c);parent.add(m);return m}
 ball(0,.17,0,.115,.15,.095,fur);ball(0,.17,.073,.08,.105,.034,0xffefcf);
 ball(0,.34,0,.13,.115,.11,fur);
 const ears=[], limbs=[];
 for(const s of [-1,1]){
 if(rabbit||mouse){const ear=ball(s*.085,.455,0,mouse?.065:.037,mouse?.066:.115,.025,fur);ball(0,0,.65,.62,.7,.25,0xf5a7b2,ear);ears.push(ear)}
 else{const ear=new T.Mesh(new T.ConeGeometry(.05,.1,24),new T.MeshStandardMaterial({color:fur}));ear.position.set(s*.085,.44,0);ear.rotation.z=-s*.22;body.add(ear)}
 ball(s*.052,.355,.088,owl?.055:.039,owl?.059:.043,.026,0xffffff);
 ball(s*.052,.355,.111,.019,.024,.009,0x263344);
 ball(s*.047,.363,.119,.006,.007,.004,0xffffff);
 const limb=new T.Group();limb.position.set(s*.102,.235,0);body.add(limb);ball(s*.032,-.05,0,.046,.09,.055,fur,limb);limbs.push(limb);
 ball(s*.055,.045,.045,.056,.042,.075,owl?0xffb23a:fur);
 }
 if(owl){const beak=new T.Mesh(new T.ConeGeometry(.025,.055,20),new T.MeshStandardMaterial({color:0xffa52f}));beak.position.set(0,.297,.12);beak.rotation.x=Math.PI/2;body.add(beak)}
 else{ball(0,.301,.098,.052,.035,.038,0xffe6d3);ball(0,.319,.13,.022,.015,.013,0x38313b);if(fox||cat){const tail=ball(.13,.12,-.07,.05,.06,.15,fur);tail.rotation.y=.6}}
 return {root,body,limbs};
}
window.startSpatialAR=async function(kind){
 if(busy)return;busy=true;let session,renderer,overlay,source;
 const status=document.getElementById('status');const say=s=>{if(status&&status.isConnected)status.textContent=s};
 try{
 if(!navigator.xr)throw Error('WebXR не поддерживается. Откройте игру в Chrome на Android с поддержкой ARCore.');
 if(window.stopCameraForAR)window.stopCameraForAR();
 overlay=document.createElement('div');overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9999;font:18px system-ui;color:white';
 const hint=document.createElement('div');hint.style.cssText='position:absolute;top:18px;left:12px;right:80px;background:#173f55dc;padding:14px;border-radius:14px';hint.textContent='Медленно наведите камеру на пол или стол.';
 const exit=document.createElement('button');exit.textContent='Закрыть';exit.style.cssText='position:absolute;right:8px;top:18px;pointer-events:auto;padding:10px';exit.onclick=()=>session?.end();overlay.append(hint,exit);document.body.append(overlay);
 session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}});
 exit.addEventListener('beforexrselect',e=>e.preventDefault());
 renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.setSize(window.innerWidth,window.innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));await renderer.xr.setSession(session);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera();scene.add(new T.HemisphereLight(0xffffff,0x777777,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(1,2,1);scene.add(light);
 const reticle=new T.Mesh(new T.RingGeometry(.065,.085,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x55ffbb,side:T.DoubleSide}));reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
 const a=animal(kind);a.root.visible=false;scene.add(a.root);let placed=false,hit=false;
 const viewer=await session.requestReferenceSpace('viewer');source=await session.requestHitTestSource({space:viewer});
 const place=()=>{if(!hit)return;const p=new T.Vector3().setFromMatrixPosition(reticle.matrix);a.root.position.copy(p);a.root.visible=true;placed=true;hint.textContent=kind+' ожил! Обойдите персонажа. Произнесите его название.'};
 // Explicit overlay button avoids relying on screen select when DOM overlay is active.
 const placeBtn=document.createElement('button');placeBtn.textContent='Оживить здесь';placeBtn.style.cssText='position:absolute;bottom:40px;left:50%;transform:translateX(-50%);pointer-events:auto;background:#176b61;color:white;padding:18px';placeBtn.disabled=true;placeBtn.onclick=place;placeBtn.addEventListener('beforexrselect',e=>e.preventDefault());overlay.append(placeBtn);
 session.addEventListener('select',place);
 session.addEventListener('end',()=>{source?.cancel();renderer.setAnimationLoop(null);renderer.dispose();overlay.remove();busy=false;say('AR-сеанс завершён.');},{once:true});
 renderer.setAnimationLoop((time,frame)=>{if(frame){const ref=renderer.xr.getReferenceSpace();const results=frame.getHitTestResults(source);const pose=results.length&&ref?results[0].getPose(ref):null;hit=!!pose;reticle.visible=hit;if(pose){reticle.matrix.fromArray(pose.transform.matrix);placeBtn.disabled=false;if(!placed)hint.textContent='Поверхность найдена. Нажмите «Оживить здесь».'}else{placeBtn.disabled=true;if(!placed)hint.textContent='Ищем поверхность. Двигайте камеру медленно.'}}
 if(placed){a.body.position.y=.018*(1+Math.sin(time*.004));a.body.rotation.y=.2*Math.sin(time*.002);a.limbs.forEach((l,i)=>l.rotation.z=(i?1:-1)*(.35+.35*Math.sin(time*.008)));}renderer.render(scene,camera)});
 say('Пространственная AR запущена.');
 }catch(e){if(session)try{await session.end()}catch(_){};source?.cancel();renderer?.dispose();overlay?.remove();busy=false;say('AR недоступна: '+e.message+' Проверьте Chrome, Google Play Services for AR и совместимость устройства.');}
};
window.dispatchEvent(new Event('spatial-ar-ready'));