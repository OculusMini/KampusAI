import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const handlers = new Map();
let hit;
const ctx = vm.createContext({self:{location:{origin:'https://fixture.invalid'},addEventListener:(name,fn)=>handlers.set(name,fn)},URL,Request,Response,caches:{open:async()=>({match:async()=>hit})}});
vm.runInContext(fs.readFileSync('sw.js','utf8'),ctx);
for (const redirected of [true,false]) {
  hit = new Response('<html>ok</html>',{headers:{'content-type':'text/html','content-security-policy':"default-src 'self'"}});
  Object.defineProperty(hit,'redirected',{value:redirected});
  let result;
  handlers.get('fetch')({request:{method:'GET',mode:'navigate',url:'https://fixture.invalid/uygulama/'},respondWith:p=>{result=p;}});
  const response = await result;
  assert.equal(response.redirected,false,'A cached followed redirect cannot be returned to a manual-redirect navigation');
  assert.equal(await response.text(),'<html>ok</html>');
  assert.equal(response.headers.get('content-security-policy'),"default-src 'self'");
}
console.log('Service worker: cached redirected and ordinary documents, content and security headers passed.');
