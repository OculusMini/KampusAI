// v175-ui-check — Soru Asistanı (gerçek Tesseract OCR, internetsiz), akıcı arayüz katmanı, sunucu kalan hak göstergesi
import assert from "node:assert/strict"; import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device("", { modelCatalogFixture: true });
  await page.waitForFunction(() => !App.startup?.active);
  const requests = [];
  page.on("request", (r) => { if (!r.url().startsWith(h.baseUrl)) requests.push(r.url()); });

  // 1) Soru fotoğrafı: sayfada çizilen metin dosya olarak seçilir
  await navigate(page, "soru-asistani");
  assert.equal(await page.locator("#saDrop").isVisible(), true);
  assert.equal(await page.evaluate(() => !!window.Tesseract), false, "OCR engine is not loaded before the first scan");
  await page.evaluate(async () => {
    const cv = document.createElement("canvas"); cv.width = 1300; cv.height = 360;
    const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#111"; x.font = "46px Arial, sans-serif";
    ["Durgun hâlden harekete geçen bir cismin hızı", "4 saniyede 20 m/s oluyor. Cismin ivmesi", "kaç m/s² dir?"].forEach((l, i) => x.fillText(l, 40, 90 + i * 90));
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    const dt = new DataTransfer(); dt.items.add(new File([blob], "soru.png", { type: "image/png" }));
    const input = document.querySelector("#saFile"); input.files = dt.files; input.dispatchEvent(new Event("change"));
  });
  await page.waitForSelector("#saWork:not([hidden])");
  await page.click("#saRead");
  await page.waitForSelector("#saText", { timeout: 120000 });
  const text = await page.locator("#saText").inputValue();
  assert.match(text.toLocaleLowerCase("tr"), /ivme/, "OCR read the question: " + text.slice(0, 80));
  const best = await page.locator(".sa-topics a.is-best").innerText();
  assert.match(best, /fizik/i, "topic guess points to physics: " + best);
  assert.match(await page.locator(".sa-result .badge").innerText(), /\d/);

  // 2) Fotoğraf gösterilir ve düzenlenen metin onaylanana kadar sağlayıcıya gönderilmez.
  assert.ok(await page.locator(".sa-compare img").isVisible());
  assert.ok(await page.locator('[data-sa="hint"]').isDisabled());
  await page.locator("#saVerified").check();
  await page.fill("#saText", text + " 12 + 30 = 42");
  assert.ok(await page.locator('[data-sa="hint"]').isDisabled());
  await page.locator("#saVerified").check();
  const sent = await page.evaluate(() => new Promise((res) => {
    const real = App.modules.assistant.startWith;
    App.modules.assistant.startWith = (prompt, img) => { App.modules.assistant.startWith = real; res({ prompt, img: img || null }); };
    document.querySelector('[data-sa="hint"]').click();
  }));
  assert.match(sent.prompt, /cevabı söyleme/); assert.match(sent.prompt, /12 \+ 30 = 42/); assert.equal(sent.img, null);

  // 3) Yanlış defteri ve son taramalar
  await page.click('[data-sa="mistake"]');
  await page.waitForFunction(async () => (await App.db.getAll("mistakes")).some((m) => /ivme/i.test(m.q || "") && m.image));
  assert.equal(await page.locator('[data-sa="mistake"]').isDisabled(), true);
  await navigate(page, "bugun"); await navigate(page, "soru-asistani");
  await page.waitForSelector(".sa-scan");                       // liste veritabanından ayrıca çizilir
  assert.equal(await page.locator(".sa-scan").count(), 1, "recent scan kept");
  await page.click(".sa-scan");
  await page.waitForSelector("#saText");
  assert.match(await page.locator("#saText").inputValue(), /ivme/i);
  // Metin düzeltilince konu tahmini yenilenir
  await page.fill("#saText", "Fotosentez sırasında kloroplastta hangi madde üretilir?");
  await page.waitForFunction(() => /Fotosentez/.test(document.querySelector(".sa-topics a.is-best")?.innerText || ""));

  const math = await page.evaluate(async () => {
    const input = "12 + 30 = 42   9 − 4 = 5   3 × 6 = 18   8 ÷ 2 = 4";
    const samples = [
      { width: 1550, font: "56px Arial", ink: "#111", paper: "#fff" },
      { width: 1100, font: "42px Georgia", ink: "#333", paper: "#eee" },
      { width: 880, font: "34px monospace", ink: "#666", paper: "#ddd" },
    ];
    const results = [];
    for (const { width, font, ink, paper } of samples) {
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = 150;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = paper; ctx.fillRect(0, 0, width, 150);
      ctx.fillStyle = ink; ctx.font = font; ctx.fillText(input, 20, 85);
      const result = await App.soruAsistani.recognize(App.soruAsistani.prepare(canvas, null));
      results.push({ width, confidence: result.confidence, text: result.text });
    }
    return results;
  });
  assert.ok(math.every(result => /12/.test(result.text)));
  console.log("Offline math OCR samples (expected 12 + 30 = 42, 9 − 4 = 5, 3 × 6 = 18, 8 ÷ 2 = 4):", JSON.stringify(math));

  // 4) Telefon genişliğinde taşma yok
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.setViewportSize({ width: 1280, height: 900 });

  // 5) Akıcı arayüz: sayfa geçişi, ortam ışığı; azaltılmış harekette kapanır
  await navigate(page, "araclar");
  assert.equal(await page.evaluate(() => document.getElementById("view").classList.contains("view-enter")), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#view > .page")).animationName), "page-in");
  // 390 px'ten geri dönünce ortam ışığı (akıcı görünüm) eşzamansız yeniden kurulur: hemen saymak yarışa düşüyordu
  await page.waitForFunction(() => document.querySelectorAll(".ui-aurora i").length === 2, null, { timeout: 5000 });
  assert.equal(await page.locator('.hub-tile[data-r="soru-asistani"], a.hub-tile[href="#/soru-asistani"], [data-r="soru-asistani"]').count() > 0, true, "listed in all tools");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".ui-aurora i")).animationName), "none");
  await navigate(page, "bugun");
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#view > .page")).animationName), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // 6) Sunucunun bildirdiği kalan internet sorusu Ayarlar → Yapay zekâ'da
  await page.evaluate(() => App.cloud.noteQuota("12/150"));
  await page.evaluate(() => App.modules.aiSettings.open());
  await page.locator('.ais-dialog summary').filter({hasText:'Bağlantı tercihleri'}).click();
  await page.waitForSelector("#aisSrvKalan");
  assert.match(await page.locator("#aisSrvKalan").innerText(), /12 \/ 150/);
  await page.keyboard.press("Escape");

  // Uygulamanın sürüm kontrolü (surum.json) dışında hiçbir dış istek yok: OCR motoru ve dil verisi yerel
  assert.deepEqual(requests.filter((u) => !/\/surum\.json/.test(u)), [], "no network outside the app while scanning");
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": offline OCR scan, physics topic, verified text-only hint prompt, mistake log, recent scans, live re-guess, phone layout, page transition, aurora, reduced motion and remaining-quota line passed.");
} finally { await h.close(); }
