const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require(process.argv[2]);
require('../sound-models.js');
const raw=fs.readFileSync('ar-cards.js','utf8');
const cards=JSON.parse(raw.slice(raw.indexOf('=')+1).replace(/;\s*$/,''));
const ids=new Set(), models=new Set();
for(const c of cards){assert(!ids.has(c.id),'Duplicate marker '+c.id);ids.add(c.id);assert(SoundModels.names.includes(c.model),'Missing model '+c.name);assert.equal(c.name,c.model,'Wrong mapping '+c.id);models.add(c.model)}
assert.equal(cards.length,98);assert.equal(models.size,SoundModels.names.length);
assert.equal(cards.find(c=>c.name==='Тим').model,'Тим');
for(const name of models){const a=SoundModels.create(T,name);let count=0;a.root.traverse(o=>{if(o.isMesh){count++;assert(o.geometry.attributes.position.count>0,name)}});assert(count>=3||name==='Сердце',name+' has too few meshes');for(const t of [0,500,1300]){a.tick(t);a.root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(a.root);const size=box.getSize(new T.Vector3());assert(!box.isEmpty()&&Number.isFinite(size.length())&&size.length()>0,name)}a.dispose();console.log('OK model:',name,count,'meshes')}
assert.throws(()=>SoundModels.create(T,'not-in-catalog'));
for(const p of ['index.html','card-ar.html','models-preview.html','print-cards.html']){const html=fs.readFileSync(p,'utf8');for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(m[1].trim())new vm.Script(m[1],{filename:p})}
new vm.Script(fs.readFileSync('teacher-start.js','utf8'),{filename:'teacher-start.js'});
console.log('Verified '+ids.size+' marker mappings and '+models.size+' model builders; inline JS parses.');
