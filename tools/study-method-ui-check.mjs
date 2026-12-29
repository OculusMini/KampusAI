import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("gelisimim");
  await page.evaluate(() => App.startup.dismiss());
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#menuBtn").click();
  await page.locator('#navSub-gelisimim a[href="#/calisma-yontemim"]').click();
  await page.getByRole("heading", { name: "Çalışma yöntemim", exact: true }).waitFor();
  await page.locator('a[href="#/calisma-yontemim/equations"]').click();
  await page.locator("[data-method-start]").click();
  await page.locator('[data-method-step][data-index="0"]').waitFor();
  assert.equal(await page.locator(".method-solution").count(), 1);
  assert.equal(await page.locator('input[name="answer"]').count(), 0);
  await page.locator("[data-method-step] button").click();
  await page.locator('[data-method-step][data-index="1"]').waitFor();
  await page.reload();
  await page.locator('[data-method-step][data-index="1"]').waitFor();
  await page.evaluate(() => App.startup.dismiss());
  assert.equal(await page.locator(".method-solution").count(), 0);
  await page.locator('input[name="answer"]').fill("abc");
  await page.locator("[data-method-step] button").click();
  await page.getByText("Tam sayı gir.").waitFor();
  for (const index of [1, 2, 3]) {
    const form = page.locator('[data-method-step][data-index="' + index + '"]');
    const answer = form.locator('input[name="answer"]');
    if (await answer.count()) await answer.fill("20");
    await form.getByRole("button").click();
    await form.waitFor({ state: "detached" });
  }
  await page.getByRole("heading", { name: "Sonraki ölçüm" }).waitFor();
  assert.equal(await page.locator("[data-method-step]").count(), 0);

  await page.evaluate(async () => {
    await App.db.put("meta", { id: "unrelated-personal-setting", value: true });
    const now = Date.now() + App.studyMethodModel.WEEK;
    Date.now = () => now;
  });
  await navigate(page, "bugun");
  await page.locator('#daily182 a[href="#/calisma-yontemim/equations"]').click();
  for (const index of [4, 5, 6, 7]) {
    const form = page.locator('[data-method-step][data-index="' + index + '"]');
    await form.locator('input[name="answer"]').fill("12");
    assert.equal(await page.locator(".method-solution").count(), 0);
    await form.getByRole("button").click();
    await form.waitFor({ state: "detached" });
  }
  await page.getByRole("heading", { name: "Sonuçların" }).waitFor();
  await page.evaluate(async () => {
    const M = App.studyMethodModel, now = Date.now();
    for (const topic of Object.keys(M.topics)) {
      let row = M.create(topic, 817);
      while (row.responses.length < 8) {
        const at = row.responses.length < 4 ? now - M.WEEK : now;
        const state = M.state(row, at);
        const answer = state.item.answer + (state.phase === "check" && state.step.method === "example-first" ? 1 : 0);
        row = M.answer(row, answer, 2200, at);
      }
      await App.db.put("meta", row);
    }
    App.study.recommend = async () => ({ key: "9/matematik/t1/k1", complete: false });
  });
  await navigate(page, "bugun");
  await page.getByText("Matematik çalışma sırası · Önce soru").waitFor();
  assert.equal(await page.locator("#daily182 ol a").first().getAttribute("href"), "#/test/9/matematik/t1/k1");
  const groupRoutes = {
    tekrar: ["tekrar", "kartlar", "yanlislar"],
    denemeler: ["denemeler", "deneme-kocu", "simulasyon"],
    "soru-asistani": ["soru-asistani", "kontrol", "tani-ogretmen"],
  };
  for (const routes of Object.values(groupRoutes)) {
    for (const name of routes) {
      await navigate(page, name);
      const links = await page.locator(".nav-sub:not([hidden]) a").evaluateAll(items => items.map(item => item.getAttribute("href")));
      assert.deepEqual(links, routes.map(route => "#/" + route));
      assert.equal(await page.locator('.nav-sub [aria-current="page"]').getAttribute("href"), "#/" + name);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
  }
  await navigate(page, "araclar");
  for (const [query, parent] of [["bilgi kartları", "tekrar"], ["deneme sonuçları", "denemeler"], ["çalışma yöntemim", "gelisimim"]]) {
    await page.locator("#hubQ").fill(query);
    assert.equal(await page.locator('.hub-tile[data-r="' + parent + '"]').isVisible(), true);
  }
  const favorites = await page.evaluate(() => {
    App.favorites.save(["tool:kartlar", "tool:yanlislar", "tool:kontrol", "tool:denemeler"]);
    return App.favorites.list();
  });
  assert.deepEqual(favorites, ["tool:tekrar", "tool:soru-asistani", "tool:denemeler"]);
  await page.evaluate(() => App.i18n.setLang("de"));
  await page.waitForFunction(() => App.i18n.lang === "de");
  await navigate(page, "calisma-yontemim");
  await page.getByRole("heading", { name: "Meine Lernmethode", exact: true }).waitFor();
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": çalışma, yeniden açma, ertelenen ölçüm, birleşik menüler ve arama geçti.");
} finally { await h.close(); }
