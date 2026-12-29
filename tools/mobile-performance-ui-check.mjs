import assert from "node:assert/strict";
import { uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const context = await h.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await context.route("**/*", (request) => new URL(request.request().url()).hostname === "127.0.0.1" ? request.continue() : request.abort());
  await context.addInitScript(() => {
    localStorage.setItem("da:pref:tourDone", "true");
    localStorage.setItem("da:pref:trainingAutoIntroSeen", "true");
    localStorage.setItem("da:pref:performanceMode", '"auto"');
  });
  const page = await context.newPage(), pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto(h.baseUrl + "/#/");
  await page.waitForFunction(() => document.querySelector("#view")?.children.length > 0, null, { timeout: 30000 }).catch(async () => {
    throw new Error("Mobile home did not render. Page errors: " + pageErrors.join(" | ") + ". Body: " + (await page.locator("#view").innerText().catch(() => "unavailable")));
  });
  assert.equal(await page.locator("html").getAttribute("data-ui-performance"), "lite", "phone should automatically use light rendering");
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".sidebar")).backdropFilter), "none", "mobile blur should be disabled");
  await page.locator("#menuBtn").click();
  await page.locator("#profileBtn").click();
  const modal = page.locator(".modal--settings");
  await modal.waitFor();
  const appearance = modal.locator('[data-settings-jump="setPersonalSection"]');
  assert.equal(await modal.locator("#setPerformance").inputValue(), "auto");
  await modal.locator('[data-settings-jump="setToolsSection"]').click();
  assert.equal(await modal.locator("#setToolsSection").isVisible(), true, "section shortcuts should reach AI/app settings");
  await appearance.click();
  await modal.locator("#setPerformance").selectOption("full");
  await modal.locator("#setSave").click();
  assert.equal(await page.locator("html").getAttribute("data-ui-performance"), "full", "saved full visual mode should override mobile auto");
  await page.locator("#menuBtn").click();
  await page.locator("#profileBtn").click();
  await appearance.click();
  await page.locator(".modal--settings #setPerformance").selectOption("lite");
  await page.locator(".modal--settings #setSave").click();
  assert.equal(await page.locator("html").getAttribute("data-ui-performance"), "lite", "saved smooth mode should apply immediately");
  assert.deepEqual(pageErrors, [], "mobile home and settings should not emit runtime errors");
  await context.close();
  console.log(h.engineName + ": phone auto-performance mode, settings navigation, and full/smooth preference changes passed at 390×844.");
} finally { await h.close(); }
