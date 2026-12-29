import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const A = require("../js/data/yks-archive.js"), D = require("../js/data/learning-diagnostics.js");
assert.deepEqual(A.years, [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018]);
const index = A.list();
assert.equal(index.length, 243);
assert.equal(new Set(index.map(row => row.key)).size, index.length);
assert.equal(new Set(index.map(row => row.url)).size, 63);
for (const {year, url} of index) {
  assert.match(url, /^https:\/\/dokuman\.osym\.gov\.tr\/pdfdokuman\//);
  assert.ok(url.includes("/" + year + "/"));
}
assert.equal(A.list({year: 2024, exam: "YDT"}).length, 5);
assert.deepEqual(A.list({year: 2019, exam: "AYT", subject: "AYT-kim"})[0].range, [15, 27]);
for (const year of A.years) {
  const count = exam => A.list({year, exam}).filter(row => !row.alternative).reduce((n, row) => n + row.range[1] - row.range[0] + 1, 0);
  assert.deepEqual(["TYT", "AYT", "YDT"].map(count), [120, 160, 400]);
}
const ctx = { App: { data: {} } };
vm.runInNewContext(fs.readFileSync(new URL("../js/data/content-index.js", import.meta.url), "utf8"), ctx);
const lessons = new Set(Object.entries(ctx.App.data.contentIndex).flatMap(([key, entry]) => entry.u.flatMap(u => u.outcomes.map(o => key + "/" + u.id + "/" + o.id))));
for (const [key, pair] of Object.entries(D.targets)) {
  assert.ok(lessons.has(key), key);
  assert.ok(lessons.has(D.pairs[pair].lesson), pair);
  assert.notEqual(D.pairs[pair].lesson, key);
}
assert.deepEqual(D.assess(D.pairs.powers.items, [1, 0]), [true, true]);
assert.deepEqual(D.assess(D.pairs.powers.items, [2, null]), [false, false]);
const math = {id:"a", key:"12/matematik/u5/k3", q:"Fonksiyon grafiğinde y eksenini oku.", chosen:1, answer:0};
const physics = {id:"b", key:"11/fizik/u2/k1", q:"Hareket grafiği için düşey eksen nasıl okunur?", chosen:0, answer:1};
assert.equal(D.crossSubject([math, {...math, id:"same"}, {...physics, demo:true}]).length, 0);
assert.equal(D.crossSubject([math, {...physics, q:math.q}]).length, 0);
assert.equal(D.crossSubject([math, {...physics, chosen:-1}]).length, 0);
assert.equal(D.crossSubject([math, {...physics, chosen:physics.answer}]).length, 0);
assert.equal(D.crossSubject([math, physics], {b:"none"}).length, 0);
const [graph] = D.crossSubject([math, {...math,id:"same"}, physics]);
assert.equal(graph.skill, "graph");
assert.equal(graph.evidence.length, 2);
assert.equal(D.crossSubject([math, {...physics,q:"İkinci test sorusu."}], {b:"graph"})[0].evidence[1].manual, true);
console.log("YKS: 9 yıl, 63 kitapçık ve 243 ders bölümü. Öğrenme: eşleme, yanlış kayıtları ve kısa kontroller geçti.");
