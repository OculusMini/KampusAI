import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const c={App:{}};vm.runInNewContext(fs.readFileSync('js/modules/learning182-model.js','utf8'),c);const M=c.App.learning182Model;
const q=(id,date,key='9/math/u/k',correct=true,hints=0,text=id)=>({id,date,key,questions:[{q:text,answer:0,chosen:correct?0:1,observation:{hintLevel:hints}}]});
const rows=[q('1','2026-10-01'),q('2','2026-10-10'),q('3','2026-10-11'),q('4','2026-10-12')];
assert.equal(M.support([],rows[0].key),'guided');assert.equal(M.support(rows.slice(0,2),rows[0].key),'light');assert.equal(M.support(rows,rows[0].key),'independent');
const r=M.report([...rows,{...q('demo','2026-10-13'),demo:true},{...q('bad','invalid')},q('assisted','2026-10-13',rows[0].key,true,2)]);
assert.equal(r.independent.n,4);assert.equal(r.assisted.n,1);assert.equal(r.delayed.n,4);assert.equal(M.report([]).total.rate,null);
assert.equal(M.report([rows[0],q('repeat','2026-10-12',rows[0].key,true,0,'1')]).delayed.n,0,'same question is not transfer');
for(const minutes of [20,40,60]){const plan=M.plan({minutes,recommendation:{key:rows[0].key,reason:'study.weak'},mistakes:[{id:'m',nextAt:'2026-01-01'}]});assert.equal(plan.reduce((s,x)=>s+x.minutes,0),minutes);assert.equal(plan.length,3);assert.equal(new Set(plan.map(x=>x.href)).size,3);}
assert.equal(M.connection({code:'quota'}),'quota');assert.equal(M.connection(null,false),'offline');
assert(!M.validDraft({schema:1,key:'x'},'x'));
console.log('Learning182: guided/light/independent thresholds, real/demo isolation, delayed different-question denominators, empty metrics, deterministic time budgets and connection classification passed.');
