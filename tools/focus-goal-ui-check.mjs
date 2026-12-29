import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

/* Odak kilidi ve hedef puan hesaplayıcı: masaüstü (1280) ve dar mobil (360) */
const h = await uiHarness();
try {
  for (const vp of [{ width: 1280, height: 860 }, { width: 360, height: 760, mobile: true }]) {
    const ctx = vp.mobile ? { viewport: { width: vp.width, height: vp.height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: vp.width, height: vp.height } };
    const { page, context } = await h.device("odak", { context: ctx });
    await page.evaluate(() => App.startup?.dismiss?.());
    await page.locator("#fMain").waitFor();

    /* --- Süre seçimi --- */
    await page.locator('[data-preset="45"]').click();
    assert.equal(await page.locator('[data-preset="45"]').getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#fTime").innerText(), "45:00");

    /* --- Çalışma kilidi: oyunlar kapalı, konular açık --- */
    await page.locator("#fLock").selectOption("study");
    await page.locator("#fMain").click();
    await page.waitForFunction(() => App.focus.locked());
    assert.equal(await page.locator("#fLock").isDisabled(), true, "lock level is fixed during the session");
    assert.equal(await page.locator("#fLockNote").isVisible(), true);
    assert.equal(await page.evaluate(() => document.getElementById("app").classList.contains("is-focus-locked")), true);
    await page.evaluate(() => { location.hash = "#/oyunlar"; });
    await page.waitForFunction(() => location.hash === "#/odak");
    assert.equal(await page.evaluate(() => App.router.current().name), "odak", "games blocked");
    assert.ok(await page.evaluate(() => App.focus.state().blocked) >= 1);
    await navigate(page, "konular");
    assert.equal(await page.evaluate(() => App.router.current().name), "konular", "study tools stay open");
    // Uygulama yeniden açıldığında da kilit sürer (durum localStorage'da)
    await page.reload();
    await page.waitForFunction(() => window.App && App.focus && document.querySelector("#view").children.length);
    await page.evaluate(() => { location.hash = "#/kure"; });
    await page.waitForFunction(() => location.hash === "#/konular" || location.hash === "#/odak");
    assert.notEqual(await page.evaluate(() => App.router.current().name), "kure", "lock survives reload");
    await navigate(page, "odak");

    /* --- Erken bitir: kısmi oturum kaydı, kilit açılır --- */
    await page.evaluate(() => { const st = App.focus.state(); st.endsAt = Date.now() + 40 * 60000; st.startedAt = new Date(Date.now() - 5 * 60000).toISOString(); });
    await page.locator("#fEnd").click();
    await page.locator("[data-ok]").last().click();
    await page.waitForFunction(() => !App.focus.locked());
    const partial = await page.evaluate(async () => (await App.db.getAll("sessions")).filter((s) => s.partial));
    assert.equal(partial.length, 1, "partial session recorded");
    assert.ok(partial[0].minutes >= 4 && partial[0].minutes <= 6, "partial minutes " + partial[0].minutes);
    assert.equal(partial[0].lock, "study");
    await navigate(page, "oyunlar");
    assert.equal(await page.evaluate(() => App.router.current().name), "oyunlar", "lock released");

    /* --- Sıkı kilit: konular da kapalı --- */
    await navigate(page, "odak");
    await page.locator("#fLock").selectOption("strict");
    await page.locator("#fMain").click();
    await page.waitForFunction(() => App.focus.locked());
    await page.evaluate(() => { location.hash = "#/konular"; });
    await page.waitForFunction(() => location.hash === "#/odak");
    await page.evaluate(() => App.focus.reset());
    assert.equal(await page.evaluate(() => App.focus.locked()), false);

    /* --- Haftalık grafik ve hafta gezintisi --- */
    await navigate(page, "odak");
    assert.ok(Number(await page.locator("[data-focus-week-total]").getAttribute("data-focus-week-total")) >= 4, "this week's total includes the partial session");
    await page.locator('[data-week="-1"]').click();
    await page.waitForFunction(() => document.querySelector("[data-focus-week-total]")?.dataset.focusWeekTotal === "0");
    await page.locator('[data-week="1"]').click();
    await page.waitForFunction(() => Number(document.querySelector("[data-focus-week-total]")?.dataset.focusWeekTotal) >= 4);
    assert.equal(await page.locator(".page").evaluate((el) => el.scrollWidth <= el.clientWidth + 2), true, "focus page overflows at " + vp.width);

    /* --- Hedef ve puan: deneme ortalaması, resmî veri, kaynak/yıl, gereken netler --- */
    await page.evaluate(async () => {
      await App.db.put("exams", { id: "fg-tyt", type: "TYT", name: "TYT 1", date: "2026-11-20", results: { turkce: { d: 30, y: 4 }, sosyal: { d: 10, y: 4 }, matematik: { d: 20, y: 4 }, fen: { d: 8, y: 4 } } });
      await App.db.put("exams", { id: "fg-ayt", type: "AYT", name: "AYT 1", date: "2026-11-21", results: { matematik: { d: 20, y: 4 }, fizik: { d: 5, y: 4 }, kimya: { d: 4, y: 4 } } });
    });
    await navigate(page, "puan");
    await page.locator("#sNeed").waitFor();
    // Resmî veri: arama → seçim → taban puan ve kaynak/yıl dolar
    await page.locator("#sProg").fill("bilgisayar mühendisliği");
    await page.locator("[data-prog]").first().waitFor({ timeout: 20000 });
    const pickedText = await page.locator("[data-prog]").first().innerText();
    await page.locator("[data-prog]").first().click();
    const base = await page.locator("#sBase").inputValue();
    assert.match(pickedText, /2025/);
    assert.ok(Number(base) > 100, "official base score filled: " + base);
    assert.equal(await page.locator("#sSource").getAttribute("data-source"), "official");
    assert.match(await page.locator("#sSource").innerText(), /YÖK Atlas.*2025/s);
    assert.equal(await page.locator("#sManualSrc").isHidden(), true);
    // Ders ders tablo: ortalama, gereken, fark
    const row = page.locator('[data-need-row="AYT:matematik"]');
    await row.waitFor();
    assert.match(await row.innerText(), /19,00/, "AYT math average (20 − 4/4 = 19) shown");
    assert.match(await page.locator('[data-need-row="AYT:biyoloji"]').innerText(), /–/, "missing average shown as dash, not invented");
    // Elle puan girince kaynak "senin girdiğin" olur; yıl ve not ekranda yazar
    await page.locator("#sBase").fill("420");
    assert.equal(await page.locator("#sSource").getAttribute("data-source"), "manual");
    await page.locator("#sManualSrc > summary").click();
    await page.locator("#sSrcNote").fill("Rehber öğretmenim");
    await page.locator("#sYear").fill("2026");
    await page.waitForFunction(() => /Rehber öğretmenim/.test(document.querySelector("#sSource").textContent) && /2026/.test(document.querySelector("#sSource").textContent));
    // Hedef netleri kaydet → Deneme Takibi hedefleri ve yol haritası güncellenir
    await page.locator("#sSaveTargets").click();
    await page.locator("[data-ok]").last().click();
    await page.waitForFunction(() => App.goals.get().targets.AYT.per && App.goals.get().targets.AYT.per.matematik > 19, null, { timeout: 8000 });
    // Yol haritası, hedeflerden sonra ayrı bir IndexedDB yazımıyla kaydedilir: hemen okumak yarışa düşüyordu.
    let roadmap = null;
    for (let i = 0; i < 40; i++) {
      roadmap = await page.evaluate(() => App.targetRoadmap.load());
      if (roadmap.targets["AYT:matematik"] > 19) break;
      await page.waitForTimeout(100);
    }
    assert.ok(roadmap.targets["AYT:matematik"] > 19, "roadmap targets saved");
    // Odaklan bağlantısı odak sayfasını dersle açar
    await page.locator('[data-need-focus]').first().click();
    await page.waitForFunction(() => App.router.current().name === "odak");
    assert.ok(await page.evaluate(() => App.focus.state().subject), "focus subject set from target table");
    await navigate(page, "puan");
    await page.locator("#sNeed").waitFor();
    assert.equal(await page.locator("#sSource").getAttribute("data-source"), "manual", "source persisted");
    assert.equal(await page.locator("#view > .page").evaluate((el) => el.scrollWidth <= el.clientWidth + 2), true, "score page overflows at " + vp.width);
    await context.close();
  }
  assert.equal(h.errors.length, 0, JSON.stringify(h.errors));
  console.log("Focus lock (study/strict, reload, early end, weekly chart) and target score calculator (official data, source/year, needed nets, links) passed at 1280 and 360 px.");
} finally { await h.close(); }
