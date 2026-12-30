import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const environment = { App: {} };
for (const file of ["study-method-model", "learning182-model"])
  vm.runInNewContext(fs.readFileSync(new URL("../js/modules/" + file + ".js", import.meta.url), "utf8"), environment);
const { studyMethodModel: M, learning182Model: L } = environment.App;
const now = 1700000000000;
const paired = Object.keys(M.topics).map((topic, index) => {
  let row = M.create(topic, index);
  const seen = new Set();
  const phases = [];
  for (let step = 0; step < 4; step++) {
    const current = M.state(row, now);
    seen.add(current.item.text[0]);
    phases.push(current.phase);
    row = M.answer(row, current.item.answer, step === 2 ? 12000 : 6000, now);
  }
  assert.equal(phases.join(" "), index % 2 ? "practice example example practice" : "example practice practice example");
  assert.equal(M.state(row, now + M.WEEK - 1).phase, "waiting");
  assert.throws(() => M.answer(row, "10", 200, now + M.WEEK - 1));
  assert.throws(() => M.answer(row, "text", 200, now + M.WEEK));
  while (row.responses.length < 8) {
    const current = M.state(row, now + M.WEEK);
    assert.equal(current.phase, "check");
    assert.ok(!seen.has(current.item.text[0]));
    seen.add(current.item.text[0]);
    row = M.answer(row, current.item.answer + (current.step.method === "problem-first" ? 0 : 1), 200, now + M.WEEK);
  }
  assert.equal(M.state(row, now + M.WEEK).phase, "done");
  assert.throws(() => M.answer(row, 10, 200, now + M.WEEK));
  return row;
});
assert.equal(M.report(paired.slice(0, 2)).preferred, null);
assert.equal(M.report(paired).preferred, "problem-first");
assert.equal(M.report(paired).results["problem-first"].correct, 6);
assert.equal(M.report(paired).results["example-first"].correct, 0);
assert.equal(M.report(paired).results["example-first"].studyMs + M.report(paired).results["problem-first"].studyMs, 90000);
assert.equal(M.report(paired.concat(paired)).pairs, 3);
assert.equal(M.report([{ ...paired[0], demo: true }, ...paired.slice(1)]).pairs, 2);
const malformed = JSON.parse(JSON.stringify(paired[0]));
malformed.responses[4].at--;
assert.equal(M.valid(malformed), false);
const rec = { key: "9/matematik/t1/k1" };
const plan = L.plan({ recommendation: rec, studyMethod: "problem-first" });
assert.equal(plan[0].id, "practice");
assert.equal(plan[1].id, "lesson");
assert.equal(plan.reduce((total, task) => total + task.minutes, 0), 20);
for (const minutes of [20, 40, 60]) assert.equal(L.plan({ minutes, recommendation: rec }).reduce((total, task) => total + task.minutes, 0), minutes);
assert.equal(L.plan({ recommendation: rec, studyMethod: "example-first" })[0].id, "lesson");
console.log("Yöntem karşılaştırması: eşleşmiş sorular, sıra değişimi, yedi günlük sınır, demo ayrımı ve günlük plan geçti.");
