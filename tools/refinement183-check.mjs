import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
class AIError extends Error{constructor(code){super(code);this.code=code;}}
let version=1,queryCalls=0;const vectors=new Map(),notes=[{id:'test-note',title:'Enerji',text:'Kinetik enerji hareket enerjisidir.'}];
const App={data:{curriculum:{grades:[],findGrade:()=>null,findSubject:()=>null},exams:{types:{}},defaultSchedule:{blocks:[],name:'Örnek'}},exams:{sortChrono:x=>x},utils:{weekdayIndex:()=>0},i18n:{lang:'tr'},engine:{AIError,selectionVersion:()=>version},db:{
 getAll:async name=>name==='vectors'?[...vectors.values()]:name==='notes'?notes:[],get:async()=>null,
 putMany:async(_,rows)=>rows.forEach(r=>vectors.set(r.id,r)),removeMany:async(_,ids)=>ids.forEach(id=>vectors.delete(id)),clear:async()=>vectors.clear()
}};
const engine={id:'fixture',config:()=>({embedModel:'fixture-embed'}),embed:async(model,texts,signal,kind)=>{if(signal?.aborted)throw new AIError('aborted');if(kind==='query')queryCalls++;return texts.map(()=>[1,0,0]);}};
const ctx=vm.createContext({App,Date,Map,Set,Math,JSON,WeakMap,AbortController,setTimeout,clearTimeout});
vm.runInContext(fs.readFileSync('js/ai/rag.js','utf8'),ctx);
await App.rag.sync({engine});
const a=await App.rag.retrieve('Kinetik enerji',{engine}),b=await App.rag.retrieve('Kinetik enerji',{engine});
assert.equal(queryCalls,1);assert.equal(JSON.stringify(a.hits),JSON.stringify(b.hits));
notes[0].text='Güncel öğrenci notu: enerji joule ile ölçülür.';
const c=await App.rag.retrieve('Kinetik enerji',{engine});assert(c.hits.some(x=>x.text.includes('Güncel öğrenci notu')),'cached vector must not cache student context');assert.equal(queryCalls,1);
version++;await App.rag.retrieve('Kinetik enerji',{engine});assert.equal(queryCalls,2,'settings/model context invalidation');
const cancelled=new AbortController();cancelled.abort();await assert.rejects(()=>App.rag.retrieve('Kinetik enerji',{engine,signal:cancelled.signal}),e=>e.code==='aborted');assert.equal(queryCalls,2);
let memoryStarted=false,visionFinished=false,memoryFinished=false,chats=0;
const provider={id:'fixture',kind:'cloud',name:'fixture',prepare:async()=>{},config:()=>({chatModel:'same-model',visionModel:'same-model',direct:false}),chat:async o=>{assert(memoryFinished&&visionFinished);assert(o.messages[0].content.includes('Güncel bağlam'));chats++;o.onDelta?.('Yanıt','Yanıt');return{text:'Yanıt',model:'same-model'};}};
const P={i18n:{lang:'tr'},engine:{AIError,resolve:async()=>provider,fallbackFor:async()=>null},rag:{retrieve:async()=>{memoryStarted=true;await new Promise(r=>setTimeout(r,15));memoryFinished=true;return{overview:'Güncel bağlam',hits:[]};}},vision:{read:async()=>{assert(memoryStarted,'retrieval should overlap vision');await new Promise(r=>setTimeout(r,15));visionFinished=true;return'Okunan soru';}}};
const pc=vm.createContext({App:P,Date,AbortController,setTimeout,clearTimeout});
vm.runInContext(fs.readFileSync('js/ai/pipeline.js','utf8'),pc);
await P.ai.run({text:'Enerji sorusunu çöz',image:{base64:'fixture'},useData:true});assert.equal(chats,1);
let lexical=false;
P.rag.retrieve=async(q,o)=>{if(!o.lexical)throw new AIError('timeout');lexical=true;return{overview:'Güncel bağlam',hits:[]};};
await P.ai.run({text:'Notlarımı kullan',useData:true});assert(lexical);assert.equal(chats,2);
const pages=JSON.parse(fs.readFileSync('curriculum/textbooks/isolated-figures.json','utf8'));
let count=0;for(const row of Object.values(pages)){if(!row.reviewed)continue;count++;assert(fs.existsSync(row.src));if(row.crop && row.pageSize) assert(row.crop[3]-row.crop[1]<row.pageSize[1]*.55);assert.equal(row.status,'extracted');}
assert.equal(count,232);
const books={App:{data:{}}};for(const g of [9,10,11,12])vm.runInNewContext(fs.readFileSync('js/data/textbook-'+g+'.js','utf8'),books);
let mapped=0;for(const book of Object.values(books.App.data))for(const t of Object.values(book.topics)){mapped++;if(t.figure){assert(t.figure.src.startsWith('assets/lesson-figures/'));assert.equal(t.figure.kind,'isolated-textbook-figure');}}
assert.equal(mapped,618);
const meta=JSON.parse(fs.readFileSync('assets/atlas-tr/terrain.json','utf8')),grid=fs.readFileSync('assets/atlas-tr/terrain.bin');
assert.equal(grid.length,meta.rows*meta.columns*2);assert(meta.columns>500&&meta.rows>190);assert(meta.west<26&&meta.east>44);
console.log('1.83: vector reuse without answer/context caching, model-setting invalidation, abort, concurrent photo/memory, timeout context fallback, 232 isolated figures, 618 mapped topics and real terrain grid passed.');
