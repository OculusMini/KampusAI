import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const prefs = new Map(),
  App = {
    data: {},
    router: { register() {} },
    utils: { esc: String },
    prefs: { get: (k, d) => prefs.get(k) ?? d, set: (k, v) => prefs.set(k, v) },
  };
const c = vm.createContext({
  App,
  console,
  Date,
  Math,
  Set,
  Map,
  Number,
  Uint8Array,
  Float32Array,
});
for (const f of [
  "js/data/discovery.js",
  "js/modules/reverse-tutor.js",
])
  vm.runInContext(fs.readFileSync(f, "utf8"), c, { filename: f });
const selected = [{ id: "9/fizik/u1/k1", title: "Kuvvet" }],
  turns = [{ role: "user", text: "Net kuvvet sıfırsa ivme sıfır olur." }];
const feedback = App.reverseTutor.evaluate(
  {
    reply: "Neden?",
    checks: [
      { id: selected[0].id, status: "covered", evidence: "Net kuvvet sıfırsa" },
    ],
    misconceptions: [],
    next: [],
  },
  selected,
  turns,
);
assert.equal(feedback.checks[0].status, "covered");
const fake = App.reverseTutor.evaluate(
  {
    reply: "Neden?",
    checks: [{ id: selected[0].id, status: "covered", evidence: "uydurma" }],
    misconceptions: [],
    next: [],
  },
  selected,
  turns,
);
assert.equal(fake.checks[0].status, "unclear");
assert.throws(() => App.reverseTutor.evaluate({}, selected, turns));
assert.equal(App.data.discovery.modules.length, 1);
assert.ok(!App.data.discovery.modules.some(m=>m[0]==="deney-raporu"), "lab report module removed with Documents");
assert.ok(!App.data.discovery.modules.some(m=>m[0]==="tarih-haritasi"));
for (const f of ["sensor-lab", "sensor-workbench", "phone-physics", "seismograph", "planetarium", "haptic-graph", "discovery-model", "discovery-vision", "onboarding"])
  assert.equal(fs.existsSync(`js/modules/${f}.js`), false, f);
console.log(
  "Bana Öğret: evidence validation passed; device measurement and discovery tools stay removed.",
);
