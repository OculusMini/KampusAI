// update-notice-check — sitedeki surum.json ile yeni sürüm bildirimi (v1.73)
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const prefs={};const listeners={};
const App={version:'1.73.0',utils:{esc:s=>String(s)},i18n:{lang:'tr'},platform:{},prefs:{get:(k,f)=>k in prefs?prefs[k]:f,set:(k,v)=>{prefs[k]=v;}},icon:()=>''};
let fetched=[],reply=null;
const window={addEventListener:(n,f)=>{(listeners[n]||(listeners[n]=[])).push(f);}};
const document={hidden:false,addEventListener(){},getElementById:()=>null,body:{appendChild(){}},createElement:()=>({setAttribute(){},classList:{add(){}},querySelector:()=>({addEventListener(){}})})};
const c=vm.createContext({App,crypto,Uint8Array,window,document,navigator:{onLine:true},console,setTimeout,clearTimeout,setInterval:()=>1,AbortController,requestAnimationFrame:f=>f(),
  fetch:async(u,o)=>{fetched.push([u,o]);if(reply instanceof Error)throw reply;return{ok:!!reply,json:async()=>reply};}});
vm.runInContext(fs.readFileSync('js/modules/update-notice.js','utf8'),c,{filename:'update-notice.js'});
const U=App.updateNotice;
assert.equal(U.compare('1.73.0','1.72.9'),1);assert.equal(U.compare('1.72.0','1.72.0'),0);assert.equal(U.compare('1.9.0','1.10.0'),-1,'numeric, not string compare');
assert.equal(U.compare('2.0.0','1.99.99'),1);
// Doğrulama: yalnızca https bağlantılar, sürüm biçimi
assert.equal(U.parse({version:'v2'}),null,'bad version rejected');
const info=U.parse({version:'1.74.0',date:'2026-12-01',notes:['Yeni plan','x'.repeat(400)],downloads:{windows:'https://drive.usercontent.google.com/download?id=A&export=download',android:'javascript:alert(1)',linux:'http://insecure'},page:'https://kampusai.example/#indir'});
assert.equal(info.downloads.android,'','javascript: link dropped');assert.equal(info.downloads.linux,'','http link dropped');
assert.equal(info.notes[1].length,160,'long notes trimmed');
// Paket bilgisi: bozuk satırlar atılır, dosya SHA-256 ile karşılaştırılır
const good=new Blob(['paket']),sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await good.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
const packs=U.parse({version:'1.74.0',files:[{platform:'windows',name:'K.exe',bytes:5,sha256:sum},{platform:'windows',name:'<b>',bytes:5,sha256:sum},{platform:'linux',name:'K.deb',bytes:5,sha256:'zz'},{platform:'android',name:'K.apk',bytes:-1,sha256:sum},null]});
assert.equal(packs.files.length,1,'malformed package rows dropped');
const mine=U.packages(packs,{desktop:true});assert.equal(mine[0].name,'K.exe');assert.equal(U.packages(packs,{native:true}).length,0);
assert.equal(await U.verify(good,mine),true);assert.equal(await U.verify(new Blob(['pakeT']),mine),false,'changed file rejected');assert.equal(await U.verify(new Blob(['x']),mine),false);
// Platforma göre işlem
const plain=o=>JSON.parse(JSON.stringify(o));
assert.deepEqual(plain(U.action(info,{desktop:true})),{kind:'download',href:info.downloads.windows},'Windows → exe link');
assert.deepEqual(plain(U.action(info,{native:true})),{kind:'download',href:info.page},'Android without apk link → download page');
assert.deepEqual(plain(U.action(info,{})),{kind:'reload'},'web → reload');
window.location={hostname:'localhost'};assert.deepEqual(plain(U.action(info,{})),{kind:'download',href:info.page},'source copy → download page');delete window.location;
// İstek: önbelleksiz, çerezsiz, kişisel veri yok
reply={version:'1.72.0'};
assert.equal(await U.check(),null,'same/older version → nothing');
assert.match(fetched[0][0],/^https:\/\/raw\.githubusercontent\.com\/OculusMini\/KampusAI\/main\/surum\.json\?v=1\.73\.0$/);
assert.equal(fetched[0][1].cache,'no-store');assert.equal(fetched[0][1].credentials,'omit');
reply=new Error('offline');assert.equal(await U.check(),null,'network error is silent');
reply={version:'1.74.0',downloads:{}};prefs.updateNoticeSkip='1.74.0';
assert.equal((await U.check()).version,'1.74.0','dismissed version is known but not shown again');
prefs.updateNotice=false;fetched=[];assert.equal(await U.check(),null);assert.equal(fetched.length,0,'turned off → no request');
// İlk kontrol açılıştan sonra, ilk sayfa çizilince planlanır
assert.equal((listeners['da:route']||[]).length,1,'waits for the first route');
console.log('update-notice-check ok');
