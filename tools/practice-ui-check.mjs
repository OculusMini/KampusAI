// Real browser: removed practice links, preserved records, guide layouts and the whole tour.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { uiHarness } from './ui-harness.mjs';
const h = await uiHarness(), report = { flows: [], layouts: [], tour: [] };
try {
  const { page } = await h.device('bugun');
  async function go(r) { await page.evaluate((r) => App.router.go(r), r); await page.waitForTimeout(220); }
  // Beceri Pratiği kaldırıldı: eski bağlantılar tekrar sayfasına gider, eski kayıtlar cihazda ve yedekte kalır.
  const old = [{ id: 'practice:draft:transfer:oran', kind: 'practice-draft', session: { v: 1 } }, { id: 'practice:result:eski', kind: 'practice-result', metrics: { complete: 3 } }];
  await page.evaluate(async (rows) => { for (const row of rows) await App.db.put('meta', row); }, old);
  for (const route of ['aktarim', 'aktarim/calis/oran', 'hata-avcisi', 'hata-avcisi/calis/Fizik']) {
    await page.evaluate((r) => { location.hash = '#/' + r; }, route);
    await page.waitForFunction(() => App.router.current().name === 'tekrar' && document.querySelector('#view h1'));
    await go('bugun');
  }
  await page.reload(); await page.waitForFunction(() => window.App?.db && document.querySelector('#view h1'));
  const kept = await page.evaluate(async (ids) => { const stores = (await App.db.exportAll()).stores; return Promise.all(ids.map(async (id) => ({ row: await App.db.get('meta', id), backup: stores.meta.some((m) => m.id === id) }))); }, old.map((r) => r.id));
  kept.forEach((k, i) => { const { _u, ...row } = k.row; assert.deepEqual(row, old[i]); assert.ok(k.backup); });
  assert.equal(await page.evaluate(() => App.hub.TOOLS.some((t) => ['aktarim', 'hata-avcisi'].includes(t[0]))), false);
  assert.equal(await page.locator('a[href*="aktarim"],a[href*="hata-avcisi"]').count(), 0);
  report.flows.push('removed skill practice: old links redirect, saved records and backup stay');
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    for (const lang of ['tr','en']) for (const theme of ['dark','light']) {
      await page.evaluate(([l,t])=>{App.i18n.setLang(l);App.theme.set(t);},[lang,theme]);
      await go('rehber'); await page.waitForSelector('.guide-page');
      const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.ok(over<=1,'rehber @'+width+' '+lang+' '+theme+' overflow '+over);
      report.layouts.push({route:'rehber',width,lang,theme,overflow:over});
    }
  }
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{App.i18n.setLang('tr');App.theme.set('dark');});
  await page.setViewportSize({width:1440,height:1000});await go('rehber');await page.screenshot({path:path.join(h.qa,'guide-desktop.png'),fullPage:true});
  // All tour steps: navigation, real targets/fallbacks, keyboard, sections, escape.
  // Varsayılan tanıtım kısadır; bölümler tek tek seçildiğinde bütün adımlar gezilir.
  const total=await page.evaluate(()=>App.tour.steps.length);assert.ok(total>=40);
  const visited=new Set();
  await page.evaluate(()=>App.tour.start());
  for(const section of ['',...await page.evaluate(()=>App.tour.sections.map(s=>String(s.step)))]) {
    await page.waitForSelector('.tour__card:not(.is-moving)');
    if(section) await page.locator('#tourSection').selectOption(section);
    for(let n=0;;n++) {
      let i;
      try {
        await page.waitForFunction(([s,n])=>document.querySelector('#tourSection')?.value===s&&document.querySelector('.tour__card:not(.is-moving)')&&document.querySelector('.tour__count').textContent.trim().startsWith(n+1+' '),[section,n],{timeout:12000});
      } catch(e) { throw new Error('Tour section '+section+' step '+n+' did not settle: '+await page.locator('.tour__count').innerText(),{cause:e}); }
      i=await page.evaluate(()=>App.tour.current());visited.add(i);
      const text=await page.locator('.tour__body').innerText();assert.ok(text.trim().length>25&&!/tour\.\w+\.(title|text)/.test(text));report.tour.push({i,text:text.slice(0,90)});
      if(i===total-1) { if(!section) assert.ok(n<10,'short tour stays short'); break; }
      await page.waitForFunction(()=>{const b=document.querySelector('[data-tour="next"]');if(!b)return false;const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;});
      await page.locator('[data-tour="next"]').click();
    }
  }
  assert.equal(visited.size,total,'every step is reachable');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!App.tour.isActive());
  console.log('Tour: all '+total+' steps opened with complete copy.');
  for(const size of [{width:320,height:568},{width:390,height:844},{width:768,height:600},{width:1440,height:900}]) {
    await page.setViewportSize(size);await page.evaluate(()=>App.tour.start(0));await page.waitForSelector('.tour:not(.is-leaving) #tourSection');
    for(const step of await page.evaluate(()=>App.tour.sections.map(s=>s.step))) {
      await page.locator('.tour:not(.is-leaving) #tourSection').selectOption(String(step));
      const settled=await page.waitForFunction(s=>{const card=document.querySelector('.tour:not(.is-leaving) .tour__card:not(.is-moving)');if(!App.tour.isActive()||App.tour.current()!==s||!card)return false;const r=card.getBoundingClientRect();return r.width&&r.height?{x:r.x,y:r.y,width:r.width,height:r.height}:false;},step);
      const r=await settled.jsonValue();await settled.dispose();assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.width<=size.width+1&&r.y+r.height<=size.height+1,'tour overflow '+JSON.stringify({size,step,r}));
    }
    await page.keyboard.press('Escape');await page.waitForFunction(()=>!App.tour.isActive()&&!document.querySelector('.tour'));
  }
  assert.deepEqual(h.errors,[]);report.errors=h.errors;
  fs.writeFileSync(path.join(h.qa,'practice-ui-report.json'),JSON.stringify(report,null,2));
  console.log('Practice UI: '+report.layouts.length+' layouts, '+total+' tour steps, redirects and preserved records passed.');
} finally {await h.close();}
