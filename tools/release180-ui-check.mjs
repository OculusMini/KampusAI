import assert from'node:assert/strict';import fs from'node:fs';import path from'node:path';import{uiHarness,navigate}from'./ui-harness.mjs';
const h=await uiHarness();try{const{page:p}=await h.device();await p.evaluate(()=>App.startup.dismiss());await p.emulateMedia({reducedMotion:'reduce'});
await navigate(p,'program');assert.equal(await p.locator('[data-preset180]').count(),8);
for(const id of await p.evaluate(()=>App.release180.presets.map(p=>p[0]))){await p.locator('[data-preset180="'+id+'"]').click();assert(await p.locator('#preset180Preview .block').count()>0);}
await p.locator('[data-preset180="light"]').click();await p.locator('#preset180Apply').click();await p.waitForFunction(()=>App.router.current().path==='program/benim');
const rows=await p.evaluate(async()=>(await App.schedule.loadPlan()).blocks);assert(rows.length>7);for(const b of rows)assert(b.start<b.end);
await navigate(p,'bugun');await p.waitForSelector('#daily182');assert(await p.locator('#daily182').innerText());
for(const width of[390,1440]){await p.setViewportSize({width,height:900});for(const route of['program','bugun','bilim-lab','hakkinda','hakkinda/kaynakca']){await navigate(p,route);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' '+width);}}
await navigate(p,'bilim-lab');await p.locator('#lab180 summary').click();assert.equal(await p.locator('#lab180 a').count(),2);
assert.equal(await p.locator('.nav-guide').count(),0);
await p.evaluate(async()=>{await App.db.put('notes',{id:'personal180',text:'preserve'});await App.demo.load();await App.demo.load();});
assert.equal(await p.evaluate(async()=>(await App.db.get('notes','personal180')).text),'preserve');
assert(await p.evaluate(async()=>(await App.db.getAll('meta')).some(x=>x.demo)));
await p.evaluate(()=>App.demo.clear());assert.equal(await p.evaluate(async()=>(await App.db.get('notes','personal180')).text),'preserve');assert.equal(await p.evaluate(async()=>(await App.db.getAll('meta')).filter(x=>x.demo).length),0);
assert.deepEqual(h.errors,[]);fs.writeFileSync(path.join(h.qa,'release180-report.json'),JSON.stringify({presets:8,widths:[390,1440],previewAndApply:true,demoPreservation:true,errors:h.errors},null,2));console.log('Release180: 8 plan previews, explicit apply, today route, lab links, about/reference layout, removed shortcut and repeatable demo preservation passed.');}finally{await h.close();}
