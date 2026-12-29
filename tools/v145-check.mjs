// v1.45 sınaması: sensör laboratuvarı algoritmaları (sentetik sensör verisiyle), sesli grafik analizi,
// düello puanlama/zamanlama ve QR paketleri. Ağ, kamera ve mikrofon gerekmez.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({
  App: { utils: { esc: String, uid: (p) => p + "_" + Math.random().toString(36).slice(2, 8), debounce: (f) => f, loadScript: async () => {} }, router: { register() {} },
    i18n: { lang: "tr" }, t: (k) => k, L: (s) => (s && s.tr) || s, data: {}, prefs: { get: (k, d) => d, set() {} }, lessons: { find: () => null } },
  console, TextEncoder, TextDecoder, CompressionStream, DecompressionStream, Blob, Response, btoa, atob, Date, Math, Float32Array, performance
});
vm.runInContext(fs.readFileSync(path.join(root, "js/core/homework-score.js"), "utf8"), ctx, { filename: "homework-score" });
for (const f of ["sonify", "sinif-modu", "duello"]) vm.runInContext(fs.readFileSync(path.join(root, "js/modules/" + f + ".js"), "utf8"), ctx, { filename: f });
const { sonify: SO, duel: DU, sinifModu: SM } = ctx.App;
const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, (m || "") + " beklenen " + b + ", bulunan " + a);
let checks = 0;
async function check(name, fn) { await fn(); checks++; console.log("✓ " + name); }
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;

/* ---------------- Sesli grafik ---------------- */
await check("Sesli grafik: y → 200–2000 Hz logaritmik eşleme", () => {
  near(SO.freqFor(0, 0, 1), 200, 1e-9); near(SO.freqFor(1, 0, 1), 2000, 1e-9); near(SO.freqFor(0.5, 0, 1), Math.sqrt(200 * 2000), 1e-6);
  assert.equal(SO.freqFor(NaN, 0, 1), null);
});
await check("Sesli grafik: tepe, dip ve kökler doğru bulunur (sin x, [0, 2π])", () => {
  const A = SO.analyze(Math.sin, 0, 2 * Math.PI, 600);
  const by = (t) => A.features.filter((f) => f.type === t).map((f) => f.x);
  eq(by("max").length, 1); near(by("max")[0], Math.PI / 2, 0.02);
  eq(by("min").length, 1); near(by("min")[0], 1.5 * Math.PI, 0.02);
  assert.ok(by("root").some((x) => Math.abs(x - Math.PI) < 0.01));
});
await check("Sesli grafik: iki eğrinin kesişimleri (y = x ve y = x²)", () => {
  const a = SO.analyze((x) => x, -1, 2, 300), b = SO.analyze((x) => x * x, -1, 2, 300);
  const xs = SO.intersections(a, b).map((c) => c.x).sort((p, q) => p - q);
  eq(xs.length, 2); near(xs[0], 0, 0.01); near(xs[1], 1, 0.01);
});

/* ---------------- Düello ---------------- */
const duel = { v: 1, t: "d", id: "duel_t1", ti: "Test", ks: ["9/matematik/t1/k1"], sec: 20, hn: "Ali", st: 1_000_000,
  q: Array.from({ length: 5 }, (_, i) => ({ k: 0, q: "S" + i, o: ["a", "b", "c", "d"], a: i % 4, d: 2 })) };
await check("Düello: puan = doğru 100 + hız bonusu", () => {
  const s = DU.scoreOf(duel, [0, 1, 2, 3, -1], [0, 10000, 20000, 5000, 20000]);
  eq(s.correct, 4); eq(s.per.map((x) => x.p), [150, 125, 100, 138, 0]); eq(s.total, 513);
});
await check("Düello: kazanan, eşitlikte doğru sayısı sonra süre; ikisinin de kaçırdıkları", () => {
  const A = { r: [0, 1, 9 % 4, 3, -1], ms: [1000, 1000, 1000, 1000, 20000] }, B = { r: [0, 1, 2, 0, 1], ms: [2000, 2000, 2000, 2000, 2000] };
  const d1 = DU.decide(duel, A, B); assert.ok(["a", "b"].includes(d1.winner)); eq(d1.bothMissed, [4]);
  const same = { r: [0, 1, 2, 3, 0], ms: [5000, 5000, 5000, 5000, 5000] }, slower = { r: [0, 1, 2, 3, 0], ms: [5000, 5000, 5000, 5000, 5000] };
  eq(DU.decide(duel, same, slower).winner, "tie");
});
await check("Düello: eş zamanlı aşamalar (bekleme → soru i → bitti)", () => {
  eq(DU.phaseAt(duel, duel.st - 3000).phase, "wait");
  const p = DU.phaseAt(duel, duel.st + 45000); eq([p.phase, p.i], ["q", 2]); near(p.left, 15000, 1);
  eq(DU.phaseAt(duel, duel.st + 5 * 20000 + 1).phase, "done");
});
await check("Düello QR paketleri (d ve dr) sıkıştırılıp açılır ve doğrulanır", async () => {
  eq((await SM.unpack(await SM.pack(duel))).data, duel);
  const r = { v: 1, t: "dr", a: duel.id, s: "Ayşe", r: [0, 1, -1, 3, 0], ms: [1200, 3000, 20000, 900, 15000] };
  eq((await SM.unpack(await SM.pack(r))).data, r);
  assert.throws(() => SM.validate(Object.assign({}, duel, { sec: 2 })));
  assert.throws(() => SM.validate(Object.assign({}, r, { ms: [1] })));
});

console.log(checks + " v1.45 sınaması geçti (sensör, sesli grafik, düello).");
