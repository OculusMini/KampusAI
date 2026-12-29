import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const baseline='dist/qa/baseline1811/pipeline.js';assert(fs.existsSync(baseline),'Extract verified 1.81.1 pipeline into dist/qa/baseline1811 first.');
const samples=[['Net kuvveti bul','12 - 4 = 8 N'],['Kütleyi hesapla','m = 2 kg'],['Mol sayısını bul','m=36 g; M=18 g/mol; n=2 mol'],['Sıcaklığı çevir','0 °C = 273.15 K'],['Frekans ilişkisini açıkla','f = 1/T']];
async function run(source){const calls=[];let output='';const engine={id:'fixture',kind:'cloud',configured:()=>true,prepare:async()=>{},config:()=>({chatModel:'same-model',direct:true}),chat:async o=>{calls.push({model:o.model,messages:o.messages,options:o.options});o.onDelta?.(output,output);return {text:output};}};
 const App={i18n:{lang:'tr'},engine:{engines:{fixture:engine},resolve:async()=>engine,fallbackFor:async()=>null,selectionVersion:()=>1}};const c=vm.createContext({App,Date,setTimeout,clearTimeout,AbortController,performance});
 for(const f of ['js/ai/scientific-audit.js','js/data/science-references.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);vm.runInContext(source,c);
 const answers=[];for(const [question,text]of samples){output=text;answers.push((await App.ai.run({text:question})).text);}return JSON.parse(JSON.stringify({answers,calls}));}
const before=await run(fs.readFileSync(baseline,'utf8')),after=await run(fs.readFileSync('js/ai/pipeline.js','utf8'));assert.deepEqual(after,before,'same prompts/models/options and audited answers for all fixtures');
console.log('AI parity: 5/5 identical audited fixture answers and byte-identical message/model/options; validation preserved. This is transport regression, not a live model accuracy guarantee.');
