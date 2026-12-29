import fs from'node:fs';import vm from'node:vm';import assert from'node:assert/strict';
let current=0,id=0;const timers=new Map();const App={ollama:{OllamaError:class extends Error{constructor(code,message,extra){super(message);this.code=code;Object.assign(this,extra);}}}};
const context=vm.createContext({App,AbortController,Date:{now:()=>current},setTimeout:(f,ms)=>{timers.set(++id,{f,at:current+ms});return id;},clearTimeout:i=>timers.delete(i)});
vm.runInContext(fs.readFileSync(new URL('../js/ai/request-scope.js',import.meta.url),'utf8'),context);
const advance=ms=>{current+=ms;for(const[i,t]of [...timers])if(t.at<=current){timers.delete(i);t.f();}};
const r=App.aiRequest.scope(null,{connectMs:12000,firstMs:18000,totalMs:60000});advance(11000);r.ready();advance(10000);assert(!r.signal.aborted,'Connection time must not consume the first-token allowance');advance(8000);assert(r.signal.aborted);assert.equal(r.failure(new Error()).phase,'first-token');r.close();assert.equal(timers.size,0);
const total=App.aiRequest.scope(null,{connectMs:100000,firstMs:100000,totalMs:60000});advance(50000);total.ready();advance(10000);assert(total.signal.aborted,'Total deadline remains absolute across phases');total.close();assert.equal(timers.size,0);
console.log('Request phase regression: separate connection/first-token budgets, absolute total limit and timer cleanup passed (virtual clock).');
