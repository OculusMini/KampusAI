// audit-label-check — denetim etiketi: rapordaki kontrol örnekleri gerçek kural motoru ve App.ai.run üzerinden
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let outputs = [], calls = 0;
const engine = (id, kind) => ({
  id, kind, name: id, device: kind === "local", configured: () => true, prepare: async () => {},
  config: () => ({ chatModel: id, direct: true }),
  chat: async (o) => {
    calls++;
    const text = outputs.shift();
    if (text instanceof Error) throw text;
    o.onDelta?.(text, text);
    return { text, model: id };
  }
});
const App = {
  prefs: { get: (key, fallback) => fallback }, utils: { esc }, icon: (n) => '<svg data-icon="' + n + '"></svg>',
  i18n: { lang: "tr", locale: "tr-TR", pick: (tr, en, de) => (App.i18n.lang === "tr" ? tr : App.i18n.lang === "de" ? de || en : en) },
  engine: { engines: {}, fallbackFor: async () => null, selectionVersion: () => 1, resolve: async () => App.current, AIError: class extends Error { constructor(code) { super(code); this.code = code; } } }
};
const context = vm.createContext({ App, Date, Intl, setTimeout, clearTimeout, AbortController, performance });
for (const f of ["js/ai/logic-audit.js", "js/ai/scientific-audit.js", "js/ai/audit-label.js", "js/data/science-references.js", "js/ai/calc.js", "js/ai/pipeline.js"]) vm.runInContext(fs.readFileSync(f, "utf8"), context, { filename: f });
const label = App.auditLabel;

async function ask(replies, extra) {
  outputs = replies.slice(); calls = 0;
  const res = await App.ai.run({ text: "Soruyu çöz", ...extra });
  const tag = JSON.parse(JSON.stringify(label.compact(res.audit)));      // IndexedDB'ye yazılan biçim
  return { res, tag, html: label.html(tag, extra), why: label.reason(tag, extra?.socratic) };
}

// Aynı cevaplar yerel ve bulut modelde aynı etiketi verir
for (const kind of ["cloud", "local"]) {
  App.current = engine(kind + "-model", kind);

  let r = await ask(["12 − 4 = 9 N", "12 − 4 = 8 N"]);
  assert.equal(r.tag.state, "fixed"); assert.equal(calls, 2);
  assert.equal(r.why, "12 − 4 = 9 N ifadesinde sol taraf 8 bulundu");
  assert.match(r.html, /<b>Düzeltildi<\/b>/); assert.match(r.html, /İlk taslak \(gösterilmedi\)/); assert.match(r.html, /<b>12 − 4 = 8 N<\/b> <small>geçti/);

  r = await ask(["36 km/sa = 10 m/s"]);
  assert.equal(r.tag.state, "checked"); assert.equal(calls, 1);
  assert.match(r.html, /<b>Hesap denetlendi<\/b>/); assert.match(r.html, /<b>36 km\/sa = 10 m\/s<\/b> <small>geçti/);

  r = await ask(["36 km/sa = 12 m/s", "36 km/sa = 10 m/s"]);
  assert.equal(r.tag.state, "fixed");
  assert.equal(r.why, "36 km/sa = 12 m/s ifadesinde sol taraf 10 m/s bulundu");
  r = await ask(["36 km/sa = 12 m/s", "36 km/sa = 12 m/s"]);
  assert.equal(r.tag.state, "hidden"); assert(!r.res.text.includes("12 m/s"));

  r = await ask(["m = −2 kg", "m = −3 kg"]);
  assert.equal(r.tag.state, "hidden"); assert.equal(calls, 2);
  assert.equal(r.why, "m = −3 kg yazılmış; bu büyüklük negatif olamaz");
  assert.match(r.html, /<b>Gizlendi<\/b>/); assert.match(r.html, /düzeltmeden sonra da sürdüğü için taslak gösterilmedi/);

  r = await ask(["m = −2 kg", new Error("bağlantı koptu")]);
  assert.equal(r.tag.state, "hidden"); assert.match(r.html, /Düzeltilmiş bir cevap alınamadığı için/);

  r = await ask(["Önce kuvvetleri çiz, sonra Newton'un ikinci yasasını (F = m·a) seç."]);
  assert.equal(r.tag.state, "outside");
  assert.equal(r.why, "Bu cevabın sayısal kısmı denetlenemedi");
  assert.match(r.html, /doğru ya da yanlış olduğunu göstermez/);
  assert.doesNotMatch(r.html, /geçti|çelişki|<li/);

  // Düzeltme çelişkili ifadeyi tümüyle çıkardıysa "geçti" denmez
  r = await ask(["2 + 3 = 6", "Toplamı kendin yapmayı dene."]);
  assert.equal(r.tag.state, "fixed"); assert.match(r.why, /sol taraf 5 bulundu; yeni cevapta denetlenecek ifade yok/);
}

// Raporda sayılan diğer kurallar: temel sabitler, n = m/M, birim türü
let r = await ask(["c = 2*10^8 m/s", "c = 3*10^8 m/s"]);
assert.equal(r.tag.state, "fixed"); assert.match(r.why, /^c = 2 × 10⁸ m\/s yazılmış; ışık hızı/);
r = await ask(["m = 18 g, M = 18 g/mol, n = 2 mol", "m = 18 g, M = 18 g/mol, n = 1 mol"]);
assert.equal(r.why, "n = m/M bağıntısı 1 mol veriyor, cevapta 2 mol yazıyor");
r = await ask(["5 kg = 5 N", "5 kg = 5 N"]);
assert.equal(r.tag.state, "hidden"); assert.match(r.why, /farklı büyüklükleri ölçüyor/);

// İpucu modunda etiket doğru şıkkı ele vermez
const choices = "Net kuvveti bul.\nA) 12 N\nB) 21 N\nC) 24 N\nD) 30 N", wrong = "12+9=21 N\nSonuç: 21 N\nDoğru cevap: C";
r = await ask([wrong, "12+9=21 N\nSonuç: 21 N\nDoğru cevap: B"], { text: choices });
assert.equal(r.why, "Çözüm B şıkkına uyuyor, cevapta C seçilmiş");
r = await ask([wrong, "Önce kuvvetleri topla."], { text: choices, socratic: true });
assert.equal(r.tag.state, "hidden"); assert.doesNotMatch(r.html, /B şıkkı/);

// Modelsiz (internetsiz) yanıtlar aynı motordan geçer
App.engine.resolve = async () => { throw new Error("model çağrılmamalı"); };
r = await ask([], { text: "12 - 4" });
assert.equal(r.res.engine, "calculator"); assert.equal(r.tag.state, "checked"); assert.match(r.html, /<b>12 − 4 = 8<\/b>/);
r = await ask([], { text: "10/3" }); assert.equal(r.tag.state, "checked");
r = await ask([], { text: "Merhaba" }); assert.equal(r.tag.state, "outside");
App.engine.resolve = async () => App.current;

// Durum yalnız renkle verilmez: her durumun kendi metni ve simgesi vardır
const shown = ["checked", "fixed", "outside", "hidden"].map((state) => label.html({ state, count: 1, first: [], last: [{ rule: "arithmetic", ok: true, text: "1 + 1 = 2" }] }));
assert.equal(new Set(shown.map((h) => /data-icon="(\w+)"/.exec(h)[1])).size, 4);
assert.equal(new Set(shown.map((h) => /<\/span><b>([^<]+)<\/b>/.exec(h)[1])).size, 4);
assert(shown.every((h) => h.includes("Denetim etiketi:")));

// İngilizce ve Almanca
const saved = { state: "fixed", repaired: true, count: 1, first: [{ rule: "arithmetic", ok: false, text: "12 - 4 = 9 N", expected: 8, given: 9 }], last: [{ rule: "arithmetic", ok: true, text: "12 - 4 = 8 N" }] };
App.i18n.lang = "en"; App.i18n.locale = "en-US"; assert.match(label.html(saved), /Corrected.*In 12 − 4 = 9 N the left side is 8/s);
App.i18n.lang = "de"; App.i18n.locale = "de-DE"; assert.match(label.html(saved), /Korrigiert.*In 12 − 4 = 9 N ergibt die linke Seite 8/s);
App.i18n.lang = "tr"; App.i18n.locale = "tr-TR";

// Eski sohbetlerde etiket yok; yedekten gelen bozuk kayıt sayfaya kod sokamaz
for (const old of [undefined, null, {}, { state: "constructor" }]) assert.equal(label.html(old), "");
assert.doesNotMatch(label.html({ state: "checked", count: "x", last: [{ rule: "arithmetic", ok: true, text: "<img src=x onerror=1>" }, null, 3] }), /<img/);
assert.equal(label.withoutNote("Sonuç 8.\n\n*Denetim: 1 kapsam içi kontrol; diğer iddialar doğrulanmış sayılmaz.*\nKural kaynakları: x"), "Sonuç 8.\n\nKural kaynakları: x");

console.log("Denetim etiketi: rapor örnekleri, yerel/bulut/modelsiz yol, üç dil, ipucu modu ve bozuk kayıt denetimi geçti.");
