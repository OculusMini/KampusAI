// v173-ui-check — yeni sürüm kartı, hata bildirimi, denemelerden plan, ertelenen KaTeX ve dil modülleri
import assert from 'node:assert/strict';import{uiHarness,navigate}from'./ui-harness.mjs';
const h=await uiHarness();
try{
  const{page}=await h.device();
  // Sitedeki surum.json yerine sahte yanıt (dış istekler harness'ta kapalı)
  let asked=0;
  await page.route('https://raw.githubusercontent.com/OculusMini/KampusAI/main/surum.json*',r=>{asked++;r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},
    body:JSON.stringify({version:'9.9.0',date:'2026-12-01',notes:['Denemelerden otomatik plan','Hata bildir düğmesi'],downloads:{windows:'https://example.com/k.exe'},page:'https://kampusai.alperenayleon-67a.workers.dev/#indir'})});});
  await page.waitForFunction(()=>!App.startup?.active);
  // 1) Açılıştan birkaç saniye sonra kendiliğinden kontrol eder
  await page.waitForSelector('#updateNotice.is-in',{timeout:12000});
  assert.equal(asked,1,'one request on launch');
  let card=await page.locator('#updateNotice').innerText();
  assert.match(card,/KampüsAI güncellemesi hazır/);
  assert.doesNotMatch(card,/\d+\.\d+\.\d+/);
  assert.match(card,/Denemelerden otomatik plan/);
  assert.equal(await page.locator('#updateNoticeGo').innerText().then(s=>s.trim()),'İndir','source copy offers the download page');
  await page.setViewportSize({width:390,height:844});
  await page.locator('#updateNotice').evaluate(async el=>{await Promise.all(el.getAnimations().map(animation=>animation.finished.catch(()=>{})));});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'notice fits on a phone');
  const box=await page.locator('#updateNotice').boundingBox(),bar=await page.locator('.tabbar').boundingBox();
  assert.ok(box.y+box.height<=bar.y+1,'notice sits above the tab bar: '+JSON.stringify({box,bar}));
  await page.click('#updateNoticeLater');assert.equal(await page.locator('#updateNotice').count(),0);
  await page.evaluate(()=>App.updateNotice.check());await page.waitForSelector('#updateNotice');
  await page.click('#updateNoticeClose');
  assert.equal(await page.evaluate(()=>App.prefs.get('updateNoticeSkip')),'9.9.0');
  await page.evaluate(()=>App.updateNotice.check());await page.waitForTimeout(150);
  assert.equal(await page.locator('#updateNotice').count(),0,'dismissed version stays hidden');
  // Windows kartı: boyut, SHA-256, dosya kontrolü ve yedek hatırlatması; telefonda taşmaz
  await page.evaluate(async()=>{const b=new TextEncoder().encode('paket'),d=await crypto.subtle.digest('SHA-256',b);App.platform.desktop=true;
    App.updateNotice.show(App.updateNotice.parse({version:'9.9.1',notes:['Yeni'],downloads:{windows:'https://example.com/k.exe'},files:[{platform:'windows',name:'KampusAI.exe',bytes:5,sha256:[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('')}]}));});
  assert.match(await page.locator('.update-notice__backup').innerText(),/yedeğini al/);assert.equal(await page.locator('#updateNoticeBackup').count(),1);
  await page.click('.update-notice__file summary');
  assert.ok(await page.locator('#updateNotice').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().top>=0),'file details fit on a phone');
  await page.setInputFiles('#updateNoticeFile',{name:'k.exe',mimeType:'application/octet-stream',buffer:Buffer.from('paket')});
  await page.waitForFunction(()=>/Dosya doğru/.test(document.querySelector('#updateNoticeResult').textContent));
  await page.setInputFiles('#updateNoticeFile',{name:'k.exe',mimeType:'application/octet-stream',buffer:Buffer.from('bozuk')});
  await page.waitForFunction(()=>/Kurma, yeniden indir/.test(document.querySelector('#updateNoticeResult').textContent));
  await page.evaluate(()=>{App.updateNotice.hide();App.platform.desktop=false;});
  await page.setViewportSize({width:1280,height:900});

  // 2) Hata bildir: Ayarlar, Hakkında ve hata ekranı
  await page.evaluate(()=>App.modules.settings.open());await page.click('#setFeedback');
  await page.waitForSelector('.modal--contact');
  const pre=await page.locator('.contact-report__details').innerText();
  assert.match(pre,/Sürüm: \d+\.\d+\.\d+/);assert.match(pre,/Platform: Web/);
  const href=await page.locator('#contactMail').getAttribute('href');
  assert.ok(href.startsWith('mailto:alperenayleon@gmail.com?subject='),href.slice(0,60));
  assert.ok(decodeURIComponent(href).includes('Sayfa: #/'),'device info in the mail body');
  assert.ok(!/exams|denemeler\":/.test(decodeURIComponent(href)),'no personal records');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.modal--contact'));
  await navigate(page,'hakkinda');
  const about=await page.locator('#abt-iletisim').innerText();
  assert.match(about,/alperenayleon@gmail\.com/);assert.match(about,/@AlposquiX/);
  await page.click('#abtReport');await page.waitForSelector('.modal--contact');await page.keyboard.press('Escape');
  await page.evaluate(()=>App.router.register('__v173hata',()=>{throw new Error('deneme hatası');}));
  await navigate(page,'__v173hata');
  await page.click('[data-contact-report]');await page.waitForSelector('.modal--contact');
  assert.match(await page.locator('.contact-report__details').innerText(),/Hata: deneme hatası/);
  await page.keyboard.press('Escape');

  // 3) Denemelerden otomatik plan
  await page.evaluate(async()=>{
    const r=(t,s,m,f)=>({turkce:{d:t,y:3},sosyal:{d:s,y:2},matematik:{d:m,y:9},fen:{d:f,y:3}});
    const rows=[['v173a','2026-09-01',r(30,12,18,10)],['v173b','2026-09-20',r(32,13,15,11)],['v173c','2026-10-10',r(34,14,12,12)]];
    for(const[id,date,results]of rows)await App.db.put('exams',{id,type:'TYT',name:id,date,results,createdAt:date,
      topics:id==='v173c'?[{subject:'matematik',topic:'Türev',wrong:5,blank:2}]:undefined});
    await App.db.put('schedules',{id:'user',blocks:[{id:'old',day:0,start:'08:00',end:'08:50',subject:'Eski',kind:'ders',note:''}]});
  });
  await navigate(page,'denemeler');
  await page.click('#exPlan');await page.waitForSelector('.modal--exam-plan .week');
  const why=await page.locator('.exam-plan__why').innerText();
  assert.match(why,/Son 3 TYT/);assert.match(why,/Matematik/);
  await page.selectOption('#epWdH','3');await page.waitForTimeout(50);
  await page.click('#epApply');await page.click('.modal [data-ok]');
  await page.waitForFunction(()=>location.hash==='#/program/benim'&&document.querySelector('#view .week'));
  const plan=await page.evaluate(async()=>(await App.db.get('schedules','user')).blocks);
  assert.ok(plan.length>15&&!plan.some(b=>b.subject==='Eski'),'plan replaced after confirm');
  assert.ok(plan.some(b=>b.kind==='deneme'&&b.day===5),'weekend exam');
  assert.ok(plan.some(b=>/Türev/.test(b.note)),'topic from exam analysis');
  const mon=plan.filter(b=>b.day===0);assert.equal(mon[0].start,'17:00');assert.ok(mon.length===3,'3 hours → 3 blocks on Monday');
  assert.equal(await page.locator('#examPlan').count(),1,'planner toolbar button');

  // 4) Hızlı açılış: KaTeX ve dil modülleri sonradan gelir ama çalışır
  await page.waitForFunction(()=>!!window.katex,null,{timeout:8000});
  assert.match(await page.evaluate(()=>App.markdown.render('$x^2$')),/class="katex/);
  assert.equal(await page.evaluate(()=>!!App.konusma),false,'speaking module not loaded at startup');
  await navigate(page,'konusma');
  assert.ok(await page.evaluate(()=>!!App.konusma&&!!App.languagePractice&&document.querySelector('#view .ks')!==null),'speaking page loads on demand');
  assert.deepEqual(h.errors.filter(e=>!/deneme hatası/.test(e.message)),[]);
  console.log(h.engineName+': site version card (launch check, phone layout, later/dismiss), bug report from settings/about/error screen, exam-based plan apply, deferred KaTeX and speaking modules passed.');
}finally{await h.close();}
