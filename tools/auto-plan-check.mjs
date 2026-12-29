import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const T = (tr) => tr;
const context = vm.createContext({
  App: {
    data: {}, L: (v) => (v && v.tr) || String(v || ""),
    i18n: { lang: "tr", pick: T, format: (s) => s },
    utils: {
      round: (n, d) => Number(Number(n).toFixed(d)), esc: (s) => String(s), uid: (p) => p + Math.random().toString(36).slice(2),
      toMinutes: (s) => { const [h, m] = String(s).split(":").map(Number); return h * 60 + m; }, pad: (n) => String(n).padStart(2, "0")
    }
  }
});
for (const f of ["js/data/exam-config.js", "js/modules/goal-calc-model.js", "js/modules/exam-plan.js", "js/modules/auto-plan-model.js"]) vm.runInContext(read(f), context);
const { App } = context;
const M = App.autoPlanModel;

/* --- İmza: yeni deneme değişikliği algılanır, arşiv içe aktarımı tetiklemez --- */
const e1 = { id: "a", type: "TYT", date: "2026-11-01", createdAt: "2026-11-01T10:00:00Z", results: { matematik: { d: 20, y: 8 }, turkce: { d: 35, y: 2 }, sosyal: { d: 15, y: 2 }, fen: { d: 10, y: 4 } },
  topics: [{ subject: "matematik", topic: "Türev", key: "11/matematik/u1/k1", wrong: 4, blank: 2 }, { subject: "matematik", topic: "Problemler", wrong: 2, blank: 0 }] };
const e2 = { id: "b", type: "TYT", date: "2026-11-15", createdAt: "2026-11-15T10:00:00Z", results: { matematik: { d: 18, y: 10 }, turkce: { d: 36, y: 1 }, sosyal: { d: 16, y: 1 }, fen: { d: 9, y: 5 } } };
const arch = { id: "y", type: "TYT", date: "", examYear: 2021, source: "yks-archive", createdAt: "2026-12-01T00:00:00Z", results: { matematik: { d: 1, y: 0 } } };
assert.equal(M.signature([]), "");
const s1 = M.signature([e1]), s2 = M.signature([e1, e2]);
assert.notEqual(s1, s2, "new exam changes signature");
assert.equal(M.signature([e1, e2, arch]), s2, "archive imports do not trigger a rebuild");
assert.notEqual(M.signature([e1, Object.assign({}, e2, { updatedAt: "2026-11-16T00:00:00Z" })]), s2, "editing an exam triggers a rebuild");

/* --- Zayıf konular: deneme konu analizi + yanlış defteri, ders eşlemesi --- */
const an = App.examPlan.analyze([e1, e2], "tyt");
const mistakes = [
  { key: "11/matematik/u1/k1", mastered: false }, { key: "11/matematik/u2/k3", mastered: false, label: "Limit" },
  { key: "10/fizik/u1/k1", mastered: false }, { key: "10/fizik/u1/k1", mastered: true }, { key: "9/kimya/u1/k1" }, { label: "no key" }
];
const topics = M.weakTopics(an.rows, mistakes, (k) => (k === "10/fizik/u1/k1" ? "Fizik Bilimine Giriş" : null));
assert.equal(topics["TYT:matematik"][0].topic, "Türev", "exam topic with most lost nets comes first (5 + 1 mistake)");
assert.equal(topics["TYT:matematik"][0].weight, 6);
assert.ok(topics["TYT:matematik"].some((x) => x.topic === "Limit" && x.source === "mistakes"), "mistake-log outcomes are included");
assert.ok(topics["TYT:fen"].some((x) => x.topic === "Fizik Bilimine Giriş"), "physics outcome maps to TYT science");
assert.equal(topics["TYT:fen"].length, 2, "mastered mistakes are ignored; chemistry counted");
assert.equal(topics["TYT:turkce"], undefined, "no topics invented for subjects without data");
assert.equal(M.CURRICULUM_MAP["AYT:tarih2"].includes("inkilap"), true);

/* --- Hedef ağırlıkları: Puan ve Hedef'in gereken net farkı --- */
const TYPES = { TYT: { base: 100, tyt: { turkce: 3.3, sosyal: 3.4, matematik: 3.3, fen: 3.4 }, ayt: {} } };
const req = App.goalCalc.requiredNets("TYT", { TYT: { turkce: 35, sosyal: 15, matematik: 17, fen: 8 } }, 60, TYPES, App.data.exams);
const w = M.targetWeights(an.rows, req);
assert.ok(w["TYT:matematik"] > w["TYT:turkce"], "subject with larger needed gap weighs more");
assert.equal(M.targetWeights(an.rows, App.goalCalc.requiredNets("TYT", {}, -10, TYPES, App.data.exams)), null, "target already reached → fall back to lost nets");
assert.equal(M.targetWeights(an.rows, null), null);

/* --- Plan üretimi dış ağırlık ve konularla --- */
const res = App.examPlan.build([e1, e2], { focus: "tyt", weights: w, topics, weightMode: "target-score" });
assert.equal(res.ok, true);
assert.equal(res.weightMode, "target-score");
const blocks = (id) => res.rows.find((r) => r.key === id).blocks;
assert.ok(blocks("TYT:matematik") >= blocks("TYT:turkce"), "math gets at least as many blocks as Turkish");
assert.ok(res.blocks.some((b) => /Türev/.test(b.note || "")), "weak topic appears in block notes");
const plain = App.examPlan.build([e1, e2], { focus: "tyt" });
assert.equal(plain.weightMode, "lost-nets", "existing manual flow unchanged without overrides");

/* --- Sahiplik: elle düzenlenmiş program üzerine yazılmaz --- */
assert.equal(M.ownership(null), "empty");
assert.equal(M.ownership({ blocks: [] }), "empty");
const at = "2026-12-15T10:00:00.000Z";
assert.equal(M.ownership({ blocks: [{ auto: true }], updatedAt: at, autoPlan: { at } }), "auto");
assert.equal(M.ownership({ blocks: [{ auto: true }], updatedAt: "2026-12-15T11:00:00.000Z", autoPlan: { at } }), "manual", "edited after auto build");
assert.equal(M.ownership({ blocks: [{ auto: true }, { id: "x" }], updatedAt: at, autoPlan: { at } }), "manual", "user-added block");
assert.equal(M.ownership({ blocks: [{ id: "x" }], updatedAt: at }), "manual");

/* --- Gelecek hafta --- */
assert.equal(M.nextMonday(new Date(2026, 11, 15, 12)), "2026-12-21", "Tuesday → next Monday");
assert.equal(M.nextMonday(new Date(2026, 11, 14, 8)), "2026-12-21", "Monday → following Monday");
assert.equal(M.nextMonday(new Date(2026, 11, 20, 23)), "2026-12-21", "Sunday → next day");

/* --- Bağlantılar --- */
const html = read("index.html");
assert.ok(html.indexOf("exam-plan.js") < html.indexOf("auto-plan-model.js") && html.indexOf("auto-plan-model.js") < html.indexOf("auto-plan.js\""), "script order");
assert.match(read("js/app.js"), /App\.autoPlan\?\.init\(\)/);
assert.equal((read("js/modules/exams.js").match(/App\.autoPlan\?\.cardHtml\(\)/g) || []).length, 2, "card on both exam dashboard states");
assert.match(read("js/modules/schedule.js"), /App\.autoPlan\.cardHtml\(\)/);
assert.match(read("js/core/storage.js"), /emit\(s, \{ restore: true \}\)/, "restore is distinguishable from new data");
assert.match(read("js/modules/auto-plan.js"), /o\.restore \|\| o\.fromSync\)\) \{ rebaseline\(\)/, "restore/sync never rebuild the plan");
console.log("Auto weekly plan: exam signature, weak topics (exam analysis + mistake log), target-score weights, plan build overrides, ownership protection and wiring verified.");
