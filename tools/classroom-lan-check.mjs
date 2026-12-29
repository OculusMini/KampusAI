import assert from 'node:assert/strict';
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{createStationServer,secret}=require('../desktop/station.js'),{createStationBackend}=require('../desktop/station-backend.js');
const token=secret();let clock=Date.now(),concurrent=0,max=0,delay=8;
const backend=async(endpoint,data,signal)=>{if(endpoint==='chat'){concurrent++;max=Math.max(max,concurrent);try{await new Promise((resolve,reject)=>{const t=setTimeout(done,delay);function done(){signal.removeEventListener('abort',abort);resolve();}function abort(){clearTimeout(t);reject(new Error('aborted'));}signal.addEventListener('abort',abort,{once:true});});return {model:'fixture',message:{role:'assistant',content:'8'},done:true};}finally{concurrent--;}}return {models:[{name:'fixture'}],version:'fixture'};};
const server=createStationServer({getToken:()=>token,backend,concurrency:1,maxQueue:1,queueTimeoutMs:60,timeoutMs:250,now:()=>clock});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,session='student-session-0001';
const send=(path,body,extra={})=>fetch(base+path,{method:body?'POST':'GET',headers:{'X-DA-Token':token,'X-KAI-Session':session,...extra.headers},body:body?JSON.stringify(body):undefined,signal:extra.signal});
try{
  assert.equal((await fetch(base+'/station/status')).status,401);
  for(const path of ['/station/dashboard','/station/share','/station/complete'])assert.equal((await send(path)).status,404,path+' was retired');
  assert.equal((await send('/station/status',null,{headers:{Origin:'https://foreign.invalid'}})).status,403);
  assert.equal((await send('/station/status?token='+token)).status,400);
  assert.equal((await send('/ollama/api/pull',{})).status,404);
  assert.equal((await send('/ollama/api/tags',{})).status,405);
  assert.equal((await send('/ollama/api/chat',{messages:[]},{headers:{'Content-Type':'application/json'}})).status,200);
  delay=120;const first=send('/ollama/api/chat',{messages:[]});await new Promise(r=>setTimeout(r,15));const second=send('/ollama/api/chat',{messages:[]});await new Promise(r=>setTimeout(r,15));assert.equal((await send('/ollama/api/chat',{messages:[]})).status,429);assert.equal((await second).status,503);assert.equal((await first).status,200);assert.equal(max,1);
  const ctrl=new AbortController();const aborted=send('/ollama/api/chat',{messages:[]},{signal:ctrl.signal}).catch(()=>null);setTimeout(()=>ctrl.abort(),15);await aborted;await new Promise(r=>setTimeout(r,30));assert.equal(server.stationSnapshot().active,0);
  delay=500;assert.equal((await send('/ollama/api/chat',{messages:[]})).status,504);delay=8;
  for(let i=0;i<12;i++)await send('/station/status',null,{headers:{'X-DA-Token':'incorrect'}});
  assert.equal((await send('/station/status')).status,429);clock+=61000;assert.equal((await send('/station/status')).status,200);
}finally{server.stationShutdown();server.closeAllConnections();await new Promise(r=>server.close(r));}
const stalled=createStationServer({getToken:()=>token,backend:async()=>new Promise(()=>{}),timeoutMs:40});
await new Promise(r=>stalled.listen(0,'127.0.0.1',r));
try{const res=await fetch('http://127.0.0.1:'+stalled.address().port+'/ollama/api/chat',{method:'POST',headers:{'X-DA-Token':token},body:JSON.stringify({messages:[]})});assert.equal(res.status,504);assert.equal(stalled.stationSnapshot().active,0,'Non-cooperative model startup must not hold a queue slot after timeout');}
finally{stalled.stationShutdown();stalled.closeAllConnections();await new Promise(r=>stalled.close(r));}
const cert=fs.readFileSync(new URL('./fixtures/station-tls/test-cert.pem',import.meta.url)),key=fs.readFileSync(new URL('./fixtures/station-tls/test-key.pem',import.meta.url));
const secure=createStationServer({getToken:()=>token,backend,tls:{cert,key}});
await new Promise(r=>secure.listen(0,'127.0.0.1',r));
try{
  const get=credential=>new Promise((resolve,reject)=>{const req=https.request({hostname:'127.0.0.1',port:secure.address().port,path:'/station/status',ca:cert,rejectUnauthorized:true,headers:{'X-DA-Token':credential}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.on('error',reject);req.end();});
  assert.equal(await get(token),200,'Verified TLS connection works');
  assert.equal(await get('wrong-token'),401,'Wrong code is refused on TLS');
}finally{secure.stationShutdown();secure.closeAllConnections();await new Promise(r=>secure.close(r));}
let incoming;
const upstream=http.createServer(async(req,res)=>{let raw='';for await(const part of req)raw+=part;incoming={path:req.url,data:raw?JSON.parse(raw):null};res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{message:{content:'local reply'}}],usage:{completion_tokens:2},models:[{name:'qwen-fixture'}]}));});
await new Promise(r=>upstream.listen(0,'127.0.0.1',r));
try{
  const url='http://127.0.0.1:'+upstream.address().port;
  const local=createStationBackend({device:{bilgi:()=>({kurulu:true,calisiyor:true,modeller:{sohbet:'qwen-fixture',hafiza:'embed'}}),adres:()=>url}});
  const ans=await local('chat',{model:'http://foreign.invalid',messages:[{role:'user',content:'photo',images:['YWJj']}],options:{num_predict:999999}},new AbortController().signal);
  assert.equal(ans.message.content,'local reply');assert.equal(incoming.path,'/v1/chat/completions');assert.equal(incoming.data.model,'qwen-fixture');assert.equal(incoming.data.max_tokens,4096);assert(incoming.data.messages[0].content[1].image_url.url.startsWith('data:image/'));
  const ollama=createStationBackend({ollamaBase:url});await ollama('tags',null,new AbortController().signal);assert.equal(incoming.path,'/api/tags');
}finally{upstream.closeAllConnections();await new Promise(r=>upstream.close(r));}
console.log('Phone connection HTTP: origins, method allowlist, retired routes, queue bounds, concurrency, cancellation, timeout, throttling and real local backend adapters passed.');
