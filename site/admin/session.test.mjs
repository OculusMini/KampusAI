import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import admin from "./worker.mjs";

const username = "Yönetici.özel";
const password = "Örnek güvenli test parolası-92";
const salt = Buffer.alloc(16, 7);
const digest = pbkdf2Sync(username + "\0" + password, salt, 100000, 32, "sha256").toString("hex");
const base = "https://admin.test";
let allowed = true;
const env = { ADMIN_LOGIN: salt.toString("hex") + "." + digest + "." + "c".repeat(64),
  LOGIN_RATE: { limit: async () => ({ success: allowed }) } };
const get = (route, cookie) => admin.fetch(new Request(base + route, { headers: cookie ? { Cookie: cookie } : {} }), env, {});
const post = (route, user, pass, origin = base) => admin.fetch(new Request(base + route, {
  method: "POST", headers: { Origin: origin }, body: new URLSearchParams({ username: user, password: pass }),
}), env, {});

const loginPage = await get("/");
assert.equal(loginPage.headers.get("referrer-policy"), "same-origin");
const page = await loginPage.text();
assert.match(page, /name="username"/);
assert.match(page, /name="password"/);
assert.doesNotMatch(page, /Yönetici\.özel/);
assert.equal((await get("/veri")).status, 403);
assert.equal((await post("/giris", username, password, "https://other.test")).status, 403);
assert.equal((await post("/giris", username, password, "null")).status, 403);
assert.equal((await post("/giris", "Baskasi", password)).status, 403);
assert.equal((await post("/giris", username, "Yanlış-örnek-parola!")).status, 403);
assert.equal((await post("/giris", username, password.repeat(80))).status, 403);
allowed = false;
assert.equal((await post("/giris", username, password)).status, 429);
allowed = true;
const login = await post("/giris", username, password);
assert.equal(login.status, 303);
const header = login.headers.get("set-cookie");
assert.match(header, /; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800/);
assert.ok(!header.includes(password));
const cookie = header.split(";")[0];
assert.equal((await get("/veri", cookie)).status, 200);
assert.match(await (await get("/", cookie)).text(), /Yönetim paneli/);
const forged = cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0");
assert.equal((await get("/veri", forged)).status, 403);
const now = Date.now;
try {
  Date.now = () => now() + 9 * 3600000;
  assert.equal((await get("/veri", cookie)).status, 403);
} finally {
  Date.now = now;
}
const rotated = { ...env, ADMIN_LOGIN: env.ADMIN_LOGIN.slice(0, -64) + "d".repeat(64) };
assert.equal((await admin.fetch(new Request(base + "/veri", { headers: { Cookie: cookie } }), rotated, {})).status, 403);
assert.match((await post("/cikis", "", "")).headers.get("set-cookie"), /Max-Age=0/);
console.log("Panel username and password, failed attempts, input bounds, rate limiting, session signing, rotation, expiry and logout passed.");
