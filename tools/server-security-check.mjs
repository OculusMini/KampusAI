/* Sunucu ve yerel ağ güvenliği: kaynak (CORS), gövde sınırı, SQL, hata sızıntısı, dosya yolu, bağlantı kodu.
   Ağ ya da gerçek yapay zekâ çağrısı yapılmaz; sahte bağlamalar kullanılır. */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
const root = path.resolve(import.meta.dirname, ".."), require = createRequire(import.meta.url);
const errorLog = console.error; console.error = () => {};          // beklenen sunucu günlükleri çıktıyı doldurmasın

/* ---------- Worker ---------- */
const { default: worker, SyncRoom, Kota } = await import("../server/worker.js");
const URL0 = "https://api.example", APP = "app://local", EVIL = "https://evil.example";
const call = (p, { method = "GET", origin, headers = {}, body, env = {}, duplex } = {}) =>
  worker.fetch(new Request(URL0 + p, { method, headers: { ...(origin ? { Origin: origin } : {}), ...headers }, body, ...(duplex ? { duplex } : {}) }), env, {});
const acao = (r) => r.headers.get("Access-Control-Allow-Origin");
let r = await call("/v1beta/models", { method: "OPTIONS", origin: EVIL });
assert.equal(r.status, 403); assert.equal(acao(r), null, "yabancı kaynağa ön istek izni verilmez");
r = await call("/v1beta/models", { method: "OPTIONS", origin: APP });
assert.equal(r.status, 204); assert.equal(acao(r), APP); assert.match(r.headers.get("Vary"), /Origin/);
r = await call("/v1beta/models", { origin: EVIL });
assert.equal(r.status, 403); assert.equal(acao(r), null);
r = await call("/v1beta/models", { origin: "https://kampusai.example", env: { ORIGINS: "https://kampusai.example" } });
assert.equal(acao(r), "https://kampusai.example", "ORIGINS ayarı geçerli");
r = await call("/health", { origin: EVIL });
assert.equal(acao(r), "*", "durum ucu herkese açık");
assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff");

// Boyutu bildirilmeyen (parçalı) büyük gövde de sınırda kesilir
const flood = (mb) => { let left = mb; const part = new Uint8Array(1024 * 1024).fill(97); return new ReadableStream({ pull(c) { if (left-- > 0) c.enqueue(part); else c.close(); } }); };
const never = { idFromName: (x) => x, get: () => ({ fetch: () => { throw new Error("odaya ulaşmamalı"); } }) };
r = await call("/sync/ABCDEFGHJKLM", { method: "POST", origin: APP, body: flood(26), duplex: "half", env: { SYNC: never } });
assert.equal(r.status, 413, "eşitleme gövdesi sınırlı");
r = await call("/studyroom/ABCDEFGHJKLMNPQRSTUV", { method: "POST", origin: APP, body: flood(1), duplex: "half", env: { STUDY: never } });
assert.equal(r.status, 413, "çalışma odası gövdesi sınırlı");
r = await call("/v1beta/models/gemini-3.5-flash-lite:generateContent", { method: "POST", origin: APP, body: flood(9), duplex: "half", env: { GEMINI_API_KEY: "x" } });
assert.equal(r.status, 413, "yapay zekâ gövdesi sınırlı");

// İç hata ayrıntısı dışarı çıkmaz
const broken = { idFromName: (x) => x, get: () => ({ fetch: () => { throw new Error("SECRET-STACK table sayac"); } }) };
for (const [p, env] of [["/sync/ABCDEFGHJKLM", { SYNC: broken }], ["/teacher/login", { TEACHER_APPLICATIONS: broken }]]) {
  r = await call(p, { method: "POST", origin: APP, headers: { "content-type": "application/json" }, body: "{}", env });
  assert.equal(r.status, 500, p); assert.doesNotMatch(await r.text(), /SECRET|sayac/, p);
}

// SQL: değerler yalnız bağlı değişkenle verilir
for (const f of fs.readdirSync(path.join(root, "server")).filter((x) => /\.m?js$/.test(x))) {
  const source = fs.readFileSync(path.join(root, "server", f), "utf8");
  for (const m of source.matchAll(/\bexec\(\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)\s*(.)/g)) assert.notEqual(m[1], "+", f + ": SQL metnine değer eklenmiş");
  assert.doesNotMatch(source, /\bexec\(\s*`[^`]*\$\{/, f + ": SQL şablonuna değer eklenmiş");
}
{
  const { DatabaseSync } = require("node:sqlite"), db = new DatabaseSync(":memory:");
  const sql = { exec: (q, ...v) => { const s = db.prepare(q), rows = /^\s*(SELECT)/i.test(q) ? s.all(...v) : (s.run(...v), []); return { toArray: () => rows, one: () => rows[0] }; } };
  const kota = new Kota({ storage: { sql } }, {});
  assert.equal(kota.gun(), kota.gun()); assert.equal(kota.say("gun:" + kota.gun()), 1);
  const room = new SyncRoom({ storage: { sql } }), post = (b) => room.fetch(new Request("https://s/", { method: "POST", body: b }));
  for (const bad of ["null", "[]", "3", "{"]) assert.equal((await post(bad)).status, 400, "bozuk eşitleme gövdesi: " + bad);
  const res = await (await post(JSON.stringify({ changes: [{ s: "exams", id: "a", u: 5, d: {} }, { s: "sayac", id: "b", u: 5 }, { s: "exams", id: "c", u: 1e300 }, null] }))).json();
  assert.equal(res.applied, 1, "bilinmeyen tablo ve geçersiz zaman atlanır");
}

/* ---------- Masaüstü: dosya sunumu ---------- */
const { serveStatic, proxyOllama, cspFor } = require("../desktop/server.js");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kampusai-sec-"));
try {
  const app = path.join(tmp, "app"); fs.mkdirSync(path.join(app, "js", "core"), { recursive: true }); fs.mkdirSync(path.join(tmp, "app-secret"));
  fs.writeFileSync(path.join(tmp, "secret.txt"), "gizli"); fs.writeFileSync(path.join(tmp, "app-secret", "x.txt"), "gizli");
  fs.writeFileSync(path.join(app, "index.html"), "<script>\r\nvar a=1;\r\n</script>");
  fs.copyFileSync(path.join(root, "js/core/csp.js"), path.join(app, "js/core/csp.js"));
  for (const p of ["/../secret.txt", "/%2e%2e/secret.txt", "/..%2fsecret.txt", "/%2e%2e%5csecret.txt", "/..\\secret.txt", "/js/../../secret.txt", "/../app-secret/x.txt", "/%00", "/%E0%A4%A", "/C:/Windows/win.ini"]) {
    const res = await serveStatic(app, p);
    assert.ok(res.status >= 400 && !String(res.body).includes("gizli"), p + " → " + res.status);
  }
  fs.symlinkSync(path.join(tmp, "app-secret"), path.join(app, "link"), "junction");
  assert.equal((await serveStatic(app, "/link/x.txt")).status, 403, "klasör dışına çıkan bağ izlenmez");
  const index = await serveStatic(app, "/"), policy = index.headers["content-security-policy"];
  assert.equal(index.status, 200); assert.match(policy, /script-src 'self' 'wasm-unsafe-eval' 'sha256-/); assert.match(policy, /frame-ancestors 'self'/);
  assert.equal(policy, cspFor(fs.readFileSync(path.join(app, "js/core/csp.js"), "utf8"), "<script>\nvar a=1;\n</script>"), "satır sonu biçimi özeti değiştirmez");
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
assert.equal((await proxyOllama(new Request("http://x/", { method: "PUT", body: "a" }), "/api/tags")).status, 405);
assert.equal((await proxyOllama(new Request("http://x/"), "@evil.example/")).status, 400, "hedef adres değiştirilemez");

/* ---------- Masaüstü: telefon bağlantısı ---------- */
const { createStationServer, secret } = require("../desktop/station.js");
let token = secret(); assert.equal(token.length, 48);
const station = createStationServer({ getToken: () => token, backend: async () => ({ models: [] }), extraOrigins: ["http://localhost:5173", EVIL, "http://localhost.evil.example"] });
await new Promise((ok) => station.listen(0, "127.0.0.1", ok));
const ask = (p, { method = "GET", headers = {} } = {}) => new Promise((ok, no) => { const q = http.request({ port: station.address().port, host: "127.0.0.1", path: p, method, headers }, (s) => { s.resume(); s.on("end", () => ok(s)); }); q.on("error", no); q.end(); });
try {
  for (const o of [EVIL, "http://localhost.evil.example", "null"]) assert.equal((await ask("/ping", { headers: { Origin: o } })).statusCode, 403, o);
  for (const o of [APP, "https://localhost", "capacitor://localhost", "http://localhost:5173"]) assert.equal((await ask("/ping", { headers: { Origin: o } })).headers["access-control-allow-origin"], o);
  assert.equal((await ask("/ollama/api/tags?token=" + token)).statusCode, 400, "kod adreste taşınmaz");
  assert.equal((await ask("/ollama/api/tags", { headers: { "X-DA-Token": token } })).statusCode, 200);
  assert.equal((await ask("/ollama/api/pull", { headers: { "X-DA-Token": token } })).statusCode, 404, "model yönetimi kapalı");
  assert.equal((await ask("/ollama/api/tags", { method: "POST", headers: { "X-DA-Token": token } })).statusCode, 405);
  const old = token; token = secret();
  assert.equal((await ask("/ollama/api/tags", { headers: { "X-DA-Token": old } })).statusCode, 401, "yenilenen kod eskisini geçersiz kılar");
  assert.equal((await ask("/ollama/api/tags", { headers: { "X-DA-Token": "A".repeat(4000) } })).statusCode, 401);
  for (let i = 0; i < 12; i++) await ask("/ollama/api/tags", { headers: { "X-DA-Token": "YANLIS" } });
  assert.equal((await ask("/ollama/api/tags", { headers: { "X-DA-Token": token } })).statusCode, 429, "çok sayıda yanlış denemeden sonra beklenir");
} finally { station.close(); station.closeAllConnections(); }

/* ---------- Masaüstü: her IPC kanalı çağıranı doğrular ---------- */
const main = fs.readFileSync(path.join(root, "desktop/main.js"), "utf8");
assert.equal((main.match(/ipcMain\.handle\(/g) || []).length, 1, "kanallar yalnız handle() sarmalayıcısıyla açılır");
console.error = errorLog;
console.log("Sunucu ve yerel ağ güvenliği: kaynak, gövde sınırı, SQL, hata, dosya yolu, kod ve IPC denetimleri geçti.");
