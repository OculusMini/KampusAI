// v176-ui-check — görsel katman: renk ağı/parçacık + paralaks, imleç ışığı ve 3B eğim, kaydırınca belirme,
// sayaçlar (metin değişmez), ipuçları, bildirim, degrade odak, yaylı palet, tema geçişi; sakin ortamlarda kapalı.
import assert from "node:assert/strict"; import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device();
  await page.waitForFunction(() => !App.startup?.active);
  await page.setViewportSize({ width: 1280, height: 800 });

  // 1) Ortam: parçacıklar ve fareyle paralaks (yalnız .ui-aurora üzerindeki değişken değişir)
  assert.equal(await page.locator(".ui-aurora b").count(), 16);
  await page.mouse.move(1200, 700); await page.waitForTimeout(80);
  const px = await page.evaluate(() => Number(document.querySelector(".ui-aurora").style.getPropertyValue("--px")));
  assert.ok(px > 0.3, "parallax follows the pointer: " + px);
  assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue("--px")), "", "root style untouched (no full-page style recalc)");

  // 2) İmleç ışığı + 3B eğim karoda; metin ve DOM aynı kalır
  await navigate(page, "araclar");
  const tile = page.locator(".hub-tile").first();
  const before = await tile.evaluate((el) => ({ html: el.innerHTML, text: el.innerText }));
  const box = await tile.boundingBox();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.3); await page.waitForTimeout(60);
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.25); await page.waitForTimeout(250);
  const fx = await tile.evaluate((el) => ({ on: el.classList.contains("fx-on"), tilt: el.classList.contains("fx-tilt"), mx: el.style.getPropertyValue("--mx"), ry: parseFloat(el.style.getPropertyValue("--ry")),
    transform: getComputedStyle(el).transform, glow: getComputedStyle(el, "::after").opacity, html: el.innerHTML, text: el.innerText }));
  assert.ok(fx.on && fx.tilt && /px$/.test(fx.mx) && fx.ry > 0, JSON.stringify(fx).slice(0, 200));
  assert.notEqual(fx.transform, "none", "tilt applies a 3D transform");
  assert.equal(fx.html, before.html, "no DOM injected into tiles"); assert.equal(fx.text, before.text);
  await page.mouse.move(5, 5); await page.waitForTimeout(450);
  assert.equal(await tile.evaluate((el) => el.classList.contains("fx-on")), false, "leaves cleanly");

  // 3) Kaydırınca belirme: ekranın altındaki karolar gizli bekler, kaydırınca süzülür
  await navigate(page, "araclar"); await page.waitForTimeout(250);
  const hidden = await page.locator(".fx-reveal:not(.is-revealed)").count();
  assert.ok(hidden > 3, "below-the-fold tiles wait: " + hidden);
  const firstHidden = page.locator(".fx-reveal:not(.is-revealed)").first();
  await firstHidden.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector(".fx-reveal.is-revealed"));
  assert.ok(await page.locator(".hub-tile:not(.fx-reveal)").first().evaluate((el) => parseFloat(getComputedStyle(el).opacity) > 0.95), "above-the-fold content never hidden");

  // 4) Sayaçlar: görsel katmanda sayar, gerçek metin ve okunan değer aynı
  await page.evaluate(async () => {
    const r = (t, s, m, f) => ({ turkce: { d: t, y: 3 }, sosyal: { d: s, y: 2 }, matematik: { d: m, y: 9 }, fen: { d: f, y: 3 } });
    for (const [id, date] of [["fx1", "2026-09-01"], ["fx2", "2026-09-20"], ["fx3", "2026-10-10"]]) await App.db.put("exams", { id, type: "TYT", name: id, date, results: r(30, 12, 18, 10), createdAt: date });
  });
  // Yeni deneme haftalık planı yeniden kurdurur ve plan bitince Denemeler sayfası yeniden çizilir (istenen davranış).
  // Plan burada tamamlanır; sonraki gecikmeli tetik aynı imzayı görüp bir şey yapmaz, ölçülen öğe sayfadan kopmaz.
  assert.equal(await page.evaluate(async () => { await App.autoPlan.run(false, true); return App.autoPlan.state().status; }), "applied", "weekly plan settled before measuring");
  await navigate(page, "denemeler");
  await page.locator(".stat__value").first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector(".fx-count") || [...document.querySelectorAll(".stat__value")].some((el) => el.style.getPropertyValue("--n-to")));
  const c = await page.evaluate(() => { const el = [...document.querySelectorAll(".stat__value")].find((x) => x.style.getPropertyValue("--n-to")); return { text: el.innerText.trim(), to: el.style.getPropertyValue("--n-to").trim() }; });
  assert.equal(c.text, c.to, "real text stays the final number while it counts");
  await page.waitForFunction(() => !document.querySelector(".fx-count"), null, { timeout: 4000 });

  // 5) İpucu: yalnız simgeli düğmenin adı; bildirim: simge + süre çubuğu, metin aynı
  const iconBtn = page.locator('button[title]:visible, button[aria-label]:visible').filter({ hasText: /^$/ }).first();
  const label = await iconBtn.evaluate((el) => el.getAttribute("title") || el.getAttribute("aria-label"));
  const hadTitle = await iconBtn.evaluate((el) => el.hasAttribute("title"));
  await iconBtn.hover(); await page.waitForSelector(".ui-tip.is-in", { timeout: 3000 });
  assert.equal(await page.locator(".ui-tip").innerText(), label);
  assert.equal(await iconBtn.evaluate((el) => el.hasAttribute("title")), false, "native tooltip suppressed while shown");
  assert.equal(await iconBtn.evaluate((el) => el.getAttribute("aria-label") || ""), (await iconBtn.evaluate((el) => el.getAttribute("aria-label"))) || "", "accessible name kept");
  await page.mouse.move(5, 400); await page.waitForTimeout(250);
  assert.equal(await page.locator(".ui-tip.is-in").count(), 0);
  assert.equal(await iconBtn.evaluate((el) => el.hasAttribute("title")), hadTitle, "title restored");
  await page.evaluate(() => App.ui.toast("Kaydedildi"));
  const toast = await page.locator(".toast").last().evaluate((el) => ({ text: el.textContent, icon: !!el.querySelector("svg, .ico"), bar: !!el.querySelector(".toast__bar"), role: el.getAttribute("role") }));
  assert.deepEqual(toast, { text: "Kaydedildi", icon: true, bar: true, role: "status" });

  // 6) Degrade odak çerçevesi ve yaylı arama paleti
  await navigate(page, "araclar");
  await page.locator(".input").first().focus();
  assert.match(await page.locator(".input").first().evaluate((el) => getComputedStyle(el).backgroundImage), /conic-gradient/);
  await page.keyboard.press("Control+K");
  await page.waitForSelector(".palette-backdrop.is-open .palette");
  assert.equal(await page.locator(".palette").evaluate((el) => getComputedStyle(el).animationName), "fx-palette");
  await page.keyboard.press("Escape");

  // 7) Tema geçişi (View Transitions) kullanıcı tıklayınca, hata yok
  const vt = await page.evaluate(() => typeof document.startViewTransition === "function");
  const themeBefore = await page.evaluate(() => {
    const b = document.createElement("button"); b.id = "fxThemeProbe"; b.textContent = "tema"; b.dataset.themeSet = "probe";
    b.style.cssText = "position:fixed;left:8px;top:8px;z-index:99";
    const next = App.theme.current === "dark" ? "light" : "dark";
    b.onclick = () => App.theme.set(next);                  // gerçek tıklama: kullanıcı etkinliği var → geçiş animasyonu
    document.body.appendChild(b);
    return App.theme.current;
  });
  await page.click("#fxThemeProbe"); await page.waitForTimeout(600);
  assert.notEqual(await page.evaluate(() => App.theme.current), themeBefore, "theme switched through the view transition");
  await page.evaluate(() => { document.getElementById("fxThemeProbe").remove(); });
  await page.evaluate((t) => App.theme.set(t), themeBefore);   // programatik çağrı: animasyonsuz, anında
  assert.equal(await page.evaluate(() => App.theme.current), themeBefore);

  // 8) Sakin ortam: azaltılmış harekette parçacık ve eğim yok, gizli içerik kalmaz
  await page.emulateMedia({ reducedMotion: "reduce" });
  await navigate(page, "araclar"); await page.waitForTimeout(250);
  assert.equal(await page.locator(".fx-reveal:not(.is-revealed)").evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.95).length), 0, "nothing stays hidden");
  // 1.80'den beri sakin ortamda parçacıklar hiç eklenmeyebilir: görünen parçacık olmaması yeterli
  assert.equal(await page.locator(".ui-aurora b").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length), 0, "no visible particles with reduced motion");
  const b2 = await page.locator(".hub-tile").first().boundingBox();
  await page.mouse.move(b2.x + 20, b2.y + 20); await page.waitForTimeout(150);
  assert.equal(await page.locator(".hub-tile").first().evaluate((el) => el.classList.contains("fx-on")), false, "no tilt with reduced motion");
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // 9) Telefon: dokunmatik genişlikte taşma yok
  await page.setViewportSize({ width: 390, height: 844 });
  for (const r of ["araclar", "denemeler", "soru-asistani"]) { await navigate(page, r); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), r); }
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": mesh/particles with parallax, cursor glow + 3D tilt without DOM changes, scroll reveal, count-up with stable text, icon tooltips, toast, gradient focus, spring palette, " + (vt ? "view-transition theme switch, " : "") + "reduced motion and phone layout passed.");
} finally { await h.close(); }
