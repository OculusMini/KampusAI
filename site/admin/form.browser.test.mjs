import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:https";
import { createRequire } from "node:module";
import admin, { AdminConnections } from "./worker.mjs";

const require = createRequire(import.meta.url);
const engine = process.env.UI_ENGINE || "chromium";
const playwright = require("playwright");
const username = "Yönetici.özel";
const password = "Örnek test parolası 2026";
const itchKey = "test-browser-itch-key-2026";
const salt = Buffer.alloc(16, 4);
const verifier = pbkdf2Sync(username + "\0" + password, salt, 100000, 32, "sha256").toString("hex");
const env = {
  ADMIN_LOGIN: [salt.toString("hex"), verifier, "a".repeat(64)].join("."),
  ADMIN_CONNECTION_KEY: "b".repeat(64),
  LOGIN_RATE: { limit: async () => ({ success: true }) },
  ASSETS: { fetch: () => new Response(readFileSync(new URL("./assets/panel.css", import.meta.url), "utf8")) },
};
const saved = new Map();
const storage = {
  get: async key => saved.get(key),
  put: async (key, value) => saved.set(key, value),
};
const connector = new AdminConnections({ storage }, env);
env.ADMIN_CONNECTIONS = {
  idFromName: name => name,
  get: () => ({ fetch: (url, init) => connector.fetch(new Request(url, init)) }),
};
const external = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (url === "https://api.itch.io/profile/games") {
    if (options.headers.authorization !== "Bearer " + itchKey) {
      return Response.json({ errors: ["invalid key"] }, { status: 403 });
    }
    return Response.json({ games: [
      { url: "https://alposquix.itch.io/kampusai", downloads_count: 27, views_count: 54 },
    ] });
  }
  return Response.json({ app: "kampusai", version: "1.89.0", date: "2026-11-19",
    files: [{ name: "KampusAI.apk", bytes: 42000000, sha256: "f".repeat(64) }] });
};
const posts = [];
const fixture = name => readFileSync(new URL("../../tools/fixtures/station-tls/" + name, import.meta.url));
const server = createServer({ key: fixture("test-key.pem"), cert: fixture("test-cert.pem") }, async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url, base);
    const init = { method: incoming.method, headers: incoming.headers };
    if (incoming.method === "POST") {
      posts.push({ pathname: url.pathname, origin: incoming.headers.origin });
      const chunks = [];
      for await (const chunk of incoming) chunks.push(chunk);
      init.body = Buffer.concat(chunks);
    }
    const response = await admin.fetch(new Request(url, init), env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    outgoing.writeHead(500);
    outgoing.end(error.message);
  }
});
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const base = "https://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await playwright[engine].launch({
    headless: true,
    ...(engine === "chromium" && process.platform === "win32" ? { channel: "msedge" } : {}),
  });
  const context = await browser.newContext({ serviceWorkers: "block", ignoreHTTPSErrors: true });
  await context.route("**/*", route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  await page.goto(base);
  await page.locator("#username").fill(username);
  await page.locator("#password").fill("Yanlış test parolası 2026");
  await page.getByRole("button", { name: "Panele gir" }).click();
  await page.waitForURL(base + "/giris");
  assert.deepEqual(posts[0], { pathname: "/giris", origin: base });
  assert.equal(await page.getByRole("alert").textContent(), "Kullanıcı adı veya şifre yanlış.");
  await page.locator("#username").fill(username);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Panele gir" }).click();
  await page.waitForURL(base + "/");
  await page.getByRole("heading", { name: "Yönetim paneli" }).waitFor();
  await page.getByRole("heading", { name: "Veri bağlantıları" }).waitFor();
  await page.locator("#itchKey").fill("invalid-test-browser-itch-key");
  await page.getByRole("button", { name: "itch.io’yu bağla" }).click();
  await page.waitForURL(base + "/?baglanti=invalid#baglantilar");
  assert.deepEqual(posts.at(-1), { pathname: "/baglantilar/itch", origin: base });
  await page.getByText("Anahtar kabul edilmedi.", { exact: false }).waitFor();
  await page.locator("#itchKey").fill(itchKey);
  await page.getByRole("button", { name: "itch.io’yu bağla" }).click();
  await page.waitForURL(base + "/?baglanti=connected#baglantilar");
  await page.getByText("itch.io bağlantısı doğrulandı ve kaydedildi.").waitFor();
  assert.doesNotMatch(JSON.stringify(saved.get("itch")), new RegExp(itchKey));
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "CSV indir" }).click();
  assert.equal((await download).suggestedFilename(), "kampusai-istatistik.csv");
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, width + "px dashboard fits");
  }
  const stats = await page.goto(base + "/veri");
  assert.equal(stats.status(), 200);
  const { downloads, itch } = await stats.json();
  assert.equal(downloads, 27);
  assert.equal(itch.data.views, 54);
  await page.goto(base);
  await page.getByRole("button", { name: "Çıkış yap" }).click();
  await page.getByRole("heading", { name: "Yönetim girişi" }).waitFor();
  assert.deepEqual(posts.at(-1), { pathname: "/cikis", origin: base });
  assert.equal((await page.goto(base + "/veri")).status(), 403);
  console.log(engine + ": login and retry, itch.io connection and statistics, protected data and logout passed.");
} finally {
  globalThis.fetch = external;
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
