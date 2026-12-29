// Alt sekmeler: ana sekmeye basınca menüde altında açılır, sayfa üstünde sekme kutusu bulunmaz.
import assert from 'node:assert/strict';
import path from 'node:path';
import {navigate,uiHarness} from './ui-harness.mjs';
const h=await uiHarness();
try{
 const {page}=await h.device();
 await page.setViewportSize({width:1280,height:900});await page.waitForSelector('#navSub-oyunlar',{state:'attached'});
 const hash=()=>page.evaluate(()=>location.hash),name=()=>page.evaluate(()=>App.router.current().name);
 const openLists=()=>page.locator('.nav-sub').evaluateAll(x=>x.filter(n=>!n.hidden).map(n=>n.id.slice(7)));
 const reveal=async id=>page.evaluate(id=>{const a=document.querySelector('#sidebar a[data-route="'+id+'"]'),g=a.closest('.nav-group');if(g.classList.contains('is-closed'))g.querySelector('.nav-group__head').click();},id);
 // Kullanıcının örneği: Oyunlar ve Düello
 const before=await hash();await reveal('oyunlar');
 const parent=page.locator('#sidebar a[data-route="oyunlar"]');
 await parent.click();assert.equal(await hash(),before,'pressing the parent only opens its list');
 assert.deepEqual(await openLists(),['oyunlar']);assert.equal(await parent.getAttribute('aria-expanded'),'true');
 await page.evaluate(()=>App.router.syncNav());assert.deepEqual(await openLists(),['oyunlar'],'late sidebar refresh keeps the opened list');
 assert.deepEqual(await page.locator('#navSub-oyunlar a').allInnerTexts(),['Oyunlar','Arkadaş Düellosu']);
 await page.screenshot({path:path.join(h.qa,'nested-menu-desktop.png')});
 await parent.click();assert.deepEqual(await openLists(),[]);
 await parent.focus();await page.keyboard.press('Space');assert.deepEqual(await openLists(),['oyunlar']);await page.keyboard.press('Enter');assert.deepEqual(await openLists(),[]);
 await parent.click();await page.click('#navSub-oyunlar a[href="#/duello"]');await page.waitForSelector('#duJoin');
 assert.equal(await page.locator('#navSub-oyunlar [aria-current=page]').getAttribute('href'),'#/duello');
 // Bütün bölümler: her alt sekme doğru sayfayı açar, menüde işaretlenir, üstte kutu yoktur
 const menu=await page.evaluate(()=>[...App.navigationLayout.subs].map(([id,{items}])=>[id,items.map(x=>x[0])]));
 assert.deepEqual(menu.map(x=>x[0]).sort(),['denemeler','dinle-konus','dunya-tarih','gelisimim','hedefim','hesaplar','oyunlar','program','soru-asistani','tekrar']);
 assert.deepEqual(menu.find(x=>x[0]==='gelisimim')[1],['gelisimim','harita','dersler-arasi-hatalar','ogrenme-kaniti','calisma-yontemim']);
 let pages=0;
 for(const [id,routes] of menu)for(const route of routes){
  // Sesli öğretmen sayfa değil, asistanın üstünde açılan penceredir.
  if(route==='sesli'){await page.evaluate(()=>App.router.go('sesli'));await page.waitForSelector('.voice-overlay');await page.keyboard.press('Escape');await page.waitForSelector('.voice-overlay',{state:'detached'});continue;}
  await navigate(page,route);
  assert.equal(await page.locator('#view .workspace-context, #view .workspace-tabs, #view .lab-branches, #view .cl-tabs, #view .joined-more').count(),0,route);
  assert.deepEqual(await openLists(),[id],route);
  assert.deepEqual(await page.locator('.nav-sub [aria-current=page]').evaluateAll(x=>x.map(n=>n.dataset.subRoute)),[route],route);
  assert.ok(await page.locator('#sidebar a[data-route="'+id+'"].is-active').count(),route);
  assert.ok((await page.locator('#view').innerText()).trim().length>60,route);pages++;
 }
 for(const [route,sub] of [['karne','gelisimim'],['kok/9/fizik','harita'],['meslek','hedefim'],['tercih','puan']]){await navigate(page,route);assert.equal(await page.locator('.nav-sub [aria-current=page]').getAttribute('data-sub-route'),sub,route);}
 await navigate(page,'konular');assert.deepEqual(await openLists(),[],'a page without sub tabs leaves every list closed');
 // Daraltılmış menü: simgeye basınca menü genişler ve liste açılır
 await page.click('#sidebarToggle');assert.ok(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-collapsed')));
 await page.locator('#sidebar a[data-route="tekrar"]').click();assert.equal(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-collapsed')),false);assert.deepEqual(await openLists(),['tekrar']);
 // Arama: alt sekmeyi bulur, Enter onu açar; palet de bulur
 await page.fill('#navFilter','kart destem');assert.deepEqual(await page.locator('.nav-sub a:visible').allInnerTexts(),['Kart destem']);
 await page.evaluate(()=>App.navigationLayout.sync(App.router.current()));assert.deepEqual(await page.locator('.nav-sub a:visible').allInnerTexts(),['Kart destem'],'a page finishing its load does not hide the search result');
 await page.locator('#navFilter').press('Enter');await page.waitForFunction(()=>App.router.current().name==='kartlar'&&document.querySelector('#navFilter').value==='');
 await page.keyboard.press('Control+k');await page.waitForSelector('.palette__input');await page.keyboard.type('turlama');await page.locator('.palette__item',{hasText:'Turlama Koçu'}).first().click();await page.waitForFunction(()=>App.router.current().name==='deneme-kocu');
 // Üç dil
 const labels={};
 for(const lang of ['tr','en','de']){await page.evaluate(l=>App.i18n.setLang(l),lang);labels[lang]=await page.locator('.nav-sub a').allTextContents();assert.ok(labels[lang].every(x=>x.trim().length>1));}
 const sameAsEnglish=labels.de.filter((x,i)=>x===labels.en[i]);console.log('German labels equal to English:',sameAsEnglish.join(', ')||'none');
 assert.ok(labels.de.every((x,i)=>x!==labels.tr[i]),'no Turkish label stays in the German menu: '+labels.de.filter((x,i)=>x===labels.tr[i]));
 await page.evaluate(()=>App.i18n.setLang('tr'));
 // Tüm araçlar: kart yerinde açılır; telefonda da menüden alt sekmeye gidilir
 for(const width of [1280,768,390,320]){
  await page.setViewportSize({width,height:844});await navigate(page,'araclar');
  await page.fill('#hubQ','düello');const tile=page.locator('.hub-tile[data-r=oyunlar]');
  assert.deepEqual(await tile.locator('.hub-tile__subs a:visible').allInnerTexts(),['Arkadaş Düellosu']);
  await page.fill('#hubQ','oyunlar ve');await tile.locator('.hub-tile__link').click();assert.equal(await name(),'araclar');assert.equal(await tile.locator('.hub-tile__subs a:visible').count(),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'hub overflow '+width);
  if(width===390||width===1280)await page.screenshot({path:path.join(h.qa,'nested-hub-'+width+'.png')});
  await tile.locator('.hub-tile__subs a[href="#/duello"]').click();await page.waitForSelector('#duJoin');
  if(width<861){
   await page.click('#menuBtn');await page.waitForTimeout(350);await reveal('hedefim');await page.locator('#sidebar a[data-route="hedefim"]').click();
   assert.ok(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-menu-open')),'the drawer stays open while choosing a sub tab');
   assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#navSub-hedefim a')].every(a=>a.offsetHeight>=43&&a.scrollWidth<=a.clientWidth+1)));
   await page.waitForTimeout(250);if(width===390)await page.screenshot({path:path.join(h.qa,'nested-menu-phone.png')});
   await page.click('#navSub-hedefim a[href="#/puan"]');await page.waitForFunction(()=>App.router.current().name==='puan');
   assert.equal(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-menu-open')),false);
  }
 }
 assert.deepEqual(h.errors,[]);
 console.log(h.engineName+': '+menu.length+' nested sections, '+pages+' sub pages, keyboard, rail, search, palette, three languages and 320–1280 px passed.');
}finally{await h.close();}
