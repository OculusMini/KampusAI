/* Bütün bilgisayarların ve modellerin sonuçlarını birleştirir: iki CSV tablo, iki PNG grafik. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { DERSLER, TIPLER, ozet, csvYaz } from "./puan.mjs";
import { elleOku } from "./elle.mjs";

const AD = { yerel: "Qwen3.5-4B (cihazda)", bulut: "Bulut modeli" };
const modelAdi = (k) => k.model === "bulut" && k.modelAdi ? "Bulut: " + k.modelAdi : AD[k.model] || k.model;

export function sonucTopla(sorular, kok) {
  const harita = new Map(sorular.map((s) => [s.kimlik, s])), kayitlar = [], bilgiler = [];
  const kok2 = path.join(kok, "sonuclar");
  for (const pc of fs.existsSync(kok2) ? fs.readdirSync(kok2).sort() : []) for (const f of fs.readdirSync(path.join(kok2, pc)).filter((x) => x.endsWith(".jsonl")).sort()) {
    const bf = path.join(kok2, pc, f.replace(/\.jsonl$/, ".bilgi.json")), bilgi = fs.existsSync(bf) ? JSON.parse(fs.readFileSync(bf, "utf8")) : {};
    bilgiler.push(bilgi);
    for (const l of fs.readFileSync(path.join(kok2, pc, f), "utf8").split("\n").filter((x) => x.trim())) {
      const k = JSON.parse(l);
      if (harita.has(k.kimlik)) kayitlar.push({ ...k, bilgisayar: pc, bilgi });      // klasör adı esas: iki bilgisayarın dosyası karışmaz
    }
  }
  const elle = path.join(kok, "elle/cevaplar.csv");
  if (fs.existsSync(elle)) kayitlar.push(...elleOku(fs.readFileSync(elle, "utf8"), sorular).map((k) => ({ ...k, bilgi: {} })));
  return { kayitlar: kayitlar.map((k) => ({ ...k, soru: harita.get(k.kimlik) })), bilgiler };
}

/** Kayıtlar → ölçüm (model + bilgisayar) grupları */
export function gruplar(kayitlar) {
  const g = new Map();
  for (const k of kayitlar) { const ad = modelAdi(k) + "|" + k.bilgisayar; if (!g.has(ad)) g.set(ad, []); g.get(ad).push(k); }
  return [...g].map(([ad, liste]) => ({ model: ad.split("|")[0], bilgisayar: ad.split("|")[1], liste }));
}

/* ---------- Grafik ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const yaz = (v) => "%" + String(Math.round(v));
/** Yatay çubuklar; her ölçüm ayrı panel. seri: [{ad, renk}], satir: [{ad, degerler:[{y, n}|null]}] */
function svg({ baslik, alt, seri, paneller, not }) {
  const W = 1200, sol = 250, sag = 90, en = W - sol - sag, satirY = 62, bas = 150;
  let y = bas, g = "";
  for (const p of paneller) {
    g += `<text x="40" y="${y + 6}" class="panel">${esc(p.ad)}</text>`; y += 26;
    const ust = y, boy = p.satirlar.length * satirY;
    for (const t of [0, 25, 50, 75, 100]) {
      const x = sol + (en * t) / 100;
      g += `<line x1="${x}" x2="${x}" y1="${ust}" y2="${ust + boy}" stroke="${t ? "#e6e6e6" : "#9a9a9a"}"/><text x="${x}" y="${ust + boy + 24}" class="eksen" text-anchor="middle">%${t}</text>`;
    }
    for (const s of p.satirlar) {
      const kalin = s.toplam ? ' font-weight="700"' : "";
      g += `<text x="${sol - 14}" y="${y + satirY / 2 - 3}" text-anchor="end" class="satir"${kalin}>${esc(s.ad)}</text><text x="${sol - 14}" y="${y + satirY / 2 + 17}" text-anchor="end" class="eksen">${esc(s.n)}</text>`;
      s.degerler.forEach((d, i) => {
        const h = 20, by = y + satirY / 2 - h - 1 + i * (h + 2);
        if (!d) { g += `<text x="${sol + 8}" y="${by + 15}" class="eksen">soru yok</text>`; return; }
        const w = (en * d) / 100, r = Math.min(4, w);
        if (w > 0) g += `<path d="M${sol} ${by}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - r}z" fill="${seri[i].renk}"/>`;
        g += `<text x="${sol + w + 8}" y="${by + 15.5}" class="deger">${yaz(d)}</text>`;
      });
      y += satirY;
    }
    y += 62;
  }
  const lejant = seri.map((s, i) => `<rect x="${40 + i * 270}" y="100" width="16" height="16" rx="3" fill="${s.renk}"/><text x="${64 + i * 270}" y="114" class="satir">${esc(s.ad)}</text>`).join("");
  const H = y + 24;
  return { W, H, kod: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:"Segoe UI",system-ui,Arial,sans-serif;fill:#191919}.baslik{font-size:28px;font-weight:700}.alt,.not{font-size:16px;fill:#555}.panel{font-size:19px;font-weight:600}.satir{font-size:17px}.eksen{font-size:14px;fill:#666}.deger{font-size:16px;font-weight:600}</style><rect width="100%" height="100%" fill="#fff"/><text x="40" y="46" class="baslik">${esc(baslik)}</text><text x="40" y="76" class="alt">${esc(alt)}</text>${lejant}${g}<text x="40" y="${H - 18}" class="not">${esc(not)}</text></svg>` };
}

const dersSatir = (liste, f) => [...Object.entries(DERSLER).map(([d, ad]) => [ad, liste.filter((k) => k.soru.ders === d)]), ["Toplam", liste]]
  .filter(([, l]) => l.length).map(([ad, l]) => ({ ad, toplam: ad === "Toplam", ...f(l) }));
/** 0 ile "soru yok" karışmasın */
const deger = (l, alan) => (l.length ? ozet(l)[alan] : null);

export function grafikler(kayitlar) {
  const g = gruplar(kayitlar), ad = (x) => x.model + (x.bilgisayar === "elle" ? " (elle sorulan)" : " · " + x.bilgisayar), bol = (l, t) => l.filter((k) => k.soru.tip === t);
  const yillar = [...new Set(kayitlar.map((k) => k.soru.yil))].sort().join(", ");
  const kaynak = "Kaynak: ÖSYM çıkmış YKS soruları (" + yillar + "). Boş ve gizlenen cevaplar doğru sayılmaz.";
  const cikti = {};
  if (g.length) cikti["grafik-dogruluk"] = svg({ baslik: "Doğru cevap oranı: metin ve fotoğraflı sorular", alt: "Öğrenciye gösterilen son cevap, derslere göre",
    seri: [{ ad: "Metin sorusu", renk: "#257de0" }, { ad: "Fotoğraflı soru", renk: "#f47230" }], not: kaynak,
    paneller: g.map((x) => ({ ad: ad(x), satirlar: dersSatir(x.liste, (l) => ({ n: bol(l, "metin").length + " metin, " + bol(l, "fotograf").length + " fotoğraf",
      degerler: ["metin", "fotograf"].map((t) => sifir(deger(bol(l, t), "sonYuzde"))) })) })) });
  const m = g.filter((x) => x.liste.some((k) => k.durum));
  if (m.length) cikti["grafik-kural-motoru"] = svg({ baslik: "Kural motorundan önce ve sonra doğru cevap oranı", alt: "Aynı sorular: modelin ilk cevabı ve kural motorundan geçen cevap",
    seri: [{ ad: "Modelin ilk cevabı", renk: "#00b894" }, { ad: "Kural motorundan sonra", renk: "#6a4ce2" }], not: kaynak,
    paneller: m.map((x) => { const o = ozet(x.liste); return { ad: ad(x) + `: ${o.duzeltilen} düzeltildi, ${o.gizlenen} gizlendi, ${o.kapsamDisi} kapsam dışı`,
      satirlar: dersSatir(x.liste, (l) => ({ n: l.length + " soru", degerler: [sifir(deger(l, "ilkYuzde")), sifir(deger(l, "sonYuzde"))] })) }; }) });
  return cikti;
}
// svg() boş grubu null ile, %0'ı çok küçük bir sayıyla ayırır
const sifir = (v) => (v === 0 ? 1e-9 : v);

async function png(kodlar, klasor) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ headless: true, ...(process.platform === "win32" ? { channel: process.env.STUDY_BROWSER || "msedge" } : {}) });
  try {
    for (const [ad, s] of Object.entries(kodlar)) {
      const p = await b.newPage({ viewport: { width: s.W, height: s.H }, deviceScaleFactor: 2 });
      await p.setContent(`<body style="margin:0">${s.kod}</body>`);
      await p.screenshot({ path: path.join(klasor, ad + ".png") }); await p.close();
    }
  } finally { await b.close(); }
}

/* ---------- Tablolar ---------- */
export function tablolar(kayitlar) {
  const pc = (k) => [k.bilgi.islemci || "", k.bilgi.ramGB ?? "", k.bilgi.ekranKarti || ""];
  const soru = csvYaz(["kimlik", "yıl", "ders", "konu", "soru tipi", "doğru şık", "model", "bilgisayar", "ilk cevap", "ilk sonuç", "kural motoru", "son cevap", "son sonuç", "ilk cevap süresi (ms)", "toplam süre (ms)", "en yüksek bellek (MB)", "hata", "işlemci", "RAM (GB)", "ekran kartı", "kaynak"],
    kayitlar.map((k) => [k.kimlik, k.soru.yil, DERSLER[k.soru.ders], k.soru.konu, TIPLER[k.soru.tip], k.soru.dogru, modelAdi(k), k.bilgisayar, k.ilkSik, k.ilkSonuc, k.durum, k.sonSik, k.sonSonuc, k.ilkCevapMs, k.toplamMs, k.bellekMB, k.hata, ...pc(k), k.soru.kaynak]));
  const satir = [];
  for (const g of gruplar(kayitlar)) for (const [d, dAd] of [...Object.entries(DERSLER), ["", "Toplam"]]) for (const [t, tAd] of [...Object.entries(TIPLER), ["", "Hepsi"]]) {
    const l = g.liste.filter((k) => (!d || k.soru.ders === d) && (!t || k.soru.tip === t));
    if (!l.length) continue;
    const o = ozet(l);
    satir.push([g.model, g.bilgisayar, ...pc(l[0]), dAd, tAd, o.soru, o.ilkDogru, o.ilkYanlis, o.ilkBos, o.ilkYuzde, o.sonDogru, o.sonYanlis, o.sonBos, o.gizlenen, o.sonYuzde, o.gecti, o.duzeltilen, o.kapsamDisi, o.yanlistanDogruya, o.dogruyuKaybetti, o.yanlisiGizledi, o.hata, o.ortalamaMs, o.ortancaMs, o.enYuksekBellekMB]);
  }
  const oz = csvYaz(["model", "bilgisayar", "işlemci", "RAM (GB)", "ekran kartı", "ders", "soru tipi", "soru", "ilk doğru", "ilk yanlış", "ilk boş", "ilk doğruluk (%)", "son doğru", "son yanlış", "son boş", "gizlenen", "son doğruluk (%)", "geçti", "düzeltildi", "kapsam dışı", "motor yanlışı doğruya çevirdi", "motor doğruyu kaybetti", "motor yanlışı gizledi", "zaman aşımı", "ortalama süre (ms)", "ortanca süre (ms)", "en yüksek bellek (MB)"], satir);
  return { soru, ozet: oz };
}

function kaydet(dosya, metin) {
  try { fs.writeFileSync(dosya, metin); } catch (e) { if (["EBUSY", "EPERM"].includes(e.code)) throw new Error(path.basename(dosya) + " Excel'de açık; kapatıp yeniden dene."); throw e; }
}

export async function raporla(sorular, kok) {
  const klasor = path.join(kok, "rapor"); fs.mkdirSync(klasor, { recursive: true });
  const { kayitlar } = sonucTopla(sorular, kok);
  if (!kayitlar.length) return { klasor, metin: "Henüz sonuç yok." };
  const t = tablolar(kayitlar);
  kaydet(path.join(klasor, "soru-sonuclari.csv"), t.soru); kaydet(path.join(klasor, "ozet.csv"), t.ozet);
  await png(grafikler(kayitlar), klasor);
  const metin = gruplar(kayitlar).map((g) => { const o = ozet(g.liste), y = (t2) => { const x = ozet(g.liste.filter((k) => k.soru.tip === t2)); return `${x.sonDogru}/${x.soru}`; };
    return `${g.model} · ${g.bilgisayar}: ilk cevap ${o.ilkDogru}/${o.soru}, son cevap ${o.sonDogru}/${o.soru} (metin ${y("metin")}, fotoğraf ${y("fotograf")})`; }).join("\n");
  return { klasor, metin };
}
