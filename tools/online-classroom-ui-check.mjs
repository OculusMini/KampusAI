import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";
import { classroomFixture } from "./fixtures/online-classroom.mjs";

const h = await uiHarness(), service = classroomFixture();
async function participant() {
  const { page } = await h.device("siniflarim");
  await page.context().route("**/teacher/session", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({active:true})
  }));
  await page.context().route("**/classes/**", async route => {
    const request = route.request();
    const reply = await service.fetch(new Request(request.url(), {method:request.method(),headers:request.headers(),body:request.postData() || undefined}));
    await route.fulfill({status:reply.status,headers:Object.fromEntries(reply.headers),body:await reply.text()});
  });
  await page.waitForFunction(() => !App.startup?.active);
  return page;
}
async function create(page,title) {
  await navigate(page,"siniflarim");
  await page.locator("#clCreate [name=title]").fill(title);
  await page.locator("#clCreate [name=teacher]").fill("Sınıf öğretmeni");
  await page.locator("#clCreate button").click();
  await page.locator(".cl-share input").first().waitFor();
  return { path:new URL(page.url()).hash.slice(2), invite:await page.locator(".cl-share input").first().inputValue() };
}
async function join(page,invite,name,number) {
  await page.goto(invite);
  await page.locator("#clJoin [name=name]").fill(name);
  await page.locator("#clJoin [name=number]").fill(number);
  await page.locator("#clJoin button").click();
  await page.locator("#clLeave").waitFor();
}
try {
  const teacher=await participant(), student=await participant(), other=await participant(), learner=await participant();
  await teacher.evaluate(token=>App.teacherAuth.setToken(token),service.teacherSession);
  await teacher.evaluate(()=>App.workspaceNavigation.setMode("educator"));
  const physics=await create(teacher,"Fizik"), math=await create(teacher,"Matematik");
  await student.setViewportSize({width:390,height:800});
  await join(student,physics.invite,"Ada","007");
  await join(student,math.invite,"Ada","007");
  await join(other,physics.invite,"Efe","008");
  await join(learner,physics.invite,"Deniz","009");
  await navigate(student,"siniflarim");
  assert.equal(await student.locator("#view .cl-item").count(),2);
  await navigate(teacher,physics.path);
  assert.match(await teacher.locator("#view table").innerText(),/007[\s\S]*Ada/);
  await teacher.locator("#view a", {hasText:"Sınıfa ödev ver"}).click();
  await teacher.locator("#smOut details").first().locator("summary").click();
  await teacher.locator("#smOut input").first().check();
  await teacher.locator('[data-src="manual"]').click();
  await teacher.locator("#smMan").fill("2 + 3 kaçtır?\nA) 4\nB) 5 *");
  await teacher.locator("#smManGo").click();
  await teacher.locator("#smTi").fill("Kuvvet");
  await teacher.locator("#smMake").click();
  await teacher.locator("#view h2",{hasText:"Teslim takibi"}).waitFor();
  const reportPath=new URL(teacher.url()).hash.slice(2);
  await navigate(student,"odevlerim");
  await student.locator(".cl-item",{hasText:"Kuvvet"}).click();
  await student.locator("#clSolve label").filter({has:student.locator("input[value='1']")}).click();
  await student.reload();
  await student.locator("#clSolve").waitFor();
  assert.equal(await student.locator("#clSolve input[value='1']").isChecked(),true,"draft survives reload");
  await student.locator("#clSolve button").click();
  await student.locator("#view h2",{hasText:"Teslim edildi"}).waitFor();
  await navigate(learner,"odevlerim");
  await learner.locator(".cl-item",{hasText:"Kuvvet"}).click();
  await learner.locator("#clSolve label").filter({has:learner.locator("input[value='0']")}).click();
  await learner.locator("#clSolve button").click();
  await learner.locator("#view h2",{hasText:"Teslim edildi"}).waitFor();
  await navigate(teacher,reportPath);
  assert.match(await teacher.locator("#view table").innerText(),/Ada[\s\S]*100%/);
  await navigate(other,"siniflarim");
  await other.locator(".cl-item",{hasText:"Fizik"}).click();
  await other.locator("#clLeave").click();
  await other.locator(".modal button.btn--primary, .modal button.btn--danger").last().click();
  await other.waitForURL("**/#/siniflarim");
  await navigate(teacher,reportPath);
  assert.match(await teacher.locator("#view table").innerText(),/Efe[\s\S]*Sınıftan ayrıldı/);
  assert.equal(await teacher.locator("#clAnalysis").count(),0,"analytics wait for closure");
  const [, , roomId, originalId] = reportPath.split("/");
  const sql = service.rooms.get(roomId).db;
  const close = id => sql.prepare("UPDATE work SET due=? WHERE id=?").run(Date.now()-1000,id);
  close(originalId);
  await teacher.setViewportSize({width:390,height:800});
  await navigate(teacher,reportPath);
  assert.match(await teacher.locator(".cl-question summary").innerText(),/Doğru 1 · Yanlış 1 · Boş 0/);
  await teacher.locator(".cl-question summary").click();
  assert.match(await teacher.locator(".cl-question li").nth(1).innerText(),/B\) 5[\s\S]*1 · Doğru seçenek/);
  assert.match(await teacher.locator(".cl-skill").innerText(),/1 öğrenciye tekrar/);
  await teacher.locator("#clAnalysis a",{hasText:"Takip ödevi hazırla"}).click();
  await teacher.evaluate(() => {
    App.ai.generate = async ({prompt}) => {
      window.followUpPrompt = JSON.parse(prompt);
      return {data:{hypothesis:"Yanlış seçenek toplama yerine çıkarma yapıldığını düşündürebilir.",questions:[
        {q:"6 + 3 kaçtır?",o:["9","8","4","3"],a:0,e:"Topla."},
        {q:"4 + 6 kaçtır?",o:["6","8","10","12"],a:2,e:"Topla."}
      ]}};
    };
  });
  await teacher.locator("#clDraftAI").click();
  await teacher.locator("#clHypothesis").waitFor();
  const prompt = await teacher.evaluate(() => window.followUpPrompt);
  assert.deepEqual(Object.keys(prompt).sort(),["examples","outcome"]);
  assert.deepEqual(prompt.examples[0].counts,[1,1]);
  assert.doesNotMatch(JSON.stringify(prompt),/Ada|Deniz|Efe|007|008|009/);
  assert.equal(await sql.prepare("SELECT COUNT(*) AS n FROM work").get().n,1,"AI drafts do not assign");
  const approval = teacher.locator("#clPractice [name=reviewed]");
  await approval.check();
  await teacher.locator("#clPractice [name=q0]").fill("6 ile 3'ün toplamı kaçtır?");
  assert.equal(await approval.isChecked(),false,"editing invalidates approval");
  await approval.check();
  assert.equal(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),true);
  await teacher.locator("#clPractice button[type=submit]").click();
  await teacher.locator("#view h2",{hasText:"Teslim takibi"}).waitFor();
  assert.doesNotMatch(await teacher.locator("#view table").innerText(),/Ada|Efe/);
  assert.match(await teacher.locator("#view table").innerText(),/Deniz/);
  const followUpId = new URL(teacher.url()).hash.split("/").at(-1);
  await navigate(student,"odevlerim");
  assert.equal(await student.locator(".cl-item",{hasText:"Takip ödevi"}).count(),0);
  await navigate(learner,"odevlerim");
  await learner.locator(".cl-item",{hasText:"Takip ödevi"}).click();
  await learner.locator('#clSolve input[name=q0][value="0"]').locator("..").click();
  await learner.locator('#clSolve input[name=q1][value="2"]').locator("..").click();
  await learner.locator("#clSolve button").click();
  await learner.locator("#view h2",{hasText:"Teslim edildi"}).waitFor();
  close(followUpId);
  await navigate(teacher,reportPath);
  assert.match(await teacher.locator(".cl-skill").innerText(),/0\/1 → 2\/2/);
  await navigate(student,"siniflarim");
  assert.equal(await student.locator(".cl-item").count(),2);
  assert.deepEqual(h.errors,[]);
  console.log("Teacher and student browsers: class access, submissions, question analysis, AI draft approval, targeted follow-up and comparison passed.");
} finally { service.close(); await h.close(); }
