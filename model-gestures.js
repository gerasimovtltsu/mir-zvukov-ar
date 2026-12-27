/* Shared touch/mouse controls for the marker-anchored model and the 3D gallery. */
(function(global){
'use strict';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function attach({T,element,getTarget,getCamera,enabled=()=>true}){
 const pointers=new Map(),initial=new WeakMap();
 let mode='rotate',disposed=false;
 function target(){
  const o=getTarget();
  if(!o)return null;
  if(!initial.has(o))initial.set(o,{position:o.position.clone(),quaternion:o.quaternion.clone(),scale:o.scale.clone()});
  return o;
 }
 function snapshot(){
  const p=[...pointers.values()];
  if(p.length===1)return {x:p[0].x,y:p[0].y,n:1,d:0};
  if(p.length>=2)return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,n:2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)};
  return null;
 }
 function move(o,dx,dy){
  const camera=getCamera(),rect=element.getBoundingClientRect();
  if(!camera||!o.parent||!rect.width||!rect.height)return;
  // Use the active tracking projection, not the camera aspect or screen size.
  // AR.js can set projectionMatrix without updating projectionMatrixInverse.
  camera.updateWorldMatrix(true,false);
  o.updateWorldMatrix(true,false);
  const ndc=o.getWorldPosition(new T.Vector3()).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
  if(![ndc.x,ndc.y,ndc.z].every(Number.isFinite)||ndc.z < -1||ndc.z > 1)return;
  ndc.x=clamp(ndc.x+dx*2/rect.width,-.88,.88);
  ndc.y=clamp(ndc.y-dy*2/rect.height,-.88,.88);
  const world=ndc.applyMatrix4(new T.Matrix4().copy(camera.projectionMatrix).invert()).applyMatrix4(camera.matrixWorld);
  const local=o.parent.worldToLocal(world);
  if(![local.x,local.y,local.z].every(Number.isFinite))return;
  const base=initial.get(o).position;
  o.position.copy(local.sub(base).clampLength(0,3).add(base));
 }
 function zoom(o,ratio){
  if(!Number.isFinite(ratio)||ratio<=0)return;
  const base=initial.get(o).scale;
  if(!base.x)return;
  const factor=clamp(o.scale.x/base.x*ratio,.45,2.2);
  o.scale.copy(base).multiplyScalar(factor);
 }
 function rotate(o,dx,dy){
  o.rotation.order='YXZ';
  o.rotation.y=(o.rotation.y+dx*.012)%(2*Math.PI);
  o.rotation.x=clamp(o.rotation.x+dy*.010,-Math.PI/2,Math.PI/2);
 }
 function cancel(){
  const ids=[...pointers.keys()];pointers.clear();
  for(const id of ids){try{if(element.hasPointerCapture?.(id))element.releasePointerCapture(id)}catch(e){}}
 }
 function down(e){
  if(disposed||!enabled()||!target()||(e.pointerType==='mouse'&&e.button!==0)||pointers.size>=2)return;
  e.preventDefault();e.stopPropagation();
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{element.setPointerCapture(e.pointerId)}catch(err){}
 }
 function update(e){
  if(!pointers.has(e.pointerId))return;
  if(!enabled()){cancel();return}
  e.preventDefault();e.stopPropagation();
  const before=snapshot();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const after=snapshot(),o=target();
  if(!o||!before||!after)return;
  const dx=after.x-before.x,dy=after.y-before.y;
  if(!dx&&!dy)return;
  o.userData.manual=true;
  if(after.n===2){
   move(o,dx,dy);
   if(before.d>4&&after.d>4)zoom(o,after.d/before.d);
  }else if(mode==='move')move(o,dx,dy);
  else rotate(o,dx,dy);
 }
 function end(e){
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);
  try{if(element.hasPointerCapture?.(e.pointerId))element.releasePointerCapture(e.pointerId)}catch(err){}
 }
 function wheel(e){
  if(!enabled())return;
  const o=target();if(!o)return;
  e.preventDefault();e.stopPropagation();
  o.userData.manual=true;zoom(o,Math.exp(clamp(-e.deltaY*.0015,-.4,.4)));
 }
 const events={pointerdown:down,pointermove:update,pointerup:end,pointercancel:end,lostpointercapture:end,wheel};
 for(const [name,fn] of Object.entries(events))element.addEventListener(name,fn,{passive:false});
 return {
  setMode(next){mode=next==='move'?'move':'rotate';cancel()},
  cancel,
  reset(){cancel();const o=target();if(!o)return;const base=initial.get(o);o.position.copy(base.position);o.quaternion.copy(base.quaternion);o.scale.copy(base.scale);o.userData.manual=false},
  dispose(){disposed=true;cancel();for(const [name,fn] of Object.entries(events))element.removeEventListener(name,fn)}
 };
}
function bindButtons(controller,rotate,move,reset){
 function choose(mode){controller.setMode(mode);rotate.setAttribute('aria-pressed',String(mode==='rotate'));move.setAttribute('aria-pressed',String(mode==='move'))}
 rotate.onclick=()=>choose('rotate');move.onclick=()=>choose('move');reset.onclick=()=>{controller.reset();choose('rotate')};choose('rotate');
}
global.ModelGestures=Object.freeze({attach,bindButtons});
})(globalThis);
