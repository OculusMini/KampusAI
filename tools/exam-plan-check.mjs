// exam-plan-check — denemelerden otomatik plan (v1.73): ağırlık, yerleşim ve kurallar
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const App={data:{},modules:{},router:{register(){}},i18n:{lang:'tr',pick:tr=>tr},t:x=>x};
const g={App,console,Math,Date};g.window=g;const c=vm.createContext(g);
const plain=o=>JSON.parse(JSON.stringify(o));
const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
run('js/core/utils.js');App.L=v=>v==null?'':typeof v==='object'?(v.tr??''):String(v);
run('js/data/exam-config.js');run('js/modules/exam-plan.js');
const P=App.examPlan,min=s=>{const[h,m]=s.split(':').map(Number);return h*60+m;};
const ex=(id,date,r,topics)=>({id,type:'TYT',name:id,date,results:r,topics,createdAt:date});
// Matematik çok zayıf ve düşüyor, Türkçe güçlü; konu analizinde türev ve olasılık
const exams=[
  ex('e1','2026-09-01',{turkce:{d:30,y:5},sosyal:{d:12,y:4},matematik:{d:20,y:8},fen:{d:10,y:4}}),
  ex('e2','2026-09-15',{turkce:{d:32,y:4},sosyal:{d:13,y:3},matematik:{d:16,y:10},fen:{d:11,y:3}},[{subject:'matematik',topic:'Türev',wrong:5,blank:1},{subject:'matematik',topic:'Olasılık',wrong:2,blank:3}]),
  ex('e3','2026-10-01',{turkce:{d:34,y:3},sosyal:{d:14,y:2},matematik:{d:12,y:12},fen:{d:12,y:2}},[{subject:'matematik',topic:'Türev',wrong:4,blank:0}]),
  ex('old','2025-01-01',{turkce:{d:0,y:0},sosyal:{d:0,y:0},matematik:{d:40,y:0},fen:{d:0,y:0}})   // 3'ten eski: sayılmaz
];
const res=P.build(exams,{wdStart:'17:00',wdHours:4,weStart:'10:00',weHours:6,focus:'tyt'});
assert.ok(res.ok,'plan built');
assert.equal(res.used.TYT,3,'only the last 3 exams are used');
const by=Object.fromEntries(res.rows.map(r=>[r.id,r]));
assert.ok(by.matematik.blocks>by.turkce.blocks,'weakest subject (math) gets more blocks than the strongest');
assert.ok(by.matematik.trend<0,'falling math trend detected');
assert.equal(by.matematik.topics[0].topic,'Türev','most-missed topic first');
assert.ok(res.rows.every(r=>r.blocks>=1),'every subject keeps at least one block');
// Kurallar: süre, çakışma, gece sınırı, art arda aynı ders
for(const d of [0,1,2,3,4,5,6]){
  const list=res.blocks.filter(b=>b.day===d).sort((a,b)=>min(a.start)-min(b.start));
  list.forEach((b,i)=>{
    assert.ok(min(b.end)>min(b.start),'positive duration');
    assert.ok(min(b.end)<=23*60+30,'nothing after 23:30');
    if(i){assert.ok(min(b.start)>=min(list[i-1].end),'no overlap on day '+d);
      if(b.kind!=='tekrar'&&b.kind!=='deneme'&&list[i-1].kind!=='tekrar'&&list[i-1].kind!=='deneme')assert.notEqual(b.subject,list[i-1].subject,'same subject twice in a row on day '+d);}
  });
  if(d<5){assert.equal(list[list.length-1].kind,'tekrar','weekday ends with review');
    assert.equal(list[0].start,'17:00','weekday starts at chosen time');
    const study=list.reduce((a,b)=>a+min(b.end)-min(b.start),0);assert.ok(study<=4*60,'weekday stays within 4 hours');}
}
const deneme=res.blocks.filter(b=>b.kind==='deneme');
assert.equal(deneme.length,1,'one weekend practice exam');assert.equal(deneme[0].day,5);assert.equal(min(deneme[0].end)-min(deneme[0].start),165,'TYT exam is 165 minutes');
assert.ok(res.blocks.some(b=>b.day===5&&b.subject==='Deneme analizi'),'exam review after the exam');
assert.ok(res.blocks.some(b=>/Türev/.test(b.note)),'topic notes come from exam topic analysis');
assert.ok(res.blocks.some(b=>b.kind==='ders')&&res.blocks.some(b=>b.kind==='soru'),'lesson and practice blocks mixed');
assert.ok(res.blocks.every(b=>b.id&&/^\d\d:\d\d$/.test(b.start)&&/^\d\d:\d\d$/.test(b.end)&&b.subject.length<=60&&b.note.length<=80),'valid schedule blocks');
// AYT: yalnızca girilen testler; ikisi birden: Cumartesi TYT, Pazar AYT
const ayt={id:'a1',type:'AYT',date:'2026-10-02',results:{matematik:{d:10,y:10},fizik:{d:3,y:5},kimya:{d:5,y:2},biyoloji:{d:6,y:2}}};
const both=P.build(exams.concat(ayt),{focus:'both'});
assert.ok(both.rows.some(r=>r.name==='AYT Fizik')&&!both.rows.some(r=>r.id==='edebiyat'),'AYT uses only subjects the student took');
assert.ok(both.rows.some(r=>r.name==='TYT Matematik')&&both.rows.some(r=>r.name==='AYT Matematik'),'TYT/AYT prefixes when both');
const dn=both.blocks.filter(b=>b.kind==='deneme').map(b=>b.day+':'+b.subject);
assert.deepEqual(plain(dn),['5:TYT denemesi','6:AYT denemesi'],'TYT on Saturday, AYT on Sunday');
// Uyarılar ve boş durum
const onlyTyt=P.build(exams,{focus:'both'});
assert.ok(onlyTyt.ok&&onlyTyt.warnings.some(w=>/AYT/.test(w)),'warns when AYT data is missing');
assert.equal(P.build([], {focus:'tyt'}).ok,false,'no exams → no plan');
assert.equal(P.build([], {focus:'tyt'}).reason,'no-exams');
// Az zaman: 1 saat → tekrar yok, yine de ders blokları
const tiny=P.build(exams,{wdHours:1,weHours:1});
assert.ok(tiny.ok&&tiny.blocks.filter(b=>b.day===0).length===1&&tiny.blocks.find(b=>b.day===0).kind!=='tekrar','short days keep one study block');
const windows = (result, wdStart, wdHours, weStart, weHours) => {
  for (const b of result.blocks) {
    const start = min(b.day < 5 ? wdStart : weStart);
    const end = Math.min(23*60+30, start + (b.day < 5 ? wdHours : weHours) * 60);
    assert.ok(min(b.start) >= start && min(b.end) <= end, JSON.stringify(b));
  }
};
windows(tiny,"17:00",1,"10:00",1);
assert.equal(tiny.blocks.filter(b=>b.day>=5).length,2);
assert.ok(!tiny.blocks.some(b=>b.kind==="deneme")&&tiny.warnings.some(w=>/TYT/.test(w)));
const exactAyt=P.build([ayt],{focus:"ayt",wdHours:1,weHours:3});
windows(exactAyt,"17:00",1,"10:00",3);
assert.ok(exactAyt.blocks.some(b=>b.day===5&&b.kind==="deneme"&&b.end==="13:00"));
assert.ok(!exactAyt.blocks.some(b=>b.day===5&&b.kind==="tekrar"));
// Archive-only YKS records sort by exam year even though import time is newer.
const archivedYdt=[
  {id:"ydt-2026",type:"YDT",date:"",examYear:2026,createdAt:"2026-12-01",results:{ydt:{d:30,y:4}}},
  {id:"ydt-2021",type:"YDT",date:"",examYear:2021,createdAt:"2026-12-01",results:{ydt:{d:20,y:4}}}
];
const ydtAnalysis=P.analyze(archivedYdt,"ydt");
assert.equal(ydtAnalysis.used.YDT,2);
assert.equal(ydtAnalysis.rows[0].trend,10,"archive exams are ordered by exam year");
const ydtPlan=P.build(archivedYdt,{focus:"ydt",wdHours:1,weHours:3});
assert.ok(ydtPlan.ok&&ydtPlan.blocks.some(b=>b.kind==="deneme"&&b.subject==="YDT denemesi"&&min(b.end)-min(b.start)===120));
const late=P.build(exams.concat(ayt),{focus:"both",weStart:"22:00",weHours:5});
windows(late,"17:00",4,"22:00",5);
assert.ok(!late.blocks.some(b=>b.kind==="deneme")&&late.warnings.length===2);
windows(both,"17:00",4,"10:00",6);
// Dağıtım: toplam korunur
assert.equal(P.allocate([{score:3},{score:1}],6).reduce((a,b)=>a+b,0),6);
assert.deepEqual(plain(P.allocate([{score:3},{score:1},{score:2}],2)),[1,0,1],'too few slots → strongest needs first');
// Geçersiz ayarlar düzeltilir
const bad=P.build(exams,{wdStart:'25:99',wdHours:99,focus:'x'});
assert.ok(bad.ok&&bad.blocks.filter(b=>b.day===0)[0].start==='17:00','invalid options fall back to defaults');
console.log('exam-plan-check ok: '+res.blocks.length+' blocks, math '+by.matematik.blocks+' vs Turkish '+by.turkce.blocks+'.');
