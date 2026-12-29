import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { uiHarness, navigate } from "./ui-harness.mjs";

const root = path.resolve(import.meta.dirname, "..");
const engine = process.env.UI_ENGINE || "chromium";
if (!process.env.UI_ROOT) {
  process.env.UI_ROOT = path.join(root, "dist", "qa", engine, "pwa-web");
  execFileSync(process.execPath, ["tools/build-web.mjs", process.env.UI_ROOT], { cwd: root, stdio: "inherit" });
}
const h = await uiHarness();
try {
  const { page, context } = await h.device("", {
    context: {
      serviceWorkers: "allow", viewport: { width: 390, height: 844 }, hasTouch: true,
      ...(engine !== "firefox" ? { isMobile: true } : {})
    }
  });
  await page.evaluate(async () => {
    App.startup.dismiss();
    // Production registers on HTTPS. Loopback is a trusted origin for this test.
    await navigator.serviceWorker.register("sw.js");
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 60000 });
  const manifest = await page.evaluate(async () => {
    const url = document.querySelector('link[rel="manifest"]').href;
    return (await fetch(url)).json();
  });
  assert.match(manifest.name, /^KampüsAI/);
  assert.equal(manifest.display, "standalone");
  await page.evaluate(() => App.db.put("notes", {
    id: "not:pwa-offline-test", title: "Çevrimdışı not", text: "PWA fixture"
  }));
  // Stop the origin from serving requests. The service worker can still answer from its own cache.
  await context.addInitScript(() => Object.defineProperty(navigator, "onLine", { value: false, configurable: true }));
  h.disconnect();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator("#composerInput").waitFor();
  await page.waitForFunction(() => App.db.engine === "indexeddb");
  assert.equal(await page.evaluate(async () => (await App.db.get("notes", "not:pwa-offline-test")).text), "PWA fixture");
  await navigate(page, "konular/9/matematik/t1/k1");
  await page.locator(".lesson__body").first().waitFor();
  assert.equal(await page.locator("#tabbar a").count(), 5);
  assert.deepEqual(h.errors, []);
  console.log(engine + ": standalone manifest, real cache, offline reload, IndexedDB and a lazy lesson passed.");
} finally {
  await h.close();
}
