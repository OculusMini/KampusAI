// build-web.mjs — uygulamanın web dosyalarını bir klasöre kopyalar (Windows, Android ve iPhone sürümleri için ortak)
//   node tools/build-web.mjs <hedef-klasör> [--version 1.0.12]
// Hedefe ayrıca precache.json (çevrimdışı önbellek listesi) yazar ve sw.js'deki sürümü günceller.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(process.argv[2] || "dist/web");
const vi = process.argv.indexOf("--version");
const appVersion = vi > -1 ? process.argv[vi + 1] : "";
const ENTRIES = ["index.html", "manifest.webmanifest", "sw.js", "css", "js", "assets"];

// Yerel yayın da CI gibi hazır Gemini sunucusunu taşımalı. Ortam değişkeni yokken
// çalışan varsayılanı boş değerle ezmek bütün paketlerde internet modunu kapatıyordu.
// Ayarı hedef klasörü temizlemeden doğrula; hatalı adres mevcut çıktıyı bozmasın.
const configSource = fs.readFileSync(path.join(ROOT, "js", "config.js"), "utf8");
const configJSON = configSource.match(/^\s*App\.config\s*=\s*(\{[^\r\n]*\})\s*;/m);
if (!configJSON) throw new Error("js/config.js içinde JSON biçiminde App.config gerekli.");
const defaultConfig = JSON.parse(configJSON[1]);
const serverUrl = String(process.env.DA_SERVER_URL || "").trim() || String(defaultConfig.serverUrl || "").trim();
const server = new URL(serverUrl);
if (server.protocol !== "https:" || server.username || server.password || server.search || server.hash) {
  throw new Error("Yayın sunucusu, anahtar veya sorgu içermeyen bir HTTPS adresi olmalı.");
}

fs.rmSync(out, { recursive: true, force: true });
const files = [];
function copy(rel) {
  const asset = rel.split(path.sep).join("/");
  if (asset === "js/ar" || asset.startsWith("assets/textbooks") || asset === "assets/globe/earth-nasa-2048.png") return;
  const src = path.join(ROOT, rel);
  const st = fs.statSync(src);
  if (st.isDirectory()) { fs.readdirSync(src).sort().forEach((n) => copy(path.join(rel, n))); return; }
  if (/(^|[\\/])\.|\.map$/.test(rel)) return;
  const dst = path.join(out, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  files.push(rel.split(path.sep).join("/"));
}
ENTRIES.forEach(copy);

// Ders Asistanı sunucusu (Cloudflare) adresi: varsa uygulama hiçbir ayar yapmadan internetten çalışır
fs.writeFileSync(path.join(out, "js", "config.js"), "App.config = " + JSON.stringify({ serverUrl }) + ";\n");
if (serverUrl) console.log("sunucu: " + serverUrl);
if (appVersion) {
  // Ayarlar penceresinde görünen sürüm
  fs.writeFileSync(path.join(out, "js", "version.js"), "App.version = " + JSON.stringify(appVersion) + ";\n");
}

// v1.81: açılış betikleri/stilleri ve isteğe bağlı gruplar birleştirilip küçültülür (DA_NO_BUNDLE=1 ile kapatılır)
if (process.env.DA_NO_BUNDLE !== "1") {
  const { bundleWeb } = await import("./bundle-web.mjs");
  const st = await bundleWeb(out);
  const kb = (n) => Math.round(n / 1024) + " KB";
  console.log("birleştirme: " + st.css + " stil → 1 (" + kb(st.cssBefore) + " → " + kb(st.cssAfter) + "), " + st.js + " açılış betiği ve " + st.lazy +
    " isteğe bağlı betik birleşti (" + kb(st.jsBefore) + " → " + kb(st.jsAfter) + "), " + st.removed + " özgün dosya pakette gereksiz");
  files.length = 0;
  const list = (rel) => {
    const p = path.join(out, rel);
    if (fs.statSync(p).isDirectory()) { fs.readdirSync(p).sort().forEach((n) => list(path.join(rel, n))); return; }
    files.push(rel.split(path.sep).join("/"));
  };
  ENTRIES.forEach(list);
}

const hash = crypto.createHash("sha256");
files.forEach((f) => { hash.update(f); hash.update(fs.readFileSync(path.join(out, f))); });
const version = (appVersion ? appVersion + "-" : "") + hash.digest("hex").slice(0, 10);

// İsteğe bağlı büyük dosyalar ilk açılışta indirilmez: doğal ses motoru (10 MB) ses indirilirken alınır
const LATER = new Set(["assets/vendor/piper/ort-wasm-simd.wasm"]);
const precache = ["./"].concat(files.filter((f) => f !== "sw.js" && !LATER.has(f)));
fs.writeFileSync(path.join(out, "precache.json"), JSON.stringify({ version, files: precache }, null, 0));
const sw = path.join(out, "sw.js");
fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replace('const VERSION = "dev";', "const VERSION = " + JSON.stringify(version) + ";"));
console.log("web → " + out + " (" + files.length + " dosya, sürüm " + version + ")");
