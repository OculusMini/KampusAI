import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness(),report={views:[],networkFailures:[]};
try{
 const {page}=await h.device('ogrenme-kaniti');
 await page.evaluate(()=>App.startup?.dismiss());
 await page.locator('.evidence-kpis').waitFor();await page.screenshot({path:path.join(h.qa,'evidence183-desktop.png'),fullPage:true});
 for(const width of [360,768,1440]){
  await page.setViewportSize({width,height:920});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Evidence overflow '+width);
  assert.equal(await page.locator('.evidence-kpi').count(),3);
 }
 await page.setViewportSize({width:390,height:844});await page.keyboard.press('Escape');await page.screenshot({path:path.join(h.qa,'evidence183-mobile.png'),fullPage:true});
 await page.evaluate(()=>App.utils.loadScript('js/data/textbook-9.js'));
 const key=await page.evaluate(()=>Object.entries(App.data.textbook9.topics).find(([,v])=>/Atom modelleri/i.test(v.heading))?.[0]);
 assert(key,'Bohr textbook topic');await navigate(page,'konular/'+key);
 assert.match(await page.locator('.lesson-main cite').first().textContent(),/MEB/);
 assert.equal(await page.locator('.lesson-main :is(.gv-section,.gv-fig,.textbook-figure,.hm-topic,.lesson__body img)').count(),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Lesson overflow at 390px');
 await page.setViewportSize({width:1440,height:1000});
 const atp='10/biyoloji/u1/k1';
 await page.evaluate(async id=>{
  await App.db.put('notes',{id,text:'KİŞİSEL NOT TESTİ'});
  window.lessonCalls=[];
  App.ai.run=async opts=>{
   const first=window.lessonCalls[0];
   window.lessonCalls.push({session:opts.session,history:opts.history,text:opts.text,useData:opts.useData,sameSession:!first||first.session===opts.session});
   if(opts.text.endsWith('Bağlantı hatası')) throw Error('fixture');
   return {text:'ATP hücreye **enerji** sağlar.'};
  };
 },atp);
 await navigate(page,'konular/'+atp);
 assert.match(await page.locator('.lesson-main cite').first().textContent(),/MEB/);
 assert.equal(await page.locator('.lesson-main :is(.gv-section,.gv-fig,.textbook-figure,.hm-topic,.lesson__body img)').count(),0);
 assert.equal(await page.locator('.lesson-notes__saved').getAttribute('open'),null);
 await page.locator('.lesson-notes__saved summary').click();
 assert.match(await page.locator('#myNote').innerText(),/KİŞİSEL NOT TESTİ/);
 const ask=page.locator('[data-lesson-ask]');
 const question=ask.locator('textarea');
 const send=ask.locator('button[type=submit]');
 for(const text of ['ATP ne işe yarar?','Bir örnek ver.']){
  await question.fill(text);await send.click();await page.waitForFunction(()=>document.querySelector('#lessonQuestion').value==='');
 }
 assert.equal(await page.locator('.lesson-ask__answer strong').count(),2);
 const calls=await page.evaluate(()=>window.lessonCalls);
 assert(calls[1].sameSession);
 assert.deepEqual(calls[1].history.map(m=>m.role),['user','assistant']);
 assert(calls.every(call=>!call.useData&&!call.text.includes('KİŞİSEL NOT TESTİ')));
 assert.match(calls[0].text,/ATP'nin fosfat/);
 await question.fill('Bağlantı hatası');await send.click();
 await page.waitForFunction(()=>document.querySelector('[data-lesson-ask-status]').textContent.includes('Tekrar'));
 assert.equal(await question.inputValue(),'Bağlantı hatası');
 for(const [map,layer] of [['tr','fiziki'],['tr','nufus-yogunlugu'],['tr','demiryolu'],['dunya','ulkeler'],['dunya','fiziki']]){
  await page.evaluate(m=>App.prefs.set('mapDimension-'+m,'2d'),map);
  await navigate(page,'atlas/'+map+'/'+layer);
  await page.locator('[data-map-dimension="3d"]').click();
  await page.waitForFunction(()=>App.map3d.active?.instance||/3D açılamadı/.test(document.querySelector('[data-dimension-status]')?.textContent||''),{},{timeout:30000});
  const result=await page.evaluate(()=>({ready:!!App.map3d.active?.instance,status:document.querySelector('[data-dimension-status]')?.textContent,detail:App.map3d.active?.instance?.details}));
  assert(result.ready,JSON.stringify(result));
  assert(result.detail.vertices>2500);
  await page.locator('.mp-three-panel').scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(h.qa,'map183-'+map+'-'+layer+'.png')});
  if(map==='tr'){await page.locator('.mp-three-tools input[type=range]').fill('20');assert.equal(await page.locator('[data-terrain-scale]').textContent(),'20×');}
  const canvas=page.locator('.mp-three-host canvas');await canvas.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('+');
  await page.getByRole('button',{name:'Görünümü sıfırla',exact:true}).click();
  await page.locator('[data-map-dimension="2d"]').click();assert(await page.locator('#mpStage').isVisible());assert.equal(await page.locator('.mp-three-host canvas').count(),0);
  report.views.push({map,layer,...result});
 }
 await navigate(page,'atlas/tr/iller');
 await page.locator('[data-map-dimension="3d"]').click();
 await page.waitForFunction(()=>!!App.map3d.active?.instance,{},{timeout:30000});
 await navigate(page,'bugun');assert(await page.evaluate(()=>App.map3d.active===null),'3D resource cleanup');
 assert.deepEqual(h.errors,[]);
 fs.writeFileSync(path.join(h.qa,'refinement183-ui.json'),JSON.stringify(report,null,2));
 console.log('Text-only lessons, private notes, topic AI questions, readable evidence, and five 3D map layers passed.');
}finally{await h.close();}
