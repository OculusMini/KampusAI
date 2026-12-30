import assert from 'node:assert/strict';
import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try {
 const {page}=await h.device('bilim-lab');
 const go=r=>navigate(page,r);
 assert.equal(await page.evaluate(()=>App.toolCategories.groupFor('bilim-lab').id),'explore');
 for(const r of ['gokyuzu','dokunsal-grafik','kesif']) assert.equal(await page.evaluate(r=>App.workspaceNavigation.menuRoute(r),r),'bilim-lab');
 assert.equal(await page.evaluate(()=>App.hub.TOOLS.some(t=>t[0]==='kesif')),false);
 await go('dokunsal-grafik');await page.waitForSelector('.science-lab');
 assert.equal(await page.evaluate(()=>App.router.current().path),'bilim-lab');
 await go('kesif');await page.waitForSelector('.science-lab');
 await go('');await page.waitForSelector('#composerInput');
 assert.equal(await page.locator('.ai-favs').count(),0);
 for(const width of [320,390,768,1440]) {
  await page.setViewportSize({width,height:900});
  await page.fill('#composerInput','Bir soru yazıyorum');
  assert.ok(await page.locator('.composer__send:not(.composer__stop)').isVisible());
  assert.ok(await page.evaluate(()=>document.querySelector('#composer').scrollWidth<=document.querySelector('#composer').clientWidth+1));
 }
 await page.screenshot({path:path.join(h.qa,'assistant-refined.png'),fullPage:true});
 await go('evren');
 assert.equal(await page.evaluate(()=>App.router.current().name),'harita');
 assert.equal(await page.locator('[data-route="evren"]').count(),0);
 for(const route of ['bilim-lab','harita']) {
  await go(route);
  for(const width of [320,390,768,1440]) {
   await page.setViewportSize({width,height:900});
   assert.ok(await page.evaluate(()=>{const v=document.querySelector('#view');return v.scrollWidth<=v.clientWidth+1;}),route+' overflow at '+width);
  }
 }
 assert.deepEqual(h.errors,[]);
 console.log('Document requests: laboratory grouping, migrated routes, retired workshops, composer at four widths, legacy map redirect and responsive layouts passed.');
} finally {await h.close();}
