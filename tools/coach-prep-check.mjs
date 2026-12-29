// coach-prep-check.mjs — Deneme Turlama Koçu (deneme-kocu.js) ve Yarınki Derse Hazırlık
// (derse-hazirlik.js) saf işlevlerinin denetimi. Tarayıcı gerekmez.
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
vm.runInContext(read("js/modules/deneme-kocu.js"), ctx);
vm.runInContext(read("js/modules/derse-hazirlik.js"), ctx);
assert.equal(typeof routes["deneme-kocu"], "function", "deneme-kocu route registered");
assert.equal(typeof routes["derse-hazirlik"], "function", "derse-hazirlik route registered");

/* ---------- Turlama Koçu ---------- */
const K = App.examCoach;
assert.equal(K.defaultMinutes("TYT", ["turkce", "sosyal", "matematik", "fen"]), 165, "full TYT uses official time");
assert.equal(K.defaultMinutes("AYT", ["matematik"]), 95, "AYT math-only: 40×120 s ×1.15 → 95 min");
assert.deepEqual({ ...K.parseKey("ab c-d e1", 6) }, { key: "ABC-DE", ok: true });
assert.equal(K.parseKey("ABCD", 5).ok, false, "short key rejected");
assert.equal(K.clock(3725), "1:02:05");
assert.equal(K.clock(65), "1:05");

const s = K.newSession("TYT", ["fen"], "", "Deneme 1");
assert.equal(s.q.fen.length, 20);
assert.equal(s.durationSec, 165 * 60, "empty minutes falls back to official time");
// 20 Fen sorusu, hedef 75 sn: 1–14 hızlı ve doğru, 15 tuzak + yanlış, 16 tuzak + boş, 17 atlanıp dönülmüş doğru,
// 18 pahalı doğru (tuzak), 19–20 hiç görülmedi
const key = "ABCDEABCDEABCDEABCDE";
s.q.fen.forEach((x, i) => { x.visits = 1; x.t = 50; x.a = key[i]; });
s.q.fen[14] = { t: 300, a: "A", visits: 1 };            // doğrusu E → yanlış, tuzak
s.q.fen[15] = { t: 240, a: null, visits: 1 };           // boş, tuzak
s.q.fen[16] = { t: 80, a: key[16], visits: 2, firstSkip: true };
s.q.fen[17] = { t: 200, a: key[17], visits: 1 };        // pahalı doğru
s.q.fen[18] = { t: 0, a: null, visits: 0 };
s.q.fen[19] = { t: 0, a: null, visits: 0 };
s.keys = { fen: key };
s.elapsed = 1900;
const a = K.analyze(s), f = a.subjects[0];
assert.equal(f.d, 16, "correct count");
assert.equal(f.y, 1, "wrong count");
assert.equal(f.b, 3, "blank count");
assert.equal(f.net, 15.75);
assert.equal(f.untouched, 2);
assert.equal(f.traps.length, 3, "three traps (>= max(150, 135) s)");
assert.equal(f.lostTraps, 2);
assert.equal(f.wasted, (300 - 75) + (240 - 75), "wasted = time over target on lost traps");
assert.equal(f.costly, 1);
assert.equal(f.returned, 1);
assert.equal(f.returnedOk, 1);
assert.ok(f.cut >= 75 * 1.2 && f.cut <= 150 && f.cut % 5 === 0, "personal cut within bounds");
assert.equal(a.total.net, 15.75);
assert.ok(a.estimate && a.estimate.questions >= 1 && a.estimate.net > 0, "positive estimated gain");
assert.ok(a.estimate.questions <= a.total.blank, "gain never exceeds blank questions");
assert.ok(a.tips.some(([k, t]) => k === "warn" && /tuzak/i.test(t)), "trap tip present");
assert.ok(a.tips.some(([k, t]) => /hiç göremedin/.test(t)), "untouched tip present");

// Anahtarsız: yalnızca sayılar → süre analizi var, soru düzeyinde doğruluk yok
const s2 = K.newSession("TYT", ["sosyal"], 20, "");
s2.counts = { sosyal: { d: 12, y: 4 } };
const a2 = K.analyze(s2);
assert.equal(a2.subjects[0].net, 11);
assert.equal(a2.keyed, false);
assert.equal(a2.subjects[0].items.every((x) => x.ok === null), true);
// İptal edilen soru ("-") ne doğru ne yanlış sayılır
const s3 = K.newSession("TYT", ["fen"], 30, "");
s3.q.fen.forEach((x) => { x.a = "A"; x.visits = 1; });
s3.keys = { fen: "-AAAAAAAAAAAAAAAAAAA" };
const a3 = K.analyze(s3);
assert.equal(a3.subjects[0].d, 19);
assert.equal(a3.subjects[0].y, 0);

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

console.log("koçluk: turlama analizi (tuzak, kayıp süre, ikinci tur, iptal, tahmini kazanç) ve derse hazırlık (sonraki okul günü, ön çalışma çıkarımı) denetlendi");
