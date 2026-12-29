/* Puanlama: cevap metninden şıkkı okur, sonucu sınıflar, özet çıkarır. Dosyaya ve ağa dokunmaz.
   Test: tools/osym-olcum-check.mjs */

export const DERSLER = { fizik: "Fizik", kimya: "Kimya", matematik: "Matematik", biyoloji: "Biyoloji", turkce: "Türkçe" };
export const TIPLER = { metin: "Metin", fotograf: "Fotoğraf" };
/** audit-label.js durumları → rapordaki adlar */
export const DURUMLAR = { checked: "geçti", fixed: "düzeltildi", hidden: "gizlendi", outside: "kapsam dışı" };
export const SONUCLAR = ["doğru", "yanlış", "boş", "gizlendi"];

const SON = "(?![\\p{L}\\p{N}])";          // "Eğer" ya da "Cu" bir şık harfi sayılmasın
const BILDIRIM = new RegExp("(?:cevap|yanıt|seçenek|şık|answer)(?:\\s+(?:şıkkı|seçeneği))?\\s*(?:[:：=]\\s*|\\s+)[(\\[]?([A-E])" + SON +
  "(?:\\)|\\])?(\\s*(?:veya|ya da|ve|/|,)\\s*[(\\[]?[A-E]" + SON + ")?", "giu");
const SIK_ADI = new RegExp("(?<![\\p{L}\\p{N}])([A-E])\\)?\\s+(?:şıkkı|seçeneği)", "gu");
const TEK_HARF = new RegExp("^[(\\[]?([A-E])[)\\].]?" + "(?:\\s*$|[).]\\s)", "u");

function sade(metin) {
  return String(metin || "").normalize("NFC")
    .replace(/\\(?:boxed|text|mathrm|mathbf|textbf)\s*/g, "")
    .replace(/[*_`#${}>]/g, "").replace(/\u00a0/g, " ").trim();
}

/** Cevap metni → "A".."E"; şık yoksa ya da iki şık birden verildiyse "" */
export function sikOku(metin) {
  const duz = sade(metin);
  if (!duz) return "";
  const bildirim = [...duz.matchAll(BILDIRIM)].pop();      // model kendini düzeltirse son bildirim geçerli
  if (bildirim) return bildirim[2] ? "" : bildirim[1].toUpperCase();
  const adlar = [...duz.slice(-300).matchAll(SIK_ADI)].map((m) => m[1]);
  if (new Set(adlar).size === 1) return adlar[0];
  const son = duz.split(/\n+/).map((s) => s.trim()).filter(Boolean).pop() || "";
  const tek = son.match(TEK_HARF);
  return tek ? tek[1] : "";
}

/** Tek cevabın sonucu. gizlendi: kural motoru cevabı göstermedi. */
export function sonucBul({ metin = "", sik, dogru, gizlendi = false }) {
  if (!/^[A-E]$/.test(dogru || "")) throw new Error("Doğru şık A-E olmalı: " + dogru);
  if (gizlendi) return "gizlendi";
  const secilen = sik === undefined ? sikOku(metin) : sik;
  return !secilen ? "boş" : secilen === dogru ? "doğru" : "yanlış";
}

/** Elle doldurulan hücre → null (henüz sorulmadı) | "" (model cevap vermedi) | "A".."E" */
export function hucreOku(hucre) {
  const h = String(hucre ?? "").trim();
  if (!h) return null;
  if (/^(boş|bos|yok|-|–|x)$/iu.test(h)) return "";
  const harf = h.match(/^[(\s]*([A-Ea-e])\s*[).]?$/u);
  if (harf) return harf[1].toUpperCase();
  const okunan = sikOku(h);
  if (okunan) return okunan;
  throw new Error("Okunamayan cevap: \"" + h.slice(0, 40) + "\" (A-E ya da \"boş\" yazılmalı)");
}

const ort = (d) => (d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : null);
function ortanca(d) {
  if (!d.length) return null;
  const s = [...d].sort((a, b) => a - b), o = s.length >> 1;
  return Math.round(s.length % 2 ? s[o] : (s[o - 1] + s[o]) / 2);
}
export const yuzde = (pay, payda) => (payda ? Math.round((1000 * pay) / payda) / 10 : null);

/** Kayıt grubunun özeti. Payda her zaman gruptaki bütün sorulardır (boş ve gizlenen yanlış gibi puan almaz). */
export function ozet(kayitlar) {
  const say = (alan, deger) => kayitlar.filter((k) => k[alan] === deger).length;
  const n = kayitlar.length, motor = kayitlar.some((k) => k.durum);
  const sureler = kayitlar.filter((k) => !k.hata && Number.isFinite(k.toplamMs)).map((k) => k.toplamMs);
  const bellek = kayitlar.map((k) => k.bellekMB).filter(Number.isFinite);
  return {
    soru: n,
    ilkDogru: say("ilkSonuc", "doğru"), ilkYanlis: say("ilkSonuc", "yanlış"), ilkBos: say("ilkSonuc", "boş"),
    ilkYuzde: yuzde(say("ilkSonuc", "doğru"), n),
    sonDogru: say("sonSonuc", "doğru"), sonYanlis: say("sonSonuc", "yanlış"), sonBos: say("sonSonuc", "boş"), gizlenen: say("sonSonuc", "gizlendi"),
    sonYuzde: yuzde(say("sonSonuc", "doğru"), n),
    gecti: motor ? say("durum", "geçti") : null, duzeltilen: motor ? say("durum", "düzeltildi") : null, kapsamDisi: motor ? say("durum", "kapsam dışı") : null,
    // Kural motorunun kazandırdığı ve kaybettirdiği
    yanlistanDogruya: motor ? kayitlar.filter((k) => k.ilkSonuc !== "doğru" && k.sonSonuc === "doğru").length : null,
    dogruyuKaybetti: motor ? kayitlar.filter((k) => k.ilkSonuc === "doğru" && k.sonSonuc !== "doğru").length : null,
    yanlisiGizledi: motor ? kayitlar.filter((k) => k.ilkSonuc === "yanlış" && k.sonSonuc === "gizlendi").length : null,
    hata: kayitlar.filter((k) => k.hata).length,
    ortalamaMs: ort(sureler), ortancaMs: ortanca(sureler), enYuksekBellekMB: bellek.length ? Math.max(...bellek) : null
  };
}

/* ---------- CSV (Excel'in Türkçe sürümü ";" ister; okurken "," da kabul edilir) ---------- */
export function csvYaz(basliklar, satirlar) {
  const hucre = (v) => {
    if (v === null || v === undefined) return "";
    let s = typeof v === "number" ? String(v).replace(".", ",") : String(v);
    if (typeof v !== "number" && /^[=+\-@]/.test(s)) s = "'" + s;      // Excel formül sanmasın
    return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return "\ufeff" + [basliklar, ...satirlar].map((r) => r.map(hucre).join(";")).join("\r\n") + "\r\n";
}

export function csvOku(metin) {
  const s = String(metin).replace(/^\ufeff/, "").replace(/^sep=.*\r?\n/i, "");
  const ilk = s.split(/\r?\n/, 1)[0], ayrac = ["\t", ";", ","].find((a) => ilk.includes(a)) || ";";
  const satirlar = [[]];
  let h = "", tirnak = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i], son = satirlar[satirlar.length - 1];
    if (tirnak) {
      if (c !== '"') h += c; else if (s[i + 1] === '"') { h += '"'; i++; } else tirnak = false;
    } else if (c === '"' && !h) tirnak = true;
    else if (c === ayrac) { son.push(h); h = ""; }
    else if (c === "\n") { son.push(h); h = ""; satirlar.push([]); }
    else if (c !== "\r") h += c;
  }
  satirlar[satirlar.length - 1].push(h);
  const [bas, ...veri] = satirlar.filter((r) => r.some((x) => x.trim()));
  return { basliklar: (bas || []).map((b) => b.trim()), satirlar: veri.map((r) => Object.fromEntries((bas || []).map((b, i) => [b.trim(), (r[i] || "").trim()]))) };
}
