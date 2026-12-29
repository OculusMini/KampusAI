import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const published=[],calls=[];let outputs=['12 - 4 = 9 N','12 - 4 = 8 N'],partialFailure=false;
const engine={id:'fixture',kind:'cloud',config:()=>({chatModel:'fixture',direct:true}),configured:()=>true,prepare:async()=>{},chat:async opts=>{calls.push(opts);const text=outputs.shift();opts.onDelta?.(text,text);if(partialFailure)throw Object.assign(new Error('interrupted'),{code:'offline',partial:text});return {text};}};
const App={i18n:{lang:'tr'},engine:{engines:{fixture:engine},resolve:async()=>engine,fallbackFor:async()=>null,selectionVersion:()=>1}};
const ctx=vm.createContext({App,Date,setTimeout,clearTimeout,AbortController,performance});
for(const file of ['js/ai/logic-audit.js','js/ai/scientific-audit.js','js/data/science-references.js','js/ai/pipeline.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
// UMD browser branch uses this sandbox as globalThis.
let answer=await App.ai.run({text:'Kuvveti hesapla',on:{delta:text=>published.push(text)},auditStudy:true});
assert.equal(calls.length,2);assert(answer.audit.repaired);assert(answer.text.includes('12 - 4 = 8 N'));assert(published.every(t=>!t.includes('12 - 4 = 9 N')));assert.equal(answer.auditStudy.raw,'12 - 4 = 9 N');
outputs=['m=-2 kg','m=-3 kg'];published.length=0;answer=await App.ai.run({text:'Kütleyi hesapla',on:{delta:text=>published.push(text)}});assert(answer.audit.blocked);assert(published.every(t=>!t.includes('-2 kg')&&!t.includes('-3 kg')));
outputs=['m=36 g; M=18 g/mol; n=2 mol'];answer=await App.ai.run({text:'Molü hesapla'});assert(answer.text.includes('#/bilimsel-denetim/kaynak/mole-ratio'));
outputs=['m=-2 kg'];partialFailure=true;await assert.rejects(App.ai.run({text:'Kütleyi hesapla',on:{delta:text=>published.push(text)}}),e=>e.auditWithheld===true&&!e.partial&&!e.message.includes('-2 kg'));partialFailure=false;
outputs=['{"questions":[{"explain":"2+3=6"}]}','{"questions":[{"explain":"2+3=5"}]}'];let previews=[],jsonPublished=[];const result=await App.ai.generate({prompt:'Prepare a quiz',arrayKey:'questions',onPreview:items=>previews.push(...items),onDelta:(piece,full)=>jsonPublished.push(full)});assert.equal(result.data.questions[0].explain,'2+3=5');assert(previews.every(q=>q.explain!=='2+3=6'));assert(jsonPublished.every(text=>!text.includes('2+3=6')));
outputs=['{"questions":[{"explain":"2+3=6"}]}'];partialFailure=true;await assert.rejects(App.ai.generate({prompt:'Prepare a quiz',maxAttempts:1,onDelta:(piece,full)=>jsonPublished.push(full)}),e=>e.auditWithheld===true&&!e.partial);partialFailure=false;assert(jsonPublished.every(text=>!text.includes('2+3=6')));
const options='Net kuvveti bul.\nA) 12 N\nB) 21 N\nC) 24 N\nD) 30 N';
const wrongChoice='12+9=21 N\nSonuç: 21 N\nDoğru cevap: C';
const goodChoice='12+9=21 N\nSonuç: 21 N\nDoğru cevap: B';
calls.length=0;published.length=0;outputs=[wrongChoice,goodChoice];
answer=await App.ai.run({text:options,on:{delta:text=>published.push(text)}});
assert.equal(calls.length,2);
assert.equal(calls[1].messages[1].content,options);
assert(answer.audit.before.issues.some(issue=>issue.rule==='answer-choice'));
assert(answer.audit.repaired&&!answer.audit.blocked);
assert(published.every(text=>!text.includes('Doğru cevap: C')));
assert(answer.text.includes('Doğru cevap: B'));

outputs=[wrongChoice,'Doğru cevap: C'];
answer=await App.ai.run({text:options});
assert(answer.audit.repaired&&answer.audit.blocked);

engine.config=()=>({chatModel:'fixture',visionModel:'fixture-vision',direct:false});
App.vision={read:async()=>options};
outputs=[wrongChoice,goodChoice];
answer=await App.ai.run({text:'Fotoğraftaki soruyu çöz.',image:{base64:'fixture'}});
assert(answer.audit.before.issues.some(issue=>issue.rule==='answer-choice'));
assert(answer.audit.repaired&&!answer.audit.blocked);
engine.config=()=>({chatModel:'fixture',direct:true});
outputs=[wrongChoice];
answer=await App.ai.run({text:'Fotoğraftaki soruyu çöz.',image:{base64:'fixture'}});
assert(!answer.audit.before.checks.some(check=>check.rule==='answer-choice'));

const formal='Öncüller: p → q, q\nSonuç: p\nBu çıkarıma karşı örnek olan p ve q ataması hangisidir?\nA) p=D, q=D\nB) p=D, q=Y\nC) p=Y, q=D\nD) p=Y, q=Y';
outputs=['Doğru cevap: B'];calls.length=0;
answer=await App.ai.run({text:formal});
assert.equal(calls.length,1);
assert.equal(answer.audit.resolvedBy,'logic-counterexample');
assert(answer.text.includes('Doğru cevap: C'));
outputs=['Önce koşullu önermenin ne zaman yanlış olduğunu düşün.'];calls.length=0;
answer=await App.ai.run({text:formal,socratic:true});
assert.equal(calls.length,1);
assert(!answer.audit.resolvedBy);
assert(!answer.text.includes('Doğru cevap: C'));
outputs=['Doğru cevap: B','Önermenin doğruluk tablosunu iki satırla başlat.'];calls.length=0;
answer=await App.ai.run({text:formal,socratic:true});
assert.equal(calls.length,2);
assert(!calls[1].messages.at(-1).content.includes('C seçeneği'));
assert(!answer.text.includes('Doğru cevap: C'));

App.utils={fmtDate:String,fmtNum:n=>n.toLocaleString('tr-TR'),round:(n,d)=>Math.round(n*10**d)/10**d};
App.data={};
App.router={register(){}};

for(const file of ['js/data/exam-config.js','js/modules/exams.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
let reads=0;
App.db={getAll:async name=>{
  reads++;
  assert.equal(name,'exams');
  return [
    {type:'TYT',date:'2026-02-01',results:{matematik:{d:28,y:1}}},
    {type:'AYT',date:'2026-01-05',results:{fizik:{d:8,y:0}}},
    {type:'TYT',date:'2026-03-08',results:{matematik:{d:13,y:2},turkce:{d:24,y:1},fen:{d:9,y:0},sosyal:{d:11,y:0}}},
  ];
}};
calls.length=0;
answer=await App.ai.run({text:'Son denemem kaç netti? Matematik netim kaç?',useData:true});
assert.equal(answer.engine,'app-data');
assert(answer.text.includes('56,25 net')&&answer.text.includes('12,5 net'));
assert.equal(calls.length,0);
answer=await App.ai.run({text:'Son AYT denememde fizik netim kaçtı?',useData:true});
assert(answer.text.includes('8 net'));
assert.equal(reads,2);
answer=await App.ai.run({text:'Son denemem kaç netti? Matematik netim kaç?',useData:false});
assert(answer.text.includes('Verilerim')&&!answer.text.includes('56,25'));
assert.equal(reads,2);
assert.equal(calls.length,0);
outputs=['Genel bir plan başlangıcı öneriyorum.'];
answer=await App.ai.run({text:'Son denemem kaç netti? Matematik netim kaç? Buna göre program yap.',useData:false});
assert.equal(answer.engine,'fixture');
assert.equal(calls.length,1);

const previousChat=engine.chat;
engine.kind="local";
engine.device=true;
const calc={type:'function',function:{name:'hesapla'}};
App.calc={TOOL:calc,enabled:()=>true,instruction:()=>'',call:(name,args)=>args.ifade==='12-4'?'8':'unknown'};
engine.chat=async opts=>{
  if(calls.length===1){
    assert.equal(opts.tools[0],calc);
    assert.equal(await opts.onTool('hesapla',{ifade:'12-4'}),'8');
  }
  return previousChat(opts);
};
outputs=['12 - 4 = 9 N','12 - 4 = 8 N'];calls.length=0;
answer=await App.ai.run({text:'Kuvveti hesapla'});
assert(answer.audit.repaired && !answer.audit.blocked);
assert(answer.models.some(model=>model.role==='calc'));
engine.chat=previousChat;

console.log('Classroom pipeline: raw response never displayed, one repair, unresolved contradiction withheld, internal source citation and structured explanation validation passed.');
