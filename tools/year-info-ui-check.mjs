// Yeni yılın taban puanları: siteden gelir, ekranda yılı değişir, cihazda kalır; ulaşılamazsa gömülü 2025 verisi kullanılır.
import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
import { uiHarness, navigate } from "./ui-harness.mjs";
const src = vm.createContext({ App: {} }); vm.runInContext(fs.readFileSync("js/data/tercih-2025.js", "utf8"), src);
const next = Object.assign({}, src.App.data.tercih, { y: 2026, N: src.App.data.tercih.N.map((n, i) => i ? n : "Örnek Yeni Bölüm") });
const h = await uiHarness();
try {
  const { page, context } = await h.device();
  await page.keyboard.press("Escape");
  let mode = "missing"; const asked = [];
  await context.route(/workers\.dev\/(yillik-bilgi|taban-puan)/, (r) => {
    const url = r.request().url(); asked.push(url);
    if (mode === "missing") return r.fulfill({ status: 404, body: "yok" });
    const headers = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" };
    if (url.includes("yillik")) return r.fulfill({ headers, body: JSON.stringify({ schema: 1, yks: { year: 2027, date: "2027-06-19", official: true }, tercih: { year: 2026 } }) });
    return r.fulfill({ headers, body: mode === "broken" ? '{"y":2026}' : JSON.stringify(next) });
  });
  const open = async () => { await navigate(page, "tercih/tum"); await page.waitForSelector("#tcSort", { timeout: 20000 }); return { year: await page.evaluate(() => App.data.tercih.y), text: await page.locator("#view").innerText(), sort: await page.locator("#tcSort").innerText() }; };
  const restart = async () => { await navigate(page, "bugun"); await page.reload(); await page.waitForFunction(() => window.App?.db && App.db.engine !== "none" && document.querySelector("#view").children.length); };

  // 1) Siteye ulaşılamıyor → gömülü veri, puan dosyası hiç istenmez
  await page.evaluate(() => App.yearInfo.check(true));
  let seen = await open(); assert.equal(seen.year, 2025); assert.match(seen.text, /2025/); assert.equal(asked.some((u) => u.includes("taban-puan")), false);
  await navigate(page, "bugun"); assert.doesNotMatch(await page.locator(".tday-stats").innerText(), /tahmini/, "ÖSYM'nin duyurduğu tarih tahmini yazılmaz");

  // 2) Dosya bozuk → gömülü veri
  mode = "broken"; await restart(); await page.evaluate(() => App.yearInfo.check(true));
  seen = await open(); assert.equal(seen.year, 2025);

  // 3) Yeni yıl → veriler ve yazılar 2026
  mode = "ok"; await restart();
  seen = await open(); assert.equal(seen.year, 2026); assert.match(seen.text, /2026/); assert.doesNotMatch(seen.text, /2025 yerleştirme/); assert.match(seen.sort, /2025→2026/);
  assert.equal(await page.evaluate(() => App.tercih.rows().some((r) => r.name === "Örnek Yeni Bölüm")), true);

  // 4) Sonraki açılışta internet olmadan da 2026; yedeğe girmez
  mode = "missing"; asked.length = 0; await restart();
  seen = await open(); assert.equal(seen.year, 2026); assert.equal(asked.some((u) => u.includes("taban-puan")), false, "yeniden indirilmez");
  assert.equal(await page.evaluate(async () => JSON.stringify(await App.db.exportAll()).includes("Örnek Yeni Bölüm")), false);
  for (const lang of ["en", "de"]) { await page.evaluate((l) => App.i18n.setLang(l), lang); seen = await open(); assert.match(seen.text, /2026/); assert.doesNotMatch(seen.text, /ranks come from 2025|von 2025/); }
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": yıllık bilgi: ulaşılamayan, bozuk ve yeni yıl dosyaları, çevrimdışı saklama ve üç dil geçti.");
} finally { await h.close(); }
