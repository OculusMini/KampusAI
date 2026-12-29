import assert from "node:assert/strict";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
import { teacherSession } from "./fixtures/teacher-session.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device();
  const go = async (r) => {
    await page.evaluate((r) => App.router.go(r), r);
    await page.waitForTimeout(180);
  };
  await page.waitForSelector("#composer");
  await page.fill('#composer textarea','Kendi notum: oran konusu');
  await page.evaluate(()=>App.favorites.open("ai:coach"));
  await page.waitForFunction(() =>
    document.querySelector("#composer textarea").value.includes("doğrudan"),
  );
  assert.equal(await page.evaluate(() => App.prefs.get("aiSocratic")), true);
  assert.ok((await page.inputValue('#composer textarea')).includes('Kendi notum: oran konusu'));
  await navigate(page,"favorilerim");
  await page.click('[data-favorite-remove="ai:coach"]');
  await page.reload();
  await page.waitForSelector("[data-favorites-list]");
  assert.equal(await page.locator('[data-favorites-list] [data-favorite-open="ai:coach"]').count(), 0);
  await page.locator("[data-favorites-ai] summary").click();
  await page.click('.ai-fav-options [data-aif-pin="coach"]');
  assert.equal(await page.locator('[data-aif-open="coach"]').count(), 1);
  await go("konusma/de");
  await page.waitForSelector("#lpLevel");
  assert.equal(await page.evaluate(() => App.speech.langTag('de')), 'de-DE');
  assert.equal(await page.evaluate(() => App.speech.langTag('en')), 'en-US');
  for (const level of ["A1", "A2", "B1", "B2"]) {
    await page.selectOption("#lpLevel", level);
    await page.click("#lpReveal");
    assert.equal(await page.locator("#lpMeaning").isVisible(), true);
    await page.click('[data-lpm="quiz"]');
    await page.locator('[name="lpAnswer"]').first().check();
    await page.click("#lpCheck");
    assert.ok((await page.locator("#lpFeedback").innerText()).length > 20);
    await page.click('[data-lpm="dialog"]');
    await page.locator('[name="lpAnswer"]').first().check();
    await page.click("#lpCheck");
    assert.ok((await page.locator("#lpFeedback").innerText()).length > 20);
    await page.click('[data-lpm="vocab"]');
  }
  const saved = await page.evaluate(
    () => Object.keys(App.languagePractice.progress()).length,
  );
  assert.equal(saved, 8);
  await go("konusma");
  await page.waitForSelector(".ks");
  assert.ok((await page.locator(".ks").innerText()).includes("İngilizce"));
  // 1.98.8: Araştırma modu ve Gerekçe Değerlendirme kaldırıldı; QR Sınıf Modu kayıt yalıtımı korunur.
  // Corrupt stored data must be isolated, retained, and reported instead of crashing the panels.
  await page.evaluate(async () => {
    await App.db.put("reviews", {
      id: "bad-review",
      kind: "request",
      role: "teacher",
      request: null,
    });
    await App.db.put("research", {
      id: "bad-session",
      kind: "session",
      session: null,
    });
    await App.db.put("meta", { id: "sm:a:bad", kind: "sm-a", data: null });
  });
  await teacherSession(page);
  for (const route of ["sinif-modu"]) {
    await go(route);
    await page.waitForSelector(".module-help");
    assert.equal(await page.locator(".record-warning").count(), 1, route);
    assert.ok((await page.locator(".module-help li").count()) >= 5);
  }
  assert.equal(
    await page.evaluate(
      async () => !!(await App.db.get("reviews", "bad-review")),
    ),
    true,
  );
  for (const [route,store] of [['sinif-modu','meta']]) {
    await go('bugun');
    await page.evaluate(([route,store])=>{const original=App.db.getAll.bind(App.db);window.__delays=[];window.__restore=()=>{App.db.getAll=original;};App.db.getAll=async name=>{const rows=await original(name);if(name===store&&App.router.current().name===route)return new Promise(resolve=>window.__delays.push(()=>resolve(rows)));return rows;};App.router.go(route);},[route,store]);
    await page.waitForFunction(()=>window.__delays.length>0);
    await go('bugun');await page.waitForSelector('.tday-grid');
    const title=await page.title();
    await page.evaluate(()=>{window.__restore();window.__delays.forEach(fn=>fn());});await page.waitForTimeout(100);
    assert.equal(await page.title(),title);assert.equal(await page.locator('.tday-grid').count(),1);
  }
  await go("kure");
  await page.waitForSelector("#kStage");
  const gl = await page.evaluate(() => App.lab3d.supported());
  if (gl) {
    await page.waitForSelector("#kStage canvas");
    await page.selectOption("#kPoi", "0");
    await page.waitForSelector("#kOverlay:not([hidden])");
    assert.match(await page.locator("#kOverlay").innerText(), /Gize/);
    const before = await page.evaluate(() => App.kure.viewState());
    await page.click('[data-korbit="zin"]');
    assert.ok((await page.evaluate(() => App.kure.viewState())).radius < before.radius);
    await page.click('[data-korbit="panleft"]');
    assert.notDeepEqual((await page.evaluate(() => App.kure.viewState())).target,before.target);
    await page.click('[data-korbit="reset"]');
    assert.equal((await page.evaluate(() => App.kure.viewState())).radius,6.6);
    await page.click('#kHolo');await page.waitForSelector('[data-holo="look"]');
    await page.click('[data-holo="look"]');await page.keyboard.press('Escape');
    await page.waitForSelector('[data-holo="look"]',{state:'detached'});
    await page.screenshot({
      path: path.join(h.qa, "globe-147.png"),
      fullPage: true,
    });
  }
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "",
      "konusma/de",
      "sinif-modu",
      "kure",
    ]) {
      await go(route);
      await page.waitForTimeout(250);
      assert.ok(
        (await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        )) <= 1,
        route + " overflow @" + width,
      );
    }
  }
  assert.deepEqual(h.errors, []);
  console.log(
    h.engineName +
      ": favourites persistence, all German levels/activities, corrupt record isolation, globe controls and responsive integration passed.",
  );
} finally {
  await h.close();
}
