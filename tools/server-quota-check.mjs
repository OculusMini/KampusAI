// server-quota-check — Cloudflare sunucusu (server/worker.js): izinli adresler, cihaz kotası, hafıza kotası, kalan hak başlığı.
// Durable Object SQLite'ı node:sqlite ile, Google'ı sahte fetch ile taklit eder; ağ kullanmaz.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { nvidiaEndpoint } from "../server/nvidia-chat.mjs";

process.removeAllListeners("warning");          // worker.js ES modülü; "type: module" uyarısı test çıktısını kirletmesin
assert.equal(nvidiaEndpoint({ NVIDIA_API_KEY: "fixture" }).href,
  "https://integrate.api.nvidia.com/v1/chat/completions", "NVIDIA Catalog uses its official endpoint by default");
assert.equal(nvidiaEndpoint({ NVIDIA_API_KEY: "fixture", NVIDIA_CHAT_URL: "http://nvidia.example/v1/chat/completions" }), null,
  "NVIDIA override requires HTTPS");
const worker = await import(pathToFileURL(path.resolve("server/worker.js")).href);
const db = new DatabaseSync(":memory:");
const sql = { exec: (q, ...p) => { const st = db.prepare(q); const rows = /^\s*SELECT/i.test(q) ? st.all(...p) : (st.run(...p), []); return { toArray: () => rows, one: () => rows[0] }; } };
const env = { GEMINI_API_KEY: "test", GUN_CIHAZ: "2", DK_CIHAZ: "50", GUN_EMBED_CIHAZ: "1", DK_EMBED_CIHAZ: "50" };
const kota = new worker.Kota({ storage: { sql } }, env);
env.KOTA = { idFromName: () => "genel", get: () => ({ fetch: (u, init) => kota.fetch(new Request(u, init)) }) };
let upstream = 0;
globalThis.fetch = async (u) => {
  upstream++;
  if (/batchEmbedContents/.test(u)) return new Response(JSON.stringify({ embeddings: [{ values: [0.1, 0.2] }] }), { headers: { "content-type": "application/json" } });
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "5" }] } }] }), { headers: { "content-type": "application/json" } });
};
const call = (p, o = {}) => worker.default.fetch(new Request("https://srv.test" + p, {
  method: o.method || "POST", headers: Object.assign({ "content-type": "application/json", "CF-Connecting-IP": o.ip || "1.1.1.1" }, o.origin ? { Origin: o.origin } : {}, o.cihaz ? { "X-DA-Cihaz": o.cihaz } : {}, o.manual ? { "X-DA-Model-Mode": "explicit" } : {}),
  body: (o.method || "POST") === "POST" ? JSON.stringify(o.body || { contents: [{ role: "user", parts: [{ text: "2+3?" }] }] }) : undefined
}), env, { waitUntil() {} });
const chat = "/v1beta/models/gemini-3.1-flash-lite:generateContent", embed = "/v1beta/models/gemini-embedding-001:batchEmbedContents";

// 1) Başka bir site ortak kotayı kullanamaz; durum ve sağlık uçları açık
let r = await call(chat, { origin: "https://kotu-site.example", cihaz: "x1" });
assert.equal(r.status, 403, "foreign website blocked");
assert.equal((await r.json()).error.status, "PERMISSION_DENIED_ORIGIN");
assert.equal(upstream, 0, "blocked request never reaches Google");
assert.equal((await call("/health", { method: "GET", origin: "https://kotu-site.example" })).status, 200);
for (const origin of ["app://local", "https://localhost", "http://localhost:5180", "http://127.0.0.1:4180", "https://kampusai.alperenayleon-67a.workers.dev", "https://html-classic.itch.zone", "null", ""])
  assert.notEqual((await call("/sync/ABCDEFGHJKLM", { origin, body: { changes: [] } })).status, 403, "allowed origin " + (origin || "(none)"));
// ORIGINS ortam değişkeniyle değiştirilebilir
assert.equal((await worker.default.fetch(new Request("https://srv.test" + chat, { method: "POST", headers: { Origin: "https://yeni.example", "content-type": "application/json" }, body: "{}" }), Object.assign({}, env, { ORIGINS: "https://yeni.example" }), {})).status !== 403, true);

// 2) Cihaz kotası: yanıt kalan hakkı bildirir, sınırda 429 ve 0/2
r = await call(chat, { origin: "app://local", cihaz: "dev1" });
assert.equal(r.status, 200);
assert.equal(r.headers.get("X-KampusAI-Kalan"), "1/2");
assert.match(r.headers.get("Access-Control-Expose-Headers"), /X-KampusAI-Kalan/);
assert.equal((await call(chat, { origin: "app://local", cihaz: "dev1" })).headers.get("X-KampusAI-Kalan"), "0/2");
r = await call(chat, { origin: "app://local", cihaz: "dev1" });
assert.equal(r.status, 429, "daily device limit");
assert.equal(r.headers.get("X-KampusAI-Kalan"), "0/2");
assert.match((await r.json()).error.message, /Bugünkü internet sorusu sınırına/);
assert.equal((await call(chat, { origin: "app://local", cihaz: "dev2" })).status, 200, "other devices unaffected");

// 3) Hafıza (embedding) ortak sayaçtan geçer ama soru sayısına eklenmez
const summary = async () => (await kota.fetch(new Request("https://statistics.internal/yonetim-ozet"))).json();
const before = (await summary()).today.requests;
assert.equal((await call(embed, { origin: "https://localhost", cihaz: "dev3", body: { requests: [] } })).status, 200);
r = await call(embed, { origin: "https://localhost", cihaz: "dev3", body: { requests: [] } });
assert.equal(r.status, 429, "daily embedding limit");
assert.match((await r.json()).error.message, /kelime aramasıyla/);
assert.equal((await summary()).today.requests, before, "embeddings are not counted as questions");
const publicStatus = await (await call("/durum", { method: "GET" })).json();
assert.equal(publicStatus.toplamSoru, undefined);
assert.equal(publicStatus.cihaz, undefined);
assert.ok(publicStatus.modeller.every(model => model.soru === undefined));
assert.notEqual((await call("/yonetim-ozet", {method: "GET"})).status, 200);
assert.equal((await call(chat, { origin: "https://localhost", cihaz: "dev3" })).status, 200, "embedding limit does not block chat");
console.log("Server quota: foreign origins blocked, app origins allowed, per-device remaining header and 429, embedding quota separate from questions passed.");

// Stale preferences and upstream connection failures should recover in the same request.
const attempts = [];
globalThis.fetch = async (url, init) => {
  const model = new URL(url).pathname.split("/").pop().split(":")[0];
  attempts.push({ model, body: JSON.parse(init.body) });
  if (model === "gemini-2.5-flash") return new Response("retired", { status: 404 });
  if (model === "gemini-3.5-flash-lite") return new Response("busy", { status: 503 });
  if (model === "gemini-3.1-flash-lite") throw new TypeError("Connection reset");
  return new Response('data: {"candidates":[{"content":{"parts":[{"text":"5"}]}}]}\n\n', { headers: { "content-type": "text/event-stream" } });
};
const stream = "/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse";
r = await call(stream, { origin: "https://localhost", cihaz: "dev4", body: {
  contents: [{ parts: [{ text: "2+3?" }] }],
  generationConfig: { thinkingConfig: { thinkingLevel: "minimal" } }
} });
assert.equal(r.status, 200);
assert.equal(r.headers.get("X-KampusAI-Model"), "gemini-3.6-flash");
assert.equal(r.headers.get("X-KampusAI-Kalan"), "1/2", "fallback consumes one device request");
assert.equal(r.headers.get("content-type"), "text/event-stream");
assert.match(await r.text(), /"text":"5"/);
assert.deepEqual(attempts.map(({ model }) => model), ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash"]);
assert.equal(attempts[3].body.generationConfig.thinkingConfig.thinkingLevel, "low");
attempts.length = 0;
r = await call(stream, { origin: "https://localhost", cihaz: "dev6", body: {
  contents: [{ parts: [{ text: "Prove the result step by step." }] }],
  generationConfig: { thinkingConfig: { thinkingLevel: "high" } }
} });
assert.equal(r.status, 200);
assert.ok(attempts.length > 0);
assert.equal(attempts.at(-1).body.generationConfig.thinkingConfig.thinkingLevel, "high",
  "automatic fallback preserves high reasoning for complex requests");
attempts.length = 0;
r = await call(stream, { origin: "https://kampusai-tanitim.pages.dev", cihaz: "dev4" });
assert.equal(r.status, 200);
assert.deepEqual(attempts.map(({ model }) => model), ["gemini-3.6-flash"], "healthy model avoids repeated errors");

globalThis.fetch = async () => { throw new TypeError("Upstream unavailable"); };
r = await call(stream, { origin: "https://localhost", cihaz: "dev5" });
assert.equal(r.status, 503);
assert.equal(r.headers.get("Access-Control-Allow-Origin"), "https://localhost");
assert.equal(r.headers.get("X-KampusAI-Kalan"), "1/2");
console.log("Server fallback: retired model, reset connection, SSE, and structured 503 passed.");

const nvidiaModels = [
  { id: "nvidia-nemotron-3-5-lightning-30b-a3b", upstream: "nvidia/nemotron-3.5-lightning-30b-a3b", label: "NVIDIA · Nemotron 3.5 Lightning 30B" }
];
const nvidiaCatalog = nvidiaModels.map(model => ({ name: "models/" + model.id, displayName: model.label,
  supportedGenerationMethods: ["generateContent", "streamGenerateContent"] }));
const nvidia = "/v1beta/models/" + nvidiaModels[0].id;
const catalog = "/v1beta/models";
const routed = [];
const nvidiaRequests = [];
globalThis.fetch = async (url, init) => {
  const target = new URL(url);
  if (target.hostname === "generativelanguage.googleapis.com" && target.pathname === "/v1beta/models") {
    return Response.json({ models: [
      { name: "models/gemini-3.1-flash-lite", supportedGenerationMethods: ["generateContent"] },
      { name: "models/gemini-voice", supportedGenerationMethods: ["generateContent"] }
    ] });
  }
  routed.push(target.hostname);
  if (target.hostname === "generativelanguage.googleapis.com") return new Response("Google unavailable", { status: 503 });
  assert.equal(target.href, "https://licensed-nim.example/v1/chat/completions");
  assert.equal(init.headers.authorization, "Bearer fixture-nvidia-key");
  assert.equal(init.headers["x-goog-api-key"], undefined);
  const request = JSON.parse(init.body);
  assert.equal(init.headers.accept, request.stream ? "text/event-stream" : "application/json");
  assert.equal(request.reasoning_budget, Math.floor(request.max_tokens / 4), "Lightning gets bounded reasoning so final text fits");
  if (!request.stream) assert.deepEqual(request.response_format, { type: "json_object" });
  nvidiaRequests.push(request.model);
  if (!request.stream) {
    assert.equal(request.max_tokens, 128);
    assert.equal(request.reasoning_budget, 32);
    assert.equal(request.messages[0].content, "Explain in Turkish.\n\nReturn only the requested valid JSON.");
    assert.deepEqual(request.messages.slice(1).map((item) => item.role), ["user", "assistant", "user"]);
    return Response.json({ choices: [{ message: { content: '{"answer":"5"}' }, finish_reason: "stop" }],
      usage: { completion_tokens: 5 } });
  }
  const events = new TextEncoder().encode([
    'data: {"choices":[{"delta":{"reasoning_content":"PRIVATE_THOUGHT"}}]}',
    'data: {"choices":[{"delta":{"content":"Çözüm bulundu."}},{"delta":{"content":"not the first choice"}}]}',
    'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"completion_tokens":7}}',
    "data: [DONE]"
  ].join("\r\n\r\n") + "\r\n\r\n");
  return new Response(new ReadableStream({ start(stream) {
    for (let offset = 0; offset < events.length; offset += 7) stream.enqueue(events.slice(offset, offset + 7));
    stream.close();
  } }), { headers: { "content-type": "text/event-stream" } });
};

assert.equal((await call(catalog, { method: "GET" })).status, 200);
assert.equal((await call(nvidia + ":generateContent", { cihaz: "disabled-nim" })).status, 404);
assert.equal(routed.length, 0);
env.NVIDIA_API_KEY = "fixture-nvidia-key";
env.NVIDIA_CHAT_URL = "https://licensed-nim.example/v1/chat/completions";
assert.deepEqual((await (await call(catalog, { method: "GET" })).json()).models.map((model) => model.name),
  ["models/gemini-3.1-flash-lite", ...nvidiaCatalog.map(model => model.name)]);
assert.equal((await call(nvidia + ":generateContent", { origin: "https://foreign.example", cihaz: "test-nim" })).status, 403);
r = await call(nvidia + ":generateContent", { cihaz: "test-nim", body: {
  systemInstruction: { parts: [{ text: "Explain in Turkish." }] },
  contents: [{ role: "user", parts: [{ text: "2+3?" }] }, { role: "model", parts: [{ text: "Toplayalım." }] },
    { role: "user", parts: [{ text: "Sonuç?" }] }],
  generationConfig: { responseMimeType: "application/json", maxOutputTokens: 128 }
} });
assert.equal(r.status, 200);
assert.equal(r.headers.get("X-KampusAI-Model"), nvidiaModels[0].id);
assert.equal(r.headers.get("X-KampusAI-Kalan"), "1/2");
assert.deepEqual(await r.json(), { candidates: [{ content: { role: "model", parts: [{ text: '{"answer":"5"}' }] }, finishReason: "STOP" }],
  usageMetadata: { candidatesTokenCount: 5 } });
r = await call(nvidia + ":streamGenerateContent?alt=sse", { cihaz: "test-nim" });
assert.equal(r.headers.get("X-KampusAI-Kalan"), "0/2");
assert.equal(r.headers.get("content-type"), "text/event-stream");
const converted = await r.text();
assert.match(converted, /"text":"Çözüm bulundu\."/);
assert.match(converted, /"candidatesTokenCount":7/);
assert.doesNotMatch(converted, /PRIVATE_THOUGHT|not the first choice|\[DONE\]/);
assert.equal((await call(chat, { cihaz: "test-nim" })).status, 429, "NVIDIA consumes the same device quota as Gemini");
assert.equal((await call(nvidia + ":generateContent", { cihaz: "media-nim",
  body: { contents: [{ role: "user", parts: [{ text: "Fotoğraf?", inlineData: { mimeType: "image/jpeg", data: "test" } }] }] }
})).status, 400);
assert.deepEqual(routed, ["licensed-nim.example", "licensed-nim.example"]);
assert.deepEqual(nvidiaRequests, [nvidiaModels[0].upstream, nvidiaModels[0].upstream]);
r = await call(chat, { manual: true, cihaz: "selected-gemini" });
assert.equal(r.status, 503);
assert.deepEqual(routed, ["licensed-nim.example", "licensed-nim.example", "generativelanguage.googleapis.com"]);
delete env.GEMINI_API_KEY;
assert.deepEqual((await (await call(catalog, { method: "GET" })).json()).models, nvidiaCatalog);
assert.deepEqual((await (await call("/health", { method: "GET" })).json()).providers, { gemini: false, nvidia: true });
assert.equal((await (await call("/health", { method: "GET" })).json()).ok, true);
console.log("Server models: NVIDIA catalog, shared quota, isolated providers, JSON/SSE translation, and manual model selection passed.");
