/* Canlı saldırı denemesi: örnek öğrencinin bütün kayıtlarındaki serbest metinlere HTML eklenir ve her ekran açılır.
   Kaçışı unutulan tek bir alan bile sayfada gerçek bir [data-xss] öğesi oluşturur ve test kalır.
   Ağ kapalıdır; yapay zekâ çağrısı yapılmaz. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";
const h = await uiHarness(), found = [], failed = [];
const names = new Set([""]);
const dir = path.resolve(import.meta.dirname, "../js/modules");
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".js")))
  for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/App\.router\.register\(\s*["']([^"']*)["']/g)) names.add(m[1]);

async function open() {
  const { page } = await h.device("", { modelCatalogFixture: true });
  const seeded = await page.evaluate(async () => {
    App.startup.dismiss();
    App.teacherAuth.hasSession = () => true; App.teacherAuth.verify = async () => true; App.workspaceNavigation.setMode("educator");
    App.ai.generate = async () => { throw new Error("offline"); };
    await App.lazy.load("demo"); await App.demo.load();
    const BAD = '"\'><img data-xss src="data:,"><b data-xss>x</b>';
    // Kimlik, tarih, anahtar ve gömülü dosya olmayan her metin saldırı metni taşır
    const free = (key, s) => !/^(id|key|type|kind|role|source|status|mode|model|date|day|due|at|added|createdAt|updatedAt|start|end|time|grade|subject|unit|outcome|route|path|url|href|src|lang|color|icon|field|area|store|state|level|phase|engine|provider|slot|track|exam)$/i.test(key)
      && !/^(data:|https?:|blob:|#|\d{4}-\d\d)/.test(s) && !/^[a-z0-9_:/#.-]{0,40}$/.test(s) && s.length < 20000;
    let n = 0;
    const taint = (v, key = "") => typeof v === "string" ? (free(key, v) ? (n++, v + BAD) : v)
      : Array.isArray(v) ? v.map((x) => taint(x, key)) : v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, taint(x, k)])) : v;
    const ids = {};
    for (const store of ["exams", "schedules", "progress", "notes", "chats", "mistakes", "quizzes", "sessions", "explains", "lessons", "checks", "cards", "meta"]) {
      const rows = await App.db.getAll(store).catch(() => []);
      ids[store] = rows.slice(0, 2).map((r) => r.id);
      await App.db.putMany(store, rows.map(({ demo, ...r }) => ({ ...taint(r), id: r.id }))).catch(() => {});
    }
    await App.db.put("notes", { id: "9/matematik/u1/k1", key: "9/matematik/u1/k1", text: "not " + BAD });
    App.prefs.remove("demoMode");                         // örnekler yeniden yazılıp metni silmesin
    App.prefs.set("userName", "Öğrenci" + BAD); App.applyProfile();
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^da:pref:(kariyer|recent|pinned|favor|aiFav|personal|template)/i.test(k)) continue;
      try { localStorage.setItem(k, JSON.stringify(taint(JSON.parse(localStorage.getItem(k))))); } catch { /* düz metin */ }
    }
    return { n, ids };
  });
  await page.reload();
  await page.waitForFunction(() => window.App?.startup && document.querySelector("#view")?.children.length);
  await page.evaluate(() => {
    App.startup.dismiss();
    App.teacherAuth.hasSession = () => true; App.teacherAuth.verify = async () => true; App.workspaceNavigation.setMode("educator");
    window.__xss = new Set();
    const scan = () => document.querySelectorAll("[data-xss]").forEach((el) => { const box = el.parentElement; window.__xss.add((box?.className || box?.tagName || "?") + " ← " + (box?.closest("[id]")?.id || "")); });
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); scan();
  });
  return { page, seeded };
}
try {
  const workers = await Promise.all([open(), open(), open(), open()]);
  const { ids, n } = workers[0].seeded;
  assert.ok(n > 150, "saldırı metni yeterince alana yazıldı: " + n);
  const e = encodeURIComponent, extra = [
    ...ids.chats.map((id) => "sohbet/" + e(id)), ...ids.exams.map((id) => "denemeler/duzenle/" + e(id)), "deneme-kocu/analiz/demo_coach", "denemeler/hedef-yol-haritasi",
    "konular/9/matematik/u1/k1", "konular/12/biyoloji/u2/k1", "anlat/12/biyoloji/u2/k1", "kontrol/12/biyoloji/u2/k1", "kartlar/incele", "program/benim", "duello/oyna/demo_duel", "tani-ogretmen/demo_diagnostic", "yazili/12/matematik"];
  const queue = [...new Set([...names].filter((x) => x !== "test").concat(extra))];
  const total = queue.length;
  await Promise.all(workers.map(async ({ page }) => {
    for (let route; (route = queue.shift()) !== undefined;) {
      try {
        await page.evaluate((r) => { window.__xss.clear(); location.hash = "#/" + r; }, route);
        await page.waitForTimeout(550);
        const hits = await page.evaluate(() => [...window.__xss]);
        if (hits.length) found.push(route + ": " + hits.slice(0, 6).join(" | "));
      } catch (error) { failed.push(route + ": " + error.message.split("\n")[0]); }
    }
  }));
  // Metnin gerçekten ekrana ulaştığını doğrula (test kendini kandırmasın)
  await navigate(workers[0].page, "sohbet/" + ids.chats[0]);
  assert.match(await workers[0].page.locator("#view").innerText(), /data-xss/, "saldırı metni ekranda düz yazı olarak görünür");
  if (failed.length) console.log("açılamayan: " + failed.join("\n"));
  assert.deepEqual(found, [], "kaçışı eksik alanlar");
  assert.equal(failed.length, 0);
  console.log("Canlı saldırı denemesi: " + n + " alan, " + total + " ekran; hiçbiri HTML olarak çalışmadı.");
} finally { await h.close(); }
