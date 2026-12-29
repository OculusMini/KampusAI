import assert from "node:assert/strict";
import { uiHarness } from "./ui-harness.mjs";

const host = "https://kampusai.alperenayleon-67a.workers.dev";
const invite = id => host + "/sinif-daveti/#/sinifa-katil/" + id.repeat(32) + "/" + "d".repeat(64);
const h = await uiHarness();
const run = async (mode) => {
  const c = await h.browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true, serviceWorkers:"block"});
  try {
    let previews = 0;
    await c.route("**/*", r => {
      const u = new URL(r.request().url());
      if (u.origin === h.baseUrl) return r.continue();
      if (/^\/classes\/[a-f0-9]{32}\/preview$/.test(u.pathname)) {
        previews++;
        return r.fulfill({json:{title:"QA classroom",teacher:"QA teacher",count:0}});
      }
      return r.abort();
    });
    await c.addInitScript((mode) => {
      localStorage.setItem("da:pref:tourDone", "true");
      window.__qaRouteEvents = [];
      addEventListener("da:route", e => window.__qaRouteEvents.push(e.detail.path));
      let listener, finish, reject;
      window.__launch = { resolve: url => finish({url}), reject: () => reject(new Error("fixture bridge failure")),
        emit: url => listener({url}) };
      window.Capacitor = {
        getPlatform: () => "android",
        isNativePlatform: () => true,
        isPluginAvailable: () => false,
        Plugins: {
          App: {
            addListener(_name, callback) { listener = callback; return Promise.resolve({remove:async()=>{}}); },
            getLaunchUrl() {
              window.__lookupStarted = true;
              if (mode === "normal") return Promise.resolve(undefined);
              if (mode === "reject") return Promise.reject(new Error("fixture bridge rejection"));
              if (mode === "throw") throw new Error("fixture synchronous bridge failure");
              return new Promise((resolve, fail) => { finish = resolve; reject = fail; });
            }
          }
        }
      };
    }, mode);
    const page = await c.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(h.baseUrl + "/#/", {waitUntil:"domcontentloaded"});
    if (mode === "pending" || mode === "late" || mode === "warm-first") {
      await page.locator(".startup-skip").click({timeout:4000});
    }
    await page.waitForSelector("#composer", {timeout:5000});
    await page.waitForFunction(() => window.__lookupStarted && !App.startup.active, {timeout:5000});
    await page.locator(".tabbar a[data-route=bugun], a.tabbar__item[data-route=bugun]").first().click({timeout:4000});
    await page.waitForFunction(() => window.__qaRouteEvents.includes("bugun") && App.router.current().path === "bugun" && !!document.querySelector("#view")?.innerText.trim(), {timeout:5000});
    if (mode === "late" || mode === "warm-first") {
      const cold = invite("a"), warm = invite("b");
      const input = page.locator("#clJoin [name=name]");
      if (mode === "late") {
        await page.evaluate(url => window.__launch.resolve(url), cold);
        await input.fill("Draft QA");
        await page.evaluate(url => window.__launch.emit(url), cold);
        await page.waitForTimeout(200);
        assert.equal(await input.inputValue(), "Draft QA");
        assert.equal(previews, 1);
        await page.evaluate(url => window.__launch.emit(url), warm);
        await page.waitForFunction(() => App.router.current().params[0] === "b".repeat(32));
        await input.waitFor();
        assert.equal(await input.inputValue(), "");
        assert.equal(previews, 2);
      } else {
        await page.evaluate(url => window.__launch.emit(url), warm);
        await input.fill("Latest QA");
        await page.evaluate(url => window.__launch.resolve(url), cold);
        await page.waitForTimeout(200);
        assert.equal(await input.inputValue(), "Latest QA");
        assert.equal(previews, 1);
        assert.equal(await page.evaluate(() => App.router.current().params[0]), "b".repeat(32));
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Android startup bridge: " + mode + " passed");
  } finally { await c.close(); }
};
try {
  for (const mode of ["normal","pending","reject","throw","late","warm-first"]) await run(mode);
} finally { await h.close(); }
