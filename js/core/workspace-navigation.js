(function () {
  const sections = [
    {id:'hesaplar',title:['Hesaplar ve Araçlar','Calculations & Tools'],icon:'calc',description:['Bilimsel hesap, birim dönüşümü, grafik, mol, ölçüm analizi ve odak sayacı tek yerde. Hepsi cihazda çalışır.','Scientific calculations, units, functions, moles and measurement analysis in one offline workspace.'],children:[['hesap','Hesap Makinesi','Calculator'],['birim-cevirici','Birim dönüştürücü','Unit converter'],['fonksiyon-cizici','Fonksiyon çizici','Function plotter'],['mol-cozelti','Mol ve çözelti','Moles & solutions'],['olcum-analizi','Ölçüm ve belirsizlik','Measurements & uncertainty'],['odak','Odak Sayacı','Focus timer']]},
    { id:'dinle-konus', title:['Dinle ve Konuş','Listen & Speak'], icon:'volume', description:['Dinleyerek tekrar et, sesli soru sor veya dil pratiği yap. Her aracın amacı ve gereksinimi aşağıda.','Revise by listening, ask aloud or practise languages. Each tool has a clear purpose below.'],children:[['sesli','Sesli Öğretmen','Voice Teacher'],['podcast',"Konu Podcast'i",'Topic Podcast'],['konusma','Dil ve Konuşma Pratiği','Language & Speaking Practice'],['sozlu-prova','Sözlü Sınav Provası','Oral Exam Practice']] },
    { id: 'hedefim', title: ['Hedefim', 'My Goal', 'Mein Ziel'], icon: 'compass', description: ['İlgini keşfet, meslekleri incele, puanını değerlendir ve bölüm hedefini belirle.', 'Explore interests, careers, scores and programme goals.'],
      home: ['Kariyer Keşfi','Career Explorer','Berufserkundung'], children: [['puan','Puan ve Hedef','Score & Target','Punkte & Ziel']],
      also: { kariyer:['hedefim','İlgilerim','My interests'], meslek:['hedefim','Meslekler','Careers'], tercih:['puan','Bölümler','Programmes'] } },
    { id: 'gelisimim', title: ['Gelişimim','My Progress'], icon: 'chart', description: ['Haftalık özet, öğrenme haritası, kanıtlar ve sana uyan çalışma yöntemi.', 'Your weekly summary, learning map, evidence and study method.'],
      home: ['Haftalık Özet','Weekly Summary','Wochenübersicht'], children: [['harita','Öğrenme Haritası','Learning Map','Lernkarte'],['dersler-arasi-hatalar','Dersler Arası Hata Haritası','Cross-Subject Mistake Map','Fächerübergreifende Fehlerkarte'],['ogrenme-kaniti','Öğrenme Kanıtı','Learning Evidence','Lernnachweise'],['calisma-yontemim','Çalışma Yöntemim','My Study Method','Meine Lernmethode']],
      also: { rapor:['gelisimim','Haftalık Özet','Weekly summary'], karne:['gelisimim','Üstbiliş karnem','Metacognition report'], kok:['harita','Eksik analizi','Gap analysis'] } },
    { id:'tekrar',title:['Tekrar ve Kartlar','Review & Flashcards','Wiederholung & Karten'],icon:'refresh',home:['Bugünkü ortak tekrar sırası','Today’s review queue','Heutige Wiederholungen'],children:[['kartlar','Kart Destem','My Flashcard Deck','Meine Lernkarten'],['yanlislar','Yanlış Defteri','Mistake Book','Mein Fehlerheft']] },
    { id:'soru-asistani',title:['Soru ve Çözüm Asistanı','Question & Solution Assistant','Fragen- und Lösungsassistent'],icon:'camera',home:['Fotoğraftan Soru Çöz','Solve from a Photo','Aufgabe per Foto lösen'],children:[['kontrol','Çözümümü Kontrol Et','Check My Solution','Meine Lösung prüfen']] },
    { id:'oyunlar',title:['Oyunlar ve Düello','Games & Duel','Spiele & Duell'],icon:'game',home:['Oyunlar','Games','Spiele'],children:[['duello','Arkadaş Düellosu','Friend Duel','Freundesduell']] },
    { id:'program',title:['Ders Programı','Study Schedule','Stundenplan'],icon:'calendar',home:['Ders Programı','Study Schedule','Stundenplan'],children:[['derse-hazirlik','Yarınki Derse Hazırlık','Prepare for Tomorrow','Vorbereitung auf morgen']] },
    { id:'bilim-lab',title:['Deney Laboratuvarı','Experiment Laboratory','Experimentierlabor'],icon:'lightbulb',home:['Sanal Deneyler','Virtual Experiments','Virtuelle Experimente'],children:[['bilim-lab/deneyler','Deney Kataloğu','Experiment Catalogue','Experimentkatalog'],['bilim-lab/modeller','Hesaplamalı Modeller','Computational Models','Berechnungsmodelle']] },
    { id: 'dunya-tarih', title: ['Dünya ve Tarih','World & History'], icon: 'globe', description: ['Dünya küresi, coğrafya atlası ve tarih zaman çizelgesini birlikte keşfet.', 'Explore the globe, geography atlas and historical timeline.'], children: [['kure','3B Dünya Küresi','3D Globe'],['atlas','Coğrafya Atlası','Geography Atlas'],['zaman','Zaman Çizelgesi','Timeline']] }
  ];
  const teacherRoutes = ['sinif-modu','sinif'];
  // Son sürümde kaldırılan ekranların eski adresleri (sık kullanılanlar ve bağlantılar bozulmasın)
  const retired = { simulasyon:'denemeler', 'deneme-kocu':'denemeler', 'tani-ogretmen':'soru-asistani', paragraf:'cikmis-sorular', yolculuk:'gelisimim', portfolyo:'gelisimim', vatandas:'bilim-lab', 'vatandas/harita':'bilim-lab', 'vatandas/paylas':'bilim-lab', 'bilim-lab/vatandas':'bilim-lab', 'ogretmen-istasyon':'siniflarim', 'ortak-istasyon':'ai-baglanti' };
  Object.entries(retired).forEach(([from,to]) => App.router?.alias?.(from,to));
  // also: sekmesi olmayan ama aynı bölüme ait sayfalar → [açık görünen sekme, ...ad]
  const members = section => section.children.concat(Object.entries(section.also || {}).map(([route,[,...labels]]) => [route,...labels]));
  const sectionFor = route => { const name = String(route).split('/')[0]; return sections.find(s => s.id === name || members(s).some(c => c[0] === name)); };
  /** Ana sekmenin alt sekmeleri: [[adres, ...ad], …]; alt sekmesi yoksa boş dizi */
  function submenu(id) {
    const section = sections.find(s => s.id === id);
    return !section ? [] : section.home ? [[section.id,...section.home],...section.children] : section.children;
  }
  /** Açık sayfanın ait olduğu alt sekmenin adresi; yoksa null */
  function activeSub(route) {
    const section = sectionFor(route.name), subs = section ? submenu(section.id) : [];
    // Aynı sayfanın iç bölümleri de sekme olabilir (ör. bilim-lab/deneyler)
    const inner = [route.name, ...(route.params || []).slice(0,1)].join('/');
    const path = subs.some(sub => sub[0] === inner) ? inner : section?.also?.[route.name]?.[0] || route.name;
    return subs.some(sub => sub[0] === path) ? path : null;
  }
  // A stored view preference is only a presentation choice. It must never grant
  // teacher access by itself (for example after importing edited preferences).
  const hasTeacherSession = () => !!(App.teacherAuth?.hasSession?.());
  const mode = () => App.prefs.get('workspaceView','student') === 'educator' && hasTeacherSession() ? 'educator' : 'student';
  const permitted = route => {
    if (mode() === 'educator') return true;
    const name = String(route).split('/')[0];
    return !teacherRoutes.includes(name) && !App.hub?.TOOLS?.some(tool => tool[0] === name && tool[4] === 'classroom');
  };
  function menuRoute(route) {
    if(['yolculuk','evren','portfolyo'].includes(String(route).split('/')[0]))return 'gelisimim';
    if (['ogretmen-istasyon','ortak-istasyon','odevler','tarih-haritasi','ciz-calissin','aktarim','hata-avcisi'].includes(String(route).split('/')[0])) return null;
    if (['vatandas','ph','ekosistem','gokyuzu','dokunsal-grafik','kesif'].includes(String(route).split('/')[0])) return 'bilim-lab';
    const section = sectionFor(route);
    return section ? section.id : route;
  }
  function visible(route) { return permitted(route) && menuRoute(route) === route; }
  function setMode(value) {
    const next = value === 'educator' && hasTeacherSession() ? 'educator' : 'student';
    App.prefs.set('workspaceView',next);
    window.dispatchEvent(new CustomEvent('da:workspace-view'));
    return next === (value === 'educator' ? 'educator' : 'student');
  }
  const text = pair => App.i18n?.pick ? App.i18n.pick(...pair) : pair[App.i18n?.lang === 'en' ? 1 : 0];
  const validKey = key => {
    if (typeof key !== 'string') return false;
    if (key.startsWith('ai:')) return !!App.aiFavorites?.all().some(t => 'ai:'+t.id === key);
    return key.startsWith('tool:') && !!App.hub?.TOOLS.some(t => 'tool:'+t[0] === key) && key !== 'tool:favorilerim' && key !== 'tool:tarih-haritasi';
  };
  function normalize(keys) {
    return [...new Set((Array.isArray(keys) ? keys : []).filter(k => typeof k === 'string').map(k => k.startsWith('tool:') ? (menuRoute(k.slice(5)) === null ? '' : 'tool:'+menuRoute(k.slice(5))) : k))].filter(validKey).slice(0,32);
  }
  function favorites() {
    let saved = App.prefs.get('favoritesV2',null);
    if (!Array.isArray(saved)) {
      const pages = App.prefs.get('pinnedTools',[]), ai = App.prefs.get('aiFavoriteTools',['solve','coach','summary']);
      saved = normalize([...(Array.isArray(pages) ? pages : []).map(r => 'tool:'+r),...(Array.isArray(ai) ? ai : []).map(r => 'ai:'+r)]);
      App.prefs.set('favoritesV2',saved);
    }
    return normalize(saved);
  }
  function save(keys) {
    App.prefs.set('favoritesV2',normalize(keys));
    window.dispatchEvent(new CustomEvent('da:favorites'));
  }
  function toggle(key) {
    if (!validKey(key)) return false;
    const keys = favorites(), on = !keys.includes(key);
    if (on && keys.length >= 32) { App.ui?.toast(text(['En fazla 32 favori ekleyebilirsin.','You can add up to 32 favourites.'])); return false; }
    save(on ? keys.concat(key) : keys.filter(k => k !== key));return on;
  }
  function move(key,delta) {
    const keys=favorites(), visibleKeys=keys.filter(k=>item(k)), at=visibleKeys.indexOf(key), next=at+delta;
    if (![-1,1].includes(delta) || at<0 || next<0 || next>=visibleKeys.length) return false;
    const i=keys.indexOf(key), j=keys.indexOf(visibleKeys[next]);
    [keys[i],keys[j]]=[keys[j],keys[i]];save(keys);return true;
  }
  function item(key) {
    if (key.startsWith('ai:')) { const t=App.aiFavorites?.all().find(x => 'ai:'+x.id===key);return t ? {key,title:text([t.tr,t.en]),icon:t.icon,href:'#/'} : null; }
    const t=App.hub?.TOOLS.find(x => 'tool:'+x[0]===key);
    return t && permitted(t[0]) ? {key,title:Array.isArray(t[2])?text(t[2]):App.t(t[2]),icon:t[1],href:'#/'+t[0]} : null;
  }
  let openSequence=0;
  function open(key) {
    const sequence=++openSequence;
    const entry=item(key);if (!entry) return;
    if (!key.startsWith('ai:')) { App.router.go(entry.href.slice(2));return; }
    const t=App.aiFavorites.all().find(x=>'ai:'+x.id===key);
    if (App.router.current().name === '') { App.modules.assistant.prepareTool(t.prompt,t.coach);return; }
    const done=e => { clearTimeout(timer);window.removeEventListener('da:route',done);if(sequence===openSequence && e.detail.name==='')App.modules.assistant.prepareTool(t.prompt,t.coach); };
    const timer=setTimeout(()=>window.removeEventListener('da:route',done),25000);
    window.addEventListener('da:route',done);App.router.go('');
  }
  App.workspaceNavigation={sections,sectionFor,members,submenu,activeSub,teacherRoutes,mode,setMode,permitted,visible,menuRoute,text};
  App.favorites={list:favorites,save,toggle,move,item,open};
})();
