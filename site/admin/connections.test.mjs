import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import panel, { AdminConnections } from "./worker.mjs";

const username = "test-user", password = "test dashboard password";
const salt = Buffer.alloc(16, 5);
const verifier = pbkdf2Sync(username + "\0" + password, salt, 100000, 32, "sha256").toString("hex");
const memory = new Map();
const storage = {
  get: async key => memory.get(key),
  put: async (key, value) => memory.set(key, value),
  delete: async key => memory.delete(key),
  transaction: fn => fn(storage),
};
const key = "test-read-only-statistics-key";
const env = { ADMIN_LOGIN: [salt.toString("hex"), verifier, "a".repeat(64)].join("."),
  ADMIN_CONNECTION_KEY: "b".repeat(64), LOGIN_RATE: { limit: async () => ({ success: true }) } };
const datasource = new AdminConnections({ storage }, env);
env.ADMIN_CONNECTIONS = { idFromName: x => x, get: () => ({ fetch: (url, init) => datasource.fetch(new Request(url, init)) }) };

const clock = Date.now, original = globalThis.fetch;
let now = Date.now(), count = 0, fail = false;
let providerStatus;
Date.now = () => now;
globalThis.fetch = async (url, options) => {
  if (url.endsWith("/surum.json")) return Response.json({ app: "kampusai", version: "1.89.0", files: [] });
  assert.equal(url, "https://api.itch.io/profile/games");
  count++;
  if (providerStatus) return providerStatus.clone();
  if (fail) return Response.json({ errors: ["missing scope"] }, { status: 403 });
  if (options.headers.authorization !== "Bearer " + key)
    return Response.json({ errors: ["invalid key"] }, { status: 403 });
  return Response.json({ games: [{ url: "https://another.itch.io/kampusai", downloads_count: 300 },
    { url: "http://AlposquiX.itch.io/kampusai/", downloads_count: 27, views_count: 54 }] });
};

const base = "https://panel.test";
const post = (path, fields, cookie, origin = base) => panel.fetch(new Request(base + path, {
  method: "POST", headers: { cookie: cookie || "", origin }, body: new URLSearchParams(fields),
}), env);
const data = async cookie => (await panel.fetch(new Request(base + "/veri", { headers: { cookie } }), env)).json();
try {
  const fields = { apiKey: key };
  assert.equal((await post("/baglantilar/itch", fields)).status, 403);
  assert.equal(count, 0);
  const login = await post("/giris", { username, password });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal((await post("/baglantilar/itch", fields, cookie, "https://other.test")).status, 403);
  const connected = await post("/baglantilar/itch", fields, cookie);
  assert.equal(connected.status, 303);
  assert.match(connected.headers.get("location"), /baglanti=connected/);
  assert.ok(memory.get("itch").ciphertext.length > key.length);
  assert.doesNotMatch(JSON.stringify(memory.get("itch")), /test-read-only-statistics-key/);
  const initial = await data(cookie);
  assert.equal(initial.downloads, 27);
  assert.equal(initial.itch.data.views, 54);
  assert.equal(initial.release.version, "1.89.0");
  assert.doesNotMatch(JSON.stringify(initial), /ciphertext|test-read-only-statistics-key/);
  assert.equal(count, 1, "A second dashboard fetch reads the cache");
  const rejected = await post("/baglantilar/itch", { apiKey: "invalid-replacement-key" }, cookie);
  assert.match(rejected.headers.get("location"), /baglanti=invalid/);
  assert.equal((await data(cookie)).itch.status, "connected", "Invalid replacement preserves existing connection");
  const issues = [
    [new Response("<h1>Blocked</h1>", { status: 403, headers: { "content-type": "text/html" } }), "unavailable"],
    [new Response(null, { status: 429 }), "limited"],
    [Response.json({ games: [] }), "project"],
  ];
  for (const [mock, status] of issues) {
    providerStatus = mock;
    const attempt = await post("/baglantilar/itch", fields, cookie);
    assert.equal(new URL(attempt.headers.get("location"), base).searchParams.get("baglanti"), status);
    assert.equal((await data(cookie)).itch.status, "connected");
  }
  providerStatus = null;
  fail = true;
  now += 6 * 60 * 1000;
  const stale = await data(cookie);
  assert.equal(stale.itch.status, "permission");
  assert.equal(stale.downloads, 27, "Latest successful count retained on provider failure");
  const removed = await post("/baglantilar/itch/kaldir", {}, cookie);
  assert.match(removed.headers.get("location"), /baglanti=removed/);
  assert.equal((await data(cookie)).downloads, null);
} finally {
  Date.now = clock;
  globalThis.fetch = original;
}
console.log("Connection authorization, encrypted storage, project matching, cached downloads/views, credential replacement, stale data, and removal passed.");
