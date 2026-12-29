/* ChatGPT ve Gemini için elle karşılaştırma: kopyala-yapıştır soru sayfası ve boş cevap tablosu.
   API kullanılmaz, anahtar gerekmez. Dosyalar ÖSYM soruları içerir: yalnız yerelde kalır. */
import fs from "node:fs";
import path from "node:path";
import { DERSLER, TIPLER, csvYaz, csvOku, hucreOku, sonucBul } from "./puan.mjs";

export const SABIT = ["kimlik", "ders", "konu", "tip"];
export const YONERGE = "Aşağıdaki çoktan seçmeli soruyu çöz. En son satıra yalnızca \"Doğru cevap: X\" biçiminde tek bir şık yaz.";
export const FOTO_YONERGE = "Fotoğraftaki çoktan seçmeli soruyu çöz. En son satıra yalnızca \"Doğru cevap: X\" biçiminde tek bir şık yaz.";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function elleYaz(sorular, kok) {
  const klasor = path.join(kok, "elle"); fs.mkdirSync(klasor, { recursive: true });
  const kart = (s, i) => {
    const foto = s.tip === "fotograf";
    const img = foto ? "data:image/png;base64," + fs.readFileSync(path.join(kok, s.gorsel)).toString("base64") : "";
    return `<section id="${esc(s.kimlik)}"><h2>${i + 1}. ${esc(s.kimlik)} <small>${DERSLER[s.ders]} · ${esc(s.konu)} · ${TIPLER[s.tip]}</small></h2>` +
      `<p>${foto ? '<button data-g>1) Fotoğrafı kopyala</button> ' : ""}<button data-m>${foto ? "2) Yazıyı kopyala" : "Soruyu kopyala"}</button> <output></output></p>` +
      `<textarea readonly rows="${foto ? 2 : 9}">${esc(foto ? FOTO_YONERGE : YONERGE + "\n\n" + s.metin)}</textarea>` + (foto ? `<img alt="${esc(s.kimlik)}" src="${img}">` : "") + "</section>";
  };
  const html = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Elle karşılaştırma soruları</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:16px;color:#191919;background:#fff}section{border-top:1px solid #ccc;padding:16px 0}h2{font-size:18px;margin:0 0 8px}small{font-weight:400;color:#555}button{font:inherit;padding:8px 14px;min-height:44px;cursor:pointer}textarea{width:100%;box-sizing:border-box;font:14px/1.45 system-ui,sans-serif}img{max-width:100%;display:block;margin-top:8px;border:1px solid #ddd}output{color:#00663a}</style>
<h1>Elle karşılaştırma soruları (${sorular.length})</h1>
<ol><li>Her soru için <b>yeni sohbet</b> aç. Modelin adını ve sürümünü not al.</li><li>Düğmeyle kopyala, sohbete yapıştır, gönder.</li><li>Son satırdaki şıkkı <b>cevaplar.csv</b> dosyasında o modelin sütununa yaz (A-E). Model cevap vermediyse <b>boş</b> yaz; sormadığın soruyu boş bırak.</li></ol>
<p>Bu sayfadaki soruların telif hakkı ÖSYM'ye aittir. Dosyayı paylaşma, internete yükleme.</p>
${sorular.map(kart).join("\n")}
<script>document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const s=b.closest("section"),o=s.querySelector("output"),t=s.querySelector("textarea");try{if("g"in b.dataset){const blob=await(await fetch(s.querySelector("img").src)).blob();await navigator.clipboard.write([new ClipboardItem({"image/png":blob})])}else await navigator.clipboard.writeText(t.value);o.textContent="Kopyalandı"}catch(x){if("g"in b.dataset)o.textContent="Kopyalanamadı: fotoğrafa sağ tıklayıp Resmi kopyala de";else{t.select();document.execCommand("copy");o.textContent="Kopyalandı"}}});</script></html>`;
  fs.writeFileSync(path.join(klasor, "sorular.html"), html);
  const sablon = path.join(klasor, "cevaplar.csv");
  const yeni = !fs.existsSync(sablon);      // doldurulmuş tabloyu asla ezme
  if (yeni) fs.writeFileSync(sablon, csvYaz([...SABIT, "ChatGPT", "Gemini"], sorular.map((s) => [s.kimlik, DERSLER[s.ders], s.konu, TIPLER[s.tip], "", ""])));
  return { sayfa: path.join(klasor, "sorular.html"), sablon, yeni };
}

/** Doldurulmuş tablo → puanlı kayıtlar. Boş hücreler "sorulmadı" sayılır ve ölçüme girmez. */
export function elleOku(metin, sorular) {
  const { basliklar, satirlar } = csvOku(metin), harita = new Map(sorular.map((s) => [s.kimlik, s]));
  if (!basliklar.includes("kimlik")) throw new Error("cevaplar.csv içinde \"kimlik\" sütunu yok.");
  const out = [], gorulen = new Set();
  for (const r of satirlar) {
    const s = harita.get(r.kimlik);
    if (!s) throw new Error("cevaplar.csv: soru setinde olmayan kimlik: " + r.kimlik);
    if (gorulen.has(r.kimlik)) throw new Error("cevaplar.csv: iki kez yazılmış kimlik: " + r.kimlik);
    gorulen.add(r.kimlik);
    for (const model of basliklar.filter((b) => b && !SABIT.includes(b))) {
      let sik; try { sik = hucreOku(r[model]); } catch (e) { throw new Error(`cevaplar.csv, ${r.kimlik}, ${model}: ${e.message}`); }
      if (sik === null) continue;
      const sonuc = sonucBul({ sik, dogru: s.dogru });
      out.push({ kimlik: s.kimlik, model, bilgisayar: "elle", ilkSik: sik, sonSik: sik, ilkSonuc: sonuc, sonSonuc: sonuc, durum: "" });
    }
  }
  return out;
}
