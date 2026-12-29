import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("denemeler", { context: { viewport: { width: 1280, height: 900 } } });
  const backupChecks = await page.evaluate(async () => {
    const put = (store, row) => App.db.put(store, row);
    await put("notes", { id: "report-note", text: "Keep this note" });
    await put("exams", { id: "report-exam", type: "TYT", name: "Test TYT", date: "2026-11-21", results: { matematik: { d: 20, y: 4 } } });
    App.prefs.set("userName", "Original");
    App.prefs.set("theme", "dark");
    App.prefs.set("geminiKey", "fixture");
    const baseline = await App.db.exportAll();
    const invalid = [
      data => delete data.stores.notes,
      data => data.stores.exams.push({ id: "incomplete" }),
      data => data.stores.meta.push({ id: "documentPresentation:draft", slides: [null] }),
      data => delete data.schema,
    ];
    let rejected = 0;
    for (const mutate of invalid) {
      const data = structuredClone(baseline);
      mutate(data);
      try { await App.db.importAll(data); } catch { rejected++; }
    }
    const intact = JSON.stringify((await App.db.exportAll()).stores) === JSON.stringify(baseline.stores);
    const changed = structuredClone(baseline);
    changed.stores.notes[0].text = "Changed";
    Object.assign(changed.prefs, { userName: "New", theme: "light", geminiKey: "should not import" });
    const set = Storage.prototype.setItem;
    let attempts = 0, quotaRejected = false;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("da:pref:") && ++attempts === 2) throw new DOMException("Test quota", "QuotaExceededError");
      return set.call(this, key, value);
    };
    try { await App.db.importAll(changed); } catch { quotaRejected = true; }
    finally { Storage.prototype.setItem = set; }
    const unchanged = (await App.db.get("notes", "report-note")).text === "Keep this note" &&
      App.prefs.get("userName") === "Original" && App.prefs.get("theme") === "dark";
    await App.db.importAll(changed);
    const recovered = (await App.db.get("notes", "report-note")).text === "Changed" &&
      App.prefs.get("userName") === "New" && App.prefs.get("geminiKey") === "fixture";
    const legacy = structuredClone(baseline);
    legacy.schema = 8;
    delete legacy.stores.reviews;
    await put("reviews", { id: "newer-store", kind: "fixture" });
    await App.db.importAll(legacy);
    const keptNewerStore = Boolean(await App.db.get("reviews", "newer-store"));
    const explicitEmpty = structuredClone(baseline);
    explicitEmpty.stores.notes = [];
    await App.db.importAll(explicitEmpty);
    const empty = (await App.db.getAll("notes")).length === 0;
    await put("exams", { id: "old-broken" });
    return { rejected, intact, quotaRejected, unchanged, recovered, empty, keptNewerStore };
  });
  assert.deepEqual(backupChecks, { rejected: 4, intact: true, quotaRejected: true, unchanged: true, recovered: true, empty: true, keptNewerStore: true });
  await navigate(page, "denemeler");
  await page.locator("#view [role=status]").filter({ hasText: /deneme kayıtları okunamadı/ }).waitFor();

  await page.locator("[data-goal-edit=TYT]").click();
  await page.locator("#gTotal").fill("121");
  await page.locator("[data-gt=AYT]").click();
  await page.locator("#gSave").click();
  assert.equal(await page.locator("#gTotal").inputValue(), "121");
  assert.equal(await page.locator("#gTotal").evaluate(el => el.validity.valid), false);
  await page.locator("#gTotal").fill("89.25");
  await page.locator("[data-gs=matematik]").fill("0");
  await page.locator("#gSave").click();
  await page.locator("#gSave").waitFor({ state: "detached" });
  await page.locator("[data-goal-edit=TYT]").click();
  assert.equal(await page.locator("#gTotal").inputValue(), "89.25");
  assert.equal(await page.locator("[data-gs=matematik]").inputValue(), "0");
  await page.keyboard.press("Escape");

  const blocks = await page.evaluate(() => {
    const row = (day, start, end) => ({ day, start, end, subject: "Matematik" });
    return App.schedule.cleanBlocks([
      row(0, "20:00", "22:00"), row(0, "21:00", "22:30"), row(0, "22:15", "23:30"),
      row(6, "08:00", "10:00"), row(4.5, "20:00", "21:00"), row(8, "20:00", "21:00"),
      row(5, "23:00", "23:40"), row(2, "21:00", "19:00"), row(null, "20:00", "21:00"),
    ]).map(b => [b.day, b.start, b.end]);
  });
  assert.deepEqual(blocks, [[0, "20:00", "22:00"], [0, "22:15", "23:30"], [6, "08:00", "10:00"]]);

  await page.evaluate(() => {
    window.qaPlan = Array.from({ length: 5 }, (_, day) => ({ day, subject: "Matematik", start: "22:30", end: "23:30" }));
    window.qaPlan.push({ day: 6, subject: "Fizik", start: "22:30", end: "23:30" });
    window.qaPlan.push({ day: 4.5, subject: "Hatalı gün", start: "22:30", end: "23:30" });
    App.ai.generate = async () => ({ data: { blocks: window.qaPlan }, model: "fixture" });
  });
  await navigate(page, "program/benim");
  await page.locator("#aiPlan").click();
  await page.locator("#pGo").click();
  await page.locator("#pApply").waitFor();
  assert.match(await page.locator("#planOut [role=status]").textContent(), /1 blok/);
  await page.locator("#pApply").click();
  await page.waitForFunction(async () => (await App.schedule.loadPlan()).blocks.length === 6);
  const validPlan = await page.evaluate(() => App.schedule.loadPlan());
  assert.ok(validPlan.blocks.some(block => block.day === 6 && block.end === "23:30"));
  await page.locator("#aiPlan").click();
  await page.evaluate(() => { window.qaPlan = [{ day: 4.5, subject: "Hatalı", start: "22:30", end: "23:40" }]; });
  await page.locator("#pGo").click();
  await page.locator("#planOut .msg__error").waitFor();
  assert.equal(await page.locator("#pApply").isVisible(), false);
  assert.deepEqual(await page.evaluate(() => App.schedule.loadPlan()), validPlan);
  await page.keyboard.press("Escape");

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await navigate(page, "puan");
    await page.locator("#sName").fill("Puan hedefi " + width);
    await page.locator("#sBase").fill("432.5");
    await page.locator("#sPrev").check();
    await navigate(page, "tercih");
    await navigate(page, "puan");
    assert.equal(await page.locator("#sName").inputValue(), "Puan hedefi " + width);
    assert.equal(await page.locator("#sBase").inputValue(), "432.5");
    assert.equal(await page.locator("#sPrev").isChecked(), true);
    await page.reload();
    assert.equal(await page.locator("#sName").inputValue(), "Puan hedefi " + width);

    await page.locator("#searchBtn").click();
    await page.locator(".palette__input").fill(width === 390 ? "kavanoz" : "Ekosistem Kavanozu");
    const result = page.getByRole("option").filter({ hasText: "Ekosistem Kavanozu" }).first();
    await result.waitFor();
    if (width === 390) await page.locator(".palette__input").press("Enter");
    else await result.click();
    await page.waitForURL("**/#/bilim-lab/deneyler/ekosistem");
    await page.getByRole("heading", { name: "Ekosistem Kavanozu" }).last().waitFor();
  }

  for (const [button, hours] of [["ok", 72], ["again", 24]]) {
    await page.evaluate(async button => {
      await App.mistakes.add({ id: button, q: "Test question", label: "Test " + button, nextAt: new Date(Date.now() - 60_000).toISOString() });
    }, button);
    await navigate(page, "tekrar");
    const row = page.locator('[data-rq="mistake:' + button + '"]');
    await row.locator("[data-rq-open]").click();
    await row.locator("[data-rq-" + button + "]").evaluate(el => { el.click(); App.router.go("bugun"); });
    await page.waitForURL("**/#/bugun");
    await page.waitForFunction(() => !document.querySelector("#view .rq"));
    await page.waitForFunction(async ({ button, hours }) => {
      const rec = await App.db.get("mistakes", button);
      return Math.abs(Date.parse(rec.nextAt) - Date.now() - hours * 3_600_000) <= 60_000;
    }, { button, hours });
    await page.waitForTimeout(330);
    assert.equal(await page.locator("#view .rq").count(), 0);
  }

  await navigate(page, "simulasyon");
  await page.evaluate(() => {
    window.qaRequests = [];
    App.ai.generate = opts => new Promise(resolve => window.qaRequests.push({ resolve, signal: opts.signal }));
    window.qaExamResponse = { data: { questions: Array.from({ length: 5 }, (_, i) => ({ q: "Test " + i, options: ["Bir", "İki", "Üç", "Dört"], answer: 0, explain: "Açıklama" })) } };
  });
  await page.locator("#simN").selectOption("10");
  await page.locator("#simStart").click();
  await page.waitForFunction(() => window.qaRequests.length === 2);
  await navigate(page, "bugun");
  await page.evaluate(() => window.qaRequests.forEach(request => {
    if (!request.signal.aborted) throw new Error("The old simulation request was not cancelled.");
    request.resolve(window.qaExamResponse);
  }));
  assert.equal(await page.locator("#simTimer").count(), 0);
  await navigate(page, "simulasyon");
  await page.evaluate(() => { App.ai.generate = async () => window.qaExamResponse; });
  await page.locator("#simStart").click();
  await page.locator(".sim-q [data-opt='0']").click();
  await page.locator("#simFlag").click();
  await page.locator("[data-go='1']").click();
  const draft = await page.evaluate(() => App.prefs.get("simDraft"));
  assert.equal(draft.idx, 1);
  assert.equal(draft.answers[0], 0);
  assert.equal(draft.flags[0], true);
  await page.reload();
  await page.locator('[data-jump="1"].is-cur').waitFor();
  await page.locator('[data-jump="0"].is-ans.is-flag').waitFor();
  assert.equal(await page.evaluate(() => App.prefs.get("simDraft").endAt), draft.endAt);
  await page.clock.setFixedTime(new Date(draft.endAt + 100));
  await page.reload();
  await page.getByRole("heading", { name: "Deneme sonucu" }).waitFor();
  await page.reload();
  await page.locator("#simStart").waitFor();
  assert.equal(await page.evaluate(async id => (await App.db.get("meta", "simHistory")).list.filter(x => x.id === id).length, draft.id), 1);
  assert.equal(await page.evaluate(() => App.prefs.get("simDraft", null)), null);

  // 1.98.8: Belgeler (sunum taslağı ve PPTX dışa aktarma) kaldırıldı.

  assert.deepEqual(h.errors, []);
  console.log("Report regressions: safe restore, exams, goals, schedules, score, search, review, timed simulations passed.");
} finally {
  await h.close();
}
