// piper-vendor.mjs — internetsiz doğal ses (v1.81) için üçüncü taraf dosyaları assets/vendor/piper'a kopyalar.
//   node tools/piper-vendor.mjs <node_modules>
// <node_modules> içinde gerekenler: onnxruntime-web@1.18.0 ve @diffusionstudio/piper-wasm@1.0.0
//   (ör. boş bir klasörde: npm install onnxruntime-web@1.18.0 @diffusionstudio/piper-wasm@1.0.0 --ignore-scripts)
// piper_phonemize.data tüm dillerin espeak-ng verisini taşır (17,6 MB); yalnız Türkçe (ve dil değiştiren
// sözcükler için İngilizce) sözlükle çekirdek fonem tabloları bırakılır, JS içindeki dosya listesi buna göre yazılır.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NM = path.resolve(process.argv[2] || "node_modules");
const OUT = path.join(ROOT, "assets", "vendor", "piper");
const ortPkg = JSON.parse(fs.readFileSync(path.join(NM, "onnxruntime-web", "package.json"), "utf8"));
if (ortPkg.version !== "1.18.0") throw new Error("onnxruntime-web 1.18.0 gerekli, bulunan " + ortPkg.version);
const PW = path.join(NM, "@diffusionstudio", "piper-wasm", "build");
fs.mkdirSync(OUT, { recursive: true });

// 1) ONNX Runtime (yalnız WebAssembly, iş parçacıksız; SIMD dosyası)
for (const f of ["ort.wasm-core.min.js", "ort-wasm-simd.wasm"]) fs.copyFileSync(path.join(NM, "onnxruntime-web", "dist", f), path.join(OUT, f));

// 2) espeak-ng fonemleyici: veri paketi kırpılır
const KEEP = /^\/espeak-ng-data\/(phontab|phonindex|phondata|phondata-manifest|intonations|tr_dict|en_dict|lang\/trk\/tr|lang\/gmw\/en)$/;
let js = fs.readFileSync(path.join(PW, "piper_phonemize.js"), "utf8");
const data = fs.readFileSync(path.join(PW, "piper_phonemize.data"));
const m = js.match(/loadPackage\((\{"files":\[[\s\S]*?\],"remote_package_size":\d+\})\)/);
if (!m) throw new Error("piper_phonemize.js içinde paket listesi bulunamadı");
const meta = JSON.parse(m[1]);
const parts = [], files = [];
let at = 0;
for (const f of meta.files) {
  if (!KEEP.test(f.filename)) continue;
  const buf = data.subarray(f.start, f.end);
  files.push(Object.assign({}, f, { start: at, end: at + buf.length }));
  parts.push(buf); at += buf.length;
}
const need = ["phontab", "phonindex", "phondata", "intonations", "tr_dict", "lang/trk/tr"];
need.forEach((n) => { if (!files.some((f) => f.filename === "/espeak-ng-data/" + n)) throw new Error("eksik espeak dosyası: " + n); });
js = js.replace(m[1], JSON.stringify({ files, remote_package_size: at }));
fs.writeFileSync(path.join(OUT, "piper_phonemize.js"), "/* piper-phonemize (MIT) + espeak-ng (GPL-3.0); Türkçe veriyle kırpıldı: tools/piper-vendor.mjs */\n" + js);
fs.writeFileSync(path.join(OUT, "piper_phonemize.data"), Buffer.concat(parts));
fs.copyFileSync(path.join(PW, "piper_phonemize.wasm"), path.join(OUT, "piper_phonemize.wasm"));

fs.writeFileSync(path.join(OUT, "LISANSLAR.md"), [
  "# İnternetsiz doğal ses — üçüncü taraf bileşenler",
  "",
  "| Dosya | Kaynak | Lisans |",
  "|---|---|---|",
  "| ort.wasm-core.min.js, ort-wasm-simd.wasm | ONNX Runtime Web 1.18.0 — https://github.com/microsoft/onnxruntime | MIT |",
  "| piper_phonemize.js, .wasm | piper-phonemize — https://github.com/rhasspy/piper-phonemize, WebAssembly derlemesi @diffusionstudio/piper-wasm 1.0.0 | MIT |",
  "| piper_phonemize.wasm, .data (espeak-ng ve verisi) | espeak-ng — https://github.com/espeak-ng/espeak-ng | GPL-3.0-or-later; kaynak kod bağlantıdadır |",
  "| Ses modelleri (kullanıcı isteyince indirilir, pakette yok) | Piper sesleri tr_TR-fahrettin-medium, tr_TR-fettah-medium — https://huggingface.co/rhasspy/piper-voices (v1.0.0), veri: https://github.com/NabuCasa/voice-datasets | CC0 |",
  "",
  "espeak-ng ayrı bir program olarak bir Web Worker içinde, komut satırı arayüzüyle çalıştırılır; metni fonemlere çevirir.",
  "piper_phonemize.data yalnız Türkçe ve İngilizce sözlükleri içerecek biçimde kırpılmıştır (tools/piper-vendor.mjs).",
  ""
].join("\n"));
const kb = (f) => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + " KB";
console.log("assets/vendor/piper: " + fs.readdirSync(OUT).map((f) => f + " " + kb(f)).join(", "));
console.log("espeak verisi: " + files.length + " dosya, " + (at / 1024).toFixed(0) + " KB (özgün " + (data.length / 1048576).toFixed(1) + " MB)");
