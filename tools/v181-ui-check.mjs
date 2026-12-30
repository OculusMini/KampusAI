// v1.81 arayüz denetimi (gerçek tarayıcı, ağ kapalı):
//   1) Sade ana ekran ve Ana Panelim'deki hedef seçimi
//   2) İnternetsiz doğal ses: indirme, kaldırma, worker'da Piper üretimi (model yerel önbellekte varsa)
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness();
const ok = (m) => console.log("✓ " + m);
try {
  const { page } = await h.device();
  await page.setViewportSize({ width: 390, height: 844 });

  // 1) Ana ekran: mesaj kutusu ve tek düğme; hedef Ana Panelim'den seçilir, düğme ona uyar
  await page.waitForSelector(".home__start");
  assert.deepEqual(await page.evaluate(() => [...document.querySelector(".home").children].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && e.id !== "aiNotice").map((e) => e.classList[0] === "btn" ? "start" : e.classList[0])),
    ["home__brand", "home__title", "composer", "start", "home-favs"], "home holds the message box, one action and favourites");
  // Favoriler: ana ekrandan eklenir, kalıcıdır, dokununca açılır, yeniden dokununca çıkar
  await page.evaluate(() => App.favorites.save([]));
  assert.equal(await page.locator(".home-fav").count(), 1, "without favourites only the add button stays");
  await page.click("[data-home-fav-add]");
  await page.fill("[data-fav-search]", "formül");
  assert.deepEqual(await page.locator("[data-fav-pick]:visible").evaluateAll((els) => els.map((e) => e.dataset.favPick)), ["tool:formuller"]);
  await page.click('[data-fav-pick="tool:formuller"]');
  await page.fill("[data-fav-search]", "yokböylebirsayfa");
  assert.equal(await page.locator("[data-fav-none]").isVisible(), true);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("[data-fav-search]") && document.activeElement?.matches("[data-home-fav-add]"));
  await page.reload();
  await page.locator('[data-home-fav="tool:formuller"]').click();
  await page.waitForFunction(() => App.router.current().name === "formuller");
  await navigate(page, "");
  await page.click("[data-home-fav-add]");
  await page.click('[data-fav-pick="tool:formuller"]');
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.querySelectorAll(".home-fav").length === 1);
  await page.fill("#composerInput", "türev");
  assert.equal(await page.locator(".home .ai-context").isVisible(), true, "what is sent with a question is told while writing");
  await page.fill("#composerInput", "");
  assert.equal(await page.locator('#sidebar a[href="#/panel"]').count(), 1, "goal and shortcuts stay reachable from the menu");
  await navigate(page, "panel");
  assert.equal(await page.locator(".goal-panel .goal-chip").count(), 7);
  const before = await page.evaluate(() => App.smartHome.order());
  await page.click('.goal-panel [data-goal-pick="say"]');
  await page.waitForFunction(() => App.prefs.get("homeGoal", "") === "say");
  const say = await page.evaluate(() => ({ order: App.smartHome.order(), exam: App.prefs.get("examType", "") }));
  assert.deepEqual(say.order, ["bugun", "denemeler", "konular", "formuller", "bilim-lab", "tekrar"]);
  assert.notDeepEqual(say.order, before);
  assert.equal(say.exam, "AYT");
  assert.equal(await page.locator('.v159-home__grid a[href="#/bilim-lab"]').count(), 1, "goal tool shown as a shortcut");
  await page.evaluate(() => App.goalHome.apply("dil"));
  await navigate(page, "");
  assert.equal(await page.locator(".home__start").getAttribute("href"), "#/konusma", "start button follows the goal");
  await page.evaluate(() => App.goalHome.apply("say"));
  ok("ana ekran: mesaj kutusu ve tek düğme; hedef Ana Panelim'de, düğme hedefe uyuyor");

  await navigate(page, "panel");
  await page.waitForSelector('.goal-panel [data-goal-pick="soz"]');
  assert.equal(await page.locator('.goal-panel [aria-pressed="true"]').getAttribute("data-goal-pick"), "say");
  assert.ok(await page.locator('.v159-manage__item[data-widget="bilim-lab"]').count() === 1, "goal tool listed in the dashboard");
  await page.click('.goal-panel [data-goal-pick="soz"]');
  await page.waitForFunction(() => App.prefs.get("homeGoal", "") === "soz" && document.querySelector('.goal-panel [aria-pressed="true"]')?.dataset.goalPick === "soz");
  assert.deepEqual(await page.evaluate(() => App.smartHome.order()), ["bugun", "denemeler", "konular", "zaman", "atlas", "tekrar"]);
  // Elle düzenleme hedeften sonra da çalışır
  await page.locator('.v159-manage__item[data-widget="atlas"] [data-action="toggle"]').click();
  assert.ok(!(await page.evaluate(() => App.smartHome.order())).includes("atlas"));
  ok("Ana Panelim: hedef Sözel'e çevrildi, kartlar yeniden düzenlendi, elle gizleme korunuyor");

  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over <= 2, "mobile overflow " + over);

  // 2b) Konu sayfası: Kartlar, Test, Bana anlat ve Çözüm kontrol tek "Kendini dene" bölümünde, mod seçimiyle
  await page.evaluate(() => App.prefs.set("practiceMode", ""));
  await navigate(page, "konular/9/fizik/u1/k1");
  await page.waitForSelector("[data-practice] [data-practice-mode]");
  assert.deepEqual(await page.locator("[data-practice-mode]").evaluateAll((els) => els.map((e) => e.dataset.practiceMode)), ["kartlar", "test", "anlat", "kontrol"]);
  assert.equal(await page.locator(".lesson > .quiz-card, .lesson > .fey-card, .lesson > .chk-card, .lesson > .cards-card").count(), 0, "old separate cards are gone");
  const visible = () => page.locator("[data-practice-panel]:not([hidden])").evaluateAll((els) => els.map((e) => e.dataset.practicePanel));
  assert.deepEqual(await visible(), ["test"], "test opens by default");
  assert.ok(await page.locator('#pp-test a[href^="#/test/"]').isVisible());
  await page.click('[data-practice-mode="kartlar"]');
  assert.deepEqual(await visible(), ["kartlar"]);
  assert.equal(await page.getAttribute('[data-practice-mode="kartlar"]', "aria-selected"), "true");
  // Destede/desteden: kartın kendi düğmesi panel içinde de çalışır
  const deckBefore = await page.locator("#pp-kartlar [data-cards-toggle]").innerText();
  await page.click("#pp-kartlar [data-cards-toggle]");
  await page.waitForFunction((b) => document.querySelector("#pp-kartlar [data-cards-toggle]") && document.querySelector("#pp-kartlar [data-cards-toggle]").innerText !== b, deckBefore);
  // Klavye: ok tuşlarıyla modlar arasında
  await page.focus('[data-practice-mode="kartlar"]');
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
  assert.deepEqual(await visible(), ["anlat"]);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.practiceMode), "anlat");
  // Seçim hatırlanır: başka bir konuda da "Bana anlat" açık gelir; içindekiler listesinde tek giriş
  await navigate(page, "konular/9/fizik/u1/k2");
  await page.waitForSelector("[data-practice]");
  assert.deepEqual(await visible(), ["anlat"]);
  assert.equal(await page.locator('.lesson-aside [data-toc] a:text-is("Kendini dene")').count(), 1);
  const over2 = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over2 <= 2, "lesson overflow " + over2);
  ok("konu sayfası: dört çalışma aracı tek bölümde; mod seçimi, klavye, deste düğmesi ve hatırlanan seçim çalışıyor");

  // 3) İnternetsiz doğal ses: Erişilebilirlik › Ses'ten indirme, IndexedDB, worker'da gerçek Piper üretimi.
  //    Model (63 MB) testte Hugging Face yerine yerel önbellekten verilir; yoksa yalnız hata yolu denenir.
  const cache = process.env.PIPER_TEST_DIR || path.join(process.env.LOCALAPPDATA || os.homedir(), "KampusAI-test", "piper");
  const onnx = path.join(cache, "tr_TR-fahrettin-medium.onnx");
  // Playwright 63 MB'lık yanıtı Firefox/WebKit'e çok yavaş aktarıyor: tam indirme yalnız Chromium'da (motor uyumu ayrıca denendi)
  const hasModel = h.engineName === "chromium" && fs.existsSync(onnx) && fs.existsSync(onnx + ".json");
  await page.route("https://huggingface.co/rhasspy/piper-voices/**", (r) => {
    const name = decodeURIComponent(new URL(r.request().url()).pathname.split("/").pop());
    const file = path.join(cache, name);
    if (!hasModel || !fs.existsSync(file)) return r.fulfill({ status: 404, body: "" });
    const body = fs.readFileSync(file);
    return r.fulfill({ status: 200, body, headers: { "content-type": "application/octet-stream", "content-length": String(body.length), "access-control-allow-origin": "*" } });
  });
  await navigate(page, "");
  await page.evaluate(() => App.a11y.open());
  await page.locator('[data-a11y-group="audio"] summary').click();
  await page.waitForSelector("#a11yPiperGet");
  assert.ok((await page.locator("#a11yTtsEngine option").allTextContents()).some((x) => /internetsiz/.test(x)));
  if (!hasModel) {
    await page.click("#a11yPiperGet");
    await page.waitForFunction(() => /İndirilemedi/.test(document.querySelector("#a11yPiperNote").textContent), null, { timeout: 30000 });
    ok("doğal ses: " + (h.engineName === "chromium" ? "model önbellekte yok (" + cache + ")" : "tam indirme yalnız Chromium'da sınanır") + "; indirme hatası doğru gösterildi");
  } else {
    await page.selectOption("#a11yPiperVoice", "fahrettin");
    await page.click("#a11yPiperGet");
    await page.waitForSelector("#a11yPiperRemove", { timeout: 120000 });
    assert.match(await page.locator("#a11yPiperNote").innerText(), /Hazır: Fahrettin · 60 MB/);
    assert.equal(await page.evaluate(() => App.tts.provider()), "yerel");
    assert.match(await page.locator("#a11yNaturalNote").innerText(), /cihazında üretilen doğal sesle/);
    const t0 = Date.now();
    const r = await page.evaluate(async () => {
      const a = await App.piper.synth("Merhaba, bugün türev konusunu çalışalım.", { rate: 1 });
      const b = await App.piper.synth("Merhaba, bugün türev konusunu çalışalım.", { rate: 1.5 });   // süre tahmini biraz rastgele: belirgin fark
      let s = 0; for (let i = 0; i < a.pcm.length; i++) s += a.pcm[i] * a.pcm[i];
      return { sec: a.pcm.length / a.rate, fast: b.pcm.length / b.rate, rms: Math.sqrt(s / a.pcm.length), rate: a.rate };
    });
    assert.equal(r.rate, 22050);
    assert.ok(r.sec > 1.2 && r.sec < 6, "duration " + r.sec);
    assert.ok(r.rms > 0.02, "audible " + r.rms);
    assert.ok(r.fast < r.sec * 0.85, "rate shortens speech " + r.fast + " < " + r.sec);
    // Uygulamanın okuma kuyruğu bu sesi kullanır (bulut yok, ağ kapalı)
    const spoke = await page.evaluate(() => new Promise((res) => {
      let started = false;
      App.speech.say("Fotosentez bitkilerde güneş ışığıyla glikoz üretme sürecidir.", { lang: "tr", natural: true, onStart: () => { started = true; }, onEnd: (why) => res({ started, why, used: App.tts.active() || started }), onError: (e) => res({ err: String(e) }) });
      setTimeout(() => { App.speech.stop && App.speech.stop(); }, 6000);
    }));
    assert.ok(spoke.started && !spoke.err, "natural reading started: " + JSON.stringify(spoke));
    await page.click("#a11yPiperRemove");
    await page.locator(".modal-backdrop .btn--danger, .modal-backdrop [data-ok]").last().click();
    await page.waitForSelector("#a11yPiperGet");
    assert.equal(await page.evaluate(() => App.prefs.get("piperVoice", "")), "");
    ok("doğal ses: indirildi, cihazda " + r.sec.toFixed(1) + " sn Türkçe ses üretildi (" + ((Date.now() - t0) / 1000).toFixed(1) + " sn), hız ayarı çalışıyor, okuma kuyruğu kullandı, kaldırıldı");
  }

  assert.deepEqual(h.errors, []);
  console.log("v1.81 UI: hedefe göre ana ekran, konu pekiştirme ve internetsiz doğal ses");
} finally { await h.close(); }
