/* Original low-poly educational figures. Every catalog name has an explicit builder.
   The teacher's original lesson texts are not part of this module. */
(function(global){
'use strict';
const names=['Медведь','Слон','Тигр','Машина','Лев','Зебра','Кенгуру','Лебедь','Олень','Верблюд','Лиса','Черепаха','Обезьяна','Белка','Лошадь','Жираф','Муравей','Оса','Бык','Лось','Жук','Корова','Страус','Рыба','Ягуар','Лягушка','Пингвин','Енот','Тим','Том','Коза','Подарок','Яблоко','Морковь','Воздушный шар','Мышь','Аист','Овца','Сова','Утка','Паук','Краб','Волк','Орёл','Кубокот','Мешок','Пони','Кот','Цветок','Конь','Пёс','Павлин','Сердце','Дворец','Горы','Пустыня','Лодка'];
function create(T,name){
 if(!names.includes(name))throw new Error('Нет модели для карточки «'+name+'»');
 const root=new T.Group(),body=new T.Group(),g=new T.Group();root.add(body);body.add(g);
 const dark=0x292a30,cream=0xffecd5,white=0xfffaf1,orange=0xe87f32;
 const mats=new Map(),moving=[];
 function mesh(geo,color,p,scale,parent=g){let m=mats.get(color);if(!m){m=new T.MeshStandardMaterial({color,roughness:.78});mats.set(color,m)}const o=new T.Mesh(geo,m);o.position.set(...p);if(scale)o.scale.set(...scale);parent.add(o);return o}
 function egg(x,y,z,a,b,c,k,parent=g){return mesh(new T.SphereGeometry(1,20,14),k,[x,y,z],[a,b,c],parent)}
 function box(x,y,z,a,b,c,k,parent=g){return mesh(new T.BoxGeometry(a,b,c),k,[x,y,z],null,parent)}
 function rod(a,b,r,k,r2=r,parent=g){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const o=mesh(new T.CylinderGeometry(r2,r,d.length(),14),k,v.clone().add(w).multiplyScalar(.5).toArray(),null,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 function cone(a,b,r,k,parent=g){return rod(a,b,r,k,0,parent)}
 function joint(x,y,z,axis,amp,phase=0,speed=3){const q=new T.Group();q.position.set(x,y,z);g.add(q);moving.push({q,axis,amp,phase,speed});return q}
 function eyes(x,y,z,r=.035){for(const s of [-1,1]){egg(x+s*r*1.6,y,z,r,r*1.1,r*.48,white);egg(x+s*r*1.6,y,z+r*.39,r*.58,r*.75,r*.30,dark)}}
 function ears(y,z,k,point=true){for(const s of [-1,1]){if(point){cone([s*.12,y,z],[s*.17,y+.20,z],.085,k);cone([s*.12,y+.025,z+.06],[s*.16,y+.14,z+.035],.043,0xe9a4a9)}else{egg(s*.15,y+.055,z,.09,.10,.045,k);egg(s*.15,y+.06,z+.035,.052,.058,.018,cream)}}}
 function tail(k,long=.43,thick=.045){const q=joint(0,.41,-.43,'y',.24,0,3);rod([0,0,0],[0,.12,-long*.55],thick,k,thick*.8,q);rod([0,.12,-long*.55],[0,.22,-long],thick*.8,k,thick*.5,q);return q}
 function quad(o={}){
 const k=o.color??0xbf8750,h=o.h??.47,w=o.w??.22,L=o.L??.44,leg=o.leg??.28,headY=o.headY??h+.19,headZ=L+.03,hr=o.hr??.18;
 egg(0,h,0,w,.23,L,k);
 for(const x of [-1,1])for(const z of [-1,1]){const q=joint(x*w*.68,h-.12,z*L*.65,'x',.15,(x===z?0:Math.PI),4);rod([0,0,0],[0,-leg,0],o.foot??.065,k,o.foot??.055,q);egg(0,-leg,.025,o.foot??.07,.05,.09,o.hoof??k,q)}
 if(headY>h+.32)rod([0,h+.08,L*.65],[0,headY-.10,headZ],o.neck??.10,k,(o.neck??.10)*.78);
 else egg(0,h+.10,L*.65,.14,.18,.17,k);
 egg(0,headY,headZ,hr,hr*.94,hr*.90,k);
 if(o.muzzle!==false){egg(0,headY-.055,headZ+hr*.74,hr*.72,hr*.47,hr*.60,o.snout??cream);egg(0,headY-.015,headZ+hr*1.22,hr*.30,hr*.19,hr*.15,o.nose??dark)}
 eyes(0,headY+.035,headZ+hr*.80,hr*.21);
 if(o.ears!==false)ears(headY+hr*.58,headZ,k,o.point!==false);
 if(o.tail!==false)tail(k,o.tailLength??.36,o.tailThick??.038);
 return {k,h,w,L,headY,headZ,hr};
 }
 function whiskers(y,z){for(const s of [-1,1])for(let i=0;i<3;i++)rod([s*.08,y+i*.025,z],[s*.24,y+(i-1)*.055,z+.02],.006,white)}
 function cat(k,collar,cube=false){
 if(cube){box(0,.28,0,.53,.42,.45,k);box(0,.65,.25,.44,.38,.35,k);ears(.81,.25,k);eyes(0,.68,.44,.044);egg(0,.59,.45,.05,.035,.025,dark);for(const x of [-1,1])for(const z of [-1,1])box(x*.18,.05,z*.16,.13,.12,.17,k);tail(k,.30,.055);whiskers(.59,.47);return}
 const a=quad({color:k,L:.34,h:.39,leg:.24,hr:.19,tailLength:.52,tailThick:.045,snout:cream});whiskers(a.headY-.07,a.headZ+.19);
 if(collar){const ring=mesh(new T.TorusGeometry(.142,.026,10,32),collar,[0,a.h+.12,a.L*.70],null);ring.rotation.x=Math.PI/2;egg(0,a.h+.07,a.L*.70+.15,.036,.038,.025,0xf5c54d)}
 }
 function stripes(a,k){for(let i=-3;i<=3;i++){const z=i*a.L/5,fac=Math.sqrt(1-(z/a.L)**2);const ring=mesh(new T.TorusGeometry(1,.052,8,36),k,[0,a.h,z],[a.w*fac,.23*fac,.34]);ring.rotation.z=.12*Math.sin(i)}}
 function spots(a,k){for(const s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++){const z=(i-1.5)*a.L*.42,y=a.h+(j-1)*.105,x=s*a.w*Math.sqrt(Math.max(.12,1-(z/a.L)**2-((y-a.h)/.23)**2));egg(x,y,z,.015,.037,.044,k)}}
 function antlers(a,moose){for(const s of [-1,1]){const p=[s*.105,a.headY+.12,a.headZ],q=[s*.24,a.headY+.42,a.headZ-.06];rod(p,q,.022,0x79502d,.016);for(let n=0;n<3;n++)rod([s*(.16+n*.035),a.headY+.25+n*.065,a.headZ-.03],[s*(.28+n*.035),a.headY+.38+n*.09,a.headZ+.02],.015,0x79502d,.008);if(moose)egg(s*.25,a.headY+.36,a.headZ-.05,.14,.085,.025,0x987044)}}
 function horse(k,pony,zebra=false){const a=quad({color:k,L:.47,h:pony?.48:.60,leg:pony?.28:.39,headY:pony?.78:.97,hr:.16,neck:.115,tail:false,hoof:dark,snout:zebra?dark:0xa27b58});egg(0,a.headY-.07,a.headZ+.15,.115,.095,.17,zebra?dark:k);for(let i=0;i<6;i++)egg(0,a.h+.17+i*.055,a.L*.36+i*.026,.055,.085,.06,zebra?dark:0x49332b);const q=tail(zebra?white:0x49332b,.43,.045);egg(0,.22,-.43,.055,.08,.14,dark,q);if(zebra)stripes(a,dark)}
 function upright(k,o={}){egg(0,.35,0,o.w??.23,.29,.19,k);egg(0,.32,.15,.14,.20,.06,o.belly??cream);egg(0,.69,.035,.19,.19,.18,k);eyes(0,.72,.18,.045);for(const s of [-1,1]){const q=joint(s*.20,.44,0,'z',.20,s*1.5,4);egg(s*.055,-.11,0,.08,.17,.08,k,q);egg(s*.12,.07,.07,.12,.075,.16,k)}if(o.ears!==false)ears(.80,.025,k,o.point??false)}
 function bird(k,o={}){const y=o.y??.34,neck=o.neck??.25,headY=y+neck+.13;egg(0,y,0,.20,.19,.33,k);if(o.penguin){egg(0,.40,.16,.15,.26,.09,white);egg(0,.45,0,.20,.33,.20,k)}else rod([0,y+.04,.18],[0,headY-.06,.24],o.neckWidth??.07,k,.065);egg(0,headY,.25,o.headSize??.12,o.headSize??.12,.12,k);eyes(0,headY+.025,.35,.027);const bill=o.bill??0xf6a42c;if(o.flat)egg(0,headY-.035,.40,.095,.043,.15,bill);else cone([0,headY-.025,.34],[0,headY-.045,.34+(o.beak??.16)],.065,bill);
 for(const s of [-1,1]){const q=joint(s*.16,y+.02,-.02,'z',o.penguin?.18:.40,s*Math.PI/2,5);const wing=egg(s*.10,0,-.045,.14,.075,.24,o.wing??k,q);wing.rotation.y=s*.25;rod([s*.08,y-.11,0],[s*.08,.065,0],.025,o.legs??bill);egg(s*.09,.05,.07,.07,.035,.11,o.legs??bill)}
 if(!o.penguin)cone([0,y,-.23],[0,y+.07,-.52],.13,o.wing??k);
 return {y,headY};}
 function bug(k,o={}){const n=o.n??6;egg(0,.23,-.19,o.width??.16,.14,.25,k);egg(0,.22,.11,.11,.11,.13,o.mid??k);egg(0,.23,.30,.105,.10,.10,o.head??k);eyes(0,.25,.38,.024);
 for(const s of [-1,1])for(let i=0;i<n/2;i++){const z=-.21+i*.16,q=joint(s*.085,.19,z,'y',.14,i+s,6);rod([0,0,0],[s*.17,.045,.02],.021,dark,.018,q);rod([s*.17,.045,.02],[s*.26,-.14,.07],.018,dark,.013,q)}
 if(o.antenna!==false)for(const s of [-1,1]){rod([s*.04,.29,.34],[s*.11,.44,.48],.012,dark);egg(s*.11,.44,.48,.026,.026,.026,dark)}
 if(o.wings)for(const s of [-1,1]){const q=joint(s*.06,.30,.03,'z',.65,s*Math.PI,13);const w=egg(s*.19,.01,-.11,.22,.026,.16,0xd4eaf2,q);w.rotation.y=s*.30}
 if(o.stripes)for(let i=0;i<3;i++){const z=-.30+i*.11;mesh(new T.TorusGeometry(1,.12,8,28),dark,[0,.23,z],[.15,.135,.12])}
 }
 switch(name){
 case 'Тим':cat(0x9ca9be,0x53a66e);break;
 case 'Том':cat(0xe9a15d,0x396ecb);break;
 case 'Кот':cat(0xd88e48,null);break;
 case 'Кубокот':cat(0xe6a24e,null,true);break;
 case 'Медведь':quad({color:0x896044,w:.30,L:.43,hr:.23,point:false,foot:.105,tail:false,snout:0xcda77f});break;
 case 'Слон':{const k=0x8c9cae,a=quad({color:k,w:.29,L:.45,h:.52,hr:.24,point:false,ears:false,muzzle:false,foot:.095,tailLength:.26});for(const s of [-1,1]){const q=joint(s*.17,a.headY,a.headZ,'y',.12,s,3);egg(s*.12,0,0,.15,.24,.055,k,q);egg(s*.12,0,.045,.10,.17,.023,0xc0adbd,q);cone([s*.10,a.headY-.13,a.headZ+.13],[s*.14,a.headY-.19,a.headZ+.33],.028,cream)}rod([0,a.headY-.05,a.headZ+.17],[0,.38,a.headZ+.29],.074,k,.06);rod([0,.38,a.headZ+.29],[0,.18,a.headZ+.35],.06,k,.045);rod([0,.18,a.headZ+.35],[0,.20,a.headZ+.48],.045,k,.038);break}
 case 'Лев':{const a=quad({color:0xd9a04d,point:false,tailLength:.52});egg(0,a.headY,a.headZ-.035,.275,.28,.16,0x9e5429);egg(0,a.headY,a.headZ+.095,.15,.16,.08,0xe6b46d);eyes(0,a.headY+.045,a.headZ+.175,.037);egg(0,a.headY-.065,a.headZ+.18,.115,.07,.06,cream);egg(0,a.headY-.025,a.headZ+.235,.04,.025,.02,dark);ears(a.headY+.18,a.headZ,0xe6b46d,false);egg(0,.62,-.91,.068,.075,.07,0x9e5429);break}
 case 'Тигр':{const a=quad({color:0xe98b31,point:false,tailLength:.49});stripes(a,dark);for(const s of [-1,1])for(let i=0;i<2;i++)rod([s*.065,a.headY+.11-i*.06,a.headZ+.13],[s*.15,a.headY+.09-i*.06,a.headZ+.08],.013,dark);break}
 case 'Ягуар':{const a=quad({color:0xd8a943,point:false,tailLength:.55});spots(a,0x50351c);break}
 case 'Лиса':{const a=quad({color:0xe87b31,L:.36,hr:.17,tail:false});const q=joint(0,.40,-.33,'y',.28,0,3);const f=egg(0,.13,-.30,.14,.14,.32,orange,q);f.rotation.x=.22;egg(0,.19,-.52,.10,.10,.13,cream,q);break}
 case 'Волк':quad({color:0x78838b,L:.43,hr:.17,snout:0xcad0ce,tailLength:.46,tailThick:.064});break;
 case 'Пёс':{const a=quad({color:0xb8895b,ears:false,snout:cream,L:.34,hr:.19,tailLength:.27});for(const s of [-1,1])egg(s*.18,a.headY-.065,a.headZ,.085,.18,.055,0x68452e);break}
 case 'Енот':{const a=quad({color:0x92969a,L:.35,hr:.18,point:false,tail:false});for(const s of [-1,1])egg(s*.076,a.headY+.03,a.headZ+.15,.075,.05,.025,dark);eyes(0,a.headY+.03,a.headZ+.18,.034);const q=joint(0,.39,-.33,'y',.23,0,3);egg(0,.08,-.24,.095,.10,.30,0x92969a,q);for(let i=0;i<4;i++)egg(0,.08,-.07-i*.11,.10,.105,.035,dark,q);break}
 case 'Лошадь':case 'Конь':horse(0x925c36,false);break;
 case 'Пони':horse(0xcc9b65,true);break;
 case 'Зебра':horse(white,false,true);break;
 case 'Жираф':{const a=quad({color:0xe2b351,h:.60,leg:.40,headY:1.35,hr:.15,neck:.085,hoof:0x765034,tailLength:.38});spots(a,0x96602e);for(const s of [-1,1]){rod([s*.07,1.43,a.headZ],[s*.08,1.60,a.headZ],.023,0xa36a35);egg(s*.08,1.60,a.headZ,.035,.035,.035,0x80502a)}for(let i=0;i<5;i++)egg(.078,.78+i*.10,a.headZ-.035,.012,.035,.035,0x96602e);break}
 case 'Верблюд':{const a=quad({color:0xbe8d55,h:.57,leg:.39,headY:1.05,hr:.15,neck:.11,point:false,hoof:0x795339});for(const z of [-.22,.16])egg(0,.87,z,.18,.23,.18,a.k);break}
 case 'Олень':case 'Лось':{const moose=name==='Лось',a=quad({color:moose?0x76533b:0xc38f58,h:.57,leg:.38,headY:.90,hr:moose?.20:.15,hoof:dark,tailLength:.13});antlers(a,moose);if(moose)egg(0,a.headY-.075,a.headZ+.15,.16,.105,.15,0x866447);break}
 case 'Корова':case 'Бык':{const cow=name==='Корова',a=quad({color:cow?white:0x79543b,w:.26,h:.52,leg:.34,hr:.21,point:false,hoof:dark,snout:0xe6a0a5});if(cow){spots(a,dark);egg(0,.24,-.08,.15,.10,.17,0xe5a2a3);for(const x of [-1,1])for(const z of [-1,1])rod([x*.07,.23,z*.08-.08],[x*.07,.11,z*.08-.08],.022,0xe5a2a3)}for(const s of [-1,1])cone([s*.13,a.headY+.12,a.headZ],[s*(cow?.24:.33),a.headY+.28,a.headZ],.045,cream);break}
 case 'Коза':case 'Овца':{const sheep=name==='Овца',a=quad({color:sheep?0xf0e7d5:0xb7afa2,L:.36,hr:.14,hoof:dark,tailLength:.14});if(sheep){for(let i=0;i<12;i++){const t=i*Math.PI/6;egg(Math.cos(t)*.18,a.h+Math.sin(t)*.17,0,.11,.11,.32,white)}}else{for(const s of [-1,1])cone([s*.085,a.headY+.10,a.headZ],[s*.13,a.headY+.32,a.headZ-.06],.043,0x7d6953);cone([0,a.headY-.10,a.headZ+.13],[0,a.headY-.27,a.headZ+.10],.055,cream)}break}
 case 'Кенгуру':{upright(0xb98a56,{point:true});for(const s of [-1,1]){egg(s*.16,.13,.12,.12,.12,.25,0xb98a56);cone([s*.10,.80,.02],[s*.15,1.10,.02],.072,0xb98a56)}const q=joint(0,.25,-.12,'y',.22,0,3);egg(0,.01,-.39,.09,.10,.42,0xb98a56,q);egg(0,.31,.20,.12,.10,.045,0x9a6e43);break}
 case 'Обезьяна':{upright(0x916345,{ears:true});egg(0,.67,.17,.15,.14,.055,0xdab18b);eyes(0,.73,.222,.036);egg(0,.61,.23,.075,.042,.024,0xc58a72);const q=joint(0,.22,-.14,'y',.34,0,3);rod([0,0,0],[0,.12,-.35],.04,0x916345,.034,q);rod([0,.12,-.35],[0,.42,-.45],.034,0x916345,.03,q);rod([0,.42,-.45],[0,.53,-.25],.03,0x916345,.025,q);break}
 case 'Белка':{upright(0xb96e35,{point:true});const q=joint(0,.23,-.12,'y',.18,0,3);egg(0,.35,-.28,.14,.40,.16,0xc77a3b,q);egg(0,.65,-.18,.15,.23,.17,0xc77a3b,q);egg(0,.29,.24,.075,.095,.08,0x8f5632);break}
 case 'Мышь':{const a=quad({color:0xa3a5b1,L:.29,h:.24,leg:.12,w:.16,hr:.15,point:false,foot:.035,tail:false});for(const s of [-1,1]){egg(s*.15,a.headY+.10,a.headZ,.10,.11,.05,0xa3a5b1);egg(s*.15,a.headY+.10,a.headZ+.04,.065,.075,.017,0xeba9b6)}rod([0,.19,-.26],[0,.09,-.65],.022,0xc89ca8,.012);whiskers(a.headY-.055,a.headZ+.15);break}
 case 'Черепаха':{egg(0,.29,0,.30,.25,.40,0x477344);egg(0,.31,0,.26,.22,.35,0x9eaa54);for(let i=0;i<6;i++){const t=i*Math.PI/3;egg(Math.cos(t)*.17,.43,Math.sin(t)*.23,.072,.036,.085,0x637b3e)}egg(0,.18,.42,.105,.095,.15,0x759d4e);eyes(0,.205,.54,.028);for(const s of [-1,1])for(const z of [-1,1]){const q=joint(s*.23,.13,z*.22,'y',.18,s*z,4);egg(s*.085,0,0,.14,.06,.10,0x759d4e,q)}cone([0,.15,-.34],[0,.12,-.49],.05,0x759d4e);break}
 case 'Лягушка':{const k=0x72ad48;egg(0,.22,0,.27,.20,.25,k);egg(0,.37,.16,.25,.14,.19,k);for(const s of [-1,1]){egg(s*.14,.48,.22,.08,.09,.08,k);egg(s*.14,.50,.28,.047,.05,.025,white);egg(s*.14,.50,.30,.024,.03,.013,dark);egg(s*.24,.12,-.04,.14,.10,.22,k);egg(s*.23,.055,.19,.10,.035,.14,k);rod([s*.13,.26,.20],[s*.19,.06,.33],.045,k)}egg(0,.23,.20,.17,.09,.08,0xc3df81);break}
 case 'Рыба':{egg(0,.35,0,.18,.25,.40,0x55a7d6);egg(0,.27,.02,.15,.13,.32,0xc5e7ee);for(const s of [-1,1]){egg(s*.15,.42,.23,.034,.05,.048,white);egg(s*.18,.42,.24,.016,.027,.027,dark);const f=egg(s*.19,.27,-.01,.07,.10,.17,0xf1ad42);f.rotation.z=s*.30}cone([0,.50,-.05],[0,.76,-.10],.12,0xf1ad42);const q=joint(0,.35,-.36,'y',.45,0,6);const f=box(0,0,-.15,.045,.36,.25,0xf1ad42,q);f.rotation.x=.3;break}
 case 'Лебедь':{const b=bird(white,{y:.23,neck:.52,neckWidth:.065,flat:true,legs:dark,wing:white});break}
 case 'Утка':bird(0xf6d16c,{y:.28,neck:.20,flat:true,wing:0xe6b54d});break;
 case 'Аист':bird(white,{y:.65,neck:.42,neckWidth:.055,beak:.30,bill:0xd64c38,legs:0xd64c38,wing:dark,headSize:.10});break;
 case 'Страус':bird(0x544d42,{y:.59,neck:.57,neckWidth:.055,bill:0xc9a17c,legs:0xc9a17c,wing:white,headSize:.10});break;
 case 'Пингвин':bird(0x313846,{y:.38,neck:.20,penguin:true,headSize:.16,wing:0x313846});break;
 case 'Орёл':bird(0x805234,{y:.36,neck:.19,bill:0xe8a72c,wing:0x503f32,beak:.17});egg(0,.68,.25,.12,.13,.13,white);eyes(0,.70,.36,.027);break;
 case 'Сова':{egg(0,.34,0,.25,.31,.20,0xa36b3d);egg(0,.29,.17,.17,.20,.06,cream);egg(0,.68,.025,.25,.20,.18,0xa36b3d);for(const s of [-1,1]){cone([s*.15,.76,0],[s*.20,.94,0],.08,0xa36b3d);egg(s*.105,.69,.17,.11,.115,.045,cream);egg(s*.105,.69,.21,.062,.065,.022,0xf3b548);egg(s*.105,.69,.23,.033,.036,.012,dark);const q=joint(s*.20,.37,0,'z',.3,s,5);egg(s*.05,-.05,0,.09,.23,.12,0x805130,q);egg(s*.12,.055,.10,.085,.05,.12,0xf0ab37)}cone([0,.62,.18],[0,.56,.27],.055,0xf0ab37);break}
 case 'Павлин':{bird(0x236f96,{y:.30,neck:.35,wing:0x288e72});for(let i=0;i<9;i++){const t=(i-4)*.26;const p=[Math.sin(t)*.50,.36+Math.cos(t)*.54,-.27];rod([0,.30,-.20],p,.025,0x268b6e,.018);const f=egg(...p,.095,.17,.045,0x328c64);f.rotation.z=-t;egg(p[0],p[1]+.035,p[2]+.04,.055,.073,.018,0xe3b64b);egg(p[0],p[1]+.035,p[2]+.056,.032,.046,.012,0x2060a5)}break}
 case 'Муравей':bug(0x6a3d2c,{width:.13,mid:0x613726});break;
 case 'Оса':bug(0xf1c42e,{width:.14,mid:dark,head:0xe6b62b,wings:true,stripes:true});break;
 case 'Жук':bug(0x356d45,{width:.22,head:dark,mid:dark});rod([0,.36,-.40],[0,.37,.03],.013,dark);break;
 case 'Паук':bug(0x55403a,{width:.23,n:8,antenna:false});break;
 case 'Краб':{const k=0xd86b4a;egg(0,.21,0,.31,.14,.21,k);for(const s of [-1,1]){rod([s*.12,.25,.12],[s*.12,.42,.15],.027,k);egg(s*.12,.43,.15,.048,.048,.048,white);egg(s*.12,.44,.19,.024,.026,.018,dark);for(let i=0;i<4;i++){const z=-.16+i*.10,q=joint(s*.22,.16,z,'y',.17,i,5);rod([0,0,0],[s*.15,.02,0],.033,k,.025,q);rod([s*.15,.02,0],[s*.25,-.12,.07],.025,k,.014,q)}rod([s*.23,.20,.10],[s*.41,.24,.32],.048,k);egg(s*.43,.24,.35,.11,.085,.10,k);cone([s*.38,.24,.39],[s*.32,.24,.56],.062,k);cone([s*.48,.24,.39],[s*.51,.24,.55],.062,k)}break}
 case 'Машина':{box(0,.22,0,.50,.22,.90,0xe34f4d);box(0,.43,-.06,.40,.25,.45,0x68b6d5);box(0,.57,-.06,.43,.045,.46,0xe34f4d);for(const s of [-1,1]){for(const z of [-.29,.29]){rod([s*.24,.13,z],[s*.31,.13,z],.13,dark);rod([s*.31,.13,z],[s*.325,.13,z],.065,0xc6c8cf)}egg(s*.17,.24,.455,.065,.04,.022,0xffe8a5)}break}
 case 'Подарок':{box(0,.30,0,.57,.60,.57,0xdd5478);box(0,.61,0,.63,.09,.63,0xe96988);box(0,.32,0,.105,.65,.59,0xf8d56b);box(0,.32,0,.59,.65,.105,0xf8d56b);for(const s of [-1,1]){const e=egg(s*.11,.71,0,.14,.055,.07,0xf8d56b);e.rotation.z=s*.4}break}
 case 'Яблоко':{egg(0,.28,0,.25,.27,.25,0xdd453b);egg(-.10,.38,0,.16,.15,.22,0xe35140);egg(.10,.38,0,.16,.15,.22,0xe35140);rod([0,.50,0],[.04,.68,0],.027,0x80522d);const leaf=egg(.12,.61,0,.14,.035,.065,0x4d9d4c);leaf.rotation.z=.4;break}
 case 'Морковь':{cone([0,.67,0],[0,.05,0],.20,0xef8c2f);for(const s of [-1,0,1]){const e=egg(s*.08,.82,0,.065,.22,.05,0x459647);e.rotation.z=-s*.5}for(let i=0;i<3;i++)rod([-.10+i*.02,.48-i*.12,.12],[.08-i*.02,.48-i*.12,.13],.012,0xb96725);break}
 case 'Воздушный шар':{egg(0,.65,0,.28,.35,.27,0xd65385);cone([0,.34,0],[0,.27,0],.055,0xd65385);rod([0,.27,0],[.02,.04,0],.012,cream);egg(-.10,.76,.22,.06,.09,.017,0xf4afc8);break}
 case 'Мешок':{egg(0,.28,0,.29,.29,.25,0xb58a60);rod([0,.44,0],[0,.56,0],.12,0xb58a60,.19);mesh(new T.TorusGeometry(.13,.027,10,30),0xeac88e,[0,.47,0],null).rotation.x=Math.PI/2;rod([.13,.47,0],[.23,.33,.08],.019,0xeac88e);break}
 case 'Цветок':{rod([0,0,0],[0,.62,0],.035,0x4c9f58);for(const s of [-1,1]){const l=egg(s*.11,.28,0,.15,.04,.075,0x69ac60);l.rotation.z=s*.45}for(let i=0;i<8;i++){const t=i*Math.PI/4;const p=egg(Math.cos(t)*.17,.65+Math.sin(t)*.17,0,.11,.075,.05,0xe96c93);p.rotation.z=t}egg(0,.65,.025,.11,.11,.06,0xf4be44);break}
 case 'Сердце':{const s=new T.Shape();s.moveTo(0,-.26);s.bezierCurveTo(-.11,-.14,-.38,.05,-.29,.22);s.bezierCurveTo(-.20,.40,-.04,.32,0,.20);s.bezierCurveTo(.04,.32,.20,.40,.29,.22);s.bezierCurveTo(.38,.05,.11,-.14,0,-.26);const e=new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:3,steps:1,curveSegments:18});mesh(e,0xe95570,[0,.32,-.065],null);break}
 case 'Дворец':{box(0,.23,0,.64,.46,.38,0xeccf91);box(0,.52,0,.43,.16,.30,0xeccf91);for(const x of [-.37,.37]){rod([x,0,0],[x,.67,0],.13,0xf1dca8);cone([x,.66,0],[x,.92,0],.17,0x5386bf)}cone([0,.60,0],[0,.96,0],.23,0x5386bf);box(0,.14,.20,.13,.28,.035,0x95623c);for(const x of [-.20,.20])box(x,.35,.20,.09,.13,.03,0x547ea9);break}
 case 'Горы':{for(const [x,z,h] of [[-.27,.1,.61],[.22,-.12,.88],[.38,.17,.46]]){cone([x,0,z],[x,h,z],.32,0x788f98);cone([x,h*.70,z],[x,h,z],.105,white)}break}
 case 'Пустыня':{for(let i=0;i<3;i++)egg((i-1)*.25,.04,(i%2)*.15,.33,.10+i*.025,.29,0xe9bf7a);rod([.20,.09,-.07],[.20,.58,-.07],.055,0x5d9c6a);for(const s of [-1,1]){rod([.20,.29,-.07],[.20+s*.12,.29,-.07],.04,0x5d9c6a);rod([.20+s*.12,.29,-.07],[.20+s*.12,.43,-.07],.04,0x5d9c6a)}break}
 case 'Лодка':{egg(0,.14,0,.25,.13,.48,0xa86c43);box(0,.24,0,.37,.06,.63,0xd2a575);rod([0,.25,0],[0,.83,0],.023,0x886047);const s=new T.Shape();s.moveTo(0,0);s.lineTo(.37,0);s.lineTo(0,.54);s.closePath();const sail=mesh(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),white,[0,.28,0],null);sail.rotation.y=Math.PI/2;break}
 default:throw new Error('Отсутствует построитель: '+name);
 }
 root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(g),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 if(bounds.isEmpty()||!Number.isFinite(size.length())||size.length()===0)throw new Error('Пустая модель: '+name);
 g.position.set(-center.x,-bounds.min.y,-center.z);body.scale.setScalar(.85/Math.max(size.x,size.y,size.z));
 function tick(ms){const t=ms/1000;body.position.y=.012*(1+Math.sin(t*3));body.rotation.y=.48+.20*Math.sin(t*1.6);for(const a of moving)a.q.rotation[a.axis]=a.amp*Math.sin(t*a.speed+a.phase)}
 function dispose(){root.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const m of mats.values())m.dispose()}
 return {root,body,tick,dispose,name};
}
global.SoundModels=Object.freeze({names:Object.freeze(names.slice()),create});
})(globalThis);
