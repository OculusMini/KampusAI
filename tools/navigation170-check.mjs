import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try {
 const {page}=await h.device("", {modelCatalogFixture:true}); await page.evaluate(()=>App.startup.dismiss());
 await page.setViewportSize({width:1440,height:900});
 assert.deepEqual(await page.locator('#desktopNav a').evaluateAll(els=>els.map(a=>a.hash)),['#/konular','#/bilim-lab','#/','#/bugun','#/program']);
 assert.ok(await page.locator('#desktopNav a').nth(2).evaluate(el=>el.classList.contains('desktop-nav__link--ai')));
 assert.deepEqual(await page.locator('#sidebar .nav-category').evaluateAll(els=>els.map(g=>g.dataset.group)),['ai','study','practice','explore','track','classroom','tools']);
 assert.deepEqual(await page.locator('[data-group=study] .nav-group__body a').evaluateAll(els=>els.slice(0,3).map(a=>a.dataset.route)),['konular','cikmis-sorular','yazili']);
 assert.equal(await page.locator('[data-group=tools] .nav-group__body a').first().getAttribute('data-route'),'araclar');
 assert.equal(await page.locator('#sidebar a[href="#/odevler"]').count(),0);
 assert.equal(await page.locator('#sidebar a[data-route=odak]').count(),0);
 await page.evaluate(()=>App.db.put('meta',{id:'homework:retired-proof',title:'Keep my old data',due:'2026-12-01'}));
 await navigate(page,'odevler');assert.equal(await page.evaluate(()=>App.router.current().name),'bugun');
 assert.equal(await page.evaluate(async()=>(await App.db.get('meta','homework:retired-proof')).title),'Keep my old data');
 await navigate(page,'hesaplar');assert.equal(await page.locator('.workspace-step').count(),6);
 await page.locator('.workspace-step[href="#/odak"]').click();await page.waitForSelector('.focus__ring');
 await navigate(page,'');await page.fill('#composerInput','Merhaba, bir soru sormak istiyorum.');await page.focus('#composerInput');
 assert.equal(await page.locator('#composerInput').evaluate(el=>getComputedStyle(el).outlineStyle),'none');
 assert.equal(await page.locator('#composerInput').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
 for(const theme of ['light','dark'])for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.evaluate(t=>App.theme.set(t),theme);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await page.locator('#composer').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 await page.setViewportSize({width:1440,height:900});
 await page.evaluate(()=>document.querySelector('#app').classList.add('is-collapsed'));
 await page.waitForFunction(()=>document.querySelector('#sidebar').getBoundingClientRect().width<=78);
 const icons=await page.locator('#sidebar .nav-category .nav-group__head').evaluateAll(els=>els.filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden';}).map(e=>{const i=e.querySelector('.ico'),r=e.getBoundingClientRect(),b=i?.getBoundingClientRect();return {label:e.title,ok:!!b&&b.width>=18&&b.height>=18&&b.left>=r.left&&b.right<=r.right+1,centre:b?Math.abs((b.left+b.right-r.left-r.right)/2):999};}));
 assert.equal(icons.length,6);for(const i of icons){assert.ok(i.ok,JSON.stringify(i));assert.ok(i.centre<2,JSON.stringify(i));assert.ok(i.label);}
 await page.screenshot({path:path.join(h.qa,'170-icon-rail.png'),animations:'disabled'});
 await page.evaluate(()=>document.querySelector('#app').classList.remove('is-collapsed'));
 await page.screenshot({path:path.join(h.qa,'170-composer.png'),animations:'disabled'});
 await page.evaluate(()=>App.modules.aiSettings.open());await page.waitForSelector('.ais-dialog');
 assert.equal(await page.locator('#aisSave').innerText(),'Kaydet');
 assert.match(await page.locator('#aisModeTitle').innerText(),/nerede çalışsın/);
 assert.equal(await page.locator('.ais-modes [role=radio]').count(),3);
 assert.equal(await page.locator('.ais-adv').evaluate(el=>el.open),false);
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('.ais-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'AI dialog overflow '+width);}
 await page.setViewportSize({width:1440,height:900});await page.screenshot({path:path.join(h.qa,'170-ai-settings.png'),animations:'disabled'});
 await page.locator('[data-seg=aiMode] [data-val=cloud]').click();await page.locator('#aisSave').click();await page.waitForSelector('.ais-dialog',{state:'detached'});
 assert.equal(await page.evaluate(()=>App.prefs.get('aiMode')),'cloud');
 await page.reload();await page.waitForSelector('#composerInput');assert.equal(await page.evaluate(()=>App.prefs.get('aiMode')),'cloud');
 await navigate(page,'hakkinda');assert.match(await page.locator('#view').innerText(),/1.70.0/);
 assert.ok(await page.locator('a[href="https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible"]').count());
 assert.deepEqual(h.errors,[]);
 fs.writeFileSync(path.join(h.qa,'navigation-170.json'),JSON.stringify({viewports:[320,390,768,1024,1440],themes:['light','dark'],collapsedIcons:icons.length,errors:h.errors},null,2));
 console.log('1.70 UI: route order, retired screen/data preservation, focus workspace, composer focus, icon rail geometry, settings responsive/persistence and about passed.');
}finally{await h.close();}
