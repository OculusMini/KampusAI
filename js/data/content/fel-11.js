/* =========================================================
   11. Sınıf Felsefe — konu anlatım notları
   Kaynak: kullanıcının verdiği "11. Sınıf Felsefe Konu Anlatım Notları" (6 ünite).
   Kaynak notlar kısa olduğu için her ünite ders kitabı düzeyinde genişletildi (tablolar, düşünürler, argüman–eleştiri eşleşmeleri, örnek sorular). Düzeltmeler: "İnanıyorum çünkü saçma" sözü Tertullianus'a atfedilen bir ifadedir; Kelsen doğal hukukçu değil hukuki pozitivisttir.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["11/felsefe"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Çevre Sorunları ve Felsefe",
   "en": "Unit 1: Environmental Problems and Philosophy"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Çevre ve insan ilişkisi",
     "en": "The relationship between humans and the environment"
    },
    "content": {
     "anlatim": "# İnsan–Doğa İlişkisinin Tarihsel Değişimi\n\n| Dönem | Doğa anlayışı |\n|---|---|\n| **Antik dönem** | Doğa canlı, düzenli bir bütün (**kosmos**); insan onun **parçası**. Stoacılar: \"Doğaya uygun yaşa.\" |\n| **Orta Çağ** | Doğa Tanrı'nın yarattığı ve insana **emanet** ettiği düzen |\n| **Modern dönem** | **Bacon** (\"Bilgi güçtür\" — doğaya hükmetmek), **Descartes** (insan doğanın \"efendisi ve sahibi\"); doğa **mekanik** ve **kaynak** olarak görülür |\n| **Sanayi Devrimi sonrası** | Kirlilik, iklim değişikliği, biyoçeşitlilik kaybı → çevre **felsefi bir problem** hâline gelir |\n\n# Temel Felsefi Sorular\n\n- İnsan doğanın **sahibi** mi, yoksa **parçası** mı?\n- **Gelecek nesillere** karşı sorumluluğumuz var mıdır? (Hans Jonas: **sorumluluk ilkesi** — \"Eylemlerinin etkileri yeryüzünde gerçek insan yaşamının sürekliliğiyle bağdaşacak şekilde davran.\")\n- Doğanın yalnızca **araçsal değeri** mi (insana faydası) vardır, yoksa **içkin (kendinde) değeri** de var mı?\n\n**Araçsal değer:** Bir şeyin başka bir amaç için değerli olması (orman → kereste).\n**İçkin değer:** Bir şeyin kendisi için değerli olması (ormanın kendisi değerlidir).",
     "ornekler": [
      {
       "soru": "'Yağmur ormanları ilaç hammaddesi olduğu için korunmalıdır' görüşü doğaya hangi değeri yükler?",
       "cozum": "**Araçsal değer**: orman, insan için sağladığı yarar (ilaç) nedeniyle değerli görülür. İçkin değer savunucusu ise ormanın **yarardan bağımsız** olarak kendi başına değerli olduğunu söyler."
      }
     ],
     "ozet": [
      "Antik: insan doğanın parçası; modern: doğa kaynak (Bacon, Descartes).",
      "Araçsal değer vs içkin değer.",
      "Jonas: gelecek kuşaklara sorumluluk."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Çevre etiği yaklaşımları",
     "en": "Approaches in environmental ethics"
    },
    "content": {
     "anlatim": "# Çevre Etiği\n\nİnsanın doğayla ilişkisinde **doğru ve yanlış** davranışları inceleyen uygulamalı etik alanı.\n\n| Yaklaşım | Ahlaki değerin merkezi | Temsilci | Ana fikir |\n|---|---|---|---|\n| **Antroposentrik (insan merkezli)** | Yalnızca **insan** | Kant (dolaylı ödev), modern geleneğin çoğu | Doğa insan için **araçtır**; korunmalıdır çünkü insanlar ona muhtaçtır |\n| **Patosentrik / hayvan hakları** | **Acı çekebilen** canlılar | Peter Singer, Tom Regan | Acı çekebilen her canlının çıkarı dikkate alınmalı; \"türcülük\" eleştirisi |\n| **Biyosentrik (canlı merkezli)** | **Tüm canlılar** | **Albert Schweitzer** — \"**yaşama saygı**\"; Paul Taylor | Her canlı kendi başına değerlidir |\n| **Ekosentrik (ekosistem merkezli)** | **Ekosistemin bütünü** (canlı + cansız) | **Aldo Leopold** — \"**toprak etiği**\" | \"Bir şey biyotik topluluğun bütünlüğünü, istikrarını ve güzelliğini korumaya yöneliyorsa doğrudur.\" |\n| **Derin ekoloji** | Bütün doğa | **Arne Naess** | İnsan doğayla **özdeşleşmeli**; \"sığ ekoloji\" (yalnızca insan yararı için kirlilikle mücadele) yetersizdir |\n\n# Güncel Tartışmalar\n\n- **Sürdürülebilirlik:** Bugünün ihtiyaçlarını gelecek kuşakların imkânlarını tüketmeden karşılamak (Brundtland Raporu, 1987).\n- **İklim adaleti:** Emisyonların çoğunu gelişmiş ülkeler üretirken etkilerini en çok yoksul ülkelerin yaşaması.\n- **Hayvan hakları**, fabrika çiftçiliği, türlerin korunması.\n- **Kuşaklar arası adalet.**",
     "ornekler": [
      {
       "soru": "Leopold'un toprak etiği ile Schweitzer'in yaşama saygı etiği arasındaki fark nedir?",
       "cozum": "Schweitzer **tek tek canlıların** değerini öne çıkarır (biyosentrik). Leopold ise **ekosistemin bütünlüğünü** (toprak, su, bitkiler, hayvanlar) ahlaki değerin merkezi yapar (ekosentrik); bireyin değil bütünün iyiliğini gözetir."
      }
     ],
     "ozet": [
      "Antroposentrik: insan; biyosentrik: tüm canlılar (Schweitzer).",
      "Ekosentrik: ekosistem (Leopold); derin ekoloji (Naess).",
      "Güncel: sürdürülebilirlik, iklim adaleti, hayvan hakları."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Teknoloji ve Hayat",
   "en": "Unit 2: Technology and Life"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Teknoloji ve insan hayatı",
     "en": "Technology and human life"
    },
    "content": {
     "anlatim": "# Teknoloji Nötr müdür?\n\n**Teknoloji:** İnsanın doğayı dönüştürmek ve hayatını kolaylaştırmak için geliştirdiği bilgi, araç ve yöntemler.\n\n| Görüş | İddia |\n|---|---|\n| **Araçsalcı (nötr) görüş** | Teknoloji bir araçtır; iyi ya da kötü olması **kullanana** bağlıdır |\n| **Değer yüklü görüş** | Teknoloji, belirli değerleri ve yaşam biçimlerini **içinde taşır** ve dayatır |\n| **Teknolojik determinizm** | Toplumsal değişimi teknoloji **belirler** |\n| **Sosyal inşacılık** | Teknolojiyi toplumsal tercihler ve ilişkiler biçimlendirir |\n\n**Heidegger:** Modern teknoloji, doğayı ve insanı **\"hazır kaynak/stok\"** olarak gören bir **çerçeveleme (Gestell)** biçimidir. Nehir artık bir manzara değil, hidroelektrik enerji deposudur.\n\n# Etkiler\n\n| Olumlu | Olumsuz |\n|---|---|\n| Yaşam kalitesi, tedavi, uzun ömür | **Yabancılaşma** (Marx, Frankfurt Okulu) |\n| İletişim, bilgiye erişim | **Mahremiyet** kaybı, gözetim |\n| Üretim kolaylığı | İşsizlik, otomasyon |\n| Ulaşım | Çevresel tahribat, bağımlılık |",
     "ornekler": [
      {
       "soru": "Sosyal medya algoritmalarının kullanıcıyı ekranda tutacak şekilde tasarlanması teknolojinin nötr olduğu görüşüne nasıl bir itiraz oluşturur?",
       "cozum": "Algoritma tasarımcıların **dikkat ve kâr** gibi değerlerini içine yerleştirir; kullanıcının davranışını yönlendirir. Bu, teknolojinin yalnızca kullanıma bağlı nötr bir araç değil, **değer yüklü** olduğunu gösterir."
      }
     ],
     "ozet": [
      "Teknoloji nötr mü, değer yüklü mü?",
      "Heidegger: Gestell — doğa hazır kaynak.",
      "Olumsuz etkiler: yabancılaşma, mahremiyet, işsizlik."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Teknolojide ontolojik ve aksiyolojik problemler",
     "en": "Ontological and axiological problems of technology"
    },
    "content": {
     "anlatim": "# Ontolojik Problemler (varlık ve insan doğası)\n\n- Teknoloji **insanı nasıl dönüştürüyor?** Protezler, implantlar, gen düzenleme insanın sınırlarını değiştiriyor mu?\n- **Yapay zekâ:** Makineler düşünebilir mi? **Turing testi** (davranışsal ölçüt) — **Searle'ün Çin Odası** argümanı (sembolleri işlemek anlamak değildir).\n- **Sanal gerçeklik:** Gerçek ile sanal arasındaki sınır nedir? (Platon'un mağara alegorisiyle karşılaştırılabilir.)\n- **Transhümanizm:** İnsanın **biyolojik sınırlarını** teknolojiyle aşma (yaşlanmayı durdurma, zihinsel güçlendirme) arayışı; **posthümanizm** tartışmaları.\n\n# Aksiyolojik Problemler (değerler)\n\n- Teknoloji **hangi değerleri öne çıkarıyor?** Verimlilik, hız, kontrol ↔ özgürlük, mahremiyet, adalet.\n- **Yapay zekâ etiği:** Önyargılı algoritmalar, sorumluluk (otonom araç kaza yaparsa kim sorumlu?), şeffaflık.\n- **Biyoetik:** Klonlama, tasarım bebekler, organ nakli.\n- **Değer duyarlı tasarım:** Teknolojik ürünlere mahremiyet, erişilebilirlik, adalet gibi değerlerin **baştan** yerleştirilmesi.\n- **Dijital eşitsizlik:** Teknolojiye erişimdeki farklar.",
     "ornekler": [
      {
       "soru": "'Otonom bir araç kaçınılmaz bir kazada yolcuyu mu, yayaları mı korumalı?' sorusu hangi tür felsefi probleme örnektir?",
       "cozum": "**Aksiyolojik (etik)** bir problemdir; teknolojinin tasarımına hangi **değerlerin** ve önceliklerin yerleştirileceğini sorgular (tramvay problemi benzeri)."
      }
     ],
     "ozet": [
      "Ontolojik: YZ düşünür mü (Turing, Çin Odası), sanal gerçeklik, transhümanizm.",
      "Aksiyolojik: verimlilik vs özgürlük-mahremiyet; YZ etiği.",
      "Değer duyarlı tasarım."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Akıl ve İnanç",
   "en": "Unit 3: Reason and Faith"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Akıl–inanç ilişkisine yönelik görüşler",
     "en": "Views on the relationship between reason and faith"
    },
    "content": {
     "anlatim": "# Temel Soru\n\nAkıl ve inanç **çelişir mi**, yoksa **birbirini tamamlar mı**?\n\n| Görüş | Düşünür | İddia |\n|---|---|---|\n| **İnanç akıldan üstündür** | **Tertullianus** (kendisine atfedilen: \"İnanıyorum çünkü saçma\") | İnanç aklın ölçütlerine bağlı değildir |\n| **Akıl ve inanç uyumludur** | **Augustinus** (\"Anlamak için inanıyorum\"), **Anselmus**, **Thomas Aquinas** | Akıl inancı destekler; bazı dinî hakikatler akılla kanıtlanabilir, bazıları (teslis vb.) vahiyle bilinir |\n| **İslam felsefesinde uzlaşma** | **Farabi, İbn Sina, İbn Rüşd** (*Faslü'l-Makâl*) | Hakikat hakikate aykırı olamaz; felsefe ve din aynı hakikate farklı yollardan ulaşır |\n| **Aklın sınırları** | **Kant** (\"İnanca yer açmak için bilgiyi sınırlamak zorunda kaldım\"), **Hume** | Tanrı, ruh, özgürlük gibi konular **teorik aklın** sınırları dışındadır |\n| **İman bir sıçramadır** | **Kierkegaard** | İman, aklın ötesinde bir **paradoks** ve kişisel bir **sıçrama**dır |\n| **Fideizm** | Pascal (\"Kalbin aklın bilmediği gerekçeleri vardır\") | İnanç akli kanıta ihtiyaç duymaz |\n| **Rasyonalist / kanıtçı yaklaşım** | Clifford | Yeterli kanıt olmadan inanmak yanlıştır |\n| **Din dilinin analizi** | **Wittgenstein** (dil oyunları) | Dinî ifadeler kendi yaşam biçimi içinde anlam kazanır |\n\n**Pascal'ın Bahsi:** Tanrı'ya inanmanın olası kazancı sonsuz, kaybı sonludur; bu yüzden inanmak akılcı bir tercihtir.",
     "ornekler": [
      {
       "soru": "İbn Rüşd'ün din ile felsefe ilişkisine bakışı nedir?",
       "cozum": "İbn Rüşd'e göre **hakikat hakikate aykırı olamaz**; felsefe (akıl) ve din (vahiy) aynı hakikati ifade eder. Görünüşteki çelişkiler, dinî metnin **yorumlanmasıyla (tevil)** giderilir."
      }
     ],
     "ozet": [
      "Tertullianus: inanç akıldan bağımsız; Aquinas: uyum.",
      "Kant: aklın sınırları; Kierkegaard: iman sıçraması.",
      "İbn Rüşd: hakikat hakikate aykırı olamaz."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Tanrı'nın varlığına ilişkin argümanlar ve eleştirileri",
     "en": "Arguments for God's existence and criticisms"
    },
    "content": {
     "anlatim": "# Klasik Argümanlar ve Eleştirileri\n\n| Argüman | İçerik | Eleştiri |\n|---|---|---|\n| **Ontolojik** (Anselmus, Descartes) | Tanrı \"kendisinden daha büyüğü düşünülemeyen\" varlıktır; mükemmellik varlığı içerir | **Gaunilo** (mükemmel ada örneği); **Kant**: \"Varlık bir yüklem değildir\" |\n| **Kozmolojik** (Aristoteles, Farabi, İbn Sina, Aquinas) | Her şeyin bir nedeni vardır; sonsuz geriye gidiş olamaz → **ilk neden / zorunlu varlık**. Kelamcıların **hudûs** delili | **Hume**: İlk nedenin Tanrı olduğu nereden bilinir? Evren kendisi zorunlu olamaz mı? |\n| **Teleolojik / tasarım** (Paley — \"saatçi\") | Evrendeki düzen ve amaçlılık akıllı bir tasarımcıyı gerektirir | **Hume**: Analoji zayıftır; **Darwin**: Doğal seçilim düzeni açıklayabilir |\n| **Ahlak** (Kant) | Ahlak yasası, erdem ile mutluluğu birleştirecek Tanrı'yı **koyut** olarak gerektirir | Ahlak Tanrı'dan bağımsız temellendirilebilir mi? |\n| **Dinî tecrübe** | Kişinin yaşadığı manevi deneyim Tanrı'ya işaret eder | Öznel ve doğrulanamaz |\n\n# Diğer Problemler\n\n- **Kötülük problemi:** Her şeye gücü yeten ve iyi bir Tanrı varken neden kötülük var? → **Teodise** cevapları: özgür irade (Augustinus), ruhun olgunlaşması (Hick), \"mümkün dünyaların en iyisi\" (Leibniz).\n- **Vahiy ve akıl:** Vahiy akılla denetlenebilir mi?\n- **İnanç bir bilgi iddiası mı, kişisel bir tutum mu?** Kanıtçılar (bilgi iddiası) ↔ fideistler ve Wittgenstein (yaşam biçimi).",
     "ornekler": [
      {
       "soru": "Kant'ın ontolojik argümana itirazı nedir?",
       "cozum": "Kant'a göre **varlık bir yüklem (nitelik) değildir**; bir kavrama 'var' demek ona yeni bir özellik eklemez. Bu yüzden bir kavramdan (mükemmel varlık) onun **gerçekte var olduğu** sonucu çıkarılamaz."
      }
     ],
     "ozet": [
      "Ontolojik (Anselmus) — Kant: varlık yüklem değildir.",
      "Kozmolojik: ilk neden; teleolojik: tasarım — Hume ve Darwin eleştirisi.",
      "Kötülük problemi ve teodise."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: Edebiyat ve Felsefe",
   "en": "Unit 4: Literature and Philosophy"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "Edebiyat ile felsefe arasındaki ilişki",
     "en": "The relationship between literature and philosophy"
    },
    "content": {
     "anlatim": "# Benzerlik ve Farklılıklar\n\n| Felsefe | Edebiyat |\n|---|---|\n| **Kavram** ve **argüman** temelli | **İmge, anlatı ve duygu** temelli |\n| Genel ve soyut | Somut ve tikel (karakter, olay) |\n| Akla seslenir | Akla ve duyguya birlikte seslenir |\n\n**Ortak alan:** İnsanın varoluşu, özgürlük, ölüm, anlam, ahlak, adalet.\n\n# Edebi Eserlerde Felsefi Problemler\n\n| Eser | Felsefi tema |\n|---|---|\n| **Camus – *Yabancı***, *Sisifos Söyleni* | **Absürt**; anlamsız bir dünyada yaşamak |\n| **Dostoyevski – *Suç ve Ceza*, *Karamazov Kardeşler*** | Özgürlük, sorumluluk, ahlakın kaynağı (\"Tanrı yoksa her şey mubah mı?\") |\n| **Kafka – *Dönüşüm*, *Dava*** | **Yabancılaşma**, bürokrasi, anlamsızlık |\n| **Orwell – *1984*** | İktidar, gözetim, hakikat |\n| **Sartre – *Bulantı*** | Varoluşun olumsallığı |\n| **Mevlânâ – *Mesnevî*, Yunus Emre** | İnsan, aşk, birlik, hakikat arayışı |\n| **Oğuz Atay – *Tutunamayanlar***, **Peyami Safa – *Dokuzuncu Hariciye Koğuşu*** | Birey, yalnızlık, ölüm |\n\n# Edebi Üslupla Yazılmış Felsefe\n\n- **Platon'un diyalogları** (Sokrates'in konuşmaları)\n- **Nietzsche – *Böyle Buyurdu Zerdüşt*** (aforizmalar, şiirsel dil)\n- **Voltaire – *Candide*** (felsefi roman — Leibniz'in iyimserliğinin hicvi)\n- **Farabi, İbn Tufeyl – *Hay bin Yakzan*** (felsefi hikâye)\n\n# Katkılar\n\nEdebiyat felsefi düşünceyi **somutlaştırır**, geniş kitlelere **yayar** ve okurda **empati** ile **eleştirel bilinç** geliştirir; felsefe ise edebiyata **kavramsal derinlik** kazandırır.",
     "ornekler": [
      {
       "soru": "Bir roman felsefi bir problemi felsefi bir makaleden nasıl farklı biçimde ele alır?",
       "cozum": "Makale problemi **kavramlar ve argümanlarla** genel olarak tartışır. Roman ise problemi **karakterlerin yaşadığı olaylar** üzerinden somutlaştırır, okurun **duygusal olarak** deneyimlemesini sağlar (ör. Raskolnikov'un vicdan azabı)."
      }
     ],
     "ozet": [
      "Felsefe kavram ve argüman; edebiyat imge ve anlatı.",
      "Camus absürt; Dostoyevski özgürlük ve sorumluluk; Kafka yabancılaşma.",
      "Platon diyalogları, Nietzsche, Hay bin Yakzan: edebi felsefe."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Ünite: Hayatın Anlamı",
   "en": "Unit 5: The Meaning of Life"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Hayatın anlamına ilişkin yaklaşımlar",
     "en": "Approaches to the meaning of life"
    },
    "content": {
     "anlatim": "# Temel Sorular\n\nHayatın bir anlamı var mıdır? Varsa **keşfedilir mi**, yoksa **yaratılır mı**? Anlam **nesnel** midir, **öznel** mi?\n\n| Yaklaşım | Temsilci | Görüş |\n|---|---|---|\n| **Dinî (teistik) yaklaşım** | Augustinus, Gazali, Mevlânâ | Anlam **Tanrı ile ilişkide**, kulluk ve **ahiret** inancında bulunur; hayat bir imtihandır |\n| **Erdem etiği** | **Aristoteles** | Anlam, aklın erdemle işlendiği **mutluluk (eudaimonia)** yaşamındadır |\n| **Stoacılık** | Epiktetos, Seneca, Marcus Aurelius | **Doğaya ve akla uygun** yaşamak; kontrol edemediğimize değil, edebildiğimize odaklanmak |\n| **Epikürcülük** | Epikuros | Ölçülü haz, acıdan ve korkudan kurtulmuş dinginlik (**ataraksia**); \"Ölüm bizim için hiçtir.\" |\n| **Nihilizm** | **Nietzsche** (\"**Tanrı öldü**\" tespiti), Schopenhauer (karamsarlık) | Hayatın **nesnel bir anlamı yoktur**. Nietzsche nihilizmi aşmak için değerlerin yeniden değerlendirilmesini ve \"**üstinsan**\"ı önerir |\n| **Varoluşçuluk** | **Sartre** | \"Varoluş özden önce gelir\"; anlam önceden verilmemiştir, insan **özgürlüğüyle** kendi anlamını **yaratır** |\n| **Absürdizm** | **Camus** | İnsanın anlam arayışı ile dünyanın sessizliği çatışır (**absürt**). Çözüm intihar ya da \"felsefi intihar\" (umuda kaçış) değil, **başkaldırı**: \"Sisifos'u mutlu düşünmek gerekir.\" |\n| **Logoterapi (anlam terapisi)** | **Viktor Frankl** (*İnsanın Anlam Arayışı*) | İnsan, toplama kampındaki acı içinde bile **anlam bulabilir**; anlam bir iş, bir sevgi ya da acıya karşı alınan tutumda bulunur |",
     "ornekler": [
      {
       "soru": "Sartre ve dinî yaklaşım hayatın anlamının kaynağı konusunda nasıl ayrışır?",
       "cozum": "Dinî yaklaşımda anlam **Tanrı tarafından verilmiştir** ve insan onu keşfeder. Sartre'a göre ise önceden belirlenmiş bir öz veya anlam yoktur; insan anlamı kendi **özgür seçimleriyle yaratır**."
      }
     ],
     "ozet": [
      "Dinî: anlam Tanrı ve ahirette; Aristoteles: eudaimonia.",
      "Nietzsche: Tanrı öldü, nihilizm, üstinsan; Sartre: anlamı yaratırız.",
      "Camus: absürt ve başkaldırı; Frankl: acıda bile anlam."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "6. Ünite: Hukuk ve Felsefe",
   "en": "Unit 6: Law and Philosophy"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "6.1",
    "title": {
     "tr": "Hukukun doğası, kaynağı ve ahlakla ilişkisi",
     "en": "The nature and source of law and its relation to morality"
    },
    "content": {
     "anlatim": "# Hukuk Felsefesi\n\n**Hukuk:** Toplumsal düzeni sağlayan, devlet yaptırımıyla desteklenen normlar sistemi. Hukuk felsefesi hukukun **kaynağını, meşruiyetini, adaletle ilişkisini** ve özgürlükle dengesini sorgular.\n\n**Hukukun gerekliliği:** Hukuk olmadan toplumsal yaşam mümkün müdür? **Hobbes:** Doğa durumunda \"**insan insanın kurdudur**\", herkesin herkese savaşı vardır; hukuk düzeni güvenlik için zorunludur.\n\n# Hukukun Kaynağı\n\n| | **Doğal hukuk** | **Hukuki pozitivizm** |\n|---|---|---|\n| Kaynak | **Akıl, insan doğası** ya da Tanrı; evrensel ve değişmez ilkeler | **Devletin koyduğu** kurallar; yetkili makam ve usul |\n| Temsilciler | Stoacılar, Cicero, **Thomas Aquinas**, **Locke** (doğal haklar: yaşam, özgürlük, mülkiyet), Grotius | **Hans Kelsen** (saf hukuk teorisi), John Austin, H. L. A. Hart |\n| Adaletsiz yasa | \"**Adaletsiz yasa yasa değildir**\" (Augustinus, Aquinas) | Usulüne uygun konmuşsa **geçerli yasadır**; ahlaki değerlendirme ayrı bir konudur |\n\n> **Rousseau:** Yasalar **genel iradenin** ifadesidir; meşruiyet halkın ortak iradesinden gelir.\n> **Radbruch formülü:** Pozitif hukuk esastır; ancak adaletsizlik **katlanılamaz** düzeye ulaşırsa yasa hukuk niteliğini kaybeder.\n\n# Ahlak ve Hukuk\n\n| Ahlak | Hukuk |\n|---|---|\n| İç denetim (**vicdan**) | Dış denetim (**devlet yaptırımı**) |\n| Yaptırımı kınama, pişmanlık | Yaptırımı ceza, tazminat |\n| Yazısız olabilir | Genellikle yazılı |\n\nHer ahlaki kural hukuki değildir (yalan söylememek), her hukuki kural da ahlaki içerik taşımaz (trafikte sağdan gitmek).\n\n# Güncel Tartışmalar\n\n- **İnsan hakları:** Evrensel ve devredilemez haklar (1948 İnsan Hakları Evrensel Beyannamesi).\n- **Hukukun üstünlüğü:** Yöneticilerin de hukuka bağlı olması.\n- **Sivil itaatsizlik:** Adaletsiz bulunan yasaya **açık, şiddetsiz** ve cezayı göze alarak karşı gelmek (**Thoreau, Gandhi, Martin Luther King, Rawls**).\n- Pozitivizmin eleştirisi: Nazi döneminin \"yasal\" uygulamaları sonrası tartışmalar.",
     "ornekler": [
      {
       "soru": "Bir doğal hukukçu ile bir hukuki pozitivist, ayrımcılık içeren ama usulüne uygun çıkarılmış bir yasayı nasıl değerlendirir?",
       "cozum": "**Doğal hukukçu**: yasa akla ve evrensel adalete aykırı olduğu için **gerçek bir yasa değildir**. **Pozitivist**: yasa yetkili makamca usulüne uygun konduğu için **geçerli hukuktur**; ancak ahlaken eleştirilebilir ve değiştirilmelidir."
      }
     ],
     "ozet": [
      "Hobbes: hukuk olmadan insan insanın kurdu.",
      "Doğal hukuk (Aquinas, Locke) vs pozitivizm (Kelsen, Hart).",
      "Ahlak iç denetim, hukuk dış yaptırım; sivil itaatsizlik."
     ]
    }
   }
  ]
 }
];
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"11/felsefe","u":"u1","o":"k1","m":"## Doğanın Değeri Nereden Gelir?\nBir argümanı açmayı dene. **Öncül 1:** Yarar sağlayan şeyi korumalıyız. **Öncül 2:** Sulak alan yarar sağlar. **Sonuç:** Sulak alanı korumalıyız. Argüman geçerlidir; fakat yarar sağlamayan bir türü korumak için yeterli değildir. İşte bu boşluk içsel değer tartışmasını başlatır.","q":[{"soru":"\"Doğa bize emanettir\" ifadesi hangi sorumluluk anlayışını dile getirir?","cozum":"Emanet eden ve gelecekte teslim alacak olan vardır; insan sahip değil, koruyucudur. Böylece gelecek kuşaklara karşı sorumluluk temellendirilir."}],"s":["Araçsal değer yarara, içsel değer varlığın kendisine bağlıdır."],"g":[{"h":"Doğanın Değeri Nereden Gelir?","s":"karsi | İki değer anlayışı | Araçsal değer / İçsel değer ; Soru: ne işe yarar? / kendi başına değerli mi? ; Orman örneği: kereste, turizm / varlığını sürdürme hakkı ; Sonuç: yararı biterse korunmayabilir / yararsız olsa da korunur"}]},{"c":"11/felsefe","u":"u1","o":"k2","m":"## Ahlaki Topluluğun Sınırı\n**Kant** insanı amaç sayar; hayvana eziyeti insandaki duyarlılığı bozduğu için yanlış bulur. **Peter Singer** acı duyabilmeyi, **Albert Schweitzer** yaşama saygıyı, **Aldo Leopold** ekosistemin bütünlüğünü ölçüt alır.","q":[{"soru":"Adadaki yerli kuşları yok eden istilacı fareler toplanmalı mı? Canlı ve çevre merkezci bakışı karşılaştır.","cozum":"Canlı merkezci bakış her farenin yaşamını hesaba katar ve zorlanır. Çevre merkezci bakış ekosistemin bütünlüğünü öne koyduğu için müdahaleyi daha kolay savunur. Çözümde acıyı en aza indirme koşulu iki görüşü yaklaştırabilir."}],"s":["Canlı merkezci etik bireyi, çevre merkezci etik bütünü ölçüt alır."],"g":[{"h":"Ahlaki Topluluğun Sınırı","s":"piramit | Ahlaki kapsam genişliyor | İnsan merkezci: yalnız insanlar ; Canlı merkezci: bütün canlılar ; Çevre merkezci: canlılar, toprak, su, ekosistem"},{"h":"Ahlaki Topluluğun Sınırı","s":"akis | Felsefi metin yazma planı | Problemi sor > Tezini yaz > Gerekçe ve örnek ver > Karşı görüşü ele al > Sonuca bağla"}]},{"c":"11/felsefe","u":"u2","o":"k1","m":"## Tekhne'den Teknolojiye\n**Tekhne**, Antik Yunan'da hem zanaat hem sanat için kullanılan \"yapma bilgisi\"dir: marangozun, hekimin, şairin ustalığı. Modern teknoloji ise bilime dayanır ve doğayı dönüştürme gücü çok daha büyüktür. **Heidegger**'e göre teknoloji yalnız araç değil, varlığı görme biçimidir: ırmağı \"enerji deposu\" olarak görmeye başlarız.","q":[{"soru":"\"Bıçak ne iyi ne kötüdür, kullanan belirler\" görüşüne nasıl itiraz edilebilir?","cozum":"Tasarım bazı kullanımları kolaylaştırır ve değer taşır: bildirimlerle dikkati tutmak için tasarlanan uygulama, nötr bir araç olmaktan çok belirli bir davranışa yöneltir."}],"s":["Tekhne: ustalığa dayanan yapma bilgisi."],"g":[{"h":"Tekhne'den Teknolojiye","s":"karsi | Teknolojiye yaklaşım | Teknoloji taraftarlığı / Teknoloji karşıtlığı ; Temel iddia: ilerleme sorunları çözer / insanı doğadan ve kendinden uzaklaştırır ; Güçlü yanı: tıp, iletişim, üretim / bağımlılık ve denetim uyarısı ; Zayıf yanı: riskleri küçümseyebilir / yararları göz ardı edebilir"}]},{"c":"11/felsefe","u":"u2","o":"k2","m":"## İki Problem Alanı\n**Ontolojik anlam kaybı**, insanın kendini ve dünyayı yalnız ölçülebilir veri olarak görmesidir: arkadaşlığı beğeni sayısıyla değerlendirmek gibi. Teknoloji zaman ve mekânı da değiştirir; uzaktaki yakınlaşırken yanı başımızdaki uzaklaşabilir.","q":[{"soru":"Sürücüsüz aracın yaptığı kazada kim sorumludur? Sorunu felsefi kavramlarla kur.","cozum":"Ahlaki sorumluluk bilinç ve özgür seçim gerektirir; araçta bunlar tartışmalıdır. Bu durumda sorumluluk tasarımcı, üretici, denetleyen kurum ve kullanıcı arasında paylaşılır. Sorun, eylemi **kimin** yaptığını belirlemektir."}],"s":["Varlık ve anlam sorunu ontolojik, değer sorunu aksiyolojiktir."],"g":[{"h":"İki Problem Alanı","s":"agac | Teknolojinin felsefi problemleri | Teknoloji ve hayat ; Ontolojik: anlam kaybı, yabancılaşma, sanal ve gerçek ; Aksiyolojik: güvenlik, mahremiyet, değerlerin zarar görmesi ; Eylem: sorumluluk kimde?"}]},{"c":"11/felsefe","u":"u3","o":"k1","m":"## Akıl, İnanç ve Gönül\n**Gönül**, Türk düşüncesinde duyguyla sınırlı olmayan; sezgi, sevgi ve bilgeliğin merkezidir. Yunus Emre ve Mevlânâ'da hakikate yalnız kanıtla değil, içsel olgunlaşmayla da yaklaşılır.","q":[{"soru":"İbn Rüşd'e göre felsefe ile dinî metin çelişir görünürse ne yapılmalıdır?","cozum":"Hakikat hakikate aykırı olamaz; görünen çelişki metnin yorumlanmasıyla (tevil) giderilir. Yorumu ehil kişiler yapmalıdır."}],"s":["Akıl ile inancın ilişkisi uzlaşma, öncelik ya da ayrılık olarak kurulabilir."],"g":[{"h":"Akıl, İnanç ve Gönül","s":"karsi | Akıl–inanç ilişkisi | Görüş / Örnek düşünür ; Uzlaşırlar: ikisi aynı hakikate varır / Fârâbî, İbn Rüşd, Aquinas ; İnanç önce gelir: anlamak için inanırım / Augustinus, Anselmus ; Akıl sınırlıdır: metafizikte yetersiz kalır / Gazâlî ; İman sıçramadır: kanıta dayanmaz / Kierkegaard"}]},{"c":"11/felsefe","u":"u3","o":"k2","m":"## Argümanları Çözümlemek\nBir argümana itiraz etmek sonucu **çürütmek** değildir: argüman başarısız olsa da sonuç doğru olabilir. Felsefede amaç, inancı onaylamak ya da reddetmek değil gerekçeleri tartmaktır.","q":[{"soru":"Paley'in saat benzetmesinin yapısını açıkla.","cozum":"Saatin düzeni bir yapıcıyı gösterir; evren de düzenlidir; öyleyse evrenin de düzenleyicisi vardır. Benzetmeye dayanır; gücü evren ile saatin ne kadar benzediğine bağlıdır."}],"s":["Argümanın zayıflığı, sonucun yanlış olduğunu kanıtlamaz."],"g":[{"h":"Argümanları Çözümlemek","s":"akis | Kozmolojik argüman | Her şeyin bir nedeni var > Nedenler sonsuza gidemez > İlk neden gerekir > İlk neden Tanrı'dır"},{"h":"Argümanları Çözümlemek","s":"karsi | Argüman ve tipik itiraz | Dayanağı / İtiraz ; Ontolojik: en yetkin varlık kavramı / varlık bir nitelik değildir (Kant) ; Kozmolojik: nedensellik / ilk nedenin nedeni sorulabilir (Hume) ; Teleolojik: düzen ve amaç / evrim ve rastlantı ; Ahlak: ahlaki düzen / ahlak başka temele dayanabilir"}]},{"c":"11/felsefe","u":"u4","o":"k1","m":"## Aynı Tema, İki Anlatım\n\"Özgürlük nedir?\" sorusunu felsefe kavramı tanımlayıp tartışarak, roman ise seçim yapmak zorunda kalan bir **kişi** üzerinden ele alır. Okur sonucu okumaz, yaşar. Bu yüzden edebiyat düşünce deneyi işlevi görür.","q":[{"soru":"*Suç ve Ceza*'da Raskolnikov'un düşüncesi hangi etik sorunu ortaya koyar?","cozum":"\"Üstün amaç için suç işlenebilir mi?\" sorusunu. Sonuççu gerekçe, karakterin vicdan azabıyla sınanır; roman kuramın insan yaşamındaki karşılığını gösterir."}],"s":["Edebiyat felsefi problemi bir kişinin yaşantısında görünür kılar."],"g":[{"h":"Aynı Tema, İki Anlatım","s":"venn | Felsefe ve edebiyat | Felsefe: kavram, argüman, genelleme ; Edebiyat: karakter, olay, imge ; ortak: özgürlük, ölüm, adalet"}]},{"c":"11/felsefe","u":"u4","o":"k2","k":"4.2","t":{"tr":"Felsefi roman, felsefi şiir ve edebî metinden argüman çıkarma","en":"The philosophical novel and poem; finding arguments in literature"},"m":"## Edebî Unsura Felsefi Bakış\nEdebiyat ile felsefe iki yönde buluşur. **Edebî unsurlara felsefi bakışta** metindeki zaman, mekân, kişi ya da simge felsefenin sorularıyla okunur: *Dönüşüm*'de böceğe dönüşmek \"İnsanı insan yapan nedir?\" sorusunu açar. **Edebî unsurlarla felsefe yapmada** ise filozof düşüncesini öykü, diyalog ya da şiirle kurar: Platon'un mağara benzetmesi gibi.\n## Felsefi Roman ve Felsefi Şiir\n**Felsefi roman**, olay örgüsünü bir düşünce problemini sınamak için kurar: Camus'nün *Yabancı*'sı anlam, Sartre'ın *Bulantı*'sı varoluş sorununu işler. **Felsefi şiir**, varlık, ölüm ve zaman üzerine imgelerle düşünür: Lucretius *Evrenin Yapısı*'nda atomculuğu şiirle anlatır; Yunus Emre'de \"kendini bilmek\" bilginin amacıdır.\nDikkat edilecek nokta şudur: karakterin söylediği her söz yazarın görüşü **değildir**. Yazar karşıt görüşleri farklı kişilere dağıtabilir.\n## Metinden Argümana\nÖrnek: Bir öyküde kahraman, dostunu korumak için yalan söylüyor. **Soru:** İyi niyet yalanı haklı kılar mı? **Argüman:** Zararı önleyen eylem doğrudur; bu yalan zararı önledi; öyleyse doğrudur. **Karşı görüş:** Kant'a göre yalan evrensel yasa yapılamaz.","q":[{"soru":"Platon mağara benzetmesinde edebî anlatımdan nasıl yararlanır?","cozum":"Zincirli insanlar, gölgeler ve güneş gibi somut imgelerle duyulur dünya ile idealar arasındaki farkı anlatır. Öykü, soyut bilgi kuramını göz önünde canlandırır."},{"soru":"\"Edebiyat duygu, felsefe akıl işidir; ikisi birleşemez.\" görüşünü değerlendir.","cozum":"Görüş, iki alanın ağırlık noktasını doğru sezer ama kesin ayrım aşırıdır. *Hay bin Yakzan* bir öyküyle akıl yürütür; Nietzsche şiirsel dille felsefe yapar. Duygu, argümanın yerini almaz ama problemi görünür kılar."}],"s":["Felsefi roman bir düşünce problemini olay örgüsüyle sınar.","Karakterin sözü yazarın görüşüyle özdeş değildir.","Edebî metinden soru, gerekçe ve karşı görüş çıkarılarak argüman kurulur."],"g":[{"h":"Edebî Unsura Felsefi Bakış","s":"karsi | İki buluşma biçimi | Edebî unsura felsefi bakış / Edebî unsurla felsefe yapma ; Çıkış noktası: edebî eser / felsefi problem ; Örnek: Kafka'yı yabancılaşma açısından okumak / Platon'un mağarası, İbn Tufeyl'in Hay bin Yakzan'ı"},{"h":"Metinden Argümana","s":"akis | Edebî metni felsefi olarak çözümleme | Sahneyi seç > Problemi soru yap > Kişilerin gerekçesini bul > Argümana çevir > Değerlendir ve kendi görüşünü yaz"}]},{"c":"11/felsefe","u":"u5","o":"k1","m":"## Soruları Ayırmak\n\"Hayatın amacı nedir?\" (evrensel) ile \"Benim hayatımı anlamlı kılan nedir?\" (kişisel) farklı sorulardır; birincisine kesin yanıt bulamamak ikincisini boşa çıkarmaz.","q":[{"soru":"\"Mutluluk hazdır\" ile \"mutluluk erdemli yaşamdır\" görüşlerini birer düşünürle eşleştir.","cozum":"Ölçülü haz ve dinginlik Epikuros'a; aklın erdeme uygun etkinliği olarak mutluluk (eudaimonia) Aristoteles'e aittir."}],"s":["Sartre anlamın yaratıldığını, Aristoteles erdemle gerçekleştiğini savunur."],"g":[{"h":"Soruları Ayırmak","s":"agac | Hayatın anlamı üzerine görüşler | Hayatın anlamı var mı? ; Var ve verilmiştir: dinî yaklaşım ; Var ve gerçekleştirilir: Aristoteles, Stoacılar ; Biz yaratırız: Sartre ; Nesnel anlam yoktur: nihilizm ; Çatışmayla yaşanır: Camus"}]},{"c":"11/felsefe","u":"u5","o":"k2","k":"5.2","t":{"tr":"Kaygı, umutsuzluk ve kendi olma üzerine düşünce ortaya koyma","en":"Anxiety, despair and becoming oneself"},"m":"## Kaygı Korkudan Farklıdır\n**Korku** belirli bir nesneye yöneliktir (yılan, sınav). **Kaygı** ise belirsizdir; özgür olduğumuzu ve seçmek zorunda olduğumuzu fark edince ortaya çıkar. **Kierkegaard** kaygıyı \"özgürlüğün baş dönmesi\"ne benzetir: uçurum kenarındaki kişi düşmekten korktuğu kadar, atlama **olanağının kendisinde olmasından** da kaygılanır.\n## Kendi Olma\nKierkegaard'a göre **umutsuzluk**, insanın kendi olmayı istememesi ya da başaramamasıdır. Heidegger \"herkes\" gibi yaşamayı sahici olmayan varoluş sayar: \"Herkes böyle yapıyor\" demek seçimi başkasına devretmektir. Sartre buna **kendini aldatma** der. Kendi olmak, sınırsız bencillik değil; seçiminin sorumluluğunu üstlenmektir.\n## Görüş Oluşturmak\nBir deneme için sağlam yol: önce kavramı tanımla, sonra bir düşünürün argümanını kendi sözlerinle aktar, güçlü bir itirazı ele al ve yaşamdan örnekle kendi yargına var. Örneğin meslek seçiminde ailenin beklentisi ile kendi isteğin çatışıyorsa, \"özgürüm\" demek yetmez; koşulların etkisini de tartışmak gerekir.\n\nBuradaki kaygı ve umutsuzluk **felsefi kavramlardır**. Günlük yaşamı zorlaştıran, uzun süren kaygı ya da umutsuzluk yaşandığında güvendiğin bir yetişkinle ya da okul rehber öğretmeniyle konuşmak gerekir.","q":[{"soru":"\"Başka seçeneğim yoktu\" diyen birine Sartre nasıl yanıt verirdi?","cozum":"Koşullar sınırlayıcı olsa da kabul etmek, direnmek ya da tutum belirlemek yine seçimdir. Seçeneksiz olduğunu ileri sürmek sorumluluktan kaçış, yani kendini aldatma olabilir."},{"soru":"Bir öğrencinin yalnızca arkadaşları istedi diye bir kulübe girmesini \"kendi olma\" açısından değerlendir.","cozum":"Gerekçe başkalarının beklentisiyse seçim sahici sayılmaz. Öğrenci kulübü kendi ilgisiyle düşünüp yine de seçerse aynı eylem sahici olabilir; belirleyici olan eylem değil, gerekçenin sahiplenilmesidir."}],"s":["Korkunun nesnesi bellidir, kaygınınki belirsizdir.","Kendi olmak, seçimin sorumluluğunu üstlenmektir.","Saçma, insanın anlam arayışı ile dünyanın sessizliği arasındaki gerilimdir."],"g":[{"h":"Kaygı Korkudan Farklıdır","s":"karsi | Varoluş kavramları | Anlamı / Düşünür ; Kaygı: olanakların farkına varmak / Kierkegaard, Heidegger ; Umutsuzluk: kendi olamamak / Kierkegaard ; Sahicilik: ölümlü olduğunu bilerek kendi seçimini yaşamak / Heidegger ; Saçma: anlam arayışına dünyanın sessiz kalması / Camus"},{"h":"Kendi Olma","s":"akis | Kendi olmaya doğru | Farkına varma: seçim yapıyorum > Kaygı: sonuç belirsiz > Karar: gerekçemi biliyorum > Sorumluluk: sonucu üstlenirim"}]},{"c":"11/felsefe","u":"u6","o":"k1","m":"## Hukukun Dayanağı\n**Suç**, yasanın yasakladığı eylem; **ceza**, buna bağlanan yaptırımdır. \"Kanunsuz suç ve ceza olmaz\" ilkesi bireyi keyfî yönetime karşı korur. Cezanın gerekçesi de tartışılır: karşılık verme, caydırma, topluma kazandırma.","q":[{"soru":"Yalan söylemek genelde ayıplanır ama her yalan suç değildir. Bu, ahlak–hukuk ilişkisi hakkında ne gösterir?","cozum":"İki alan kesişir fakat çakışmaz. Mahkemede yalan tanıklık hem ahlaka hem yasaya aykırıdır; arkadaşa söylenen yalan ise yalnız ahlaki kınama doğurur."}],"s":["Pozitif hukuk yürürlükteki yasayı, doğal hukuk evrensel ilkeyi esas alır."],"g":[{"h":"Hukukun Dayanağı","s":"karsi | Doğal ve pozitif hukuk | Doğal hukuk / Pozitif hukuk ; Kaynak: akıl, insan doğası / yetkili makamın koyduğu yasa ; Değişir mi: evrensel sayılır / yere ve zamana göre değişir ; Adaletsiz yasa: gerçek hukuk değildir / geçerlidir, ahlaken eleştirilebilir"}]},{"c":"11/felsefe","u":"u6","o":"k2","k":"6.2","t":{"tr":"Hak, özgürlük ve hakkaniyet: hukuk sorunları üzerine düşünme","en":"Rights, freedom and equity: reasoning about legal problems"},"m":"## Hak ve Özgürlüğün Hukuki Temeli\n**Hak**, hukukun kişiye tanıdığı ve koruduğu yetkidir; **özgürlük**, başkasının hakkını çiğnemeden seçim yapabilmektir. **Mill**'in zarar ilkesine göre özgürlük ancak başkalarına zararı önlemek için sınırlanabilir. Bir sınırlamayı değerlendirirken üç soru sorulur: *Yasal dayanağı var mı? Meşru bir amacı var mı? Amaca göre ölçülü mü?*\n## Hakkaniyet\nYasa geneldir, olaylar tek tektir. **Aristoteles**'e göre **hakkaniyet**, yasanın genelliğinden doğan eksikliği somut olayda düzeltmektir. Hız sınırını aşan sürücünün ağır hastayı hastaneye yetiştirmesi buna örnektir: kural geçerlidir ama durum değerlendirilir. Hakkaniyet keyfîlik değildir; gerekçesi açıklanabilir ve benzer olaylara uygulanabilir olmalıdır.\n## Temel Sorunlar\nRawls, adil kuralları **bilgisizlik peçesi** arkasında, toplumdaki yerini bilmeden seçilecek kurallar olarak düşünür. Yazacağın metinde bir sorunu (örneğin okulda kamera kullanımını) seç: güvenlik hakkı ile özel yaşamın gizliliğini karşı karşıya koy, ölçülülükle tartış.","q":[{"soru":"Bütün okulda, tuvalet önleri dâhil, sürekli kamera kaydını ölçülülük açısından değerlendir.","cozum":"Güvenlik meşru amaçtır; fakat özel yaşamı ağır biçimde etkileyen yerlerde kayıt, amaca göre fazladır. Girişlere kamera, sınırlı saklama süresi ve bilgilendirme daha hafif seçeneklerdir; sınırsız kayıt ölçülü sayılamaz."},{"soru":"\"Yasa herkese eşit uygulanıyorsa adildir.\" görüşüne bir itiraz geliştir.","cozum":"İçeriği haksız olan bir yasa herkese eşit uygulansa da adil olmaz. Ayrıca farklı durumdaki kişilere aynı kuralı uygulamak eşitsizliği büyütebilir; hakkaniyet bu noktada gerekir."}],"s":["Hakkaniyet, genel yasayı somut olayın koşullarına göre adil uygulamaktır.","Hak sınırlaması yasal, meşru amaçlı ve ölçülü olmalıdır.","Rawls'un bilgisizlik peçesi, tarafsız kural seçimi için düşünce deneyidir."],"g":[{"h":"Hak ve Özgürlüğün Hukuki Temeli","s":"akis | Bir sınırlamayı sınamak | Hak: hangisi etkileniyor? > Yasa: açık dayanak var mı? > Amaç: neyi koruyor? > Ölçü: daha hafif bir yol var mı?"},{"h":"Hakkaniyet","s":"karsi | Birbirine karışan kavramlar | Anlamı / Sınavda aynı soru, görme güçlüğü olan öğrenci ; Eşitlik: herkese aynı davranmak / herkese aynı kitapçık ; Hakkaniyet: farkı gözeterek adil davranmak / büyük puntolu kitapçık ve ek süre"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
