// Bugün → "Başla": tekrar → zayıf konu → kısa test sırası, gerçek test kaydından sonuç, yarıda bırakma ve üç dil.
import assert from "node:assert/strict";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !App.startup?.active);
  const KEY = "9/fizik/u1/k1";
  await page.evaluate(async (key) => {
    App.study.recommend = async () => ({ key, reason: "study.weak", accuracy: 0.4, minutes: 20, action: "review" });
    const old = new Date(Date.now() - 3 * 864e5).toISOString();
    for (const n of [1, 2]) await App.db.put("mistakes", { id: "mis_gs" + n, key, label: "Kuvvet", q: "Soru " + n, options: ["a", "b", "c", "d"], answer: 0, chosen: 1, box: 0, date: old, nextAt: old, mastered: false });
  }, KEY);
  assert.deepEqual(await page.evaluate(() => [App.guided.plan(0, null), App.guided.plan(2, null).map((x) => x.id), App.guided.plan(0, "9/fizik/u1/k1").map((x) => x.href), App.guided.plan(1, "x").map((x) => x.id)]),
    [[], ["review"], ["konular/9/fizik/u1/k1", "test/9/fizik/u1/k1"], ["review", "lesson", "test"]]);

  // 1) Tek düğme: öğrenci seçim yapmaz
  await navigate(page, "bugun");
  assert.equal(await page.locator('#guided20 [data-guided="start"]').count(), 1);
  assert.equal(await page.locator("#guidedBar").count(), 0, "çalışma başlamadan çubuk görünmez");
  await page.waitForSelector("#daily182");
  assert.ok(await page.evaluate(() => !!(document.querySelector("#guided20").compareDocumentPosition(document.querySelector("#daily182")) & 4)), "Başla kartı en üstte");
  await page.click('#guided20 [data-guided="start"]');

  // 2) Tekrarlar
  await page.waitForFunction(() => location.hash === "#/tekrar" && document.querySelector("#guidedBar"));
  assert.match(await page.locator("#guidedBar").innerText(), /1\/3/);
  await page.evaluate(async () => { const m = (await App.reviewQueue.list({ types: ["mistake"] }))[0]; await App.reviewQueue.grade(m, true); });
  await navigate(page, "konular");
  assert.equal(await page.locator("#guidedBar").count(), 0, "akış dışındaki sayfada çubuk yok");
  await navigate(page, "bugun");
  await page.click('#guided20 [data-guided="resume"]');
  await page.waitForFunction(() => location.hash === "#/tekrar" && document.querySelector("#guidedBar"));

  // 3) Zayıf konu, 4) kısa test
  await page.click('#guidedBar [data-guided="next"]');
  await page.waitForFunction((k) => location.hash === "#/konular/" + k && /2\/3/.test(document.querySelector("#guidedBar")?.innerText || ""), KEY);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    const box = await page.evaluate(() => { const b = document.querySelector("#guidedBar").getBoundingClientRect(), v = document.querySelector("#view").getBoundingClientRect(); return { fit: document.documentElement.scrollWidth <= innerWidth + 1, clear: b.bottom <= v.top + 1, view: v.height, small: [...document.querySelectorAll("#guidedBar .btn")].filter((x) => x.scrollWidth > x.clientWidth + 1).length }; });
    assert.ok(box.fit && box.clear && box.view > 400 && !box.small, width + " " + JSON.stringify(box));
    await page.screenshot({ path: path.join(h.qa, "guided-bar-" + width + ".png") });
  }
  await page.reload();
  await page.waitForFunction(() => /2\/3/.test(document.querySelector("#guidedBar")?.innerText || ""));
  await page.click('#guidedBar [data-guided="next"]');
  await page.waitForFunction((k) => location.hash === "#/test/" + k && /3\/3/.test(document.querySelector("#guidedBar")?.innerText || ""), KEY);
  // Başka konunun ve eski tarihli testin sonucu akışa yazılmaz; doğru kayıt yazılır
  await page.evaluate(async (key) => {
    const row = (id, k, date, correct) => App.db.put("quizzes", { id, key: k, label: "x", date, total: 5, correct, questions: [] });
    await row("qz_gs_other", "9/fizik/u1/k2", new Date().toISOString(), 1);
    await row("qz_gs_old", key, new Date(Date.now() - 864e5).toISOString(), 2);
  }, KEY);
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(() => App.guided.load().quiz), null);
  await page.evaluate((key) => App.db.put("quizzes", { id: "qz_gs_ok", key, label: "x", date: new Date().toISOString(), total: 5, correct: 4, questions: [] }), KEY);
  await page.waitForFunction(() => App.guided.load().quiz?.correct === 4);

  // 5) Sonuç
  await page.click('#guidedBar [data-guided="next"]');
  await page.waitForSelector("#guided20 .guided-result");
  assert.equal(await page.locator("#guidedBar").count(), 0);
  const result = await page.locator("#guided20").innerText();
  assert.match(result, /1 \/ 2/); assert.match(result, /4 \/ 5/); assert.match(result, /oturuyor/);
  await page.screenshot({ path: path.join(h.qa, "guided-result.png") });

  // 6) Yarıda bitirme: çözülmeyen test çözülmüş sayılmaz; dünkü oturum bugüne taşınmaz; bozuk kayıt kartı bozmaz
  await page.click('#guided20 [data-guided="start"]');
  await page.waitForSelector("#guidedBar");
  await page.click('#guidedBar [data-guided="finish"]');
  await page.waitForSelector("#guided20 .guided-result");
  assert.match(await page.locator("#guided20").innerText(), /çözülmedi/);
  for (const bad of [{ day: "2000-01-01", steps: [{ id: "review", href: "tekrar" }] }, { day: 1 }, "x"]) {
    await page.evaluate((v) => App.prefs.set("guided20", v), bad);
    await navigate(page, "konular"); await navigate(page, "bugun");
    assert.equal(await page.locator('#guided20 [data-guided="start"].btn--primary').count(), 1);
  }
  // 7) Diller
  for (const [lang, word] of [["en", "Start"], ["de", "Starten"], ["tr", "Başla"]]) {
    await page.evaluate((l) => App.i18n.setLang(l), lang);
    await navigate(page, "konular"); await navigate(page, "bugun");
    assert.equal((await page.locator("#guided20 .guided-start").innerText()).trim(), word);
  }
  // 8) Hiç bekleyen iş yoksa dürüstçe söyler ve konulara götürür
  await page.evaluate(async () => { App.study.recommend = async () => ({ complete: true }); App.reviewQueue.summary = async () => ({ total: 0 }); App.prefs.set("guided20", null); });
  await navigate(page, "bugun");
  await page.click('#guided20 [data-guided="start"]');
  await page.waitForFunction(() => location.hash === "#/konular");
  assert.equal(await page.evaluate(() => App.guided.load()), null);
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": Başla akışı: sıra, çubuk, yenileme, gerçek test sonucu, yarıda bitirme, gün değişimi, üç dil ve 320–1280 px geçti.");
} finally { await h.close(); }
