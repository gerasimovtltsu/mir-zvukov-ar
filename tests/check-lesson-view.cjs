const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const data=JSON.parse(html.split('const DATA=')[1].split(', METHOD=')[0]);
const cards=JSON.parse(fs.readFileSync('ar-cards.js','utf8').split('=')[1].replace(/;\s*$/,''));
const start=html.indexOf("let activeCardId='';"),end=html.indexOf('function method(){',start);
assert(start>=0&&end>start);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let output='';
const context=vm.createContext({window:{AR_CARDS:cards},esc,show:s=>{output=s},lesson:null});
vm.runInContext(html.slice(start,end),context);
assert.equal(data.length,20);
for(const l of data){
 context.lesson=l;vm.runInContext('render()',context);
 assert(output.includes('<pre class="lesson-original">'+esc(l.notes)+'</pre>'),'Full notes missing for '+l.id);
 assert(output.includes('id="arSection"')&&output.includes('onclick="launchAR()"'));
 for(const card of cards.filter(c=>c.lesson===l.id))assert(output.includes('value="'+card.id+'"'),'Missing card '+card.id);
 for(const removed of ['Послушай и произнеси</h2>','Записать ответ','Записать ответ ребёнка','Выполни задание вслух</h2>','onclick="mark(','onclick="speak()','onclick="next()','id="childTranscript"'])assert(!output.includes(removed),'Unexpected control '+removed);
}
assert(!html.includes('function listenChild('));
assert(!fs.readFileSync('teacher-start.js','utf8').includes('playNarration'));
const ar=fs.readFileSync('card-ar.html','utf8');
for(const id of ['choice0','choice1','key','rotateModel','moveModel'])assert(ar.includes('id="'+id+'"'),'AR control missing '+id);
assert(ar.includes('approved&&tracked'));
console.log('All 20 lesson screens contain complete original text, correct AR cards and no removed controls.');
