/* ÖSYM ölçümünün puanlama testi. Gerçek ÖSYM sorusu içermez; örnekler yalnız biçim sınar. */
import assert from "node:assert/strict";
import { sikOku, sonucBul, hucreOku, ozet, csvYaz, csvOku } from "./osym-olcum/puan.mjs";
import { elleOku } from "./osym-olcum/elle.mjs";
import { tablolar, grafikler } from "./osym-olcum/rapor.mjs";

// Şıkkı okuma
for (const [metin, sik] of [
  ["Sonuç: 12 N\nDoğru cevap: C", "C"], ["**Doğru cevap: B**", "B"], ["Doğru cevap: (D)", "D"], ["Doğru Cevap : e", "E"],
  ["Doğru cevap: $\\boxed{\\text{A}}$", "A"], ["Yanıt B'dir.", "B"], ["Doğru cevap: C) Yalnız III", "C"], ["Bu yüzden D şıkkı doğrudur.", "D"], ["Correct answer: A", "A"], ["Çözüm uzun.\n**E)** 12", "E"],
  ["Doğru cevap: A\n\nTekrar bakınca hata yaptım.\nDoğru cevap: D", "D"],
  ["Doğru cevap: Eğer hız artarsa azalır", ""], ["Doğru cevap: Cu", ""], ["Doğru cevap: A veya B", ""], ["A şıkkı yanlış, B şıkkı da olabilir", ""], ["Emin değilim.", ""], ["", ""], [null, ""]
]) assert.equal(sikOku(metin), sik, "şık okuma: " + metin);

// Dört sonuç: doğru, yanlış, boş, gizlendi
assert.equal(sonucBul({ metin: "Doğru cevap: C", dogru: "C" }), "doğru");
assert.equal(sonucBul({ metin: "Doğru cevap: B", dogru: "C" }), "yanlış");
assert.equal(sonucBul({ metin: "Bu soruyu okuyamadım.", dogru: "C" }), "boş");
assert.equal(sonucBul({ metin: "", dogru: "C" }), "boş");
assert.equal(sonucBul({ metin: "Doğru cevap: C", dogru: "C", gizlendi: true }), "gizlendi", "gizlenen doğru cevap doğru sayılmaz");
assert.equal(sonucBul({ sik: "", dogru: "C", gizlendi: true }), "gizlendi", "gizlenen cevap boş sayılmaz");
assert.throws(() => sonucBul({ metin: "Doğru cevap: C", dogru: "" }), /Doğru şık/);

// Elle doldurulan hücre: boş hücre "sorulmadı", "boş" yazısı "cevap yok"
assert.equal(hucreOku(""), null); assert.equal(hucreOku("boş"), ""); assert.equal(hucreOku("-"), ""); assert.equal(hucreOku(" c) "), "C"); assert.equal(hucreOku("Doğru cevap: D"), "D");
assert.throws(() => hucreOku("AB"), /Okunamayan/);

// Özet: her sonuç ayrı sayılır, payda bütün sorulardır
const k = (ilkSonuc, sonSonuc, durum, ek = {}) => ({ ilkSonuc, sonSonuc, durum, toplamMs: 1000, bellekMB: 100, ...ek });
const o = ozet([k("doğru", "doğru", "geçti"), k("yanlış", "doğru", "düzeltildi", { toplamMs: 3000 }), k("doğru", "gizlendi", "gizlendi", { bellekMB: 900 }), k("yanlış", "gizlendi", "gizlendi"),
  k("yanlış", "yanlış", "kapsam dışı"), k("boş", "boş", "", { hata: "timeout", toplamMs: 120000 })]);
assert.deepEqual([o.soru, o.ilkDogru, o.ilkYanlis, o.ilkBos, o.sonDogru, o.sonYanlis, o.sonBos, o.gizlenen], [6, 2, 3, 1, 2, 1, 1, 2]);
assert.deepEqual([o.gecti, o.duzeltilen, o.kapsamDisi, o.yanlistanDogruya, o.dogruyuKaybetti, o.yanlisiGizledi, o.hata], [1, 1, 1, 1, 1, 1, 1]);
assert.equal(o.ilkYuzde, 33.3); assert.equal(o.enYuksekBellekMB, 900); assert.equal(o.ortalamaMs, 1400, "zaman aşımı süre ortalamasına girmez"); assert.equal(ozet([]).sonYuzde, null);

// CSV gidiş dönüş; Excel'in virgüllü ve noktalı virgüllü biçimleri
assert.deepEqual(csvOku(csvYaz(["a", "b"], [["x;y", 'tır"nak'], ["iki\nsatır", 1.5]])).satirlar, [{ a: "x;y", b: 'tır"nak' }, { a: "iki\nsatır", b: "1,5" }]);
assert.deepEqual(csvOku("a,b\r\n1,2\r\n").satirlar, [{ a: "1", b: "2" }]);
assert.ok(csvYaz(["a"], [["=1+1"]]).includes("'=1+1"), "formül çalışmaz");

// Elle karşılaştırma tablosu
const sorular = [["S1", "fizik", "metin", "A"], ["S2", "kimya", "fotograf", "B"], ["S3", "kimya", "metin", "C"]].map(([kimlik, ders, tip, dogru]) => ({ kimlik, ders, tip, dogru, konu: "Örnek", yil: 2026, kaynak: "örnek" }));
const elle = elleOku("kimlik;ders;konu;tip;ChatGPT;Gemini\nS1;;;;A;boş\nS2;;;;C;\nS3;;;;;C\n", sorular);
assert.deepEqual(elle.map((x) => [x.kimlik, x.model, x.sonSonuc]), [["S1", "ChatGPT", "doğru"], ["S1", "Gemini", "boş"], ["S2", "ChatGPT", "yanlış"], ["S3", "Gemini", "doğru"]]);
assert.throws(() => elleOku("kimlik;ChatGPT\nYOK;A\n", sorular), /olmayan kimlik/);
assert.throws(() => elleOku("kimlik;ChatGPT\nS1;A\nS1;B\n", sorular), /iki kez/);

// Tablo ve grafik: iki bilgisayar ayrı satır, elle sorulan modeller kural motoru grafiğinde yok
const pc = (ad) => sorular.map((soru) => ({ ...k("yanlış", "doğru", "düzeltildi"), kimlik: soru.kimlik, soru, model: "yerel", bilgisayar: ad, bilgi: { islemci: "CPU " + ad, ramGB: 16 } }));
const hepsi = [...pc("pc1"), ...pc("pc2"), ...elle.map((x) => ({ ...x, bilgi: {}, soru: sorular.find((s) => s.kimlik === x.kimlik) }))];
const t = csvOku(tablolar(hepsi).ozet).satirlar.filter((r) => r.ders === "Toplam" && r["soru tipi"] === "Hepsi");
assert.deepEqual(t.map((r) => r.bilgisayar), ["pc1", "pc2", "elle", "elle"]); assert.equal(t[0]["işlemci"], "CPU pc1"); assert.equal(t[0]["son doğruluk (%)"], "100"); assert.equal(t[0]["ilk doğruluk (%)"], "0");
const g = grafikler(hepsi);
assert.ok(g["grafik-dogruluk"].kod.includes("ChatGPT") && !g["grafik-kural-motoru"].kod.includes("ChatGPT"));
assert.ok(g["grafik-kural-motoru"].kod.includes("%0<"), "sıfır oranı \"soru yok\" gibi gösterilmez");
console.log("OSYM_OLCUM_OK");
