// study-workspace-ui-check.mjs — Sözlü Prova (study-workspace.js) ve kaldırılan çalışma alanı adresleri.
// 1.98.8: Belgeler (belge düzenleyici, kaynaktan çalışma paketi, sunum, PDF tarama, deney raporu, ortak belge)
// uygulamadan kaldırıldı. Bu sınama korunan Sözlü Prova akışını, kayıtların yedekte korunmasını,
// ekran düzenlerini ve eski adreslerin güvenle açılmasını denetler. Yapay zekâ ve konuşma birer fikstürdür.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
const source =
  "Photosynthesis uses light energy to make sugars from carbon dioxide and water. Oxygen is released. Plants use sugars for growth. ";
const questions = {
  questions: Array.from({ length: 3 }, (_, i) => ({
    q: "Explain energy " + i,
    expected: "Light energy",
    criteria: ["Concept", "Explanation", "Example"],
  })),
};
const feedback = {
  criteria: [
    { score: 2, note: "Concept supported" },
    { score: 1, note: "More detail" },
    { score: 0, note: "Missing example" },
  ],
  feedback: "Add an example.",
  followup: "Where is this used?",
};
try {
  const { page } = await h.device("sozlu-prova");
  await page.waitForSelector("#orSource");
  await page.evaluate(() => App.startup.dismiss());
  const go = async (r) => {
    await navigate(page, r);
    await page.waitForSelector(".sw-page");
  };
  await page.evaluate(({ questions, feedback }) => {
    App.ai.generate = async (o) => {
      if (o.prompt.includes("studentAnswer")) return { data: feedback };
      if (o.prompt.includes("Exactly 3 questions")) return { data: questions };
      throw new Error("Unexpected AI request");
    };
  }, { questions, feedback });

  // Sözlü prova: yazılı yedek, konuşma tanıma fikstürü, ölçütlü geri bildirim
  await page.fill("#orSource", source);
  await page.click("#orStart");
  await page.waitForSelector("#orAnswer");
  await page.evaluate(() => { App.speech.sttMode = () => null; });
  await page.click("#orMic");
  assert.match(await page.locator(".sw-status").textContent(), /yazılı|type/);
  await page.evaluate(() => {
    App.speech.sttMode = () => "web";
    App.speech.listen = (o) => {
      window.__speech = o;
      o.onFinal("First", "First");
      o.onPartial("second");
      return { stop: async () => ({ text: "First second" }) };
    };
  });
  await page.click("#orMic");
  assert.match(await page.locator("#orAnswer").inputValue(), /First second/);
  assert.equal(await page.locator("#orReview").isDisabled(), true);
  await page.click("#orStop");
  await page.waitForFunction(() => !document.querySelector("#orReview").disabled);
  await page.fill("#orAnswer", "Light energy supports photosynthesis.");
  await page.click("#orReview");
  await page.waitForSelector("#orNext");
  assert.match(await page.locator("#orFeedback").textContent(), /3\/6/);
  await page.click("#orNext");
  await page.waitForSelector("#orAnswer");
  // Sayfadan çıkınca bekleyen değerlendirme iptal edilir; yarım yanıt kaydedilmez.
  await page.evaluate(() => {
    App.ai.generate = (o) => new Promise((res, rej) => {
      o.signal.addEventListener("abort", () => { window.__aborted = true; rej(new DOMException("Cancelled", "AbortError")); });
    });
  });
  await page.fill("#orAnswer", "Pending answer");
  await page.click("#orReview");
  await page.evaluate(() => App.router.go("bugun"));
  await page.waitForFunction(() => App.router.current().name === "bugun");
  assert.equal(await page.evaluate(() => window.__aborted), true);
  assert.equal(await page.evaluate(async () =>
    (await App.db.getAll("meta")).find((x) => x.id.startsWith("oralPractice:")).results.length), 1);

  // Yedek: eski not kayıtları ve sözlü prova sonuçları silinmez, yedekten geri gelir.
  await page.evaluate(async () => {
    await App.db.put("notes", { id: "legacy-note", title: "My notebook", text: "Kept after Documents removal", updatedAt: new Date().toISOString() });
    const backup = await App.db.exportAll();
    await App.db.importAll(backup);
    if (!(await App.db.getAll("notes")).some((n) => n.title === "My notebook")) throw new Error("Notebook lost in backup");
    if (!(await App.db.getAll("meta")).some((n) => n.id.startsWith("oralPractice:"))) throw new Error("Practice lost in backup");
    await App.db.put("meta", { id: "oralPractice:corrupt", questions: null, results: null });
  });
  await go("sozlu-prova");
  await page.waitForFunction(() => /3\/6/.test(document.querySelector("#orHistory").textContent));
  assert.equal(await page.evaluate(async () => !!(await App.db.get("meta", "oralPractice:corrupt"))), true, "Invalid record preserved");

  // Ekran düzeni: iki tema, üç genişlik
  for (const theme of ["light", "dark"])
    for (const width of [320, 768, 1440]) {
      await go("sozlu-prova");
      await page.evaluate((t) => App.theme.set(t), theme);
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, theme + " " + width);
      assert.ok((await page.locator(".sw-notice").textContent()).length > 30);
    }

  // Kaldırılan özellikler: menüde yok, eski adresler hata vermeden ana ekrana düşer.
  for (const retired of ["canli", "cevre"]) {
    await page.evaluate((r) => App.router.go(r), retired);
    await page.waitForSelector("#hubQ");
    assert.equal(await page.locator('a[data-route="' + retired + '"]').count(), 0);
  }
  for (const removed of ["dokumanlar", "dokumanlar/notlar", "notlar", "belge-paketi", "deney-raporu", "arastirma", "degerlendirme"]) {
    await page.evaluate((r) => App.router.go(r), removed);
    await page.waitForFunction(() => !["dokumanlar", "notlar", "belge-paketi", "deney-raporu", "arastirma", "degerlendirme"].includes(App.router.current().name) || document.querySelector("#view").children.length > 0);
    assert.equal(await page.locator('#sidebar a[data-route="' + removed.split("/")[0] + '"]').count(), 0, removed + " is not in the menu");
    assert.equal(await page.locator('#view .documents-page, #view .research-page, #view [data-route-page="degerlendirme"]').count(), 0, removed + " page no longer renders");
  }
  assert.equal(await page.evaluate(() => typeof App.cevre + typeof App.documents + typeof App.research + typeof App.teacherReview), "undefinedundefinedundefinedundefined");
  await page.evaluate(() => App.i18n.setLang("en"));
  await go("sozlu-prova");
  assert.deepEqual(h.errors, []);
  await page.screenshot({ path: path.join(h.qa, "workspace-oral.png") });
  fs.writeFileSync(path.join(h.qa, "workspace160.json"), JSON.stringify({
    engine: h.engineName, fixtures: ["AI", "speech"],
    flows: ["oral+rubric+transcript+cancel", "backup preservation", "6 theme/viewport layouts", "retired and removed routes"],
    errors: h.errors,
  }, null, 2));
  console.log(h.engineName + ": oral rubric, speech/cancel fixtures, backup preservation, 6 layouts and removed Documents/Research entry points passed.");
} finally {
  await h.close();
}
