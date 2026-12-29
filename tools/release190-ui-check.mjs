import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("bugun");
  await page.evaluate(() => App.startup.dismiss());
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const tabs = page.locator("#tabbar a");
    assert.equal(await tabs.count(), 5);
    assert.equal(await page.locator("#tabbar").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length), 5);
    assert.equal(await page.locator('#tabbar a[data-route="bilim-lab"]').count(), 0);
    const ai = tabs.nth(2);
    assert.match(await ai.innerText(), /Yapay zekâ/);
    const marker = ai.locator(".tabbar__fab-btn");
    await marker.waitFor();
    const { fill, gradient, width: touchWidth, height: touchHeight } = await ai.evaluate(el => ({
      fill: getComputedStyle(el.firstElementChild).backgroundColor,
      gradient: getComputedStyle(el.firstElementChild).backgroundImage,
      width: el.offsetWidth,
      height: el.offsetHeight,
    }));
    assert.ok(fill !== "rgba(0, 0, 0, 0)" || gradient !== "none");
    assert.ok(touchWidth >= 44 && touchHeight >= 44, "Each mobile tab should have a full touch target");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Yapay zekâ", exact: true }).filter({ visible: true }).click();
  await page.waitForSelector("#composer");
  await page.evaluate(() => App.modules.aiSettings.open("device"));
  await page.locator("#aisTry").waitFor();
  assert.equal(await page.locator('.ais-adv').evaluate(el => el.open), false);
  await page.locator('.ais-adv > summary').click();
  assert.equal(await page.locator('[role=tab][aria-selected=true]').count(), 1);
  await page.locator('.ais-dialog [data-close]').last().click();
  await page.evaluate(async () => {
    await App.db.put("meta", { id: "documentPresentation:draft", title: "Kişisel sunum", slides: [] });
    await App.db.put("notes", { id: "not:personal", title: "Kişisel not" });
    await App.demo.load();
    await App.demo.load();
  });
  const demo = await page.evaluate(async () => {
    return {
      retiredReaderLoaded: !!(App.omr || App.omrModel || App.omrStudy),
      personalDraft: (await App.db.get("meta", "documentPresentation:draft")).title,
      pack: !!(await App.db.get("meta", "studyPack:demo_force")),
      diagnostics: (await App.db.get("research", "demo_diagnostic")).measurementConsent,
    };
  });
  assert.deepEqual(demo, { retiredReaderLoaded: false, personalDraft: "Kişisel sunum", pack: false, diagnostics: false });
  await navigate(page, "demo/ornekler");
  await page.getByRole("heading", { name: "Örnek öğrenci rehberi" }).waitFor();
  assert.ok(await page.locator("#view details a").count() >= 40);
  await page.evaluate(() => App.demo.clear());
  const remaining = await page.evaluate(async () => ({
    personalDraft: !!(await App.db.get("meta", "documentPresentation:draft")),
    personalNote: !!(await App.db.get("notes", "not:personal")),
    demoState: !!(await App.db.get("research", "demo_diagnostic")),
  }));
  assert.deepEqual(remaining, { personalDraft: true, personalNote: true, demoState: false });
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": five mobile tabs without Science Lab, AI settings, demo data and personal-record preservation passed.");
} finally { await h.close(); }
