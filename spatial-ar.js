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

 // Видовые признаки: силуэт и окраска должны однозначно соответствовать названию карточки.
 const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.78});
 function link(a,b,r,color){const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=new T.Vector3().subVectors(vb,va);const mesh=new T.Mesh(new T.CylinderGeometry(r*.82,r,d.length(),12),mat(color));mesh.position.copy(va).add(vb).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());body.add(mesh);return mesh}
 if(kind==='Слон'){
   ball(-.14,.31,0,.075,.16,.045,0x9ca9ad);ball(.14,.31,0,.075,.16,.045,0x9ca9ad);
   link([0,.31,.11],[0,.18,.22],.035,0x9ca9ad);link([0,.18,.22],[0,.06,.22],.027,0x9ca9ad);ball(0,.045,.22,.03,.025,.03,0x9ca9ad);
   for(const s of [-1,1])link([s*.07,.26,.1],[s*.09,.19,.15],.012,0xf4eee0);
 } else if(kind==='Лев'){
   ball(0,.34,-.015,.205,.19,.16,0x9b5528);ball(0,.34,.105,.105,.095,.045,0xe9b66f);
   ball(0,.30,.15,.025,.018,.012,0x35231b);
 } else if(kind==='Жираф'){
   ball(0,.49,-.01,.07,.27,.07,0xd7a64b);ball(0,.70,.02,.095,.09,.09,0xd7a64b);
   for(const s of [-1,1]){link([s*.05,.75,0],[s*.06,.84,0],.012,0x8b6331);ball(s*.06,.85,0,.018,.02,.018,0x8b6331)}
   for(let n=0;n<7;n++)ball((n%2?1:-1)*.05,.34+n*.055,.064,.022,.026,.009,0x8a5b2b);
 } else if(kind==='Зебра'||kind==='Тигр'){
   const stripe=kind==='Зебра'?0x252525:0x382016;
   for(let n=0;n<7;n++){const y=.10+n*.035;const q=ball((n%2?1:-1)*.035,y,.092,.012,.014,.012,stripe);q.rotation.z=(n%2?-.4:.4)}
   if(kind==='Зебра'){ball(0,.34,.095,.11,.08,.04,0xf4f0e5);for(let n=0;n<4;n++)ball(-.07+n*.045,.34,.13,.009,.075,.008,0x242424)}
   else{for(let n=0;n<4;n++)link([-.10+n*.055,.44,.03],[-.04+n*.055,.25,.08],.012,stripe)}
 } else if(kind==='Корова'||kind==='Бык'){
   ball(-.055,.23,.09,.055,.07,.018,0x292321);ball(.065,.14,.09,.05,.06,.018,0x292321);
   if(kind==='Корова'){ball(0,.055,-.01,.07,.045,.06,0xe9a2a4);for(let s of [-1,1])ball(s*.035,.015,.025,.012,.025,.012,0xd47e83)}
   for(const s of [-1,1])link([s*.06,.44,0],[s*.10,.51,-.015],.014,0xe9dfc8);
 } else if(kind==='Пчела'||kind==='Оса'){
   ball(0,.17,.13,.10,.10,.16,0xf2c52e);for(let n=0;n<3;n++)link([-.09,.12+n*.045,.16],[-.09,.22+n*.045,.16],.012,0x26211b);
   for(const s of [-1,1]){const wing=ball(s*.13,.34,-.015,.13,.025,.075,0xdcecf2);wing.rotation.z=s*.28}
 } else if(kind==='Черепаха'){
   ball(0,.25,-.015,.18,.14,.17,0x567b3e);ball(0,.28,-.015,.145,.12,.14,0x8caa54);
   for(let n=0;n<5;n++)ball((n-2)*.045,.30,.09,.025,.045,.012,0x536d35);
   ball(0,.20,.18,.045,.045,.06,0x7d9d4f);
 } else if(kind==='Верблюд'){
   ball(-.05,.42,-.01,.075,.13,.07,0xb9854d);ball(.06,.43,-.01,.075,.13,.07,0xb9854d);
   link([0,.30,0],[0,.55,-.02],.045,0xc69a63);
 } else if(kind==='Пингвин'){
   ball(0,.19,.095,.075,.13,.025,0xf6f3e8);ball(0,.30,.13,.06,.045,.025,0xffa52f);
   for(const s of [-1,1]){const wing=ball(s*.13,.23,0,.035,.12,.035,0x252b35);wing.rotation.z=-s*.35}
 } else if(kind==='Утка'||kind==='Аист'||kind==='Лебедь'||kind==='Орёл'||kind==='Павлин'||kind==='Страус'||kind==='Сова'){
   const beakColor=kind==='Орёл'?0xffb52e:0xe9a23b;
   link([0,.31,.12],[0,.28,.22],.025,beakColor);
   if(kind==='Лебедь'||kind==='Аист'||kind==='Страус')link([0,.32,0],[0,.59,.02],.035,fur);
   if(kind==='Павлин'){const fan=ball(0,.26,-.14,.22,.24,.035,0x168b78);fan.rotation.z=.1;for(let n=0;n<5;n++)ball((n-2)*.07,.38,-.11,.025,.035,.018,0x2774a1)}
 } else if(kind==='Лошадь'||kind==='Пони'||kind==='Конь'){
   link([0,.28,-.015],[0,.48,.015],.055,fur);ball(0,.51,.04,.075,.07,.075,fur);
   ball(0,.55,-.025,.045,.07,.018,0x493326);
 } else if(kind==='Олень'||kind==='Лось'){
   for(const s of [-1,1]){link([s*.045,.43,0],[s*.11,.55,0],.012,0x76502d);link([s*.11,.55,0],[s*.15,.62,0],.009,0x76502d);link([s*.11,.55,0],[s*.06,.61,0],.009,0x76502d)}
 } else if(kind==='Кенгуру'){
   ball(0,.12,-.14,.07,.06,.20,fur);ball(0,.27,.02,.11,.15,.08,fur);
   for(const s of [-1,1])link([s*.05,.42,0],[s*.07,.52,0],.018,fur);
 } else if(kind==='Коза'||kind==='Овца'){
   ball(0,.24,0,.16,.13,.13,kind==='Овца'?0xe9e3d8:fur);
   if(kind==='Овца')for(let n=0;n<7;n++)ball((n%3-1)*.07,.30+Math.floor(n/3)*.045,.07,.05,.045,.04,0xf7f1e8);
 }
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