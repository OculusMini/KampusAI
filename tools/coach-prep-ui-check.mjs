// coach-prep-ui-check.mjs — Turlama Koçu ve Yarınki Derse Hazırlık arayüz denetimi (masaüstü + telefon)
import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
const consoleErrors = [];
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
async function confirmModal(page) {
  const btn = page.locator(".modal-backdrop .form-actions .btn").last();
  await btn.waitFor();
  await btn.click();
}
try {
  for (const [label, context] of [
    ["desktop", { viewport: { width: 1280, height: 860 } }],
    ["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]
  ]) {
    const { page } = await h.device("", { context });
    page.on("console", (m) => { if (m.type() === "error" && !/surum\.json|ERR_FAILED|net::|status of 404/.test(m.text())) consoleErrors.push(label + ": " + m.text()); });
    page.on("response", (r) => { if (r.status() === 404 && !r.url().includes("/ollama/")) consoleErrors.push(label + ": 404 " + r.url()); });
    await page.evaluate(() => App.startup?.dismiss());

    /* ---------- Turlama Koçu ---------- */
    await navigate(page, "deneme-kocu");
    await page.locator("[data-dk-start]").waitFor();
    await page.locator('[data-dk-type="TYT"]').click();
    for (const sid of ["turkce", "sosyal", "matematik"]) await page.locator('[data-dk-subjects] input[value="' + sid + '"]').uncheck();
    assert.equal(await page.locator('[data-dk-start] input[name="minutes"]').inputValue(), "30", label + ": Fen-only default 30 min");
    assert.ok(await noOverflow(page), label + ": coach home has no horizontal overflow");
    await page.locator('[data-dk-start] button[type="submit"]').click();
    await page.waitForFunction(() => location.hash === "#/deneme-kocu/coz" && document.querySelector(".dk-opt"));
    assert.equal(await page.locator(".dk-opt").count(), 5);
    assert.equal(await page.locator(".dk-cell").count(), 20);
    if (label === "phone") {
      const box = await page.locator(".dk-opt").first().boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44, "phone: answer buttons are at least 44 px");
    }
    await page.locator('[data-dk-ans="B"]').click();
    await page.waitForFunction(() => document.querySelector("[data-dk-title]").textContent.includes("Soru 2 /"));
    if (label === "desktop") { await page.keyboard.press("c"); await page.waitForFunction(() => document.querySelector("[data-dk-title]").textContent.includes("Soru 3 /")); }
    else { await page.locator('[data-dk-ans="C"]').click(); await page.waitForFunction(() => document.querySelector("[data-dk-title]").textContent.includes("Soru 3 /")); }
    await page.locator("[data-dk-skip]").click();
    await page.waitForFunction(() => document.querySelector("[data-dk-title]").textContent.includes("Soru 4 /"));
    assert.ok(await page.locator('.dk-cell.is-skip').count() === 1, label + ": skipped cell marked");
    assert.ok(await page.locator('.dk-cell.is-ans').count() === 2, label + ": two answered cells");
    assert.ok(await noOverflow(page), label + ": live screen has no horizontal overflow");
    // Sayfadan çıkıp dönünce kaldığı yerden devam eder
    await navigate(page, "deneme-kocu");
    await page.locator(".dk-resume").waitFor();
    await page.locator('.dk-resume a[href="#/deneme-kocu/coz"]').click();
    await page.waitForFunction(() => document.querySelector("[data-dk-title]")?.textContent.includes("Soru 4 /"));
    // Zaman tuzağı uyarısı: bu soruya geçen süreyi yapay olarak büyüt
    await page.evaluate(async () => {
      const r = await App.db.get("meta", "coach:active");
      return r.session.q.fen[3].t;
    });
    await page.locator("[data-dk-finish]").click();
    await confirmModal(page);
    await page.locator("[data-dk-keyform]").waitFor();
    await page.locator('input[name="key_fen"]').fill("BCDAEBCDAEBCDAEBCDAE");
    await page.locator('[data-dk-keyform] button[type="submit"]').click();
    await page.waitForFunction(() => location.hash.startsWith("#/deneme-kocu/analiz/") && document.querySelector(".dk-strip"));
    const analysis = await page.evaluate(() => ({
      stats: [...document.querySelectorAll(".dk-stats .stat__value")].map((x) => x.textContent),
      tips: document.querySelectorAll(".dk-tip").length,
      bars: document.querySelectorAll(".dk-strip rect").length
    }));
    assert.equal(analysis.stats[0], "2", label + ": total net 2 (B, C correct)");
    assert.ok(analysis.tips >= 2, label + ": tips listed");
    assert.equal(analysis.bars, 20);
    assert.ok(await noOverflow(page), label + ": analysis has no horizontal overflow");
    const exams = await page.evaluate(async () => (await App.db.getAll("exams")).filter((e) => e.source === "coach").map((e) => e.results.fen));
    assert.deepEqual(exams.at(-1), { d: 2, y: 0 }, label + ": result saved to exam tracking");
    assert.equal(await page.evaluate(async () => !!(await App.db.get("meta", "coach:active"))), false, label + ": active session cleared");
    // Analiz kaydından tuzak senaryosu: süreleri büyütülmüş kopya
    const trapId = await page.evaluate(async () => {
      const list = (await App.db.getAll("meta")).filter((r) => r.id.startsWith("coach:s:"));
      const s = structuredClone(list.at(-1).session);
      s.id = "coach_trap"; s.q.fen[5] = { t: 400, a: "A", visits: 1 }; s.q.fen[6] = { t: 320, a: null, visits: 1 };
      await App.db.put("meta", { id: "coach:s:coach_trap", kind: "coach", session: s });
      return s.id;
    });
    await navigate(page, "deneme-kocu/analiz/" + trapId);
    await page.locator(".dk-traps").waitFor();
    assert.match(await page.locator(".dk-tips").textContent(), /tuzak/i, label + ": trap tip shown");
    if (label === "desktop") await page.screenshot({ path: h.qa + "/coach-analysis-desktop.png", fullPage: true });

    /* ---------- Yarınki Derse Hazırlık ---------- */
    await navigate(page, "derse-hazirlik");
    await page.locator('a[href="#/derse-hazirlik/program"]').first().waitFor();
    await navigate(page, "derse-hazirlik/program");
    await page.locator("[data-dh-grade]").selectOption("10");
    await page.locator('[data-dh-add="1"]').selectOption("fizik");
    await page.waitForFunction(() => document.querySelectorAll(".dh-day")[1].querySelectorAll(".dh-slots li").length === 1);
    assert.ok(await noOverflow(page), label + ": timetable editor has no horizontal overflow");
    // Bugün ve yarın için program (tarihten bağımsız sınamak için doğrudan kayıt)
    await page.evaluate(async () => {
      const r = await App.classPrep.load(), today = App.utils.weekdayIndex(), tomorrow = (today + 1) % 7;
      r.days = [[], [], [], [], [], [], []];
      r.days[today] = ["kimya"]; r.days[tomorrow] = ["matematik", "matematik", "fizik"];
      r.at = {}; r.covered = {}; r.prepared = {};
      await App.db.put("schedules", r);
    });
    await navigate(page, "derse-hazirlik");
    await page.locator(".dh-card").first().waitFor();
    const prep = await page.evaluate(() => ({
      cards: document.querySelectorAll(".dh-card").length,
      blocks: document.querySelectorAll(".dh-card .dh-block").length,
      hours: document.querySelector(".dh-card .card__title small")?.textContent || "",
      covers: document.querySelectorAll(".dh-cover").length
    }));
    assert.equal(prep.cards, 2, label + ": two subjects tomorrow");
    assert.ok(prep.blocks >= 4, label + ": warm-up blocks rendered from lesson content");
    assert.match(prep.hours, /2 ders saati/);
    assert.equal(prep.covers, 1, label + ": today's lesson listed");
    assert.ok(await noOverflow(page), label + ": prep page has no horizontal overflow");
    await page.locator('[data-dh-prep="matematik"]').click();
    await page.waitForFunction(() => document.querySelector('[data-dh-prep="matematik"]')?.getAttribute("aria-pressed") === "true");
    const before = await page.evaluate(async () => (await App.classPrep.load()).at.kimya);
    await page.locator('[data-dh-cover="kimya"]').click();
    await page.locator(".dh-cover.is-done").waitFor();
    const after = await page.evaluate(async () => {
      const r = await App.classPrep.load();
      const rev = (await App.db.getAll("meta")).filter((x) => x.id.startsWith("prep:rev:10/kimya/"));
      const q = await App.reviewQueue.list({ now: Date.now() + 26 * 3600 * 1000, types: ["class"] });
      return { at: r.at.kimya, rev: rev.length, queued: q.length };
    });
    assert.equal(before, undefined);
    assert.ok(after.at && after.rev === 1 && after.queued === 1, label + ": covered topic advanced and queued for review");
    if (label === "desktop") await page.screenshot({ path: h.qa + "/class-prep-desktop.png", fullPage: true });
    else await page.screenshot({ path: h.qa + "/class-prep-phone.png", fullPage: true });
    await page.locator('[data-dh-undo="kimya"]').click();
    await page.locator('[data-dh-cover="kimya"]').waitFor();
    const undone = await page.evaluate(async () => ({ at: (await App.classPrep.load()).at.kimya, rev: (await App.db.getAll("meta")).filter((x) => x.id.startsWith("prep:rev:10/kimya/")).length }));
    assert.deepEqual(undone, { at: undefined, rev: 0 }, label + ": undo restores pointer and removes review");
    // Tekrar sayfasında "Derste işlendi" türü görünür (vadesi gelmiş kayıt)
    await page.evaluate(async () => { await App.db.put("meta", { id: "prep:rev:10/kimya/u1/k1", kind: "class-review", key: "10/kimya/u1/k1", box: 0, due: new Date(Date.now() - 1000).toISOString(), done: false }); });
    await navigate(page, "tekrar");
    await page.locator(".rq-item--class").waitFor();
    await page.locator('.rq-item--class [data-rq-open]').click();
    await page.locator(".rq-item--class [data-rq-ok]").click();
    await page.waitForFunction(async () => (await App.db.get("meta", "prep:rev:10/kimya/u1/k1")).box === 1);
    // Menü ve araç listesi
    await navigate(page, "program");
    assert.equal(await page.locator('#navSub-program a[href="#/derse-hazirlik"]').count(), 1, label + ": class prep lives beside the timetable");
    await navigate(page, "araclar");
    assert.equal(await page.locator('.hub-tile[data-r=simulasyon]').count(), 0, label + ": section children have no tile of their own in the hub");
    await navigate(page, "denemeler");
    assert.equal(await page.locator('#navSub-denemeler a[href="#/deneme-kocu"]').count(), 1, label + ": the round coach is a sub tab of Exams");
    await page.context().close();
  }
  assert.deepEqual(h.errors, [], "no page errors");
  assert.deepEqual(consoleErrors, [], "no console errors");
  console.log("koçluk arayüzü: masaüstü ve telefonda turlama (işaretle, atla, devam, anahtar, analiz, tuzak) ve derse hazırlık (program, ön çalışma, işlendi, geri al, tekrar listesi) geçti");
} finally {
  await h.close?.();
}
