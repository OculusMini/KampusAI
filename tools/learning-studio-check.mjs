import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const records=new Map(),App={i18n:{lang:'tr'},db:{get:async(s,id)=>records.get(id),put:async(s,row)=>records.set(row.id,row),getAll:async()=>[...records.values()]},labs:{LINKS:{'9/fizik/u1/k1':[['newton',{}]]}}};
const ctx=vm.createContext({App,Date,Map,Set,Number,Math,JSON,encodeURIComponent});
for(const f of ['js/modules/learning-studio-model.js','js/core/learning-followup.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const M=App.learningStudioModel,F=App.learningFollowup;
const expected={motion:24,force:4,pressure:240,linear:14,concentration:0.3,energy:9};
for(const [id,want] of Object.entries(expected)){
  const d=M.get(id),p=M.defaults(id);assert.ok(M.close(M.evaluate(id,p).y,want),id);
  for(const f of d.fields){const samples=M.samples(id,p,f.id);assert.equal(samples.length,9);assert.equal(samples[0].x,f.min);assert.equal(samples.at(-1).x,f.max);for(const point of samples)assert.ok(M.close(point.y,M.evaluate(id,{...p,[f.id]:point.x}).y));}
  for(const bad of ['',Infinity,NaN,'0/0','<img>',null])assert.throws(()=>M.evaluate(id,{...p,[d.fields[0].id]:bad}),id+' invalid input');
  assert.throws(()=>M.evaluate(id,{...p,[d.fields[0].id]:d.fields[0].max+1}));
  const independent=d.fields[0].id,controlled=d.fields.slice(1).map(f=>f.id);
  const design=M.design(id,p,independent,'y',controlled,'I predict the result will change.');assert.equal(design.source,'simulation');assert.equal(design.samples.length,9);
  assert.throws(()=>M.design(id,p,independent,'y',[independent,...controlled],'valid hypothesis'));
  assert.throws(()=>M.design(id,p,independent,'y',[],'valid hypothesis'));
  assert.throws(()=>M.design(id,p,independent,independent,controlled,'valid hypothesis'));
  assert.throws(()=>M.design(id,p,independent,'y',controlled,''));
  for(const lang of ['tr','en']){App.i18n.lang=lang;for(const q of [...d.checks,...d.transfer]){const localized=M.localQuestion(q);assert.ok(localized.q.length>10);assert.equal(new Set(localized.options).size,localized.options.length);assert.ok(localized.answer>=0&&localized.answer<localized.options.length);assert.ok(localized.explain.length>8);}}
  assert.notEqual(M.localQuestion(d.transfer[0]).q,M.localQuestion(d.transfer[1]).q);
}
assert.equal(M.number('0,25'),0.25);assert.equal(M.number('2e2'),200);assert.ok(Number.isNaN(M.number('2.3.4')));assert.equal(M.match('9/fizik/u1/k1'),'force');assert.equal(M.match('unsupported'),null);App.labs.LINKS.curved=[['fonksiyon',{fam:'parabol'}]];App.labs.LINKS.line=[['fonksiyon',{fam:'dogrusal'}]];App.labs.LINKS.liquid=[['basinc',{}]];assert.equal(M.match('curved'),null);assert.equal(M.match('line'),'linear');assert.equal(M.match('liquid'),null);assert.equal(M.get('__proto__'),null);
const start=1800000000000,q=M.localQuestion(M.get('force').transfer[1]);
let row=await F.schedule('m1','force',q,{correct:true},start);assert.equal(row.dueAt,start+F.WEEK);
const repeat=await F.schedule('m1','force',q,{correct:false},start+86400000);assert.equal(repeat.dueAt,row.dueAt,'retry never postpones follow-up');
q.q='mutated';assert.notEqual(row.question.q,q.q,'frozen stored question');
assert.equal(F.due(row,start+F.WEEK-1),false);assert.equal(F.due(row,start+F.WEEK),true);assert.equal((await F.list(start+F.WEEK+10)).length,1);
await assert.rejects(F.answer(row.id,0,start+F.WEEK-1));await assert.rejects(F.answer(row.id,99,start+F.WEEK));
row=await F.answer(row.id,row.question.answer,start+F.WEEK);assert.equal(row.attempts[0].correct,true);assert.equal((await F.list(start+F.WEEK)).length,0);await assert.rejects(F.answer(row.id,0,start+F.WEEK));
assert.ok([...records.values()].every(r=>r.kind==='learning-followup'));
console.log('Learning studio: six equations, synchronized samples, finite/range validation, controlled-variable rules, bilingual keys and seven-day boundary/idempotence passed.');
