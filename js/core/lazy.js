/* =========================================================
   lazy.js — ekran modüllerini açılışta değil ilk kullanımda yükler (v1.64)

   1.63'te index.html 167 betiği (~3,6 MB) baştan yüklüyordu; düşük donanımlı telefonda açılışın
   büyük kısmı hiç açılmayacak ekranların kodunu çözümlemekle geçiyordu. Burada listelenen modüller
   yalnız kendi ekranları (ya da onları kullanan bir ekran) açılınca yüklenir:
     GROUPS  grup → sırayla yüklenecek betikler (bir öncekine dayanabilir)
     ROUTES  ekran → önce yüklenecek gruplar; işlev ise adrese göre karar verir
   Yönlendirici, sayfayı çizmeden önce bu yüklemeyi bekler (App.router.need). Bir grup yalnız bir kez
   yüklenir; yükleme başarısız olursa ana sayfa açılır ve sonraki denemede yeniden istenir.
   tools/lazy-check.mjs: her dosya var mı, hiçbiri index.html'de iki kez yüklenmiyor mu, gruptaki
   modüllerin kaydettiği her ekran burada listelenmiş mi.

   App.lazy.load("labs" | ["tercih", "kariyer"]) → Promise · App.lazy.loaded("labs") → boolean
   ========================================================= */
(function () {
  const M = (n) => "js/modules/" + n + ".js", D = (n) => "js/data/" + n + ".js";
  const GROUPS = {
    // Konu sayfasının çizimleri ve kartları: ilk konu açılınca
    lessonFigures: [M("gorsel"), M("lesson-visuals"), M("section-visuals"), M("lesson-diagrams")],
    feynman: [M("feynman")],
    check: [M("drawpad"), M("check")],
    formuller: [M("formuller")],
    yazili: [M("yazili")],
    kavram: [M("kavram-model"), M("kavram")],
    classPrep: [M("derse-hazirlik")],
    examCoach: [M("deneme-kocu")],
    yksArchive: [D("yks-archive"), M("yks-archive")],
    studyMethod: [M("study-method")],
    demo: [M("demo")],
    learningStudio: [M("learning-studio-model"), M("learning-studio")],
    labs: [M("sonify"), M("labs"), M("labs-fizik"), M("labs-kimya"), M("labs-biyoloji"), M("labs-ek"), M("labs-extension"), M("labs3d-temel"), M("labs3d-fizik")],
    about: [D("textbook-sources"), D("atlas-kaynaklar-tr"), M("about")],
    games: [D("game-data"), M("games"), M("games-2"), M("games-3"), M("games-learning")],
    sinif: ["js/core/homework-score.js", M("sinif-modu")],
    onlineClass: [M("online-classroom")],
    duello: [M("duello")],
    ph: [M("ph-model"), M("ph-metre")],
    ekosistem: [M("ekosistem")],
    karne: [M("karne")],
    sim: [M("sim")],
    atlas: [D("harita-bilgi"), D("ceviri-dunya"), D("ceviri-harita"), D("atlas-kaynaklar-tr"), D("atlas-ulasim-tr"), M("atlas-turkiye"), M("atlas-3d"), M("harita")],
    zaman: [D("tarih-olaylar"), D("tarih-ek"), D("ceviri-tarih"), M("zaman")],
    kure: [D("tarih-olaylar"), D("tarih-ek"), D("ceviri-tarih"), D("ceviri-dunya"), M("kure")],
    video: [M("video")],
    calculator: [M("calculator")],
    learningTools: [M("learning-tools-model"), M("learning-tools")],
    tercih: [M("tercih")],
    kariyer: [D("kariyer"), D("ceviri-kariyer"), M("kariyer")],
    meslek: [D("kariyer"), D("meslek-harita"), D("ceviri-kariyer"), D("ceviri-meslek"), M("meslek")],
    podcast: [M("podcast")],
    discovery: [M("discovery-core"), M("reverse-tutor")],
    study: [M("study-workspace-model"), M("study-workspace")],
    // v1.73: dil pratiği (~110 KB) açılışta değil, Konuşma ekranı ya da İngilizce kazanımı açılınca
    konusma: [M("konusma"), D("languages"), D("languages-ext"), M("language-practice")],
    // v1.75: fotoğraftan soru okuma; OCR motoru (assets/vendor/tesseract) ilk taramada ayrıca yüklenir
    soruAsistani: [M("soru-asistani-model"), M("soru-asistani")],
    // v1.81: doğal ses ilk okumada indirilir.
    piper: ["js/ai/piper.js"]
  };
  const ROUTES = {
    anlat: ["feynman"],
    kontrol: ["check"],
    formuller: ["formuller"],
    yazili: ["yazili"],
    kavram: ["kavram"],
    "derse-hazirlik": ["classPrep"],
    "deneme-kocu": ["examCoach"],
    "cikmis-sorular": ["yksArchive"],
    "calisma-yontemim": ["studyMethod"],
    "yanlistan-deneye": ["labs", "learningStudio"],
    kalicilik: ["learningStudio"],
    hakkinda: ["labs", "about"],                 // deney sayısı Hakkında'da da gösterilir
    oyunlar: ["labs", "games"],                  // grafik oyunu deney çizim araçlarını kullanır
    "bilim-lab": (r) => ["labs"].concat(r.params[0]==="deneyler"&&r.params[1]==="ph"?["ph"]:r.params[0]==="deneyler"&&r.params[1]==="ekosistem"?["ekosistem"]:[]),          // deneyler ve modeller
    // Kazanım sayfası: deney kartları, podcast ve "Hangi meslekte?" bağlantısı
    konular: (r) => (r.params.length >= 4 ? ["lessonFigures", "feynman", "check", "formuller", "labs", "podcast", "meslek", "learningTools"].concat(r.params[1] === "ingilizce" ? ["konusma"] : []) : null),
    konusma: ["konusma"],
    "soru-asistani": ["soruAsistani"],
    "sinif-modu": ["sinif"],
    siniflarim: ["onlineClass"],
    odevlerim: ["onlineClass"],
    "sinifa-katil": ["onlineClass"],
    duello: ["sinif", "duello"],
    ph: ["ph"],
    ekosistem: ["ekosistem"],
    karne: ["karne"],
    gelisimim: ["karne"],                        // Özet: haftalık rapor + karne aynı sayfada
    simulasyon: ["sim"],
    atlas: ["atlas"],
    zaman: ["atlas", "zaman"],
    kure: ["kure"],
    video: ["video"],
    hesap: ["calculator"],
    hesaplar: ["calculator","learningTools"],
    "birim-cevirici": ["learningTools"],
    "fonksiyon-cizici": ["learningTools"],
    "mol-cozelti": ["learningTools"],
    "olcum-analizi": ["learningTools"],
    tercih: ["tercih"],
    // İlgilerim ve Meslekler ile Puanım ve Bölümler birleşik sayfalardır (workspace-sections.js)
    hedefim: ["tercih", "kariyer", "meslek"],
    puan: ["tercih"],
    kariyer: (r) => ["tercih", "kariyer"].concat(r.params.length ? [] : ["meslek"]),
    meslek: ["tercih", "kariyer", "meslek"],
    podcast: ["podcast"],
    "bana-ogret": ["discovery"],
    "sozlu-prova": ["study"],
    canli: ["study"],                            // eski adresler: çalışma alanı Araçlar'a yönlendirir
    cevre: ["study"],
  };

  const done = Object.create(null), pending = Object.create(null);
  function one(name) {
    if (done[name]) return Promise.resolve();
    if (!GROUPS[name]) return Promise.reject(new Error("Bilinmeyen modül grubu: " + name));
    if (!pending[name]) {
      // v1.81: yayın paketinde grup tek dosyadır (tools/bundle-web.mjs → App.lazyBundles); kaynakta dosya dosya
      const files = (App.lazyBundles && App.lazyBundles[name]) || GROUPS[name];
      pending[name] = files.reduce((p, src) => p.then(() => App.utils.loadScript(src)), Promise.resolve())
        .then(() => { done[name] = true; delete pending[name]; }, (e) => { delete pending[name]; throw e; });
    }
    return pending[name];
  }
  /** Grupları verilen sırayla yükler (sonraki grup öncekine dayanabilir) */
  function load(names) {
    return [].concat(names || []).reduce((p, n) => p.then(() => one(n)), Promise.resolve());
  }
  function groupsFor(r) {
    const spec = ROUTES[r.name];
    const names = typeof spec === "function" ? spec(r) : spec;
    return names && names.some((n) => !done[n]) ? names : null;
  }

  App.router.need((r) => {
    const names = groupsFor(r);
    if (!names) return null;
    return load(names).catch(() => {
      const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr);
      if (App.ui && App.ui.toast) App.ui.toast(T("Bu bölüm yüklenemedi. Bağlantını kontrol edip yeniden dene.", "This section could not be loaded. Check your connection and try again.", "Dieser Bereich konnte nicht geladen werden. Prüfe deine Verbindung und versuche es erneut."), "error");
    });
  });

  App.lazy = { load, loaded: (name) => !!done[name], groupsFor, GROUPS, ROUTES };
})();
