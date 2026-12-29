import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("cikmis-sorular");
  await page.evaluate(() => App.startup.dismiss());
  await page.locator(".yks-item").first().waitFor();
  assert.equal(await page.locator("[data-question]").count(), 0);
  assert.equal(await page.evaluate(() => App.toolCategories.groupFor("cikmis-sorular").id), "study");
  const year = page.locator('[data-yks-filter="year"]');
  const exam = page.locator('[data-yks-filter="exam"]');
  const subject = page.locator('[data-yks-filter="subject"]');
  await year.selectOption("2018");
  await exam.selectOption("YDT");
  assert.equal(await page.locator(".yks-item").count(), 5);
  await subject.selectOption("YDT-alm");
  const card = page.locator(".yks-item").first();
  assert.match(await card.innerText(), /Almanca/);
  assert.match(await card.locator("a").getAttribute("href"), /YDTALM_01072018\.pdf$/);
  await card.locator("summary").click();
  await card.locator('[data-question="1"]').selectOption("wrong");
  await page.waitForFunction(() => document.querySelector(".yks-item [data-yks-progress]")?.textContent.includes("Yanlış 1"));
  assert.match(await card.locator("[data-yks-progress]").innerText(), /Yanlış 1/);
  await page.reload();
  await card.locator("summary").click();
  assert.equal(await card.locator('[data-question="1"]').inputValue(), "wrong");
  await exam.selectOption("AYT");
  assert.equal(await subject.inputValue(), "");

  await navigate(page, "konular/12/matematik/u1/k2");
  const checkLink = page.locator('a[href="#/on-bilgi/12/matematik/u1/k2"]');
  await checkLink.waitFor();
  await checkLink.click();
  await page.locator("form.skill-check").waitFor();
  await page.locator('input[name="skill0"][value="0"]').check();
  await page.locator('input[name="skill1"][value="0"]').check();
  await page.locator("form.skill-check button").click();
  assert.equal(await page.locator("[data-prereq-review]").isVisible(), true);
  await page.locator('input[name="skill0"][value="1"]').check();
  await page.locator("form.skill-check button").click();
  assert.match(await page.locator('form.skill-check [role="status"]').innerText(), /2\/2/);
  assert.equal(await page.locator("[data-prereq-review]").isVisible(), false);
  await page.locator('a[href="#/konular/12/matematik/u1/k2"]').click();
  await checkLink.waitFor();

  await page.evaluate(async () => {
    for (const [id, key, q] of [
      ["qa-graph1", "12/matematik/u5/k3", "Fonksiyon grafiğinde y eksenini oku."],
      ["qa-graph2", "11/fizik/u2/k1", "Hareket grafiği için düşey eksen nasıl okunur?"]
    ]) await App.db.put("mistakes", {id, key, q, chosen:1, answer:0, createdAt:new Date().toISOString()});
  });
  await navigate(page, "dersler-arasi-hatalar");
  const map = page.locator('[data-skill="graph"]');
  await map.waitFor();
  await map.locator("summary").last().click();
  await map.locator('input[name="skill0"][value="0"]').check();
  await map.locator('input[name="skill1"][value="1"]').check();
  await map.locator("form button").click();
  assert.match(await map.locator("[data-skill-last]").innerText(), /2\/2/);

  await navigate(page, "evren/9/matematik");
  assert.equal(await page.evaluate(() => App.router.current().name), "harita");
  assert.equal(await page.locator('a[data-route="evren"]').count(), 0);

  // 1.99.3: Vatandaş Bilimi kaldırıldı; eski adresleri Deney Laboratuvarı'na gider.
  for (const old of ["vatandas", "vatandas/harita", "vatandas/paylas", "bilim-lab/vatandas"]) {
    await page.evaluate((r) => { App.router.go("rehber"); App.router.go(r); }, old);
    await page.waitForFunction(() => App.router.current().name === "bilim-lab");
  }

  for (const width of [320, 390, 1024]) {
    await page.setViewportSize({width,height:850});
    await navigate(page, "bilim-lab");
    assert.equal(await page.locator("#navSub-bilim-lab").count(), 0);
    assert.equal(await page.locator(".lab-branch").count(), 3);
    assert.equal(await page.locator('.science-lab a[href*="vatandas"]').count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
    await navigate(page, "cikmis-sorular");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
  }
  await navigate(page, "bilim-lab/deneyler/ph");
  await page.locator("#phLab").waitFor({timeout:10000}).catch(async () => {
    assert.ok(await page.locator(".science-lab-content").innerText().then(x => x.includes("pH")));
  });
  assert.equal(await page.locator("[data-ar-start]").count(), 0);
  assert.equal(await page.evaluate(() => typeof App.lab3d.arSupported), "undefined");
  assert.deepEqual(h.errors, []);
  console.log("Tarayıcı testi: arşiv filtre ve yazma, öğrenme akışları, eski adresler ve deney laboratuvarı geçti.");
} finally { await h.close(); }
