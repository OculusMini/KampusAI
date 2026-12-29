/* =========================================================
   server.js — masaüstü uygulamasının Node tarafı (Electron'suz test edilebilir)

   1. serveStatic(root, pathname)   → uygulama dosyaları (app:// protokolü)
   2. proxyOllama(request)          → app://local/ollama/* → 127.0.0.1:11434
   3. lanAddresses() / newToken()   → telefon bağlantısı ekranı (ağ sunucusu: station.js)
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

const OLLAMA_HOST = "127.0.0.1";
const OLLAMA_PORT = 11434;
const OLLAMA = "http://" + OLLAMA_HOST + ":" + OLLAMA_PORT;

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8",
  ".wasm": "application/wasm"            // v1.81: OCR ve doğal ses motorları akışla derlenir
};

/* ---------------- İçerik güvenlik politikası başlığı ----------------
   Kurallar tek yerde (js/core/csp.js) durur. index.html'deki satır içi açılış betikleri yalnız
   özetleriyle izinlidir; başka satır içi betik çalışmaz. */
function cspFor(source, html) {
  const rules = [...String(source).matchAll(/"((?:default|script|style|img|media|font|connect|worker|frame|object|manifest)-src [^"]+|base-uri [^"]+|form-action [^"]+)"/g)].map((m) => m[1]);
  if (!rules.some((r) => r.startsWith("script-src "))) return "";
  const hashes = [...String(html).matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((m) => "'sha256-" + crypto.createHash("sha256").update(m[1].replace(/\r\n?/g, "\n")).digest("base64") + "'");
  return rules.map((r) => (r.startsWith("script-src ") ? [r, ...hashes].join(" ") : r)).concat("frame-ancestors 'self'").join("; ");
}
async function htmlHeaders(root, body) {
  const source = await fs.promises.readFile(path.join(root, "js", "core", "csp.js"), "utf8").catch(() => "");
  const policy = cspFor(source, body.toString("utf8"));
  return policy ? { "content-security-policy": policy } : {};
}

/* ---------------- 1) Statik dosyalar ---------------- */
const inside = (root, file) => file === root || file.startsWith(root + path.sep);
async function serveStatic(root, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname || "/"); } catch (e) { return { status: 400, headers: {}, body: "bad path" }; }
  if (rel.includes("\0")) return { status: 400, headers: {}, body: "bad path" };
  if (rel === "/" || rel === "") rel = "/index.html";
  const file = path.normalize(path.join(root, rel));
  if (!inside(root, file)) return { status: 403, headers: {}, body: "forbidden" };
  try {
    // Klasörün içindeki bir kısayol (sembolik bağ) dışarıdaki bir dosyayı gösteremez
    const [realRoot, real] = await Promise.all([fs.promises.realpath(root), fs.promises.realpath(file)]);
    if (!inside(realRoot, real)) return { status: 403, headers: {}, body: "forbidden" };
    const body = await fs.promises.readFile(real), type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
    return { status: 200, headers: { "content-type": type, "cache-control": "no-cache", "x-content-type-options": "nosniff", ...(type.startsWith("text/html") ? await htmlHeaders(root, body) : {}) }, body };
  } catch (e) {
    return { status: 404, headers: { "content-type": "text/plain" }, body: "not found" };
  }
}

/* ---------------- 2) Uygulama içinden Ollama'ya aracı (fetch API) ----------------
   Yanıt akış hâlinde iletilir; uygulama isteği iptal ederse (Durdur) Ollama'ya giden
   istek de kesilir, model boşuna yazmaya devam etmez. */
const PROXY_METHODS = new Set(["GET", "HEAD", "POST", "DELETE"]);
const PROXY_MAX_BODY = 64 * 1024 * 1024;               // birkaç büyük fotoğraf taşıyan sohbet isteği sığar
const reply = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });
async function proxyOllama(request, subPath, base) {
  if (!PROXY_METHODS.has(request.method)) return reply(405, "method not allowed");
  if (!subPath.startsWith("/")) return reply(400, "bad path");
  const target = (base || OLLAMA) + subPath;
  const ctrl = new AbortController();
  const init = { method: request.method, headers: {}, signal: ctrl.signal };
  const ct = request.headers.get("content-type");
  if (ct) init.headers["content-type"] = ct;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (Number(request.headers.get("content-length") || 0) > PROXY_MAX_BODY) return reply(413, "request too large");
    init.body = Buffer.from(await request.arrayBuffer());
    if (init.body.length > PROXY_MAX_BODY) return reply(413, "request too large");
  }
  let up;
  try {
    up = await fetch(target, init);
  } catch (e) {
    return reply(502, "ollama unreachable: " + (e && e.message));
  }
  const reader = up.body ? up.body.getReader() : null;
  const stream = reader ? new ReadableStream({
    async pull(c) {
      try {
        const { done, value } = await reader.read();
        if (done) c.close(); else c.enqueue(value);
      } catch (e) { c.error(e); }
    },
    cancel() { ctrl.abort(); }
  }) : null;
  return new Response(stream, { status: up.status, headers: { "content-type": up.headers.get("content-type") || "application/json" } });
}

/* ---------------- 3) Telefon bağlantısı (yerel ağ sunucusu) ---------------- */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";       // karışabilecek 0/O, 1/I yok
function newToken(len) {
  const bytes = crypto.randomBytes(len || 6);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

/** Bu bilgisayarın yerel ağ adresleri (Wi-Fi / Ethernet önce, sanal bağdaştırıcılar sonra) */
function lanAddresses() {
  const out = [];
  const ifs = os.networkInterfaces();
  Object.keys(ifs).forEach((name) => (ifs[name] || []).forEach((a) => {
    if (String(a.family) !== "IPv4" && String(a.family) !== "4") return;
    if (a.internal) return;
    if (/^169\.254\./.test(a.address)) return;
    const virtual = /vethernet|virtual|vmware|vbox|virtualbox|hyper-v|wsl|docker|loopback|tailscale|zerotier|vpn/i.test(name);
    const priv = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address);
    const pref = /wi-?fi|wlan|wireless|kablosuz|ethernet|eth|en\d/i.test(name);
    out.push({ address: a.address, name, score: (priv ? 4 : 0) + (pref ? 2 : 0) + (virtual ? -5 : 0) });
  }));
  return out.sort((a, b) => b.score - a.score).filter((a) => a.score > -1).map((a) => a.address);
}

module.exports = { serveStatic, proxyOllama, cspFor, lanAddresses, newToken, OLLAMA, MIME };
