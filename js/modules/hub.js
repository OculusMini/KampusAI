/* =========================================================
   hub.js — "Tüm araçlar" sayfası, sabitlenenler ve son kullanılanlar (v1.22)   (#/araclar)

   • Bütün özellikler tek sayfada, kısa açıklamalarıyla ve gruplu; üstte arama
     kutusu (yazdıkça süzer, Enter ilk sonucu açar).
   • Yıldızla seçilen araçlar ve AI başlangıç metinleri Favorilerim aracında yönetilir.
   • Son kullanılan araçlar otomatik tutulur (tercih "recentTools").
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const T = (tr, en) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang === "en" ? en : tr)));
  const MAX_PINS = 8, MAX_RECENT = 6;

  /* [rota, simge, ad (i18n anahtarı ya da [tr,en]), açıklama [tr,en], grup, arama kelimeleri] */
  const TOOLS = [
    ["bilimsel-denetim", "checkCircle", ["Bilimsel denetim", "Scientific audit"], ["İşlemleri ve birimleri kontrol et; öğretmen karşılaştırma kümesini değerlendir", "Check calculations and units; rate a teacher-reviewed benchmark"], "tools", "doğruluk denetim bilim birim mol kaynak karşılaştırma"],
    ["hesaplar", "calc", ["Hesaplar ve Araçlar", "Calculations & Tools"], ["Hesap makinesi, birim, fonksiyon, mol, ölçüm analizi ve odak", "Calculator, units, functions, moles, measurement analysis and focus"], "tools", "hesap makinesi birim dönüştürücü fonksiyon grafik mol çözelti belirsizlik ölçüm"],
    ["dinle-konus", "volume", ["Dinle ve Konuş", "Listen & Speak"], ["Sesli öğretmen, konu podcast’i, dil pratiği ve sözlü prova tek yerde", "Voice teacher, podcasts, language practice and oral rehearsal together"], "study", "sesli öğretmen podcast konuşma dil prova dinle"],
    ["hedefim", "compass", ["Hedefim ve Geleceğim", "My Goals & Future"], ["İlgilerin ve meslekler bir sekmede, puanın ve bölümler diğerinde", "Interests, careers, scores and programme goals together"], "track", "kariyer meslek tercih puan ilgi bölüm"],
    ["gelisimim", "chart", ["Gelişimim", "My Progress"], ["Haftalık özet ve karne, öğrenme haritan ve hataların üç sekmede.", "Your weekly progress overview, with links to the learning map and gap analysis."], "track", "rapor karne kök eksik öğrenme harita"],
    ["calisma-yontemim", "compass", ["Çalışma yöntemim", "My study method"], ["Önce örnek ve önce soru sıralarını karşılaştır", "Compare example-first and problem-first study"], "track", "çalışma yöntemi karşılaştırma önce örnek önce soru bir hafta learning study methods lernmethode"],
    ["dunya-tarih", "globe", ["Dünya ve Tarih", "World & History"], ["Dünya küresi, coğrafya atlası ve zaman çizelgesi", "Globe, geography atlas and timeline"], "explore", "küre atlas harita tarih zaman çizelgesi"],
    ["favorilerim", "star", ["Favorilerim", "My Favourites"], ["Sayfa ve AI şablonlarını tek listede yönet", "Manage pages and AI templates in one list"], "tools", "favori sabitle yıldız şablon"],

    ["cikmis-sorular", "book", ["Çıkmış YKS Soruları", "Past YKS Questions", "Frühere YKS-Aufgaben"], ["ÖSYM kitapçıklarını yıla, oturuma ve derse göre aç.", "Open official booklets by year, session and subject."], "study", "yks tyt ayt ydt ösym çıkmış soru kitapçık cevap anahtarı"],
    ["dersler-arasi-hatalar", "roots", ["Dersler Arası Hata Haritası", "Cross-Subject Mistake Map", "Fächerübergreifende Fehlerkarte"], ["Farklı derslerde benzer yanlışları gör ve iki soruyla ortak beceriyi kontrol et.", "Find cross-subject patterns and check the shared skill with two questions."], "track", "hata yanlış grafik eksen birim analiz beceri"],
    ["bilim-lab", "lightbulb", ["Deney Laboratuvarı", "Experiment Laboratory"], ["Deney kataloğu, sanal pH, ekosistem ve hesaplamalı modeller tek yerde", "Experiment catalogue, virtual pH, ecosystem and computational models", "Experimentkatalog, virtueller pH-Wert, Ökosystem und Berechnungsmodelle"], "science", "laboratuvar fizik deney optik optics ışık manyetik rc soğuma yarı ömür polarizasyon ph asit baz ekosistem kavanoz simulation experiment"],
    ["sozlu-prova", "mic", ["Sözlü Sınav Provası", "Oral Exam Practice"], ["Kaynağından sorular, sesli/yazılı yanıt ve ölçüt bazlı geri bildirim", "Source-based questions, voice/text answers and rubric feedback"], "practice", "sözlü sınav prova ses mikrofon rubrik"],
    ["rehber", "compass", "nav.guide", ["Bölümlere ayrılmış ekran turu, ilk adımlar ve kullanım ipuçları", "Sectioned guided tour, first steps and usage tips"], "start", "yardım nasıl kullanılır tanıtım tur rehber help onboarding"],
    ["bugun", "sun", "nav.today", ["Bugünkü program, görevler ve öneriler", "Today's plan, tasks and suggestions"], "start", "gün plan görev"],
    ["", "sparkle", "nav.newChat", ["Yapay zekâ asistanına soru sor, fotoğraftan çöz", "Ask the AI assistant, solve from a photo"], "start", "asistan sohbet soru yapay zeka"],
    ["soru-asistani", "camera", ["Soru ve Çözüm Asistanı", "Question & Solution Assistant"], ["Fotoğraftan soru çöz, kendi çözüm adımlarını kontrol et veya takıldığın adımı bul.", "Solve a photographed question, check your work, or find the step where you got stuck."], "start", "soru fotoğraf kamera ocr ipucu çözüm kontrol el yazısı tanı takıldım"],
    ["sesli", "mic", "nav.voiceTeacher", ["Konuşarak sor, sesli cevap al; hologram öğretmen ekranda anlatır", "Ask by voice and hear the answer; the hologram teacher explains on screen"], "start", "sesli öğretmen hologram konuş ses mikrofon voice"],
    ["konular", "book", "nav.topics", ["9–12. sınıf konu anlatımları ve testler", "Grade 9–12 lessons and quizzes"], "study", "ders konu anlatım müfredat"],
    ["formuller", "sMath", "nav.formulas", ["Matematik, fizik ve kimya formülleri: ne zaman kullanılır, hızlı tekrar", "Maths, physics and chemistry formulas with quick review"], "study", "formül formul defteri matematik fizik kimya türev integral ivme mol"],
    ["yazili", "pen", "nav.written", ["Maarif Modeli açık uçlu yazılılar: cevap anahtarı ve puanlama ölçütü", "Open-ended written exams with answer keys and rubrics"], "study", "yazılı sınav açık uçlu maarif dönem ortak sınav cevap anahtarı"],
    ["konusma", "sLang", "nav.speaking", ["İngilizce konuşma ve Almanca A1–B2 kelime, gramer, diyalog pratiği", "English conversation and German A1–B2 vocabulary, grammar and dialogues"], "study", "almanca german deutsch ingilizce english konuşma speaking telaffuz pronunciation dilbilgisi grammar hologram sesli"],
    ["tekrar", "refresh", ["Tekrar ve Kartlar", "Review & Flashcards"], ["Kartlarını, yanlışlarını ve zamanı gelen konuları tek bir günlük sırada çalış; desteni buradan yönet.", "Review due cards, mistakes and topics in one daily queue, and manage your deck here."], "study", "tekrar aralıklı kart deste hap bilgi yanlış bugün srs review due"],
    ["yanlislar", "bookmark", "nav.mistakes", ["Yanlışların aralıklı tekrarla geri gelir", "Your mistakes come back for review"], "study", "yanlış hata tekrar"],
    ["video", "play", "nav.video", ["YouTube ders videosundan özet, bölümler, kartlar ve test", "Summary, chapters, cards and a quiz from a lesson video"], "study", "video youtube özet transkript ders izle"],
    ["podcast", "volume", "nav.podcast", ["Her konu iki sesli sohbet podcast'i; arada sorular", "Every topic as a two-voice podcast with quiz breaks"], "study", "podcast dinle sesli sohbet kulaklık konu"],
    ["kavram", "sparkle", "nav.concepts", ["Kavramın kendisiyle sesli konuş: mitokondri, Mars, DNA; hologram ve piramit", "Talk aloud with the concept itself: mitochondrion, Mars, DNA; hologram and pyramid"], "practice", "kavram konuş sesli hologram piramit mitokondri mars dna atom foton karakter"],
    ["derse-hazirlik", "grad", ["Yarınki Derse Hazırlık", "Prepare for Tomorrow", "Vorbereitung auf morgen"], ["Okul programına göre yarınki derslerin için 10 dakikalık ön çalışma; bugün işlenen konuyu tekrar listene ekle", "A 10-minute warm-up for tomorrow's lessons from your school timetable; send today's topics to your review list", "10-Minuten-Vorbereitung für die Fächer von morgen"], "study", "okul ders programı yarın hazırlık ön çalışma işlendi sınıf"],
    ["program", "calendar", ["Program ve Derse Hazırlık", "Plan & Class Prep", "Plan & Unterrichtsvorbereitung"], ["Haftalık ders programı, hatırlatıcılar ve yarınki derslere 10 dakikalık hazırlık", "Weekly plan, reminders and a 10-minute prep for tomorrow's classes", "Wochenplan, Erinnerungen und 10 Minuten Vorbereitung auf morgen"], "study", "program takvim hatırlatma"],
    ["atlas", "globe", "nav.geomap", ["Türkiye ve dünya haritası; keşfet ve sına", "Turkey and world map; explore and quiz"], "practice", "harita coğrafya il ülke başkent"],
    ["zaman", "clock", "nav.timeline", ["İlk Çağ'dan günümüze olaylar; konum, önem ve sınav", "Events from antiquity to today with map and quiz"], "practice", "tarih zaman çizelgesi olay savaş antlaşma inkılap"],
    ["duello", "star", ["Arkadaş Düellosu", "Friend Duel"], ["İnternetsiz QR ile eşleş, aynı soruları aynı anda çöz", "Pair by QR offline and race on the same questions"], "practice", "düello yarışma arkadaş oyun qr internetsiz rozet"],
    ["kure", "globe", "nav.globe", ["Elle çevrilen küre: ülkeler, levhalar, depremler, iklim kuşakları, saat dilimleri, gündüz–gece", "Globe: countries, plates, quakes, climate belts, time zones, day–night"], "practice", "küre dünya 3b levha deprem volkan saat dilimi iklim kuşağı ekvator dönence güneş mevsim"],
    ["modeller", "cube", "nav.models", ["Hücre, kalp, DNA, atom, güneş sistemi; elle molekül kurma", "Cell, heart, DNA, atoms, solar system; build molecules by hand"], "practice", "3b model hologram hücre kalp dna atom orbital molekül vsepr güneş sistemi"],
    ["ekosistem", "sBio", ["Ekosistem Kavanozu", "Ecosystem Jar"], ["Ot, tavşan ve tilki: Lotka–Volterra popülasyon simülasyonu; kuraklık ve avcılık", "Grass, rabbits and foxes: Lotka–Volterra population simulation"], "practice", "ekosistem popülasyon av avcı lotka volterra besin zinciri biyoloji ekoloji simülasyon tilki tavşan kuraklık"],
    ["oyunlar", "game", ["Oyunlar ve Düello", "Games & Duel", "Spiele & Duell"], ["Derslere göre kısa oyunlar; arkadaşınla internetsiz QR düellosu", "Short subject games plus an offline QR duel with a friend", "Kurze Lernspiele und ein Offline-QR-Duell mit Freunden"], "practice", "oyun eğlence"],
    ["denemeler", "chart", "nav.exams", ["TYT–AYT netleri; sonuç belgesini fotoğraftan oku", "TYT–AYT scores; read result sheets from a photo"], "track", "deneme sonuç sonuçları net tyt ayt"],
    ["deneme-kocu", "timer", ["Deneme Turlama Koçu", "Exam Round Coach", "Prüfungs-Rundencoach"], ["Denemeyi soru soru süre tutarak işaretle; zamanı nerede kaybettiğini ve sana uygun turlama stratejisini gör", "Mark your exam with per-question timing; see where time was lost and a round strategy that fits you", "Probeprüfung mit Zeit pro Frage markieren; sehen, wo Zeit verloren ging"], "track", "deneme turlama süre zaman yönetimi optik form kronometre tyt ayt ydt atla"],
    ["simulasyon", "quiz", "nav.sim", ["Zayıf konulardan süreli mini deneme", "Timed mini exam from weak topics"], "track", "simülasyon deneme sınav"],
    ["harita", "map", "nav.map", ["Kazanımların durumu ve günlük görev", "Mastery of every outcome"], "track", "öğrenme haritası kazanım"],
    ["kok", "roots", "nav.roots", ["Zorlandığın konunun temeldeki eksiği", "Find the root gap behind a weak topic"], "track", "kök eksik analiz"],
    ["puan", "target", "nav.score", ["Tahmini puan ve bölüm hedefi", "Estimated score and target"], "track", "puan hedef sıralama bölüm"],
    ["tercih", "grad", "nav.tercih", ["Denemelerine göre yerleşebileceğin bölümler; taban puan ve sıralamalar", "Programmes you could get into; cut-offs and ranks", "Studiengänge, die du erreichen könntest; Punktegrenzen und Ränge"], "track", "tercih üniversite bölüm taban puan sıralama yök atlas"],
    ["kariyer", "compass", "nav.career", ["İlgi envanteri, 53 meslek kartı ve girebileceğin bölümler", "Interest inventory, 53 careers and programmes you could enter"], "track", "kariyer meslek ilgi envanteri riasec bölüm seçimi"],
    ["meslek", "compass", ["Meslek Haritası", "Career Map"], ["Başarılı olduğun kazanımlardan sana uygun meslek rotaları ve sıradaki adımlar", "Career routes from your strongest outcomes and next steps"], "track", "meslek kariyer harita kazanım rota gelişim stem sosyal bilimler iş"],
    ["karne", "chart", ["Üstbiliş Karnesi (A4)", "Metacognition Report (A4)"], ["Haftalık eminlik ve doğruluk ölçümlerini veliyle paylaşmak veya yazdırmak için hazırla.", "Prepare weekly confidence and accuracy measures to print or share with a parent."], "track", "karne veli haftalık üstbiliş eminlik pdf yazdır"],
    ["odak", "timer", "nav.focus", ["Pomodoro sayacı ve çalışma süresi", "Pomodoro timer and study time"], "tools", "odak pomodoro sayaç"],
    ["hesap", "calc", "nav.calc", ["Bilimsel hesap makinesi", "Scientific calculator"], "tools", "hesap makinesi"],
    ["sinif-modu", "scan", ["Sınıf Modu", "Class Mode"], ["İnternetsiz QR ödev dağıt, sonuçları QR ile topla", "Offline QR assignments and result collection"], "tools", "sınıf modu qr ödev offline çevrimdışı öğretmen sonuç"],
    ["siniflarim", "grad", "nav.myClasses", ["Katıldığın ve yönettiğin sınıflar", "Your joined and managed classes"], "study", "sınıflarım sınıf davet öğrenciler öğretmen classroom"],
    ["odevlerim", "note", "nav.myAssignments", ["Tüm sınıflarından ödevler ve teslimler", "Homework and submissions across your classes"], "study", "ödevlerim ödev teslim homework assignments"],
    ["sinif", "grad", "nav.class", ["Öğretmen için anonim sınıf özeti", "Anonymous class overview for teachers"], "tools", "sınıf öğretmen"],
    ["hakkinda", "info", "nav.about", ["Proje, gizlilik, kaynakça ve lisanslar", "Project, privacy, references, licences"], "tools", "hakkında kaynakça lisans"]
  ];
  App.data.discovery.modules.forEach(m => { const l = (App.data.discovery.l10n || {})[m[0]] || []; TOOLS.push([m[0],m[3],[m[1],l[0]||m[1],l[2]],[m[2],l[1]||m[2],l[3]],"practice",m[1]+" "+(l[0]||"")+" anlat öğret kendi cümlelerin"]); });
  const GROUPS = Object.fromEntries(App.toolCategories.groups.map(g=>[g.id,g.title]));
  TOOLS.forEach(t=>{t[4]=App.toolCategories.groupFor(t[0]).id;});
  const P3 = (a) => (App.i18n.pick ? App.i18n.pick(a[0], a[1], a[2]) : T(a[0], a[1]));
  const title = (x) => (Array.isArray(x[2]) ? P3(x[2]) : App.t(x[2]));
  const desc = (x) => P3(x[3]);
  const byRoute = (r) => TOOLS.find((x) => x[0] === r);
  function searchWords(item) {
    const section = App.workspaceNavigation.sectionFor(item[0]);
    const related = section?.id === item[0] ? App.workspaceNavigation.members(section).map(([route, ...labels]) => {
      const tool = byRoute(route);
      return labels.join(" ") + (tool ? " " + title(tool) + " " + desc(tool) + " " + tool[5] : "");
    }).join(" ") : "";
    return [title(item), desc(item), item[5], related].join(" ");
  }
  const norm = (s) => (App.nav && App.nav.norm ? App.nav.norm(s) : String(s).toLowerCase());

  const pins = () => App.favorites.list().filter(k=>k.startsWith("tool:")).map(k=>k.slice(5)).filter(r=>byRoute(r)&&App.workspaceNavigation.permitted(r));
  const recents = () => { const raw=App.prefs.get("recentTools",[]);return [...new Set((Array.isArray(raw)?raw:[]).map(r=>App.workspaceNavigation.menuRoute(r)))].filter(r=>r!==null&&byRoute(r)&&App.workspaceNavigation.permitted(r)); };
  function togglePin(r) {
    const route=App.workspaceNavigation.menuRoute(r);
    if (route === null) return false;
    return App.favorites.toggle("tool:"+route);
  }

  /* Compatibility cleanup for previously cached sidebar markup. Never recreate a favourites group. */
  function paintSidebar() {
    document.getElementById("navPins")?.remove();
  }

  /** Asistan açılışı için kısayol şeridi (sabitlenenler, yoksa son kullanılanlar) */
  function homeStripHtml() {
    // Sabitlenenler, yoksa son kullanılanlar; ikisi de yoksa temel kısayollar (sade açılış)
    let list = pins().length ? pins() : recents().filter((r) => r !== "" && r !== "bugun").slice(0, 4);
    if (!list.length) list = ["konular", "yazili", "lab", "kure"];
    list = list.filter((r) => byRoute(r)).slice(0, 5);
    return '<nav class="home-pins" aria-label="' + esc(pins().length ? T("Sabitlenenler", "Pinned") : T("Son kullanılanlar", "Recent")) + '">' +
      list.map((r) => { const x = byRoute(r); return '<a href="#/' + x[0] + '">' + App.icon(x[1]) + "<span>" + esc(title(x)) + "</span></a>"; }).join("") +
      '<a href="#/araclar" class="home-pins__all">' + App.icon("widget") + "<span>" + esc(T("Tümü", "All")) + "</span></a></nav>";
  }

  /* ---------------- Son kullanılanlar ---------------- */
  window.addEventListener("da:route", (e) => {
    const r = e.detail && e.detail.name;
    if (r == null || r === "araclar" || !byRoute(r) || r === "") return;
    const canonical=App.workspaceNavigation.menuRoute(r);if(canonical===null)return;
    const previous = recents();
    if (previous[0] === canonical) return;
    const list = [canonical].concat(previous.filter((x) => x !== canonical)).slice(0, MAX_RECENT);
    App.prefs.set("recentTools", list);
  });

  /* ---------------- Sayfa ---------------- */
  function tile(x, pinned) {
    // Alt sekmesi olan araç, menüdeki gibi yerinde açılır; sayfa değişmez.
    const subs = App.workspaceNavigation.submenu(x[0]), id = "hubSub-" + x[0];
    return '<div class="hub-tile' + (subs.length ? " hub-tile--nested" : "") + '" data-r="' + esc(x[0]) + '" data-q="' + esc(norm(searchWords(x))) + '">' +
      '<a class="hub-tile__link" href="#/' + x[0] + '"' + (subs.length ? ' role="button" aria-expanded="false" aria-controls="' + id + '"' : "") + '><span class="hub-tile__ico">' + App.icon(x[1]) + '</span><span class="hub-tile__txt"><b>' + esc(title(x)) + "</b><small>" + esc(desc(x)) + '</small></span><span class="mobile-link-arrow" aria-hidden="true">' + App.icon(subs.length ? "chevronD" : "chevron") + "</span></a>" +
      '<button type="button" class="hub-pin' + (pinned ? " is-on" : "") + '" data-pin="' + esc(x[0]) + '" aria-pressed="' + pinned + '" aria-label="' + esc((pinned ? T("Sabitlemeyi kaldır: ", "Unpin: ") : T("Sabitle: ", "Pin: ")) + title(x)) + '">' + App.icon("star") + "</button>" +
      (subs.length ? '<div class="hub-tile__subs" id="' + id + '" role="group" aria-label="' + esc(title(x)) + '" hidden>' + subs.map(([path, ...label]) => {
        const tool = path !== x[0] && byRoute(path);
        return '<a href="#/' + esc(path) + '" data-q="' + esc(norm(P3(label) + " " + (tool ? searchWords(tool) : ""))) + '"><span>' + esc(P3(label)) + "</span>" + App.icon("chevron") + "</a>";
      }).join("") + "</div>" : "") + "</div>";
  }
  function render(view, params = []) {
    let category = App.toolCategories.groups.some(g=>g.id===params[0]) ? params[0] : "all";
    let openGroup = null;
    App.setTitle(T("Tüm araçlar", "All tools"));
    const p = pins(), rc = recents();
    // Sade kenar menüsünden sonra en çok kullanılan yerlere tek dokunuşla ulaşılır.
    const featured = ["konular", "bilim-lab", "soru-asistani", "cikmis-sorular", "gelisimim", "program"].filter((r) => byRoute(r) && App.workspaceNavigation.visible(r));
    view.innerHTML = '<div class="page hub">' +
      '<div class="page-head"><div><h1>' + esc(T("Tüm araçlar", "All tools")) + "</h1><p>" +
        esc(App.i18n.pick("Bir araç ara veya kategori seç.", "Search for a tool or choose a category.", "Suche ein Werkzeug oder wähle eine Kategorie.")) + "</p></div></div>" +
      '<div class="hub-search"><span aria-hidden="true">' + App.icon("search") + '</span><input type="search" id="hubQ" autocomplete="off" placeholder="' + esc(T("Araç ara: harita, deney, paragraf…", "Search: map, lab, reading…")) + '" aria-label="' + esc(T("Araç ara", "Search tools")) + '" aria-describedby="hubCount"><span class="hint" id="hubCount" aria-live="polite"></span></div>' +
      '<div class="hub-categories" aria-label="'+esc(T('Kategoriler','Categories'))+'">'+[['all',T('Tümü','All')],...App.toolCategories.groups.filter(g=>g.id!=="classroom"||App.workspaceNavigation.mode()==="educator").map(g=>[g.id,App.toolCategories.text(g.title)])].map(([id,label])=>'<button class="btn" data-hub-category="'+id+'" aria-pressed="'+(category===id)+'">'+esc(label)+'</button>').join('')+'</div>' +
      '<button class="btn hub-mobile-reset" type="button" hidden>' + esc(App.i18n.pick("Tüm kategorileri göster", "Show all categories", "Alle Kategorien anzeigen")) + '</button>' +
      (featured.length ? '<section class="hub-sec" data-sec="featured"><h2>' + esc(App.i18n.pick("Öne çıkanlar", "Featured", "Empfohlen")) + '</h2><div class="hub-recent hub-featured">' +
        featured.map((r) => { const x = byRoute(r); return '<a href="#/' + x[0] + '">' + App.icon(x[1]) + "<span>" + esc(title(x)) + "</span></a>"; }).join("") + "</div></section>" : "") +
      (rc.length ? '<section class="hub-sec" data-sec="recent"><h2>' + esc(T("Son kullanılanlar", "Recently used")) + '</h2><div class="hub-recent">' +
        rc.map((r) => { const x = byRoute(r); return '<a href="#/' + x[0] + '">' + App.icon(x[1]) + "<span>" + esc(title(x)) + "</span></a>"; }).join("") + "</div></section>" : "") +
      Object.keys(GROUPS).map((g) => {
        const label = esc(T(GROUPS[g][0], GROUPS[g][1]));
        return '<section class="hub-sec" data-sec="' + g + '"><h2><span class="hub-sec__title">' + label + '</span>' +
          '<button class="hub-sec__toggle" type="button" aria-controls="hub-group-' + g + '" aria-expanded="false">' +
          '<span class="hub-sec__icon" aria-hidden="true">' + App.icon(App.toolCategories.groups.find(group => group.id === g)?.icon || "widget") + '</span><span>' + label + '</span><span class="hub-sec__count"></span>' + App.icon("chevronD") + '</button></h2>' +
          '<div class="hub-grid" id="hub-group-' + g + '">' +
          TOOLS.filter((x) => x[4] === g && App.workspaceNavigation.visible(x[0])).map((x) => tile(x, p.includes(x[0]))).join("") +
          "</div></section>";
      }).join("") +
      '<p class="hub-none" id="hubNone" hidden>' + esc(T("Eşleşen araç yok. Ctrl+K ile konu ve sohbetlerde de arayabilirsin.", "No matching tool. Use Ctrl+K to search lessons and chats too.")) + "</p>" +
      '<section class="card hub-tips"><h2>' + App.icon("info") + esc(T("Kısayollar ve erişilebilirlik", "Shortcuts & accessibility")) + "</h2><ul>" +
        "<li><kbd>Ctrl</kbd> + <kbd>K</kbd> " + esc(T("ya da", "or")) + " <kbd>/</kbd> — " + esc(T("her şeyi ara (konular, sayfalar, sohbetler)", "search everything")) + "</li>" +
        "<li><kbd>Tab</kbd> — " + esc(T("sayfadaki öğeler arasında gezin; ilk Tab \"İçeriğe geç\" bağlantısını gösterir", "move between items; the first Tab shows \"Skip to content\"")) + "</li>" +
        "<li>" + esc(T("Üst çubuktaki erişilebilirlik düğmesinden yazı boyutu, yüksek karşıtlık, disleksi yazı tipi ve sesli okuma ayarlanır.", "The accessibility button in the top bar sets text size, high contrast, dyslexia font and read-aloud.")) + "</li>" +
      "</ul></section>" +
      "</div>";
    App.hydrateIcons(view);
    const q = view.querySelector("#hubQ"), count = view.querySelector("#hubCount");
    const groups = [...view.querySelectorAll(".hub-sec[data-sec]:not([data-sec=recent]):not([data-sec=featured])")].map(group => ({
      group,
      id: group.dataset.sec,
      toggle: group.querySelector(".hub-sec__toggle"),
      count: group.querySelector(".hub-sec__count"),
      tiles: [...group.querySelectorAll(".hub-tile")],
    }));
    const reset = view.querySelector(".hub-mobile-reset");
    const recent = view.querySelector(".hub-sec[data-sec=recent]");
    const featuredSec = view.querySelector(".hub-sec[data-sec=featured]");
    const empty = view.querySelector("#hubNone");
    function setExpanded({group, toggle}, expanded) {
      group.dataset.expanded = String(expanded);
      toggle.setAttribute("aria-expanded", String(expanded));
    }
    function openTile(tile, open) {
      tile.querySelector(".hub-tile__subs").hidden = !open;
      tile.querySelector(".hub-tile__link").setAttribute("aria-expanded", String(open));
    }
    view.querySelectorAll(".hub-tile--nested").forEach(tile => {
      const link = tile.querySelector(".hub-tile__link"), toggle = e => { e.preventDefault(); openTile(tile, tile.querySelector(".hub-tile__subs").hidden); };
      link.addEventListener("click", e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) toggle(e); });
      link.addEventListener("keydown", e => { if (e.key === " ") toggle(e); });
    });
    const filter = () => {
      const v = norm(q.value), words = v.split(" ").filter(Boolean);
      let n = 0;
      if (recent) recent.hidden = !!words.length || category !== "all";
      if (featuredSec) featuredSec.hidden = !!words.length || category !== "all";
      groups.forEach(entry => {
        let matches = 0;
        const inCategory = category === "all" || entry.id === category;
        entry.tiles.forEach(tile => {
          const match = inCategory && words.every(word => tile.dataset.q.includes(word));
          tile.hidden = !match;
          if (tile.classList.contains("hub-tile--nested")) {
            const hits = [...tile.querySelectorAll(".hub-tile__subs a")].filter(a => words.length && words.every(word => a.dataset.q.includes(word)));
            tile.querySelectorAll(".hub-tile__subs a").forEach(a => { a.hidden = hits.length > 0 && !hits.includes(a); });
            openTile(tile, hits.length > 0);
          }
          if (match) matches++;
        });
        n += matches;
        entry.group.hidden = !matches;
        entry.count.textContent = matches;
        setExpanded(entry, !!words.length || category !== "all" || entry.id === openGroup);
      });
      reset.hidden = category === "all";
      empty.hidden = n > 0;
      count.textContent = (App.i18n.lang==='de' ? App.i18n.format("{v0} tools",{v0:(n)}) : T(n + " araç", n + " tools"));
    };
    const filters = [...view.querySelectorAll("[data-hub-category]")];
    function selectCategory(id) {
      category = id;
      filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.hubCategory === category)));
      filter();
    }
    filters.forEach((b) => b.addEventListener("click", () => selectCategory(b.dataset.hubCategory)));
    reset.addEventListener("click", () => selectCategory("all"));
    groups.forEach(entry => entry.toggle.addEventListener("click", () => {
      const expand = entry.group.dataset.expanded !== "true";
      openGroup = expand ? entry.id : null;
      if (q.value.trim() || category !== "all") setExpanded(entry, expand);
      else groups.forEach(other => setExpanded(other, expand && other === entry));
    }));
    filter();
    q.addEventListener("input", filter);
    q.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && q.value.trim()) { const tile = view.querySelector(".hub-tile:not([hidden])"), f = tile && (tile.querySelector(".hub-tile__subs:not([hidden]) a:not([hidden])") || tile.querySelector(".hub-tile__link")); if (f) { e.preventDefault(); location.hash = f.getAttribute("href"); } }
      else if (e.key === "Escape") { q.value = ""; filter(); }
    });
    view.querySelectorAll("[data-pin]").forEach((b) => b.addEventListener("click", () => {
      const r = b.dataset.pin, on = togglePin(r), x = byRoute(r);
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? T("Sabitlemeyi kaldır: ", "Unpin: ") : T("Sabitle: ", "Pin: ")) + title(x));
      App.ui.toast(on ? (App.i18n.lang==='de' ? App.i18n.format("{v0} added to favourites",{v0:(title(x))}) : T(title(x) + " favorilerine eklendi", title(x) + " added to favourites")) : T("Sabitleme kaldırıldı", "Unpinned"));
    }));
    if (window.matchMedia && window.matchMedia("(min-width: 900px)").matches) q.focus();
  }

  App.router.register("araclar", render);
  // Kaldırılan Beceri Pratiği: eski bağlantılar tekrar sayfasına gider, cihazdaki kayıtlar durur
  App.router.alias("aktarim", "tekrar");
  App.router.alias("hata-avcisi", "tekrar");
  App.hub = { TOOLS, pins, recents, togglePin, paintSidebar, homeStripHtml, searchWords };
  window.addEventListener("da:favorites",paintSidebar);
  // Menü hazır olunca sabitlenenleri çiz; dil değişince yeniden
  setTimeout(paintSidebar, 0);
  if (App.i18n && App.i18n.onChange) App.i18n.onChange(paintSidebar);
})();
