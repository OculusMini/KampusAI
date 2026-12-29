import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device("bana-ogret"),
    go = r => navigate(page,r);
  const routes = await page.evaluate(() =>
    App.data.discovery.modules.map((x) => x[0]),
  );
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const r of routes) {
      await go(r);
      assert.equal(await page.locator("#view h1").count(), 1, r);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 2,
        ),
        false,
        `${r} overflow ${width}`,
      );
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  // Cihazla Ölçüm ve Keşif kaldırıldı: bütün eski adresler Deney Laboratuvarı'na gider.
  for (const old of ["sensor", "sensor/olcum", "telefon-fizik", "sismograf", "gokyuzu", "dokunsal-grafik", "kesif", "bilim-lab/olcum", "bilim-lab/kesfet", "bilim-lab/sensor", "bilim-lab/gokyuzu", "bilim-lab/grafik"]) {
    await go(old);
    assert.equal(await page.evaluate(() => App.router.current().path), "bilim-lab", old);
    await page.waitForSelector(".science-lab-featured");
    assert.equal(await page.locator("#view a[href*='sensor'], #view a[href*='gokyuzu'], #view a[href*='kesfet'], #view a[href*='olcum']").count(), 0, old);
  }
  await go("bana-ogret");
  await page.fill("#rtSearch", "kuvvet");
  await page.click("#rtAdd");
  assert.ok((await page.locator("#rtChecks li").count()) > 0);
  await page.fill("#rtText", "Net kuvvet sıfırsa ivme sıfırdır.");
  await page.evaluate(() => {
    App.ai.generate = async () => ({
      data: {
        reply: "Peki sabit hızlı hareket eden cismin net kuvveti nedir?",
        checks: [
          {
            id: App.reverseTutor
              .outcomes()
              .find((x) => x.label.toLocaleLowerCase("tr").includes("kuvvet"))
              .id,
            status: "covered",
            evidence: "Net kuvvet sıfırsa",
          },
        ],
        misconceptions: [],
        next: ["Sabit hız örneği ver."],
      },
      model: "test-fixture",
    });
  });
  await page.click("#rtSend");
  await page.waitForFunction(() =>
    document.querySelector("#rtFeedback").textContent.includes("test-fixture"),
  );
  assert.equal(await page.locator("#rtLog p").count(), 3);
  await page.click("#rtFinish");
  await page.waitForSelector("#rtFeedback h2");
  await page.reload();
  await page.waitForSelector("#rtLog p");
  assert.ok((await page.locator("#rtLog p").count()) >= 3);
  // Backgrounding pauses devices without permanently disabling the live page.
  const resumed = await page.evaluate(() => {
    const el = document.querySelector("#view .discovery"),
      parent = App.discovery.scope(el);
    let child = App.discovery.scope(el),
      stops = 0;
    child.add(() => stops++);
    parent.add(() => child.close());
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    const stillAlive = parent.alive;
    child = App.discovery.scope(el);
    child.add(() => stops++);
    parent.close();
    delete document.hidden;
    return { stillAlive, stops };
  });
  assert.equal(resumed.stillAlive, true);
  assert.equal(resumed.stops, 2);
  assert.deepEqual(h.errors, []);
  console.log(
    "Bana Öğret UI: three widths, evidence chat, persistence and page lifecycle passed.",
  );
} finally {
  await h.close();
}
