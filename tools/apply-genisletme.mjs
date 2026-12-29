// Konu anlatımı genişletmelerini (curriculum/genisletme/*.md) içerik dosyalarına ekler.
// Yalnız ekleme yapar: var olan kimlikler, sıra ve metinler değişmez. Kullanım: node tools/apply-genisletme.mjs [--check | --strip]
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const DIR='curriculum/genisletme',OUT='js/data/content',check=process.argv.includes('--check');
const marker='\n/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */';
const loader=`\n(function(){var A=__DATA__,b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\\s+$/,"")+"\\n\\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();\n`;
export function parse(source,file=''){
  const items=[];let cur=null,head='',q=null;
  const fail=(i,m)=>{throw new Error(file+':'+(i+1)+' '+m);};
  source.replace(/\r\n/g,'\n').split('\n').forEach((line,i)=>{
    let m;
    if((m=/^@@ (\S+)\s*$/.exec(line))||(m=/^\+\+ (\S+) \| (.*?) \| (.+?) \| (.+?)\s*$/.exec(line))||(m=/^\+U!? (\S+) \| (.+?) \| (.+?)\s*$/.exec(line))){
      const p=m[1].split('/');
      if(line.startsWith('+U')){if(p.length!==3)fail(i,'ünite anahtarı');cur=null;items.push({c:p[0]+'/'+p[1],u:p[2],n:{tr:m[2],en:m[3]},...(line[2]==='!'?{b:1}:{})});return;}
      if(p.length!==4)fail(i,'kazanım anahtarı');
      cur={c:p[0]+'/'+p[1],u:p[2],o:p[3],md:[],q:[],s:[],g:[]};head='';q=null;
      if(line.startsWith('++')){cur.isNew=true;cur.k=m[2].trim();cur.t={tr:m[3],en:m[4]};}
      items.push(cur);return;
    }
    if(!cur){if(line.trim()&&!line.startsWith('//'))fail(i,'kazanım dışında metin: '+line.slice(0,60));return;}
    if(line.startsWith('?? ')){q={soru:line.slice(3).trim()};return;}
    if(line.startsWith('!! ')){if(!q)fail(i,'sorusuz çözüm');cur.q.push({...q,cozum:line.slice(3).trim()});q=null;return;}
    if(q)fail(i,'çözümsüz soru: '+q.soru.slice(0,50));
    if(line.startsWith('** ')){cur.s.push(line.slice(3).trim());return;}
    if(line.startsWith('%% ')){cur.g.push(head?{h:head,s:line.slice(3).trim()}:{s:line.slice(3).trim()});return;}
    if((m=/^#{1,4} (.+)$/.exec(line)))head=m[1].trim();
    cur.md.push(line);
  });
  return items.map(({md,q,s,g,isNew,...r})=>{const m=md&&md.join('\n').replace(/\n{3,}/g,'\n\n').trim();return {...r,...(isNew?{isNew}:{}),...(m?{m}:{}),...(q?.length?{q}:{}),...(s?.length?{s}:{}),...(g?.length?{g}:{})};});
}
function main(){
  const all=process.argv.includes('--strip')?[]:fs.readdirSync(DIR).filter(f=>f.endsWith('.md')&&f!=='OKUBENI.md').sort().flatMap(f=>parse(fs.readFileSync(DIR+'/'+f,'utf8'),f));
  const files=new Map(),where=new Map();
  for(const f of fs.readdirSync(OUT).filter(f=>f.endsWith('.js')).sort()){
    const raw=fs.readFileSync(OUT+'/'+f,'utf8'),base=raw.split(marker)[0].replace(/\s+$/,'')+'\n',ctx={App:{data:{}}};vm.runInNewContext(base,ctx);
    files.set(f,{raw,base,add:[]});for(const [k,units] of Object.entries(ctx.App.data.content||{}))where.set(k,{f,units});
  }
  const seen=new Set();
  for(const {isNew,...it} of all){
    const w=where.get(it.c);assert.ok(w,'bilinmeyen ders '+it.c);const key=[it.c,it.u,it.o].join('/');
    const unit=w.units.find(u=>u.id===it.u);
    if(it.n){assert.ok(!unit,'ünite zaten var '+key);w.units.push({id:it.u,outcomes:[]});}
    else{assert.ok(unit,'ünite yok '+key);const has=unit.outcomes.some(o=>o.id===it.o);assert.ok(isNew?!has:has,(isNew?'kazanım zaten var ':'kazanım yok ')+key);assert.ok(!seen.has(key),'iki kez yazılmış '+key);seen.add(key);if(isNew){assert.ok(it.m&&it.q&&it.s?.length>=3,'eksik yeni kazanım '+key);unit.outcomes.push({id:it.o});}}
    files.get(w.f).add.push(it);
  }
  let changed=0;
  for(const [f,{raw,base,add}] of files){const text=add.length?base+marker.slice(1)+loader.replace('__DATA__',()=>JSON.stringify(add)):base;const eol=raw.includes('\r\n')?text.replace(/\r?\n/g,'\r\n'):text;if(eol.replace(/\r/g,'')!==raw.replace(/\r/g,'').replace(/\s+$/,'\n')){changed++;if(!check)fs.writeFileSync(OUT+'/'+f,eol);}}
  if(check&&changed){console.error('Genişletme uygulanmamış: node tools/apply-genisletme.mjs');process.exit(1);}
  console.log(JSON.stringify({kazanim:seen.size,yeni:all.filter(x=>x.isNew).length,yeniUnite:all.filter(x=>x.n).length,cizim:all.reduce((n,x)=>n+(x.g?.length||0),0),degisenDosya:changed}));
}
if(import.meta.url.endsWith(process.argv[1]?.replace(/\\/g,'/').split('/').pop()))main();
