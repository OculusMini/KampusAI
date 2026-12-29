// Real browser: feature discovery, archive discovery, route links and responsive layout.
import assert from 'node:assert/strict';
import path from 'node:path';
import {navigate,uiHarness} from './ui-harness.mjs';
const h=await uiHarness();
try {
 const {page}=await h.device();
 await page.setViewportSize({width:1280,height:900});
 assert.equal(await page.locator('.home .quick, .home .home-pins, .home .study-card, [data-home-today]').count(),0);
 // Favourites intentionally stays in the tool catalogue, without a sidebar tab.
 assert.equal(await page.locator('#sidebar a[data-route="favorilerim"]').count(),0);
 assert.ok(await page.evaluate(()=>App.hub.TOOLS.some(x=>x[0]==="favorilerim")));
 // Populated saved favourites must not restore the removed group, including after reload.
 const kept=await page.evaluate(()=>{App.favorites.save(['tool:hesaplar','tool:bugun']);App.hub.paintSidebar();return App.favorites.list();});
 assert.equal(await page.locator('#navPins, #ng-pins, #sidebar [data-group="pins"]').count(),0);
 await page.reload();await page.waitForSelector('#composer');
 assert.equal(await page.locator('#navPins, #ng-pins, #sidebar [data-group="pins"]').count(),0);
 assert.deepEqual(await page.evaluate(()=>App.favorites.list()),kept);
 const missing=await page.evaluate(()=>App.hub.TOOLS.filter(x=>x[0]!=="favorilerim" && App.workspaceNavigation.visible(x[0])).filter(x=>!document.querySelector('#sidebar a[data-route="'+x[0]+'"]')).map(x=>x[0]));
 assert.deepEqual(missing,[], 'Every other standalone tool must retain a sidebar entry');
 await page.fill('#navFilter','duello');
 assert.equal(await page.locator('#sidebar a.nav__item[data-route]:visible').count(),1);
 assert.equal(await page.locator('#sidebar .nav-sub a:visible').count(),1,'the matching sub tab is listed under its parent');
 await page.click('#navSub-oyunlar a[href="#/duello"]');
 await page.waitForSelector('#duJoin');
 assert.equal(await page.inputValue('#navFilter'),'');
 await page.evaluate(()=>App.workspaceNavigation.setMode('educator'));
 await page.fill('#navFilter','duello');
 await page.locator('#navFilter').press('Enter');
 await page.waitForURL('**/#/duello');
 await navigate(page,'evren/9/matematik');
 assert.equal(await page.evaluate(()=>App.router.current().name),'harita');
 assert.equal(await page.locator('#sidebar a[data-route="evren"]').count(),0);
 await page.evaluate(()=>App.i18n.setLang('en'));
 await page.fill('#navFilter','past yks questions');
 assert.equal(await page.locator('#sidebar a[data-route="cikmis-sorular"]:visible').count(),1);
 await page.locator('#sidebar a[data-route="cikmis-sorular"]').click();
 await page.waitForSelector('.yks-archive');
 assert.equal(await page.locator('.yks-archive h1').innerText(),'Past YKS Questions');
 await page.fill('#navFilter','no-such-feature');
 assert.equal(await page.locator('#navEmpty').isVisible(),true);
 await page.locator('#navFilter').press('Escape');
 assert.equal(await page.locator('#navEmpty').isVisible(),false);
 for(const width of [320,390,768,1280]) {
  await page.setViewportSize({width,height:900});
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(over<=1,'Archive overflow @'+width+': '+over);
 }
 await page.screenshot({path:path.join(h.qa,'yks-navigation.png'),fullPage:true});
 assert.deepEqual(h.errors,[]);
 console.log(h.engineName+': full menu catalogue, search/keyboard/language, clean home, legacy map redirect, archive discovery and 320–1280 px passed.');
} finally {await h.close();}

