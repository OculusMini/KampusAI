import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try {
 const {page}=await h.device();await page.evaluate(()=>App.startup.dismiss());
 assert.equal(await page.locator('.home>.chat__note,[data-ai-models],.home__models').count(),0);
 assert.equal(await page.locator('.ai-accuracy').count(),0);
 // A saved answer exposes help alongside the answer without contacting a provider.
 await page.evaluate(()=>App.db.put('chats',{id:'ui-accuracy-fixture',title:'UI fixture',messages:[
   {id:'user1',role:'user',text:'Deneme'},
   {id:'reply1',role:'assistant',text:'Deneme yanıtı'}
 ],updatedAt:new Date().toISOString()}));
 await navigate(page,'sohbet/ui-accuracy-fixture');
 const info=page.locator('.msg--ai [data-context-note="answer"]');assert.equal(await info.count(),1);
 assert.equal(await info.evaluate(el=>el.open),false);
 await info.locator('summary').click();assert.match(await info.innerText(),/doğruluk kanıtı değildir/);
 for(const [route,pattern] of [['bilim-lab/deneyler/ph',/basitleştirilmiş/]]){
  await navigate(page,route);await page.locator('.science-accuracy summary').click();assert.match(await page.locator('.science-accuracy').innerText(),pattern);
 }
 await page.evaluate(()=>App.a11y.open());
 assert.equal(await page.locator('.a11y-group').count(),2);
 assert.equal(await page.locator('.a11y-group[open]').count(),0);
 assert.ok(await page.locator('[data-k=contrast]').isVisible());assert.ok(await page.locator('[data-k=motion]').isVisible());
 assert.ok(await page.locator('#a11yDysMode').isVisible());
 await page.setViewportSize({width:390,height:900});
 await page.screenshot({path:path.join(h.qa,'1702-a11y-overview.png'),animations:'disabled'});
 assert.equal(await page.locator('[data-seg=text] button').allTextContents().then(x=>x.join('|')),'Normal|Büyük|Çok büyük');
 await page.locator('[data-seg=text] [data-v=lg]').click();assert.equal(await page.evaluate(()=>App.prefs.get('a11yText')),'lg');
 // Native disclosure supports keyboard interaction and all settings retain their bindings.
 await page.locator('[data-a11y-group=reading]>summary').focus();await page.keyboard.press('Enter');
 assert.ok(await page.locator('[data-k=spacing]').isVisible());await page.locator('[data-k=spacing]').check();
 assert.equal(await page.evaluate(()=>App.prefs.get('a11ySpacing')),true);
 await page.locator('[data-a11y-group=audio]>summary').click();
 await page.selectOption('#a11yTtsEngine','device');assert.equal(await page.evaluate(()=>App.prefs.get('ttsEngine')),'device');
 for(const theme of ['light','dark'])for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});await page.evaluate(t=>App.theme.set(t),theme);
  assert.ok(await page.locator('.a11y-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'a11y overflow '+theme+width);
  const style=await page.locator('#a11yTtsEngine option').first().evaluate(el=>({bg:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color}));
  assert.notEqual(style.bg,'rgba(0, 0, 0, 0)');assert.notEqual(style.bg,style.color);
  const track=await page.locator('[data-k=spacing]').evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el,'::after');return {width:r.width,thumb:parseFloat(s.width)+parseFloat(s.left)+1+18};});
  assert.ok(track.width>=42&&track.thumb<=track.width,'switch thumb escaped track');
  if(width===390)await page.screenshot({path:path.join(h.qa,'1702-a11y-'+theme+'.png'),animations:'disabled'});
 }
 await page.keyboard.press('Escape');await page.reload();await page.waitForSelector('#view .page');
 assert.equal(await page.evaluate(()=>App.prefs.get('a11ySpacing')),true);assert.equal(await page.evaluate(()=>App.prefs.get('a11yText')),'lg');
 await page.evaluate(()=>App.a11y.open());await page.locator('#a11yReset').click();assert.equal(await page.evaluate(()=>App.prefs.get('a11yText','md')),'md');
 await page.evaluate(()=>{App.prefs.set('ttsEngine','device');App.a11y.open();});
 await page.locator('[data-a11y-group=audio]>summary').click();
 await page.setViewportSize({width:1024,height:900});
 // Check the real enhanced browser picker where supported; native fallback stays intact elsewhere.
 const enhanced=await page.evaluate(()=>CSS.supports('appearance','base-select'));
 if(enhanced){
  await page.locator('#a11yTtsEngine').click();
  assert.ok(await page.locator('#a11yTtsEngine').evaluate(el=>el.matches(':open')));
  await page.screenshot({path:path.join(h.qa,'1702-themed-picker.png'),animations:'disabled'});
  await page.keyboard.press('Escape');
 }
 await page.keyboard.press('Escape');await navigate(page,'sohbet/ui-accuracy-fixture');
 await info.locator('summary').click();
 for(const theme of ['light','dark']){await page.evaluate(t=>App.theme.set(t),theme);await page.screenshot({path:path.join(h.qa,'1702-accuracy-'+theme+'.png'),animations:'disabled'});}
 assert.deepEqual(h.errors,[]);
 fs.writeFileSync(path.join(h.qa,'1702-accessibility.json'),JSON.stringify({themes:['light','dark'],widths:[320,390,768,1440],enhancedPicker:enhanced,errors:h.errors},null,2));
 console.log(h.engineName+': accessibility groups, keyboard, persistence/reset, contextual information, hidden model strip and theme-aware selections passed.');
}finally{await h.close();}
