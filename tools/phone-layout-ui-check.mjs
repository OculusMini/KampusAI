// Telefon yerleşimi: çubuklar saat/gezinme şeritlerinin altında kalmaz, etiketler tek satırdır,
// düğmeler dokunulacak kadar büyüktür ve sayfalar yana taşmaz. Çerçeve her görünüm biçiminde denenir.
import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";
const TOP = 36, BOTTOM = 20;
const SIZES = [[320, 568], [360, 640], [360, 780], [393, 873], [430, 932], [740, 360]];
const ROUTES = ["", "bugun", "konular", "bilim-lab", "bilim-lab/deneyler", "denemeler", "program", "bana-ogret", "kure", "odak"];
const h = await uiHarness();
try {
  for (const [width, height] of SIZES) {
    const { page, context } = await h.device("", { context: { viewport: { width, height }, isMobile: true, hasTouch: true } });
    await page.evaluate(([top, bottom]) => window.__nativeInsets({ top, right: 0, bottom, left: 0 }), [TOP, BOTTOM]);
    const styles = await page.evaluate(() => { const s = App.appearance?.styles?.map?.((x) => x.id || x); return s?.length ? s : ["book", "clean", "outline", "paper"]; });
    for (const style of styles) for (const theme of ["light", "dark"]) {
      await page.evaluate(([s, t]) => { App.theme.set(t); document.documentElement.dataset.uiStyle = s; }, [style, theme]);
      const bars = await page.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
        return {
          top: [...document.querySelectorAll(".topbar button, .topbar a")].filter((e) => e.offsetParent).map(box),
          tabs: [...document.querySelectorAll("#tabbar a")].map((e) => ({ ...box(e), text: e.textContent.trim(), name: e.getAttribute("aria-label") })),
          lines: [...document.querySelectorAll("#tabbar a span:not([aria-hidden])")].filter((e) => !e.children.length && e.textContent.trim()).map((e) => ({ text: e.textContent, rects: new Set([...(() => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects(); })()].map((r) => Math.round(r.top))).size, cut: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" }))
        };
      });
      const where = `${width}x${height} ${style} ${theme}`;
      assert.ok(bars.top.length > 1 && bars.top.every((b) => b.top >= TOP - 1), where + ": top bar clears the status bar");
      assert.equal(bars.tabs.length, 5, where);
      assert.ok(bars.tabs.every((b) => b.bottom <= height - BOTTOM + 1), where + ": tab bar clears the navigation strip");
      assert.ok(bars.tabs.every((b) => b.height >= 43.5 && b.width >= 43.5), where + ": tabs are large enough to touch");
      for (const l of bars.lines) assert.ok(l.rects === 1 && !l.cut, where + ": label on one line: " + l.text);
    }
    for (const route of ROUTES) {
      await navigate(page, route);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}x${height} ${route}: no sideways scrolling`);
    }
    await context.close();
  }
  // Alt çubuk, bilgisayardaki üst çubukla aynı beş yere aynı sırayla gider.
  const { page } = await h.device("", { modelCatalogFixture: true });
  const hashes = (sel) => page.locator(sel).evaluateAll((els) => els.map((a) => a.hash || "#/"));
  assert.deepEqual(await hashes("#tabbar a"), await hashes("#desktopNav a"));
  // Deney Laboratuvarı "Ders çalış" altında; üç bölümü sayfa sekmesidir.
  assert.equal(await page.evaluate(() => App.toolCategories.groupFor("bilim-lab").id), "study");
  await navigate(page, "bilim-lab");
  assert.deepEqual(await page.locator("#navSub-bilim-lab a, .page-tabs a").evaluateAll((els) => [...new Set(els.map((a) => a.textContent.trim()))].slice(0, 3)), ["Sanal Deneyler", "Deney Kataloğu", "Hesaplamalı Modeller"]);
  assert.deepEqual(h.errors, []);
  console.log(h.engineName + ": phone bars, labels, touch sizes and page widths passed on " + SIZES.length + " screen sizes in every style and both themes.");
} finally { await h.close(); }
