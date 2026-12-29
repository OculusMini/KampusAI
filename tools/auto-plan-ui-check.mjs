import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

/* Otomatik haftalık plan: deneme kaydı → plan; elle düzenlenmiş programda öneri; 390 px */
const h = await uiHarness();
try {
  const { page } = await h.device("denemeler", { context: { viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  await page.evaluate(() => App.startup?.dismiss?.());
  await page.locator("[data-autoplan-card]").waitFor();
  assert.equal(await page.locator("[data-autoplan-card]").getAttribute("data-status"), "idle");

  // Puan ve Hedef'te hedef (öğrencinin girdiği puan) → ağırlık hedefe göre
  await page.evaluate(async () => {
    await App.db.put("meta", { id: "scoreTarget", name: "Örnek Bölüm", type: "TYT", base: "420", obp: "", prevPlaced: false, last: 3, source: "manual", year: "2026", sourceNote: "" });
    await App.db.put("mistakes", { id: "m1", createdAt: new Date().toISOString(), source: "manual", key: "11/matematik/u1/k1", label: "Türev", q: "x", reviews: 0, nextAt: 0, mastered: false });
  });

  // 1) Yeni deneme → program boşken plan doğrudan kurulur
  await page.evaluate(async () => {
    await App.db.put("exams", { id: "ap1", type: "TYT", name: "Kasım TYT", date: "2026-12-10", createdAt: new Date().toISOString(),
      results: { turkce: { d: 34, y: 3 }, sosyal: { d: 15, y: 2 }, matematik: { d: 14, y: 12 }, fen: { d: 8, y: 6 } },
      topics: [{ subject: "matematik", topic: "Türev", key: "11/matematik/u1/k1", wrong: 5, blank: 2 }] });
  });
  await page.waitForFunction(() => App.autoPlan.state()?.status === "applied", null, { timeout: 15000 });
  const st = await page.evaluate(() => App.autoPlan.state());
  assert.equal(st.weightMode, "target-score", "weighted by the score target");
  assert.equal(st.areas[0].key, "TYT:matematik", "math lost the most / needs the most");
  assert.ok(st.areas[0].topics.some((x) => x.topic === "Türev"));
  const plan = await page.evaluate(() => App.schedule.loadPlan());
  assert.ok(plan.blocks.length > 5 && plan.blocks.every((b) => b.auto), "auto blocks written");
  assert.ok(plan.blocks.some((b) => /Türev/.test(b.note || "")), "weak topic in the plan");
  await page.locator('[data-autoplan-card][data-status="applied"]').waitFor();
  assert.match(await page.locator("[data-autoplan-card]").innerText(), /Matematik/);

  // 2) Program elle düzenlenince yeni deneme planın üzerine yazmaz, öneri bekler
  await navigate(page, "program/benim");
  await page.locator("[data-autoplan-card]").waitFor();
  await page.evaluate(async () => { const p = await App.schedule.loadPlan(); p.blocks.push({ id: "own", day: 2, start: "08:00", end: "08:30", subject: "Kendi bloğum", kind: "ders" }); await App.schedule.savePlan(p); });
  await page.evaluate(async () => {
    await App.db.put("exams", { id: "ap2", type: "TYT", name: "Aralık TYT", date: "2026-12-14", createdAt: new Date().toISOString(),
      results: { turkce: { d: 35, y: 2 }, sosyal: { d: 12, y: 6 }, matematik: { d: 20, y: 8 }, fen: { d: 6, y: 9 } } });
  });
  await page.waitForFunction(() => App.autoPlan.state()?.status === "pending", null, { timeout: 15000 });
  assert.ok((await page.evaluate(() => App.schedule.loadPlan())).blocks.some((b) => b.id === "own"), "manual plan untouched");
  await page.locator("[data-autoplan-apply]").waitFor();
  await page.locator("[data-autoplan-apply]").click();
  await page.locator("[data-ok]").last().click();
  await page.waitForFunction(() => App.autoPlan.state()?.status === "applied", null, { timeout: 15000 });
  const after = await page.evaluate(() => App.schedule.loadPlan());
  assert.ok(!after.blocks.some((b) => b.id === "own") && after.blocks.every((b) => b.auto), "pending plan applied on request");

  // 2b) Yedekten geri yükleme yeni deneme sayılmaz: program korunur, yalnız başlangıç imzası güncellenir
  await page.evaluate(async () => { const p = await App.schedule.loadPlan(); p.blocks.push({ id: "mine2", day: 3, start: "07:00", end: "07:30", subject: "Sabah", kind: "tekrar" }); await App.schedule.savePlan(p); });
  const beforeRestore = await page.evaluate(() => App.schedule.loadPlan());
  await page.evaluate(async () => {
    const data = await App.db.exportAll();
    data.stores.exams.push({ id: "restored", type: "TYT", name: "Yedekteki deneme", date: "2026-12-12", createdAt: "2026-12-16T09:00:00.000Z", results: { matematik: { d: 5, y: 20 } } });
    await App.db.importAll(data);
  });
  await page.waitForFunction(async () => App.autoPlan.state()?.sig === App.autoPlanModel.signature(await App.db.getAll("exams")), null, { timeout: 10000 });
  await page.waitForTimeout(1500);
  const afterRestore = await page.evaluate(() => App.schedule.loadPlan());
  assert.deepEqual(afterRestore.blocks, beforeRestore.blocks, "restore does not rebuild the plan");
  assert.notEqual(await page.evaluate(() => App.autoPlan.state()?.status), "pending", "restore does not queue a proposal");

  // 3) Kapatılınca yeni deneme planı değiştirmez
  await page.locator("[data-autoplan-toggle]").uncheck();
  await page.waitForFunction(() => App.autoPlan.state()?.enabled === false);
  const sigBefore = await page.evaluate(() => App.autoPlan.state().sig);
  await page.evaluate(async () => { await App.db.put("exams", { id: "ap3", type: "TYT", name: "Ek", date: "2026-12-15", createdAt: new Date().toISOString(), results: { matematik: { d: 30, y: 2 } } }); });
  await page.waitForTimeout(2000);
  assert.equal(await page.evaluate(() => App.autoPlan.state().sig), sigBefore, "disabled: no rebuild");

  // Bugün ekranı programdan beslenir; sayfalar taşmaz
  await navigate(page, "bugun");
  for (const r of ["bugun", "program/benim", "denemeler"]) {
    await navigate(page, r);
    assert.equal(await page.locator(".page").first().evaluate((el) => el.scrollWidth <= el.clientWidth + 2), true, r + " overflows at 390px");
  }
  assert.equal(h.errors.length, 0, JSON.stringify(h.errors));
  console.log("Auto weekly plan UI: rebuild after exam with target weights and weak topics, manual-plan protection with apply, opt-out and 390px layout passed.");
} finally { await h.close(); }
