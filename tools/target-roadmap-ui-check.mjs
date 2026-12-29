import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";
const h = await uiHarness();
try {
  const { page } = await h.device("denemeler", { context: { viewport:{ width:320, height:680 }, isMobile:true, deviceScaleFactor:2, hasTouch:true } });
  await page.evaluate(() => App.startup.dismiss());
  const link = page.locator('a[href="#/denemeler/hedef-yol-haritasi"]');
  await link.waitFor();
  await page.evaluate(async () => {
    await App.db.put("exams", {id:"roadmap-tyt",type:"TYT",name:"Son TYT",date:"2026-11-18",results:{matematik:{d:20,y:4}}});
    await App.db.put("exams", {id:"roadmap-ayt",type:"AYT",name:"Son AYT",date:"2026-11-19",results:{fizik:{d:0,y:8}}});
  });
  await link.click();
  const form = page.locator("[data-roadmap-form]");
  await form.waitFor();
  assert.match(await page.locator('[data-roadmap-group="TYT"]').innerText(), /Son TYT/);
  assert.equal(await page.locator('[data-roadmap-group="AYT"]').count(),0);
  await form.locator('input[name="university"]').fill("Örnek Üniversite");
  await form.locator('input[name="program"]').fill("Mühendislik <örnek>");
  await form.locator('select[name="track"]').selectOption("SAY");
  assert.match(await page.locator('[data-roadmap-group="AYT"]').innerText(), /Son AYT/);
  await form.locator('[data-roadmap-target="AYT:fizik"]').fill("5");
  assert.match(await page.locator('[data-roadmap-row="AYT:fizik"]').innerText(), /-2.*5.*\+7/s);
  await form.locator('[data-roadmap-target="TYT:matematik"]').fill("21");
  assert.match(await page.locator('[data-roadmap-row="TYT:matematik"]').innerText(), /19.*21.*\+2/s);
  assert.match(await page.locator('[data-roadmap-row="AYT:kimya"]').innerText(), /Kayıt yok/);
  await form.locator('select[name="track"]').selectOption("EA");
  assert.equal(await form.locator('[data-roadmap-target="AYT:fizik"]').count(),0);
  await form.locator('select[name="track"]').selectOption("SAY");
  assert.equal(await form.locator('[data-roadmap-target="AYT:fizik"]').inputValue(),"5");
  assert.equal(await form.locator('a[href^="https://yokatlas.yok.gov.tr/"]').count(),1);
  await form.locator('button[type="submit"]').click();
  await page.waitForFunction(() => /Hedef kaydedildi/.test(document.querySelector("[data-roadmap-status]")?.textContent || ""), null, { timeout: 8000 });  // kayıt IndexedDB'ye asenkron yazılır
  assert.match(await page.locator("#roadmap-summary").innerText(), /<örnek>/);
  assert.equal(await page.locator("#roadmap-summary örnek").count(),0);
  assert.equal(await form.evaluate(el=>el.scrollWidth <= el.clientWidth + 2),true,"Roadmap form overflows at 320px");
  await page.reload();
  await form.waitFor();
  assert.equal(await form.locator('input[name="university"]').inputValue(),"Örnek Üniversite");
  assert.equal(await form.locator('[data-roadmap-target="AYT:fizik"]').inputValue(),"5");
  await navigate(page, "denemeler");
  await link.waitFor();
  assert.equal(h.errors.length,0,JSON.stringify(h.errors));
  console.log("Roadmap mobile UI at 320px: dashboard entry, score-type switching, gaps, missing data, escaped text and persistence passed.");
} finally { await h.close(); }

