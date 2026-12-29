import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const context = vm.createContext({ App: { data: {}, utils: { round: (n,d) => Number(n.toFixed(d)) } } });
for (const file of ["js/data/exam-config.js", "js/modules/target-roadmap.js"]) vm.runInContext(readFileSync(new URL("../" + file, import.meta.url), "utf8"), context);
const api = context.App.targetRoadmap;
const records = [
  { type:"AYT", date:"2026-11-22", name:"Yalnız sosyal", results:{edebiyat:{d:18,y:0}} },
  { type:"AYT", date:"2026-11-18", name:"SAY yeni", results:{matematik:{d:30,y:4}, fizik:{d:0,y:8}, kimya:{d:0,y:0}} },
  { type:"AYT", date:"2026-11-10", name:"SAY eski", results:{biyoloji:{d:13,y:0}, matematik:{d:25,y:5}} },
  { type:"TYT", date:"2026-11-19", name:"TYT", results:{matematik:{d:20,y:4}, fen:{d:20,y:0}, turkce:{d:null,y:0}}, cancelledCounts:{fen:1} }
];
const targets = {"TYT:matematik":"25,25","TYT:fen":17,"TYT:turkce":20,"AYT:matematik":30,"AYT:fizik":5,"AYT:kimya":0,"AYT:biyoloji":13,"AYT:edebiyat":19};
const {groups}=api.compare(records,{track:"SAY",targets});
assert.equal(groups.AYT.exam.name,"SAY yeni");
assert.equal(groups.TYT.exam.name,"TYT");
assert.equal(groups.AYT.rows.find(r=>r.id==="fizik").net,-2);
assert.equal(groups.AYT.rows.find(r=>r.id==="kimya").gap,0);
assert.equal(groups.AYT.rows.find(r=>r.id==="biyoloji").net,null);
assert.equal(groups.AYT.urgent[0].id,"fizik");
assert.equal(groups.AYT.compared,3);
assert.equal(groups.AYT.totalGap,8);
assert.equal(groups.TYT.totalGap,6.25);
assert.equal(groups.TYT.rows.find(r=>r.id==="fen").net,null);
assert.equal(groups.TYT.rows.find(r=>r.id==="sosyal").target,null);
const noExam=api.compare([],{track:"EA",targets}).groups;
assert.equal(noExam.AYT.exam,null);
assert.equal(noExam.AYT.totalGap,null);
assert.equal(noExam.AYT.rows.some(r=>r.id==="fizik"),false);
assert.equal(api.compare(records,{track:"EA",targets}).groups.AYT.exam.name,"Yalnız sosyal");
const archiveOrder=api.compare([
  {type:"TYT",date:"",examYear:2026,createdAt:"2026-12-01",name:"newer archive",results:{matematik:{d:25,y:0}}},
  {type:"TYT",date:"",examYear:2021,createdAt:"2026-12-01",name:"older archive",results:{matematik:{d:10,y:0}}}
],{track:"TYT",targets}).groups.TYT.exam;
assert.equal(archiveOrder.name,"newer archive","archive records compare by exam year, not import time");
assert.equal(api.compare(records,{track:"DIL",targets}).groups.AYT,undefined);
assert.equal(api.targetValue(" ",40),null);
assert.equal(api.targetValue(".25",40),.25);
assert.equal(api.targetValue(40.25,40),null);
assert.equal(api.targetValue(0.1,40),null);
assert.equal(api.targetValue(Infinity,40),null);
assert.equal(api.targetValue(-1,40),null);
assert.equal(api.normalize({track:"constructor"}).track,"TYT");
console.log("Roadmap: separate score tracks, latest suitable exam, missing values, negative and zero net, canceled questions, gap and priority verified.");

