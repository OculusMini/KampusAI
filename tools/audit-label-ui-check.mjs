// audit-label-ui-check — denetim etiketi gerçek sohbet ekranında: dört durum, açılır liste, klavye, kayıt, dar/geniş ekran
import assert from "node:assert/strict";
import path from "node:path";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
const CASES = [
  { q: "Net kuvvet nedir?", replies: ["Zıt yönlü kuvvetler çıkarılır.\n\n12 − 4 = 9 N", "Zıt yönlü kuvvetler çıkarılır.\n\n12 − 4 = 8 N"], state: "fixed", name: "Düzeltildi", why: "12 − 4 = 9 N ifadesinde sol taraf 8 bulundu" },
  { q: "Hızı m/s cinsinden yaz.", replies: ["Birimi çeviririz: 36 km/sa = 10 m/s"], state: "checked", name: "Hesap denetlendi", why: "Denetlenen 1 ifadede çelişki bulunmadı" },
  { q: "Hızı tekrar çevir.", replies: ["36 km/sa = 12 m/s", "36 km/sa = 10 m/s"], state: "fixed", name: "Düzeltildi", why: "36 km/sa = 12 m/s ifadesinde sol taraf 10 m/s bulundu" },
  { q: "Cismin kütlesi nedir?", replies: ["m = −2 kg", "m = −3 kg"], state: "hidden", name: "Gizlendi", why: "m = −3 kg yazılmış; bu büyüklük negatif olamaz" },
  { q: "Hangi yasayı kullanmalıyım?", replies: ["Önce kuvvetleri çiz, sonra Newton'un ikinci yasasını seç."], state: "outside", name: "Denetim dışı", why: "Bu cevabın sayısal kısmı denetlenemedi" }
];

/** Uygulamanın motorunu sabit cevaplarla değiştirir; kural motoru, işlem hattı ve ekran gerçektir */
const install = (page, kind) => page.evaluate((kind) => {
  App.startup.dismiss(); App.i18n.setLang("tr");
  window.fixture = { replies: [], calls: 0 };
  const id = kind === "cloud" ? "server" : "local";
  const engine = { id, kind, server: kind === "cloud", name: "Fixture", configured: () => true, prepare: async () => {},
    config: () => ({ chatModel: kind === "cloud" ? "bulut-ornek" : "yerel-ornek", visionModel: "x", direct: true }),
    chat: async (o) => { fixture.calls++; const text = fixture.replies.shift(); o.onDelta?.(text, text); return { text, model: engine.config().chatModel }; } };
  App.engine.engines[id] = engine;
  App.engine.resolve = async () => engine;
  App.engine.fallbackFor = async () => null;
  App.engine.status = async () => ({ state: "ok", engine, cfg: engine.config(), missing: [], installed: [] });
  App.prefs.set("aiUseData", false);
}, kind);

async function ask(page, question, replies) {
  const before = await page.locator(".msg--ai").count();
  await page.evaluate((r) => { fixture.replies = r; }, replies);
  await page.locator("#composerInput").fill(question);
  await page.locator("#composer button[type=submit]").click();
  await page.waitForFunction((n) => document.querySelectorAll(".msg--ai").length === n && !App.modules.assistant.isBusy() && !document.querySelector(".msg--ai:last-child .stage"), before + 1);
  return page.locator(".msg--ai").last();
}
const fits = (page) => page.evaluate(() => [...document.querySelectorAll(".audit-tag")].every((el) => {
  const box = el.getBoundingClientRect(), parent = el.parentElement.getBoundingClientRect();
  return box.left >= parent.left - 1 && box.right <= parent.right + 1 && [...el.querySelectorAll("summary > *, li, p")].every((x) => !x.offsetWidth || x.getBoundingClientRect().right <= box.right + 1);
}) && document.documentElement.scrollWidth <= innerWidth + 1);

try {
  for (const kind of ["cloud", "local"]) {
    const { context, page } = await h.device();
    await install(page, kind);
    await navigate(page, "");
    for (const c of CASES) {
      const msg = await ask(page, c.q, [...c.replies]);
      const tag = msg.locator(".audit-tag");
      assert.equal(await tag.count(), 1, kind + ": " + c.q);
      assert.equal(await tag.getAttribute("data-audit"), c.state);
      assert.equal(await tag.locator("summary b").innerText(), c.name);
      assert.equal(await tag.locator(".audit-tag__why").innerText(), c.why);
      assert.equal(await tag.locator(".audit-tag__name svg").count(), 1, "durum simgesi");
      assert.doesNotMatch(await msg.locator(".md").innerText(), /kapsam içi kontrol/, "aynı bilgi iki kez yazılmaz");
      // Dokununca liste açılır
      assert.equal(await tag.locator(".audit-tag__body").isVisible(), false);
      await tag.locator("summary").click();
      assert.equal(await tag.locator(".audit-tag__body").isVisible(), true);
      const body = await tag.locator(".audit-tag__body").innerText();
      if (c.state === "outside") { assert.equal(await tag.locator("li").count(), 0); assert.match(body, /doğru ya da yanlış olduğunu göstermez/); }
      else assert.ok(await tag.locator("li").count());
      if (c.state === "fixed") { assert.match(body, /İlk taslak \(gösterilmedi\)/i); assert.match(body, /Gösterilen cevap/i); assert.match(body, /çelişki: /); assert.match(body, /geçti/); }
      if (c.state === "hidden") { assert.match(body, /taslak gösterilmedi/); assert.doesNotMatch(await msg.locator(".md").innerText(), /[23] kg/); }
    }

    // Klavye: Enter ve boşluk açıp kapatır
    const first = page.locator(".audit-tag").first();
    await first.evaluate((el) => { el.open = false; });
    await first.locator("summary").focus();
    await page.keyboard.press("Enter"); assert.equal(await first.evaluate((el) => el.open), true);
    await page.keyboard.press("Space"); assert.equal(await first.evaluate((el) => el.open), false);
    await page.evaluate(() => document.querySelectorAll(".audit-tag").forEach((el) => { el.open = true; }));

    // Dar telefon, telefon, tablet, masaüstü; tüm görünüm stilleri ve açık/koyu tema
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      assert.ok(await fits(page), kind + " " + width + "px taşma");
      assert.ok(await page.evaluate(() => [...document.querySelectorAll(".audit-tag > summary")].every((s) => s.getBoundingClientRect().height >= 44)), "dokunma alanı");
    }
    // Kayıtlı sohbet yeniden açılınca etiket kalır; internetsiz de çizilir
    const hash = await page.evaluate(() => location.hash);
    await context.setOffline(true);
    await navigate(page, "ayarlar"); await navigate(page, hash.replace(/^#\//, ""));
    assert.deepEqual(await page.locator(".audit-tag").evaluateAll((all) => all.map((x) => x.dataset.audit)), CASES.map((c) => c.state));
    // İnternet ve model olmadan: cihazdaki hesap da aynı motordan geçer
    const calls = await page.evaluate(() => fixture.calls);
    const local = await ask(page, "12 - 4", []);
    assert.equal(await local.locator(".audit-tag").getAttribute("data-audit"), "checked");
    await local.locator("summary").first().click();
    assert.match(await local.locator(".audit-tag__body").innerText(), /12 − 4 = 8/);
    assert.equal(await page.evaluate(() => fixture.calls), calls, "model çağrılmadı");
    await context.setOffline(false);

    // Diller
    for (const [lang, name] of [["en", "Corrected"], ["de", "Korrigiert"], ["tr", "Düzeltildi"]]) {
      await page.evaluate((l) => App.i18n.setLang(l), lang);
      await navigate(page, "ayarlar"); await navigate(page, hash.replace(/^#\//, ""));
      assert.equal(await page.locator(".audit-tag summary b").first().innerText(), name);
    }

    if (kind === "cloud") {
      const shot = async (file, width, height) => {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => document.querySelectorAll(".audit-tag").forEach((el, i) => { el.open = i === 0 || i >= 3; }));
        await page.evaluate(() => { document.querySelector("#view").scrollTop = 0; });
        await page.waitForTimeout(400);
        assert.ok(await fits(page), file);
        await page.screenshot({ path: path.join(h.qa, file) });
      };
      await page.evaluate(() => App.theme.set("dark"));
      await shot("audit-label-koyu.png", 1100, 2900);
      await shot("audit-label-telefon.png", 390, 3300);
      await page.evaluate(() => App.theme.set("light"));
      await shot("audit-label-acik.png", 1100, 2900);
    }
    await context.close();
  }

  // Özellikten önce kaydedilmiş sohbet: etiket uydurulmaz, ekran bozulmaz
  const { page } = await h.device();
  await page.evaluate(async () => {
    App.startup.dismiss();
    const at = new Date().toISOString();
    await App.db.put("chats", { id: "eski-sohbet", title: "Eski", createdAt: at, updatedAt: at, messages: [{ id: "u1", role: "user", text: "Soru" }, { id: "a1", role: "assistant", text: "12 − 4 = 8 N" }] });
  });
  await navigate(page, "sohbet/eski-sohbet");
  assert.equal(await page.locator(".msg--ai .md").count(), 1);
  assert.equal(await page.locator(".audit-tag").count(), 0);
  assert.deepEqual(h.errors, []);
  console.log("Denetim etiketi arayüzü: dört durum, açılır liste, klavye, kayıt, internetsiz kullanım, üç dil ve 320–1280 px geçti.");
} finally { await h.close(); }
