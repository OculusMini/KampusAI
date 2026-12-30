// Öğrencinin ilk dakikaları ve sık yaptığı işler: pencere zinciri yok, vurgular doğru, metinler tutarlı, taşma yok.
import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";
import { researchBank } from "./fixtures/research-bank.mjs";
const h = await uiHarness();
const active = (page) => page.evaluate(() => ({
  hash: location.hash, top: [...document.querySelectorAll("#desktopNav a.is-current")].map((a) => a.getAttribute("href")),
  painted: [...document.querySelectorAll("#desktopNav a:not(.is-current)")].filter((a) => !/^rgba\(0, 0, 0, 0\)$|transparent/.test(getComputedStyle(a).backgroundColor)).length,
  side: [...new Set([...document.querySelectorAll("#sidebar [aria-current=page]")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")))],
  title: document.querySelector("#view h1")?.textContent.trim(),
}));
try {
  const { page } = await h.device("", { context: { viewport: { width: 1280, height: 937 } } });
  await page.waitForSelector("[data-goal-card]");
  assert.equal(await page.locator(".modal, .tour").count(), 0, "nothing opens by itself");

  // Tek vurgu, tıklamada, geri/ileride ve adres değişiminde
  for (const step of ["#/bugun", "#/denemeler", "#/gelisimim", "back", "forward", "#/araclar", "#/konular", "#/tekrar"]) {
    if (step === "back") await page.goBack(); else if (step === "forward") await page.goForward();
    else await page.evaluate((s) => { location.hash = s; }, step);
    const want = step === "back" ? "#/denemeler" : step === "forward" ? "#/gelisimim" : step;
    const title = { "#/bugun": "Bugün", "#/denemeler": "Denemeler", "#/gelisimim": "Haftalık Özet", "#/araclar": "Tüm Araçlar", "#/konular": "Konu Anlatımı", "#/tekrar": "Bugünkü ortak tekrar sırası" }[want];
    await page.waitForFunction((t) => document.querySelector("#view h1")?.textContent.trim() === t, title, { timeout: 8000 }).catch(async () => assert.fail(step + ": " + JSON.stringify(await active(page))));
    await page.mouse.move(640, 700); await page.waitForTimeout(350);
    const a = await active(page);
    assert.equal(a.hash, want); assert.equal(a.painted, 0, want + " leaves no trace on other tabs");
    assert.deepEqual(a.top, ["#/bugun", "#/konular"].includes(want) ? [want] : [], want);
    assert.deepEqual(a.side, [want], want + " side menu");
    assert.match(await page.locator(".desktop-nav__link--ai").evaluate((e) => getComputedStyle(e).boxShadow), /inset/, "AI stays outlined on " + want);
  }

  // Bugün: süre üstte ve planda aynı
  await navigate(page, "bugun");
  for (const n of ["40", "60", "20"]) {
    await page.locator("#view button", { hasText: new RegExp("^" + n + " dk$") }).click();
    await page.waitForFunction((n) => document.querySelector("#guided20")?.innerText.includes("Bugün " + n + " dakika"), n);
  }

  // Yan menü kaydırılınca arama görünür kalır
  await page.setViewportSize({ width: 1280, height: 520 });
  const box = await page.evaluate(async () => {
    let s = document.querySelector("#navFilter"); while (s && s.scrollHeight <= s.clientHeight + 4) s = s.parentElement;
    s.scrollTop = 9999; await new Promise((r) => setTimeout(r, 200));
    const f = document.querySelector("#navFilter").getBoundingClientRect(), hit = document.elementFromPoint(f.x + f.width / 2, f.y + f.height / 2);
    return hit?.id;
  });
  assert.equal(box, "navFilter");
  await page.setViewportSize({ width: 1280, height: 937 });

  // Hazır pH deneyi uyarısız tamamlanır
  await navigate(page, "bilim-lab/deneyler/ph");
  await page.locator("[data-ph-guess]").nth(2).click();
  await page.click('[data-ph-step="acid"]'); await page.click('[data-ph-step="water"]');
  assert.match(await page.locator("#phGuideSeen").innerText(), /3/);
  assert.ok(await page.locator("#phGuideWhy").isVisible());
  assert.match(await page.locator("#phSimScene, .ph-sim-layout").first().evaluate((e) => e.closest(".page").innerText), /1,00 L/);

  // Test hazırlama: sayı aynı, önizlemede ham LaTeX yok, vazgeçmek hata sayılmaz
  await page.evaluate((bank) => {
    App.ai.generate = async (o) => {
      const part = '{"questions":[{"q":"$\\\\frac{1}{2}$ kaçtır?","options":["A","B","C","D"],"answer":0},';
      o.onDelta?.(part, part);
      await new Promise((_, reject) => o.signal.addEventListener("abort", () => reject(new DOMException("x", "AbortError")), { once: true }));
    };
    window.__bank = bank; location.hash = "#/test/9/fizik/u1/k2";
  }, researchBank(30));
  await page.waitForSelector(".generation-ui, .generation, [role=status] progress, #view progress");
  await page.waitForTimeout(500);
  const gen = await page.locator("#view").innerText();
  const size = gen.match(/(\d+) soruluk/), total = gen.match(/\d+\s*\/\s*(\d+)/);
  assert.ok(size && total, gen.slice(0, 400)); assert.equal(size[1], total[1]);
  assert.doesNotMatch(await page.evaluate(() => { const c = document.querySelector("#view").cloneNode(true); c.querySelectorAll("annotation").forEach((x) => x.remove()); return c.textContent; }), /\\frac|\$\\/);
  await page.locator("#view button", { hasText: /Vazgeç/ }).click();
  await page.waitForSelector(".quiz-cancelled");
  assert.match(await page.locator(".quiz-cancelled").innerText(), /Üretim iptal edildi/);
  assert.equal(await page.locator("#view .callout--danger, #view .is-error").count(), 0);
  assert.ok(await page.locator(".quiz-cancelled button").first().isVisible());

  // Açık menüde ipucu kalmaz
  await navigate(page, "bugun"); await page.click("#quickBtn");
  assert.equal(await page.getAttribute("#quickBtn", "title"), null);
  await page.keyboard.press("Escape");

  // Haftanın yedi günü ve konu düğmeleri sığar
  for (const theme of ["dark", "light"]) {
    await page.evaluate((t) => App.theme.set(t), theme);
    await navigate(page, "program");
    const week = await page.locator(".week").first().evaluate((w) => ({ over: w.scrollWidth - w.clientWidth, right: w.lastElementChild.getBoundingClientRect().right, view: innerWidth }));
    assert.ok(week.over <= 1 && week.right <= week.view, JSON.stringify(week));
    await navigate(page, "konular/9/fizik/u1/k2");
    const tops = await page.locator(".lesson-main .page-head__actions button:visible, .lesson-main .page-head__actions a:visible").evaluateAll((x) => x.map((b) => Math.round(b.getBoundingClientRect().top)));
    assert.ok(tops.length >= 4 && Math.max(...tops) - Math.min(...tops) <= 2, "lesson actions share one row " + tops);
  }

  // Bütün sayfalar üç genişlikte, iki temada taşmaz; h1 üst çubuktaki adla çelişmez
  const routes = ["", "bugun", "konular", "tekrar", "kartlar", "yanlislar", "denemeler", "gelisimim", "hedefim", "puan", "program", "siniflarim", "odevlerim", "araclar", "bilim-lab", "modeller", "modeller/nacl", "zaman", "dunya", "atlas", "konusma", "podcast", "yazili", "formuller", "cikmis-sorular", "soru-asistani", "bana-ogret", "video", "rehber", "hakkinda"];
  for (const [width, theme] of [[390, "dark"], [375, "light"], [768, "dark"]]) {
    await page.setViewportSize({ width, height: 844 }); await page.evaluate((t) => App.theme.set(t), theme);
    for (const r of routes) {
      await navigate(page, r);
      const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector("#view").scrollWidth - document.querySelector("#view").clientWidth));
      assert.ok(over <= 1, r + " @" + width + " overflow " + over);
    }
  }
  // 9–12. sınıf: her dersten bir konu, telefonda formüller kendi kutusunda kalır
  const keys = await page.evaluate(() => { const seen = new Set(); return App.learnmap.allOutcomes().filter((o) => { const k = o.key.split("/").slice(0, 2).join("/"); return !seen.has(k) && seen.add(k); }).map((o) => o.key); });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const k of keys) {
    await navigate(page, "konular/" + k);
    const bad = await page.evaluate(() => ({ over: document.querySelector("#view").scrollWidth - document.querySelector("#view").clientWidth, err: document.querySelectorAll("#view .katex-error").length }));
    assert.ok(bad.over <= 1 && !bad.err, k + " " + JSON.stringify(bad));
  }
  // Telefonda önce deney, altında rehber
  for (const r of ["bilim-lab/deneyler/ph", "bilim-lab/deneyler/ekosistem", "bilim-lab/modeller"]) {
    await navigate(page, r);
    const y = await page.evaluate(() => [".science-lab-content", ".lab-inquiry"].map((s) => document.querySelector(s).getBoundingClientRect().top));
    assert.ok(y[0] < y[1] && y[0] < 844 / 2, r + " " + y);
  }
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": first launch, highlights, durations, pH experiment, test generation, " + routes.length + " pages in 3 widths and " + keys.length + " lessons (9-12) passed.");
} finally { await h.close(); }
