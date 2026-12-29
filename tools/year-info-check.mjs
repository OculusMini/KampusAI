// Yıllık bilgi: sitedeki dosyalar uygulamanın doğrulayıcısından geçer; bozuk/eski bilgi reddedilir; hedef tarihi kuralları.
import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
const read = (f) => fs.readFileSync(f, "utf8"), plain = (o) => JSON.parse(JSON.stringify(o));
const prefs = {}, calls = []; let reply = null, online = true;
const App = { prefs: { get: (k, f) => k in prefs ? prefs[k] : f, set: (k, v) => { prefs[k] = v === undefined ? v : plain(v); } } };
const ctx = vm.createContext({ App, window: { addEventListener() {} }, navigator: { get onLine() { return online; } }, setTimeout, clearTimeout, AbortController, console,
  fetch: async (url, o) => { calls.push([url, o]); if (reply instanceof Error) throw reply; return { ok: reply !== null, text: async () => typeof reply === "string" ? reply : JSON.stringify(reply) }; } });
vm.runInContext(read("js/modules/year-info.js"), ctx);
const Y = App.yearInfo;

/* Yayınlanacak dosyalar */
const site = JSON.parse(read("site/public/yillik-bilgi.json")), info = Y.parse(site);
assert.ok(info?.yks && info.scores, "sitedeki dosya geçerli");
assert.ok(info.yks.year >= Y.EMBEDDED.yks.year && info.scores >= Y.EMBEDDED.scores);
const data = vm.createContext({ App: {} }); vm.runInContext(read("js/data/tercih-2025.js"), data);
const base = plain(data.App.data.tercih);
assert.equal(base.y, Y.EMBEDDED.scores); assert.ok(Y.parseScores(base, 2025), "gömülü taban puanlar doğrulayıcıdan geçer");
if (info.scores > Y.EMBEDDED.scores) assert.ok(Y.parseScores(JSON.parse(read(`site/public/taban-puan-${info.scores}.json`)), info.scores), "yeni taban puan dosyası geçerli");
const headers = read("site/public/_headers"); for (const p of ["/yillik-bilgi.json", "/taban-puan-*"]) assert.match(headers, new RegExp(p.replace("*", "\\*") + "\\r?\\n +Access-Control-Allow-Origin: \\*"));

/* Bozuk dosyalar */
for (const bad of [null, [], "x", {}, { schema: 2, yks: site.yks }, { schema: 1 }, { schema: 1, yks: { year: 2028, date: "2027-06-19" } }, { schema: 1, yks: { year: 2027, date: "2027-02-30" } }, { schema: 1, yks: { year: 2027, date: "<b>" } }, { schema: 1, tercih: { year: "2026" } }])
  assert.equal(Y.parse(bad), null, JSON.stringify(bad));
const next = Object.assign({}, base, { y: 2026 });
assert.ok(Y.parseScores(next, 2026)); assert.equal(Y.parseScores(next, 2027), null, "yıl uyuşmazlığı");
for (const [k, v] of [["R", base.R.slice(0, 10)], ["R", base.R.map((r, i) => i ? r : [r[0], 9999, ...r.slice(2)])], ["R", base.R.map((r, i) => i ? r : r.slice(0, 11))], ["N", [1]], ["K", {}], ["src", 5]])
  assert.equal(Y.parseScores(Object.assign({}, next, { [k]: v }), 2026), null, k + " bozuk");

/* Okuma: çevrimdışı, hata, günde bir kez, eskiye dönmeme */
assert.deepEqual(plain(Y.current()), plain({ yks: Y.EMBEDDED.yks, scores: 2025 }));
online = false; await Y.check(); assert.equal(calls.length, 0, "çevrimdışıyken istek yok"); online = true;
reply = new Error("net"); assert.equal(await Y.check(), null); reply = "<html>"; assert.equal(await Y.check(), null);
assert.deepEqual(plain(Y.current().yks), plain(Y.EMBEDDED.yks));
reply = { schema: 1, yks: { year: 2028, date: "2028-06-17", official: false }, tercih: { year: 2026 }, script: "alert(1)" };
await Y.check(); assert.equal(Y.current().yks.date, "2028-06-17"); assert.equal(Y.current().scores, 2026);
assert.equal(JSON.stringify(prefs).includes("alert"), false, "bilinmeyen alan saklanmaz");
assert.match(calls.at(-1)[0], /^https:\/\/kampusai\.alperenayleon-67a\.workers\.dev\/yillik-bilgi\.json$/); assert.equal(calls.at(-1)[1].credentials, "omit");
const n = calls.length; await Y.check(); assert.equal(calls.length, n, "aynı gün ikinci istek yok");
prefs.updateNotice = false; await Y.check(true); assert.equal(calls.length, n); delete prefs.updateNotice;
prefs.yearInfo = { schema: 1, yks: { year: 2026, date: "2026-06-20" }, tercih: { year: 2024 } };
assert.deepEqual(plain(Y.current()), plain({ yks: Y.EMBEDDED.yks, scores: 2025 }), "eski bilgiye dönülmez");

/* Hedef tarihi: öğrencinin kendi tarihi korunur */
let row = null; App.utils = { esc: String, fmtNum: String, round: Number }; App.t = App.L = String; App.db = { get: async () => row, put: async (s, v) => { row = plain(v); } }; App.i18n = { onChange() {} };
class Clock extends Date { constructor(...a) { a.length ? super(...a) : super("2026-12-25T12:00:00"); } }
ctx.Date = Clock; ctx.document = { addEventListener() {} };
vm.runInContext(read("js/modules/goals.js"), ctx);
const G = App.goals, seen = async (r) => { row = r; await G.load(); const g = G.get(); return [g.examDate, g.estimated]; };
assert.deepEqual(await seen(null), ["2027-06-19", false]);
assert.deepEqual(await seen({ id: "goals", examDate: "2027-06-12", estimated: true }), ["2027-06-19", false], "eski tahmin yenilenir");
assert.deepEqual(await seen({ id: "goals", examDate: "2027-06-12", estimated: false }), ["2027-06-12", false], "kendi tarihi korunur");
assert.deepEqual(await seen({ id: "goals", examDate: "2026-06-20", estimated: false }), ["2027-06-19", false], "geçmiş tarih yeni yıla geçer");
await seen(null); await G.save({ targets: { TYT: { total: 80, per: {} }, AYT: { total: null, per: {} } } }); assert.equal(row.auto, true);
prefs.yearInfo = { schema: 1, yks: { year: 2028, date: "2028-06-17", official: false } };
assert.deepEqual(await seen(row), ["2028-06-17", true], "net hedefi kaydetmek tarihi dondurmaz"); assert.equal(G.get().targets.TYT.total, 80);
console.log("Yıllık bilgi: site dosyası, doğrulama, çevrimdışı/hatalı yanıt, günde bir istek, eskiye dönmeme ve hedef tarihi kuralları geçti.");
