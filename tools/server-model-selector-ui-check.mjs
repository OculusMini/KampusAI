import assert from "node:assert/strict";
import { uiHarness } from "./ui-harness.mjs";

process.removeAllListeners("warning");
const { default: worker } = await import("../server/worker.js");
const harness = await uiHarness();
const calls = [];
let failNvidia = false;
let automaticRequestExpected = false;
let expectedExplicitModel = "";
let captureFallback = false;
const fallbackCalls = [];
const nvidiaModels = new Set([
  "nvidia/nemotron-3.5-lightning-30b-a3b"
]);
const catalog = [
  { name: "models/gemini-3.5-flash-lite", displayName: "Gemini Flash-Lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-embedding-001", supportedGenerationMethods: ["batchEmbedContents"] }
];
const env = { GEMINI_API_KEY: "fixture-gemini", NVIDIA_API_KEY: "fixture-nvidia",
  NVIDIA_CHAT_URL: "https://licensed-nim.example/v1/chat/completions", RATE_CHAT: 100 };

globalThis.fetch = async (url, init) => {
  const target = new URL(url);
  if (target.pathname === "/v1beta/models") return Response.json({ models: catalog });
  if (target.hostname === "licensed-nim.example") {
    assert.equal(init.headers.authorization, "Bearer fixture-nvidia");
    assert.ok(nvidiaModels.has(JSON.parse(init.body).model));
    calls.push("nvidia");
    if (captureFallback) fallbackCalls.push("nvidia");
    if (failNvidia) return Response.json({ error: { message: "NVIDIA geçici olarak kullanılamıyor", status: "UNAVAILABLE" } }, { status: 503,
      headers: { "X-KampusAI-Model": "nvidia-nemotron-3-5-lightning-30b-a3b" } });
    return new Response('data: {"choices":[{"delta":{"content":"NVIDIA üzerinden örnek yanıt."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
      { headers: { "content-type": "text/event-stream" } });
  }
  assert.equal(target.hostname, "generativelanguage.googleapis.com");
  assert.equal(init.headers["x-goog-api-key"], "fixture-gemini");
  calls.push("gemini");
  if (captureFallback) fallbackCalls.push("gemini");
  return new Response('data: {"candidates":[{"content":{"parts":[{"text":"Gemini üzerinden örnek yanıt."}]}}]}\n\n',
    { headers: { "content-type": "text/event-stream" } });
};

try {
  for (const width of [390, 1280]) {
    env.NVIDIA_API_KEY = "fixture-nvidia";
    const { page, context } = await harness.device("", { context: { viewport: { width, height: 850 } } });
    await page.route("https://ders-asistani.alperenayleon-67a.workers.dev/v1beta/**", async route => {
      const req = route.request();
      const input = new Request(req.url(), { method: req.method(), headers: req.headers(), body: req.postData() || undefined });
      if (input.method === "POST") {
        const mode = input.headers.get("X-DA-Model-Mode");
        if (automaticRequestExpected) { assert.equal(mode, null); automaticRequestExpected = false; }
        else if (expectedExplicitModel && input.url.match(/\/models\/([^/:]+):/)?.[1] === expectedExplicitModel) assert.equal(mode, "explicit");
      }
      const res = await worker.fetch(input, env, {});
      await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: await res.text() });
    });
    await page.evaluate(() => {
      App.startup.dismiss();
      App.prefs.set("aiCloud", "server");
      App.prefs.set("aiMode", "auto");
      App.engine.invalidate();
      App.modules.aiSettings.open();
    });
    for (const [id, label, match] of [
      ["nvidia-nemotron-3-5-lightning-30b-a3b", "NVIDIA · Nemotron 3.5 Lightning 30B", /NVIDIA üzerinden/],
      ["gemini-3.5-flash-lite", "Gemini Flash-Lite", /Gemini üzerinden/]
    ]) {
      const select = page.locator("#aisSrvModel");
      await select.waitFor();
      await page.waitForFunction(value => [...document.querySelector("#aisSrvModel").options].some(option => option.value === value), id);
      await page.waitForFunction(() => /Gemini.*NVIDIA|NVIDIA.*Gemini/.test(document.querySelector("#aisSrvModelStatus")?.textContent || ""));
      assert.ok(await select.locator("option").filter({ hasText: label }).count());
      assert.equal(await select.locator('option[value="gemini-embedding-001"]').count(), 0);
      await select.selectOption(id);
      assert.equal(await page.locator('[data-seg="aiMode"] [data-val="cloud"]').getAttribute("aria-checked"), "true");
      if (id.startsWith("nvidia")) assert.match(await page.locator("#aisSrvModelStatus").innerText(), /yalnızca metin/);
      await page.locator("#aisSave").click();
      assert.equal(await page.evaluate(() => App.prefs.get("srvModel")), id);
      expectedExplicitModel = id;
      const result = await page.evaluate(() => App.ai.run({ text: "Bir üçgenin açıları nasıl hesaplanır?", useData: false }));
      expectedExplicitModel = "";
      assert.match(result.text, match);
      assert.equal(result.models.find(model => model.role === "answer")?.model, id);
      await page.evaluate(() => App.modules.aiSettings.open());
    }
    await page.evaluate(() => {
      App.prefs.set("aiCloud", "server");
      App.prefs.set("aiMode", "cloud");
      App.prefs.set("srvModel", "nvidia-nemotron-3-5-lightning-30b-a3b");
      App.engine.invalidate();
    });
    await page.locator(".ais-dialog button.btn--ghost[data-close]").click();
    failNvidia = true;
    captureFallback = true;
    expectedExplicitModel = "nvidia-nemotron-3-5-lightning-30b-a3b";
    await page.locator("#composerInput").fill("Kesirlerde ortak payda nasıl bulunur?");
    await page.locator("#composer").evaluate(form => form.requestSubmit());
    await page.waitForFunction(() => !App.modules.assistant.isBusy() && !!document.querySelector('[data-act="retry-gemini"]'));
    expectedExplicitModel = "";
    automaticRequestExpected = true;
    await page.locator('[data-act="retry-gemini"]').click();
    await page.locator(".msg").filter({ hasText: "Gemini üzerinden örnek yanıt." }).last().waitFor();
    captureFallback = false;
    assert.equal(await page.evaluate(() => App.prefs.get("srvModel")), "nvidia-nemotron-3-5-lightning-30b-a3b", "temporary Gemini retry keeps the user's model preference");
    failNvidia = false;
    await page.evaluate(() => {
      App.prefs.set("srvModel", null);
      App.engine.invalidate();
      App.modules.aiSettings.open();
    });
    await page.waitForFunction(() => /Gemini.*NVIDIA|NVIDIA.*Gemini/.test(document.querySelector("#aisSrvModelStatus")?.textContent || ""));
    await page.locator(".ais-dialog button.btn--ghost[data-close]").click();
    env.NVIDIA_API_KEY = "";
    await page.evaluate(() => {
      App.modules.aiSettings.open();
    });
    await page.waitForFunction(() => /NVIDIA (sunucuda etkin değil|is not enabled on the server|ist auf dem Server nicht aktiviert)/.test(document.querySelector("#aisSrvModelStatus")?.textContent || ""));
    assert.equal(await page.locator('#aisSrvModel option[value="nvidia-nemotron-3-5-lightning-30b-a3b"]').count(), 0);
    await page.locator(".ais-dialog button.btn--ghost[data-close]").click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await context.close();
  }
  const nvidiaFailure = fallbackCalls.indexOf("nvidia");
  assert.ok(nvidiaFailure >= 0 && fallbackCalls.slice(nvidiaFailure + 1).includes("gemini"), "the preserved chat retries through Gemini after NVIDIA fails");
  assert.ok(calls.includes("nvidia") && calls.includes("gemini"));
  console.log("Built app: Gemini/NVIDIA readiness, model selection, explicit Gemini recovery with preference preservation, and unavailable-provider state passed at 390/1280px.");
} finally {
  await harness.close();
}

