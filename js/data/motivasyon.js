/* =========================================================
   motivasyon.js — Günün notu (her gün değişen kısa motivasyon notları)
   Notların hepsi bu uygulama için yazılmıştır. [tr, en]
   App.motivation.today() → { tr, en, de, text, index }
   ========================================================= */
(function () {
  const NOTES = [
    ["Bugün tek bir konuyu gerçekten anlamak, on konuya göz gezdirmekten değerlidir.", "Truly understanding one topic today is worth more than skimming ten.", "Ein einziges Thema heute wirklich zu verstehen ist mehr wert, als zehn zu überfliegen."],
    ["Yanlış yaptığın her soru, sınavda bir daha yapmayacağın bir hatadır. Defterine yaz, geç.", "Every question you miss now is a mistake you won't make on exam day. Note it and move on.", "Jede Frage, die du jetzt falsch hast, ist ein Fehler, den du in der Prüfung nicht mehr machst. Notiere sie und mach weiter."],
    ["Motivasyon gelip gider; alışkanlık kalır. Bugün sadece masaya otur, gerisi gelir.", "Motivation comes and goes; habits stay. Just sit down today, the rest will follow.", "Motivation kommt und geht; Gewohnheiten bleiben. Setz dich heute einfach hin, der Rest kommt von selbst."],
    ["Kimseyle yarışmıyorsun; dünkü kendinden bir adım önde olman yeterli.", "You're not racing anyone; one step ahead of yesterday's you is enough.", "Du läufst gegen niemanden; ein Schritt weiter als gestern genügt."],
    ["Zor gelen konu, henüz yeterince tekrar etmediğin konudur. Bir tur daha.", "A hard topic is just one you haven't repeated enough yet. One more round.", "Ein schweres Thema ist nur eines, das du noch nicht oft genug wiederholt hast. Noch eine Runde."],
    ["25 dakika odaklan, 5 dakika nefes al. Büyük işler küçük turlardan oluşur.", "Focus for 25 minutes, breathe for 5. Big things are made of small rounds.", "25 Minuten konzentrieren, 5 Minuten durchatmen. Große Dinge bestehen aus kleinen Runden."],
    ["Bir denemenin netleri seni tanımlamaz; ondan ne öğrendiğin tanımlar.", "One mock exam's score doesn't define you; what you learn from it does.", "Das Ergebnis einer Probeprüfung sagt nicht, wer du bist; was du daraus lernst, schon."],
    ["Bugün yorgunsan hafif çalış ama bırakma. Zinciri koparmamak, hızdan önemlidir.", "If you're tired, study lightly but don't stop. Keeping the chain matters more than speed.", "Wenn du müde bist, lerne leicht, aber hör nicht auf. Die Kette zu halten ist wichtiger als Tempo."],
    ["Anlamadığın yeri sormak cesarettir. Asistana, öğretmenine, arkadaşına sor.", "Asking about what you don't get is courage. Ask the assistant, a teacher, a friend.", "Nach dem zu fragen, was man nicht versteht, ist mutig. Frag den Assistenten, deine Lehrkraft, einen Freund."],
    ["Uyku da çalışmanın parçası: beyin öğrendiklerini gece yerine koyar.", "Sleep is part of studying: your brain files what you learned at night.", "Schlaf gehört zum Lernen: Nachts ordnet dein Gehirn, was du gelernt hast."],
    ["Paragraf sorularında acele değil, ritim kazandırır. Her gün birkaç tane yeter.", "In reading questions rhythm beats rushing. A few every day is enough.", "Bei Textaufgaben schlägt Rhythmus die Eile. Ein paar jeden Tag reichen."],
    ["Kendine \"yapamam\" değil, \"henüz yapamıyorum\" de. Aradaki fark bir kelime ve çok emek.", "Say \"I can't yet\", not \"I can't\". The difference is one word and a lot of work.", "Sag nicht „Ich kann das nicht“, sondern „Ich kann das noch nicht“. Der Unterschied ist ein Wort und viel Arbeit."],
    ["Telefonu başka odaya bırakmak, en ucuz odaklanma yöntemidir.", "Leaving your phone in another room is the cheapest focus trick there is.", "Das Handy in ein anderes Zimmer zu legen ist der günstigste Trick für mehr Konzentration."],
    ["Bugün bir formülü ezberleme; nereden geldiğini anla. Unutsan bile yeniden kurarsın.", "Don't just memorise a formula today; understand where it comes from. You can rebuild it if you forget.", "Lerne heute eine Formel nicht nur auswendig; verstehe, woher sie kommt. Dann kannst du sie jederzeit neu herleiten."],
    ["Küçük bir ilerleme de ilerlemedir. Bugün 10 soru, yarın 12.", "Small progress is still progress. Ten questions today, twelve tomorrow.", "Kleiner Fortschritt ist auch Fortschritt. Heute zehn Fragen, morgen zwölf."],
    ["Planın bozulduysa planı suçlama; yeniden kur ve devam et.", "If the plan broke, don't blame it; rebuild it and carry on.", "Wenn der Plan nicht geklappt hat, schimpf nicht auf ihn; mach einen neuen und geh weiter."],
    ["Tekrar, öğrenmenin sıkıcı ama en sadık arkadaşıdır.", "Review is learning's most boring and most loyal friend.", "Wiederholen ist der langweiligste und treueste Freund des Lernens."],
    ["Sınav bir maraton; bugün sadece önündeki kilometreyi koş.", "The exam is a marathon; today, just run the kilometre in front of you.", "Die Prüfung ist ein Marathon; lauf heute nur den Kilometer, der vor dir liegt."],
    ["Mükemmel bir gün bekleme. Ortalama bir günde yapılan iş de sayılır.", "Don't wait for a perfect day. Work done on an average day counts too.", "Warte nicht auf den perfekten Tag. Auch die Arbeit an einem gewöhnlichen Tag zählt."],
    ["Bir soruda takıldıysan işaretle ve geç; sonra döndüğünde gözün açılmış olur.", "Stuck on a question? Mark it and move on; you'll see it fresh when you come back.", "Hängst du an einer Frage? Markiere sie und geh weiter; später siehst du sie mit frischem Blick."],
    ["Bugün zayıf olduğun bir konudan başla. En büyük net artışı oradan gelir.", "Start with a weak topic today. That's where the biggest gains are.", "Fang heute mit einem schwachen Thema an. Dort ist am meisten zu gewinnen."],
    ["Su iç, biraz yürü, sonra masaya dön. Beden de beyin kadar çalışıyor.", "Drink water, take a short walk, then come back. Your body works as hard as your brain.", "Trink Wasser, geh kurz spazieren und komm zurück. Dein Körper arbeitet so viel wie dein Gehirn."],
    ["Başkalarının ne kadar çalıştığını değil, senin ne kadar anladığını ölç.", "Measure how much you understood, not how much others studied.", "Miss, wie viel du verstanden hast, nicht, wie viel andere gelernt haben."],
    ["Konuyu birine anlatabiliyorsan gerçekten öğrenmişsin. Bugün bir konuyu yüksek sesle anlat.", "If you can explain it to someone, you've learned it. Explain a topic out loud today.", "Wenn du es jemandem erklären kannst, hast du es gelernt. Erkläre heute ein Thema laut."],
    ["Hata yapmaktan korkma; hata yapmadan çalışmak, sadece okumaktır.", "Don't fear mistakes; studying without them is just reading.", "Hab keine Angst vor Fehlern; Lernen ohne Fehler ist nur Lesen."],
    ["Bugünün hedefi büyük olmak zorunda değil, net olmak zorunda.", "Today's goal doesn't have to be big, it has to be clear.", "Das Ziel für heute muss nicht groß sein, aber klar."],
    ["Dinlenmek pes etmek değildir; yeniden başlamak için güç toplamaktır.", "Resting isn't quitting; it's gathering strength to start again.", "Ausruhen heißt nicht aufgeben, sondern Kraft für den Neustart sammeln."],
    ["Her çözdüğün soru, sınav salonundaki sakinliğine yapılmış bir yatırımdır.", "Every question you solve is an investment in your calm on exam day.", "Jede gelöste Frage ist eine Investition in deine Ruhe am Prüfungstag."],
    ["Bugün kendine bir küçük ödül sözü ver: hedefi bitirince en sevdiğin şarkı.", "Promise yourself a small reward today: your favourite song when you hit the goal.", "Versprich dir heute eine kleine Belohnung: dein Lieblingslied, wenn du das Ziel erreichst."],
    ["Zihnin dağıldıysa son öğrendiğin üç şeyi kâğıda yaz. Odak geri gelir.", "Mind wandering? Write down the last three things you learned. Focus comes back.", "Schweifen die Gedanken ab? Schreib die letzten drei Dinge auf, die du gelernt hast. Die Konzentration kommt zurück."],
    ["Çalışma masanı topla; düzenli bir masa, düzenli bir zihne kapı açar.", "Tidy your desk; a clear desk opens the door to a clear mind.", "Räum deinen Schreibtisch auf; ein klarer Tisch öffnet die Tür zu einem klaren Kopf."],
    ["Bir konuyu bitirmek değil, bir konuyu oturtmak hedefin olsun.", "Aim to settle a topic, not just to finish it.", "Nimm dir vor, ein Thema zu festigen, nicht nur zu beenden."],
    ["Sınav kaygısı, önemsediğinin işaretidir. Onu hazırlığa çevir.", "Exam anxiety means you care. Turn it into preparation.", "Prüfungsangst zeigt, dass es dir wichtig ist. Mach Vorbereitung daraus."],
    ["Dün kötü geçtiyse bugün yeni bir sayfa. Takvim her sabah sıfırlanır.", "If yesterday went badly, today is a new page. The calendar resets every morning.", "Lief es gestern schlecht, ist heute eine neue Seite. Der Kalender beginnt jeden Morgen neu."],
    ["Yavaş ama düzenli giden, hızlı ama düzensiz gidenden önce varır.", "Slow and steady arrives before fast and erratic.", "Langsam und regelmäßig kommt eher an als schnell und unregelmäßig."],
    ["Bugün bir hap kart destesini bitir; küçük tekrarlar büyük farklar yaratır.", "Finish one flashcard deck today; small reviews make big differences.", "Arbeite heute einen Kartenstapel durch; kleine Wiederholungen machen große Unterschiede."],
    ["Soruyu okurken altını çiz: ne veriliyor, ne isteniyor? Yarısı orada çözülür.", "Underline as you read: what's given, what's asked? Half the solving happens there.", "Unterstreiche beim Lesen: Was ist gegeben, was ist gesucht? Die halbe Lösung passiert dort."],
    ["Başarı bir gecede gelmez ama her gece biraz yaklaşır.", "Success doesn't come overnight, but it gets a little closer every night.", "Erfolg kommt nicht über Nacht, aber jede Nacht ein wenig näher."],
    ["Hayal ettiğin bölümü bir kâğıda yaz ve masana as. Neden çalıştığını unutma.", "Write your dream programme on paper and pin it to your desk. Remember why you study.", "Schreib dein Traumstudium auf einen Zettel und häng ihn über den Tisch. Denk daran, wofür du lernst."],
    ["En verimli saatini bul ve en zor dersi oraya koy.", "Find your most productive hour and put your hardest subject there.", "Finde deine produktivste Stunde und lege dein schwerstes Fach dorthin."],
    ["Bir deneme kötü geçtiyse analiz et, üzülme. Veri, duygudan daha çok şey öğretir.", "If a mock went badly, analyse it, don't mourn it. Data teaches more than feelings.", "Lief die Probeprüfung schlecht, werte sie aus, statt zu trauern. Daten lehren mehr als Gefühle."],
    ["Bugün sadece 20 dakika bile çalışsan zincir devam eder.", "Even 20 minutes today keeps the chain going.", "Selbst 20 Minuten heute halten die Kette am Leben."],
    ["Anladığını sanmak ile anlamak arasındaki fark, bir test sorusudur.", "The gap between thinking you understand and understanding is one test question.", "Zwischen „Ich glaube, ich habe es verstanden“ und Verstehen liegt genau eine Testfrage."],
    ["Kendine nazik ol; yorgun bir zihin eleştiriyle değil, molayla toparlanır.", "Be kind to yourself; a tired mind recovers with rest, not criticism.", "Sei freundlich zu dir; ein müder Kopf erholt sich durch Pause, nicht durch Kritik."],
    ["Her ders bir yapboz parçası; bugün bir parçayı yerine oturt.", "Every subject is a puzzle piece; fit one in place today.", "Jedes Fach ist ein Puzzleteil; setz heute eines an seinen Platz."],
    ["Soruların cevabını hemen okuma; önce iki dakika gerçekten dene.", "Don't peek at the answer right away; try for two honest minutes first.", "Schau nicht sofort auf die Lösung; versuch es erst zwei ehrliche Minuten lang."],
    ["Bugün öğrendiğin bir şeyi akşam yatmadan önce bir kez hatırla.", "Recall one thing you learned today right before bed.", "Erinnere dich kurz vor dem Einschlafen an eine Sache, die du heute gelernt hast."],
    ["Hedefin uzak görünüyorsa bugünkü adımına bak; o kadar da uzak değil.", "If the goal looks far, look at today's step; it's not that far.", "Wirkt das Ziel weit weg, schau auf den heutigen Schritt; er ist gar nicht so weit."],
    ["Yanlış defterini açmak cesaret ister, kapatmak ise kazanç getirir.", "Opening your mistake notebook takes courage; closing it brings points.", "Das Fehlerheft aufzuschlagen braucht Mut; es zuzuklappen bringt Punkte."],
    ["Bir saat telefonsuz çalışma, üç saat dağınık çalışmaya bedeldir.", "One phone-free hour is worth three scattered ones.", "Eine Stunde ohne Handy ist so viel wert wie drei zerstreute Stunden."],
    ["Bugün bir arkadaşına soru sor ya da birine soru çöz. Paylaşınca öğrenme ikiye katlanır.", "Ask a friend a question or solve one for someone. Sharing doubles learning.", "Stell einem Freund eine Frage oder löse ihm eine. Geteiltes Lernen verdoppelt sich."],
    ["Matematikte hız, çok soru çözmekten değil, doğru yöntemden gelir.", "Speed in maths comes from the right method, not just more questions.", "Tempo in Mathe kommt vom richtigen Weg, nicht nur von mehr Aufgaben."],
    ["Her sabah \"bugün neyi öğreneceğim?\" diye sor. Akşam cevabını kontrol et.", "Each morning ask \"what will I learn today?\" Check the answer at night.", "Frag dich jeden Morgen: „Was lerne ich heute?“ Prüfe die Antwort am Abend."],
    ["Zor bir gün mü? Kolay bir konuyla başla, ivme kazan, sonra zora geç.", "Tough day? Start with something easy, build momentum, then tackle the hard part.", "Ein schwerer Tag? Fang mit etwas Leichtem an, komm in Schwung und geh dann das Schwere an."],
    ["Bugünkü sen, yarınki sınavdaki sana bir hediye hazırlıyor.", "Today's you is preparing a gift for exam-day you.", "Dein heutiges Ich bereitet ein Geschenk für dein Ich am Prüfungstag vor."],
    ["Kıyaslama sosyal medyada güzel görünür ama masanda işe yaramaz.", "Comparison looks good on social media but doesn't work at your desk.", "Vergleichen sieht in sozialen Medien gut aus, hilft am Schreibtisch aber nicht."],
    ["Okuduğun her paragrafta \"yazar ne demek istiyor?\" diye sor.", "In every paragraph you read, ask \"what is the author really saying?\"", "Frag dich bei jedem Absatz: „Was will der Autor wirklich sagen?“"],
    ["Konu tekrarı sıkıcıysa yerini değiştir: kartla, oyunla, anlatarak tekrar et.", "If review feels dull, switch it up: cards, games, explaining aloud.", "Wird Wiederholen langweilig, wechsle die Methode: Karten, Spiele, laut erklären."],
    ["Çalıştığın saatleri değil, çözdüğün sorunları say.", "Count the problems you solved, not the hours you sat.", "Zähle die gelösten Aufgaben, nicht die Stunden am Tisch."],
    ["Sınav günü bildiğin her şeyi hatırlamak için bugün hatırlama pratiği yap.", "To remember everything on exam day, practise recalling today.", "Um dich am Prüfungstag an alles zu erinnern, übe heute das Erinnern."],
    ["Gece geç saatte bir saat daha çalışmak, sabah bir saat kaybettirebilir. Uyu.", "One more hour late at night can cost you an hour in the morning. Sleep.", "Eine Stunde mehr spät am Abend kann dich morgens eine Stunde kosten. Schlaf."],
    ["Tek bir mükemmel deneme değil, istikrarlı yükselen bir çizgi hedefle.", "Aim for a steadily rising line, not one perfect mock.", "Strebe eine stetig steigende Linie an, nicht eine einzelne perfekte Probeprüfung."],
    ["Takıldığın soruyu not et; yarın ilk iş ona bak.", "Note the question you got stuck on; look at it first thing tomorrow.", "Notiere die Frage, an der du hängst; schau sie dir morgen als Erstes an."],
    ["İyi bir çalışma günü, iyi bir plandan önce iyi bir kahvaltıyla başlar.", "A good study day starts with a good breakfast, before a good plan.", "Ein guter Lerntag beginnt mit einem guten Frühstück, noch vor einem guten Plan."],
    ["Bugün bir haritaya, bir deneye ya da bir grafiğe bak; görsel öğrenme kalıcıdır.", "Look at a map, a lab or a graph today; visual learning sticks.", "Schau dir heute eine Karte, ein Experiment oder ein Diagramm an; Bilder bleiben im Kopf."],
    ["Başladığın işi bitirmenin verdiği his, en iyi motivasyondur. Küçük bir işi bitir.", "Finishing what you started is the best motivation. Finish one small task.", "Etwas zu Ende zu bringen ist die beste Motivation. Schließ eine kleine Aufgabe ab."],
    ["Zor bir soruyu çözdüğünde kendini kutla. Beyin ödülü hatırlar.", "Celebrate when you crack a hard problem. Your brain remembers the reward.", "Freu dich, wenn du eine schwere Aufgabe knackst. Dein Gehirn merkt sich die Belohnung."],
    ["Bir konu için üç farklı kaynak değil, bir kaynağı üç kez çalış.", "Rather than three sources for one topic, study one source three times.", "Statt drei Quellen zu einem Thema lies lieber eine Quelle dreimal."],
    ["Odak bir kas gibidir; her gün biraz daha uzun tutabilirsin.", "Focus is like a muscle; you can hold it a little longer each day.", "Konzentration ist wie ein Muskel; jeden Tag hältst du sie etwas länger."],
    ["Hedefini yüksek tut ama bugünkü adımını küçük ve kesin yap.", "Keep the goal high, but make today's step small and certain.", "Halte das Ziel hoch, aber den heutigen Schritt klein und sicher."],
    ["Pes etmek istediğinde sadece beş dakika daha dene. Çoğu zaman o beş dakika yeter.", "When you want to quit, try five more minutes. Often that's all it takes.", "Willst du aufhören, versuch es noch fünf Minuten. Oft reicht das schon."],
    ["Soru çözerken süre tut; sınavda zaman da bir rakiptir.", "Time yourself when solving; on exam day the clock is an opponent too.", "Stopp die Zeit beim Lösen; am Prüfungstag ist auch die Uhr ein Gegner."],
    ["Dün öğrendiğin bir konudan bugün tek bir soru çöz. Aralıklı tekrar böyle başlar.", "Solve one question from yesterday's topic today. That's how spaced review begins.", "Löse heute eine Frage zum Thema von gestern. So beginnt verteiltes Wiederholen."],
    ["Kendi hızında ilerle; herkesin sınavı aynı gün, ama yolu farklı.", "Go at your own pace; everyone's exam is on the same day, but the roads differ.", "Geh in deinem Tempo; die Prüfung ist für alle am selben Tag, aber die Wege sind verschieden."],
    ["Bugün en çok yanlış yaptığın konuyu seç ve ona bir şans daha ver.", "Pick the topic you miss most and give it another chance today.", "Nimm das Thema, bei dem du am meisten Fehler machst, und gib ihm heute noch eine Chance."],
    ["Bir sayfa özet, on sayfa okumadan daha çok şey kalıcı kılar.", "One page of summary makes more stick than ten pages of reading.", "Eine Seite Zusammenfassung bleibt besser hängen als zehn Seiten Lesen."],
    ["Merak et: \"neden böyle?\" diye soran, ezberleyenden daha uzun hatırlar.", "Be curious: those who ask \"why?\" remember longer than those who memorise.", "Sei neugierig: Wer „Warum?“ fragt, erinnert sich länger als wer auswendig lernt."],
    ["Bugün kendine güven; buraya kadar geldiysen devam edebilirsin.", "Trust yourself today; if you got this far, you can keep going.", "Vertrau dir heute; wer bis hierher gekommen ist, kann auch weitergehen."],
    ["Uzun bir çalışmadan sonra ekrana değil, uzağa bak. Gözlerin de dinlensin.", "After a long session, look into the distance, not at a screen. Rest your eyes too.", "Schau nach einer langen Sitzung in die Ferne statt auf einen Bildschirm. Gönn auch deinen Augen Ruhe."],
    ["Net artışı bazen gecikir; emek boşa gitmez, sadece birikir.", "Score gains sometimes lag; effort isn't wasted, it accumulates.", "Punkte steigen manchmal verzögert; Mühe geht nicht verloren, sie sammelt sich an."],
    ["Bugün bir konunun özetini kendi cümlelerinle yaz.", "Write a summary of one topic in your own words today.", "Fass heute ein Thema in deinen eigenen Worten zusammen."],
    ["Çalışma ortamını sessizleştir, hedefini sesli söyle.", "Quiet your surroundings, say your goal out loud.", "Sorge für Ruhe um dich herum und sprich dein Ziel laut aus."],
    ["Her yeni gün, geçen haftadan biraz daha hazırlıklı olduğun bir gündür.", "Every new day is one where you're a bit more prepared than last week.", "Jeder neue Tag ist einer, an dem du etwas besser vorbereitet bist als letzte Woche."],
    ["Bir soruyu yanlış yapmak, onu hiç görmemekten iyidir.", "Getting a question wrong beats never having seen it.", "Eine Frage falsch zu beantworten ist besser, als sie nie gesehen zu haben."],
    ["Bugünkü çalışmanı yarın bir arkadaşına anlatacakmış gibi yap.", "Study today as if you'll explain it to a friend tomorrow.", "Lerne heute so, als würdest du es morgen einem Freund erklären."],
    ["Hayaller plan olunca hedefe, hedefler adım olunca gerçeğe dönüşür.", "Dreams become goals with a plan, and goals become real with steps.", "Träume werden durch einen Plan zu Zielen und Ziele durch Schritte Wirklichkeit."],
    ["Bugün tek bir şeyi iyi yap; çoklu görev odağın düşmanıdır.", "Do one thing well today; multitasking is focus's enemy.", "Mach heute eine Sache richtig; Multitasking ist der Feind der Konzentration."],
    ["Zorlandığın an, öğrenmenin tam gerçekleştiği andır.", "The moment you struggle is exactly when learning happens.", "Der Moment, in dem es schwer wird, ist genau der, in dem du lernst."],
    ["Programına mola koymayı unutma; mola da planın bir parçası.", "Don't forget to schedule breaks; breaks are part of the plan.", "Vergiss nicht, Pausen einzuplanen; auch sie gehören zum Plan."],
    ["Bugün yanlışlarını kategorilere ayır: bilgi mi, dikkat mi, süre mi?", "Sort your mistakes today: knowledge, attention, or time?", "Sortiere heute deine Fehler: Wissen, Aufmerksamkeit oder Zeit?"],
    ["Her gün aynı saatte başlamak, başlamayı kolaylaştırır.", "Starting at the same time each day makes starting easier.", "Jeden Tag zur selben Zeit anzufangen macht das Anfangen leichter."],
    ["İlerlemeni görmek için geriye bak: bir ay önce bilmediğin ne kadar çok şey var.", "Look back to see progress: so much you didn't know a month ago.", "Schau zurück, um Fortschritt zu sehen: So vieles wusstest du vor einem Monat noch nicht."],
    ["Bugün en az bir soruyu hiç bakmadan, sadece kendin çöz.", "Solve at least one question today entirely on your own.", "Löse heute mindestens eine Frage ganz allein."],
    ["Kendi rekorunu kır: dünkü odak süreni bugün biraz aş.", "Beat your own record: go a little past yesterday's focus time.", "Brich deinen eigenen Rekord: Konzentriere dich heute etwas länger als gestern."],
    ["Bir konuyu çalışmadan önce ondan ne bildiğini yaz; sonra farkı gör.", "Before studying a topic, write what you already know; then see the difference.", "Schreib vor dem Lernen auf, was du schon weißt; danach siehst du den Unterschied."],
    ["Sınav senin için bir kapı; arkasındaki hayatı düşün ve bugün bir adım at.", "The exam is a door; picture the life behind it and take a step today.", "Die Prüfung ist eine Tür; stell dir das Leben dahinter vor und geh heute einen Schritt."],
    ["Sakin bir zihin hızlı bir zihinden daha çok soru çözer.", "A calm mind solves more questions than a hurried one.", "Ein ruhiger Kopf löst mehr Aufgaben als ein eiliger."],
    ["Bugün öğrendiğin en ilginç şeyi birine anlat.", "Tell someone the most interesting thing you learned today.", "Erzähl jemandem das Interessanteste, was du heute gelernt hast."],
    ["Düzenli çalışan öğrencinin en büyük avantajı, son haftada panik yapmamasıdır.", "The steady student's biggest advantage is not panicking in the final week.", "Der größte Vorteil regelmäßiger Lerner: Sie geraten in der letzten Woche nicht in Panik."],
    ["Yeter ki başla; ilk adım her zaman en ağır olanıdır.", "Just start; the first step is always the heaviest.", "Fang einfach an; der erste Schritt ist immer der schwerste."]
  ];

  /** Yerel takvim günü sayısı (gece yarısı değişir) */
  function dayNumber(d) {
    d = d || new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  /** Gün → not: ardışık günlerde aynı not gelmesin diye 37 adımla dolaş (37, 100 ile aralarında asal) */
  function forDay(n) {
    const i = ((n * 37) % NOTES.length + NOTES.length) % NOTES.length;
    const [tr, en, de] = NOTES[i];
    return { tr, en, de, index: i, text: App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr };
  }
  const today = () => forDay(dayNumber());

  App.motivation = { NOTES, today, forDay, dayNumber };
})();
