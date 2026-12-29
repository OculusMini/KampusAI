/* Yapay zekâ doğruluk ölçümü (çıkmış ÖSYM soruları). Tek komut:  npm run olcum
   Gerçek uygulamayı görünmeyen bir tarayıcıda açar, soruları asistanın kendi App.ai.run yolundan sorar.
   Sorular ve sonuçlar yalnız egitim/veri/yks/olcum/ altındadır (.gitignore içinde). Ayrıntı: README.md */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { uiHarness } from "../ui-harness.mjs";
import { DERSLER, TIPLER, DURUMLAR, sikOku, sonucBul } from "./puan.mjs";
import { modelBul, modelAc, bellekIzle, donanim, yuk } from "./model.mjs";
import { elleYaz } from "./elle.mjs";
import { raporla } from "./rapor.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const FOTO_SORUSU = "Fotoğraftaki soruyu çöz.";
const { values: a } = parseArgs({ options: {
  model: { type: "string", default: "yerel" }, bilgisayar: { type: "string", default: "" }, adet: { type: "string", default: "" },
  llama: { type: "string" }, gguf: { type: "string" }, mmproj: { type: "string" }, adres: { type: "string" },
  veri: { type: "string", default: path.join(REPO, "egitim/veri/yks/olcum") },
  "bulut-onay": { type: "boolean", default: false }, bastan: { type: "boolean", default: false }, "yalniz-rapor": { type: "boolean", default: false }
} });
const KOK = path.resolve(a.veri);
const dur = (m) => { console.error("\n" + m); process.exit(1); };

export function soruOku(kok) {
  const dosya = path.join(kok, "sorular.jsonl");
  if (!fs.existsSync(dosya)) dur("Soru dosyası yok: " + dosya + "\nÖnce README.md içindeki \"Soru seti\" adımını yap.");
  const s = fs.readFileSync(dosya, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  const gorulen = new Set();
  for (const k of s) {
    const eksik = ["kimlik", "yil", "ders", "konu", "tip", "dogru", "kaynak"].filter((x) => !k[x]);
    if (eksik.length || !DERSLER[k.ders] || !TIPLER[k.tip] || !/^[A-E]$/.test(k.dogru) || gorulen.has(k.kimlik)) dur("Hatalı soru kaydı: " + k.kimlik + " " + eksik.join(", "));
    if (k.tip === "metin" ? !k.metin : !fs.existsSync(path.join(kok, k.gorsel))) dur("Sorunun metni ya da görseli eksik: " + k.kimlik);
    gorulen.add(k.kimlik);
  }
  return s;
}

/** Yarıda kesilse bile dersler ve tipler dengeli ilerlesin; --adet küçük bir deneme seti seçer */
export function siraya(sorular, adet) {
  const grup = new Map();
  sorular.forEach((s) => { const g = s.ders + "/" + s.tip; if (!grup.has(g)) grup.set(g, []); grup.get(g).push(s); });
  const out = [], l = [...grup.values()].map((g) => [...g]);
  while (l.some((g) => g.length)) for (const g of l) if (g.length) out.push(g.shift());
  return adet ? out.slice(0, adet) : out;
}

async function olc(sorular) {
  const bulut = a.model === "bulut";
  if (!["yerel", "bulut"].includes(a.model)) dur("--model yerel ya da bulut olmalı.");
  if (bulut && !a["bulut-onay"]) dur("Bulut modeli soruları internetteki servise gönderir ve ücret ya da kota harcayabilir.\nİstiyorsan komutu --bulut-onay ile yeniden çalıştır.");
  const hw = donanim(), basYuk = yuk();
  const etiket = (a.bilgisayar || hw.islemci).replace(/[^\p{L}\p{N} ._-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 60) || "bilgisayar";
  const klasor = path.join(KOK, "sonuclar", etiket); fs.mkdirSync(klasor, { recursive: true });
  const dosya = path.join(klasor, a.model + ".jsonl"), bilgiDosya = path.join(klasor, a.model + ".bilgi.json");
  const set = crypto.createHash("sha256").update(fs.readFileSync(path.join(KOK, "sorular.jsonl"))).digest("hex").slice(0, 12);

  let motor = null, m = null;
  if (!bulut && !a.adres) m = modelBul({ llama: a.llama, gguf: a.gguf, mmproj: a.mmproj });
  const modelDosyasi = m ? path.basename(m.gguf).slice(0, 40) + " (" + fs.statSync(m.gguf).size + " bayt)" : a.adres ? "dışarıda açık sunucu" : "";

  if (a.bastan && fs.existsSync(dosya)) for (const f of [dosya, bilgiDosya]) if (fs.existsSync(f)) fs.renameSync(f, f + ".eski-" + Date.now());
  if (fs.existsSync(bilgiDosya)) {
    const b = JSON.parse(fs.readFileSync(bilgiDosya, "utf8"));
    if (b.soruSeti !== set || b.modelDosyasi !== modelDosyasi) dur("Bu bilgisayarın önceki ölçümü başka bir soru seti ya da modelle yapılmış.\nKarışmaması için --bastan ile yeniden başlat (eski sonuçlar silinmez, .eski adıyla saklanır).");
  }
  // Yarım kalan son satır (elektrik kesintisi vb.) atılır, o soru yeniden sorulur
  const onceki = fs.existsSync(dosya) ? fs.readFileSync(dosya, "utf8").split("\n").flatMap((l) => { try { return l.trim() ? [JSON.parse(l)] : []; } catch { return []; } }) : [];
  if (onceki.length) fs.writeFileSync(dosya, onceki.map((k) => JSON.stringify(k)).join("\n") + "\n");
  const bitmis = new Set(onceki.map((k) => k.kimlik)), kalan = sorular.filter((s) => !bitmis.has(s.kimlik));
  console.log(`${etiket} · ${a.model} · ${sorular.length} soru, ${sorular.length - kalan.length} tanesi önceden ölçülmüş`);
  if (!kalan.length) return;

  const ui = await uiHarness();
  let izle = null, kesildi = false;
  const kes = () => { if (kesildi) process.exit(1); kesildi = true; console.log("\nDuruyor: bu sorudan sonra rapor yazılacak. Aynı komut kaldığı yerden sürer."); };
  process.on("SIGINT", kes);
  try {
    if (!bulut) {
      if (a.adres) { if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(a.adres)) dur("--adres http://127.0.0.1:PORT biçiminde olmalı."); motor = { adres: a.adres, kapat() {}, bittiMi: () => false }; }
      else { console.log("Model açılıyor (" + m.kaynak + ")…"); motor = await modelAc(m, path.join(klasor, "motor-gunlugu.txt")); izle = bellekIzle(motor.pid); }
    }
    const { page, context } = await ui.device();      // uiHarness yalnız 127.0.0.1'e izin verir: yerel ölçümde hiçbir soru dışarı çıkmaz
    if (bulut) await context.route((u) => u.protocol === "https:", (r) => r.continue());
    const sayfa = await page.evaluate(({ bulut, adres }) => {
      const P = App.prefs;
      P.set("aiWeb", false); P.set("aiHesap", false); P.set("aiMode", bulut ? "cloud" : "local");
      if (!bulut) App.engine.device.set({ asama: "hazir", kurulu: true, adresler: { sohbet: adres } });
      return { surum: App.version || (App.config && App.config.version) || "", dil: App.i18n.lang, denetim: !!App.scientificAudit };
    }, { bulut, adres: motor && motor.adres });
    if (sayfa.dil !== "tr") await page.evaluate(() => App.i18n.setLang("tr"));
    if (!sayfa.denetim) throw new Error("Kural motoru yüklenmedi.");

    const bilgi = { bilgisayar: etiket, model: a.model, modelDosyasi, modelKaynagi: m ? m.kaynak : "", soruSeti: set, uygulamaSurumu: JSON.parse(fs.readFileSync(path.join(REPO, "package.json"), "utf8")).version, ...hw };
    const eskiBilgi = fs.existsSync(bilgiDosya) ? JSON.parse(fs.readFileSync(bilgiDosya, "utf8")) : {};
    bilgi.olcumler = [...(eskiBilgi.olcumler || []), { basladi: new Date().toISOString(), ...basYuk }];
    fs.writeFileSync(bilgiDosya, JSON.stringify(bilgi, null, 2));

    let ustUste = 0, sonBas = 0;
    for (const [i, s] of kalan.entries()) {
      if (kesildi) break;
      if (motor && motor.bittiMi()) throw new Error("Model motoru kapandı. Günlük: " + path.join(klasor, "motor-gunlugu.txt"));
      // Sunucu cihaz başına dakikada 10 istek kabul eder; bir soru düzeltmeyle birlikte 2 istek olabilir
      const bekle = bulut ? sonBas + 13000 - Date.now() : 0;
      if (bekle > 0) await new Promise((r) => setTimeout(r, bekle));
      sonBas = Date.now();
      if (izle) await izle.al();      // önceki sorunun tepe değerini sıfırla
      const r = await page.evaluate(async ({ metin, gorsel }) => {
        let image = null;
        if (gorsel) {                 // uygulamadaki fotoğraf ekleme yolu: küçültme + JPEG
          const bin = Uint8Array.from(atob(gorsel), (c) => c.charCodeAt(0));
          image = await App.vision.prepare(new File([bin], "soru.png", { type: "image/png" }));
        }
        const motor = await App.engine.resolve(), asil = motor.chat, bas = performance.now();
        let ilk = null, ad = "";
        motor.chat = async function (o) { const c = await asil.call(this, o); if (ilk === null) { ilk = performance.now() - bas; ad = c.model || o.model; } return c; };
        try {
          const c = await App.ai.run({ text: metin, image, history: [], useData: false, auditStudy: true });
          return { ilkMetin: c.auditStudy.raw, sonMetin: c.auditStudy.final, okunan: c.transcription || "", durum: App.auditLabel.compact(c.audit).state, gizlendi: !!c.audit.blocked,
            kurallar: c.audit.before.issues.map((x) => x.rule), ilkMs: Math.round(ilk), toplamMs: Math.round(performance.now() - bas), modelAdi: ad };
        } catch (e) { return { hata: (e && e.code) || "hata", ayrinti: String((e && e.message) || e).slice(0, 200), toplamMs: Math.round(performance.now() - bas) }; }
        finally { motor.chat = asil; }
      }, { metin: s.tip === "metin" ? s.metin : FOTO_SORUSU, gorsel: s.tip === "fotograf" ? fs.readFileSync(path.join(KOK, s.gorsel)).toString("base64") : "" });
      const tepe = izle ? await izle.al() : null;

      // Bağlantı, kota ya da anahtar sorunu modelin yanlışı değildir: kaydedilmez, soru sonra yeniden sorulur
      if (r.hata && r.hata !== "timeout") {
        console.log(`  ${s.kimlik}: ölçülemedi (${r.hata}) ${r.ayrinti}`);
        if (++ustUste >= 3) throw new Error("Art arda 3 soru ölçülemedi; durduruldu. Sorun giderilince aynı komutu yeniden çalıştır.");
        continue;
      }
      ustUste = 0;
      const ilkSik = sikOku(r.ilkMetin), sonSik = r.gizlendi ? "" : sikOku(r.sonMetin);
      const k = { kimlik: s.kimlik, bilgisayar: etiket, model: a.model, modelAdi: r.modelAdi || "", ilkSik, sonSik,
        ilkSonuc: sonucBul({ sik: ilkSik, dogru: s.dogru }), sonSonuc: sonucBul({ sik: sonSik, dogru: s.dogru, gizlendi: r.gizlendi }),
        durum: r.durum ? DURUMLAR[r.durum] : "", kurallar: r.kurallar || [], ilkCevapMs: r.ilkMs ?? null, toplamMs: r.toplamMs, bellekMB: tepe,
        hata: r.hata || "", ilkMetin: r.ilkMetin || "", sonMetin: r.sonMetin || "", okunan: r.okunan || "", zaman: new Date().toISOString() };
      fs.appendFileSync(dosya, JSON.stringify(k) + "\n");
      console.log(`  ${String(bitmis.size + i + 1).padStart(3)}/${sorular.length} ${s.kimlik.padEnd(16)} ${TIPLER[s.tip].padEnd(8)} ilk: ${k.ilkSonuc.padEnd(6)} → ${k.sonSonuc.padEnd(8)} (${k.durum || k.hata}) ${(k.toplamMs / 1000).toFixed(1)} sn`);
    }
  } finally {
    process.off("SIGINT", kes);
    if (izle) await izle.dur();
    if (motor) motor.kapat();
    await ui.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const hepsi = soruOku(KOK), adet = a.adet ? Number(a.adet) : 0;
  if (a.adet && !(Number.isInteger(adet) && adet > 0)) dur("--adet pozitif bir tam sayı olmalı.");
  const e = elleYaz(hepsi, KOK);
  let hata = null;
  if (!a["yalniz-rapor"]) try { await olc(siraya(hepsi, adet)); } catch (x) { hata = x; }
  const r = await raporla(hepsi, KOK);
  console.log("\n" + r.metin + "\nTablolar ve grafikler: " + r.klasor + "\nElle karşılaştırma: " + e.sayfa + "  →  " + e.sablon);
  if (hata) dur("Ölçüm tamamlanmadı: " + hata.message);
}
