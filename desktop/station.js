"use strict";
const http = require("node:http");
const https = require("node:https");
const crypto = require("node:crypto");
const secret = () => crypto.randomBytes(24).toString("hex").toUpperCase();
function equal(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length >= 6 && x.length === y.length && crypto.timingSafeEqual(x, y);
}
function json(res, code, value) {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
  res.end(JSON.stringify(value));
}
async function body(req, max) {
  let bytes = 0, chunks = [];
  for await (const part of req) { bytes += part.length; if (bytes > max) throw Object.assign(new Error("request too large"), { status: 413 }); chunks.push(part); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch (e) { throw Object.assign(new Error("invalid JSON"), { status: 400 }); }
}
function createStationServer(opts) {
  const limit = Math.max(1, Math.min(8, opts.concurrency || 1)), maxQueue = Math.max(1, Math.min(32, opts.maxQueue || 8));
  const timeout = opts.timeoutMs || 120000, queueTimeout = opts.queueTimeoutMs || 30000;
  const now = opts.now || Date.now, salt = crypto.randomBytes(32);
  const queue = [], failures = new Map(), controllers = new Set();
  let active = 0;
  const digest = value => crypto.createHmac("sha256", salt).update(value).digest("hex");
  function prune() {
    for (const [id, value] of failures) if (now()-value.at > 60000) failures.delete(id);
  }
  async function acquire(signal) {
    if (signal.aborted) throw Object.assign(new Error("cancelled"), { status: 499 });
    if (active < limit) { active++; return; }
    if (queue.length >= maxQueue) throw Object.assign(new Error("station busy; retry later"), { status: 429 });
    await new Promise((resolve, reject) => {
      const entry = { resolve: () => { cleanup(); active++; resolve(); } };
      const leave = (status, text) => { const i = queue.indexOf(entry); if (i >= 0) queue.splice(i,1); cleanup(); reject(Object.assign(new Error(text), {status})); };
      const timer = setTimeout(() => leave(503,"queue timed out"),queueTimeout);
      const abort = () => leave(499,"cancelled");
      function cleanup() { clearTimeout(timer); signal.removeEventListener("abort",abort); }
      queue.push(entry); signal.addEventListener("abort",abort,{once:true});
    });
  }
  function release() { active--; const next = queue.shift(); if (next) next.resolve(); }
  const origins = new Set(opts.origins || ["app://local", "https://localhost", "capacitor://localhost", "https://kampusai.alperenayleon-67a.workers.dev"]);
  // desktop-settings.json › lanOrigins: geliştirici kendi yerel adresini ekleyebilir; yalnız bu bilgisayar kabul edilir
  for (const extra of Array.isArray(opts.extraOrigins) ? opts.extraOrigins : [])
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(extra)) origins.add(extra);
  async function handle(req, res) {
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Vary","Origin");
    const origin = req.headers.origin;
    if (origin && !origins.has(origin)) return json(res,403,{error:"origin not allowed"});
    if (origin) res.setHeader("Access-Control-Allow-Origin",origin);
    res.setHeader("Access-Control-Allow-Headers","Content-Type, X-DA-Token, X-KAI-Client, X-KAI-Session, X-KAI-Offline");
    res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Private-Network","true");
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
    let url;
    try { url = new URL(req.url,"http://station"); } catch (e) { return json(res,400,{error:"bad URL"}); }
    if (url.search) return json(res,400,{error:"credentials and parameters must not be in URL"});
    if (url.pathname === "/ping") return json(res,200,{app:"ders-asistani",ok:true,station:1});
    const ip = digest(req.socket.remoteAddress || "");
    prune();
    if (failures.size >= 2048) failures.delete(failures.keys().next().value);
    const bad = failures.get(ip);
    if (bad && bad.n >= 12 && now()-bad.at < 60000) return json(res,429,{error:"too many attempts"});
    const token = req.headers["x-da-token"];
    if (String(token || "").length > 128 || !equal(token,opts.getToken())) { failures.set(ip,{n:(bad ? bad.n : 0)+1,at:now()}); return json(res,401,{error:"invalid connection code"}); }
    failures.delete(ip);
    // 1.99.2 ve öncesindeki telefonlar bağlanırken bu adrese bakar
    if (url.pathname === "/station/status" && req.method === "GET") return json(res,200,{ok:true,active,queued:queue.length,topics:{},transport:req.socket.encrypted ? "tls" : "trusted-lan-http"});
    const match = /^\/ollama\/api\/(tags|version|ps|show|chat|embed|embeddings)$/.exec(url.pathname);
    if (!match) return json(res,404,{error:"not found"});
    const endpoint = match[1], get = ["tags","version","ps"].includes(endpoint);
    if (req.method !== (get ? "GET" : "POST")) return json(res,405,{error:"method not allowed"});
    const ctrl = new AbortController(); controllers.add(ctrl);
    const abort = () => ctrl.abort();
    req.once("aborted",abort); res.once("close",abort);
    const timer = setTimeout(abort,timeout);
    let acquired = false;
    try {
      const data = get ? null : await body(req,8*1024*1024);
      if (!get && (!data || typeof data !== "object" || Array.isArray(data))) return json(res,400,{error:"invalid request"});
      if (!get) { await acquire(ctrl.signal); acquired = true; }
      let backendAbort;
      const interrupted = new Promise((_,reject) => {
        backendAbort = () => reject(Object.assign(new Error("cancelled"),{status:499}));
        if(ctrl.signal.aborted)backendAbort();else ctrl.signal.addEventListener("abort",backendAbort,{once:true});
      });
      let result;
      try { result = await Promise.race([opts.backend(endpoint,data,ctrl.signal),interrupted]); }
      finally { ctrl.signal.removeEventListener("abort",backendAbort); }
      if (ctrl.signal.aborted) throw Object.assign(new Error("cancelled"),{status:499});
      if (endpoint === "chat" && data.stream !== false) {
        res.writeHead(200,{"content-type":"application/x-ndjson"}); res.end(JSON.stringify(result)+"\n");
      } else json(res,200,result);
    } catch (e) {
      json(res,ctrl.signal.aborted ? 504 : e.status || 502,{error:ctrl.signal.aborted ? "station timeout or cancellation" : e.status ? e.message : "local model unavailable"});
    } finally {
      clearTimeout(timer); req.removeListener("aborted",abort); res.removeListener("close",abort); controllers.delete(ctrl); if (acquired) release();
    }
  }
  const listener = (req,res) => { handle(req,res).catch(e => json(res,e.status || 500,{error:e.status ? e.message : "station request failed"})); };
  /** @type {any} — sunucuya stationSnapshot ve stationShutdown eklenir */
  const server = opts.tls ? https.createServer(opts.tls,listener) : http.createServer(listener);
  server.requestTimeout = 20000; server.headersTimeout = 10000; server.keepAliveTimeout = 5000;
  server.maxConnections = 64;
  server.stationSnapshot = () => ({ active, queued: queue.length });
  server.stationShutdown = () => { for (const ctrl of controllers) ctrl.abort(); };
  server.on("close",server.stationShutdown);
  return server;
}
module.exports = { createStationServer, secret };
