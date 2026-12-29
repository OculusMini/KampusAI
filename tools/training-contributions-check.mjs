
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { TrainingContributions, handleContributions } from "../server/training-contributions.mjs";
import { createRequire } from "node:module";

const db = new DatabaseSync(":memory:");
const sql = { exec(query, ...args) {
  const statement = db.prepare(query);
  if (/^\s*SELECT/i.test(query)) return { toArray: () => statement.all(...args), one: () => statement.get(...args) };
  statement.run(...args);
  return {};
} };
const store = new TrainingContributions({ storage: { sql } });
const env = { CONTRIBUTIONS_ENABLED: "1", CONTRIBUTION_REVIEW_KEY: "c".repeat(64), CONTRIBUTIONS: {
  idFromName: name => name, get: () => store
}};
const origin = "https://app.invalid";
const route = "/egitim-katkilari";
const review = "/operator/training/";
const ownerA = "a".repeat(64), ownerB = "b".repeat(64);
const send = (method, pathname, owner, input, config = env) => handleContributions(new Request(origin + pathname, {
  method, headers: { Authorization: "Bearer " + owner }, body: input ? JSON.stringify(input) : undefined
}), config);
const draft = { id: crypto.randomUUID(), kind: "text", text: "12 − 4 işlemi kaçtır?", solution: "yanlış etiketi", consent: "2026-11-16-v1" };

assert.equal((await send("POST", route, ownerA, draft, { ...env, CONTRIBUTIONS_ENABLED: "" })).status, 503);
assert.equal((await send("POST", route, ownerA, { ...draft, consent: "" })).status, 400);
assert.equal((await send("POST", route, ownerA, { ...draft, text: "iletisim test@kampus.invalid" })).status, 400);
assert.equal((await send("POST", route, ownerA, { ...draft, kind: "photo" })).status, 400);
assert.equal((await send("POST", route, ownerA, draft)).status, 201);
assert.equal((await send("POST", route, ownerA, draft)).status, 200);
assert.equal((await send("POST", route, ownerA, { ...draft, id: crypto.randomUUID() })).status, 409);
assert.deepEqual((await (await send("GET", route, ownerB)).json()).items, []);
assert.equal((await send("DELETE", route + "/" + draft.id, ownerB)).status, 200);
assert.equal((await send("GET", review + "pending", ownerA)).status, 401);
let pending = await (await send("GET", review + "pending", env.CONTRIBUTION_REVIEW_KEY)).json();
assert.equal(pending.count, 1);
assert.equal(pending.items[0].solution, null);
assert.equal((await send("POST", review + draft.id, env.CONTRIBUTION_REVIEW_KEY, { status: "verified" })).status, 400);
assert.equal((await send("POST", review + draft.id, env.CONTRIBUTION_REVIEW_KEY, {
  status: "verified", solution: "12 − 4 = 8", reference: "Tamsayı işlemleri"
})).status, 200);
const ready = await (await send("GET", review + "verified", env.CONTRIBUTION_REVIEW_KEY)).json();
assert.equal(ready.count, 1);
assert.equal(ready.items[0].solution, "12 − 4 = 8");
assert.equal((await send("DELETE", route + "/" + draft.id, ownerA)).status, 200);
assert.equal((await (await send("GET", review + "verified", env.CONTRIBUTION_REVIEW_KEY)).json()).count, 0);

const automatic = { ...draft, consent: "2026-11-16-auto-v2" };
for (let index = 0; index < 205; index++) {
  assert.equal((await send("POST", route, ownerA, {
    ...automatic, id: crypto.randomUUID(), text: "Doğrulama örneği " + index
  })).status, 201);
}
const firstPage = await (await send("GET", route, ownerA)).json();
assert.equal(firstPage.items.length, 200);
assert.equal(typeof firstPage.next, "string");
const lastPage = await (await send("GET", route + "?before=" + firstPage.next, ownerA)).json();
assert.equal(lastPage.items.length, 5);
assert.equal(lastPage.next, null);
assert.equal(new Set([...firstPage.items, ...lastPage.items].map(item => item.id)).size, 205);
assert.equal((await send("GET", route + "?before=invalid", ownerA)).status, 400);
assert.equal(db.prepare("SELECT count(*) AS n FROM contributions WHERE consent=?").get(automatic.consent).n, 205);

const { inspect } = createRequire(import.meta.url)("../js/ai/scientific-audit.js");
assert.equal(inspect("1. 12 - 4 = 8 N.").issues.length, 0);
assert.equal(inspect("2. 12 - 4 = 9 N.").issues[0].rule, "arithmetic");
assert.equal(inspect("36 km/h = 10 m/s.").issues.length, 0);
assert.equal(inspect("36 km/h = 12 m/s.").issues[0].rule, "unit-conversion");
console.log("Contribution consent, retry, user isolation, verified answers, deletion and numerical checks passed.");

