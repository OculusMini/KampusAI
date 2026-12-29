/* Hiçbir ekranda kullanılmayan stil sınıfları birikmesin.
   Bir seçici, dışarıda (:not/:is içinde değil) hiçbir kaynakta adı geçmeyen bir sınıf istiyorsa ölüdür.
   Paketteki kütüphanelerin (KaTeX gibi) ürettiği adlar da sayılır. Kodda parça parça kurulan adlar ("ld-k" + n, `is-${x}`) canlı sayılır: şüphede kural kalır. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = path.resolve(import.meta.dirname, "..");
const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []);

export function liveClass() {
  const source = [path.join(ROOT, "index.html"), ...walk(path.join(ROOT, "js"), ".js"), ...walk(path.join(ROOT, "assets"), ".js")].map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const words = new Set(source.match(/[A-Za-z_][\w-]*/g));
  const built = new Set([...source.matchAll(/([A-Za-z][\w-]{1,})(?=["'`]\s*\+|\$\{)/g)].map((m) => m[1]).filter((p) => p.includes("-") || p.length > 3));
  return (name) => words.has(name) || [...built].some((p) => name.startsWith(p));
}
/** Parantez dışındaki sınıflar: hepsi bulunmadan seçici eşleşemez */
export function requiredClasses(selector) {
  let depth = 0, flat = "";
  for (const c of selector.replace(/\[[^\]]*\]/g, "")) { if (c === "(") depth++; else if (c === ")") depth--; else if (!depth) flat += c; }
  return [...flat.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]);
}
export function splitSelectors(text) {
  const out = []; let depth = 0, cur = "";
  for (const c of text) { if (c === "(" || c === "[") depth++; if (c === ")" || c === "]") depth--; if (c === "," && !depth) { out.push(cur); cur = ""; } else cur += c; }
  return out.concat(cur);
}
export const cssFiles = () => walk(path.join(ROOT, "css"), ".css");

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const live = liveClass(), dead = [];
  for (const file of cssFiles()) {
    const css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, head] of css.matchAll(/(?:^|[{}])\s*([^{}@;]+)(?=\{)/g)) for (const s of splitSelectors(head)) {
      const missing = requiredClasses(s).filter((c) => !live(c));
      if (missing.length) dead.push(path.basename(file) + ": " + s.trim());
    }
  }
  if (dead.length) { console.error(dead.length + " kullanılmayan stil seçicisi:\n" + dead.slice(0, 40).join("\n")); process.exit(1); }
  console.log("Stiller: " + cssFiles().length + " dosyada kullanılmayan sınıf yok.");
}
