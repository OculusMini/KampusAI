import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import fs from 'node:fs';
const require=createRequire(import.meta.url),audit=require('../js/ai/scientific-audit.js'),D=require('../js/modules/diagnostic-model.js');
for(const [text,value] of [['2+3*4',14],['(12-4)/2',4],['-2^2',-4],['2^-2',.25],['2^3^2',512],['1,5*2',3],['\\frac{18}{9}',2]])assert.equal(audit.calculate(text),value,text);
for(const text of ['process.exit()','1/0','2**3','2;alert(1)','1e999','x+1','2^10000'])assert.throws(()=>audit.calculate(text));
for(const [text,rule] of [['12 - 4 = 9 N','arithmetic'],['m = -2 kg','negative-quantity'],['T = -1 K','negative-quantity'],['5 kg = 5 N','unit-dimension'],['2 kg = 2 g','unit-conversion'],['m=18 g; M=18 g/mol; n=2 mol','mole-ratio'],['c = 100 m/s','constant']])assert(audit.inspect(text).issues.some(i=>i.rule===rule),text);
for(const text of ['12 - 4 = 8 N','2 kg = 2000 g','0 °C = 273.15 K','m=36 g; M=18 g/mol; n=2 mol','c=299792458 m/s'])assert.equal(audit.inspect(text).issues.length,0,text);
assert.equal(audit.inspect('Bu kavramın farklı yorumları vardır.').status,'uncertain');
assert(audit.inspect('N_A = 5*10^23 mol^-1').issues.some(x=>x.rule==='constant'));
assert.equal(audit.inspect('N_A = 6.02214076e23 mol^-1').issues.length,0);
assert(audit.inspect('c=3*10^7 m/s').issues.some(x=>x.rule==='constant'));
assert(audit.inspect(String.raw`\frac{12}{4} = 5`).issues.some(x=>x.rule==='arithmetic'));
for(const text of ['1/4+1/4=1/2','2/3=4/6','F=3*7=21 N','F=-4+2=-2 N','y=x + 2*3=7','1/2=50%'])assert.equal(audit.inspect(text).issues.length,0,text);
assert(audit.inspect('F=3*7=24 N').issues.some(x=>x.rule==='arithmetic'));
assert(audit.inspect('1/2 = \\frac{1}{3}').issues.some(x=>x.rule==='arithmetic'));
const choices='Kütleyi hesapla.\nA) 1 kg\nB) 1,2 kg\nC) 1,4 kg\nD) 1,6 kg';
const match={question:choices};
assert.equal(audit.inspect('Sonuç: 1200 g\nDoğru cevap: B',match).checks.at(-1).expected,'B');
assert(audit.inspect('Sonuç: 1200 g\nDoğru cevap: C',match).issues.some(x=>x.rule==='answer-choice'));
assert(audit.inspect('Sonuç: 1200 g\nDoğru cevap: E',match).issues.some(x=>x.rule==='answer-choice'));
assert.equal(audit.inspect('Sonuç: 1200 g\nDoğru cevap: C').issues.length,0);
assert.equal(audit.inspect('Sonuç: 1200 g\nDoğru cevap: C',{question:choices.replace('1 kg','1200 g')}).issues.length,0);
for (const formula of ['t=3 için 5t(3)+2=47','x = 5 iken 10 = 5 + 1x','t=2 için 12 = 2*3t']) {
  assert.equal(audit.inspect(formula).issues.length,0,formula);
}
assert.equal(audit.inspect('Cevap A olamaz.\nSonuç: 1200 g\nB seçeneği.',match).issues.length,0);
assert.equal(audit.inspect('Cevap A olamaz.\nSonuç: 1200 g\nB seçeneği.',match).checks.at(-1).expected,'B');
for (const fifth of ['E)5 kg','(E) 5 kg','E – 5 kg']) {
  const question = choices+'\n'+fifth;
  assert.equal(audit.inspect('Sonuç: 5 kg\nDoğru cevap: E',{question}).checks.at(-1).expected,'E');
  assert(audit.inspect('Sonuç: 5 kg\nDoğru cevap: D',{question}).issues.some(x=>x.rule==='answer-choice'));
}
const fractionOptions={question:'Kalana göre hangisi?\nA) 1/5\nB) 1/2\nC) 2/3\nD) 3/5'};
assert(audit.inspect('Sonuç: $\\frac{1}{2}$\nDoğru cevap: A',fractionOptions).issues.some(x=>x.rule==='answer-choice'));
const acceleration={question:'İvmeyi bul.\nA) 1 m/s²\nB) 2 m/s²\nC) 3 m/s²\nD) 4 m/s²'};
assert(audit.inspect('Sonuç: $2\\mathrm{m/s^{2}}$\nDoğru cevap: C',acceleration).issues.some(x=>x.rule==='answer-choice'));
const threshold={question:'K=0,45; L=0,65. 0,5 sınırının altında olan kayıt hangisi?\nA) Yalnız K\nB) Yalnız L\nC) Her iki kayıt\nD) Hiçbiri'};
assert(audit.inspect('K=0,65; L=0,45.\nDoğru cevap: B',threshold).issues.some(x=>x.rule==='answer-choice'));
const logicPrompt='Öncüller: p → q, q\nSonuç: p\nBu çıkarıma karşı örnek olan p ve q ataması hangisidir?\nA) p=D, q=D\nB) p=D, q=Y\nC) p=Y, q=D\nD) p=Y, q=Y';
assert(audit.inspect('Doğru cevap: B',{question:logicPrompt}).issues.some(x=>x.rule==='logic-counterexample'));
assert.equal(audit.inspect('Doğru cevap: C',{question:logicPrompt}).checks.at(-1).expected,'C');
assert.equal(audit.inspect("$f''(2)=4+32/4^2=6>0$").issues.length,0);
assert(audit.inspect('İşlem bitti. Sonuç: 1300 g. Doğru cevap: B.',match).issues.some(x=>x.rule==='answer-choice'));
const validLogic='Öncül: p ∧ q\nSonuç: q\nAşağıdaki doğruluk atamalarından hangisi bu çıkarımın geçersizliğini gösteren karşı örnektir?\nA) p=D, q=D\nB) p=D, q=Y\nC) p=Y, q=D\nD) p=Y, q=Y\nE) Hiçbiri';
assert(audit.inspect('Doğru cevap: A',{question:validLogic}).issues.some(x=>x.rule==='logic-counterexample'));
const derived=await audit.guard({text:'Doğru cevap: B',question:logicPrompt,deterministicLogic:true,correct:async()=>{throw new Error('No model retry expected');}});
assert.equal(derived.resolvedBy,'logic-counterexample');
assert(derived.text.includes('Doğru cevap: C'));
const punctuationCases=[
  ['K: 27−15=12, L: 10−2=8. 8 < 10',[12,8]],
  ['27^2 + 11^2 = 729 + 121 = 850, 18^2 + 9^2 = 324 + 81 = 405',[850,850,405,405]],
  ['14/7 = 2. 2 > 1,53',[2]],
  ['2−18=−16. −16 < 43/2.',[-16]],
  ['1,5+0,25 = 1,75. Ertesi işlem 12/4=3.',[1.75,3]],
  ['1.5+0.25=1.75',[1.75]],
];
for(const [text,expected] of punctuationCases){
  const report=audit.inspect(text);
  assert.equal(report.issues.length,0,text);
  assert.deepEqual(report.checks.map(check=>check.given),expected,text);
}
assert.equal(audit.inspect('3+4=8, 2+3=5').issues.length,1);
assert.equal(audit.inspect('14/7=3. 3 > 1').issues.length,1);
const scanStart=performance.now();audit.inspect('9'.repeat(90000));assert(performance.now()-scanStart<3000,'Adversarial text must have bounded audit time');
let fixes=0;let r=await audit.guard({text:'2+3=6',correct:async()=>{fixes++;return '2+3=5';}});assert.equal(r.blocked,false);assert.equal(r.repaired,true);assert.equal(fixes,1);
r=await audit.guard({text:'m=-2 kg',correct:async()=>{fixes++;return 'm=-3 kg';}});assert.equal(r.blocked,true);assert.equal(r.text,'');
const abort=new AbortController();abort.abort();await assert.rejects(audit.guard({text:'2+3=6',signal:abort.signal,correct:async()=>''}));
let d=D.create('force',{right:12,left:4},{id:'a',demo:false});d=D.respond(d,'9');assert.equal(d.phase,'probe');assert(!d.events.some(x=>x.kind==='probe'));
d=D.respond(d,'12');assert.equal(d.step,1);d=D.respond(d,'-');assert.equal(d.step,2);d=D.respond(d,'9');assert.equal(d.hypothesis,'arithmetic');assert.equal(d.phase,'reflection');d=D.follow(d);assert(d.finished);assert.throws(()=>D.respond(d,'8'));
let unit=D.create('conversion',{kg:2},{id:'b'});unit=D.respond(unit,'3');unit=D.respond(unit,'g');unit=D.respond(unit,'100');assert.equal(unit.hypothesis,'unit');
let control=D.create('mole',{mass:36,M:18},{group:'standard'});control=D.respond(control,'3');assert.equal(control.phase,'standard');control=D.follow(control);assert.equal(control.phase,'probe');
assert.throws(()=>D.create('force',{right:-1,left:4}));assert.throws(()=>D.create('mole',{mass:18,M:0}));
assert.equal(D.infer({q:'Cisme sağa 12 N, sola 4 N etki ediyor. Sağı pozitif alırsak net kuvvet nedir?'}).family,'force');assert.equal(D.infer({q:'Elektronun yükünü bulun.'}),null);
const previous={...d,kind:'diagnostic',measurementConsent:true,at:'2026-11-01',params:{right:12,left:4}};
const future={...previous,id:'future',initialCorrect:true,hypothesis:null,params:{right:13,left:4},events:[{kind:'initial',correct:true}],at:'2026-11-02'};
let summary=D.summary([previous,future]);assert.equal(summary[0].opportunities,1);assert.equal(summary[0].recurrences,0);assert.equal(summary[1].rate,null);
summary=D.summary([previous,{...future,demo:true}]);assert.equal(summary[0].opportunities,0);assert.equal(D.summary([previous,{...previous,id:'repeat',at:'2026-11-02'}])[0].opportunities,0);
const App={utils:{esc:String},i18n:{lang:'tr'},router:{register(){}}};vm.runInNewContext(fs.readFileSync('js/modules/audit-workbench.js','utf8'),{App});
assert.throws(()=>App.auditWorkbench.cleanSet({v:1,questions:[]}));
const set={v:1,title:'Teacher fixture',reviewedBy:'teacher-pseudonym',reviewedAt:'2026-11-05',questions:[{id:'q1',prompt:'2+3?',expectedAnswer:'5'}]};assert.equal(App.auditWorkbench.cleanSet(set).questions.length,1);
assert.equal(App.auditWorkbench.metrics([{rawError:true,finalError:false}]).n,0);
const scores=App.auditWorkbench.metrics([{rawError:true,finalError:false,reviewedBy:'teacher',reviewedAt:'2026-11-05'}]);assert.equal(scores.rawRate,1);assert.equal(scores.validatedRate,0);
console.log('Classroom unit: safe arithmetic, scientific contradictions, correction/abstention, diagnostic branches, recurrence denominators and teacher-only labels passed.');
