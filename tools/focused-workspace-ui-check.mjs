import assert from "node:assert/strict";
import {uiHarness, navigate} from "./ui-harness.mjs";

const harness = await uiHarness();
try {
  const {page} = await harness.device("", {modelCatalogFixture:true});
  await page.setViewportSize({width:320, height:720});
  assert.equal(await page.evaluate(() => !!App.locales.de), false, "German must not load for Turkish startup");
  await page.evaluate(() => App.i18n.setLang("de"));
  assert.equal(await page.evaluate(() => App.t("save")), "Speichern");
  await page.reload();
  await page.waitForFunction(() => App.locales.de && document.documentElement.lang === "de-DE" && document.querySelector("#composer"));
  await page.evaluate(() => App.i18n.setLang("tr"));

  await page.evaluate(() => {
    const original = App.db.getAll.bind(App.db);
    App.db.getAll = store => {
      if (store !== "exams" || App.router.current().name !== "denemeler") return original(store);
      App.db.getAll = original;
      return new Promise(resolve => {
        window.completeOldExamsRead = () => resolve([]);
      });
    };
    App.router.go("denemeler");
  });
  await page.waitForFunction(() => typeof window.completeOldExamsRead === "function");
  await navigate(page, "");
  const keptComposer = await page.evaluate(async () => {
    window.completeOldExamsRead();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return !!document.querySelector("#composerInput");
  });
  assert.ok(keptComposer, "An old exam read must not replace the active composer");

  await page.evaluate(async () => {
    const messages = Array.from({length:64}, (_, i) => ({id:"example-" + i, role:"user", text:"Sohbet " + i}));
    await App.db.put("chats", {id:"test-history", title:"Uzun sohbet", updatedAt:new Date().toISOString(), messages});
    window.chatCalls = [];
    App.ai.run = async options => {
      window.chatCalls.push({section:options.studySection, count:options.history.length, useData:options.useData});
      if (options.text === "Bekle") return new Promise((resolve, reject) => options.signal.addEventListener("abort", () => {
        window.chatCancelled = true;
        reject(options.signal.reason);
      }, {once:true}));
      return {text:"Test yanıtı"};
    };
  });
  await navigate(page, "sohbet/test-history");
  assert.equal(await page.locator("#chatLog .msg").count(), 24);
  const earlier = page.locator(".chat__earlier");
  for (const count of [48,64]) {
    await earlier.click();
    assert.equal(await page.locator("#chatLog .msg").count(), count);
  }
  assert.equal(await earlier.count(), 0);

  const opener = page.locator(".context-chat-entry__button");
  for (const route of ["program","denemeler","bilim-lab","konular/9/edebiyat/u1/k1"]) {
    await navigate(page, route);
    await opener.waitFor();
  }
  await page.evaluate(() => App.prefs.set("userName", "TEST-HITAP"));
  await navigate(page, "program");
  await opener.click();
  assert.equal(await page.locator(".context-chat__scope").innerText(), "Ders Programı");
  await page.keyboard.press("Escape");
  await navigate(page, "konular/9/edebiyat/u1/k1");
  await opener.click();
  const dialog = page.locator(".modal--context-chat");
  const question = dialog.locator("textarea");
  await dialog.locator(".context-chat__example").click();
  assert.ok((await question.inputValue()).length);
  assert.equal(await page.evaluate(() => window.chatCalls.length), 0);
  for (let i=1; i<=2; i++) {
    await question.fill("Soru " + i);
    await dialog.locator('[type="submit"]').click();
    await dialog.locator(".context-chat__message--assistant").nth(i-1).waitFor();
  }
  const calls = await page.evaluate(() => window.chatCalls);
  assert.deepEqual(calls.map(call => call.count), [0,2]);
  assert.ok(calls.every(call => call.section && call.useData === false));
  await question.fill("Bekle");
  await dialog.locator('[type="submit"]').click();
  await dialog.locator(".context-chat__stop").click();
  assert.equal(await page.evaluate(() => window.chatCancelled), true);
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"detached"});
  assert.ok(await opener.evaluate(node => node === document.activeElement));
  await opener.click();
  assert.equal(await dialog.locator(".context-chat__message--assistant").count(), 2);
  await navigate(page, "araclar");
  await dialog.waitFor({state:"detached"});
  await page.locator("#hubQ").fill("optik");
  assert.ok(await page.locator(".hub-tile:visible").count());
  assert.deepEqual(harness.errors, []);
  console.log(harness.engineName + ": lazy language, chat pagination, contextual follow-ups, cancel, focus and tool search passed.");
} finally {
  await harness.close();
}
