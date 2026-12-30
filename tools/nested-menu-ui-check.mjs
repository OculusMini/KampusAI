// Yan menü altı başlıktır; başlığın altında tek sıra sayfa açılır, daha derin liste yoktur. Bölümün diğer sayfaları sayfanın üstündeki sekmelerdedir.
import assert from 'node:assert/strict';
import path from 'node:path';
import {navigate,uiHarness} from './ui-harness.mjs';
const h=await uiHarness();
try{
 const {page}=await h.device();
 await page.setViewportSize({width:1280,height:900});await page.waitForSelector('#navSub-oyunlar',{state:'attached'});
 const name=()=>page.evaluate(()=>App.router.current().name);
 const active=()=>page.locator('#sidebar a.nav__item.is-active[data-route]').evaluateAll(x=>x.map(a=>a.dataset.route));
 const open=()=>page.locator('#sidebar .nav-group:not(.is-closed)').evaluateAll(x=>x.map(g=>g.dataset.group));
 const heads=()=>page.locator('#sidebar .nav-group__head:visible').allInnerTexts();
 const GROUPS={ai:['','soru-asistani','video','bana-ogret','kavram','dinle-konus'],study:['konular','bilim-lab','cikmis-sorular','yazili','formuller','siniflarim','odevlerim'],practice:['tekrar','denemeler','oyunlar'],explore:['modeller','dunya-tarih'],track:['bugun','program','gelisimim','hedefim','panel'],tools:['araclar','hesaplar','rehber','ogretmen-basvuru','hakkinda']};
 const HEADS=['Yapay zekâ','Ders çalış','Pratik yap','Haritalar ve 3B','Planla ve izle','Yardım ve ayarlar'],groupOf=r=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(r));
 assert.deepEqual((await heads()).map(x=>x.trim()),HEADS,'exactly six headings');
 assert.equal(await page.locator('#sidebar nav.nav > a.nav__item').count(),0,'every page lives under a heading');
 // Her başlık kendi sayfalarını açar, diğerini kapatır; altında başka liste yoktur
 await navigate(page,'bugun');
 for(const [id,routes] of Object.entries(GROUPS)){
  const head=page.locator('#sidebar [data-group="'+id+'"] .nav-group__head');if(await head.getAttribute('aria-expanded')==='false')await head.click();
  assert.deepEqual(await open(),[id]);assert.equal(await head.getAttribute('aria-expanded'),'true');
  assert.deepEqual(await page.locator('#sidebar a.nav__item[data-route]:visible').evaluateAll(x=>x.map(a=>a.dataset.route)),routes,id);
  assert.equal(await page.locator('#sidebar .nav-sub:visible, #sidebar .nav-group__body [aria-expanded]').count(),0,'one level only');
 }
 const last=page.locator('#sidebar [data-group="tools"] .nav-group__head');await last.click();assert.deepEqual(await open(),[]);await last.focus();await page.keyboard.press('Enter');assert.deepEqual(await open(),['tools']);
 for(const [id,routes] of Object.entries(GROUPS))for(const route of routes){
  await navigate(page,route);assert.deepEqual(await open(),[id],route);assert.deepEqual(await active(),[route],route);
 }
 await navigate(page,'bugun');await page.screenshot({path:path.join(h.qa,'nested-menu-desktop.png')});
 // Simge ve yazılar iki temada da okunur; panel kenardan ayrıdır
 for(const theme of ['dark','light']){await page.evaluate(t=>App.theme.set(t),theme);const low=await page.evaluate(()=>{
   const rgb=c=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillStyle=c;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3);},lum=c=>{const v=c.map(n=>(n/=255)<=.04045?n/12.92:((n+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;};
   const panel=rgb(getComputedStyle(document.querySelector('#sidebar')).backgroundColor);
   return [...document.querySelectorAll('#sidebar .nav-category__icon')].filter(e=>e.getClientRects().length).map(e=>{const k=rgb(getComputedStyle(e).color),bg=panel.map((p,i)=>p*.8+k[i]*.2),a=lum(k),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}).filter(r=>r<3);});assert.deepEqual(low,[],theme);}
 await page.evaluate(()=>App.theme.set('dark'));assert.ok((await page.locator('#sidebar').boundingBox()).x>=8,'the panel floats');
 // Bütün bölümler: her alt sayfa üstteki sekmeden açılır ve işaretlenir
 const menu=await page.evaluate(()=>[...App.navigationLayout.subs].map(([id,{items}])=>[id,items.map(x=>x[0])]));
 assert.deepEqual(menu.map(x=>x[0]).sort(),['bilim-lab','dinle-konus','dunya-tarih','gelisimim','hedefim','hesaplar','oyunlar','program','soru-asistani','tekrar']);
 let pages=0;
 for(const [id,routes] of menu)for(const route of routes){
  // Sesli öğretmen sayfa değil, asistanın üstünde açılan penceredir.
  if(route==='sesli'){await page.evaluate(()=>App.router.go('sesli'));await page.waitForSelector('.voice-overlay');assert.equal(await page.locator('#sectionTabs').isVisible(),false);await page.keyboard.press('Escape');await page.waitForSelector('.voice-overlay',{state:'detached'});continue;}
  await navigate(page,route);
  // Kartlı giriş sayfaları bağlantıları kendileri gösterir
  if(route===id&&['hesaplar','dinle-konus','dunya-tarih'].includes(id))assert.equal(await page.locator('#sectionTabs').isVisible(),false,route);
  else{assert.deepEqual(await page.locator('#sectionTabs a').evaluateAll(x=>x.map(a=>a.getAttribute('href').slice(2))),routes,route);assert.equal(await page.locator('#sectionTabs [aria-current=page]').getAttribute('href'),'#/'+route,route);}
  assert.deepEqual(await active(),[id],route+' marks one menu row');assert.deepEqual(await open(),[groupOf(id)],route);
  assert.ok((await page.locator('#view').innerText()).trim().length>60,route);pages++;
 }
 for(const [route,sub] of [['karne','gelisimim'],['kok/9/fizik','harita'],['meslek','hedefim'],['tercih','puan']]){await navigate(page,route);assert.equal(await page.locator('#sectionTabs [aria-current=page]').getAttribute('href'),'#/'+sub,route);}
 for(const route of ['','konular','denemeler','ayarlar']){await navigate(page,route);assert.equal(await page.locator('#sectionTabs').isVisible(),false,'no tabs on '+route);}
 await navigate(page,'favorilerim');assert.deepEqual(await active(),['araclar']);
 // Sekmeye basınca sayfa değişir
 await navigate(page,'tekrar');await page.click('#sectionTabs a[href="#/yanlislar"]');await page.waitForFunction(()=>App.router.current().name==='yanlislar');
 // Daraltılmış menüde altı renkli simge kalır; basınca menü genişler ve o başlık açılır
 await page.click('#sidebarToggle');assert.equal(await page.locator('#sidebar .nav-category__icon:visible').count(),6);assert.equal(await page.locator('#sidebar a.nav__item[data-route]:visible').count(),0);
 await page.locator('#sidebar [data-group="track"] .nav-group__head').click();assert.equal(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-collapsed')),false);assert.deepEqual(await open(),['track']);
 // Arama menüde görünmeyen sayfaları da bulur; Enter ilk sonucu açar, palet de bulur
 await page.fill('#navFilter','kart destem');assert.deepEqual(await page.locator('.nav-sub a:visible').allInnerTexts(),['Kart Destem']);
 await page.evaluate(()=>App.navigationLayout.sync(App.router.current()));assert.deepEqual(await page.locator('.nav-sub a:visible').allInnerTexts(),['Kart Destem'],'a page finishing its load does not hide the search result');
 await page.locator('#navFilter').press('Enter');await page.waitForFunction(()=>App.router.current().name==='kartlar'&&document.querySelector('#navFilter').value==='');
 assert.equal((await heads()).length,6,'clearing the search restores the headings');assert.deepEqual(await open(),['practice']);assert.equal(await page.locator('#sidebar .nav-sub:visible').count(),0);
 await page.fill('#navFilter','formül');assert.ok(await page.locator('#sidebar .nav-group a:visible').count()>=1);assert.equal(await page.locator('#sidebar .nav-group__head:visible').count(),0,'search shows a flat list');await page.fill('#navFilter','zzqq');assert.ok(await page.locator('#navEmpty').isVisible());await page.fill('#navFilter','');
 await page.keyboard.press('Control+k');await page.waitForSelector('.palette__input');await page.keyboard.type('yanlış def');await page.locator('.palette__item',{hasText:'Yanlış Defteri'}).first().click();await page.waitForFunction(()=>App.router.current().name==='yanlislar');
 // Üç dil
 const labels={};
 for(const lang of ['tr','en','de']){await page.evaluate(l=>App.i18n.setLang(l),lang);labels[lang]=await page.locator('.nav-sub a').allTextContents();assert.ok(labels[lang].every(x=>x.trim().length>1));}
 assert.ok(labels.de.every((x,i)=>x!==labels.tr[i]),'no Turkish label stays in the German menu: '+labels.de.filter((x,i)=>x===labels.tr[i]));
 await page.waitForFunction(()=>document.querySelector('#sectionTabs a').textContent!=='Bugünkü ortak tekrar sırası');
 await page.evaluate(()=>App.i18n.setLang('tr'));
 // Tüm araçlar ve telefon
 for(const width of [1280,768,390,320]){
  await page.setViewportSize({width,height:844});await navigate(page,'araclar');
  await page.fill('#hubQ','düello');const tile=page.locator('.hub-tile[data-r=oyunlar]');
  assert.deepEqual(await tile.locator('.hub-tile__subs a:visible').allInnerTexts(),['Arkadaş Düellosu']);
  await page.fill('#hubQ','oyunlar ve');await tile.locator('.hub-tile__link').click();assert.equal(await name(),'araclar');assert.equal(await tile.locator('.hub-tile__subs a:visible').count(),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'hub overflow '+width);
  await tile.locator('.hub-tile__subs a[href="#/duello"]').click();await page.waitForSelector('#duJoin');
  await navigate(page,'calisma-yontemim');
  assert.ok(await page.evaluate(()=>{const r=document.querySelector('.section-tabs__row').getBoundingClientRect(),a=document.querySelector('#sectionTabs [aria-current]').getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1&&a.height>=44&&document.documentElement.scrollWidth<=innerWidth+1;}),'the open tab is in view at '+width);
  if(width<861){
   await page.click('#menuBtn');await page.waitForTimeout(350);
   assert.deepEqual((await heads()).map(x=>x.trim()),HEADS);const head=page.locator('#sidebar [data-group="track"] .nav-group__head');if(await head.getAttribute('aria-expanded')==='false')await head.click();
   assert.ok(await page.locator('#sidebar :is(a.nav__item, .nav-group__head):visible').evaluateAll(x=>x.every(a=>a.offsetHeight>=43&&a.scrollWidth<=a.clientWidth+1)));
   if(width===390)await page.screenshot({path:path.join(h.qa,'nested-menu-phone.png')});
   await page.locator('#sidebar a[data-route="hedefim"]').click();await page.waitForFunction(()=>App.router.current().name==='hedefim');
   assert.equal(await page.evaluate(()=>document.querySelector('#app').classList.contains('is-menu-open')),false);
  }
 }
 assert.deepEqual(h.errors,[]);
 console.log(h.engineName+': six headings, '+menu.length+' sections, '+pages+' sub pages in page tabs, rail, search, palette, three languages and 320–1280 px passed.');
}finally{await h.close();}
