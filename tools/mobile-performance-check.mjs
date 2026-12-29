import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function device({ width = 390, pointer = "coarse", memory = 4, cores = 4, saved = "auto" } = {}) {
  const root = { dataset: {} }, listeners = {}, writes = [];
  const app = { prefs: { get: (_key, fallback) => saved ?? fallback, set: (key, value) => writes.push([key, value]) } };
  const ctx = {
    document: { documentElement: root },
    navigator: { deviceMemory: memory, hardwareConcurrency: cores },
    window: {
      matchMedia: () => ({ matches: width <= 860 || pointer === "coarse", addEventListener: (n, fn) => { listeners[n] = fn; } }),
      dispatchEvent: (event) => { ctx.lastEvent = event; },
    },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
    App: app,
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(new URL("../js/core/mobile-performance.js", import.meta.url), "utf8"), ctx);
  return { ...ctx, listeners, writes };
}

let d = device();
assert.equal(d.document.documentElement.dataset.uiPerformance, "lite", "mobile auto mode should reduce effects");
assert.equal(d.document.documentElement.dataset.uiPerformanceMode, "auto");
assert.equal(d.App.performance.set("full"), false, "full mode should restore visual effects");
assert.equal(d.document.documentElement.dataset.uiPerformance, "full");
assert.deepEqual(d.writes.at(-1), ["performanceMode", "full"]);
d.App.performance.set("lite");
assert.equal(d.App.performance.isLite(), true);
d.App.performance.set("bad-value");
assert.equal(d.document.documentElement.dataset.uiPerformanceMode, "auto", "invalid values should safely return to automatic mode");

d = device({ width: 1440, pointer: "fine", memory: 8, cores: 8 });
assert.equal(d.document.documentElement.dataset.uiPerformance, "full", "capable desktop auto mode should keep the full appearance");
d = device({ width: 1440, pointer: "fine", memory: 2, cores: 8 });
assert.equal(d.document.documentElement.dataset.uiPerformance, "lite", "low-memory desktop devices should get the lighter mode");
d = device({ width: 390, pointer: "coarse", memory: 4, cores: 4, saved: "full" });
assert.equal(d.document.documentElement.dataset.uiPerformance, "full", "saved user choice should override automatic mobile mode");
console.log("Mobile performance: automatic phone/low-memory mode, saved full/lite overrides and invalid preference fallback passed.");
