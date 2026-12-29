import assert from 'node:assert/strict';import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try{
  const {page}=await h.device();await page.evaluate(()=>App.startup?.dismiss());await page.emulateMedia({reducedMotion:'reduce'});
  // Teacher-only routes require a verified session even in the local UI fixture.
  await page.evaluate(()=>{App.teacherAuth.hasSession=()=>true;App.teacherAuth.verify=async()=>true;App.teacherAuth.setToken('synthetic-approved-teacher-session');App.workspaceNavigation.setMode('educator');});
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    for(const route of ['ai-baglanti','bilimsel-denetim','tani-ogretmen']){
      await navigate(page,route);
      if(!await page.locator('#view h1').count())throw new Error(route+': '+await page.locator('#view').innerText()+' errors: '+JSON.stringify(h.errors));
      assert(await page.locator('#view h1').innerText());
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow: '+route);
    }
  }
  await navigate(page,'bilimsel-denetim');
  await page.locator('#auditInput').fill('m=-2 kg; 12 - 4 = 9 N');await page.locator('#auditCheck').click();assert((await page.locator('#auditResult').innerText()).includes('negative-quantity'));
  await page.locator('a[href="#/bilimsel-denetim/kaynak/mole-ratio"]').click();await page.locator('#view').getByText('n = m / M.',{exact:false}).waitFor();assert((await page.locator('#view').innerText()).includes('n = m / M'));
  await navigate(page,'tani-ogretmen');await page.locator('#diagCreate button').click();await page.locator('#diagAnswer').waitFor();
  const state=await page.evaluate(async()=>{const rows=await App.db.getAll('research');return rows.find(x=>x.kind==='diagnostic');});assert(state.demo);
  await page.locator('#diagAnswer input').fill('99999');await page.locator('#diagAnswer button').click();await page.locator('#diagPrompt').getByText('Sağa etki',{exact:false}).waitFor();
  assert(!await page.locator('#view').innerText().then(t=>t.includes(state.explanation)),'Full explanation must not appear before probing');
  await page.locator('#diagAnswer input').fill(String(state.params.right));await page.locator('#diagAnswer button').click();await page.locator('#diagAnswer select').waitFor();
  await page.locator('#diagAnswer select').selectOption('-');await page.locator('#diagAnswer button').click();await page.locator('#diagAnswer input').waitFor();
  await page.locator('#diagAnswer input').fill('999');await page.locator('#diagAnswer button').click();await page.getByRole('heading',{name:'Bu adım üzerinde çalışalım'}).waitFor();
  assert((await page.locator('#view').innerText()).includes('Sayısal işlem'));
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>new Promise(r=>setTimeout(r,600)));await page.screenshot({path:path.join(h.qa,'diagnostic-mobile.png')});
  await page.locator('#diagNext').click();await page.getByText('Çözümü göster',{exact:true}).click();assert((await page.locator('#view').innerText()).includes(state.explanation));
  await page.evaluate(()=>App.diagnosticTeacher.start({q:'Bir hücre sorusu',explain:'Örnek çözüm'}));await page.locator('#diagReflect').waitFor();assert.equal(await page.locator('#diagSolution').isVisible(),false);await page.locator('#diagReflect').click();await page.locator('#diagSolution').waitFor({state:'visible'});
  // 1.99.3: öğretmen istasyonu ve ortak istasyon ekranları kaldırıldı; eski adresler var olan sayfalara gider.
  assert.deepEqual(await page.evaluate(()=>['ortak-istasyon','ogretmen-istasyon'].map(r=>App.router.resolve(r))),['ai-baglanti','siniflarim']);
  assert.equal(await page.evaluate(()=>typeof App.station),'undefined');
  const validity=await page.evaluate(()=>['http://192.168.1.10:8770/ollama','http://192.168.evil.com:8770','http://8.8.8.8:8770','https://station.example.test'].map(App.pairing.safeUrl));assert.deepEqual(validity,[true,false,false,true]);
  // Telefon–bilgisayar bağlantısı: kur, tanı, kes; kesince önceki ayarlar geri gelir.
  const pairing=await page.evaluate(async()=>{const old=window.fetch,urls=[];App.prefs.set('aiMode','online');App.prefs.set('aiUrl','http://127.0.0.1:11434');window.fetch=async u=>{urls.push(String(u));return new Response(JSON.stringify(String(u).endsWith('/ping')?{app:'ders-asistani',ok:true,station:1}:{models:[{name:'bge-m3'},{name:'kampus-4b'}]}),{status:200});};try{const url=await App.pairing.apply({token:'ABC123',urls:['http://192.168.1.10:8765/ollama']});const on=[url,App.pairing.connected(),App.prefs.get('aiMode'),App.prefs.get('aiChatModel'),App.prefs.get('aiEmbedModel')];App.pairing.disconnect();return {on,off:[App.pairing.connected(),App.prefs.get('aiMode'),App.prefs.get('aiUrl'),App.prefs.get('stationBase','')]};}finally{window.fetch=old;App.prefs.remove('aiMode');App.prefs.remove('aiUrl');}});
  assert.deepEqual(pairing,{on:['http://192.168.1.10:8765/ollama',true,'local','kampus-4b','bge-m3'],off:[false,'online','http://127.0.0.1:11434','']});
  await page.evaluate(()=>{localStorage.setItem('da:pref:stationPrevious',JSON.stringify({aiToken:'private-token'}));});
  const backup=await page.evaluate(()=>App.db.exportAll());assert(!JSON.stringify(backup).includes('private-token'));
  await navigate(page,'bilimsel-denetim');
  const teacherSet={v:1,title:'Teacher UI test fixture',reviewedBy:'teacher-fixture',reviewedAt:'2026-11-05',questions:[{id:'q1',prompt:'12 - 4?',expectedAnswer:'8'}]};
  await page.locator('#auditImport').setInputFiles({name:'teacher-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(teacherSet))});
  await page.getByText('Teacher UI test fixture',{exact:true}).waitFor();
  await page.evaluate(()=>{App.ai.run=async()=>({text:'12 - 4 = 8',auditStudy:{raw:'12 - 4 = 9',final:'12 - 4 = 8'},engine:'fixture',models:[]});});
  await page.locator('#auditRun').click();await page.locator('[data-audit-review]').waitFor();
  await page.locator('[data-audit-review] select[name=raw]').selectOption('true');await page.locator('[data-audit-review] select[name=final]').selectOption('false');await page.locator('[data-audit-review] input[name=reviewer]').fill('teacher-fixture');await page.locator('[data-audit-review] button').click();
  await page.waitForFunction(async()=>{const entry=await App.db.get('research','audit:benchmark');return entry?.results[0]?.reviewedBy==='teacher-fixture';});
  const recorded=await page.evaluate(async()=>App.auditWorkbench.metrics((await App.db.get('research','audit:benchmark')).results));assert.equal(recorded.n,1);assert.equal(recorded.rawErrors,1);assert.equal(recorded.validatedErrors,0);
  assert.deepEqual(h.errors,[]);
  console.log('Classroom UI: responsive routes, source details, multi-turn diagnosis, delayed solution, unsupported self-report, retired station links and private-address checks passed.');
}finally{await h.close();}
