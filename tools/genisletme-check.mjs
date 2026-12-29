// Konu anlatımı genişletmeleri: kaynakla uyum, her çizimin hatasız çizilmesi, harita adları ve kapsam.
// Kullanım: node tools/genisletme-check.mjs [--kapsam]   (--kapsam: çizimsiz kazanımları listeler)
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['tools/apply-genisletme.mjs','--check'],{stdio:'inherit'});
const ctx={App:{data:{},t:x=>x},console:{...console,error:(...a)=>{throw new Error(a.join(' '));}}};ctx.window=ctx.self=ctx;ctx.addEventListener=()=>{};ctx.document={addEventListener(){},querySelector:()=>null};vm.createContext(ctx);
const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
run('assets/vendor/katex/katex.min.js');
ctx.App.utils={esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
ctx.App.i18n={lang:'tr',pick:tr=>tr};ctx.App.L=v=>v&&typeof v==='object'?v.tr:v;
run('js/core/markdown.js');run('js/data/harita-tr.js');run('js/data/harita-dunya.js');run('js/modules/section-visuals.js');run('js/modules/gorsel.js');run('js/modules/lesson-diagrams.js');
for(const f of fs.readdirSync('js/data/content'))run('js/data/content/'+f);
const G=ctx.App.lessonDiagrams,fold=s=>s.toLocaleLowerCase('tr').trim(),tr=new Set(ctx.App.data.mapTR.prov.map(p=>fold(p.name))),world=new Set(ctx.App.data.mapWorld.countries.map(p=>fold(p.name)));
for(const [src,at,want] of [['x^2-4',3,5],['-x^2',2,-4],['2x+1',2,5],['3(x-1)^2',3,12],['sin(pi/2)',0,1],['1/x',4,.25],['2^x',3,8],['sqrt(x)',9,3]])assert.ok(Math.abs(G.compile(src)(at)-want)<1e-9,src);
const hidden=new Set(['gorsel','muzik','almanca','saglik','beden']),errors=[],missing={},types={};let lessons=0,drawings=0;
for(const [course,units] of Object.entries(ctx.App.data.content))for(const u of units)for(const o of u.outcomes){
  const key=[course,u.id,o.id].join('/'),c=o.content||{};if(!hidden.has(course.split('/')[1]))lessons++;
  if(!c.gorseller?.length){if(!hidden.has(course.split('/')[1]))(missing[course]??=[]).push(u.id+'/'+o.id);continue;}
  const heads=new Set([...String(c.anlatim).matchAll(/^#{1,6} (.+)$/gm)].map(m=>m[1].trim()));
  for(const g of c.gorseller){drawings++;try{
    const {type,title,data}=G.parse(g.s);types[type]=(types[type]||0)+1;assert.ok(title.length>2,'başlık yok');const html=G.html(g.s);
    assert.ok(!/NaN|undefined|Infinity|katex-error/.test(html),'geçersiz çıktı');if(g.h)assert.ok(heads.has(g.h),'başlık bulunamadı: '+g.h);
    if(type==='harita')for(const n of G.mapGroups(data))assert.ok((/^tr\b/.test(data)?tr:world).has(fold(n)),'haritada yok: '+n);
  }catch(e){errors.push(key+' · '+g.s.slice(0,70)+' → '+e.message);}}
}
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
const left=Object.values(missing).flat().length;
if(process.argv.includes('--kapsam'))console.log(Object.entries(missing).map(([k,v])=>k+': '+v.join(' ')).join('\n'));
console.log(JSON.stringify({kazanim:lessons,cizim:drawings,cizimsiz:left,tipler:types}));
