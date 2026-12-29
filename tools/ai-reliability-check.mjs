import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
class E extends Error{constructor(code,message='',extra={}){super(message);this.code=code;Object.assign(this,extra);}}
const prefs=new Map(),App={ollama:{OllamaError:E},prefs:{get:(k,d)=>prefs.has(k)?prefs.get(k):d,set:(k,v)=>prefs.set(k,v)},config:{serverUrl:'https://fixture.invalid'},i18n:{lang:'tr',pick:tr=>tr},utils:{esc:String}};
const ctx=vm.createContext({App,console,Date,Math,Set,Map,AbortController,setTimeout,clearTimeout,performance,TextDecoder,TextEncoder,crypto,fetch,Response,ReadableStream});
for(const f of ['js/ai/request-scope.js','js/ai/cloud.js','js/ai/calc.js','js/ai/pipeline.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const batched=[];const batch=App.ai.streamBatch(value=>batched.push(value),null,30);
batch.push('early');batch.push('latest');await sleep(10);assert.deepEqual(batched,['latest'],'the first visible stream update is immediate and coalesces queued text');
batch.push('final');batch.flush();assert.deepEqual(batched,['latest','final'],'flush preserves the newest pending text');batch.close();
const batchAbort=new AbortController(),abortBatch=App.ai.streamBatch(value=>batched.push(value),batchAbort.signal,30);
abortBatch.push('must not render');batchAbort.abort();await sleep(10);assert.deepEqual(batched,['latest','final'],'cancellation discards queued stream work');abortBatch.close();
let r=App.aiRequest.scope(null,{connectMs:10,totalMs:100});await assert.rejects(r.wait(new Promise(()=>{})),e=>e.code==='timeout');r.close();
const outer=new AbortController();r=App.aiRequest.scope(outer.signal,{connectMs:100});const pending=r.wait(new Promise(()=>{}));outer.abort();await assert.rejects(pending,e=>e.code==='aborted');r.close();
r=App.aiRequest.scope(null,{connectMs:100,firstMs:10,idleMs:100,totalMs:200});r.ready();await sleep(20);assert.throws(()=>r.check('part'),e=>e.code==='timeout'&&e.partial==='part');r.close();
r=App.aiRequest.scope(null,{connectMs:100,firstMs:100,idleMs:10});r.ready();r.activity();await sleep(20);assert.throws(()=>r.check('partial'),e=>e.code==='timeout'&&e.partial==='partial');r.close();
r=App.aiRequest.scope(null,{connectMs:10});r.close();await sleep(20);assert.equal(r.signal.aborted,false);
const calls=[];ctx.fetch=async(url,init)=>{calls.push(JSON.parse(init.body));return new Response('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Merhaba!'}]}}]})+'\n\n',{headers:{'content-type':'text/event-stream'}});};
prefs.set('srvModel','gemini-3.5-flash-lite');let ans=await App.cloud.server.chat({model:'gemini-3.5-flash-lite',messages:[{role:'user',content:'Merhaba'}],options:{smallTalk:true}});assert.equal(ans.text,'Merhaba!');assert.equal(calls[0].generationConfig.thinkingConfig.thinkingLevel,'minimal');assert.equal(calls[0].generationConfig.maxOutputTokens,256);
ctx.fetch=async()=>new Response('data: {"candidates":[{"content":{"parts":[{"text":"part"}]}}]}\n\n',{headers:{'content-type':'text/event-stream'}});const abort=new AbortController();await assert.rejects(App.cloud.server.chat({model:'gemini-3.5-flash-lite',messages:[{role:'user',content:'x'}],signal:abort.signal,onDelta:()=>abort.abort()}),e=>e.code==='aborted'&&e.partial==='part');
let memory=0,system='',delta='';App.engine={resolve:async()=>({id:'test',kind:'cloud',prepare:async()=>{},config:()=>({chatModel:'fixture',direct:true}),chat:async o=>{system=o.messages[0].content;o.onDelta('Merhaba','Merhaba');return{text:'Merhaba'};}})};App.rag={retrieve:async()=>{memory++;throw new Error('Unexpected RAG');}};
ans=await App.ai.run({text:'Merhaba!',useData:true,on:{delta:t=>delta=t}});assert.equal(memory,0);assert.equal(ans.engine,'local-reply');assert.match(ans.text,/^Merhaba!/);assert.equal(delta,ans.text);assert.equal(system,'');assert.equal(App.ai.greetingReply('Merhaba, integral nedir?'),null);assert.equal(App.ai.greetingReply('Merhaba',{}),null);assert.match(App.ai.greetingReply('HI!'),/^Hello!/);assert.match(App.ai.greetingReply('Hallo!'),/^Hallo!/);
console.log('AI reliability: finite deadlines, ignored-promise timeout, explicit abort/partial preservation, timer cleanup, low-thinking greeting request, no RAG for exact greetings, structured pipeline retained. Synthetic transport tests, not model quality claims.');
const normalResolver=App.engine.resolve;
App.engine.resolve=async()=>{throw new Error('Local arithmetic must not select a model');};
for(const [text,expected] of [['(3/4 + 2/3) * 12','**17**'],['2,5 × 4 kaçtır?','**10**'],['1 / 3','≈ **0,333333333333**']]){
  const result=await App.ai.run({text,useData:true});assert.equal(result.text,expected);assert.equal(result.engine,'calculator');
}
for(const text of ['2x + 3 = 11','2 + 3 işlemini adım adım açıkla','2 / 0','12,'])assert.equal(App.ai.quickCalculation({text}),null);
assert.equal(App.ai.quickCalculation({text:'2+3',socratic:true}),null);
assert.equal(App.ai.quickCalculation({text:'2+3',image:{}}),null);
App.engine.resolve=normalResolver;

// Model discovery is not a per-question operation, including complex requests.
prefs.delete('srvModel');prefs.set('srvSpeed','fast');prefs.delete('srvAutoModel');
let listings=0,requests=0;
ctx.fetch=async(url,init)=>{
 if(String(url).includes('/models?')){listings++;await sleep(15);return Response.json({models:[{name:'models/gemini-3.5-flash-lite',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3.8-flash',supportedGenerationMethods:['generateContent']}]});}
 requests++;return new Response('data: {"candidates":[{"content":{"parts":[{"text":"4"}]}}]}\n\n',{headers:{'content-type':'text/event-stream'}});
};
await Promise.all([App.cloud.server.prepare(),App.cloud.server.prepare()]);assert.equal(listings,1,'coalesce setup');
for(const profile of ['fast','complex','default','complex']){await App.cloud.server.prepare();const c=App.cloud.server.config();assert.equal(c.chatModel,'gemini-3.5-flash-lite');await App.cloud.server.chat({model:c.chatModel,messages:[{role:'user',content:'x'}],profile});}
assert.equal(listings,1,'no rediscovery for questions');assert.equal(requests,4);
prefs.set('srvAutoAt',1);await App.cloud.server.prepare();assert.equal(listings,1,'working selection survives old TTL');
await App.cloud.server.prepare(undefined,true);assert.equal(listings,2,'explicit refresh still works');
const cancelled=new AbortController();cancelled.abort();await assert.rejects(App.cloud.server.prepare(cancelled.signal),e=>e.code==='aborted');
console.log('Stable model selection: one shared discovery, four question profiles, persisted model, explicit refresh and cancellation passed.');

prefs.delete('srvAutoModel');
let catalogRequests = 0;
let chatRequests = 0;
ctx.fetch = async (url) => {
  if (url.includes('/models?')) {
    catalogRequests++;
    return new Response('Service unavailable', { status: 503 });
  }
  chatRequests++;
  if (chatRequests === 1) throw new TypeError('Failed to fetch');
  assert.match(url, /gemini-3\.5-flash-lite:streamGenerateContent/);
  return new Response('data: {"candidates":[{"content":{"parts":[{"text":"Bağlandı"}]}}]}\n\n');
};
await App.cloud.server.prepare();
await App.cloud.server.prepare();
assert.equal(catalogRequests, 1, 'a failed model catalog does not block or delay every question');
const fallbackModel = App.cloud.server.config().chatModel;
ans = await App.cloud.server.chat({ model: fallbackModel, messages: [{ role: 'user', content: 'x' }] });
assert.equal(ans.text, 'Bağlandı');
assert.equal(chatRequests, 2, 'one retry after connection failure');
await assert.rejects(App.cloud.server.prepare(undefined, true), error => error.code === 'busy');
console.log('KampüsAI connection recovery: catalog failure, default model, single connection retry and explicit check passed.');

App.engine.resolve = async () => App.cloud.server;
const catalogBefore = catalogRequests;
const cold = await App.ai.run({text:"Merhaba, integral nedir?", useData:false, session:{}});
assert.equal(cold.text, "Bağlandı");
assert.equal(catalogRequests, catalogBefore, "a cold managed-server chat must not await discovery");
await assert.rejects(App.cloud.server.prepareForRequest(cancelled.signal), error => error.code === "aborted");
App.engine.resolve = normalResolver;
console.log("Managed server: first reply starts without fetching the model catalog and respects cancellation.");

// Personal-key Gemini uses the known fallback immediately while model discovery
// runs in the background; the user's selected model remains authoritative.
prefs.set('gemKey','synthetic-key');prefs.delete('gemModel');prefs.delete('gemAutoModel');
let personalCatalog=0;const personalBodies=[];
ctx.fetch=async(url,init)=>{
 if(String(url).includes('/models?pageSize=1000')){personalCatalog++;await sleep(100);return Response.json({models:[{name:'models/gemini-3.8-flash',supportedGenerationMethods:['generateContent']}]});}
 personalBodies.push(JSON.parse(init.body));
 return new Response('data: {"candidates":[{"content":{"parts":[{"text":"Hazır."}]}}]}\n\n',{headers:{'content-type':'text/event-stream'}});
};
const personalStarted=Date.now();await App.cloud.gemini.prepareForRequest();const personalWait=Date.now()-personalStarted;
assert.ok(personalWait<50,'personal Gemini chat preparation does not wait for model discovery');
assert.equal(personalCatalog,1,'model discovery remains a single background request');
assert.equal(App.cloud.gemini.config().chatModel,'gemini-3.8-flash','the configured fallback starts immediately');
await App.cloud.gemini.chat({model:'gemini-3.8-flash',messages:[{role:'user',content:'Prove this statement.'}],profile:'complex'});
assert.equal(personalBodies[0].generationConfig.thinkingConfig.thinkingLevel,'medium','complex tasks keep more reasoning than default without the slow high level');
await App.cloud.gemini.chat({model:'gemini-3.8-flash',messages:[{role:'user',content:'Give a brief definition.'}],profile:'fast'});
assert.equal(personalBodies[1].generationConfig.thinkingConfig.thinkingLevel,'low','fast tasks keep the lower-latency setting');
await sleep(120);assert.equal(prefs.get('gemAutoModel'),'gemini-3.8-flash','background discovery updates future automatic selection');
console.log('Personal Gemini: immediate first request, background model discovery, and fast/complex reasoning levels passed.');
prefs.delete('gemKey');prefs.delete('gemAutoModel');

// The chat view reports client-side time to first visible text separately from
// total completion time, and streams less often in the existing low-performance mode.
const assistantSource=fs.readFileSync('js/modules/ai-assistant.js','utf8');
assert.match(assistantSource,/firstTokenMs = Date\.now\(\) - aiMsg\.startedAt/);
assert.match(assistantSource,/App\.performance\?\.isLite\?\.\(\) \? 160 : 80/);
assert.match(assistantSource,/First visible text/);
console.log('Chat streaming UI: first-visible-text timing and adaptive low-end render cadence are wired.');

const modelCalls = [];
ctx.fetch = async (url, init) => {
  modelCalls.push({ url, mode: init.headers["X-DA-Model-Mode"] });
  const isNvidia = url.includes("/nvidia-nemotron-3-5-lightning-30b-a3b:");
  return isNvidia
    ? new Response('data: {"candidates":[{"content":{"parts":[{"text":"NVIDIA yanıtı"}]}}]}\n\n',
      { headers: { "X-KampusAI-Model": "nvidia-nemotron-3-5-lightning-30b-a3b" } })
    : Response.json({ error: { message: "Selected model removed", status: "NOT_FOUND" } }, { status: 404 });
};
prefs.set("srvModel", "nvidia-nemotron-3-5-lightning-30b-a3b");
const nvidiaResult = await App.cloud.server.chat({ model: App.cloud.server.config().chatModel,
  messages: [{ role: "user", content: "Bir örnek açıkla." }] });
assert.equal(nvidiaResult.model, "nvidia-nemotron-3-5-lightning-30b-a3b");
prefs.set("srvModel", "gemini-3.1-flash-lite");
await assert.rejects(App.cloud.server.chat({ model: App.cloud.server.config().chatModel,
  messages: [{ role: "user", content: "Bir örnek açıkla." }] }), error => error.code === "model-missing");
assert.deepEqual(modelCalls.map(({ mode }) => mode), ["explicit", "explicit"]);
assert.match(modelCalls[0].url, /nvidia-nemotron-3-5-lightning-30b-a3b:streamGenerateContent/);
assert.match(modelCalls[1].url, /gemini-3\.1-flash-lite:streamGenerateContent/);
prefs.delete("srvModel");
console.log("Managed server: explicit NVIDIA/Gemini model requests and unavailable manual selection do not switch models.");

const primaryHost = 'https://ders-asistani.alperenayleon-67a.workers.dev';
const backupHost = 'https://kampusai-tanitim.pages.dev';
App.config.serverUrl = primaryHost;
const requestedHosts = [];
ctx.fetch = async (url) => {
  const host = new URL(url).origin;
  requestedHosts.push(host);
  if (host === primaryHost) throw new TypeError('TLS connection error');
  return new Response('data: {"candidates":[{"content":{"parts":[{"text":"Alternatif bağlantı"}]}}]}\n\n');
};
const question = { model: 'gemini-3.5-flash-lite', messages: [{ role: 'user', content: 'Kütle nedir?' }] };
assert.equal((await App.cloud.server.chat(question)).text, 'Alternatif bağlantı');
await App.cloud.server.chat(question);
assert.deepEqual(requestedHosts,[primaryHost, backupHost, backupHost], 'successful failover is reused');
App.config.serverUrl = 'https://fixture.invalid';

// The onboarding scroll deadline must resolve even if the browser pauses rAF.
const tourSource=fs.readFileSync('js/modules/tour.js','utf8');
const settleSource=tourSource.slice(tourSource.indexOf('  function settle(target) {'),tourSource.indexOf('  function build()'));
let cancelledFrame=false;
const settleCtx=vm.createContext({Date,setTimeout,clearTimeout,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{cancelledFrame=true;}});
vm.runInContext(settleSource,settleCtx);
const started=Date.now();await settleCtx.settle({getBoundingClientRect:()=>({top:0,left:0})});
assert.ok(Date.now()-started<3000);assert.ok(cancelledFrame);
console.log('Tour scroll settling: independent deadline and frame cleanup when rAF is paused passed.');
