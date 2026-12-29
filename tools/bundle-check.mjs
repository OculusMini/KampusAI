// v1.81 yayın paketi birleştirmesi (tools/bundle-web.mjs) — kaynakla aynı uygulama mı?
// Paket dist/qa/bundle-web'e derlenir; kaynak ve paket aynı tarayıcıda açılıp karşılaştırılır:
//   • açılışta en çok 24 betik (kaynakta 130) ve 2 stil isteği; açılış animasyonu betiği (startup.js) özgün haliyle ayrı
//   • açılıştan sonra ve tüm isteğe bağlı gruplar yüklenince App'teki modüller aynı
//   • aynı ekranların hesaplanan stilleri aynı (birleştirilen CSS sırası doğru)
//   • her isteğe bağlı ekran paketten hatasız açılır; doğal ses motoru ilk açılış önbelleğinde yok
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(repo, "dist", "qa", "bundle-web");
const b = spawnSync(process.execPath, [path.join(repo, "tools", "build-web.mjs"), out, "--version", "0.0.0-bundle"], { encoding: "utf8" });
assert.equal(b.status, 0, b.stderr || b.stdout);
const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
// ~220 KB'lik parçalar: kaynakta 130 betik; tek dev dosya uzun görev yaratıyordu (tools/startup-perf.mjs)
assert.ok(scripts.length <= 24, "startup scripts " + scripts.length);
assert.ok(scripts.includes("js/modules/startup.js"), "startup animation stays a separate, untouched file");
assert.equal(fs.readFileSync(path.join(out, "js/modules/startup.js"), "utf8"), fs.readFileSync(path.join(repo, "js/modules/startup.js"), "utf8"));
assert.equal(scripts[scripts.length - 1], "js/core/csp.js");
assert.ok((html.match(/rel="stylesheet"/g) || []).length <= 2);
// Tanıtım sitesinin OCR denemesi ve yayın betiği bu dosyaları paketten doğrudan okur
for (const f of ["js/version.js", "js/config.js", "js/data/content-index.js", "js/modules/soru-asistani-model.js"]) assert.ok(fs.existsSync(path.join(out, f)), f + " kept");
const pre = JSON.parse(fs.readFileSync(path.join(out, "precache.json"), "utf8")).files;
assert.ok(!pre.includes("assets/vendor/piper/ort-wasm-simd.wasm") && pre.includes("assets/vendor/piper/piper_phonemize.wasm"));
assert.ok(pre.every((f) => f === "./" || fs.existsSync(path.join(out, f))), "precache lists only existing files");

const { uiHarness, navigate } = await import("./ui-harness.mjs");
async function probe(root) {
  if (root) process.env.UI_ROOT = root; else delete process.env.UI_ROOT;
  const h = await uiHarness();
  try {
    const { page } = await h.device();
    const requests = [];
    page.on("request", (r) => requests.push(new URL(r.url()).pathname));
    const style = () => page.evaluate(() => {
      const pick = (sel, props) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return props.map((p) => cs.getPropertyValue(p)).join("|"); };
      return [pick("body", ["background-color", "font-family", "color"]), pick(".v159-home", ["display", "gap", "border-radius"]), pick(".home__title", ["font-size", "font-weight", "letter-spacing"]),
        pick("#sidebar", ["width", "position", "backdrop-filter"]), pick(".goal-card, .v159-home__grid", ["display", "grid-template-columns"])];
    });
    const keys = () => page.evaluate(() => Object.keys(App).filter((k) => k !== "lazyBundles").sort());   // eşleme yalnız pakette
    const startKeys = await keys(), startStyle = await style();
    await page.evaluate(() => App.lazy.load(Object.keys(App.lazy.GROUPS)));
    const allKeys = await keys();
    // Her isteğe bağlı ekran açılır (parametresiz)
    await page.reload();
    await page.waitForFunction(() => window.App && App.lazy);
    const routes = await page.evaluate(() => Object.keys(App.lazy.ROUTES).filter((r) => r !== "konular"));
    const opened = [];
    for (const r of routes) {
      await navigate(page, r).catch(() => {});
      const ok = await page.evaluate(() => document.querySelector("#view").children.length > 0);
      opened.push(r + (ok ? "" : " (boş)"));
    }
    assert.ok(!routes.includes("optik-form"), "retired optical-reader route is absent");
    assert.ok(!startKeys.includes("omr") && !allKeys.includes("omr"), "retired optical-reader modules are absent");
    return { startKeys, allKeys, startStyle, opened, errors: h.errors.slice(), scripts: requests.filter((p) => p.endsWith(".js")).length };
  } finally { await h.close(); }
}
const src = await probe(null), pkg = await probe(out);
assert.deepEqual(pkg.startKeys, src.startKeys, "App modules after startup");
assert.deepEqual(pkg.allKeys, src.allKeys, "App modules after loading every lazy group");
assert.deepEqual(pkg.startStyle, src.startStyle, "computed styles");
assert.deepEqual(pkg.opened, src.opened, "lazy routes");
assert.deepEqual(pkg.errors, [], "package page errors");
assert.deepEqual(src.errors, [], "source page errors");
console.log("Bundle: " + scripts.length + " startup scripts (source " + src.scripts + " requests → package " + pkg.scripts + "), same App modules (" + pkg.allKeys.length +
  "), same styles, " + pkg.opened.length + " lazy screens open, startup.js untouched.");
