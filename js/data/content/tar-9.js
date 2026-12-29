/* =========================================================
   9. Sınıf Tarih — kazanım konu anlatım notları
   Kaynak: kullanıcının verdiği "9. Sınıf Tarih Ders Kitabı Ayrıntılı Kazanım Konu Anlatım Notları" (3 ünite).
   Kazanım kodları kaynaktaki bölüm numaralarıdır. Kaynaktaki yazım ve küçük bilgi hataları düzeltildi; tablolar ve örnek sorular eklendi.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["9/tarih"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Geçmişin İnşa Sürecinde Tarih",
   "en": "Unit 1: History in the Construction of the Past"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "TAR.9.1.1",
    "title": {
     "tr": "Tarih öğrenmenin faydaları",
     "en": "The benefits of learning history"
    },
    "content": {
     "anlatim": "# Tarih Öğrenmenin Faydaları\n\n| Fayda | Açıklama |\n|---|---|\n| **Millî bilinç ve aidiyet** | Tarih bilinci milletin birliğinden, ortak duygularından ve geçmişteki mücadelelerinden beslenir; vatan ve bayrak sevgisi, bağımsızlık, cesaret ve dayanışmayı geliştirir. |\n| **Toplumsal hafıza** | Bireyin hafızası ne kadar önemliyse toplumun geçmişini bilmesi de o kadar hayatidir. Geçmişini bilmeyen toplum **kimliğini kaybeder**, süreklilik sağlayamaz. |\n| **Geleceğe yön verme** | Geçmiş olayların **neden ve sonuçları** incelenerek geleceğe dair öngörülerde bulunulur, benzer hataların tekrarı önlenir. |\n| **Çok yönlü düşünme ve empati** | Olayları tek taraflı değerlendirmemeyi, **o günün şartlarına** (siyasi, sosyal, ekonomik) göre incelemeyi, sorgulamayı ve empati kurmayı öğretir. |\n| **Kültürel mirasa sahip çıkma** | Tarihî eserlerin ve arkeolojik buluntuların korunması, yurt dışına kaçırılan eserlerin (ör. **Karun hazineleri**, **Çingene Kızı mozaiği** parçaları) geri getirilmesi ulusal bir ödevdir. |\n\n> Atatürk: *\"Türk çocuğu ecdadını tanıdıkça daha büyük işler yapmak için kendinde kuvvet bulacaktır.\"*\n\n### Dikkat: \"O günün şartlarına göre değerlendirme\"\n\nGeçmişteki bir olayı bugünün değer yargılarıyla yargılamak **anakronizm** (zaman yanılgısı) hatasıdır. Tarihçi olayı kendi dönemi içinde anlamaya çalışır.",
     "ornekler": [
      {
       "soru": "Bir öğrenci, Orta Çağ'daki bir hükümdarın kararını \"Bugünkü insan hakları anlayışına uymuyor, o hâlde tamamen yanlıştı\" diye değerlendiriyor. Bu değerlendirmedeki hata nedir?",
       "cozum": "Olayı **o günün şartlarına göre değil**, bugünün değer yargılarıyla değerlendirmiş → **anakronizm** hatası. Tarih öğrenmek olayları kendi dönemi içinde, çok yönlü değerlendirmeyi gerektirir."
      },
      {
       "soru": "Yurt dışına kaçırılan tarihî eserlerin geri getirilmesi tarih öğrenmenin hangi faydasıyla ilgilidir?",
       "cozum": "**Kültürel mirasa sahip çıkma** (ve toplumsal hafızanın korunması)."
      }
     ],
     "ozet": [
      "Faydalar: millî bilinç, toplumsal hafıza, geleceğe yön verme, çok yönlü düşünme/empati, kültürel mirası koruma.",
      "Olaylar o günün şartlarına göre değerlendirilir (anakronizmden kaçınılır).",
      "Geçmişini bilmeyen toplum kimliğini kaybeder."
     ]
    }
   },
   {
    "id": "k2",
    "code": "TAR.9.1.2",
    "title": {
     "tr": "Tarihin doğası: konu, unsurlar ve temel kavramlar",
     "en": "The nature of history: subject, elements and key concepts"
    },
    "content": {
     "anlatim": "# Tarihin Konusu\n\nTarihin temel konusu **insandır**: insanların geçmişteki faaliyetleri, toplumsal değişimler, ekonomik ve kültürel koşullar. Astronomi veya yanardağ püskürmesi gibi doğa olayları **insana doğrudan bağlı olmadığı sürece** tarihin alanı dışındadır.\n\n# Tarihsel Bilginin Temel Unsurları\n\n1. **İnsan** — geçmişten bugüne insan faaliyetleri\n2. **Kaynak** — geçmiş olayların izlerini taşıyan eşya, mimari yapı, yazılı belgeler\n3. **Tarihçi** — kaynakları yöntemle inceleyen, sorgulayan ve yorumlayan kişi\n\n# Tarih ile Fen Bilimleri Arasındaki Farklar\n\n| Fen bilimleri | Tarih |\n|---|---|\n| Olaylar laboratuvarda **tekrarlanabilir** | Tarihsel olaylar **tekrar gözlemlenemez**, laboratuvarda yinelenemez |\n| **Kesin yasalara** dayanır (ör. kütle çekim yasası) | **Belgelere dayalı çıkarım ve yorumlara** dayanır |\n| Deney ve gözlem | Kaynak inceleme ve eleştiri |\n| — | Yeni belgeler bulundukça bilgi **değişebilir** |\n\n# Temel Kavramlar\n\n| Kavram | Tanım | Örnek |\n|---|---|---|\n| **Olay** | Belirli bir zamanda, **kısa sürede** meydana gelen **somut ve özel** gelişme | Malazgirt Savaşı, İstanbul'un Fethi |\n| **Olgu** | Bir olaydan sonra başlayan **uzun süreli, soyut ve genel** süreç | Anadolu'nun Türkleşmesi, Sanayi Devrimi |\n| **Kronoloji** | Olayların **zaman sırasına** konulması | — |\n| **Değişim ve süreklilik** | Toplumların nasıl değiştiği ve neyin sürdüğü | Dil ve geleneklerin süregelmesi |",
     "ornekler": [
      {
       "soru": "\"Malazgirt Savaşı\" ile \"Anadolu'nun Türkleşmesi\" arasındaki fark nedir?",
       "cozum": "Malazgirt Savaşı (1071) belirli bir tarihte kısa sürede gerçekleşen **somut bir olaydır**. Anadolu'nun Türkleşmesi ise bu savaştan sonra başlayan, **uzun süreli ve soyut** bir süreçtir → **olgu**."
      },
      {
       "soru": "Tarihsel bilgi neden fen bilimlerindeki yasalar gibi kesin değildir?",
       "cozum": "Tarihsel olaylar **tekrarlanamaz** ve laboratuvarda gözlemlenemez; bilgi **belgelere dayalı yorumlara** dayanır ve **yeni belgeler bulundukça değişebilir**."
      }
     ],
     "ozet": [
      "Tarihin konusu insandır.",
      "Unsurlar: insan, kaynak, tarihçi.",
      "Tarihsel olaylar tekrarlanamaz; bilgi yoruma dayanır ve değişebilir.",
      "Olay = kısa, somut, özel · Olgu = uzun, soyut, genel.",
      "Kronoloji: olayları zaman sırasına koymak."
     ]
    }
   },
   {
    "id": "k3",
    "code": "TAR.9.1.3",
    "title": {
     "tr": "Tarihsel bilginin üretim süreci ve yardımcı bilimler",
     "en": "How historical knowledge is produced; auxiliary sciences"
    },
    "content": {
     "anlatim": "# Tarihsel Bilginin Üretim Süreci (6 Aşama)\n\nTarihçi geçmişi aydınlatırken bir dedektif gibi sistematik ve aşamalı bir yöntem izler:\n\n1. **Konu veya sorun belirleme** — konunun **zaman, mekân ve içerik** sınırları belirlenir.\n2. **Kaynaklardan bilgi toplama** — kütüphane, arşiv, müze ve dijital ortamlarda **birinci el** (olay tanığı / döneme ait) ve **ikinci el** (sonradan yazılmış) kaynaklar taranır.\n3. **Kaynağı inceleme** — kaynağın türü, yazarı, tarihi, dijital kimliği saptanır; çelişki veya ön yargı olup olmadığı tespit edilir.\n4. **Kaynağı sorgulama (tenkit)** — kaynak **sınırlılık, geçerlilik ve güvenilirlik** açısından eleştiriye tabi tutulur.\n5. **Kaynağı yorumlama** — veriler o dönemin şartları göz önünde bulundurularak eleştirel gözle anlamlandırılır.\n6. **Kanıta dayalı ürün oluşturma** — bilgiler özgün bir esere (makale, kitap) dönüştürülür; bilimsel etik gereği **kaynakça/atıf** kullanılır.\n\n### Birinci el – ikinci el kaynak\n\n| Birinci el | İkinci el |\n|---|---|\n| Olayın tanığı ya da döneme ait | Olaydan sonra, başka kaynaklardan yararlanılarak yazılmış |\n| Kitabe, ferman, mektup, sikke, dönemin gazetesi | Tarih kitapları, ansiklopediler, araştırma makaleleri |\n\n# Tarihe Yardımcı Bilimler\n\n| Bilim | Alanı |\n|---|---|\n| **Arkeoloji** | Kazı bilimi |\n| **Paleografi** | Eski yazıları okuma |\n| **Epigrafi** | Kitabe (yazıt) bilimi |\n| **Nümismatik** | Para (sikke) bilimi |\n| **Kronoloji** | Zaman bilimi, takvimler |\n| **Filoloji** | Dil bilimi |\n| **Kimya** | **Karbon-14** yöntemiyle yaş tespiti |\n| **Antropoloji** | İnsanın fiziki ve kültürel özellikleri |\n| **Etnografya** | Toplulukların kültürü, gelenekleri |\n| **Diplomatik** | Resmî belgelerin biçimi ve özellikleri |\n| **Heraldik** | Arma, bayrak, mühür bilimi |",
     "ornekler": [
      {
       "soru": "Bir tarihçi, bir fermanın sahte olup olmadığını anlamak için mühür ve yazı biçimini inceliyor. Bu hangi aşamadır ve hangi yardımcı bilimlerden yararlanır?",
       "cozum": "**Kaynağı sorgulama (tenkit)** aşaması — güvenilirlik kontrolü. Belgenin biçimi için **diplomatik**, yazısı için **paleografi**, mührü için **heraldik**ten yararlanır."
      },
      {
       "soru": "Bir kazıda bulunan ahşap bir eşyanın yaşı nasıl belirlenir?",
       "cozum": "**Kimya** bilimindeki **karbon-14** yöntemiyle; kazı çalışması ise **arkeoloji**nin alanıdır."
      }
     ],
     "ozet": [
      "6 aşama: konu belirleme → bilgi toplama → inceleme → sorgulama (tenkit) → yorumlama → ürün (kaynakça).",
      "Birinci el: döneme ait/tanık · İkinci el: sonradan yazılmış.",
      "Epigrafi kitabe, nümismatik para, paleografi eski yazı, heraldik arma-mühür.",
      "Karbon-14 → kimya."
     ]
    }
   },
   {
    "id": "k4",
    "code": "TAR.9.1.4",
    "title": {
     "tr": "Tarih araştırma ve yazımında dijital dönüşüm",
     "en": "Digital transformation in historical research"
    },
    "content": {
     "anlatim": "# Dijital Tarih\n\nBilgi işlem teknolojilerinin gelişmesiyle arşiv belgelerinin, yazılı ve görsel kaynakların **dijital ortama aktarılması, taranması ve analiz edilmesidir**.\n\n### Kaynak türleri\n\n| Doğuştan dijital | Sonradan dijitalleştirilmiş |\n|---|---|\n| E-kitaplar, genel ağ siteleri, e-postalar | Taranarak bilgisayara aktarılan eski belgeler, fotoğraflar |\n\n### Dijital araştırma yöntemleri\n\n- **Büyük veri** ve **veri madenciliği**\n- **Coğrafi bilgi sistemleri (CBS)** — ticaret yolları, göçler, savaş alanlarının haritalanması\n- **Yapay zekâ** araçları — binlerce belgenin hızla taranması\n- **Uzak okuma:** Tek tek metinleri ayrıntılı okumak (**yakın okuma**) yerine binlerce belgeyi birlikte inceleyerek geniş ölçekli **eğilimleri** ve **ilişki ağlarını** (mektup ağları, ticaret yolları) ortaya çıkarmak.\n\n### Etik ve yasal kurallar\n\nDijitalleşme kolaylık sağlasa da **telif haklarına**, **veri gizliliğine** ve **bilimsel etik** kurallarına uymak zorunludur.",
     "ornekler": [
      {
       "soru": "Bir tarihçi, Osmanlı dönemine ait 50.000 tüccar mektubunu yazılımla tarayarak hangi şehirlerin birbiriyle en çok yazıştığını haritalandırıyor. Hangi yöntemi kullanmaktadır?",
       "cozum": "**Uzak okuma** (büyük veri / veri madenciliği ve CBS ile). Tek tek metinleri okumak yerine geniş ölçekli ilişki ağlarını ortaya çıkarıyor."
      },
      {
       "soru": "Bir müze kataloğunun web sitesi ile taranarak PDF'e aktarılmış 18. yüzyıl defteri arasındaki fark nedir?",
       "cozum": "Web sitesi **doğuştan dijital**, taranmış defter ise **sonradan dijitalleştirilmiş** kaynaktır."
      }
     ],
     "ozet": [
      "Dijital tarih: kaynakların dijitale aktarılması ve analizi.",
      "Doğuştan dijital ↔ sonradan dijitalleştirilmiş.",
      "Uzak okuma: büyük ölçekli eğilim ve ağları görmek.",
      "Telif, veri gizliliği, bilimsel etik."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Eski Çağ Medeniyetleri",
   "en": "Unit 2: Ancient Civilisations"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "TAR.9.2.1",
    "title": {
     "tr": "Tarım Devrimi ve Eski Çağ'a etkileri",
     "en": "The Agricultural Revolution and its effects"
    },
    "content": {
     "anlatim": "# Avcı-Toplayıcı Yaşamdan Yerleşik Hayata\n\n| Çağ | Yaşam |\n|---|---|\n| **Paleolitik (Eski Taş)** | Mağaralarda yaşam, avcılık ve toplayıcılık |\n| **Mezolitik (Orta Taş)** | Avcı-toplayıcılık sürer; geçiş dönemi |\n| **Neolitik (Yeni Taş)** | Buzulların erimesi, iklimin yumuşaması → bitki ve hayvanların **evcilleştirilmesi** → **Tarım (Neolitik) Devrimi** |\n\n# Tarım Devrimi'nin Gerçekleştiği Bölgeler\n\n| Bölge | Ürün |\n|---|---|\n| **Mezopotamya** (Fırat-Dicle arası) | **Buğday ve arpa** |\n| **Doğu Asya** (Çin: Sarı Irmak ve Gök Irmak çevresi) | **Pirinç (çeltik)** |\n| **Orta Amerika** | Teosinte bitkisinden **mısır** |\n\n# Tarım Devrimi'nin Sonuçları\n\n- Kalıcı köy ve kasabalar kuruldu — Anadolu'da **Çatalhöyük, Aşıklı Höyük, Hacılar**.\n- Tarımsal üretim fazlası olan **artı ürün** ortaya çıktı.\n- Ürünlerin depolanması, korunması ve nüfus artışıyla **özel mülkiyet**, **sınıflı toplum** ve **takas ekonomisi** doğdu.\n- Ürünlerin ve vergilerin kayıt altına alınması ihtiyacı **yazının icadını** tetikledi (**MÖ 3200 — Sümerler**, çivi yazısı).\n\n> Zincir: **evcilleştirme → yerleşik hayat → artı ürün → mülkiyet ve sınıflar → kayıt ihtiyacı → yazı**",
     "ornekler": [
      {
       "soru": "Artı ürünün ortaya çıkması hangi sonuçlara yol açmıştır?",
       "cozum": "Ürünlerin depolanıp korunması gerekti; **özel mülkiyet**, **sınıflı toplum** ve **takas ekonomisi** doğdu; kayıt ihtiyacı da **yazının icadını** hazırladı."
      },
      {
       "soru": "Çatalhöyük hangi çağın ve hangi gelişmenin Anadolu'daki örneğidir?",
       "cozum": "**Neolitik (Yeni Taş) Çağ**'ın ve **Tarım Devrimi** ile başlayan **yerleşik hayatın** örneğidir."
      }
     ],
     "ozet": [
      "Neolitik Çağ: evcilleştirme → Tarım Devrimi.",
      "Mezopotamya: buğday-arpa · Çin: pirinç · Orta Amerika: mısır.",
      "Sonuçlar: yerleşik hayat, artı ürün, mülkiyet, sınıflar, takas, yazı.",
      "Yazı: MÖ 3200, Sümerler."
     ]
    }
   },
   {
    "id": "k2",
    "code": "TAR.9.2.2",
    "title": {
     "tr": "Eski Çağ'da yönetenler ve savaşanlar",
     "en": "Rulers and warriors in the ancient world"
    },
    "content": {
     "anlatim": "# Mezopotamya Medeniyetleri\n\n| Medeniyet | Öne çıkan özellik |\n|---|---|\n| **Sümerler** | **Site** denilen şehir devletleri (Ur, Uruk, Lagaş); kral **\"ensi\"/\"patesi\"** unvanıyla başrahip, başkomutan ve başyargıçtı |\n| **Akadlar** | **Sargon** ile ilk merkezî imparatorluk modeli; krallar **\"tanrı-kral\"** ilan edildi |\n| **Asurlular** | Güçlü ordu ve sert yönetim; Anadolu'da **ticaret kolonileri** (Kültepe/Kaniş) kurarak **yazıyı Anadolu'ya getirdiler** |\n| **Babilliler** | **Hammurabi** ile merkeziyetçi mutlak krallık |\n\n# Mısır Medeniyeti\n\n- **Nil** çevresinde kuruldu. Kral **firavun**, tanrının yeryüzündeki temsilcisi kabul edilir ve **mutlak** güce sahipti.\n- Güçlü merkezî ordu; anıt mezarlar (**piramitler**).\n\n# Anadolu Medeniyetleri\n\n| Medeniyet | Merkez | Öne çıkan özellik |\n|---|---|---|\n| **Hititler** | Hattuşaş | Krallık; soylulardan oluşan **Pankuş Meclisi**; kral aynı zamanda başrahip ve başkomutan; kraliçe **Tavananna** |\n| **Urartular** | Tuşpa (Van) | Güçlü kaleler, su kanalları; dağlık bölge medeniyeti |\n| **Frigler** | Gordion | Tarımı ve **sabanı koruyan sert kanunlar** |\n| **Lidyalılar** | Sardes | **Parayı icat ettiler**; ticaret ve Kral Yolu'nun batı ucu |\n\n# Avrupa Medeniyetleri\n\n- **Yunan şehir devletleri (polis):** **Atina** (demokrasi, donanma) ve **Sparta** (oligarşi, kara ordusu).\n- **Roma:** **Krallık → cumhuriyet → imparatorluk**; güçlü **lejyon** orduları ve geniş yol ağıyla Akdeniz'e hâkim oldu.\n\n# Türkistan (Orta Asya) Medeniyetleri\n\n- **İskitler (Sakalar):** Atı evcilleştirip savaşta etkili kullanan konargöçer topluluk.\n- **Asya Hun Devleti:** Türk tarihinin bilinen **ilk teşkilatlı devleti**.\n  - Hükümdar unvanları: **şanyü, kağan, han**.\n  - Yönetme yetkisinin Tanrı tarafından verildiğine inanılan **kut** anlayışı.\n  - **Mete Han:** ordu için **onlu sistem** ve **Turan (hilal/kapan) taktiği**.",
     "ornekler": [
      {
       "soru": "Asurluların Anadolu tarihi açısından en önemli katkısı nedir?",
       "cozum": "Kültepe (Kaniş) gibi **ticaret kolonileri** aracılığıyla **yazıyı Anadolu'ya getirmeleri**; böylece Anadolu'da **tarih çağları** başlamıştır."
      },
      {
       "soru": "Hükümdarlık yetkisinin Tanrı tarafından verildiği inancı Türklerde hangi kavramla ifade edilir? Mısır'daki karşılığı nedir?",
       "cozum": "Türklerde **kut** anlayışı. Mısır'da firavun **tanrının yeryüzündeki temsilcisi** sayılır; her ikisinde de yönetim yetkisi ilahi kaynaklı kabul edilir."
      },
      {
       "soru": "Hititlerdeki Pankuş Meclisi'nin varlığı kralın yetkileri hakkında ne söyler?",
       "cozum": "Kralın yanında soylulardan oluşan bir meclis bulunması, kralın yetkilerinin **belli ölçüde sınırlandırıldığını** gösterir (mutlak monarşi değildir)."
      }
     ],
     "ozet": [
      "Sümer: site, ensi/patesi · Akad: Sargon, ilk imparatorluk · Asur: Kültepe, yazı Anadolu'ya · Babil: Hammurabi.",
      "Mısır: firavun, mutlak güç, piramitler.",
      "Hitit: Hattuşaş, Pankuş · Urartu: Tuşpa · Frig: Gordion, saban kanunu · Lidya: Sardes, para.",
      "Atina demokrasi/donanma · Sparta oligarşi/kara ordusu · Roma: krallık → cumhuriyet → imparatorluk.",
      "Asya Hun: ilk teşkilatlı Türk devleti; kut; Mete Han: onlu sistem, Turan taktiği."
     ]
    }
   },
   {
    "id": "k3",
    "code": "TAR.9.2.3",
    "title": {
     "tr": "Eski Çağ'da hukuk",
     "en": "Law in the ancient world"
    },
    "content": {
     "anlatim": "# Eski Çağ Hukuk Sistemleri\n\n| Hukuk | Özellik |\n|---|---|\n| **Urkagina Kanunları** (Lagaş, Sümer) | Bilinen **ilk yazılı kanunlar**; adalet ve hürriyeti sağlama amaçlı |\n| **Hammurabi Kanunları** (Babil) | **Kısasa kısas** ilkesi; **sınıf farkına** (soylu–köle) göre değişen ağır cezalar |\n| **Hitit hukuku** | İnsan ilişkilerini, tarımı ve evliliği korur; çoğu suçta ölüm yerine **para cezası (tazminat)** |\n| **Roma hukuku** | **Patriciler** (soylular) ile **plebler** (halk) arasındaki mücadeleler sonucu bronz levhalara yazılan **12 Levha Kanunları**; modern Avrupa hukukunun temeli |\n| **Türk töre hukuku** | **Yazısız** kurallar; kaynağı Gök Tanrı inancı ve **kurultay** kararları; **eşit suça eşit ceza**; konargöçer yaşam nedeniyle uzun süreli **hapis cezası yok**; vatana ihanet gibi ağır suçlar ölümle cezalandırılır |\n\n### Karşılaştırma ipuçları\n\n- **Kısas + sınıf ayrımı** → Hammurabi\n- **Tazminat / para cezası** → Hititler\n- **Yazısız + eşitlik + hapis yok** → Türk töresi\n- **Halkın mücadelesiyle yazılı hâle gelen hukuk** → Roma (12 Levha)",
     "ornekler": [
      {
       "soru": "\"Aynı suçu işleyen bir soylu ile bir köleye farklı cezalar verilir.\" Bu ilke hangi hukuk sistemine aittir? Türk töresi bu konuda nasıl farklıdır?",
       "cozum": "**Hammurabi Kanunları**'na. Türk töresinde ise **eşit suça eşit ceza** ilkesi vardır; ceza kişinin sınıfına göre değişmez."
      },
      {
       "soru": "Türk töresinde uzun süreli hapis cezası olmamasının sebebi nedir?",
       "cozum": "Türklerin **konargöçer (göçebe)** yaşam tarzı; sürekli yer değiştiren bir toplumda hapishane gibi kalıcı yapılar kullanışlı değildir."
      }
     ],
     "ozet": [
      "Urkagina: ilk yazılı kanunlar.",
      "Hammurabi: kısasa kısas + sınıf farkı.",
      "Hitit: para cezası (tazminat).",
      "Roma: patrici–pleb mücadelesi → 12 Levha → modern hukukun temeli.",
      "Töre: yazısız, kurultay, eşit suça eşit ceza, hapis yok."
     ]
    }
   },
   {
    "id": "k4",
    "code": "TAR.9.2.4",
    "title": {
     "tr": "Eski Çağ'da inanç, bilim ve sanat",
     "en": "Belief, science and art in the ancient world"
    },
    "content": {
     "anlatim": "# İnanç Anlayışları\n\n- Eski Çağ medeniyetlerinin çoğunda (Mezopotamya, Mısır, Hitit, Yunan) **çok tanrılı** dinler hâkimdi.\n- **Mısır:** Ölümden sonra yaşam inancı → **mumyalama** ve **piramitler**.\n- **Hititler:** Pek çok tanrıyı kabul ettikleri için **\"bin tanrılı halk\"** olarak anılır.\n- **Türkler:** **Gök Tanrı** inancı ve ahiret inancının izleri (**uçmağ** = cennet, **tamu** = cehennem); mezarların üzerine **balbal** taşları dikilirdi.\n\n# Bilimsel Gelişmeler\n\n| Medeniyet | Gelişme | Neden |\n|---|---|---|\n| **Mezopotamya** | Astronomi, **Ay takvimi** | **Zigguratların** gözlemevi olarak kullanılması |\n| **Mısır** | Geometri ve matematik | **Nil'in taşma** zamanını hesaplama ve arazi ölçümü ihtiyacı |\n| **Mısır** | Tıp ve anatomi | **Mumyalama** |\n| **Mısır** | **Güneş takvimi** | Nil taşkınları ve tarım takvimi |\n\n# Sanat ve Mimari\n\n- Tapınaklar, saraylar, anıt mezarlar (**piramitler**)\n- Kabartmalar (**steller**, Asur duvar kabartmaları), heykeller (**lamassu**)\n- Türklerde halı-kilim dokumacılığı — **Pazırık halısı** (bilinen en eski düğümlü halı)",
     "ornekler": [
      {
       "soru": "Mısır'da geometrinin gelişmesinin coğrafi sebebi nedir?",
       "cozum": "**Nil Nehri'nin taşması.** Taşkınlardan sonra arazi sınırlarının yeniden ölçülmesi ve taşma zamanının hesaplanması ihtiyacı geometri ve matematiği geliştirmiştir."
      },
      {
       "soru": "Türklerde mezarların üzerine dikilen balbal taşları neyi gösterir?",
       "cozum": "Türklerde **ölümden sonra yaşam (ahiret) inancının** varlığını gösterir."
      }
     ],
     "ozet": [
      "Çok tanrılı inançlar yaygın; Hititler \"bin tanrılı\".",
      "Mısır: mumyalama → tıp; Nil → geometri; Güneş takvimi.",
      "Mezopotamya: ziggurat → astronomi; Ay takvimi.",
      "Türkler: Gök Tanrı, uçmağ-tamu, balbal, Pazırık halısı."
     ]
    }
   },
   {
    "id": "k5",
    "code": "TAR.9.2.5",
    "title": {
     "tr": "Türklerde konargöçer yaşam",
     "en": "Nomadic pastoral life among the Turks"
    },
    "content": {
     "anlatim": "# Konargöçer Yaşam Nedir?\n\n**Konargöçer** (göçebe) yaşam; hayvan sürülerine **otlak ve su** bulmak için mevsimlere göre yer değiştiren, ama rastgele değil **belirli yaylak–kışlak düzeni** içinde hareket eden yaşam biçimidir. Orta Asya bozkırlarında iklimin **karasal**, tarıma uygun alanların sınırlı olması bu yaşamı belirlemiştir.\n\n- **Yaylak:** Yazın çıkılan serin ve otu bol yüksek alanlar.\n- **Kışlak:** Kışın korunaklı vadilerde ve nehir kenarlarında kalınan yerler.\n- **Ekonomi:** At, koyun, keçi, sığır ve deve yetiştiriciliği; et, süt, yün, deri. Gerektiğinde avcılık, sınırlı tarım ve yerleşik toplumlarla **ticaret** (İpek Yolu).\n\n# Konargöçer Yaşamın İzleri\n\n| Alan | Özellikler |\n|---|---|\n| **Konut** | Kolay sökülüp taşınabilen **otağ / çadır (yurt)**; keçeden yapılır |\n| **Ulaşım ve savaş** | **At** hayatın merkezidir; atlı okçuluk, hızlı hareket; **Turan taktiği** (sahte geri çekilme) |\n| **Teknoloji** | Üzengi, eyer, **demir işçiliği** (Göktürklerin Altay'da demircilik yapması), keçecilik, dokumacılık |\n| **Beslenme** | Kımız, ayran, yoğurt, kurut, kavurma, pastırma gibi **saklanabilir** yiyecekler |\n| **Giyim** | Ata binmeye uygun **pantolon, çizme, kaftan**; deri ve yün |\n| **Sanat** | Taşınabilir eşyalara uygulanan **hayvan üslubu** süslemeler, halı-kilim, kemer tokaları |\n| **Toplum** | Aile (oguş) → boy → budun → il (devlet); **kurultay**, töre |\n| **Hukuk** | Yazılı olmayan **töre**; sürekli göç edilen toplumda hapis yerine para ve bedensel cezalar |\n\n# Arkeolojik Kanıtlar\n\n- **Pazırık kurganı** (Altaylar, MÖ IV.–III. yüzyıl): Bilinen **en eski düğümlü halı**, at koşum takımları, keçe süslemeler.\n- **Esik kurganı** (Kazakistan): **Altın Elbiseli Adam**; binlerce altın süslemeli giysi.\n- **Kurganlar:** Konargöçer liderler için yapılan mezar tümsekleri; eşyaları ve atlarıyla gömülmeleri ölümden sonraki hayata inancı gösterir.\n\n# Dünü ve Bugünü Karşılaştırma\n\n| Geçmişte | Günümüzde |\n|---|---|\n| Orta Asya bozkırlarında yaylak–kışlak göçü | Anadolu'da **Yörükler** ve yayla geleneği; Kırgızistan ve Moğolistan'da yaylacılık |\n| Keçe çadır | Yayla evleri, karavanlar, yazın kurulan çadırlar |\n| At ile ulaşım | Kamyonlarla sürü taşımacılığı |\n| Sözlü kültür, destanlar | Âşıklık geleneği, **Dünya Göçebe Oyunları** |\n\n**Türk kültüründeki yeri:** Misafirperverlik, dayanışma, ata ve doğaya verilen değer, **töre** anlayışı, kadının toplumsal hayattaki etkin rolü (hatun), bugün de Türk kültürünün önemli öğeleri arasındadır.",
     "ornekler": [
      {
       "soru": "Konargöçer Türk toplumlarında hapis cezası yerine para ve bedensel cezaların uygulanmasının nedeni nedir?",
       "cozum": "Sürekli yer değiştiren bir toplumda **kalıcı hapishane** kurmak ve mahkûmu taşımak mümkün değildi. Cezalar bu yüzden **hızlı uygulanabilir** nitelikteydi; bu durum yaşam biçiminin hukuku nasıl etkilediğini gösterir."
      },
      {
       "soru": "Pazırık kurganında bulunan halı ve at koşum takımları konargöçer yaşam hakkında hangi çıkarımları yapmamızı sağlar?",
       "cozum": "Düğümlü halının varlığı **dokumacılığın** ileri düzeyde olduğunu; at koşum takımları ve atların birlikte gömülmesi **atın** hayatın merkezinde yer aldığını ve **ölümden sonra hayata** inanıldığını gösterir. Yazılı kaynakların az olduğu bu toplumları anlamada **arkeolojik buluntular** birincil kaynaktır."
      }
     ],
     "ozet": [
      "Konargöçer yaşam: hayvancılığa dayalı, yaylak–kışlak düzeninde mevsimlik göç.",
      "İzleri: otağ (keçe çadır), at kültürü, demircilik, kımız, pantolon, hayvan üslubu, töre ve kurultay.",
      "Kanıtlar: Pazırık (en eski düğümlü halı), Esik (Altın Elbiseli Adam); bugünkü izi Yörükler ve yayla geleneği."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Orta Çağ Medeniyetleri",
   "en": "Unit 3: Medieval Civilisations"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "TAR.9.3.1",
    "title": {
     "tr": "Orta Çağ'daki kitlesel göçler",
     "en": "Mass migrations in the Middle Ages"
    },
    "content": {
     "anlatim": "# Orta Çağ'ın Zaman Aralığı\n\nOrta Çağ, **Kavimler Göçü (375)** / **Batı Roma'nın yıkılışı (476)** ile **İstanbul'un Fethi (1453)** arasındaki dönemi kapsar.\n\n# Kavimler Göçü (375)\n\nAsya içlerinden batıya ilerleyen **Hunların** önünden kaçan **Germen kavimleri** (Ostrogotlar, Vizigotlar, Vandallar vb.) Avrupa içlerine göç etti; büyük bir kitlesel hareket yaşandı.\n\n### Sonuçları\n\n- **Roma İmparatorluğu 395**'te **Doğu** ve **Batı** olarak ikiye ayrıldı.\n- **Batı Roma** barbar saldırılarına dayanamayarak **476**'da yıkıldı.\n- Avrupa'nın **etnik, siyasi ve demografik** yapısı değişti; günümüz Avrupa milletlerinin temelleri atıldı.\n- Merkezî krallıkların zayıflamasıyla **feodalite (derebeylik)** ortaya çıktı.\n- **İlk Çağ kapandı, Orta Çağ başladı.**\n\n> Neden–sonuç zinciri: **Hun baskısı → Germen göçü → Roma'nın bölünmesi ve Batı Roma'nın yıkılışı → feodalite**",
     "ornekler": [
      {
       "soru": "Kavimler Göçü'nün Avrupa'da feodaliteyi ortaya çıkarmasının nedeni nedir?",
       "cozum": "Göçler ve saldırılar **merkezî krallıkları zayıflattı**; halk korunmak için güçlü toprak sahiplerinin (senyör/derebeyi) yanına sığındı. Böylece yönetim yerel beylere geçti → **feodalite**."
      },
      {
       "soru": "Orta Çağ'ın başlangıcı için hangi tarihler kullanılır?",
       "cozum": "**375** (Kavimler Göçü) veya **476** (Batı Roma'nın yıkılışı). Bitişi **1453** (İstanbul'un Fethi) kabul edilir."
      }
     ],
     "ozet": [
      "Orta Çağ: 375/476 – 1453.",
      "Kavimler Göçü (375): Hun baskısı → Germen kavimlerinin göçü.",
      "395: Roma ikiye ayrıldı · 476: Batı Roma yıkıldı.",
      "Sonuç: Avrupa'nın etnik yapısı değişti, feodalite doğdu."
     ]
    }
   },
   {
    "id": "k2",
    "code": "TAR.9.3.2",
    "title": {
     "tr": "Orta Çağ'daki siyasi ve askerî gelişmeler",
     "en": "Political and military developments in the Middle Ages"
    },
    "content": {
     "anlatim": "# Bizans İmparatorluğu (Doğu Roma)\n\n- **İstanbul** merkezli, **Ortodoks** mezhebini benimseyen güçlü bir imparatorluk.\n- Orta Çağ boyunca Doğu Avrupa ve Balkanlar'da etkili oldu; Sasaniler, İslam orduları ve Türklerle mücadele etti.\n\n# İslamiyet'in Doğuşu ve Yayılışı (7. yüzyıl)\n\n- **Hz. Muhammed** döneminde Arap Yarımadası'nda doğdu.\n- **Dört Halife, Emeviler ve Abbasiler** döneminde Asya, Afrika ve **Endülüs** üzerinden İspanya'ya kadar yayıldı.\n- Yeni bir **medeniyet havzası** ve siyasi güç oluştu.\n\n# Türklerin Orta Çağ Siyasetindeki Rolü\n\n- Avrasya bozkırlarındaki Türk devletleri (**Göktürkler, Uygurlar** vb.) Çin ve komşularıyla siyasi, askerî ve ekonomik ilişkiler yürüttü.\n- **Uygurlar** yerleşik hayata geçerek kendine özgü **kültür, sanat ve hukuk** yapısı oluşturdu.\n\n# Haçlı Seferleri (11.–13. yüzyıl)\n\n- **Papa**'nın çağrısıyla Avrupalıların **Kudüs**'ü almak ve Doğu'nun zenginliklerini ele geçirmek amacıyla Türkler ve İslam dünyası üzerine düzenledikleri seferler.\n- **Siyasi olarak başarısız** oldular.\n- Ancak Doğu ile Batı arasında **kültürel, ekonomik ve teknik** etkileşime yol açtılar (kâğıt, pusula, barut gibi buluşların Avrupa'ya ulaşması).",
     "ornekler": [
      {
       "soru": "Haçlı Seferleri siyasi amaçlarına ulaşamadığı hâlde Avrupa için neden önemlidir?",
       "cozum": "Doğu ile Batı arasında **kültürel, ekonomik ve teknik etkileşim** sağladı; kâğıt, pusula, barut gibi buluşlar ve Doğu'nun ticaret ürünleri Avrupa'ya ulaştı."
      },
      {
       "soru": "Uygurları diğer Orta Asya Türk devletlerinden ayıran özellik nedir?",
       "cozum": "**Yerleşik hayata geçmeleri** ve buna bağlı olarak kendine özgü **kültür, sanat ve hukuk** yapısı geliştirmeleri."
      }
     ],
     "ozet": [
      "Bizans: İstanbul merkezli, Ortodoks.",
      "İslamiyet 7. yüzyılda doğdu; Endülüs'e kadar yayıldı.",
      "Uygurlar yerleşik hayata geçti.",
      "Haçlı Seferleri: siyasi başarısızlık, kültürel-teknik etkileşim."
     ]
    }
   },
   {
    "id": "k3",
    "code": "TAR.9.3.3",
    "title": {
     "tr": "Orta Çağ'da ticaret yolları",
     "en": "Trade routes in the Middle Ages"
    },
    "content": {
     "anlatim": "# Ticaret Yolları\n\nOrta Çağ'da devletlerin ekonomisini ve siyasi gücünü belirleyen en önemli unsurlardan biri **uluslararası ticaret yollarıydı**. Bu yollar mal alışverişinin yanında **kültürler arası etkileşimi** de sağladı.\n\n| Yol | Güzergâh | Taşınan ürünler |\n|---|---|---|\n| **İpek Yolu** | Çin → Orta Asya → Hazar'ın kuzeyi ve güneyi → Anadolu → Avrupa (**kara yolu**) | İpek, porselen, değerli kumaşlar |\n| **Kürk Yolu** | Kuzey orman kuşağı; Sibirya – Doğu Avrupa | Kürk |\n| **Baharat Yolu** | Hindistan → (deniz yoluyla) Basra Körfezi / Kızıldeniz → Akdeniz limanları → Avrupa | Baharat, aromatik ürünler |\n\n# Kervansaraylar\n\nTicaret yolları üzerinde tüccarların **güvenle konaklaması**, hayvanlarının bakımı ve mallarının korunması için yapılan yapılardır; ticareti canlandırmışlardır.\n\n> Ticaret yollarını kontrol eden devletler **zenginleşir**; bu nedenle yollar üzerinde sık sık **mücadeleler** yaşanmıştır.",
     "ornekler": [
      {
       "soru": "İpek Yolu'nun yalnızca ekonomik değil kültürel bir öneme de sahip olmasının nedeni nedir?",
       "cozum": "Yol boyunca tüccarlarla birlikte **dinler, diller, buluşlar ve sanat anlayışları** da taşındı; farklı medeniyetler birbirini tanıyıp etkiledi."
      },
      {
       "soru": "Kervansarayların ticarete katkısı nedir?",
       "cozum": "Tüccarlara **güvenli konaklama**, hayvanlara bakım ve mallara koruma sağlayarak ticaretin **güvenli ve sürekli** olmasını sağladılar."
      }
     ],
     "ozet": [
      "İpek Yolu: Çin → Avrupa, kara yolu, ipek-porselen.",
      "Kürk Yolu: Sibirya – Doğu Avrupa.",
      "Baharat Yolu: Hindistan → Basra/Kızıldeniz → Akdeniz.",
      "Kervansaray: güvenli konaklama, ticareti canlandırma."
     ]
    }
   },
   {
    "id": "k4",
    "code": "TAR.9.3.4",
    "title": {
     "tr": "Orta Çağ'da bilim, kültür ve sanat",
     "en": "Science, culture and art in the Middle Ages"
    },
    "content": {
     "anlatim": "# İslam Bilim Medeniyeti (Altın Çağ)\n\n- **Abbasiler** döneminde, özellikle **Beytü'l-Hikme**'nin kuruluşuyla Yunan, Hint ve Pers eserleri **Arapçaya tercüme** edildi.\n- Çığır açan bilginler:\n\n| Bilgin | Alan |\n|---|---|\n| **İbn Sina** | Tıp, felsefe |\n| **Harezmî** | Matematik (cebir), astronomi |\n| **Bîrûnî** | Astronomi, coğrafya |\n| **Fârâbî** | Felsefe, müzik |\n| **İbn Rüşd** | Felsefe, tıp |\n\n# Avrupa'da Skolastik Düşünce\n\nOrta Çağ Avrupa'sında **kilisenin baskısı** altında akıl ve bilimin geri plana itildiği, her bilginin **dinî dogmalarla** açıklandığı dönemdir. Bilimsel gelişmeler yavaşlamıştır.\n\n# Sanat ve Mimari\n\n| İslam sanatı | Avrupa sanatı |\n|---|---|\n| Geometrik desenler, **hat**, **çini**, **minyatür** | Kilise merkezli **Romanesk** ve **Gotik** katedraller |\n| Cami mimarisi (kubbe, minare) | Dinsel resimler, **vitraylar** |\n\n> Aynı dönemde İslam dünyasında bilim gelişirken Avrupa'da skolastik düşünce hâkimdi; İslam dünyasındaki tercümeler daha sonra Avrupa'nın **Rönesans**'ına da katkı sağladı.",
     "ornekler": [
      {
       "soru": "Beytü'l-Hikme'nin bilim tarihindeki önemi nedir?",
       "cozum": "Yunan, Hint ve Pers eserlerinin **Arapçaya tercüme edildiği** merkezdir; eski bilgi birikimini korumuş ve İslam bilginlerinin özgün çalışmalarına zemin hazırlamıştır."
      },
      {
       "soru": "Skolastik düşüncenin bilimsel gelişmeye etkisi ne olmuştur?",
       "cozum": "Bilgiyi **dinî dogmalarla** sınırladığı ve akıl-deneyi geri plana ittiği için Avrupa'da bilimsel gelişmeyi **yavaşlatmıştır**."
      }
     ],
     "ozet": [
      "Abbasiler, Beytü'l-Hikme: tercüme hareketi.",
      "İbn Sina tıp, Harezmî cebir, Bîrûnî astronomi-coğrafya, Fârâbî felsefe, İbn Rüşd felsefe.",
      "Avrupa: skolastik düşünce, bilim yavaşladı.",
      "İslam sanatı: hat, çini, minyatür · Avrupa: Gotik/Romanesk, vitray."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite (Ek): İlk Türk Devletleri ve Türk-İslam Devletleri",
   "en": "Unit 4 (Extra): Early Turkic States and Turkic-Islamic States"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "TAR.9.E1",
    "title": {
     "tr": "İlk Türk devletleri: Asya Hun, Kök Türk ve Uygur",
     "en": "Early Turkic states: Asian Huns, Göktürks and Uyghurs"
    },
    "content": {
     "anlatim": "# Asya Hun Devleti\n\n- Bilinen **ilk Türk devletidir**; en parlak dönemi **Mete Han** zamanıdır. Mete Han orduyu **onlu sisteme** göre teşkilatlandırdı (bu sistem bugün de kullanılır).\n- Çin'le mücadele ettiler; Çinliler Hun akınlarına karşı **Çin Seddi**'ni yaptı.\n\n# Kök Türk (Göktürk) Devleti\n\n- **Türk** adıyla kurulan ilk devlettir (552, Bumin Kağan). Doğu ve Batı olarak ikiye ayrıldı.\n- **Orhun (Göktürk) Yazıtları** (Kül Tigin, Bilge Kağan, Tonyukuk adına) **Türk adının geçtiği ve Türk alfabesiyle yazılmış ilk yazılı belgelerdir**; devlet anlayışını, kağanın halka karşı sorumluluğunu anlatır.\n- II. Kök Türk Devleti'ni Kutluk Kağan kurdu.\n\n# Uygur Devleti\n\n- **Yerleşik hayata geçen** ilk Türk devletidir; tarım, ticaret ve kalıcı mimari (saray, tapınak) gelişti.\n- **Mani dinini** benimsediler; bu, savaşçı özelliklerini zayıflattı. Kendi **Uygur alfabesini** kullandılar ve **matbaayı** kullanan ilk Türk topluluğu oldular.\n\n# Ortak Özellikler\n\n**Kut** anlayışı (yönetme yetkisinin Tanrı'dan verildiğine inanılması), **töre** (yazısız hukuk), **kurultay** (danışma meclisi), **ikili teşkilat** (devletin doğu ve batı olarak yönetilmesi), **Gök Tanrı** inancı ve konargöçer hayat.",
     "ornekler": [
      {
       "soru": "Türk adının geçtiği ilk yazılı belge hangisidir?",
       "cozum": "**Orhun (Göktürk) Yazıtları**."
      },
      {
       "soru": "Uygurların Mani dinini benimsemesinin sonucu ne olmuştur?",
       "cozum": "Et yemeyi yasaklayan bu dinin etkisiyle **savaşçı özellikleri zayıflamış**, yerleşik hayata geçiş hızlanmıştır."
      }
     ],
     "ozet": [
      "Asya Hun: ilk Türk devleti, Mete Han, onlu sistem.",
      "Kök Türk: Türk adıyla kurulan ilk devlet; Orhun Yazıtları.",
      "Uygur: yerleşik hayat, Mani dini, Uygur alfabesi, matbaa.",
      "Ortak: kut, töre, kurultay, ikili teşkilat."
     ]
    }
   },
   {
    "id": "k2",
    "code": "TAR.9.E2",
    "title": {
     "tr": "İslamiyet'in doğuşu ve yayılışı",
     "en": "The rise and spread of Islam"
    },
    "content": {
     "anlatim": "# İslamiyet Öncesi Arabistan\n\nMekke önemli bir **ticaret** ve inanç merkeziydi (Kâbe); kabile yaşamı ve kan davaları yaygındı; siyasi birlik yoktu.\n\n# Hz. Muhammed Dönemi (610–632)\n\n- **610**'da peygamberlik; Mekke'de baskılar üzerine **622**'de Medine'ye **hicret** (hicri takvimin başlangıcı).\n- Medine'de ilk İslam devleti örgütlendi; **Bedir**, **Uhud**, **Hendek** savaşları; **Hudeybiye Antlaşması** (628) Müslümanların siyasi varlığının Mekkeliler tarafından tanınmasıdır; **630**'da Mekke'nin fethi.\n\n# Dört Halife Dönemi (632–661)\n\nHalifeler seçimle iş başına geldi. İslamiyet Arap Yarımadası dışına yayıldı (İran, Suriye, Mısır); **Kur'an-ı Kerim** kitap hâline getirilip çoğaltıldı.\n\n# Emevîler (661–750) ve Abbasîler (750–1258)\n\n- **Emevîler:** Halifelik **saltanata** dönüştü; **Arap milliyetçiliği** (mevali politikası) Arap olmayan Müslümanları rahatsız etti ve Türklerle ilişkileri olumsuz etkiledi.\n- **Abbasîler:** Arap olmayan Müslümanlara eşit davrandı; **Talas Savaşı** (751) ile Türkler ve Müslümanlar Çinlilere karşı birlikte savaştı → Türklerin **İslamiyet'e geçişi** hızlandı. **Bağdat**'taki **Beytü'l-Hikme** bilim merkezi oldu. Abbasî sarayında Türk askerlerinin etkisi arttı (Samarra şehri).",
     "ornekler": [
      {
       "soru": "Talas Savaşı'nın Türk tarihi açısından önemi nedir?",
       "cozum": "Türklerle Müslüman Araplar arasındaki ilişkileri düzeltmiş ve **Türklerin İslamiyet'e geçişini hızlandırmıştır**."
      },
      {
       "soru": "Hudeybiye Antlaşması'nın önemi nedir?",
       "cozum": "Mekkelilerin, Medine'deki Müslümanların **siyasi varlığını resmen tanıması**dır."
      }
     ],
     "ozet": [
      "622 Hicret, hicri takvimin başlangıcıdır.",
      "Hudeybiye (628): Müslümanların siyasi varlığı tanındı; 630 Mekke'nin fethi.",
      "Emevîler Arap milliyetçiliği uyguladı; Abbasîler eşitlikçiydi.",
      "Talas (751) Türklerin İslamiyet'e geçişini hızlandırdı."
     ]
    }
   },
   {
    "id": "k3",
    "code": "TAR.9.E3",
    "title": {
     "tr": "İlk Türk-İslam devletleri: Karahanlılar, Gazneliler ve Büyük Selçuklu",
     "en": "The first Turkic-Islamic states: Karakhanids, Ghaznavids and Great Seljuks"
    },
    "content": {
     "anlatim": "# Karahanlılar (840–1212)\n\n- **İslamiyet'i resmî din olarak kabul eden ilk Türk devletidir** (Satuk Buğra Han).\n- Türk dili ve kültürü korundu: **Kutadgu Bilig** (Yusuf Has Hacib — ideal devlet yöneticisi), **Divânu Lugâti't-Türk** (Kaşgarlı Mahmud — Türkçenin Arapça kadar zengin olduğunu göstermek için yazılmış ilk Türkçe sözlük), **Atabetü'l-Hakayık** (Edip Ahmet Yükneki).\n- **Ribat** (kervansaray) ve medrese yapıları; mimaride Türk-İslam sentezi.\n\n# Gazneliler (963–1187)\n\n- En parlak dönemi **Gazneli Mahmut**: **Hindistan seferleri** ile İslamiyet'i Hindistan'a yaydı; \"**sultan**\" unvanını kullanan ilk Türk hükümdarı sayılır.\n- Bilgin ve sanatçıları himaye ettiler: **Firdevsi** (Şehnâme), **Bîrûnî**.\n- **Dandanakan Savaşı** (1040) ile Selçuklulara yenildiler.\n\n# Büyük Selçuklu Devleti (1040–1157)\n\n- Dandanakan zaferiyle kuruldu (Tuğrul ve Çağrı Beyler). **1071 Malazgirt Zaferi** ile Anadolu'nun kapıları Türklere açıldı.\n- **Nizamiye Medreseleri** (Vezir Nizâmülmülk) ilk devlet destekli yükseköğretim kurumlarıdır; Nizâmülmülk *Siyasetnâme*'yi yazdı.\n- **Abbasî halifesini Büveyhoğulları baskısından kurtararak** İslam dünyasının siyasi liderliğini üstlendiler.\n- **Katvan Savaşı** (1141) ve Oğuz isyanları zayıflattı; devlet **1157**'de Sultan Sencer'in ölümüyle dağıldı.",
     "ornekler": [
      {
       "soru": "İslamiyet'i resmî din olarak kabul eden ilk Türk devleti hangisidir?",
       "cozum": "**Karahanlılar** (Satuk Buğra Han döneminde)."
      },
      {
       "soru": "Divânu Lugâti't-Türk hangi amaçla yazılmıştır?",
       "cozum": "Türkçenin **Arapça kadar zengin bir dil olduğunu** göstermek ve Araplara Türkçeyi öğretmek amacıyla (Kaşgarlı Mahmud)."
      }
     ],
     "ozet": [
      "Karahanlılar İslamiyet'i resmî din kabul eden ilk Türk devleti; Kutadgu Bilig ve Divânu Lugâti't-Türk.",
      "Gazneli Mahmut: Hindistan seferleri, sultan unvanı.",
      "Büyük Selçuklu: Dandanakan (1040) ile kuruldu, Malazgirt (1071) ile Anadolu'ya açıldı.",
      "Nizamiye Medreseleri devlet destekli ilk yükseköğretim kurumlarıdır."
     ]
    }
   }
  ]
 }
];
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"9/tarih","u":"u1","o":"k1","m":"## Tarih Bugüne Ne Söyler?\n**Anakronizm**, bir olayı kendi zamanına ait olmayan ögeyle anlatmaktır: \"Kanuni, telefonla haber aldı.\" ya da \"Hititler demokrasiyi neden kurmadı?\" gibi.","s":["Tarihsel empati, dönemin koşullarını anlayarak yorumlamaktır."],"g":[{"h":"Tarih Bugüne Ne Söyler?","s":"agac | Tarih öğrenmenin faydaları | Tarih ; Bireye: kimlik, eleştirel düşünme ; Topluma: ortak bellek, birlik ; Dünyaya: farklı kültürleri anlama, barış"},{"h":"Tarih Bugüne Ne Söyler?","s":"akis | Tarihsel empati | Dönemin koşullarını öğren > Kişinin bildiklerini düşün > Seçeneklerini sırala > Kararını açıkla > Bugünkü ölçütle karıştırma"}]},{"c":"9/tarih","u":"u1","o":"k2","m":"## Olay mı, Olgu mu?\nYüzyıl bulma: 1071 → son iki basamağı at, 1 ekle: $10+1=11$. yüzyıl, ilk yarı. MÖ 480 → $4+1=5$. yüzyıl; MÖ'de sayı **küçüldükçe günümüze yaklaşılır**.","s":["MÖ 480 ile MS 220 arasında yaklaşık 700 yıl vardır."],"g":[{"h":"Olay mı, Olgu mu?","s":"karsi | İki kavram | Olay / Olgu ; Süre: kısa, belirli / uzun, süregelen ; Örnek: Malazgirt Savaşı / Anadolu'nun Türkleşmesi ; Örnek: Kavimler Göçü'nün başlaması / feodalitenin yaygınlaşması"},{"h":"Olay mı, Olgu mu?","s":"zaman | Tarihsel zaman: Türkiye'de kullanılan dönemlendirme | MÖ 3200 dolayı: yazının icadı, İlk Çağ ; 375: Kavimler Göçü, Orta Çağ ; 1453: İstanbul'un fethi, Yeni Çağ ; 1789: Fransız İhtilali, Yakın Çağ"}]},{"c":"9/tarih","u":"u1","o":"k3","m":"## Kaynağı Sorgulamak\n**Dış tenkit** belgenin gerçek olup olmadığını, **iç tenkit** söylediğinin doğru olup olmadığını sorar. Gerçek bir ferman bile abartılı bilgi taşıyabilir.","s":["Dış tenkit belgeyi, iç tenkit içeriği sınar."],"g":[{"h":"Kaynağı Sorgulamak","s":"akis | Tarihçinin yolu | Tarama > Tasnif: sınıflandırma > Tahlil: çözümleme > Tenkit: eleştiri > Terkip: birleştirme > Yazım"},{"h":"Kaynağı Sorgulamak","s":"karsi | Yardımcı bilimler | Neyi inceler? ; Arkeoloji: kazı buluntusu ; Epigrafi: yazıt ; Paleografya: eski yazı ; Nümismatik: para ; Diplomatik: resmî belge ; Kronoloji: zaman ; Antropoloji: insanın biyolojik ve kültürel özellikleri"}]},{"c":"9/tarih","u":"u1","o":"k4","m":"## Dijital Kaynağa Beş Soru\nYapay zekâ ile üretilen görseller ve metinler **kaynak değildir**; uydurma alıntı içerebilir, özgün belgeyle doğrulanmalıdır.","s":["Dijital belge de dış ve iç tenkitten geçirilir."],"g":[{"h":"Dijital Kaynağa Beş Soru","s":"akis | Güvenilirlik denetimi | Kim yayımladı? > Tarih ve belge no var mı? > Özgün belge görülebiliyor mu? > Başka kaynak doğruluyor mu? > Kaynak göster"},{"h":"Dijital Kaynağa Beş Soru","s":"karsi | Dijital araçlar | İş ; Arşiv veri tabanı: belgeye uzaktan erişim ; 3B modelleme: yıkılmış yapıyı canlandırma ; CBS: sefer yolunu haritalama ; OCR: taranmış yazıyı aranabilir yapma"}]},{"c":"9/tarih","u":"u2","o":"k1","m":"## Yerleşik Hayatın Zinciri\nGöbeklitepe, anıtsal yapının tarımdan **önce** ya da onunla birlikte başlayabileceğini göstererek eski \"önce tarım, sonra tapınak\" sıralamasını tartışmaya açtı.","s":["Artı ürün iş bölümünü ve ticareti doğurdu."],"g":[{"h":"Yerleşik Hayatın Zinciri","s":"akis | Tarım Devrimi | Bitki ve hayvan evcilleştirme > Yerleşme > Artı ürün > Depolama, çömlek > İş bölümü > Köyden kente"},{"h":"Yerleşik Hayatın Zinciri","s":"harita | Anadolu'nun Neolitik yerleşimlerinden örnekler (bugünkü iller) | tr ; Göbeklitepe ve Karahantepe: Şanlıurfa ; Çatalhöyük: Konya ; Çayönü: Diyarbakır ; Aşıklı Höyük: Aksaray"},{"h":"Yerleşik Hayatın Zinciri","s":"zaman | Sıralama (yaklaşık) | MÖ 9600: Göbeklitepe ; MÖ 7400: Çatalhöyük ; MÖ 5500: bakırın yaygınlaşması ; MÖ 3200: yazı"}]},{"c":"9/tarih","u":"u2","o":"k2","m":"## Yönetim Biçimleri\n**Senato**, Roma'da soylulardan oluşan danışma ve yönetim meclisidir. Atina demokrasisinde kadınlar, köleler ve yabancılar oy kullanamazdı; bugünkü demokrasiyle **aynı** değildir.","s":["Pankuş Hitit'te soylular meclisi, tavananna kraliçedir."],"g":[{"h":"Yönetim Biçimleri","s":"karsi | Kim yönetiyor? | Yönetim / Öne çıkan ; Sümer: site devleti, ensi ve patesi / şehir ; Mısır: firavun, tanrı-kral / merkezî krallık ; Hitit: kral, tavananna ve pankuş / kraliçe ve soylular meclisi ; Atina: demokrasi / yurttaş meclisi ; Roma: cumhuriyet, sonra imparatorluk / **senato** ; Hun: kağan ve kurultay / onlu ordu"},{"h":"Yönetim Biçimleri","s":"piramit | Eski Çağ'da yaygın toplum yapısı | Hükümdar ; Rahip, komutan, soylu ; Tüccar, zanaatkâr ; Çiftçi ; Köle"}]},{"c":"9/tarih","u":"u2","o":"k3","m":"## Yasaların Zaman Çizgisi\nOn İki Levha yasaları, halkın (plep) \"Yasayı bilmeden nasıl uyalım?\" itirazıyla yazıya geçirildi: yazılı yasa, yöneticinin keyfîliğini **sınırlar**.","s":["Hitit yasaları tazminata, Hammurabi kısasa ağırlık verir."],"g":[{"h":"Yasaların Zaman Çizgisi","s":"zaman | Yazılı hukuk | MÖ 2350 dolayı: Urukagina reformları ; MÖ 2100 dolayı: Ur-Nammu ; MÖ 1750 dolayı: Hammurabi ; MÖ 1500 dolayı: Hitit yasaları ; MÖ 621: Drakon ; MÖ 450: On İki Levha"},{"h":"Yasaların Zaman Çizgisi","s":"karsi | Aynı suça iki yaklaşım | Hammurabi / Hitit ; İlke: kısas, sınıfa göre değişir / çoğunlukla tazminat ; Örnek: \"göze göz\" / zararı gümüşle ödeme ; Yorum: sert / görece insancıl"}]},{"c":"9/tarih","u":"u2","o":"k4","m":"## İcatları Sahibine Bağlamak\nLidyalıların parası ticareti kolaylaştırdı; Kral Yolu (Sardes–Sus) malı ve kültürü taşıdı. Coğrafya inancı da etkiler: düzenli taşan Nil, Mısır'da ölümden sonra yaşam düşüncesini besledi.","s":["Para Lidya, alfabe Fenike ile özdeşleşir."],"g":[{"h":"İcatları Sahibine Bağlamak","s":"karsi | Uygarlık ve katkı | Katkı ; Sümer: çivi yazısı, tekerlek, 60'lık sayı ; Mısır: hiyeroglif, güneş takvimi, mumyacılık ; Fenike: harf yazısı ; Lidya: para ; Urartu: su kanalı, maden işçiliği ; İyon: felsefe ve doğa bilimi"},{"h":"İcatları Sahibine Bağlamak","s":"piramit | Zigguratın katları | Gözlemevi ; Tapınak ve okul ; Ambar"}]},{"c":"9/tarih","u":"u2","o":"k5","m":"## Mevsimin Çizdiği Yol\nKonargöçer, başıboş dolaşan değildir: **belirli** yaylak ve kışlak arasında gider. Pazırık halısı ve Esik kurganındaki \"Altın Elbiseli Adam\" gelişmiş el sanatının kanıtıdır.","s":["Konargöçer yaşam belirli yaylak ve kışlak arasında sürer."],"g":[{"h":"Mevsimin Çizdiği Yol","s":"dongu | Konargöçer yıl | İlkbahar göçü > Yaylak > Güz göçü > Kışlak"},{"h":"Mevsimin Çizdiği Yol","s":"agac | Bozkır kültürünün araçları | Konargöçer yaşam ; Barınma: çadır (yurt) ; Ulaşım: at, üzengi ; Geçim: koyun, at, el sanatı ; Hukuk: töre ; Sanat: hayvan üslubu"}]},{"c":"9/tarih","u":"u3","o":"k1","m":"## Domino Etkisi\nFeodalitede güvenlik karşılığında toprak ve hizmet ilişkisi vardır: kral → senyör → şövalye → serf.","s":["375 göçün başlangıcı, 476 Batı Roma'nın sonudur."],"g":[{"h":"Domino Etkisi","s":"akis | Kavimler Göçü | Hunlar batıya ilerledi > Gotlar Roma sınırına itildi > Germenler Roma'ya girdi > 395: Roma ikiye ayrıldı > 476: Batı Roma yıkıldı > Feodalite güçlendi"},{"h":"Domino Etkisi","s":"karsi | Sonuçlar | Alan ; Siyasi: bugünkü Avrupa devletlerinin temelleri atıldı ; Toplumsal: feodalite, serflik ; Dinî: kilisenin gücü arttı ; Dönemlendirme: İlk Çağ'ın sonu sayıldı"}]},{"c":"9/tarih","u":"u3","o":"k2","m":"## Üç Gücün Karşılaşması\n**Hilafet**, Hz. Muhammed'in vefatından sonra Müslümanların devlet başkanlığıdır; halife peygamber değil **yöneticidir**.","s":["Talas Savaşı Türklerin İslamiyet'i tanımasını hızlandırdı."],"g":[{"h":"Üç Gücün Karşılaşması","s":"zaman | Seçilmiş olaylar | 610: ilk vahiy ; 622: Hicret ; 632: **Hilafet** kurumunun başlaması ; 751: Talas ; 1040: Dandanakan ; 1071: Malazgirt ; 1096: I. Haçlı Seferi ; 1187: Kudüs'ün geri alınması"},{"h":"Üç Gücün Karşılaşması","s":"karsi | Haçlı Seferleri'nin sonuçları | Avrupa / Doğu ; Ekonomi: Akdeniz ticareti canlandı / Anadolu şehirleri yıprandı ; Bilgi: kâğıt, pusula, barut tanındı / – ; Siyaset: feodalite zayıfladı / Türklerin batıya ilerleyişi yavaşladı"}]},{"c":"9/tarih","u":"u3","o":"k3","m":"## Yolların Taşıdıkları\nKervansarayda yolcu üç gün ücretsiz kalabilir, hasta tedavi görür, zarar görenin malı **devletçe güvenceye** alınırdı (Selçuklu uygulaması). Yollar inanç, teknik ve salgın da taşıdı: 1347 vebası bunlardandır.","s":["Kervansaraylar yaklaşık bir günlük yol aralığıyla kurulmuştur."],"g":[{"h":"Yolların Taşıdıkları","s":"harita | İpek Yolu'nun geçtiği bugünkü ülkelerden örnekler | dunya ; Doğu: Çin Halk Cumhuriyeti, Moğolistan ; Orta: Kazakistan, Özbekistan, Türkmenistan, İran ; Batı: Türkiye, İtalya ; Baharat Yolu: Hindistan, Mısır, Yemen"},{"h":"Yolların Taşıdıkları","s":"karsi | Yollar | Mal / Güzergâh ; İpek: ipek, porselen, kâğıt / Çin'den Akdeniz'e ; Baharat: karabiber, tarçın / Hindistan'dan Mısır'a ; Kürk: samur, sincap / Karadeniz'in kuzeyi"}]},{"c":"9/tarih","u":"u3","o":"k4","m":"## Bilgi Aktarım Zinciri\n\"Karanlık Çağ\" adı aşırı genellemedir: Bologna (1088) ve Oxford gibi üniversiteler ile gotik mimari Orta Çağ Avrupası'nın ürünüdür.","s":["\"Algoritma\" sözcüğü Hârizmî'nin adından gelir."],"g":[{"h":"Bilgi Aktarım Zinciri","s":"akis | Eski metinden Avrupa'ya | Yunan, Hint, Fars eserleri > Beytülhikme'de Arapçaya çeviri > Yeni buluşlar > Endülüs ve Sicilya > Latinceye çeviri > Üniversiteler"},{"h":"Bilgi Aktarım Zinciri","s":"karsi | Bilginler | Alan / Eser ya da katkı ; Hârizmî: cebir / el-Cebr ; İbn Sînâ: tıp / el-Kanun ; Bîrûnî: astronomi, coğrafya / Dünya'nın yarıçapı ; İbnü'l-Heysem: optik / Kitabü'l-Menâzır ; Fârâbî: felsefe / İkinci Öğretmen"}]},{"c":"9/tarih","u":"u4","o":"k1","m":"## Üç Devlet, Üç İlk","s":["Onlu sistem Mete Han'a dayandırılır."],"g":[{"h":"Üç Devlet, Üç İlk","s":"zaman | İlk Türk devletleri | MÖ 209: Mete Han ; 552: I. Kök Türk ; 682: II. Kök Türk (Kutluk) ; 744: Uygur ; 840: Uygur'un yıkılışı"},{"h":"Üç Devlet, Üç İlk","s":"karsi | Ayırt edici özellikler | Öne çıkan ; Asya Hun: onlu ordu düzeni ; Kök Türk: \"Türk\" adını taşıyan ilk devlet, yazıtlar ; Uygur: yerleşik yaşam, matbaa, Maniheizm"},{"h":"Üç Devlet, Üç İlk","s":"agac | Devlet yönetimi | Kut (yönetme yetkisi) ; Kağan: orduyu ve devleti yönetir ; Hatun: elçi kabul eder ; Kurultay (toy): önemli kararlar ; İkili teşkilat: doğu ve batı"}]},{"c":"9/tarih","u":"u4","o":"k2","m":"## Dört Dönemin Özeti\nEmevîler Arap olmayan Müslümanlara (**mevali**) ayrımcı davrandı; Abbasîler Türk ve İranlılara devlet kademelerinde yer verdi. Türkler için **Samarra** ordugâh kenti kuruldu.","s":["Hicri takvimin başlangıcı 622'deki Hicret'tir."],"g":[{"h":"Dört Dönemin Özeti","s":"zaman | İslam tarihinin ilk yüzyılları | 622: Hicret ; 624: Bedir ; 630: Mekke'nin fethi ; 632–661: Dört Halife ; 661–750: Emevîler ; 750: Abbasîler"},{"h":"Dört Dönemin Özeti","s":"karsi | Dört Halife | Öne çıkan ; Hz. Ebu Bekir: Kur'an kitap hâline getirildi ; Hz. Ömer: divan, ikta, hicri takvim ; Hz. Osman: Kur'an çoğaltıldı ; Hz. Ali: iç karışıklıklar, Kûfe'nin merkez olması"}]},{"c":"9/tarih","u":"u4","o":"k3","m":"## Büyük Selçuklu'nun Düzeni","s":["Dandanakan, Büyük Selçuklu Devleti'nin kuruluşunu kesinleştirdi."],"g":[{"h":"Büyük Selçuklu'nun Düzeni","s":"zaman | Önemli savaşlar | 1000'ler: Gazneli Mahmud'un Hindistan seferleri ; 1040: Dandanakan ; 1048: Pasinler ; 1071: Malazgirt ; 1141: Katvan"},{"h":"Büyük Selçuklu'nun Düzeni","s":"karsi | Üç devlet | Dil ve kültür / Katkı ; Karahanlı: Türkçe / ilk Türk-İslam eserleri, ribat ; Gazneli: Farsça etkisi, ilk \"sultan\" / Hindistan'da İslamiyet ; Selçuklu: Farsça yönetim, Arapça bilim / Nizamiye medreseleri, ikta"},{"h":"Büyük Selçuklu'nun Düzeni","s":"dongu | İkta sistemi | Toprak verilir > Üretim > Vergi görevliye > Asker beslenir > Devlet savunulur"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
