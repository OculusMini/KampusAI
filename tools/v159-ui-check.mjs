// v1.59 smoke tests: real Chromium UI, no cloud/AI requests, private local portfolio.
import assert from "node:assert/strict";
import {uiHarness} from "./ui-harness.mjs";
const h=await uiHarness();
try {
  const {page}=await h.device();
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>!!App.smartHome&&!!App.visualThemes&&!!App.favorites);
  assert.equal(await page.locator("#sidebar #profileBtn").count(),1);
  assert.equal(await page.locator("#sidebar #settingsBtn, #sidebarSettingsTop").count(),0);
  await page.evaluate(()=>App.router.go("panel"));
  await page.waitForSelector(".v159-manage__item");
  assert.ok(await page.locator(".v159-manage__item").count()>=4);
  const before=await page.evaluate(()=>App.smartHome.order());
  await page.locator('[data-widget="konular"] [data-action="toggle"]').click();
  const after=await page.evaluate(()=>App.smartHome.order());
  assert.equal(after.includes("konular"),!before.includes("konular"));
  assert.equal(await page.locator('.v159-home__grid a[href="#/konular"]').count(),after.includes("konular")?1:0);
  await page.evaluate(()=>App.router.go(""));
  await page.waitForSelector(".home__start");

  await page.evaluate(()=>App.modules.settings.open());
  await page.click("#setVisualTheme");
  await page.click('[data-ui-choice="forest"]');
  assert.equal(await page.evaluate(()=>App.visualThemes.theme()),"forest");
  await page.locator(".modal-backdrop [data-close]").last().click();
  await page.reload();
  await page.waitForFunction(()=>!!App.visualThemes);
  assert.equal(await page.evaluate(()=>App.visualThemes.theme()),"forest");

  // 1.99.3: Portfolyo ekranı kaldırıldı; eski kayıt silinmez, eski adres Gelişimim'e gider.
  await page.evaluate(async()=>{await App.db.put("meta",{id:"student-portfolio-v1",entries:[{id:"p1",title:"Örnek fizik projesi"}]});App.router.go("portfolyo");});
  await page.waitForFunction(()=>App.router.current().name==="gelisimim");
  assert.equal((await page.evaluate(()=>App.db.get("meta","student-portfolio-v1"))).entries.length,1);

  // 1.98.8: Belgeler (belgeden çalışma paketi) kaldırıldı.
  assert.equal(await page.evaluate(()=>typeof App.v159Studio),'undefined');
  assert.equal(await page.locator('a[href="#/sunum"]').count(),0);
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(over<=2,"Mobile overflow: "+over);
  assert.deepEqual(h.errors,[]);
  console.log("v1.59 UI: profile, themes, dashboard, portfolio and retired documents/presentation removal passed");
} finally {await h.close();}
