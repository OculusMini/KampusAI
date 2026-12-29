import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { Kota } from "../server/worker.js";
import { TrainingContributions } from "../server/training-contributions.mjs";
import admin from "../site/admin/worker.mjs";

function state() {
  const db = new DatabaseSync(":memory:");
  return { db, storage: { sql: { exec(query, ...args) {
    const statement = db.prepare(query);
    if (/^SELECT /i.test(query)) return { toArray: () => statement.all(...args), one: () => statement.get(...args) };
    statement.run(...args);
    return {};
  } } } };
}
const quotaState = state(), contributionState = state();
const kota = new Kota(quotaState, {});
const contributions = new TrainingContributions(contributionState);
const asBinding = object => ({ idFromName: name => name, get: () => ({ fetch: url => object.fetch(new Request(url)) }) });
const owner = "owner.test", password = "Example-user-password-test";
const salt = Buffer.alloc(16, 2);
const digest = pbkdf2Sync(owner + "\0" + password, salt, 100000, 32, "sha256").toString("hex");
const env = { ADMIN_LOGIN: salt.toString("hex") + "." + digest + "." + "a".repeat(64),
  KOTA: asBinding(kota), CONTRIBUTIONS: asBinding(contributions),
  LOGIN_RATE: { limit: async () => ({ success: true }) }, ASSETS: { fetch: () => new Response("body {margin:0}") } };
const base = "https://panel.example.test";
const fetchAdmin = (path, cookie, cfg = env, method = "GET") =>
  admin.fetch(new Request(base + path, { method, headers: { Cookie: cookie || "", "cf-access-authenticated-user-email": owner } }), cfg, {});
async function authenticate() {
  const result = await admin.fetch(new Request(base + "/giris", { method: "POST", headers: { Origin: base },
    body: new URLSearchParams({ username: owner, password }) }), env, {});
  assert.equal(result.status, 303);
  return result.headers.get("Set-Cookie").split(";")[0];
}
let cookie = await authenticate();

assert.match(await (await fetchAdmin("/")).text(), /Yönetim girişi/);
for (const path of ["/veri", "/panel.css"]) {
  assert.equal((await fetchAdmin(path)).status, 403, "A caller-supplied identity header cannot grant access");
  assert.equal((await fetchAdmin(path, cookie, { ...env, ADMIN_LOGIN: undefined })).status, 403);
}
assert.equal((await fetchAdmin("/veri", cookie, env, "POST")).status, 405);
assert.match((await fetchAdmin("/panel.css", cookie)).headers.get("content-type"), /text\/css/);
assert.match((await fetchAdmin("/", cookie)).headers.get("cache-control"), /no-store/);

const originalClock = Date.now;
let now = Date.UTC(2026, 10, 19, 15);
Date.now = () => now;
const seed = (path, data) => kota.fetch(new Request("https://quota.invalid/" + path, { method: "POST", body: JSON.stringify(data) }));
try {
  cookie = await authenticate();
  for (const [cihaz, platform] of [["first", "windows"], ["first", "windows"], ["second", "android"]])
    await seed("izin", { cihaz, ip: "internal", platform });
  await seed("izin", { cihaz: "embedding-only", ip: "internal", tur: "e" });
  await seed("kullanildi", { model: "fixture", fallback: true, ms: 1450 });
  await seed("kullanildi", { failed: true });
  const insert = contributionState.db.prepare("INSERT INTO contributions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  for (const [i, status] of ["pending", "verified", "rejected"].entries()) {
    insert.run(String(i), "private-owner", i === 1 ? "photo" : "text", "Private question", null, 10, null, "", "test", String(i), now - i * 20 * 86400000, status, null, null);
  }
  const globalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith("/surum.json")) return Response.json({ app: "kampusai", version: "1.89.0", date: "2026-11-19",
      files: [{ name: "KampusAI.exe", bytes: 2000, sha256: "c".repeat(64) }] });
    assert.equal(url, "https://api.itch.io/profile/games");
    assert.equal(options.headers.authorization, "Bearer fixture-secret-stats");
    return Response.json({ games: [
      { url: "https://example.invalid/kampusai", downloads_count: 42 },
      { url: "http://alposquix.itch.io/kampusai/", downloads_count: 19, views_count: 78 },
    ] });
  };
  const setup = { ...env, ITCH_STATS_TOKEN: "fixture-secret-stats" };
  const first = await (await fetchAdmin("/veri", cookie, setup)).json();
  assert.equal(first.downloads, 19);
  assert.equal(first.itch.data.views, 78);
  assert.equal(first.release.version, "1.89.0");
  assert.deepEqual(first.ai.today, { day: "2026-11-19", requests: 3, devices: 2, answers: 1, errors: 1, limited: 0, fallback: 1, responseSamples: 1, averageResponseMs: 1450 });
  assert.deepEqual(first.ai.byPlatform, [{ name: "windows", count: 1 }, { name: "android", count: 1 }]);
  assert.deepEqual(first.ai.byModel, [{ name: "fixture", count: 1 }]);
  const { days, byKind, byGrade, ...counts } = first.contributions;
  assert.deepEqual(counts, { total: 3, pending: 1, verified: 1, rejected: 1, photo: 1, last30: 2 });
  assert.equal(days.length, 2);
  assert.equal(byKind.find(item => item.name === "photo").count, 1);
  assert.deepEqual(byGrade, [{ name: 10, count: 3 }]);
  assert.equal((await fetchAdmin("/rapor.csv")).status, 403);
  const csv = await fetchAdmin("/rapor.csv", cookie, setup);
  assert.match(csv.headers.get("content-disposition"), /attachment/);
  assert.match(await csv.text(), /"Toplam indirme","[^"]+","19"/);
  assert.doesNotMatch(JSON.stringify(first), /Private question|private-owner|fixture-secret|embedding-only/);
  now += 86400000;
  cookie = await authenticate();
  const second = await (await fetchAdmin("/veri", cookie, { ...env, CONTRIBUTIONS: undefined })).json();
  assert.equal(second.contributions, null);
  assert.equal(second.downloads, null);
  assert.equal(second.ai.today.devices, 0);
  assert.deepEqual(second.ai.days[0], { day: "2026-11-19", requests: 3, devices: 2, answers: 1 });
  assert.equal((await fetchAdmin("/veri", "invalid")).status, 403);
  const html = await (await fetchAdmin("/", cookie)).text();
  assert.match(html, /Eğitim katkıları/);
  assert.match(html, /Toplam indirme/);
  assert.match(html, /Veri bağlantıları/);
  assert.doesNotMatch(html, /Private question|private-owner/);
  globalThis.fetch = globalFetch;
} finally {
  Date.now = originalClock;
}
console.log("Admin panel: owner-only page, JSON and CSS, denied spoofed and other identities, exact itch.io project match, private aggregates, deduplication, status and daily history passed.");
