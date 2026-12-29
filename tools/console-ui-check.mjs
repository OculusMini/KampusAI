import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";
import { teacherSession } from "./fixtures/teacher-session.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device();
  const messages = [], failed = [], blocked = new Set();
  // Let the initial lazy scripts finish before reloading under the observers.
  await page.waitForLoadState("networkidle");
  // 1.97+: öğretmen ekranları doğrulanmış öğretmen oturumu ister.
  await teacherSession(page);
  page.on("response", response => {
    if (response.status() >= 400) failed.push({ url: response.url(), status: response.status() });
  });
  page.on("requestfailed", request => {
    const url = request.url();
    if (new URL(url).hostname !== "127.0.0.1") blocked.add(url);
  });
  page.on("console", message => {
    if (["error", "warning"].includes(message.type()))
      messages.push({ type: message.type(), text: message.text(), url: page.url() });
  });
  await page.reload();
  await page.waitForFunction(() => window.App?.hub);
  const routes = await page.evaluate(() => App.hub.TOOLS.map(tool => tool[0]));
  for (const route of routes) await navigate(page, route);
  await navigate(page, "bugun");
  const actionable = messages.filter(({ text }) => {
    if (text.includes("Failed to load resource")) return false;
    if (/WebGL|GL Driver|GPU stall|AudioContext|No available adapters|powerPreference|GroupMarkerNotSet|Automatic fallback/.test(text)) return false;
    // Firefox reports explicit fixture aborts as CORS warnings.
    if (text.includes("CORS request did not succeed") && [...blocked].some(url => text.includes(url))) return false;
    return true;
  });
  fs.writeFileSync(path.join(h.qa, "console-report.json"), JSON.stringify({
    engine: h.engineName, routes: routes.length, messages, blocked: [...blocked], failed, actionable
  }, null, 2));
  assert.deepEqual(failed.filter(result => !result.url.endsWith("/ollama/api/version")), [], "Missing local asset or unexpected HTTP failure");
  assert.deepEqual(actionable, []);
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": console audit of " + routes.length + " tools passed.");
} finally {
  await h.close();
}
