import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness(),layouts=[];
try{
 const {page:p}=await h.device();await p.evaluate(()=>App.startup.dismiss());await p.emulateMedia({reducedMotion:'reduce'});
 await p.evaluate(()=>App.goals.save({examDate:"2099-06-20",estimated:false,auto:false}));
 for(const width of [320,390,480,481,768,1024,1440]){
  await p.setViewportSize({width,height:800});
  await navigate(p,'');
  await p.locator('#composerInput').fill('YKS için bir soru.');
  const sizes=await p.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect();
   const composer=rect('#composer'),countdown=rect('.yks-count'),note=rect('.home-note');
   const row=rect('.composer__row'),send=rect('.composer__send');
   return {afterComposer:countdown.top-composer.bottom,noteVisible:note.height>0,afterCountdown:note.top-countdown.bottom,sendInside:send.right<=row.right+1&&send.bottom<=row.bottom+1};
  });
  assert.ok(sizes.afterComposer>=12,'Countdown must clear the composer at '+width);
  assert.equal(sizes.noteVisible,width>860,'Daily note visibility at '+width);
  if(sizes.noteVisible) assert.ok(sizes.afterCountdown>=8,'Daily note must clear the countdown at '+width);
  assert.ok(sizes.sendInside,'Send button must fit at '+width);
 }
 await p.locator('.yks-count').click();
 await p.waitForURL('**/#/denemeler');
 await navigate(p,'');
 await p.locator('#composerInput').fill('');
 for(const lang of ['tr','en','de']){
  await p.evaluate(lang=>App.i18n.setLang(lang),lang);await p.waitForTimeout(150);
  for(const width of [390,1440]){
   await p.setViewportSize({width,height:900});
   for(const route of ['','rehber','duello','araclar','ortak-istasyon','tani-ogretmen']){
    await navigate(p,route);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,lang+' '+width+' '+route);layouts.push({lang,width,route});
   }
   await navigate(p,'rehber');
   assert.equal(await p.locator('.guide-chapter').count(),8);
   assert.equal(await p.locator('[data-guide-tool]').count(),await p.evaluate(()=>new Set(App.hub.TOOLS.filter(t=>t[0]!=='rehber').map(t=>t[0])).size));
   await p.locator('#guideSearch').fill('__does_not_exist__');assert(await p.locator('#guideEmpty').isVisible());
   await p.locator('#guideSearch').fill('');await p.locator('#guideCategory').selectOption('classroom');
   assert(await p.locator('[data-guide-tool]:not([hidden])').count()>0);
   await p.locator('#guideCategory').selectOption('');
   await p.locator('[data-guide-tool="bilimsel-denetim"]>summary').click();assert(await p.locator('[data-guide-tool="bilimsel-denetim"] .guide-tool__body').isVisible());
   await navigate(p,'');assert.equal(await p.locator('.ai-accuracy,.accuracy-info').count(),0,'No blanket accuracy card on the start screen');
   await p.evaluate(()=>App.prefs.set('aisAdvOpen',true));await p.evaluate(()=>App.modules.aiSettings.open());
   assert.equal(await p.locator('.ais-adv').getAttribute('open'),null,'Advanced options remain collapsed by default');
   assert.equal(await p.locator('.ais-permissions').getAttribute('open'),null);
   assert.equal(await p.locator('[data-seg="aiMode"] [role=radio]').count(),3);
   await p.locator('[data-seg="aiMode"] [data-val="auto"]').focus();await p.keyboard.press('ArrowRight');
   assert.equal(await p.locator('[data-seg="aiMode"] [data-val="cloud"]').getAttribute('aria-checked'),'true');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'AI dialog '+lang+' '+width);
   if(lang==='de')assert.match(await p.locator('#aisSave').innerText(),/Speichern/);
   if(width===390&&lang==='de')await p.screenshot({path:path.join(h.qa,'experience-settings-de-mobile.png'),animations:'disabled'});
   await p.locator('.ais-dialog [data-close]').last().click();
   await navigate(p,'rehber');
   if(width===1440&&lang==='tr')await p.screenshot({path:path.join(h.qa,'experience-guide-desktop.png'),animations:'disabled'});
  }
 }
 await p.evaluate(()=>App.i18n.setLang('de'));await p.reload();await p.waitForFunction(()=>App.i18n?.lang==='de'&&App.modules?.aiSettings);
 assert.equal(await p.locator('html').getAttribute('lang'),'de-DE');
 await p.evaluate(()=>{App.prefs.set('aiWeb',true);App.prefs.set('aiHesap',true);window.originalStatus=App.modules.assistant.refreshStatus;App.modules.assistant.refreshStatus=async()=>{window.testWeb=App.prefs.get('aiWeb');return App.modules.assistant.status;};});
 await p.evaluate(()=>App.modules.aiSettings.open('local'));
 await p.locator('#aisWeb').uncheck();await p.locator('#aisTry').click();assert.equal(await p.evaluate(()=>testWeb),false);
 assert.equal(await p.evaluate(()=>App.prefs.get('aiWeb')),true,'Connection preview rolls back web preference');
 await p.locator('.ais-dialog [data-close]').last().click();await p.evaluate(()=>App.modules.assistant.refreshStatus=window.originalStatus);
 await navigate(p,'rehber/ai-settings');assert.equal(await p.locator('#guideAISettings').getAttribute('open'),'');
 await navigate(p,'duello');const b=await p.locator('.du-act').first().evaluate(el=>getComputedStyle(el,'::after').content);assert(b.includes('→'),'Explicit action arrow');
 await navigate(p,'');
 await p.evaluate(()=>{
  window.modelCalls=[];const engine={id:'experience-fixture',kind:'cloud',name:'Fixture',configured:()=>true,prepare:async()=>{},config:()=>({chatModel:'fixture',direct:true}),chat:async o=>{modelCalls.push(o.messages);const text='Eine Kraft verändert die Bewegung eines Körpers.';o.onDelta?.(text,text);return{text};}};
  App.engine.engines[engine.id]=engine;App.engine.resolve=async()=>engine;App.engine.fallbackFor=async()=>null;
 });
 await p.locator('#composerInput').fill('Erkläre eine Kraft in einem Satz.');await p.locator('#composer').evaluate(el=>el.requestSubmit());
 await p.waitForSelector('[data-context-note="answer"]');assert.equal(await p.locator('[data-context-note="answer"]').getAttribute('open'),null);
 assert(await p.evaluate(()=>modelCalls[0][0].content.includes('German')),'German generation instruction');
 await p.evaluate(()=>{
   window.downloadCalls=[];
   App.engine.device.bridge={phone:false,status:async()=>({asama:'yok',destek:true,boyut:3500000000}),onProgress:()=>()=>{},download:async model=>{downloadCalls.push(model);return{asama:'iniyor'};}};
 });
 await p.evaluate(()=>App.modules.aiSettings.open('device'));
 await p.waitForFunction(()=>document.querySelector('#devGo')?.textContent.includes("3,5 GB"));
 assert.match(await p.locator('.dev-card').innerText(),/Qwen3\.5-4B/);
 assert.deepEqual(await p.evaluate(()=>downloadCalls),[],'Opening settings must not start a model download');
 await p.locator('#devGo').click();
 assert.deepEqual(await p.evaluate(()=>downloadCalls),['qwen'],'The explicit download action selects Qwen');
 await p.locator('.ais-dialog [data-close]').last().click();
 const at=await p.evaluate(()=>App.tour.steps.findIndex(x=>x.id==='aiSettings'));await p.evaluate(at=>App.tour.start(at),at);
 await p.locator('.tour__spot:not([hidden])').waitFor();assert(await p.locator('.ais-dialog').isVisible());
 await p.evaluate(()=>App.tour.finish(true));await p.waitForFunction(()=>!App.tour.isActive());assert.equal(await p.locator('.ais-dialog').count(),0,'Tour cleanup closes contextual settings');
 assert.deepEqual(h.errors,[]);
 fs.writeFileSync(path.join(h.qa,'experience-report.json'),JSON.stringify({layouts,guideCoverage:'all catalogued tools',languages:['tr','en','de'],provider:'fixture, not a live accuracy evaluation',errors:h.errors},null,2));
 console.log('Experience UI: 3 languages, responsive guide/catalog search, clear actions, keyboard AI choices, collapsed details, preview rollback, persisted German and contextual answer notes passed.');
}finally{await h.close();}
