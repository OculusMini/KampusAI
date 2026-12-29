/* HTML yazan kod noktalarının denetimi.
   • eval, new Function, document.write ve metin olarak verilen setTimeout uygulama kodunda yasaktır.
   • innerHTML / outerHTML / insertAdjacentHTML kullanımları dosya dosya sayılır; sayı artarsa test kalır.
     Yeni bir yazma gerekiyorsa metin için textContent kullan; HTML gerekiyorsa App.utils.esc() ya da
     App.sanitize.html()'den geçir, sonra "node tools/html-sinks-check.mjs --guncelle" ile listeyi yenile.
   Kaçışın gerçekten çalıştığını tools/xss-ui-check.mjs tarayıcıda dener. */
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."), listFile = path.join(root, "tools", "html-sinks.json");
const counts = {}, banned = [];
for (const name of fs.readdirSync(path.join(root, "js"), { recursive: true }).map(String).filter((f) => f.endsWith(".js")).sort()) {
  const rel = "js/" + name.replaceAll("\\", "/");
  if (/^js\/(data|i18n)\//.test(rel)) continue;
  const code = fs.readFileSync(path.join(root, rel), "utf8").replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|\s)\/\/.*$/gm, "$1");
  for (const m of code.matchAll(/(?<![\w.$])eval\s*\(|new\s+Function\s*\(|document\.write(?:ln)?\s*\(|set(?:Timeout|Interval)\s*\(\s*["'`]/g))
    banned.push(rel + ":" + code.slice(0, m.index).split("\n").length + " " + m[0].trim());
  const n = [...code.matchAll(/\.(?:innerHTML|outerHTML)\s*\+?=(?!=)|\.insertAdjacentHTML\s*\(/g)].length;
  if (n) counts[rel] = n;
}
const total = Object.values(counts).reduce((a, b) => a + b, 0);
if (process.argv.includes("--guncelle")) fs.writeFileSync(listFile, JSON.stringify(counts, null, 1) + "\n");
const known = JSON.parse(fs.readFileSync(listFile, "utf8"));
const grown = Object.entries(counts).filter(([f, n]) => n > (known[f] || 0)).map(([f, n]) => f + ": " + (known[f] || 0) + " → " + n);
if (banned.length || grown.length) {
  if (banned.length) console.error("Yasak kullanım:\n  " + banned.join("\n  "));
  if (grown.length) console.error("Yeni HTML yazma noktası:\n  " + grown.join("\n  "));
  process.exit(1);
}
console.log("HTML yazma denetimi: " + total + " nokta, " + Object.keys(counts).length + " dosya; yeni nokta ve eval/new Function/document.write yok.");
