// cross-check-ui-check — çapraz kontrol gerçek sohbet ve ayar ekranında.
// Bulut, tarayıcının dışına çıkmayan sahte bir yanıttır; her dış istek sayılır ve kesilir.
import assert from "node:assert/strict";
import path from "node:path";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
const sse = (text) => "data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }], modelVersion: "gemini-sahte" }) + "\n\n";

try {
  const { context, page } = await h.device();
  const outside = [], cloud = { mode: "SONUÇ: 10 m/s", bodies: [], heads: [] };
  await context.route((u) => !["127.0.0.1", "localhost"].includes(u.hostname) && /^https?:$/.test(u.protocol), async (r) => {
    // Model listesi, sürüm ve yıllık bilgi dosyası arka planda okunur; soru içermez ve ne zaman geldiği belirsizdir, sayıma katılmaz.
    if (r.request().method() === "GET" && /\/(v1beta\/models|surum\.json|yillik-bilgi\.json)(\?|$)/.test(r.request().url())) return r.abort();
    outside.push(r.request().url());
    if (!/:streamGenerateContent/.test(r.request().url())) return r.abort();
    cloud.bodies.push(r.request().postDataJSON()); cloud.heads.push(r.request().headers());
    if (cloud.mode === "sus") return;                                      // hiç yanıt gelmez
    if (cloud.hold) await cloud.hold;
    return r.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" }, body: sse(cloud.mode) }).catch(() => {});
  });
  await page.evaluate(() => {
    App.startup.dismiss(); App.i18n.setLang("tr");
    window.fixture = { reply: "", calls: 0 };
    const local = { id: "local", kind: "local", name: "Yerel", configured: () => true, prepare: async () => {}, config: () => ({ chatModel: "yerel-ornek", visionModel: "yerel-ornek", direct: true }),
      chat: async (o) => { fixture.calls++; o.onDelta?.(fixture.reply, fixture.reply); return { text: fixture.reply, model: "yerel-ornek" }; } };
    App.engine.engines.local = local; App.engine.resolve = async () => local; App.engine.fallbackFor = async () => null;
    App.engine.status = async () => ({ state: "ok", engine: local, cfg: local.config(), missing: [], installed: [] });
    App.prefs.set("aiUseData", false); App.prefs.set("userName", "Zeynep Kara");
  });
  await navigate(page, "");

  const ask = async (question, reply) => {
    const before = await page.locator(".msg--ai").count();
    await page.evaluate((r) => { fixture.reply = r; }, reply);
    await page.locator("#composerInput").fill(question);
    await page.locator("#composer button[type=submit]").click();
    await page.waitForFunction((n) => document.querySelectorAll(".msg--ai").length === n && !App.modules.assistant.isBusy(), before + 1);
    return page.locator(".msg--ai").last();
  };
  const settled = (msg, state) => msg.locator('.cross-check[data-cross="' + state + '"]').waitFor({ timeout: 8000 });

  // 1) Varsayılan kapalı: hiçbir dış istek gitmez, ekran bugünkü gibi
  outside.length = 0;
  let msg = await ask("Araç 100 m yolu 10 saniyede alıyor. Hızı nedir?", "Sonuç: 36 km/sa");
  await page.waitForTimeout(700);
  assert.deepEqual(outside, [], "kapalıyken ağ isteği yok");
  assert.equal(await msg.locator(".cross-check, .msg__checks").count(), 0);
  assert.equal(await msg.locator(".audit-tag").count(), 1);

  // 2) Ayar: kapalı başlar, tek cümleyle ne gönderildiğini söyler, kaydedince açılır
  const openSettings = () => page.evaluate(() => App.modules.aiSettings.open());
  await openSettings();
  const box = page.locator("#aisCross"), photo = page.locator("#aisCrossPhoto");
  assert.equal(await box.isChecked(), false); assert.equal(await photo.isDisabled(), true);
  assert.match(await page.locator("#aisCrossHint").innerText(), /^[^.]*yalnız metni[^.]*fotoğrafı ancak[^.]*izin verirsen gider\.$/);
  await box.check(); assert.equal(await photo.isDisabled(), false); assert.equal(await photo.isChecked(), false);
  await page.locator(".cross-setting").screenshot({ path: path.join(h.qa, "cross-check-setting.png") });
  for (const width of [320, 390, 1280]) { await page.setViewportSize({ width, height: 860 }); assert.ok(await page.evaluate(() => { const e = document.querySelector(".cross-setting"); return e.scrollWidth <= e.clientWidth + 1; }), width + "px ayar taşması"); }
  await page.locator("[data-close]:visible", { hasText: "Vazgeç" }).last().click();
  assert.equal(await page.evaluate(() => App.crossCheck.enabled()), false, "vazgeçince açılmaz");
  await openSettings(); await box.check(); await page.locator("#aisSave").click();
  assert.equal(await page.evaluate(() => App.crossCheck.enabled()), true);
  await navigate(page, "ayarlar"); await navigate(page, "");

  // 3) Yerel cevap önce görünür; bulut yanıtı sonra eklenir. 36 km/sa = 10 m/s
  let release; cloud.hold = new Promise((r) => { release = r; }); outside.length = 0; cloud.bodies.length = 0;
  msg = await ask("Zeynep Kara 100 m yolu 10 saniyede koşuyor. Hızı nedir?", "12 − 4 = 8\n\nSonuç: 36 km/sa");
  assert.match(await msg.locator(".md").innerText(), /36 km\/sa/);
  await settled(msg, "busy"); assert.equal(await msg.locator(".audit-tag").count(), 1);
  release(); cloud.hold = null; await settled(msg, "same");
  assert.match(await msg.locator(".cross-check").innerText(), /İki model aynı sonucu buldu/);
  assert.equal(cloud.bodies.length, 1); assert.equal(outside.length, 1);
  const wire = JSON.stringify(cloud.bodies[0]) + JSON.stringify(cloud.heads[0]);
  assert.doesNotMatch(JSON.stringify(cloud.bodies[0]), /Zeynep|Kara|36 km|inlineData/); assert.doesNotMatch(wire, /@/);
  assert.match(JSON.stringify(cloud.bodies[0]), /100 m yolu 10 saniyede/);
  assert.equal(cloud.bodies[0].contents.length, 1, "sohbet geçmişi gönderilmez");

  // 4) Farklı sonuç: iki sonuç yan yana
  msg = await ask("Kuvvet nedir?", "12 − 4 = 8 N\n\nSonuç: 8 N"); await settled(msg, "different");
  const text = await msg.locator(".cross-check").innerText();
  assert.match(text, /Modeller farklı sonuç buldu: dikkatli ol/); assert.deepEqual(await msg.locator(".cross-check dd").allInnerTexts(), ["8 N", "10 m/s"]);
  assert.match(text, /Hangisinin doğru olduğu bilinmiyor/);

  // 5) Sayısal sonuç yok: soru gönderilmez
  let sentBefore = outside.length;
  msg = await ask("Hangi yasayı kullanmalıyım?", "Önce kuvvetleri çiz."); await settled(msg, "none");
  assert.match(await msg.locator(".cross-check").innerText(), /Karşılaştırılamadı/); assert.equal(outside.length, sentBefore);

  // Denetim etiketiyle çakışmaz; hiçbir genişlikte taşmaz
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    const bad = await page.evaluate(() => [...document.querySelectorAll(".msg__checks")].filter((box) => {
      const a = box.querySelector(".audit-tag").getBoundingClientRect(), b = box.querySelector(".cross-check").getBoundingClientRect(), w = box.getBoundingClientRect();
      const overlap = a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      return overlap || a.right > w.right + 1 || b.right > w.right + 1 || a.width < 100 || b.width < 100;
    }).length + (document.documentElement.scrollWidth > innerWidth + 1 ? 100 : 0));
    assert.equal(bad, 0, width + "px");
    if (width === 1280) assert.ok(await page.evaluate(() => { const box = document.querySelector(".msg__checks"); return Math.abs(box.children[0].getBoundingClientRect().top - box.children[1].getBoundingClientRect().top) < 2; }), "geniş ekranda yan yana");
    if (width === 390 || width === 1280) { await page.locator(".cross-check--different").scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(h.qa, "cross-check-" + width + ".png") }); }
  }

  // 6) Zaman aşımı: 20 sn dolunca sessizce kaybolur (saat hızlandırılır)
  cloud.mode = "sus"; await page.clock.install();
  await page.evaluate(() => { fixture.reply = "Sonuç: 5 N"; });
  await page.locator("#composerInput").fill("Zaman aşımı sorusu: kuvvet kaç N?"); await page.locator("#composer button[type=submit]").click();
  for (let i = 0; i < 20 && !(await page.locator('.msg--ai:last-child .cross-check[data-cross="busy"]').count()); i++) await page.clock.runFor(200);
  msg = page.locator(".msg--ai").last(); await settled(msg, "busy");
  await page.clock.runFor(12000); assert.equal(await msg.locator(".cross-check").count(), 1, "20 sn'den önce bekler");
  await page.clock.runFor(9000);
  await page.waitForFunction(() => !document.querySelector(".msg--ai:last-child .cross-check"));
  assert.equal(await msg.locator(".audit-tag").count(), 1); assert.equal(await msg.locator(".msg__error, .msg__checks").count(), 0);
  await page.clock.resume();

  // 7) İnternet yok: istek yok, uyarı yok; kayıtlı sonuçlar durur
  cloud.mode = "SONUÇ: 10 m/s"; sentBefore = outside.length;
  await context.setOffline(true);
  msg = await ask("İnternetsiz soru: hız?", "Sonuç: 10 m/s"); await page.waitForTimeout(400);
  assert.equal(outside.length, sentBefore); assert.equal(await msg.locator(".cross-check").count(), 0);
  const hash = await page.evaluate(() => location.hash);
  await navigate(page, "ayarlar"); await navigate(page, hash.replace(/^#\//, ""));
  assert.deepEqual(await page.locator(".cross-check").evaluateAll((all) => all.map((x) => x.dataset.cross)), ["same", "different", "none"]);
  await context.setOffline(false);

  // 8) Sonuçlar eşitlemeye girmez, sunucudan dönen kopya da cihazdaki sonucu silmez
  const sync = await page.evaluate(async () => {
    const id = location.hash.split("/").pop(), real = window.fetch, posts = [];
    App.prefs.set("syncCode", "ABCDEFGH2345");
    window.fetch = async (u, o) => { const b = JSON.parse(o.body); posts.push(b); return new Response(JSON.stringify({ cursor: 1, changes: posts.length === 1 ? b.changes : [] }), { headers: { "content-type": "application/json" } }); };
    try { await App.sync.run(); } finally { window.fetch = real; App.prefs.set("syncCode", null); }
    const kept = await App.db.get("chats", id);
    return { posted: JSON.stringify(posts), kept: kept.messages.filter((m) => m.cross).length };
  });
  assert.match(sync.posted, /"chats"/); assert.doesNotMatch(sync.posted, /"cross":/); assert.equal(sync.kept, 3);

  // 9) Soru Asistanı: çözümde yalnız soru metni gider; ipucunda hiç gitmez
  cloud.bodies.length = 0; sentBefore = outside.length;
  await page.evaluate(() => { fixture.reply = "Sonuç: 10 m/s"; App.modules.assistant.startWith("Bu soruyu adım adım çöz\nTahmini konu: Hız\nDoğrulanmış soru metni:\nHız kaç m/s?", null, null, "Hız kaç m/s?"); });
  await settled(page.locator(".msg--ai").last(), "same");
  assert.equal(cloud.bodies[0].contents[0].parts[0].text, "Hız kaç m/s?");
  sentBefore = outside.length;
  await page.evaluate(() => App.modules.assistant.startWith("Bu soruyu hemen çözme, ipucu ver", null));
  await page.waitForFunction(() => document.querySelectorAll(".msg--ai").length === 1 && !App.modules.assistant.isBusy() && /ipucu/.test(document.querySelector(".msg--user").textContent));
  await page.waitForTimeout(400); assert.equal(outside.length, sentBefore); assert.equal(await page.locator(".cross-check").count(), 0);

  // 10) Silinen sohbet, geç gelen sonuçla geri gelmez
  cloud.hold = new Promise((r) => { release = r; });
  msg = await ask("Silinecek soru: hız?", "Sonuç: 10 m/s"); await settled(msg, "busy");
  const gone = await page.evaluate(async () => { const id = location.hash.split("/").pop(); await App.db.remove("chats", id); return id; });
  release(); cloud.hold = null; await page.waitForTimeout(600);
  assert.equal(await page.evaluate(async (id) => !!(await App.db.get("chats", id)), gone), false);

  // 11) Fotoğraf: izin yoksa gitmez; izinle yalnız cihazda okunup yeniden çizilmiş kopya gider
  const png = Buffer.from((await page.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 1000; c.height = 420; const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 1000, 420); x.fillStyle = "#000"; x.font = "44px Arial";
    ["Ad Soyad: Deneme Kisi", "Bir arac 100 metre yolu", "10 saniyede aliyor.", "Buna gore hizi kac m/s olur?"].forEach((line, i) => x.fillText(line, 50, 90 + i * 85));
    return c.toDataURL("image/png");
  })).split(",")[1], "base64");
  const photoAsk = async () => { await page.locator("#imgInput").setInputFiles({ name: "soru.png", mimeType: "image/png", buffer: png }); await page.waitForFunction(() => !document.querySelector("#imgPreview").hidden); return ask("", "Sonuç: 10 m/s"); };
  await navigate(page, "ayarlar"); await navigate(page, "");
  sentBefore = outside.length;
  msg = await photoAsk(); await settled(msg, "none"); assert.match(await msg.locator(".cross-check").innerText(), /izin vermedin/); assert.equal(outside.length, sentBefore);
  await page.evaluate(() => App.prefs.set("aiCaprazFoto", true)); cloud.bodies.length = 0;
  msg = await photoAsk(); await msg.locator('.cross-check[data-cross="same"]').waitFor({ timeout: 40000 });
  const sent = cloud.bodies[0].contents[0].parts.find((x) => x.inlineData).inlineData.data;
  const masked = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/jpeg;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const dark = (y, height) => { const d = x.getImageData(0, y * img.height / 420, img.width, height * img.height / 420).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 90) n++; return n / (d.length / 4); };
    return { name: dark(50, 55), question: dark(135, 55) };
  }, sent);
  assert.ok(masked.name > .25 && masked.question < .2, "ad satırı kapatılmış, soru okunur: " + JSON.stringify(masked));

  assert.deepEqual(h.errors, []);
  console.log("CROSS_CHECK_UI_OK");
} finally { await h.close(); }
