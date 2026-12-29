import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
function fixture(mode='audio'){
 let now=0,n=0,created=0;const timers=new Map(),prefs={piperVoice:'fahrettin'};
 const clock={setTimeout(fn,ms){const id=++n;timers.set(id,{at:now+ms,fn});return id;},clearTimeout(id){timers.delete(id);}};
 const ctx={App:{prefs:{get:(k,d)=>prefs[k]??d,set:(k,v)=>prefs[k]=v}},indexedDB:{open(){const r={};queueMicrotask(()=>{r.result={close(){},transaction(){const t={objectStore(){return {get(){const request={result:{model:{arrayBuffer:async()=>new ArrayBuffer(1)},config:{audio:{}}}};queueMicrotask(()=>t.oncomplete());return request;}};}};return t;}};r.onsuccess();});return r;}},Worker:class{
  constructor(){created++;}terminate(){this.dead=true;}
  postMessage(m){queueMicrotask(()=>{if(this.dead)return;if(m.op==='init'){if(mode==='init-hang')return;this.onmessage({data:{op:'ready'}});}else if(mode==='crash')this.onerror({message:'synthetic crash'});else if(mode==='message-error')this.onmessageerror();else if(mode!=='synth-hang')this.onmessage({data:{op:'audio',id:m.id,pcm:new Float32Array(10),rate:22050}});});}
 },...clock,queueMicrotask,console,AbortController,Blob,navigator:{},window:{},WebAssembly};
 vm.runInNewContext(fs.readFileSync('js/ai/piper.js','utf8'),ctx);
 const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};
 const advance=async ms=>{now+=ms;for(const[id,t]of [...timers])if(t.at<=now){timers.delete(id);t.fn();}await flush();};
 const settle=p=>{const state={};p.then(v=>state.value=v,e=>state.error=e);return state;};
 return {p:ctx.App.piper,flush,advance,settle,setMode:m=>mode=m,created:()=>created};
}
for(const mode of ['crash','message-error','init-hang','synth-hang']){
 const f=fixture(mode),r=f.settle(f.p.synth('hello'));await f.flush();
 if(mode==='init-hang')await f.advance(45001);if(mode==='synth-hang')await f.advance(60001);
 assert(r.error,mode+' must settle');assert.equal(r.error.code,mode.includes('hang')?'timeout':'engine');
 f.setMode('audio');const next=f.settle(f.p.synth('retry'));await f.flush();assert.equal(next.value.rate,22050,'new worker can recover');
}
{
 const f=fixture(),c=new AbortController();c.abort();await assert.rejects(f.p.synth('skip',{signal:c.signal}),e=>e.code==='aborted');assert.equal(f.created(),0);
}
{
 const f=fixture('init-hang'),c=new AbortController(),r=f.settle(f.p.synth('waiting',{signal:c.signal}));await f.flush();c.abort();await f.flush();assert.equal(r.error.code,'aborted');await f.advance(45001);
}
{
 const f=fixture('synth-hang'),c=new AbortController(),a=f.settle(f.p.synth('one',{signal:c.signal})),b=f.settle(f.p.synth('two'));await f.flush();c.abort();await f.flush();assert.equal(a.error.code,'aborted');assert(!b.error);await f.advance(60001);assert.equal(b.error.code,'timeout');
}
console.log('Piper: initialization/production deadlines, post-ready crash, bad message, retry, pre-abort, startup abort and concurrent cancellation passed. Synthetic worker tests, not physical device voice performance.');
