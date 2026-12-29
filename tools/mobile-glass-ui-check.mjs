import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("", { modelCatalogFixture: true });
  await page.evaluate(() => { App.startup.dismiss(); App.appearance.update({ palette: "teal", atmosphere: "ice", style: "glass" }); });   // cam görünüm artık isteğe bağlı bir stil
  await page.setViewportSize({ width: 390, height: 844 });
  const tapTarget = async selector => {
    const target = page.locator(selector).first();
    await target.waitFor();
    const rect = await target.boundingBox();
    assert.ok(rect?.height >= 43.9 && rect.width >= 43.9, "44px tap target: " + selector + " " + JSON.stringify(rect));
  };
  const fit = async () => assert.ok(await page.evaluate(() => {
    const view = document.getElementById("view");
    return document.documentElement.scrollWidth <= innerWidth + 1 && view.scrollWidth <= view.clientWidth + 1;
  }), "Horizontal overflow at " + page.url());

  assert.equal(await page.locator("#tabbar a").count(), 5);
  assert.match(await page.locator("#tabbar a").nth(2).innerText(), /Yapay zekâ/);
  assert.equal(await page.locator("#a11yBtn").isVisible(), false);
  for (const selector of ["#menuBtn", "#searchBtn", "#quickBtn", '.composer [data-act="model"]',
    ".composer__options-toggle", ".composer__send"]) await tapTarget(selector);
  // Paketteki yazı tipi varsayılan görünümde istenince yüklenir; Türkçe harfleri taşımalıdır.
  assert.ok(await page.evaluate(async () => (await document.fonts.load('16px "Plus Jakarta Sans"', "Öğrenme")).length > 0));
  assert.match(await page.locator("#composerInput").evaluate(el => getComputedStyle(el).fontFamily), /Plus Jakarta Sans/);

  assert.equal(await page.locator("#composerOptions").isVisible(), false);
  await page.locator(".composer__options-toggle").click();
  assert.equal(await page.locator(".composer__options-toggle").getAttribute("aria-expanded"), "true");
  for (const action of ["attach", "voice", "data", "socratic"]) await tapTarget('#composerOptions [data-act="' + action + '"]');
  const data = page.locator('#composerOptions [data-act="data"]');
  const pressed = await data.getAttribute("aria-pressed");
  await data.click();
  assert.notEqual(await data.getAttribute("aria-pressed"), pressed);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#composerOptions").isVisible(), false);
  await page.locator(".composer__options-toggle").click();
  await page.locator('#composer [data-act="model"]').click();
  await page.locator(".ais-dialog").waitFor();
  await page.locator(".ais-dialog [data-close]").last().click();

  const send = page.locator(".composer__send");
  assert.equal(await send.isDisabled(), true);
  await page.fill("#composerInput", "Merhaba");
  assert.equal(await send.isEnabled(), true);
  await send.click();
  await page.locator(".msg--user").waitFor();
  await page.waitForFunction(() => document.querySelector(".msg--ai .md")?.textContent.trim());

  await page.locator("#menuBtn").click();
  assert.equal(await page.locator("#menuBtn").getAttribute("aria-expanded"), "true");
  assert.ok(await page.locator("#sideChats").evaluate(el =>
    Boolean(el.closest(".side-section").compareDocumentPosition(document.querySelector("#sidebar .nav")) & Node.DOCUMENT_POSITION_PRECEDING)));
  await page.locator("#sidebar .sidebar-close").click();
  assert.equal(await page.locator("#menuBtn").getAttribute("aria-expanded"), "false");

  await page.locator("#quickBtn").click();
  await tapTarget("#quickA11y");
  await page.locator("#quickA11y").click();
  await page.locator(".a11y-dialog").waitFor();
  await page.locator(".a11y-dialog [data-close]").last().click();
  await page.locator("#quickBtn").click();
  await page.locator("#quickSettings").click();
  assert.equal(await page.locator(".modal--settings .settings-section:visible").count(), 1);
  await page.locator('[data-settings-jump="setToolsSection"]').click();
  assert.equal(await page.locator("#setToolsSection").isVisible(), true);
  assert.equal(await page.locator("#setPersonalSection").isVisible(), false);
  await page.locator('[data-settings-jump="setDataSection"]').click();
  assert.equal(await page.locator("#setDataSection").isVisible(), true);
  assert.equal(await page.locator("#setToolsSection").isVisible(), false);
  await page.locator(".modal--settings [data-close]").last().click();

  await navigate(page, "konular");
  await page.locator(".subj-tile .mobile-link-arrow").first().waitFor();
  assert.equal(await page.locator("#view .page").evaluate(el => el.lastElementChild.classList.contains("page-guide")), true);
  await page.locator('a.subj-tile[href$="/matematik"]').click();
  await page.locator(".subj-page").waitFor();
  await navigate(page, "bugun");
  await page.locator("#daily182 li a").first().waitFor();
  await tapTarget("#daily182 li a");
  await navigate(page, "araclar");
  await page.locator(".hub-sec__toggle").filter({ visible: true }).first().click();
  await page.locator(".hub-tile__link:visible .mobile-link-arrow").first().waitFor();

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const theme of ["light", "dark"]) {
      await page.evaluate(theme => App.theme.set(theme), theme);
      for (const route of ["", "bugun", "konular", "araclar", "bilim-lab", "cikmis-sorular", "gelisimim"]) {
        await navigate(page, route);
        await fit();
        if (!route) {
          await page.locator(".composer__options-toggle").click();
          await fit();
          for (const selector of ['[data-act="attach"] .composer__mobile-label', '[data-act="options"] span']) {
            assert.equal(await page.locator("#composer " + selector).evaluate(el => {
              const label = document.createRange();
              label.selectNodeContents(el);
              return label.getClientRects().length;
            }), 1, "Composer word wraps at " + width + ": " + selector);
          }
          await page.locator(".composer__options-toggle").click();
        }
      }
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await navigate(page, "");
  assert.equal(await page.locator(".composer__options-toggle").isVisible(), false);
  assert.equal(await page.locator('#composer [data-act="model"]').isVisible(), true);
  assert.deepEqual(h.errors, []);
  console.log("Mobile Glass UI: 44px controls, chat and options, settings, drawer and seven routes in both themes at three widths passed.");
} finally {
  await h.close();
}
