import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { uiHarness, navigate } from './ui-harness.mjs';
const h=await uiHarness();
try {
  const {page}=await h.device('bilim-lab'), go=r=>navigate(page,r);
  await page.evaluate(()=>{
    App.startup.dismiss();
    window.__labHidden=false;
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__labHidden});
  });
  await page.waitForSelector('.science-lab');
  assert.equal(await page.locator('#view h1').count(),1);
  const tools=await page.evaluate(()=>App.hub.TOOLS.map(t=>t[0]));
  assert.ok(tools.includes('bilim-lab'));
  for(const old of ['lab','sensor','telefon-fizik','sismograf']) assert.ok(!tools.includes(old));
  for(const [old,target,selector] of [
    ['lab/atis','deneyler/atis','#labHost'], 
  ]) { await go(old); assert.equal(await page.evaluate(()=>App.router.current().path),'bilim-lab/'+target); await page.waitForSelector(selector); }
  for (const id of ['rc','cooling','halfLife','polarization']) {
    await go('bilim-lab/modeller/'+id);
    assert.match(await page.locator('#scienceModelStatus').innerText(),/201/);
    const dl=page.waitForEvent('download'); await page.click('#scienceModelJSON');
    const file=await dl, dest=path.join(h.qa,'science-'+id+'.json'); await file.saveAs(dest);
    const data=JSON.parse(fs.readFileSync(dest,'utf8')); assert.equal(data.source,'simulation'); assert.equal(data.experiment,id); assert.equal(data.samples.length,201);
    assert.equal(await page.locator('#scienceModelReport').count(),0,'report transfer removed with Documents');
  }
  await go('bilim-lab/modeller/rc');
  await page.evaluate(() => {
    const path='bilim-lab/modeller/cooling';
    App.prefs.set('learningPositions',{...App.prefs.get('learningPositions',{}),[path]:{
      scroll:0,fields:[{id:'sciencePrediction',tag:'TEXTAREA',type:'textarea',name:'',value:'Önceki tahmin'}]
    }});
    window.addEventListener('da:route',()=>{
      const el=document.querySelector('#sciencePrediction');
      window.restoredPrediction=el.value;
      el.value='Yeni tahmin';
      el.dispatchEvent(new Event('input',{bubbles:true}));
    },{once:true});
  });
  await go('bilim-lab/modeller/cooling');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
  assert.equal(await page.evaluate(()=>window.restoredPrediction),'Önceki tahmin');
  assert.equal(await page.inputValue('#sciencePrediction'),'Yeni tahmin');
  await go('bilim-lab/modeller/rc');
  const resistance=page.locator('[data-model-param="resistance"]');
  const invalid=await resistance.evaluate(el=>{
    el.value='-1';
    el.dispatchEvent(new Event('input',{bubbles:true}));
    const downloadDisabled=document.querySelector('#scienceModelJSON').disabled;
    el.form.dispatchEvent(new Event('submit',{cancelable:true}));
    return {outOfRange:el.validity.rangeUnderflow,downloadDisabled};
  });
  assert.deepEqual(invalid,{outOfRange:true,downloadDisabled:true});
  assert.match(await page.locator('#scienceModelStatus').innerText(),/Geçerli/);
  await resistance.evaluate(el=>{
    el.value='20';
    el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.locator('#scienceModelForm').evaluate(form=>form.requestSubmit());
  await page.waitForFunction(()=>document.querySelector('#scienceModelResult')?.textContent.includes('2.0000 s'));
  assert.match(await page.locator('#scienceModelResult').innerText(),/2.0000 s/);
  const [csvFile]=await Promise.all([
    page.waitForEvent('download',{timeout:10000}),
    page.locator('#scienceModelCSV').click({timeout:10000})
  ]);
  const csvPath=path.join(h.qa,'science-rc.csv'); await csvFile.saveAs(csvPath); assert.match(fs.readFileSync(csvPath,'utf8'), /V,simulation/);

  // A late 3D engine load may not mount a scene after its laboratory was closed.
  await page.evaluate(()=>{
    window.__lab3dOriginal={...App.lab3d}; window.__lateScenes=0;
    App.lab3d.supported=()=>true; App.lab3d.has=()=>true; App.lab3d.mode=()=> '3d';
    App.lab3d.load=()=>new Promise(resolve=>window.__finishLab3d=resolve);
    App.lab3d.mount=()=>{window.__lateScenes++;throw new Error('Disposed laboratory mounted a late scene');};
  });
  await go('lab/atis'); await page.waitForFunction(()=>!!window.__finishLab3d);
  await go('bilim-lab/modeller/rc'); await page.evaluate(async()=>{window.__finishLab3d();await Promise.resolve();Object.assign(App.lab3d,window.__lab3dOriginal);});
  assert.equal(await page.evaluate(()=>window.__lateScenes),0);

  let layouts=0;
  for(const theme of ['light','dark']) for(const width of [320,768,1440]) {
    await page.setViewportSize({width,height:900}); await page.evaluate(theme=>App.theme.set(theme),theme);
    for(const section of ['genel','deneyler','modeller','modeller/rc','modeller/cooling','modeller/halfLife','modeller/polarization']) {
      await go('bilim-lab/'+section);
      assert.equal(await page.locator('#view h1').count(),1,section);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,section+' overflow '+width);
      assert.equal(await page.locator('#sidebar a[data-route="bilim-lab"].is-active').count(),1);
      layouts++;
    }
  }
  await page.setViewportSize({width:390,height:844}); await go('bilim-lab/modeller/rc'); await page.waitForTimeout(400);
  await page.screenshot({path:path.join(h.qa,'science-lab-mobile.png'),fullPage:true});
  await page.setViewportSize({width:1280,height:900});await go('bilim-lab');
  await page.screenshot({path:path.join(h.qa,'science-lab.png'),fullPage:true});
  assert.deepEqual(h.errors,[]);
  fs.writeFileSync(path.join(h.qa,'science-lab-report.json'),JSON.stringify({engine:h.engineName,layouts,physicalHardwareTested:false,errors:h.errors},null,2));
  console.log(h.engineName+': unified laboratory, legacy links, four model exports/report transfers, invalid-input guards, lifecycle and '+layouts+' layouts passed.');
} finally {await h.close();}
