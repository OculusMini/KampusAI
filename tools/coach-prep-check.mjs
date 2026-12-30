// coach-prep-check.mjs — Yarınki Derse Hazırlık (derse-hazirlik.js) saf işlevlerinin denetimi. Tarayıcı gerekmez.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const routes = {};
let n = 0;
const App = {
  data: {},
  utils: {
    esc: (s) => String(s), uid: (p) => p + "_" + (++n), pad: (x) => String(x).padStart(2, "0"),
    round: (v, d) => { const f = 10 ** (d == null ? 2 : d); return Math.round((Number(v) || 0) * f) / f; },
    todayISO: () => "2026-12-13", weekdayIndex: (d) => ((d || new Date()).getDay() + 6) % 7
  },
  i18n: { pick: (tr) => tr, lang: "tr" },
  L: (v) => (v && typeof v === "object" ? v.tr : String(v || "")),
  t: (k) => (k === "days" ? "Pazartesi,Salı,Çarşamba,Perşembe,Cuma,Cumartesi,Pazar" : k),
  router: { register: (name, fn) => { routes[name] = fn; } },
  prefs: { get: (k, f) => f }
};
const ctx = vm.createContext({ App, console });
vm.runInContext(read("js/data/exam-config.js"), ctx);
vm.runInContext(read("js/modules/derse-hazirlik.js"), ctx);
assert.equal(typeof routes["derse-hazirlik"], "function", "derse-hazirlik route registered");

/* ---------- Yarınki Derse Hazırlık ---------- */
const H = App.classPrep;
const days = [["matematik", "matematik", "fizik"], [], ["kimya"], [], ["edebiyat"], [], []];
// 2026-12-13 Pazar → bir sonraki dersli gün Pazartesi (1 gün sonra)
let nx = H.nextSchoolDay(days, new Date(2026, 11, 13, 20, 0));
assert.equal(nx.day, 0); assert.equal(nx.offset, 1);
// Pazartesi → Salı boş, Çarşamba dersli (2 gün sonra)
nx = H.nextSchoolDay(days, new Date(2026, 11, 14, 18, 0));
assert.equal(nx.day, 2); assert.equal(nx.offset, 2);
// Cuma → hafta sonu boş, Pazartesi (3 gün sonra)
nx = H.nextSchoolDay(days, new Date(2026, 11, 18, 18, 0));
assert.equal(nx.day, 0); assert.equal(nx.offset, 3);
assert.equal(H.nextSchoolDay([[], [], [], [], [], [], []], new Date()), null);
assert.deepEqual([...H.lessonsOf(days[0]).map((x) => x.sid + ":" + x.hours)], ["matematik:2", "fizik:1"]);

const m = H.extract({
  anlatim: "# Mol Kavramı\n\n**Mol**, tanecik sayısını ifade eder. **Avogadro sayısı** $6{,}02 \\times 10^{23}$ tür.\n\n## Mol Kütlesi\n\n**Mol kütlesi** bir molün gram cinsinden kütlesidir.\n\n## Hesaplamalar:\n\n**mol** ile ilgili örnekler.",
  ozet: ["1 mol = 6,02·10²³ tanecik", { tr: "Mol kütlesi g/mol birimindedir", en: "x" }],
  ornekler: [{ soru: "2 mol su kaç gramdır?", cozum: "36 g" }]
}, "Mol kavramını açıklar");
assert.deepEqual([...m.summary], ["1 mol = 6,02·10²³ tanecik", "Mol kütlesi g/mol birimindedir"]);
assert.deepEqual([...m.terms], ["Mol", "Avogadro sayısı", "Mol kütlesi"], "bold terms unique, case-insensitive");
assert.deepEqual([...m.headings], ["Mol Kavramı", "Mol Kütlesi", "Hesaplamalar"]);
assert.equal(m.questions.length, 3);
assert.ok(m.questions[0].includes("Mol Kavramı"));
assert.equal(m.example.q, "2 mol su kaç gramdır?");
const empty = H.extract(null, "Başlık");
assert.equal(empty.hasContent, false);
assert.equal(empty.questions.length, 1, "falls back to the outcome title");
const noOzet = H.extract({ anlatim: "Kısa. Bu cümle yeterince uzun bir açıklama cümlesidir. İkinci uzun açıklama cümlesi de buradadır!" }, "X");
assert.equal(noOzet.summary.length, 2, "summary falls back to long sentences");

console.log("koçluk: derse hazırlık (sonraki okul günü, ön çalışma çıkarımı) denetlendi");
