// cross-check-check — çapraz kontrol: okuma, karşılaştırma, izin ve kişisel bilgi (sahte bulut; gerçek ağ yok)
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let prefs = {}, sent = [], fetches = 0, reply = async () => ({ text: "" }), photoOut = "data:image/jpeg;base64,TEMIZ";
const navigator = { onLine: true };
class OllamaError extends Error { constructor(code, message, extra) { super(message || code); this.code = code; Object.assign(this, extra); } }
const cloud = { id: "server", kind: "cloud", configured: () => true, config: () => ({ chatModel: "sahte-bulut", visionModel: "sahte-bulut" }), chat: (o) => { sent.push(o); return reply(o); } };
const App = {
  prefs: { get: (k, d) => (k in prefs ? prefs[k] : d), set: (k, v) => { if (v == null) delete prefs[k]; else prefs[k] = v; }, all: () => prefs },
  utils: { esc }, icon: (n) => '<svg data-icon="' + n + '"></svg>', ollama: { OllamaError },
  i18n: { lang: "tr", pick: (tr, en, de) => (App.i18n.lang === "tr" ? tr : App.i18n.lang === "de" ? de : en) },
  engine: { cloud: () => cloud }
};
const context = vm.createContext({ App, navigator, window: {}, fetch: () => { fetches++; throw new Error("ağ yasak"); }, setTimeout, clearTimeout, AbortController, console });
for (const f of ["js/ai/request-scope.js", "js/modules/training-privacy.js", "js/ai/cross-check.js"]) {
  let code = fs.readFileSync(f, "utf8");
  if (f.endsWith("cross-check.js")) { assert.match(code, /LIMIT_MS = 20000/); code = code.replace("LIMIT_MS = 20000", "LIMIT_MS = 150"); assert.doesNotMatch(code, /\(\?<[!=]/, "eski iPhone'larda geriye bakış yok"); }
  vm.runInContext(code, context, { filename: f });
}
App.trainingPrivacy.photo = async () => photoOut;
const C = App.crossCheck;

/* ---------- Karşılaştırma ---------- */
const same = [
  ["Hız bulunur.\n\nSonuç: 36 km/sa", "ŞIK: YOK\nSONUÇ: 10 m/s"],
  ["Cevap: 10 m/s", "SONUÇ: 10 m/s"], ["Cevap: 10 m/s'dir.", "SONUÇ: 10 m·s^-1"],
  ["Sonuç: $v = 10\\,\\text{m/s}$", "SONUÇ: 36 km/h"], ["$$\\boxed{F = 12\\ \\mathrm{N}}$$", "SONUÇ: 12 N"],
  ["Sonuç: 3,33 s", "SONUÇ: 10/3 s"], ["Sonuç: 3,3 s", "SONUÇ: 3.33 s"], ["**Sonuç:** 1,73", "SONUÇ: √3"], ["Sonuç: 2√3", "SONUÇ: 3.46"], ["Sonuç: \\frac{1}{2}", "SONUÇ: 0,5"],
  ["Sonuç: 3 × 10⁸ m/s", "SONUÇ: 299792458 m/s"], ["Sonuç: 6{,}02 \\times 10^{23}", "SONUÇ: 6.022e23"],
  ["Sonuç: 1.500 m", "SONUÇ: 1,5 km"], ["Sonuç: 1.500 g", "SONUÇ: 1500 g"], ["Sonuç: 2 kg", "SONUÇ: 2000 g"], ["Sonuç: 500 mL", "SONUÇ: 0,5 L"], ["Sonuç: 0,2 M", "SONUÇ: 0.2 mol/L"],
  ["Sonuç: 27 °C", "SONUÇ: 300 K"], ["Sonuç: 5 N·m", "SONUÇ: 5 J"], ["Sonuç: 4 kg·m/s²", "SONUÇ: 4 N"], ["Sonuç: 1 saat 30 dakika", "SONUÇ: 90 dk"], ["Sonuç: 10 newtondur.", "SONUÇ: 10 N"],
  ["Sonuç: %25", "SONUÇ: 0,25"], ["Sonuç: 180°", "SONUÇ: 180 derece"], ["Sonuç: 10", "SONUÇ: 10 m/s"], ["Sonuç: x = 2 veya x = 3", "SONUÇ: 3; 2"],
  ["m = 2 kg, a = 5 m/s² ise\nF = 2 · 5 = 10 N", "SONUÇ: 10 N"], ["Buna göre kuvvet 10 N olur.", "SONUÇ: 10 N"], ["Sonuç:\n\n12 J", "SONUÇ: 12 J"],
  ["Sonuç: 250 ml", "SONUÇ: 0,25 L"], ["Sonuç: x=4, y=2", "SONUÇ: 4; 2"], ["Sonuç: (3, 5)", "SONUÇ: (3, 5)"], ["Sonuç: {1, 2, 3}", "SONUÇ: 1; 2; 3"], ["Sonuç: 2, 3 ve 5", "SONUÇ: 2; 3; 5"],
  ["Sonuç: 60°", "SONUÇ: π/3"], ["Sonuç: 10 m/s (36 km/sa)", "SONUÇ: 10 m/s"], ["Sonuç: 5 g CO₂", "SONUÇ: 5 g"], ["Sonuç: f(2) = 5", "SONUÇ: 5"], ["Sonuç: 12 m/s, doğu", "SONUÇ: 12 m/s"],
  ["Doğru cevap: C", "ŞIK: C\nSONUÇ: 10 m/s"], ["Cevap: **C) 10 m/s**", "ŞIK: C\nSONUÇ: YOK"], ["Bu yüzden doğru yanıt B şıkkıdır.", "ŞIK: B\nSONUÇ: YOK"], ["Sonuç: −4 °C", "SONUÇ: -4 °C"], ["Sonuç: 0", "SONUÇ: 0"],
  ["Sonuç: 10 N\n\n*Denetim: 3 kapsam içi kontrol; diğer iddialar doğrulanmış sayılmaz.*\nKural kaynakları: [SI 9](#/x)", "SONUÇ: 10 N"]
];
const bad = same.filter(([a, b]) => C.compare(a, b, "").state !== "same").map(([a, b]) => a + " | " + b + " → " + JSON.stringify(C.compare(a, b, "")));
assert.deepEqual(bad, []);
const different = [
  ["Sonuç: 36 km/sa", "SONUÇ: 12 m/s"], ["Sonuç: 100", "SONUÇ: 101"], ["Sonuç: 3", "SONUÇ: 3,4"], ["Sonuç: 20 °C", "SONUÇ: 22 °C"], ["Sonuç: 10 N", "SONUÇ: 10 W"], ["Sonuç: 4 J", "SONUÇ: -4 J"],
  ["Cevap: B", "ŞIK: C\nSONUÇ: YOK"], ["Sonuç: 5", "SONUÇ: 8 N"], ["Sonuç: 0", "SONUÇ: 5"], ["Sonuç: 1.500 m", "SONUÇ: 2 km"],
  ["Sonuç: (3, 5)", "SONUÇ: (3, 7)"], ["Sonuç: (3, 5)", "SONUÇ: (5, 3)"], ["Sonuç: 45°", "SONUÇ: π/3"]
];
for (const [a, b] of different) { const r = C.compare(a, b, ""); assert.equal(r.state, "different", a + " | " + b + " → " + JSON.stringify(r)); assert.ok(r.local && r.cloud); }
const none = [
  ["Newton'un ikinci yasasını kullan.", "SONUÇ: 10 N", "local"], ["Bu durum 2. yasa ile açıklanır.", "SONUÇ: 10 N", "local"], ["Sonuç: 10 N", "ŞIK: YOK\nSONUÇ: YOK", "cloud"], ["Sonuç: 10 N", "", "cloud"],
  ["Sonuç: 2x + 1", "SONUÇ: 3", "local"], ["Sonuç: 2", "SONUÇ: 2000 g", "units"], ["Sonuç: 5 N/foo", "SONUÇ: 7 N", "units"], ["Cevap: E = mc² bağıntısı", "SONUÇ: 3", "local"], ["Cevap: A noktasında durur", "ŞIK: B", "local"],
  // Okuyucunun hesaplamadığı yazımlar: "aynı" ya da "farklı" denmez
  ["Sonuç: log 2", "SONUÇ: 0,301", "local"], ["Sonuç: 5!", "SONUÇ: 120", "local"], ["Sonuç: 3 < x < 5", "SONUÇ: 4", "local"], ["Sonuç: 2 sin 30", "SONUÇ: 1", "local"], ["Sonuç: 1 1/2", "SONUÇ: 1,5", "local"],
  ["Sonuç: 2,3,5", "SONUÇ: 2; 3; 5", "local"], ["Sonuç: C(5,2)", "SONUÇ: 10", "local"], ["Sonuç: 5 ± 1", "SONUÇ: 5", "local"], ["Sonuç: 2x", "SONUÇ: 2", "local"],
  ["Sonuç: 120", "SONUÇ: 5!", "units"], ["Sonuç: 0,301", "SONUÇ: log 2", "units"], ["Sonuç: Hız 20 m/s, süre 5 s", "SONUÇ: 20 m/s", "units"]
];
for (const [a, b, why] of none) { const r = C.compare(a, b, ""); assert.equal(r.state, "none", a + " | " + b + " → " + JSON.stringify(r)); assert.equal(r.why, why, a); }
// Biri şık, diğeri sayı verdiğinde sorudaki seçenekten eşlenir
const Q = "Hız kaç m/s olur?\nA) 5 B) 8 C) 10 D) 12 E) 15";
assert.equal(C.compare("Cevap: C", "SONUÇ: 36 km/sa", "Hız kaçtır?\nA) 5 m/s\nB) 8 m/s\nC) 10 m/s\nD) 12 m/s\nE) 15 m/s").state, "same");
assert.equal(C.compare("Sonuç: 10 m/s", "ŞIK: C\nSONUÇ: YOK", Q).state, "same");
assert.equal(C.compare("Sonuç: 12 m/s", "ŞIK: C\nSONUÇ: YOK", Q).state, "different");
assert.equal(C.compare("Sonuç: 3 × 10^8 m/s", "SONUÇ: 5 m/s", "").local, "3 × 10⁸ m/s");

/* ---------- Kapalı / internet yok: istek gitmez ---------- */
const ask = (extra) => { sent = []; return C.run({ question: "Araç 100 m yolu 10 s'de alıyor. Hızı nedir?", answer: "Sonuç: 36 km/sa", ...extra }); };
reply = async () => ({ text: "ŞIK: YOK\nSONUÇ: 10 m/s" });
assert.equal(C.enabled(), false, "varsayılan kapalı");
assert.equal(await ask(), null); assert.equal(sent.length, 0);
prefs.aiCapraz = "true"; assert.equal(await ask(), null, "yalnız açık onay sayılır"); assert.equal(sent.length, 0);
prefs.aiCapraz = true; navigator.onLine = false;
assert.equal(await ask(), null); assert.equal(sent.length, 0);
navigator.onLine = true;

/* ---------- Açık: aynı, farklı, zaman aşımı, hata ---------- */
assert.equal((await ask()).state, "same", "36 km/sa = 10 m/s"); assert.equal(sent.length, 1);
reply = async () => ({ text: "SONUÇ: 12 m/s" });
assert.deepEqual(JSON.parse(JSON.stringify(await ask())), { state: "different", local: "36 km/sa", cloud: "12 m/s" });
let aborted = false;
reply = (o) => new Promise(() => { o.signal.addEventListener("abort", () => { aborted = true; }); });
const t0 = Date.now(); assert.equal(await ask(), null, "süre dolunca sessizce vazgeçer"); assert.ok(Date.now() - t0 < 1500 && aborted, "istek de iptal edilir");
reply = async () => { throw new OllamaError("quota"); }; assert.equal(await ask(), null);
reply = async () => { prefs = {}; return { text: "SONUÇ: 10 m/s" }; }; assert.equal(await ask(), null, "beklerken kapatıldı"); prefs = { aiCapraz: true };
reply = async () => ({ text: "SONUÇ: 10 m/s" });
for (const [extra, why] of [[{ hidden: true }, "hidden"], [{ answer: "Önce kuvvetleri çiz." }, "local"], [{ image: "data:image/jpeg;base64,X" }, "photo"]]) {
  assert.equal((await ask(extra)).why, why); assert.equal(sent.length, 0, "gereksiz soru gönderilmez: " + why);
}
// Fotoğraf: yalnız ayrı izinle ve maskelenmiş kopya
prefs.aiCaprazFoto = true;
assert.equal((await ask({ image: "data:image/jpeg;base64,HAM" })).state, "same"); assert.equal(sent[0].messages[1].images[0], "TEMIZ");
photoOut = undefined; assert.equal((await ask({ image: "data:image/jpeg;base64,HAM" })).why, "unsafe"); assert.equal(sent.length, 0);
delete prefs.aiCaprazFoto;

/* ---------- Kişisel bilgi ---------- */
Object.assign(prefs, { userName: "zeynep Kara", vbName: "Zeyno", clsAlias: "zk-1042", syncCode: "ABCD2345EFGH" });
await ask({ question: "Adım Soyadım: Zeynep Kara\nOkulum: Örnek Anadolu Lisesi\nzeynep@example.com 0532 111 22 33\nZeynep 10 m koşuyor, Zeyno (zk-1042) 5 m. Kod ABCD-2345-EFGH, sınıf " + "a1".repeat(16) + ". Hız kaç?" });
const body = JSON.stringify(sent[0].messages);
assert.equal(sent.length, 1);
assert.doesNotMatch(body, /zeyn|kara|örnek|lisesi|@|0532|1042|ABCD|a1a1/i, body);
assert.match(body, /10 m koşuyor/);
assert.equal(sent[0].messages.length, 2, "geçmiş ve yerel cevap gönderilmez"); assert.doesNotMatch(body, /36 km/);

/* ---------- Görünüm ---------- */
const out = (r, busy) => C.html(r, busy);
assert.match(out({ state: "same", local: "1", cloud: "1" }), /İki model aynı sonucu buldu/);
const diff = out({ state: "different", local: "<b>9", cloud: "8 N" });
assert.match(diff, /Modeller farklı sonuç buldu: dikkatli ol/); assert.match(diff, /&lt;b&gt;9/); assert.match(diff, /8 N/); assert.match(diff, /Hangisinin doğru olduğu bilinmiyor/);
assert.match(out({ state: "none", why: "local" }), /Karşılaştırılamadı/);
assert.equal(out(null), ""); assert.equal(out(undefined), ""); assert.equal(out({ state: "constructor" }), "");
for (const lang of ["en", "de"]) { App.i18n.lang = lang; for (const r of [{ state: "same" }, { state: "different" }, { state: "none", why: "photo" }]) assert.doesNotMatch(out(r), /[ışğİ]|undefined/); assert.doesNotMatch(C.settingsHtml(), /[ışğİ]|undefined/); }
App.i18n.lang = "tr"; assert.match(C.settingsHtml(), /Çapraz kontrol \(internet gerekir\)/);
assert.equal(fetches, 0);
console.log("CROSS_CHECK_OK", same.length + different.length + none.length, "karşılaştırma");
