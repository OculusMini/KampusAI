/* =========================================================
   tour.js — bölümlere ayrılmış canlı ilk kullanım rehberi

   Uygulamayı ilk kez açan kişiye gerçek sayfalar üzerinde gezinerek her
   özelliği gösterir: ilgili sayfaya geçer, öğeyi ışıkla vurgular, yanında
   kısa bir açıklama kartı çıkar. İleri/Geri/Geç, klavyede ← → ve Esc.

   Yalnızca ilk kurulumda kendiliğinden açılır (App.firstRun: daha önce hiç
   ayar yazılmamış ve veritabanı boş). Güncelleme yapan eski kullanıcılara
   gösterilmez. Ayarlar'dan istenirse yeniden izlenebilir.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const t = App.t;
  const C = () => App.data.curriculum;
  const DATA_STORES = ["exams", "chats", "schedules", "notes", "progress", "mistakes", "quizzes", "sessions", "explains"];

  /** Konu anlatımı içeriği olan ilk kazanım (9. sınıf matematik) */
  function sampleOutcome() {
    for (const g of C().grades) for (const s of g.subjects) for (const u of s.units || []) for (const k of u.outcomes || []) {
      if ((k.content && k.content.anlatim) || k.curatedContent) return C().key(g.id, s.id, u.id, k.id);
    }
    const g = C().grades[0], s = g.subjects[0], u = s.units[0], k = u.outcomes[0];
    return C().key(g.id, s.id, u.id, k.id);
  }

  function closeModals() {
    document.querySelectorAll(".modal-backdrop [data-close]").forEach((b) => { if (!b.closest(".tour")) b.click(); });
    document.querySelectorAll(".modal-backdrop").forEach((m) => m.remove());
  }

  const phone = () => matchMedia("(max-width: 860px)").matches;
  let menuGroup = null;
  /** Telefonda yazma kutusunun seçenek satırı kapalıdır: adım gelince açılır, geçince kapanır */
  function composerOptions() {
    if (phone()) document.querySelector("#composer .composer__options-toggle")?.click();
  }
  function openSettings() {
    App.modules.settings.open();
    if (phone()) document.querySelector('[data-settings-jump="setToolsSection"]')?.click();
  }

  /** Yan menüyü ve örnek bir alt sekme listesini gösterir (telefonda menü çekmecesini de açar) */
  function showMenu() {
    App.navigationLayout?.openSub("oyunlar", true);
    menuGroup = document.querySelector("#sidebar .nav-group.is-closed:has(#navSub-oyunlar)");
    menuGroup?.classList.remove("is-closed");
    if (phone()) document.getElementById("app").classList.add("is-menu-open");
    document.getElementById("navSub-oyunlar")?.scrollIntoView({ block: "center" });
  }
  function hideMenu() {
    menuGroup?.classList.add("is-closed");
    menuGroup = null;
    document.getElementById("app").classList.remove("is-menu-open");
    App.navigationLayout?.sync(App.router.current());
  }

  /* ---------------- Adımlar ---------------- */
  const STEPS = [
    { id: "welcome", center: true, route: "#/", name: true },
    { id: "menu", route: "#/", target: "#navSub-oyunlar, #sidebar nav", enter: showMenu, leave: hideMenu,
      title: ["Menü ve alt sekmeler", "Menu and sub tabs", "Menü und Unterpunkte"],
      text: ["Araçlar yan menüde gruplanır. Yanında ok olan sekmeye basınca alt sekmeleri hemen altında açılır; örneğin Oyunlar ve Düello içinde Oyunlar ile Arkadaş Düellosu bulunur. Aradığını üstteki kutuya yazarak da bulabilirsin.", "Tools are grouped in the side menu. Press a tab with an arrow and its sub tabs open right below it; Games & Duel, for example, holds Games and Friend Duel. You can also type what you need in the search box above.", "Die Werkzeuge sind im Seitenmenü gruppiert. Tippst du auf einen Punkt mit Pfeil, öffnen sich direkt darunter seine Unterpunkte; „Spiele & Duell“ enthält zum Beispiel Spiele und Freundesduell. Über das Suchfeld findest du alles auch per Namen."] },
    { id: "assistant", route: "#/", target: "#composer",
      title: ["Yapay zekâ asistanın", "Your AI assistant", "Dein KI-Assistent"],
      text: ["Takıldığın soruyu, anlamadığın konuyu ya da \"bugün ne çalışayım?\" sorusunu buraya yaz. Cevaplar adım adım ve formüllerle gelir.", "Type a question you are stuck on, a topic you do not understand, or \"what should I study today?\". Answers come step by step, with formulas.", "Schreib hier eine Aufgabe, bei der du hängst, ein Thema, das du nicht verstehst, oder „Was soll ich heute lernen?“. Die Antworten kommen Schritt für Schritt und mit Formeln."] },
    { id: "photo", route: "#/", target: '#composer [data-act="attach"]', enter: composerOptions, leave: composerOptions,
      title: ["Fotoğraftan soru çöz", "Solve from a photo", "Aufgabe per Foto lösen"],
      text: ["Kitaptaki sorunun fotoğrafını ekle; asistan okuyup çözümünü anlatır. Menüdeki Soru ve Çözüm Asistanı metni cihazında okur, kendi çözümünü de adım adım kontrol eder.", "Attach a photo of a question from your book; the assistant reads and explains it. The Question & Solution Assistant in the menu reads the text on your device and also checks your own steps.", "Füge ein Foto einer Aufgabe hinzu; der Assistent liest und erklärt sie. Der Fragen- und Lösungsassistent im Menü liest den Text auf deinem Gerät und prüft auch deine eigenen Schritte."] },
    { id: "data", route: "#/", target: '#composer [data-act="data"]', enter: composerOptions, leave: composerOptions,
      title: ["Verilerine bakarak yanıt", "Answers based on your data", "Antworten aus deinen Daten"],
      text: ["Bu düğme açıkken asistan denemelerine, programına, yanlış defterine ve konu notlarına bakarak sana özel yanıt verir.", "With this on, the assistant uses your exams, plan, mistake book and lesson notes to give you a personal answer.", "Ist diese Taste aktiv, berücksichtigt der Assistent deine Prüfungen, deinen Plan, dein Fehlerheft und deine Themennotizen."] },
    { id: "socratic", route: "#/", target: '#composer [data-act="socratic"]', enter: composerOptions, leave: composerOptions,
      title: ["Sokratik mod", "Socratic mode", "Sokratischer Modus"],
      text: ["Bu düğme açıkken asistan cevabı hemen söylemez; ipuçları ve sorularla çözümü senin bulmanı sağlar. Takılırsan \"Çözümü göster\" dersin.", "With this on, the assistant does not give the answer right away; hints and questions help you find it. Stuck? Say \"Show the solution\".", "Ist diese Taste aktiv, verrät der Assistent die Antwort nicht sofort, sondern führt dich mit Hinweisen und Fragen hin. Wenn du nicht weiterkommst, schreib „Zeig die Lösung“."] },
    { id: "stableAI", route: "#/", target: "#composer",
      title: ["Aynı modelle kesintisiz sor", "Keep asking on the same model", "Beim selben Modell bleiben"],
      text: ["Çalışan yapay zekâ modeli sonraki soruda korunur; her mesajda yeniden seçmen gerekmez. Ayarlar'dan sağlayıcı veya modeli değiştirebilir, yanıt akarken durdurabilirsin. Hız ve doğruluk garanti edilmez.", "The working AI model stays selected for the next question. You can change provider or model in Settings and stop a reply while it streams. Speed and accuracy are not guaranteed.", "Das funktionierende KI-Modell bleibt für die nächste Frage ausgewählt. In den Einstellungen wechselst du Anbieter oder Modell; eine laufende Antwort kannst du anhalten. Tempo und Richtigkeit sind nicht garantiert."] },
    { id: "answerCheck", route: "#/", target: ".cross-setting", enter: () => App.modules.aiSettings.open(), leave: closeModals,
      title: ["Denetim etiketi ve çapraz kontrol", "Check label and cross-check", "Prüfvermerk und Gegenprüfung"],
      text: ["Her yapay zekâ cevabının altında bir etiket durur: Hesap denetlendi, Düzeltildi, Denetim dışı veya Gizlendi. Çapraz kontrolü buradan açarsan yerel modelin sonucu internet modeliyle karşılaştırılır, farklıysa uyarı görürsün. İkisi de cevabın doğru olduğunu kanıtlamaz.", "Every AI answer carries a label: calculation checked, corrected, not covered or hidden. Turn on the cross-check here to compare the local model’s result with the online model and get a warning if they differ. Neither proves that an answer is right.", "Unter jeder KI-Antwort steht ein Vermerk: Rechnung geprüft, korrigiert, nicht prüfbar oder ausgeblendet. Mit der Gegenprüfung vergleichst du das Ergebnis des lokalen Modells mit dem Online-Modell und wirst bei Abweichungen gewarnt. Beides beweist nicht, dass die Antwort stimmt."] },
    { id: "aiSettings", route: "#/", target: ".ais-modes", enter: () => App.modules.aiSettings.open(), leave: closeModals,
      title: ["Yapay zekânın nerede çalışacağını seç", "Choose where AI runs", "Wähle, wo die KI läuft"],
      text: ["İnternet için model indirmezsin. Yerel kullanımda desteklenen cihaza model indirir veya aynı ağdaki bilgisayarına bağlanırsın. Otomatik, seçtiğin öncelikle başlar; başka bağlantıya geçebilir. Seçimini Kaydet ile uygula.", "Online use needs no model download. Local use needs a model on a supported device or a connection to your computer on the same network. Automatic starts with your preference and can switch connections. Apply your choice with Save.", "Online brauchst du keinen Download. Lokal lädst du ein Modell auf ein unterstütztes Gerät oder verbindest dich mit deinem Computer im selben Netz. „Automatisch“ beginnt mit deiner Wahl und kann die Verbindung wechseln. Übernimm die Auswahl mit „Speichern“."] },
    { id: "offlineModel", route: "#/", target: "#aisDownload, .ais-adv", enter: () => App.modules.aiSettings.open('device'), leave: closeModals,
      title: ["İndirme boyutu ve bellek farklıdır", "Download size and memory are different", "Downloadgröße ist nicht Speicherbedarf"],
      text: ["Hafif model daha az kaynak kullanır. Dengeli günlük çalışma içindir; güçlü model daha fazla bellek ve süre isteyebilir. Bu tercihler doğruluk garantisi değildir. Yalnız uygun cihazda ve istediğinde indirmeyi başlat.", "Lightweight uses fewer resources. Balanced suits everyday study; powerful can need more memory and time. These choices do not guarantee accuracy. Start a download only on a suitable device when you choose to.", "Das leichte Modell braucht weniger Ressourcen. „Ausgewogen“ passt für den Alltag; das starke Modell kann mehr Speicher und Zeit brauchen. Keine Stufe garantiert richtige Antworten. Starte den Download nur auf einem geeigneten Gerät."] },
    { id: "today", route: "#/bugun", target: ".guided-card",
      title: ["Bugün: yalnızca Başla'ya bas", "Today: just press Start", "Heute: einfach auf Starten tippen"],
      text: ["Zamanı gelen tekrarların, zayıf bir konun ve kısa bir test sırayla açılır. Yaklaşık 20 dakika sürer, sonunda sonucunu görürsün. Çözmediğin test çözülmüş sayılmaz.", "Due reviews, one weak topic and a short quiz open in order. It takes about 20 minutes and ends with your result. A quiz you skip is not counted as solved.", "Fällige Wiederholungen, ein schwaches Thema und ein kurzer Test öffnen sich nacheinander. Das dauert etwa 20 Minuten, am Ende siehst du dein Ergebnis. Ein übersprungener Test zählt nicht als gelöst."] },
    { id: "recommend", route: "#/bugun", target: ".upgrade180, .page",
      title: ["Günlük çalışma planı", "Daily study plan", "Täglicher Lernplan"],
      text: ["20, 40 veya 60 dakikayı seç; plan geçmiş çalışmana göre sıralanır. Bir satıra basınca ilgili sayfa açılır.", "Choose 20, 40 or 60 minutes; the plan is ordered by your past work. Press a row to open its page.", "Wähle 20, 40 oder 60 Minuten; der Plan richtet sich nach deiner bisherigen Arbeit. Ein Tipp auf eine Zeile öffnet die passende Seite."] },
    { id: "aiPlan", route: "#/program/benim", target: "#aiPlan",
      title: ["Yapay zekâyla haftalık plan", "Weekly plan with AI", "Wochenplan mit KI"],
      text: ["Çalışma saatlerini seç; yapay zekâ deneme sonuçlarındaki zayıf derslerine göre sana bir haftalık program hazırlasın.", "Choose your study hours; the AI builds a week around the weak subjects in your exam results.", "Wähle deine Lernzeiten; die KI baut eine Woche rund um die schwachen Fächer aus deinen Probeprüfungen."] },
    { id: "autoPlan", route: "#/program/benim", target: ".autoplan",
      title: ["Denemeden sonra kendiliğinden plan", "A plan after every exam", "Neuer Plan nach jeder Prüfung"],
      text: ["Yeni bir deneme girince gelecek haftanın planı en çok net kaybettiren derslere göre kurulur. Programını elle düzenlediysen üzerine yazılmaz, onayını bekler. İstersen bu karttan kapat.", "When you enter a new exam, next week is planned around the subjects that cost you most. A timetable you edited is never overwritten; the new plan waits for your approval. You can switch it off on this card.", "Trägst du eine Probeprüfung ein, wird die nächste Woche nach den Fächern mit den größten Verlusten geplant. Einen selbst bearbeiteten Plan überschreibt die App nicht, sie wartet auf deine Zustimmung. Abschalten kannst du das auf dieser Karte."] },
    { id: "remind", route: "#/program/benim", target: "#remindBtn", action: "remind",
      title: ["Ders hatırlatıcıları", "Study reminders", "Lernerinnerungen"],
      text: ["Programındaki her dersin saatinde bildirim gelsin. Bildirime dokununca Odak Sayacı o dersle açılır.", "Get a notification at the time of every study block. Tap it to open the Focus timer with that subject.", "Du bekommst zu jedem Lernblock eine Benachrichtigung. Ein Tipp darauf öffnet den Fokus-Timer mit diesem Fach."] },
    { id: "classPrep", route: "#/derse-hazirlik", target: ".page",
      title: ["Yarınki derse hazırlık", "Prepare for tomorrow", "Vorbereitung auf morgen"],
      text: ["Okul ders programını bir kez gir. Yarınki dersler için 10 dakikalık ön çalışma hazırlanır; bugün işlenen konuyu da tek dokunuşla tekrar listene eklersin.", "Enter your school timetable once. You get a 10-minute preview for tomorrow’s lessons and add today’s topic to your review list with one tap.", "Trag deinen Stundenplan einmal ein. Für die Fächer von morgen entsteht eine 10-minütige Vorbereitung, und das heutige Thema kommt mit einem Tipp auf deine Wiederholungsliste."] },
    { id: "roots", route: "#/kok", target: ".root-how, .root-map",
      title: ["Kök eksik analizi", "Root gap analysis", "Ursachen von Lücken finden"],
      text: ["Bir konuda zorlanıyorsan sorun çoğu zaman daha temel bir konudadır. Uygulama test, Bana Öğret ve çözüm sonuçlarına bakıp asıl eksiğini bulur ve ön koşul haritasında gösterir.", "When you struggle with a topic, the problem is often a more basic one. The app looks at your quizzes, Teach Me results and solution checks, finds the real gap and shows it on a prerequisite map.", "Fällt dir ein Thema schwer, fehlt oft etwas Grundlegenderes. Die App wertet Tests, „Erklär es mir“ und Lösungsprüfungen aus, findet die eigentliche Lücke und zeigt sie auf einer Karte der Voraussetzungen."] },
    { id: "topics", route: "#/konular", target: ".subj-grid",
      title: ["Konu anlatımları", "Lessons", "Themen lernen"],
      text: ["Sınıfını ve dersini seç. 9, 10 ve 11. sınıflar Türkiye Yüzyılı Maarif Modeli’ne göre düzenlidir; 12. sınıfta 2026-2027’de yürürlükte olan program izlenir. Anlatımlar internetsiz açılır.", "Choose your grade and subject. Grades 9–11 follow the Türkiye Yüzyılı Maarif Model; grade 12 follows the programme in force for 2026-2027. Lessons open offline and are written in Turkish.", "Wähle Klasse und Fach. Die Klassen 9 bis 11 folgen dem türkischen Maarif-Modell, Klasse 12 dem 2026-2027 gültigen Programm. Die Texte sind auf Türkisch und auch offline verfügbar."] },
    { id: "lesson", route: () => "#/konular/" + sampleOutcome(), target: ".lesson .lesson__section",
      title: ["Özet, anlatım, çizim ve ders kitabı", "Summary, lesson, drawings and textbook", "Zusammenfassung, Text, Zeichnung und Schulbuch"],
      text: ["Bir konu sayfasında özet, ayrıntılı anlatım, özgün çizimler, ders kitabındaki sayfa aralığı ve kendi notun bir aradadır. Anlamadığın yeri sayfadan çıkmadan yapay zekâya sorabilirsin.", "A topic page brings together the summary, the full lesson, original drawings, the textbook page range and your own note. Ask the AI about anything unclear without leaving the page.", "Eine Themenseite vereint Zusammenfassung, ausführliche Erklärung, eigene Zeichnungen, die Seiten im Schulbuch und deine Notiz. Unklare Stellen kannst du direkt auf der Seite die KI fragen."] },
    { id: "quiz", route: () => "#/konular/" + sampleOutcome(), target: ".quiz-card:not(.fey-card):not(.chk-card)",
      title: ["10 soruluk konu sonu testi", "10-question topic test", "Test mit 10 Fragen"],
      text: ["Yapay zekâ o konudan YKS tarzı 10 soru hazırlar. Yanlış ve boş bıraktıkların yanlış defterine kendiliğinden eklenir.", "The AI writes 10 YKS-style questions on the topic. Wrong and blank answers go to your mistake book automatically.", "Die KI schreibt zu dem Thema 10 Fragen im YKS-Stil. Falsche und leere Antworten landen automatisch in deinem Fehlerheft."] },
    { id: "feynman", route: "#/bana-ogret", target: "#view .panel, .page",
      title: ["Bana Öğret: konuyu sen anlat", "Teach Me: you explain the topic", "Erklär es mir: Du bist dran"],
      text: ["Konuyu kendi cümlelerinle anlat; yapay zekâ doğruluk, kapsam, açıklık ve örnek açısından puanlayıp eksiklerini gösterir.", "Explain the topic in your own words; the AI scores accuracy, coverage, clarity and examples and shows your gaps.", "Erkläre das Thema mit eigenen Worten; die KI bewertet Richtigkeit, Vollständigkeit, Klarheit und Beispiele und zeigt dir, was fehlt."] },
    { id: "pastExams", route: "#/cikmis-sorular", target: ".yks-filters, .page",
      title: ["Çıkmış YKS soruları", "Past YKS papers", "Frühere YKS-Prüfungen"],
      text: ["2018-2026 TYT, AYT ve YDT kitapçıklarını yıl ve derse göre süz, ÖSYM'nin kendi sayfasında aç ve sonucunu buraya kaydet. Kitapçıklar için internet gerekir.", "Filter the 2018–2026 TYT, AYT and YDT booklets by year and subject, open them on the ÖSYM site and save your result here. The booklets need an internet connection.", "Filtere die TYT-, AYT- und YDT-Hefte von 2018 bis 2026 nach Jahr und Fach, öffne sie auf der Seite der ÖSYM und speichere dein Ergebnis hier. Für die Hefte brauchst du Internet."] },
    { id: "written", route: "#/yazili", target: ".yz-grid, .page",
      title: ["Yazılı sınavlara hazırlan", "Prepare for written exams", "Auf schriftliche Prüfungen vorbereiten"],
      text: ["Açık uçlu yazılılardan birini çöz, sonra cevap anahtarı ve puanlama ölçütüyle kendini değerlendir. Puanın deneme sonuçlarına karışmaz.", "Work through an open-ended exam, then mark yourself with the answer key and scoring guide. The score is kept apart from your mock exams.", "Bearbeite eine Prüfung mit offenen Fragen und bewerte dich dann mit Lösung und Punkteschlüssel. Die Punkte bleiben von deinen Probeprüfungen getrennt."] },
    { id: "cards", route: "#/kartlar", target: ".cards-start, .page",
      title: ["Hap kartlarla düzenli tekrar", "Review with flashcards", "Mit Karteikarten wiederholen"],
      text: ["Deste boşsa bir konudan kart ekle. Hatırla, kartı çevir ve kendini değerlendir. Kartlar unutmaya başlamadan hemen önce yeniden karşına çıkar.", "Add a topic if the deck is empty. Recall, flip and rate yourself. Cards return just before you would forget them.", "Ist der Stapel leer, füge Karten aus einem Thema hinzu. Erinnern, umdrehen, selbst bewerten: Die Karten kommen zurück, kurz bevor du sie vergisst."] },
    { id: "reviewQueue", route: "#/tekrar", target: ".page",
      title: ["Bütün tekrarların tek listede", "One review queue", "Alle Wiederholungen in einer Liste"],
      text: ["Kartların, yanlışların, test konuların, derste işlediklerin ve düzelttiğin yapay zekâ cevapları burada toplanır; en acil olan en üsttedir.", "Cards, mistakes, quiz topics, class topics and corrected AI answers meet here, most urgent first.", "Karten, Fehler, Testthemen, Unterrichtsthemen und korrigierte KI-Antworten stehen hier zusammen, das Dringendste zuerst."] },
    { id: "mistakes", route: "#/yanlislar", target: ".mis-bar",
      title: ["Yanlış defteri", "Mistake book", "Fehlerheft"],
      text: ["Yanlışların aralıklı tekrarla (1-3-7-16 gün) karşına çıkar. Hata türü analizi en sık hatanı (işlem, kavram, dikkat…) gösterir; \"Benzer soru üret\" ile yeni sorular alırsın.", "Questions you got wrong come back with spaced repetition (1-3-7-16 days). The mistake-type analysis shows your most common error; \"Similar questions\" gives you new ones.", "Falsche Aufgaben kommen nach 1, 3, 7 und 16 Tagen zurück. Die Analyse zeigt deine häufigste Fehlerart (Rechnung, Verständnis, Flüchtigkeit …); „Ähnliche Fragen“ liefert neue Aufgaben."] },
    { id: "solutionCheck", route: "#/kontrol", target: ".page",
      title: ["Kendi çözümünü kontrol et", "Check your own solution", "Eigene Lösung prüfen"],
      text: ["Çözümünü yaz, çiz veya fotoğrafını ekle. Yapay zekâ çözümü vermek yerine hangi adımda hata yaptığını gösterir; geri bildirimi kaynakla karşılaştır.", "Type, draw or photograph your solution. Instead of solving it, the AI shows the step where you went wrong; compare its feedback with a source.", "Schreib, zeichne oder fotografiere deine Lösung. Die KI zeigt dir den fehlerhaften Schritt, statt die Aufgabe zu lösen; vergleiche die Rückmeldung mit einer Quelle."] },
    { id: "diagnosticTeacher", route: "#/tani-ogretmen", target: ".classroom-page",
      title: ["Hatanın hangi adımda olduğunu bul", "Find the step behind an error", "Den fehlerhaften Schritt finden"],
      text: ["Net kuvvet, mol veya birim sorusunda takıldığında kısa ara sorularla ilerle. Tam çözümden önce kavram, işlem ve birim adımları ayrılır. Sonuç bir tahmindir, kesin tanı değildir.", "Stuck on a force, mole or unit question? Short follow-up questions separate the concept, the arithmetic and the units before the full solution. The result is a hypothesis, not a diagnosis.", "Hängst du bei Kraft, Mol oder Einheiten, trennen kurze Zwischenfragen Begriff, Rechnung und Einheit, bevor die ganze Lösung kommt. Das Ergebnis ist eine Vermutung, keine Diagnose."] },
    { id: "labs", route: "#/bilim-lab", target: ".page",
      title: ["Deney yaparak keşfet", "Explore through experiments", "Mit Experimenten entdecken"],
      text: ["Sanal deneylerden birini aç: tahminini yaz, değişkeni değiştir, sonucu gözle ve notlarını indir. İstersen Serbest kullanımı seç.", "Open a virtual experiment: predict, change a variable, observe and download your notes, or choose Free exploration.", "Öffne ein virtuelles Experiment: vorhersagen, eine Größe ändern, beobachten und Notizen herunterladen, oder frei ausprobieren."] },
    { id: "virtualPH", route: "#/bilim-lab/deneyler/ph", target: ".ph-sim-controls",
      title: ["17 çözeltiyle sanal pH", "Virtual pH with 17 solutions", "Virtueller pH-Wert mit 17 Lösungen"],
      text: ["Asit, baz veya nötr çözeltini seç, miktarı belirleyip ekle. Su ekleyerek seyrelt, karıştır ve kaydı indir. Kamera gerekmez; sonuç ideal 25 °C simülasyonudur, gerçek ölçüm değildir.", "Choose an acid, base or neutral solution, then pour a selected amount. Dilute, mix and export the trial. No camera is needed; this is an ideal 25 °C simulation, not a real measurement.", "Wähle eine saure, basische oder neutrale Lösung und gib eine Menge dazu. Verdünne, mische und exportiere den Versuch. Eine Kamera brauchst du nicht; es ist eine ideale Simulation bei 25 °C, keine echte Messung."] },
    { id: "ecosystem", route: "#/bilim-lab/deneyler/ekosistem", target: ".page",
      title: ["Ekosistem dengesini keşfet", "Explore ecosystem balance", "Das Gleichgewicht im Ökosystem"],
      text: ["Sanal kavanozu başlat, canlıları veya mevsimleri değiştir ve nüfus eğrilerini izle. Sonuçlar eğitim modeline aittir; gerçek bir ekosistemin tahmini değildir.", "Start the virtual jar, change populations or seasons and watch the curves. Results belong to an educational model, not a real ecosystem forecast.", "Starte das virtuelle Glas, ändere Lebewesen oder Jahreszeiten und beobachte die Kurven. Die Ergebnisse gehören zu einem Lernmodell und sagen kein echtes Ökosystem voraus."] },
    { id: "models", route: "#/modeller", target: ".page",
      title: ["3B modeller", "3D models", "3D-Modelle"],
      text: ["Hücre, atom veya güneş sistemi gibi modelleri döndür, etiketleri incele. El takibi cihaz desteğine bağlıdır.", "Rotate models such as cells, atoms and the solar system. Hand tracking depends on device support.", "Drehe Modelle wie Zelle, Atom oder Sonnensystem und sieh dir die Beschriftungen an. Die Handsteuerung hängt vom Gerät ab."] },
    { id: "globe", route: "#/kure", target: ".page",
      title: ["Dünyayı katmanlarla incele", "Explore the globe in layers", "Die Erde in Ebenen"],
      text: ["Küreyi döndür; iklim, levha ve saat dilimi gibi katmanları aç. Küre, atlas ve zaman çizelgesi yan menüde Dünya ve Tarih altındadır.", "Rotate the globe and open layers such as climate, plates and time zones. The globe, atlas and timeline sit under World & History in the side menu.", "Drehe den Globus und öffne Ebenen wie Klima, Platten und Zeitzonen. Globus, Atlas und Zeitleiste findest du im Seitenmenü unter „Welt & Geschichte“."] },
    { id: "atlas", route: "#/atlas", target: ".page",
      title: ["Haritayla öğren", "Learn with maps", "Mit Karten lernen"],
      text: ["Türkiye ve dünya haritasında keşif yap. Sonra kısa sınamayla konumları ve bilgileri hatırlayıp hatırlamadığını kontrol et.", "Explore the maps of Türkiye and the world, then test your recall of places and facts.", "Erkunde die Karten der Türkei und der Welt und prüfe dann mit einem kurzen Quiz, was du behalten hast."] },
    { id: "timeline", route: "#/zaman", target: ".page",
      title: ["Tarih zaman çizelgesi", "History timeline", "Zeitleiste der Geschichte"],
      text: ["Bir dönemi ve olayı seç; zamanı, yeri ve bağlantıları birlikte incele. Sorularla kendini sına.", "Choose a period and event; explore dates, places and connections, then test yourself.", "Wähle Epoche und Ereignis, sieh dir Zeit, Ort und Zusammenhänge an und teste dich mit Fragen."] },
    { id: "calculationTools", route: "#/hesaplar", target: ".workspace-overview",
      title: ["Hesaplar ve Araçlar", "Calculations & Tools", "Berechnungen & Werkzeuge"],
      text: ["Birim dönüştür, fonksiyon çiz, mol ve çözelti hesabı yap veya ölçümleri incele. İlgili konu anlatımlarında Bu konuda hesapla paneli de bulunur. Araçlar cihazda çalışır; varsayımları ve birimleri kontrol et.", "Convert units, plot functions, calculate moles and solutions or analyse readings. Relevant lessons also offer an inline calculation panel. Tools run locally; check assumptions and units.", "Rechne Einheiten um, zeichne Funktionen, berechne Mol und Lösungen oder werte Messungen aus. Passende Themen haben auch ein eigenes Rechenfeld. Alles läuft auf dem Gerät; prüfe Annahmen und Einheiten."] },
    { id: "formulas", route: "#/formuller", target: ".page",
      title: ["Formül defteri", "Formula notebook", "Formelheft"],
      text: ["Formülü ara; yalnız eşitliğini değil, ne zaman kullanılacağını da oku. İlgili konuya tek dokunuşla geç.", "Find a formula and read when to use it. Open its lesson with one tap.", "Suche eine Formel und lies auch, wann du sie verwendest. Mit einem Tipp öffnest du das passende Thema."] },
    { id: "video", route: "#/video", target: ".page",
      title: ["Videodan çalışma", "Study from a video", "Mit Videos lernen"],
      text: ["Ders videosunu veya altyazı metnini ekle; özet, bölümler, kartlar ve test hazırlansın. Üretilen notları videoyla karşılaştır.", "Add a lesson video or its transcript to get a summary, chapters, cards and a quiz. Compare the generated notes with the video.", "Füge ein Lernvideo oder seinen Text hinzu und erhalte Zusammenfassung, Abschnitte, Karten und Test. Vergleiche die Notizen mit dem Video."] },
    { id: "podcast", route: "#/podcast", target: ".page",
      title: ["Dinleyerek tekrar", "Audio revision", "Hörend wiederholen"],
      text: ["Bir konuyu iki kişilik sohbete dönüştür. Yolda dinle, arada gelen sorularla kendini yokla.", "Turn a topic into a conversation between two speakers. Listen on the go and answer the questions in between.", "Mach aus einem Thema ein Gespräch zu zweit. Hör unterwegs zu und beantworte die Fragen zwischendurch."] },
    { id: "speaking", route: "#/konusma", target: ".page",
      title: ["Dil ve konuşma pratiği", "Language and speaking practice", "Sprache und Sprechen üben"],
      text: ["İngilizce konuşma pratiği yap; kelime, gramer ve diyalog alıştırmalarını İngilizce veya Almanca çalış. Mikrofon ve ses hizmeti cihazına bağlıdır, istersen yazarak katıl.", "Practise speaking English, and train vocabulary, grammar and dialogues in English or German. Microphone and speech depend on your device; you can also type.", "Übe Englisch sprechen und trainiere Wortschatz, Grammatik und Dialoge auf Englisch oder Deutsch. Mikrofon und Sprachausgabe hängen vom Gerät ab; du kannst auch schreiben."] },
    { id: "oralPractice", route: "#/sozlu-prova", target: ".sw-page",
      title: ["Sözlü sınav provası", "Oral exam practice", "Mündliche Prüfung üben"],
      text: ["Kendi kaynağından sorular hazırla. Sesle veya yazıyla yanıtla, ölçütlere göre geri bildirim al. Prova puanı resmî not değildir.", "Prepare questions from your own source. Answer by voice or text and get feedback against criteria. Practice scores are not official grades.", "Erstelle Fragen aus deiner eigenen Quelle. Antworte sprechend oder schreibend und erhalte Rückmeldung nach Kriterien. Die Punkte sind keine offizielle Note."] },
    { id: "concepts", route: "#/kavram", target: ".page",
      title: ["Kavramla konuş", "Talk to a concept", "Mit einem Begriff sprechen"],
      text: ["Kavramı seç ve merak ettiğin soruyu sor. Canlandırma öğrenmeyi destekleyen bir anlatım aracıdır; yanıtları doğrulamayı sürdür.", "Choose a concept and ask a question. The character is an explanation aid; keep checking its answers.", "Wähle einen Begriff und stell ihm deine Frage. Die Figur ist eine Erklärhilfe; prüfe ihre Antworten weiterhin."] },
    { id: "games", route: "#/oyunlar", target: ".page",
      title: ["Oyunlarla pekiştir", "Practise with games", "Mit Spielen üben"],
      text: ["Dersine uygun kısa bir oyun seç. Oyundan sonra konunun sorularını çözerek öğrendiğini kontrol et.", "Pick a short game for your subject. Then solve questions on the topic to check what you learned.", "Wähle ein kurzes Spiel zu deinem Fach. Prüfe danach mit Aufgaben, was du gelernt hast."] },
    { id: "duel", route: "#/duello", target: ".du-acts, .page",
      title: ["Arkadaşınla düello", "Duel a friend", "Duell mit einem Freund"],
      text: ["İki telefon QR koduyla eşleşir, aynı soruları aynı anda çözersiniz. İnternet gerekmez; kaçırdığın sorular tekrar listene eklenir.", "Two phones pair with a QR code and you both solve the same questions at once. No internet is needed; questions you miss go to your review list.", "Zwei Handys verbinden sich per QR-Code, und ihr löst dieselben Aufgaben gleichzeitig. Internet braucht ihr nicht; verpasste Fragen landen auf deiner Wiederholungsliste."] },
    { id: "exams", route: "#/denemeler", target: 'a[href^="#/denemeler/yeni"]',
      title: ["Deneme takibi", "Exam tracker", "Probeprüfungen verfolgen"],
      text: ["TYT, AYT ve YDT denemelerinin doğru ve yanlışlarını gir; netlerin, ders ders gelişimin ve grafiklerin kendiliğinden hesaplanır.", "Enter the right and wrong answers of your TYT, AYT and YDT mock exams; nets, progress per subject and charts are calculated for you.", "Trag richtige und falsche Antworten deiner TYT-, AYT- und YDT-Probeprüfungen ein; Netto-Punkte, Fortschritt je Fach und Diagramme werden berechnet."] },
    { id: "goals", route: "#/denemeler", target: ".goal-card",
      title: ["Hedef netler", "Target nets", "Netto-Ziele"],
      text: ["Hedef netini yaz; son denemelerinle karşılaştırılır ve haftada kaç net artırman gerektiği hesaplanır.", "Set a target net; it is compared with your recent exams and you see how many nets a week you need to gain.", "Leg ein Netto-Ziel fest; es wird mit deinen letzten Prüfungen verglichen, und du siehst, wie viele Netto-Punkte pro Woche fehlen."] },
    { id: "coach", route: "#/deneme-kocu", target: ".dk-start, .page",
      title: ["Deneme Turlama Koçu", "Round coach", "Rundencoach"],
      text: ["Denemeyi kâğıtta çöz, cevaplarını burada işaretle. Bitince zamanı nerede kaybettiğini, kişisel turlama sınırlarını ve ikinci turun sana ne kazandırdığını görürsün.", "Solve the exam on paper and mark your answers here. At the end you see where time was lost, your personal limits per question and what the second round gained you.", "Löse die Prüfung auf Papier und markiere hier deine Antworten. Am Ende siehst du, wo Zeit verloren ging, deine persönlichen Zeitgrenzen und was die zweite Runde gebracht hat."] },
    { id: "miniExam", route: "#/simulasyon", target: ".sim-setup, .page",
      title: ["Süreli mini deneme", "Timed mini exam", "Kurze Prüfung mit Zeitlimit"],
      text: ["Zayıf ve unutmaya başladığın konulardan yapay zekâ kısa bir deneme hazırlar. ÖSYM soruları kullanılmaz.", "The AI prepares a short exam from topics that are weak or fading. ÖSYM questions are not used.", "Die KI erstellt eine kurze Prüfung aus schwachen und verblassenden Themen. ÖSYM-Aufgaben werden nicht verwendet."] },
    { id: "target", route: "#/puan", target: ".page",
      title: ["Puanım ve Bölümler", "Score & Programmes", "Punkte & Studiengänge"],
      text: ["Netlerinden tahmini puanını gör, listeden bölümünü seç ve hangi derste kaç net gerektiğine bak. Taban puanların kaynağı ve yılı ekranda yazar.", "See an estimated score from your nets, choose a programme from the list and check how many nets each subject still needs. The source and year of the minimum scores are shown.", "Sieh deine geschätzte Punktzahl, wähle einen Studiengang aus der Liste und prüfe, wie viele Netto-Punkte je Fach fehlen. Quelle und Jahr der Mindestpunkte stehen dabei."] },
    { id: "careers", route: "#/hedefim", target: ".page",
      title: ["İlgilerim ve Meslekler", "Interests & Careers", "Interessen & Berufe"],
      text: ["Kısa ilgi envanterini yanıtla, meslekleri ve ilgili bölümleri incele. Sonuç bir yönlendirme önerisidir, yetenek testi değildir.", "Answer the short interest inventory and explore careers and matching programmes. The result is guidance, not an aptitude test.", "Beantworte den kurzen Interessentest und erkunde Berufe und passende Studiengänge. Das Ergebnis ist eine Orientierung, kein Eignungstest."] },
    { id: "focus", route: "#/odak", target: ".focus__ring",
      title: ["Odak sayacı ve odak kilidi", "Focus timer and focus lock", "Fokus-Timer und Fokussperre"],
      text: ["25 dakika odaklan, 5 dakika mola ver. Kilidi açarsan oturum boyunca yalnız ders araçları ya da yalnız bu sayfa açılır. Hangi derse ne kadar çalıştığın haftalık olarak tutulur.", "Focus for 25 minutes, rest for 5. With the lock on, only study tools or only this page can open during a session. Time per subject is tracked weekly.", "25 Minuten konzentriert, 5 Minuten Pause. Mit der Sperre öffnen sich während der Sitzung nur Lernwerkzeuge oder nur diese Seite. Die Zeit je Fach wird wöchentlich erfasst."] },
    { id: "report", route: "#/gelisimim", target: ".joined-part, .page",
      title: ["Gelişimim: haftanın özeti", "My Progress: the week at a glance", "Mein Fortschritt: die Woche im Überblick"],
      text: ["Haftalık süre, test ve konu özetin ile üstbiliş karnen aynı sayfadadır. Eminlik göstergeleri öğrenme işaretidir, teşhis değildir.", "Weekly time, quizzes and topics share one page with your metacognition report. Confidence indicators are learning signals, not diagnoses.", "Lernzeit, Tests und Themen der Woche stehen zusammen mit deinem Metakognitionsbericht auf einer Seite. Die Angaben zur Sicherheit sind Lernhinweise, keine Diagnosen."] },
    { id: "map", route: "#/harita", target: ".page",
      title: ["Öğrenme haritam", "My learning map", "Meine Lernkarte"],
      text: ["Her konu testlerine, anlatımlarına ve yanlışlarına göre renklenir. Hangi konunun güçlü, hangisinin zayıf olduğunu tek bakışta gör.", "Every topic is coloured by your quizzes, explanations and mistakes, so you see strong and weak topics at a glance.", "Jedes Thema wird nach deinen Tests, Erklärungen und Fehlern eingefärbt. So siehst du starke und schwache Themen auf einen Blick."] },
    { id: "crossSubject", route: "#/dersler-arasi-hatalar", target: ".page",
      title: ["Dersler arası hatalar", "Mistakes across subjects", "Fehler in mehreren Fächern"],
      text: ["Matematikteki oran hatan fizikte de karşına çıkıyor mu? En az iki derste görülen ortak beceriler burada; iki kısa soruyla kontrol et.", "Does your ratio mistake in maths also show up in physics? Skills that appear in at least two subjects are listed here; check them with two short questions.", "Taucht dein Verhältnisfehler aus Mathe auch in Physik auf? Hier stehen Fähigkeiten, die in mindestens zwei Fächern fehlen; prüfe sie mit zwei kurzen Fragen."] },
    { id: "evidence", route: "#/ogrenme-kaniti", target: ".evidence-page",
      title: ["Öğrenme kanıtlarım", "My learning evidence", "Meine Lernnachweise"],
      text: ["İpucusuz başarını, en az bir hafta sonra yeni soruyla yaptığın kontrolleri ve tekrar eden hatalarını gerçek kayıtlarından izle.", "Follow your success without hints, checks with new questions after at least a week, and recurring mistakes, all from real records.", "Verfolge deinen Erfolg ohne Hinweise, Kontrollen mit neuen Aufgaben nach mindestens einer Woche und wiederkehrende Fehler, alles aus echten Einträgen."] },
    { id: "method", route: "#/calisma-yontemim", target: ".method-page",
      title: ["Sana uyan çalışma yöntemi", "The study method that suits you", "Die passende Lernmethode"],
      text: ["Benzer sorularla iki çalışma sırasını dene, bir hafta sonra ipucusuz yeni sorular çöz ve sonuçlarını karşılaştır.", "Try two study orders on similar questions, solve new ones without hints a week later and compare the results.", "Probiere zwei Reihenfolgen mit ähnlichen Aufgaben aus, löse eine Woche später neue ohne Hinweise und vergleiche die Ergebnisse."] },
    { id: "classes", route: "#/siniflarim", target: ".module-scope, .page",
      title: ["Sınıflarım", "My classes", "Meine Klassen"],
      text: ["Öğretmeninin davet bağlantısıyla sınıfa katıl. Duyuru ve ödevleri görmek için internet gerekir.", "Join a class with your teacher’s invitation link. You need internet to see announcements and assignments.", "Tritt mit dem Einladungslink deiner Lehrkraft einer Klasse bei. Für Mitteilungen und Aufgaben brauchst du Internet."] },
    { id: "homework", route: "#/odevlerim", target: ".module-scope, .page",
      title: ["Ödevlerim", "My assignments", "Meine Aufgaben"],
      text: ["Öğretmeninin verdiği ödevleri sınıfa göre süz, çöz ve teslim et.", "Filter the assignments from your teacher by class, solve them and hand them in.", "Filtere die Aufgaben deiner Lehrkraft nach Klasse, löse sie und gib sie ab."] },
    { id: "teacherMode", route: "#/ogretmen-modu", target: ".teacher-mode",
      title: ["Öğretmen misin?", "Are you a teacher?", "Bist du Lehrkraft?"],
      text: ["Öğretmen modu başvuru ve onayla açılır. Sınıf, ödev, QR ile ödev aktarımı ve cevap denetleme araçları yalnız onaylı öğretmen hesabında görünür.", "Teacher mode opens after an application and approval. Classes, assignments, QR transfer and answer auditing appear only in an approved teacher account.", "Der Lehrermodus wird nach Antrag und Freigabe geöffnet. Klassen, Aufgaben, QR-Übertragung und Antwortprüfung erscheinen nur in einem freigegebenen Lehrkonto."] },
    { id: "discover", route: "#/araclar", target: "#hubQ",
      title: ["Aradığın özelliği hemen bul", "Find any feature", "Jede Funktion schnell finden"],
      text: ["Bir kategori seç veya ada ve amaca göre ara. Yıldıza basınca araç yan menüde Favorilerim altına eklenir. Her ekranın üstündeki \"Bu ekranı nasıl kullanırım?\" kısa bir açıklama açar.", "Choose a category or search by name or purpose. The star adds a tool to your favourites in the side menu. \"How do I use this screen?\" at the top of each page opens a short explanation.", "Wähle eine Kategorie oder suche nach Name und Zweck. Der Stern legt ein Werkzeug zu den Favoriten im Seitenmenü. Oben auf jeder Seite findest du eine kurze Anleitung."] },
    { id: "sync", route: "#/", target: "#setSync, #setAi", enter: openSettings, leave: closeModals,
      title: ["Cihazlar arası eşitleme", "Sync across devices", "Zwischen Geräten synchronisieren"],
      text: ["Ayarlar'dan eşitlemeyi aç; telefonun, tabletin ve bilgisayarın aynı verilerle çalışsın. Eşitleme isteğe bağlıdır, hatırlatıcılar ve bu tanıtım da buradadır.", "Turn on sync in Settings so your phone, tablet and computer share the same data. Sync is optional; reminders and this tour are here too.", "Schalte in den Einstellungen die Synchronisierung ein, damit Handy, Tablet und Computer dieselben Daten nutzen. Sie ist freiwillig; Erinnerungen und diese Tour findest du ebenfalls hier."] },
    { id: "a11y", route: "#/", target: "#a11yBtn, #setA11y", enter: () => { if (phone()) openSettings(); }, leave: closeModals,
      title: ["Erişilebilirlik ve dil", "Accessibility and language", "Barrierefreiheit und Sprache"],
      text: ["Büyük yazı, disleksi dostu yazı tipi, geniş satır aralığı, okuma cetveli ve sesli okuma burada. Uygulama Türkçe, İngilizce ve Almanca kullanılabilir.", "Larger text, a dyslexia-friendly font, wider spacing, a reading ruler and read-aloud are here. The app is available in Turkish, English and German.", "Größere Schrift, eine Schrift bei Legasthenie, mehr Zeilenabstand, Leselineal und Vorlesen findest du hier. Die App gibt es auf Türkisch, Englisch und Deutsch."] },
    { id: "backup", route: "#/rehber", target: ".page",
      title: ["Verilerini koru ve geri dön", "Protect your data and return", "Daten sichern und zurückkehren"],
      text: ["Çalışmaların bu cihazda durur; Ayarlar'dan yedek al. Bu turun istediğin bölümünü Kullanım Rehberi'nden yeniden açabilir, örnek öğrenciyle dolu ekranları inceleyebilirsin.", "Your work stays on this device; back it up from Settings. Reopen any part of this tour from the User Guide, or explore filled-in screens with the sample student.", "Deine Arbeit bleibt auf diesem Gerät; sichere sie in den Einstellungen. Jeden Teil dieser Tour öffnest du in der Anleitung erneut, und mit dem Beispielprofil siehst du ausgefüllte Seiten."] },
    { id: "done", center: true, route: "#/" }
  ];
  const SECTIONS = [
    ["welcome", ["Başlangıç ve yapay zekâ", "Getting started and AI", "Einstieg und KI"], ["Menü, soru sorma, fotoğraf, cevap denetimi ve model seçimi.", "Menu, questions, photos, answer checks and model choice.", "Menü, Fragen, Fotos, Antwortprüfung und Modellwahl."]],
    ["today", ["Çalışmanı planla", "Plan your study", "Lernen planen"], ["Başla akışı, haftalık plan, derse hazırlık ve kök eksikler.", "The Start session, weekly plan, class preparation and root gaps.", "Startsitzung, Wochenplan, Unterrichtsvorbereitung und Lücken."]],
    ["topics", ["Konuyu öğren", "Learn a topic", "Ein Thema lernen"], ["Konu anlatımı, test, Bana Öğret, çıkmış sorular ve yazılılar.", "Lessons, quizzes, Teach Me, past papers and written exams.", "Themen, Tests, „Erklär es mir“, frühere und schriftliche Prüfungen."]],
    ["cards", ["Tekrar et, hatanı bul", "Review and find mistakes", "Wiederholen und Fehler finden"], ["Kartlar, tekrar sırası, yanlış defteri ve çözüm kontrolü.", "Cards, review queue, mistake book and solution checks.", "Karten, Wiederholungen, Fehlerheft und Lösungsprüfung."]],
    ["labs", ["Keşfet ve deney yap", "Explore and experiment", "Entdecken und experimentieren"], ["Laboratuvar, modeller, haritalar, ses, video, oyun ve düello.", "Labs, models, maps, audio, video, games and duels.", "Labor, Modelle, Karten, Audio, Video, Spiele und Duell."]],
    ["exams", ["Gelişimini izle", "Track progress", "Fortschritt verfolgen"], ["Denemeler, Turlama Koçu, hedef bölüm, odak ve çalışma yöntemi.", "Exams, round coach, target programme, focus and study method.", "Prüfungen, Rundencoach, Zielstudiengang, Fokus und Lernmethode."]],
    ["classes", ["Sınıf ve öğretmen", "Class and teacher", "Klasse und Lehrkraft"], ["Sınıfa katılma, ödevler ve öğretmen modu.", "Joining a class, assignments and teacher mode.", "Klasse beitreten, Aufgaben und Lehrermodus."]],
    ["discover", ["Kısayollar ve güvenli kullanım", "Shortcuts and safe use", "Schnellzugriff und sichere Nutzung"], ["Arama, eşitleme, erişilebilirlik ve yedekleme.", "Search, sync, accessibility and backups.", "Suche, Synchronisierung, Barrierefreiheit und Sicherung."]]
  ].map(([id, title, desc]) => ({ step: STEPS.findIndex((s) => s.id === id), title, desc }));
  const T = (pair) => (App.i18n && App.i18n.pick ? App.i18n.pick(pair[0],pair[1],pair[2]) : (pair[App.i18n.lang === "en" ? 1 : 0]));

  let el = null, idx = 0, raf = 0, active = false, token = 0, curTarget = null, lastRect = "";

  const visible = (n) => !!(n && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden");

  function find(sel) {
    const list = sel.split(",").map((s) => s.trim());
    for (const s of list) {
      const n = Array.from(document.querySelectorAll(s)).find((x) => visible(x) && !x.closest(".tour"));
      if (n) return n;
    }
    return null;
  }

  function waitFor(sel, ms) {
    return new Promise((resolve) => {
      const start = Date.now();
      (function poll() {
        const n = find(sel);
        if (n || Date.now() - start > ms) return resolve(n);
        setTimeout(poll, 80);
      })();
    });
  }

  /** Hedefi kendi kaydırma alanında ortala (sayfanın tamamını kaydırmadan) */
  function reveal(target) {
    const sc = target.closest("#view, .modal, .modal__body");
    if (!sc || sc.scrollHeight <= sc.clientHeight) return;
    const r = target.getBoundingClientRect(), b = sc.getBoundingClientRect();
    const want = sc.scrollTop + (r.top - b.top) - Math.max(16, (b.height - r.height) / 2);
    sc.scrollTo({ top: Math.max(0, want), behavior: "smooth" });
  }

  /** Kaydırma bitene kadar bekle (hedefin konumu ~150 ms değişmeyince; en çok 1,5 sn) */
  function settle(target) {
    return new Promise((resolve) => {
      const start = Date.now();
      let last = "", since = Date.now(), frame = null, finished = false;
      const done = () => { if (finished) return; finished = true; clearTimeout(deadline); if (frame !== null) cancelAnimationFrame(frame); resolve(); };
      // rAF can pause in a hidden WebView/tab. The deadline must run independently.
      const deadline = setTimeout(done, 1500);
      (function poll() {
        if (finished) return;
        const r = target.getBoundingClientRect();
        const k = Math.round(r.top) + "," + Math.round(r.left);
        if (k !== last) { last = k; since = Date.now(); }
        if (Date.now() - since > 150 || Date.now() - start > 1500) return done();
        frame = requestAnimationFrame(poll);
      })();
    });
  }

  function build() {
    el = document.createElement("div");
    el.className = "tour";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML =
      '<div class="tour__shade"></div>' +
      '<div class="tour__spot" hidden></div>' +
      '<div class="tour__card" role="document">' +
        '<div class="tour__top"><span class="tour__count"></span><button class="tour__skip" type="button" data-tour="skip"></button></div>' +
        '<div class="tour__progress"><span></span></div>' +
        '<div class="tour__jump"><label for="tourSection">' + T(["İstediğin bölüme geç", "Jump to a section", "Zu einem Abschnitt springen"]) + '</label><select class="select" id="tourSection">' + SECTIONS.map((s) => '<option value="' + s.step + '">' + esc(T(s.title)) + '</option>').join("") + '</select></div>' +
        '<div class="tour__body"></div>' +
        '<div class="tour__nav"><button class="btn btn--ghost btn--sm" type="button" data-tour="back"></button>' +
          '<button class="btn btn--primary btn--sm" type="button" data-tour="next"></button></div>' +
      "</div>";
    document.body.appendChild(el);
    el.setAttribute("aria-label", T(["KampüsAI tanıtım turu", "KampüsAI guided tour"]));
    el.querySelector('#tourSection').addEventListener('change', (e) => go(Number(e.target.value)));
    el.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey, true);
  }

  function onKey(e) {
    if (!active) return;
    if (e.key === "Tab") {
      const focusable = Array.from(el.querySelectorAll('button:not(:disabled),input,select,a[href]')).filter(visible);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      return;
    }
    const typing = e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.closest(".tour");
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(true); }
    else if (e.key === "ArrowRight" && !typing) { e.preventDefault(); go(idx + 1); }
    else if (e.key === "ArrowLeft" && !typing) { e.preventDefault(); go(idx - 1); }
    else if (e.key === "Enter" && typing && e.target.tagName !== "SELECT") { e.preventDefault(); go(idx + 1); }
  }

  async function onClick(e) {
    const b = e.target.closest("[data-tour]");
    if (!b) return;
    const a = b.dataset.tour;
    if (a === "next") go(idx + 1);
    else if (a === "back") go(idx - 1);
    else if (a === "skip") finish(true);
    else if (a === "remind") {
      b.disabled = true;
      const r = await App.reminders.enable();
      b.textContent = r.ok ? t("tour.remindOn") : r.permission === "unsupported" ? t("rem.unsupported") : t("tour.remindDenied");
      b.classList.toggle("is-done", r.ok);
      if (!r.ok) b.disabled = false;
    }
  }

  function saveName() {
    const inp = el && el.querySelector("#tourName");
    if (!inp) return;
    const v = inp.value.trim();
    if (v !== App.prefs.get("userName", "")) { App.prefs.set("userName", v); App.applyProfile(); }
  }

  async function go(n) {
    if (!active) return;
    if (n >= STEPS.length) return finish(false);
    if (n < 0) return;
    const prev = STEPS[idx];
    if (prev && prev.name) saveName();
    if (prev && prev.leave && n !== idx) prev.leave();
    idx = n;
    const my = ++token;
    const s = STEPS[idx];
    App.prefs.set("tourStep", idx);

    // Telefonda açık menüyü kapat
    const app = document.getElementById("app");
    if (app) app.classList.remove("is-menu-open");
    const scrim = document.getElementById("scrim");
    if (scrim) scrim.hidden = true;

    paintCard(s, true);
    const route = typeof s.route === "function" ? s.route() : s.route;
    if (route && location.hash !== route && !(route === "#/" && (location.hash === "" || location.hash === "#"))) {
      closeModals();
      // Sayfa çizilmeden aranan hedef eski sayfada bulunur ve vurgu kaybolur
      const drawn = new Promise((resolve) => { const end = () => { clearTimeout(timer); window.removeEventListener("da:route", end); resolve(); }, timer = setTimeout(end, 8000); window.addEventListener("da:route", end); });
      location.hash = route;
      await drawn;
      if (my !== token) return;
    }
    if (s.enter) { await new Promise((r) => setTimeout(r, 250)); if (my !== token) return; s.enter(); }

    let target = null;
    if (s.target) {
      target = await waitFor(s.target, 3500);
      if (my !== token) return;
      if (target) {
        reveal(target);
        await settle(target);
        if (my !== token) return;
      }
    }
    curTarget = target;
    lostAt = 0; reveals = 0;
    lastRect = "";
    paintCard(s, false);
  }

  function paintCard(s, loading) {
    const card = el.querySelector(".tour__card");
    const n = STEPS.length;
    el.querySelector(".tour__count").textContent = t("tour.count", { n: idx + 1, total: n });
    const section = SECTIONS.slice().reverse().find((g) => idx >= g.step);
    el.querySelector('#tourSection').value = String(section ? section.step : 0);
    el.querySelector(".tour__progress span").style.width = ((idx + 1) / n * 100).toFixed(1) + "%";
    const skip = el.querySelector('[data-tour="skip"]');
    skip.textContent = t("tour.skip");
    skip.hidden = idx === n - 1;
    const back = el.querySelector('[data-tour="back"]');
    back.textContent = t("tour.back");
    back.hidden = idx === 0;
    el.querySelector('[data-tour="next"]').textContent = idx === 0 ? t("tour.start") : idx === n - 1 ? t("tour.finish") : t("tour.next");
    if (loading && !s.center) { card.classList.add("is-moving"); return; }
    card.classList.remove("is-moving");
    const body = el.querySelector(".tour__body");
    let extra = "";
    if (s.name) {
      extra = '<label class="field tour__field"><span class="field__label">' + esc(t("tour.nameLabel")) + '</span><input class="input" id="tourName" maxlength="40" autocomplete="given-name" placeholder="' + esc(t("set.namePh")) + '" value="' + esc(App.prefs.get("userName", "")) + '"></label>';
    }
    if (s.action === "remind") {
      const on = App.reminders && App.reminders.config().on;
      extra = '<button class="btn btn--sm tour__action' + (on ? " is-done" : "") + '" type="button" data-tour="remind"' + (on ? " disabled" : "") + ">" + App.icon("bell") + esc(on ? t("tour.remindOn") : t("tour.remindBtn")) + "</button>";
    }
    const name = (App.prefs.get("userName", "") || "").split(" ")[0];
    body.innerHTML =
      (s.center ? '<div class="tour__logo" aria-hidden="true">' + App.icon("logo") + "</div>" : "") +
      "<h2>" + esc(s.title ? T(s.title) : t("tour." + s.id + ".title", { name: name ? ", " + name : "" })) + "</h2>" +
      "<p>" + esc(s.text ? T(s.text) : t("tour." + s.id + ".text")) + "</p>" + extra + (s.id === 'welcome' ? '<span class="tour__tip">' + esc(T(["Tur bölümlere ayrılır. İstediğin bölüme geçebilir, Esc veya Geç ile çıkıp Kullanım Rehberi'nden yeniden açabilirsin.", "Jump between sections, or exit with Esc / Skip and reopen the tour from the User Guide."])) + '</span>' : '');
    App.hydrateIcons(body);
    el.classList.toggle("is-center", !!s.center || !curTarget);
    if (s.name) setTimeout(() => { const i = el.querySelector("#tourName"); if (i && !App.platform.mobile) i.focus(); }, 60);
    else el.querySelector('[data-tour="next"]').focus({ preventScroll: true });
    layout(true);
  }

  /* Vurgu ve kartı hedefin yanına yerleştir (her karede yeniden ölçülür: kaydırma, animasyon, boyut) */
  let lostAt = 0, reveals = 0;
  function layout(force) {
    if (!el) return;
    const spot = el.querySelector(".tour__spot");
    const card = el.querySelector(".tour__card");
    const vw = window.innerWidth, vh = window.innerHeight;
    const s = STEPS[idx];
    // Keep the card inside the usable viewport, including native safe-area insets.
    const appCs = getComputedStyle(document.getElementById("app") || document.body);
    const minT = 12 + (parseFloat(appCs.paddingTop) || 0);
    const maxB = vh - 12 - (parseFloat(appCs.paddingBottom) || 0);
    const available = Math.max(160, maxB - minT);
    el.style.setProperty("--tour-max-height", available + "px");
    // Sayfa verisi gelince içerik yeniden çizilebilir: hedefin yenisi bulunur
    if (curTarget && !curTarget.isConnected) { const fresh = find(s.target); if (fresh) { curTarget = fresh; reveal(fresh); } }
    const target = curTarget && curTarget.isConnected && visible(curTarget) ? curTarget : null;
    if (!target || s.center) {
      if (!spot.hidden || force) { spot.hidden = true; el.classList.add("is-center"); card.style.cssText = ""; }
      return;
    }
    const r = target.getBoundingClientRect();
    // İçerik sonradan uzayınca hedef ekran dışında kalabilir: adım başına en çok üç kez yeniden getirilir
    if (r.bottom < minT || r.top > maxB) {
      if (!lostAt) lostAt = Date.now();
      else if (Date.now() - lostAt > 350 && reveals < 3) { reveals++; lostAt = 0; target.scrollIntoView({ block: "center" }); }
    } else lostAt = 0;
    const pad = 8;
    // Görünen kısımla sınırla (uzun öğelerde vurgu ekrandan taşmasın)
    const top = Math.max(r.top - pad, 6), left = Math.max(r.left - pad, 6);
    const bottom = Math.min(r.bottom + pad, vh - 6), right = Math.min(r.right + pad, vw - 6);
    const key = [top, left, bottom, right, vw, vh, card.offsetHeight].map(Math.round).join(",");
    if (key === lastRect && !force) return;
    lastRect = key;
    el.classList.remove("is-center");
    spot.hidden = false;
    spot.style.cssText = "top:" + top + "px;left:" + left + "px;width:" + Math.max(0, right - left) + "px;height:" + Math.max(0, bottom - top) + "px";

    const cw = Math.min(380, vw - 24);
    const ch = Math.min(card.offsetHeight || 220, available);
    const gap = 14;
    let ct, cl;
    if (vw < 640) {
      // Telefonda kart alt ya da üst kenara yaslanır; vurgunun karşı tarafında durur
      const mid = (top + bottom) / 2;
      cl = 12;
      ct = mid < vh / 2 ? maxB - ch : minT;
      if (mid < vh / 2 && bottom + gap > ct) ct = Math.min(maxB - ch, bottom + gap);
      if (mid >= vh / 2 && top - gap < ct + ch) ct = Math.max(minT, top - gap - ch);
      ct = Math.max(minT, Math.min(maxB - ch, ct));
      card.style.cssText = "top:" + Math.round(ct) + "px;left:" + cl + "px;right:12px;width:auto";
      return;
    }
    if (bottom + gap + ch <= maxB) ct = bottom + gap;
    else if (top - gap - ch >= minT) ct = top - gap - ch;
    else ct = Math.max(minT, Math.min(maxB - ch, (top + bottom) / 2 - ch / 2));
    ct = Math.max(minT, Math.min(maxB - ch, ct));
    cl = (left + right) / 2 - cw / 2;
    if (ct > top - gap - ch && ct < bottom + gap) {      // yukarı/aşağı sığmadı: yana koy
      cl = right + gap + cw <= vw - 12 ? right + gap : left - gap - cw >= 12 ? left - gap - cw : cl;
    }
    cl = Math.max(12, Math.min(vw - cw - 12, cl));
    card.style.cssText = "top:" + Math.round(ct) + "px;left:" + Math.round(cl) + "px;width:" + cw + "px";
  }

  function loop() {
    if (!active) return;
    layout(false);
    raf = requestAnimationFrame(loop);
  }

  function start(fromStep) {
    if (active) return;
    document.querySelectorAll('.tour.is-leaving').forEach((node) => node.remove());
    active = true;
    App.prefs.set("tourDone", false);
    build();
    document.documentElement.classList.add("touring");
    idx = 0;
    raf = requestAnimationFrame(loop);
    go(Math.max(0, Math.min(STEPS.length - 1, Number(fromStep) || 0)));
  }

  function finish(skipped) {
    if (!active) return;
    const s = STEPS[idx];
    if (s && s.name) saveName();
    if (s && s.leave) s.leave();
    active = false;
    token++;
    cancelAnimationFrame(raf);
    document.removeEventListener("keydown", onKey, true);
    document.documentElement.classList.remove("touring");
    if (el) { el.classList.add("is-leaving"); const e = el; setTimeout(() => e.remove(), 220); }
    el = null; curTarget = null;
    App.prefs.set("tourDone", true);
    App.prefs.remove("tourStep");
    closeModals();
    if (location.hash !== "#/") location.hash = "#/";
    else App.router.refresh();
    if (skipped) App.ui.toast(t("tour.skipped"));
    // Tanıtım bitti: yapay zeka önceliğini sor (Windows/Android, bir kez)
    setTimeout(() => { if (App.modules.aiSettings) App.modules.aiSettings.askPriority(); }, 900);
  }

  /** İlk kurulum mu? Eski kullanıcıları (güncelleme yapanları) işaretleyip atlar */
  async function shouldShow() {
    const done = App.prefs.get("tourDone", null);
    if (done === true || done === "existing" || done === "demo") return false;
    if (done === false) return true;                       // tur yarıda kaldı (uygulama kapandı): kaldığı yerden
    if (!App.firstRun) { App.prefs.set("tourDone", "existing"); return false; }
    for (const s of DATA_STORES) {
      try { if ((await App.db.getAll(s)).length) { App.prefs.set("tourDone", "existing"); return false; } } catch (e) { /* yok say */ }
    }
    return true;
  }

  async function maybeStart() {
    if (!(await shouldShow())) return;
    // #/demo kısayoluyla açıldıysa (sunum/jüri) tur kendiliğinden başlamaz; Ayarlar'dan açılabilir
    setTimeout(() => { if (App.prefs.get("tourDone", null) === "demo") return; start(App.prefs.get("tourStep", 0)); }, 500);
  }

  App.tour = { start, finish, maybeStart, shouldShow, steps: STEPS, sections: SECTIONS, isActive: () => active, current: () => idx };
})();
