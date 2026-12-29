import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const context = vm.createContext({ App: { data: {}, utils: { round: (n, d) => Number(n.toFixed(d)) } } });
for (const file of ["js/data/exam-config.js", "js/modules/goal-calc-model.js"]) vm.runInContext(read(file), context);
const { App } = context;
const G = App.goalCalc, CFG = App.data.exams;

/* --- Odak kilidi --- */
assert.equal(G.lockAllows("odak", "strict"), true);
assert.equal(G.lockAllows("konular", "strict"), false);
assert.equal(G.lockAllows("#/konular/9/matematik", "study"), true, "study tools stay open with sub-paths");
assert.equal(G.lockAllows("oyunlar", "study"), false, "games are blocked in study lock");
assert.equal(G.lockAllows("kure", "study"), false, "explore pages are blocked in study lock");
assert.equal(G.lockAllows("", "study"), false, "home/chat is blocked in study lock");
assert.equal(G.lockAllows("oyunlar", "off"), true);
assert.deepEqual([...G.LOCK_LEVELS], ["off", "study", "strict"]);

/* İzin listesindeki her rota gerçekten kayıtlı olmalı */
const sources = ["js/modules", "js/core"].flatMap((d) => readdirSync(new URL("../" + d, import.meta.url)).filter((f) => f.endsWith(".js")).map((f) => read(d + "/" + f))).join("\n");
for (const route of G.STUDY_ROUTES) assert.match(sources, new RegExp("(register|alias)\\(\\s*['\"]" + route + "['\"]"), "study route is registered: " + route);

/* --- Gereken net hesabı --- */
const TYPES = {
  TYT: { base: 100, tyt: { turkce: 3.3, sosyal: 3.4, matematik: 3.3, fen: 3.4 }, ayt: {} },
  SAY: { base: 100, tyt: { turkce: 1.32, sosyal: 1.36, matematik: 1.32, fen: 1.36 }, ayt: { matematik: 3, fizik: 2.85, kimya: 3.07, biyoloji: 3.07 } }
};
const avg = { TYT: { turkce: 30, sosyal: 10, matematik: 20, fen: 8 }, AYT: { matematik: 20, fizik: 5, kimya: 4 } };
const gap = 60;
const r = G.requiredNets("SAY", avg, gap, TYPES, CFG);
assert.equal(r.reachable, true);
assert.equal(r.rows.length, 8, "SAY uses 4 TYT + 4 AYT subjects");
const bio = r.rows.find((x) => x.id === "biyoloji");
assert.equal(bio.has, false, "missing average is flagged, not invented");
assert.equal(bio.avg, null);
const mat = r.rows.find((x) => x.ex === "AYT" && x.id === "matematik");
assert.ok(mat.need > 20 && mat.need <= 40);
assert.equal(mat.need * 4, Math.round(mat.need * 4), "needed nets are in 0.25 steps");
// Dağıtılan puan en az fark kadar olmalı (yukarı yuvarlama), çok fazla da aşmamalı
const gained = r.rows.reduce((a, x) => a + TYPES.SAY[x.ex === "TYT" ? "tyt" : "ayt"][x.id] * x.diff, 0);
assert.ok(gained >= gap - 1e-6 && gained < gap + 8, "distributed points cover the gap: " + gained);
r.rows.forEach((x) => assert.ok(x.need <= x.q, x.id + " never exceeds question count"));
// Fark yoksa gereken = mevcut ortalama
const none = G.requiredNets("SAY", avg, -5, TYPES, CFG);
assert.equal(none.rows.find((x) => x.id === "turkce").need, 30);
assert.ok(none.rows.every((x) => x.diff === 0));
// Ulaşılamaz fark
const far = G.requiredNets("TYT", avg, 10000, TYPES, CFG);
assert.equal(far.reachable, false);
assert.ok(far.rows.every((x) => x.need === x.q), "unreachable gap asks for full marks");
// Negatif ortalama sınırlandırılır
const neg = G.requiredNets("TYT", { TYT: { fen: -50 } }, 0, TYPES, CFG);
assert.equal(neg.rows.find((x) => x.id === "fen").avg, -5);
assert.equal(G.requiredNets("XX", avg, 10, TYPES, CFG).rows.length, 0);

/* --- Kaynak / yıl --- */
const off = G.sourceInfo({ source: "official", year: 2025, sourceLabel: "YÖK Atlas / ÖSYM 2025 taban puanı" });
assert.equal(off.kind, "official");
assert.equal(off.year, 2025);
const man = G.sourceInfo({ source: "manual", year: "1999", sourceNote: "  rehber öğretmen  " });
assert.equal(man.kind, "manual");
assert.equal(man.year, null, "implausible year is not shown");
assert.equal(man.label, "rehber öğretmen");
assert.equal(G.sourceInfo(null).kind, "manual", "unknown source is never presented as official");

/* --- Resmî veriden hedef: taban puanı yoksa uydurulmaz --- */
const filled = G.programTarget({ name: "Bilgisayar Mühendisliği", uni: "Örnek Üniversitesi", t: 1, score: 480.25, rank: 12000, code: 1 }, 2025, "kaynak");
assert.equal(filled.type, "SAY"); assert.equal(filled.base, "480.25"); assert.equal(filled.source, "official"); assert.equal(filled.year, 2025);
assert.match(filled.sourceLabel, /2025/);
const empty = G.programTarget({ name: "X", uni: "Y", t: 2, score: null, code: 2 }, 2025, "");
assert.equal(empty.base, "", "no base score → empty, student enters it");
assert.equal(G.programTarget({ name: "D", uni: "U", t: 4, score: 300 }, 2025).type, "DIL");

/* --- Gerçek veri dosyası: yıl ve kaynak bilgisi var --- */
const tc = vm.createContext({ App: {} });
vm.runInContext(read("js/data/tercih-2025.js"), tc);
assert.equal(tc.App.data.tercih.y, 2025);
assert.match(tc.App.data.tercih.src, /YÖK Atlas/);

/* --- Bağlantılar: dosyalar yüklü, router koruyucusu ve odak kilidi bağlı --- */
const html = read("index.html");
assert.ok(html.indexOf("goal-calc-model.js") > -1 && html.indexOf("goal-calc-model.js") < html.indexOf("js/modules/score.js"), "model loads before score.js");
assert.ok(html.indexOf("goal-calc-model.js") < html.indexOf("js/modules/focus.js"), "model loads before focus.js");
assert.match(html, /css\/focus-goal\.css/);
const router = read("js/core/router.js");
assert.match(router, /guard\(fn\)/);
assert.ok(router.indexOf("if (blocked(r)) return;") < router.indexOf("savePosition"), "guard runs before route side effects");
const focus = read("js/modules/focus.js");
assert.match(focus, /App\.router\.guard\(guard\)/);
assert.match(focus, /partial: true/);
const score = read("js/modules/score.js");
assert.match(score, /sourceInfo/);
assert.match(score, /data-need-focus/);
assert.match(score, /App\.goals\.save/);
assert.match(read("js/modules/appearance.js"), /appearanceLocalAt", 0\)\) > Number\(row\.updatedAt/, "newer local appearance is not overwritten by a stale synced record");
console.log("Focus lock levels, needed-net distribution (0.25 steps, caps, missing data), source/year labelling and wiring verified.");
