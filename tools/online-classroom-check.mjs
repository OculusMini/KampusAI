import assert from "node:assert/strict";
import fs from "node:fs";
import { classroomFixture } from "./fixtures/online-classroom.mjs";

const f = classroomFixture();
const clock = Date.now;
let time = clock();
Date.now = () => time;
const room = "a".repeat(32), roomB = "b".repeat(32);
const owner = "1".repeat(64), ada = "2".repeat(64), efe = "3".repeat(64), adaNew = "4".repeat(64), late = "5".repeat(64);
async function call(r, action, data, token, expected=200, session=f.teacherSession) {
  const result = await f.call(r,action,data,token,session);
  assert.equal(result.status,expected,action + " " + JSON.stringify(result.body));
  return result.body;
}
try {
  await call("d".repeat(32),"create",{title:"Yetkisiz",teacher:"Test"},owner,403,"");
  const a = await call(room,"create",{title:"Fizik",teacher:"Ayşe"},owner);
  const b = await call(roomB,"create",{title:"Kimya",teacher:"Can"},owner);
  assert.equal((await call(room,"preview",{invite:a.invite})).title,"Fizik");
  await call(room,"join",{name:"Ada",number:"001",invite:b.invite},ada,410);
  const join = (r,i,t,name,number) => call(r,"join",{invite:i,name,number},t);
  const adaRow = await join(room,a.invite,ada,"Ada","001");
  await join(roomB,b.invite,ada,"Ada","001");
  await join(room,a.invite,efe,"Efe","002");
  await join(room,a.invite,ada,"Ada","001");
  assert.equal((await call(room,"overview",{},owner)).count,2);
  await call(room,"join",{name:"Ada",number:"001",invite:a.invite},adaNew,409);
  const due = time + 60000;
  const packet = {v:1,t:"a",ti:"Kuvvet",ks:["9/fizik/u1/k1"],fb:true,q:[{k:0,q:"2 + 3?",o:["4","5"],a:1,e:"Toplama"}]};
  const assignment = {id:"test1",packet,due};
  await call(room,"publish",assignment,owner);
  await call(room,"publish",assignment,owner);
  await call(room,"overview",{},owner,403,"");
  await call(room,"claim",{},ada,403);
  const legacyRoom = "e".repeat(32);
  const legacy = await call(legacyRoom,"create",{title:"Eski sınıf",teacher:"Örnek"},owner);
  await join(legacyRoom,legacy.invite,ada,"Ada","001");
  await call(legacyRoom,"publish",{...assignment,id:"legacy-work"},owner);
  f.rooms.get(legacyRoom).object.sql.exec("UPDATE class SET teacher_id=NULL WHERE id=1");
  await call(legacyRoom,"overview",{},owner,403);
  await call(legacyRoom,"claim",{},owner,403,"");
  await call(legacyRoom,"claim",{},ada,403);
  await call(legacyRoom,"claim",{},owner);
  const linkedLegacy = await call(legacyRoom,"overview",{},owner);
  assert.equal(linkedLegacy.count,1,"legacy student is retained during owner claim");
  assert.equal(linkedLegacy.assignments.length,1,"legacy assignment is retained during owner claim");
  await call(roomB,"publish",{...assignment,id:"test2"},owner);
  assert.equal(f.rooms.get(room).alarm(),due);
  await join(room,a.invite,late,"Can","003");
  assert.equal((await call(room,"overview",{},late)).assignments.length,0,"publication recipient snapshot");
  const opened = await call(room,"open",{id:"test1"},ada);
  assert.deepEqual(opened.q,[{k:0,q:"2 + 3?",o:["4","5"]}]);
  assert.equal((await call(room,"overview",{},ada)).members,undefined);
  await call(room,"report",{id:"test1"},ada,403);
  await call(room,"submit",{id:"test1",answers:[9]},ada,400);
  const replacement = await call(room,"recovery",{member:adaRow.memberId},owner);
  await call(room,"recover",replacement,adaNew);
  await call(room,"recover",replacement,adaNew); // accepted response lost
  await call(room,"overview",{},ada,403);
  await call(room,"recover",replacement,"6".repeat(64),410);
  const first = await call(room,"submit",{id:"test1",answers:[1]},adaNew);
  assert.equal(first.pct,100);
  await call(room,"leave",{},adaNew);
  assert.equal((await call(room,"overview",{},adaNew)).assignments.length,1,"own submission retained");
  assert.equal((await call(roomB,"overview",{},ada)).active,true);
  await call(room,"leave",{},efe);
  await join(room,a.invite,efe,"Efe","002");
  assert.equal((await call(room,"overview",{},efe)).assignments.length,0,"no reopened work after departure");
  time = due;
  await call(roomB,"submit",{id:"test2",answers:[1]},ada,410);
  await f.rooms.get(room).object.alarm();
  await f.rooms.get(room).object.alarm();
  assert.equal((await call(room,"notifications",{},owner)).reports.length,1);
  assert.deepEqual(await call(room,"submit",{id:"test1",answers:[0]},adaNew),first,"retry after closure preserves receipt");
  assert.equal((await call(room,"report",{id:"test1"},owner)).rows.filter(r=>r.departed).length,1);
  assert.equal((await call(room,"notifications",{},owner)).reports.length,0);
  await call(roomB,"leave",{},ada);
  assert.equal((await call(roomB,"report",{id:"test2"},owner)).rows[0].departed,null,"later departure preserves closed report");
  await call(room,"publish",assignment,owner); // safe publication retry after closing
  await call(room,"invite",{days:0},owner);
  await call(room,"preview",{invite:a.invite},undefined,410);
  const rotated = await call(room,"invite",{days:1},owner);
  assert.notEqual(rotated.invite,a.invite);
  time += 86400000;
  await call(room,"preview",{invite:rotated.invite},undefined,410);
  const relative = { id:"relative", minutes:30, packet:assignment.packet };
  await call(room,"publish",relative,owner);
  const dueOnServer = time + 30 * 60000;
  time += 5000;
  await call(room,"publish",relative,owner);
  assert.equal((await call(room,"report",{id:"relative"},owner)).due,dueOnServer);
  await call(room,"publish",{...relative,minutes:15},owner,409);
  const roomC = "c".repeat(32), inactive = "6".repeat(64), noSubmission = "7".repeat(64);
  const practiceRoom = await call(roomC,"create",{title:"Tekrar",teacher:"Selin"},owner);
  const practiceJoin = (token,number) => join(roomC,practiceRoom.invite,token,"Öğrenci " + number,number);
  await practiceJoin(ada,"001");
  await practiceJoin(efe,"002");
  await practiceJoin(late,"003");
  await practiceJoin(inactive,"004");
  await practiceJoin(noSubmission,"005");
  const [skill] = packet.ks, otherSkill = "9/fizik/u1/k2";
  const source = { ...packet, ks:[skill,otherSkill], q:[
    packet.q[0], {k:0,q:"3 + 4?",o:["7","8"],a:0}, {k:1,q:"6 - 1?",o:["4","5"],a:1}
  ] };
  const sourceDue = time + 60000;
  const followPacket = { ...packet, ti:"Kuvvet tekrarı", q:[
    {k:0,q:"7 + 4?",o:["11","12"],a:0}, {k:0,q:"8 + 3?",o:["10","11"],a:1}
  ] };
  const followUp = { id:"follow1", minutes:30, followUp:{source:"source",skill}, packet:followPacket };
  await call(roomC,"publish",{id:"source",due:sourceDue,packet:source},owner);
  await call(roomC,"submit",{id:"source",answers:[0,0,1]},ada);
  await call(roomC,"submit",{id:"source",answers:[-1,0,1]},efe);
  await call(roomC,"submit",{id:"source",answers:[1,0,0]},late);
  await call(roomC,"submit",{id:"source",answers:[0,0,1]},inactive);
  await call(roomC,"leave",{},inactive);
  await call(roomC,"open",{id:"source"},noSubmission);
  assert.equal((await call(roomC,"report",{id:"source"},owner)).analysis,undefined);
  await call(roomC,"publish",followUp,owner,409);
  time = sourceDue;
  const analyzed = await call(roomC,"report",{id:"source"},owner);
  assert.deepEqual(analyzed.analysis.questions[0],{
    skill,q:"2 + 3?",o:["4","5"],a:1,counts:[2,1],correct:1,wrong:2,blank:1
  });
  assert.deepEqual(analyzed.analysis.skills,[{skill,eligible:2},{skill:otherSkill,eligible:1}]);
  assert(!JSON.stringify(analyzed.analysis).includes("Öğrenci"),"analytics contain no personal answers or student names");
  await call(roomC,"publish",followUp,ada,403);
  await call(roomC,"publish",{...followUp,followUp:{source:"missing",skill}},owner,404);
  await call(roomC,"publish",{...followUp,packet:{...followPacket,q:[packet.q[0],followPacket.q[1]]}},owner,400);
  await call(roomC,"publish",{...followUp,packet:{...followPacket,q:[followPacket.q[0]]}},owner,400);
  await call(roomC,"publish",followUp,owner);
  await call(roomC,"publish",followUp,owner);
  await call(roomC,"publish",{...followUp,id:"another"},owner,409);
  for (const token of [ada,efe]) {
    const item = await call(roomC,"open",{id:"follow1"},token);
    assert.deepEqual(item.ks,[skill]);
    assert.equal(item.q[0].a,undefined);
  }
  for (const token of [late,inactive,noSubmission]) await call(roomC,"open",{id:"follow1"},token,404);
  await call(roomC,"submit",{id:"follow1",answers:[0,1]},ada);
  time += 30 * 60000;
  const comparison = (await call(roomC,"report",{id:"source"},owner)).analysis.skills[0].followUp.comparison;
  assert.deepEqual(comparison,{students:1,before:1,beforeTotal:2,after:2,afterTotal:2});
  const appLink=JSON.parse(fs.readFileSync("site/public/.well-known/assetlinks.json"));
  assert.equal(appLink[0].target.package_name,JSON.parse(fs.readFileSync("mobile/capacitor.config.json")).appId);
  const fingerprint=appLink[0].target.sha256_cert_fingerprints[0].replaceAll(":","").toLowerCase();
  assert.match(fingerprint,/^[a-f0-9]{64}$/);
  const previousRelease="releases/1.94.0/checks.json";
  if(fs.existsSync(previousRelease)) assert.equal(fingerprint,JSON.parse(fs.readFileSync(previousRelease)).androidCertificateSHA256);
  console.log("Class invitations, access, deadlines, grading, reports, answer distributions, targeted follow-up and paired submissions passed.");
} finally { Date.now=clock; f.close(); }
