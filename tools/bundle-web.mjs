// bundle-web.mjs — yayın paketinde açılış betiklerini ve stilleri birleştirip küçültür (v1.81)
//   tools/build-web.mjs çağırır; kaynak kod değişmez, yalnız çıktı klasörü (dist/web, desktop/app, site) düzenlenir.
//
// Neden: index.html açılışta ~130 betik ve ~65 stil dosyası istiyordu. Android WebView her isteği ayrı
// karşılar; dosya sayısı ve boşluk/yorum baytları ucuz telefonda açılışı uzatıyordu.
//   • css/*.css bağlantıları sırası korunarak tek dosya (css/app-<özet>.css), küçültülmüş
//   • ardışık <script src> etiketleri tek dosyada; her dosya kendi try bloğunda çalışır: biri hata verirse
//     diğerleri yine yüklenir (ayrı betiklerdeki gibi), hata yine konsola düşer
//   • açılış animasyonu (startup.js), görünüm ön ayarı ve CSP betiği olduğu gibi kalır (ayrı etiket)
//   • isteğe bağlı gruplar (js/core/lazy.js GROUPS) grup başına tek dosya; birden çok grupta geçen dosyalar
//     ayrı kalır (iki kez çalışmasın). Eşleme App.lazyBundles ile lazy.js'e verilir.
//   • Birleştirilen özgün dosyalardan başka hiçbir yerde adı geçmeyenler pakete konmaz.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KEEP = new Set(["js/modules/startup.js", "js/core/appearance-config.js", "js/core/csp.js"]);
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 10);

async function loadEsbuild() {
  try { return createRequire(path.join(ROOT, "package.json"))("esbuild"); }
  catch (e) { return null; }
}

export async function bundleWeb(out, opts = {}) {
  const esb = opts.minify === false ? null : await loadEsbuild();
  if (opts.minify !== false && !esb) console.warn("bundle-web: esbuild yok (npm install), dosyalar küçültülmeden birleştiriliyor");
  const read = (rel) => fs.readFileSync(path.join(out, rel), "utf8");
  const write = (rel, text) => { fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true }); fs.writeFileSync(path.join(out, rel), text); };
  const minJs = async (code) => (esb ? (await esb.transform(code, { loader: "js", minify: true, charset: "utf8", target: "es2022", legalComments: "none" })).code : code);
  const minCss = async (code) => (esb ? (await esb.transform(code, { loader: "css", minify: true, charset: "utf8" })).code : code);
  const wrap = (rel) => "// " + rel + "\ntry {\n" + read(rel) + "\n} catch (e) { setTimeout(function () { throw e; }); }\n";
  const stats = { css: 0, cssBefore: 0, cssAfter: 0, js: 0, jsBefore: 0, jsAfter: 0, lazy: 0, removed: 0 };
  const bundled = new Set();
  let html = read("index.html");

  /* ---------- Stiller ---------- */
  const links = [...html.matchAll(/^[ \t]*<link rel="stylesheet" href="(css\/[^"]+)">[ \t]*\r?\n/gm)];
  if (links.length > 1) {
    // Arada başka stil olmamalı (sıra değişmesin)
    const between = html.slice(links[0].index, links[links.length - 1].index);
    if ((between.match(/<link rel="stylesheet"/g) || []).length !== links.length - 1) throw new Error("bundle-web: css bağlantıları ardışık değil");
    const src = links.map((m) => "/* " + m[1] + " */\n" + read(m[1])).join("\n");
    const css = await minCss(src), name = "css/app-" + hash(css) + ".css";
    write(name, css);
    links.forEach((m) => bundled.add(m[1]));
    stats.css = links.length; stats.cssBefore = Buffer.byteLength(src); stats.cssAfter = Buffer.byteLength(css);
    const indent = links[0][0].match(/^[ \t]*/)[0], nl = links[0][0].endsWith("\r\n") ? "\r\n" : "\n";
    let first = true;
    html = html.replace(/^[ \t]*<link rel="stylesheet" href="(css\/[^"]+)">[ \t]*\r?\n/gm, () => (first ? ((first = false), indent + '<link rel="stylesheet" href="' + name + '">' + nl) : ""));
  }

  /* ---------- İsteğe bağlı gruplar ---------- */
  const lazySrc = read("js/core/lazy.js"), sandbox = { App: { router: { need() {}, register() {} }, utils: {} } };
  vm.runInNewContext(lazySrc, sandbox);
  const GROUPS = sandbox.App.lazy.GROUPS, seen = {};
  Object.values(GROUPS).forEach((files) => files.forEach((f) => { seen[f] = (seen[f] || 0) + 1; }));
  const usable = (rel) => !KEEP.has(rel) && fs.existsSync(path.join(out, rel)) && !/document\.currentScript/.test(read(rel));
  const lazyMap = {};
  for (const [group, files] of Object.entries(GROUPS)) {
    const list = [];
    let run = [];
    const flush = async () => {
      if (run.length > 1) {
        const src = run.map(wrap).join("\n"), js = await minJs(src), name = "js/lazy/" + group + "-" + hash(js) + ".js";
        write(name, js);
        run.forEach((f) => bundled.add(f));
        stats.lazy += run.length; stats.jsBefore += Buffer.byteLength(src); stats.jsAfter += Buffer.byteLength(js);
        list.push(name);
      } else list.push(...run);
      run = [];
    };
    for (const f of files) {
      if (seen[f] > 1 || !usable(f)) { await flush(); list.push(f); }
      else run.push(f);
    }
    await flush();
    lazyMap[group] = list;
  }

  /* ---------- Açılış betikleri ---------- */
  const tags = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)];
  const runs = [];
  let cur = [];
  tags.forEach((m, i) => {
    const prev = tags[i - 1], gap = prev ? html.slice(prev.index + prev[0].length, m.index) : "";
    const adjacent = prev && /^(\s|<!--[\s\S]*?-->)*$/.test(gap);
    if (!usable(m[1]) || !adjacent) { if (cur.length) runs.push(cur); cur = []; }
    if (usable(m[1])) cur.push(m);
  });
  if (cur.length) runs.push(cur);
  // Tek dev dosya ana iş parçacığını uzun süre tutar (tek uzun görev); ~chunkKB'lik parçalar arasında tarayıcı nefes alır
  const limit = (opts.chunkKB || 220) * 1024, chunks = [];
  runs.filter((x) => x.length > 1).forEach((r) => {
    let part = [], size = 0;
    r.forEach((m) => {
      const s = fs.statSync(path.join(out, m[1])).size;
      if (part.length && size + s > limit) { chunks.push(part); part = []; size = 0; }
      part.push(m); size += s;
    });
    if (part.length) chunks.push(part);
  });
  let n = 0, mapped = false;
  for (const r of chunks.reverse()) {
    const parts = r.map((m) => {
      let part = wrap(m[1]);
      if (m[1] === "js/core/lazy.js") { part += "App.lazyBundles = " + JSON.stringify(lazyMap) + ";\n"; mapped = true; }
      return part;
    });
    const src = parts.join("\n"), js = await minJs(src), name = "js/app-" + (++n) + "-" + hash(js) + ".js";
    write(name, js);
    r.forEach((m) => bundled.add(m[1]));
    stats.js += r.length; stats.jsBefore += Buffer.byteLength(src); stats.jsAfter += Buffer.byteLength(js);
    const start = r[0].index, end = r[r.length - 1].index + r[r.length - 1][0].length;
    html = html.slice(0, start) + '<script src="' + name + '"></script>' + html.slice(end);
  }
  if (!mapped) {
    // lazy.js birleştirilmediyse eşleme ayrı bir dosyayla verilir
    write("js/lazy-bundles.js", "App.lazyBundles = " + JSON.stringify(lazyMap) + ";\n");
    html = html.replace('<script src="js/core/lazy.js"></script>', '<script src="js/core/lazy.js"></script>\n  <script src="js/lazy-bundles.js"></script>');
  }
  write("index.html", html);

  /* ---------- Artık gerekmeyen özgün dosyalar ---------- */
  const texts = [];
  const walk = (dir) => fs.readdirSync(path.join(out, dir), { withFileTypes: true }).forEach((e) => {
    const rel = dir + "/" + e.name;
    if (e.isDirectory()) return walk(rel);
    if (/\.(js|html|json|css|webmanifest)$/.test(e.name) && !bundled.has(rel) && rel !== "js/core/lazy.js" && !/^(js\/app-|js\/lazy\/|css\/app-)/.test(rel)) texts.push(read(rel));
  });
  ["js", "css"].forEach(walk);
  texts.push(read("index.html"), read("sw.js"));
  const all = texts.join("\n");
  // Paket dışından doğrudan okunan dosyalar her zaman kalır: sürüm ve sunucu ayarı (tools/yayinla.mjs, APK denetimi),
  // tanıtım sitesinin "Dene › Soru Asistanı" bölümü (kampusai-site/src/fx/ocr-demo.js) kazanım dizini ve konu tahmini
  const ALWAYS = new Set(["js/version.js", "js/config.js", "js/data/content-index.js", "js/modules/soru-asistani-model.js"]);
  bundled.forEach((rel) => {
    if (ALWAYS.has(rel) || all.includes(path.posix.basename(rel))) return;
    fs.rmSync(path.join(out, rel));
    stats.removed++;
  });
  return stats;
}
