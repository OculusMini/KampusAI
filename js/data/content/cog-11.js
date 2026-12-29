/* =========================================================
   11. Sınıf Coğrafya — ayrıntılı ders notları
   Kaynak: kullanıcının verdiği "11. Sınıf Coğrafya Ayrıntılı Ders Notları" (7 ünite).
   Kazanım kodları kaynaktaki bölüm numaralarıdır. Küresel sıcaklık artışı güncel veriye göre düzeltildi (yaklaşık 1,1–1,3 °C; 2024'te yıllık 1,5 °C aşıldı); Türkiye projeksiyonu senaryoya bağlı verildi. Göl türleri, deniz yetki alanları ve enerji hatları tablolarla genişletildi.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["11/cografya"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Coğrafyanın Doğası",
   "en": "Unit 1: The Nature of Geography"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Mekânsal sorunlar ve coğrafyanın katkısı",
     "en": "Spatial problems and the contribution of geography"
    },
    "content": {
     "anlatim": "# Mekân ve Mekânsal Sorun\n\n**Mekân:** İnsanların doğal çevreyle etkileşime girerek anlam ve kimlik yüklediği; fiziksel, sosyal, ekonomik ve kültürel süreçlerin bir araya geldiği **dinamik** yeryüzü parçası. Zamanla değişir ve dönüşür.\n\n**Mekânsal sorun:** Yerel, bölgesel ya da küresel ölçekte ortaya çıkan fiziksel, sosyal, ekonomik ve çevresel problemler — çevre kirliliği, **plansız kentleşme**, **arazinin yanlış kullanımı**, su yetersizliği.\n\n**Coğrafi yaklaşım:** Olayları nicel/nitel özellikleriyle birlikte **konum** bilgisiyle ele alır; **dağılış ilkesi**, bağlantılar ve örüntüler sayesinde sorunun **nerede ve neden** ortaya çıktığını bütüncül olarak inceler.\n\n# Ders Kitabı Örnek Olayları\n\n| Örnek | Neden | Çözüm / coğrafyanın katkısı |\n|---|---|---|\n| **Konya Ovası – obruklar** | Aşırı yer altı suyu çekimi; karstik kayaçların çözünmesi, tavan çökmesi | Yapay zekâ tabanlı **duyarlılık haritaları**, su kullanımının denetimi |\n| **Iğdır – hava kirliliği** | Dağlarla çevrili çukur konum, **sıcaklık terselmesi (inversiyon)** | Temiz Hava Eylem Planları, yakıt denetimi |\n| **Bursa Ovası – arazinin yanlış kullanımı** | Sanayi ve hızlı kentleşmenin tarım alanlarını daraltması | **Büyük Ova Koruma Alanı** ilanı, denetim |\n| **Kuraklık ve kırsal göç** | Tarım ve yaylacılığın zarar görmesi → kırdan kente göç | Uzaktan algılama, **erken uyarı sistemleri** |\n| **Sünger şehirler** | Geçirimsiz yüzeyler nedeniyle kentsel sel | \"Gri altyapı\" yerine **yeşil altyapı**: suyu emen, depolayan yüzeyler |\n| **Atık yönetimi** | Düzensiz depolama | **CBS** ile uygun depolama alanı seçimi, biyogaz tesisleri |\n| **Müsilaj (Marmara)** | Besin elementi (azot, fosfor) artışı, ani ısınma, zayıf akıntı, arıtılmamış atıklar → fitoplankton patlaması; çözünmüş oksijen azalır, toplu balık ölümleri | Uydu görüntüleri ve CBS ile yoğunlaşma alanlarının haritalanması, **arıtma tesisi yer seçimi** |",
     "ornekler": [
      {
       "soru": "Iğdır'da hava kirliliğinin kış aylarında artmasının coğrafi nedeni nedir?",
       "cozum": "Iğdır **çukur bir ovadır** ve çevresi dağlarla çevrilidir. Kışın soğuk hava çukurda birikir, üstte daha sıcak hava katmanı oluşur (**inversiyon**). Dikey hava hareketi durduğu için kirleticiler dağılamaz."
      },
      {
       "soru": "Sünger şehir yaklaşımının gri altyapıdan farkı nedir?",
       "cozum": "Gri altyapı suyu kanallarla **hızla uzaklaştırır**; sünger şehir ise yeşil alanlar, geçirimli zeminler ve göletlerle suyu **emip depolar**, taşkın riskini azaltır ve yer altı suyunu besler."
      }
     ],
     "ozet": [
      "Mekân dinamiktir; mekânsal sorunlar yerelden küresele.",
      "Örnekler: Konya obrukları, Iğdır inversiyonu, Bursa Ovası, müsilaj.",
      "Coğrafya: nerede, neden, CBS ile çözüm."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Mekânsal Bilgi Teknolojileri",
   "en": "Unit 2: Spatial Information Technologies"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Web tabanlı CBS uygulamaları",
     "en": "Web-based GIS applications"
    },
    "content": {
     "anlatim": "# Web Tabanlı CBS\n\nÖnceleri yalnızca uzmanların kullandığı masaüstü CBS, **bulut bilişim** ve internet teknolojileriyle **tarayıcı üzerinden** kullanılabilir hâle geldi.\n\n**Bileşenler:**\n- **Kullanıcı (istemci):** Telefon, tablet, bilgisayar.\n- **Genel ağ (internet):** Kullanıcı ile sunucu arasındaki veri akışı.\n- **Sunucu ve bulut:** Verinin depolandığı ve çözümlendiği arka plan.\n\n**Veri katmanları:**\n- **Raster:** Hücrelerden (piksel) oluşan veri — uydu görüntüsü, yükselti modeli.\n- **Vektör:** Nokta (kuyu), çizgi (yol, akarsu), alan (il sınırı) verisi.\n- **Öz nitelik tablosu:** Vektör öğelerin sayısal ve sözel bilgileri; kullanıcı **sorgulama** yapabilir.\n\n# Çözümleme Zinciri\n\n1. **Birleştirme** — farklı verileri bütünleştirme\n2. **Çakıştırma** — katmanları üst üste bindirip ilişkileri görme\n3. **Sorgulama** — ölçüte uyan verileri filtreleme (ör. \"nüfusu 1 milyonun üzerindeki iller\")\n4. **Genelleştirme** — ölçeğe göre ayrıntıyı azaltma\n5. **Sembolleştirme** — renk ve simgelerle görselleştirme\n\n# Hikâye Haritaları ve Yaşayan Atlaslar\n\nMetin, fotoğraf, video ve haritayı tek akışta birleştirir; coğrafi bilgiyi **demokratikleştirir** ve karar destek süreçlerini güçlendirir.\n\n**Kullanım alanları:** ulaşım (anlık trafik), turizm, güvenlik, ormancılık (yangın takibi), sağlık, tarım, şehir planlama, **afet yönetimi** (deprem sonrası hasar tespiti).\n\n# Ders Kitabı Uygulamaları\n\n- **Göksu Havzası (2000–2020):** Tarım arazileri ve sulak alanlar azaldı, yapılaşma arttı.\n- **Kahramanmaraş depremleri (2023):** Tapu Parsel Sorgulama (KML) ve **MTA Yer Bilimleri Harita Görüntüleyici** ile yüzey kırıkları, diri faylar ve heyelan set gölleri haritalandı.\n- **TÜİK verileri:** İllere göre hanehalkı büyüklüğü, toplam doğurganlık hızı ve kentsel gelişim analizleri.",
     "ornekler": [
      {
       "soru": "Deprem riski yüksek ve nüfusu yoğun yerleşmeleri belirlemek için hangi CBS işlemi kullanılır?",
       "cozum": "**Çakıştırma**: diri fay haritası ile nüfus yoğunluğu katmanı üst üste bindirilir; ardından **sorgulama** ile fay hattına yakın ve yoğun nüfuslu alanlar seçilir."
      },
      {
       "soru": "Akarsu, il sınırı ve kuyu verileri hangi vektör türleriyle gösterilir?",
       "cozum": "Akarsu → **çizgi**, il sınırı → **alan (poligon)**, kuyu → **nokta**."
      }
     ],
     "ozet": [
      "Web CBS: istemci + internet + sunucu/bulut.",
      "Raster piksel; vektör nokta-çizgi-alan; öz nitelik tablosu.",
      "Zincir: birleştirme, çakıştırma, sorgulama, genelleştirme, sembolleştirme."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Doğal Sistemler ve Süreçler",
   "en": "Unit 3: Natural Systems and Processes"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Su kaynakları ve hidrolojik döngü",
     "en": "Water resources and the hydrological cycle"
    },
    "content": {
     "anlatim": "# Suyun Dağılışı\n\nYeryüzünün yaklaşık **%71**'i sularla kaplıdır.\n- Suyun **%97,5**'i tuzlu, **%2,5**'i tatlıdır.\n- Tatlı suyun **%68,7**'si buzullarda, **%30,1**'i yer altında, yalnızca **%1,2**'si göl, akarsu ve diğer yüzey sularındadır.\n\n**Hidrolojik döngü:** Buharlaşma → yoğuşma → yağış → yüzeysel akış / sızma → terleme. Döngü hidrosferin sürekliliğini sağlar. Suyu inceleyen alt dal: **hidrografya**.\n\n# Okyanuslar ve Denizler\n\n- 5 okyanus: **Büyük (Pasifik), Atlas, Hint, Kuzey Buz (Arktik), Güney**.\n- **İç deniz** (karalar içine sokulmuş: Akdeniz, Karadeniz), **kenar deniz** (okyanus kenarında: Japon Denizi, Karayip).\n- Sıcaklık **enlem** ve **okyanus akıntılarına** göre değişir: Gulf Stream (Golfstrim) **sıcak**, Labrador **soğuk** akıntıdır.\n\n# Göller\n\nOluşumuna göre:\n| Tür | Örnek |\n|---|---|\n| Tektonik | Van (aynı zamanda volkanik set), Tuz, Burdur, Eğirdir |\n| Volkanik (krater/kaldera) | Nemrut Krater Gölü |\n| Karstik | Salda, Avlan |\n| Buzul | Kaçkar ve Uludağ buzul gölleri |\n| Set (heyelan, alüvyal, volkanik) | Tortum, Sera, Abant (heyelan); Marmara (alüvyal); Van (volkanik set) |\n| Relikt (kalıntı) | Hazar Denizi; Türkiye'de Küçükçekmece ve Büyükçekmece kıyı set gölleri |\n\n**Gideğeni olan göller tatlı** (Beyşehir, Eğirdir), **gideğeni olmayanlar tuzlu, sodalı veya acı** (Tuz Gölü, Van Gölü).\n\n# Akarsular\n\n- Bölümleri: **kaynak**, orta çığır, **ağız** (taban seviyesi).\n- **Debi (akım):** Saniyede geçen su miktarı (m³/sn).\n- **Rejim:** Akımın yıl içindeki değişimi. **Düzenli** (Amazon, Kongo — yıl boyu yağış) / **düzensiz** (Ganj — muson; Türkiye akarsuları).\n- **Havza:** Akarsuyun suyunu topladığı alan. **Açık havza** denize ulaşır, **kapalı havza** ulaşmaz (Konya, Van, Tuz Gölü havzaları).",
     "ornekler": [
      {
       "soru": "Tatlı su toplam suyun %2,5'i ise, göl ve akarsulardaki su toplam suyun yaklaşık yüzde kaçıdır?",
       "cozum": "Yüzey suları tatlı suyun %1,2'sidir: $0{,}025 \\times 0{,}012 = 0{,}0003$ → toplam suyun yaklaşık **%0,03**'ü. Kullanılabilir yüzey suyu çok kısıtlıdır."
      },
      {
       "soru": "Van Gölü neden sodalıdır?",
       "cozum": "Van Gölü **gideğensiz (kapalı havza)** bir göldür; suyunu sadece buharlaşmayla kaybeder. Volkanik araziden gelen çözünmüş maddeler birikir, su **sodalı** olur."
      }
     ],
     "ozet": [
      "Tatlı su %2,5; çoğu buzul ve yer altında.",
      "Gideğenli göl tatlı, gideğensiz tuzlu/sodalı.",
      "Debi m³/sn; rejim düzenli-düzensiz; açık-kapalı havza."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Sınıraşan sular, buzullar, sulak alanlar ve yer altı suları",
     "en": "Transboundary waters, glaciers, wetlands and groundwater"
    },
    "content": {
     "anlatim": "# Sınıraşan ve Sınır Oluşturan Sular\n\n- **Sınıraşan:** Bir ülkede doğup başka ülkelere ulaşan sular — **Fırat, Dicle**, Nil, İndus, Tuna.\n- **Sınır oluşturan:** İki ülke arasında doğal sınır oluşturan sular — **Meriç** (Türkiye–Yunanistan), **Arpaçay** (Türkiye–Ermenistan), **Aras** (kısmen).\n\n**Türkiye akarsularının özellikleri:**\n- Akış hızları **yüksek**, boyları **kısa**, debileri **düşük**.\n- **Denge profiline ulaşmamışlardır** (ortalama yükselti fazla).\n- **Hidroelektrik potansiyeli yüksek**tir.\n- Rejimleri **düzensiz**dir; yük taşımacılığına **elverişli değildir**.\n\n# Buzullar\n\nYeryüzündeki **en büyük tatlı su rezervi**. Antarktika, Grönland, Alpler, Himalayalar. İklim değişikliğiyle erimeleri **deniz seviyesini yükseltir**. Türkiye'de Ağrı, Erciyes, Cilo-Sat ve Kaçkar dağlarında küçük buzullar vardır.\n\n# Sulak Alanlar ve Ramsar Sözleşmesi\n\n**Ramsar Sözleşmesi (1971, İran):** Uluslararası öneme sahip sulak alanların korunması. Türkiye'de **14 Ramsar alanı** vardır: Kızılırmak Deltası, Göksu Deltası, Sultan Sazlığı, Burdur Gölü, Seyfe Gölü, Manyas (Kuş) Gölü, Gediz Deltası vb.\n\n**Önemi:** Biyoçeşitlilik, göçmen kuşlar, taşkın kontrolü, yer altı suyunun beslenmesi, karbon depolama.\n\n# Yer Altı Suları\n\nYağış sularının **geçirimli** tabakalardan sızıp **geçirimsiz** tabaka üzerinde birikmesiyle oluşur; bu su taşıyan katmana **akifer** denir.\n\n| Kaynak türü | Özellik |\n|---|---|\n| **Karstik (voklüz)** | Kalker arazide, mağara ağzından çıkar (Toroslar) |\n| **Artezyen** | İki geçirimsiz tabaka arasındaki basınçlı su; sondajla kendiliğinden fışkırır |\n| **Yamaç (vadi)** | Yamacın kesilmesiyle yüzeye çıkar |\n| **Fay kaynağı** | Fay hatları boyunca; genelde sıcak ve mineralli (Pamukkale) |\n| **Gayzer** | Volkanik alanlarda aralıklarla fışkıran sıcak su (İzlanda, Yellowstone) |\n\nAkiferler göl ve akarsuların kurumasını geciktirir (Sapanca Gölü, Çad Gölü örnekleri).",
     "ornekler": [
      {
       "soru": "Türkiye akarsularının hidroelektrik potansiyelinin yüksek, ulaşıma elverişliliğinin düşük olması hangi ortak nedene dayanır?",
       "cozum": "Türkiye'nin **ortalama yükseltisinin fazla ve engebeli** olması: eğim fazla olduğundan akış hızı yüksektir (enerji ↑) ama yatak düzensiz ve debi düşüktür (ulaşım ↓)."
      }
     ],
     "ozet": [
      "Sınıraşan: Fırat, Dicle; sınır oluşturan: Meriç, Arpaçay.",
      "Türkiye akarsuları hızlı, kısa, düzensiz rejimli, HES potansiyeli yüksek.",
      "Ramsar 1971; Türkiye'de 14 alan; akiferler."
     ]
    }
   },
   {
    "id": "k3",
    "code": "3.3",
    "title": {
     "tr": "Türkiye'de su kaynaklarının etkileri ve Mavi Vatan",
     "en": "Effects of water resources in Türkiye; Blue Homeland"
    },
    "content": {
     "anlatim": "# Deniz Yetki Alanları\n\n| Alan | Açıklama |\n|---|---|\n| **İç sular** | Esas hattın kara tarafındaki sular (körfez, liman); tam egemenlik |\n| **Kara suları** | Esas hattan itibaren **12 deniz mili**ne kadar egemenlik alanı. Türkiye: **Karadeniz ve Akdeniz'de 12, Ege'de 6** deniz mili |\n| **Bitişik bölge** | Kara sularının ötesinde gümrük, sağlık, göç denetimi |\n| **Kıta sahanlığı** | Deniz tabanı ve toprak altı kaynakları üzerinde haklar |\n| **Münhasır Ekonomik Bölge (MEB)** | 200 deniz miline kadar su kolonu ve deniz tabanındaki kaynaklar üzerinde ekonomik haklar |\n\n**Mavi Vatan:** Türkiye'nin deniz yetki alanlarındaki hak ve menfaatlerini savunan doktrin.\n\n# Su Yönetimi ve Su Kültürü\n\n- **Stratejik su yönetimi:** Tatlı su kaynaklarının geleceğini **sürdürülebilirlik** ilkesine göre güvence altına almak.\n- **Su kültürü:** Toplumun suyla kurduğu bağ ve tasarruf bilinci (çeşmeler, vakıf su yapıları, sarnıçlar).\n\n# Su Kaynaklarının Etkileri\n\n| Boyut | Örnek |\n|---|---|\n| **Çevresel** | Ekosistem, iklim dengesi, biyoçeşitlilik |\n| **Ekonomik** | Sulama, sanayi, **HES**, turizm, balıkçılık — **GAP** ile sulanan alanlar ve enerji üretimi arttı |\n| **Politik** | Sınıraşan suların paylaşımı, uluslararası anlaşmalar, su güvenliği |\n| **Sosyokültürel** | Medeniyetlerin su kenarında kurulması (Mezopotamya, Nil), yerleşme dokusu, sağlık |\n\n**Eğirdir Gölü Eylem Planı:** Aşırı su kullanımı, kirlilik ve iklim değişikliğiyle seviyesi düşen göl için Tarım ve Orman Bakanlığı'nın su verimliliği ve ekosistem koruma planı.",
     "ornekler": [
      {
       "soru": "Türkiye'nin Ege'de kara sularını 6 mil olarak uygulamasının nedeni nedir?",
       "cozum": "Ege'de adaların Türkiye kıyılarına çok yakın olması nedeniyle 12 mil uygulaması Ege'yi büyük ölçüde kapatabilir; Türkiye **hakkaniyet** ilkesi ve **açık deniz** erişimi için Ege'de 6 mili savunur."
      }
     ],
     "ozet": [
      "Kara suları: Karadeniz-Akdeniz 12, Ege 6 mil.",
      "MEB 200 mile kadar ekonomik haklar; Mavi Vatan.",
      "Su: çevresel, ekonomik (GAP), politik, sosyokültürel etkiler."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: Beşerî Sistemler ve Süreçler",
   "en": "Unit 4: Human Systems and Processes"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "Yerleşmelerin mekânsal organizasyonu",
     "en": "Spatial organization of settlements"
    },
    "content": {
     "anlatim": "# Mekânsal Desen\n\nKonut, yol, meydan gibi unsurların **düzeni, yoğunluğu ve dağılım biçimi**. \"Ne? Nerede? Nasıl yerleşmiş?\" sorularına cevap verir.\n\n| Desen | Özellik | Neden / örnek |\n|---|---|---|\n| **Dağınık** | Evler birbirinden uzak, tarla kenarlarında | Engebeli arazi, bol yağış, her yerde su — **Karadeniz kıyıları**, Rize Pokut Yaylası |\n| **Toplu** | Evler birbirine yakın, bir merkez etrafında | Su kaynağı az ve belli noktada, düz ova — **İç Anadolu**, Göreme |\n| **Kümelenmiş** | Sıkışık, düzensiz yoğunlaşma | Savunma, sınırlı alan — **Safranbolu** |\n| **Çizgisel** | Vadi ya da yol boyunca uzanır | **Amasya** (Yeşilırmak vadisi), Kars Kümbetli |\n| **Radyal (ışınsal)** | Merkezden dışa yayılan yollar | **Aydın Atça**, İtalya **Palmanova** |\n| **Izgara (dama tahtası)** | Birbirini dik kesen sokaklar, planlı | **Barselona**, afet sonrası kurulan köyler |\n\n**Mekânsal organizasyon ilkeleri:** fonksiyonel ayrışma (konut, ticaret, sanayi), erişilebilirlik, **merkezilik ve hiyerarşi**, doğal çevreye uyum, sosyal-kültürel yapıya uygunluk.\n\n# Afete Dirençli Yerleşmeler\n\n- **Bursa Nilüfer:** Planlı büyüme, geniş yeşil alanlar, **mikrobölgeleme**, yapı denetimi.\n- **Rotterdam:** **Yeşil çatılar**, \"**Room for the River**\" (nehre alan bırak) programı, su meydanları ve taşkın yataklarıyla sel önleme.",
     "ornekler": [
      {
       "soru": "Karadeniz'de dağınık, İç Anadolu'da toplu yerleşme görülmesinin nedenini açıklayınız.",
       "cozum": "Karadeniz'de **yağış bol, su her yerde bulunur** ve arazi engebelidir; evler tarlaların yanına dağılır. İç Anadolu'da **su kaynakları azdır** ve belirli noktalarda toplanır; ova düzdür, evler su kaynağı çevresinde toplanır."
      }
     ],
     "ozet": [
      "Desenler: dağınık, toplu, kümelenmiş, çizgisel, radyal, ızgara.",
      "Su ve yer şekilleri deseni belirler.",
      "Afete dirençli kent: mikrobölgeleme, yeşil altyapı."
     ]
    }
   },
   {
    "id": "k2",
    "code": "4.2",
    "title": {
     "tr": "Yerleşmelerin etki alanları",
     "en": "Spheres of influence of settlements"
    },
    "content": {
     "anlatim": "# Mekânsal Etki\n\nBir yerleşmenin yerel, bölgesel ya da küresel düzeyde çevresine yaptığı **fiziksel, sosyal ve ekonomik etkilerin** bütünü.\n\n**Etki alanını belirleyen faktörler:** konum, ulaşım bağlantıları, sosyal (eğitim, sağlık hizmetleri), kültürel, ekonomik, siyasi ve idari faktörler.\n\n| Etki düzeyi | Özellik | Örnek |\n|---|---|---|\n| **Yerel** | Yakın çevreye hizmet; tarım-hayvancılık ön planda | Şirince, Kadirli, Bayburt |\n| **Bölgesel** | Bölge genelinde hizmet (üniversite, hastane, ticaret) | Eskişehir, Samsun, Erzurum, Kiev |\n| **Küresel (dünya şehri)** | Finans, diplomasi, ticaret merkezi | İstanbul, New York, Londra, Şanghay, Tokyo |\n\n# Örnek Karşılaştırma: Detroit – Paris\n\n| Detroit | Paris |\n|---|---|\n| **Otomotiv sanayisi** ile büyüdü; **ızgara** planlı | Tarihsel gelişimle şekillendi; **Seine** etrafında dairesel/halkalı plan |\n| Sanayinin gerilemesiyle nüfus kaybı ve kentsel çöküntü yaşadı | **Turizm, kültür, moda ve diplomasi** odaklı küresel metropol |",
     "ornekler": [
      {
       "soru": "İstanbul'u küresel etkiye sahip bir yerleşme yapan özellikler nelerdir?",
       "cozum": "Asya ile Avrupa arasındaki **konumu**, büyük **havalimanları ve limanları**, **finans ve ticaret** merkezi olması, uluslararası kuruluşlara ve etkinliklere ev sahipliği, tarihî ve kültürel mirasıyla **turizm** çekiciliği."
      }
     ],
     "ozet": [
      "Etki alanı: yerel, bölgesel, küresel.",
      "Belirleyiciler: konum, ulaşım, ekonomi, hizmetler.",
      "Detroit sanayi-ızgara; Paris kültür-turizm."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Ünite: Ekonomik Faaliyetler ve Etkileri",
   "en": "Unit 5: Economic Activities and Their Effects"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Tarım ve gıda güvencesi",
     "en": "Agriculture and food security"
    },
    "content": {
     "anlatim": "# Tarım\n\nBitkisel ve hayvansal ürünlerin yetiştirilmesi. Gıda sağlar, **sanayiye ham madde** verir, istihdam yaratır.\n\n| Kavram | Tanım |\n|---|---|\n| **Gıda güvencesi** | Herkesin her zaman yeterli, güvenli ve besleyici gıdaya **ekonomik ve fiziksel olarak erişebilmesi**. Boyutları: bulunabilirlik, erişilebilirlik, kullanım (kalite), istikrar. |\n| **Gıda güvenliği** | Gıdadaki **fiziksel, kimyasal, biyolojik** zararların giderilmesi için alınan önlemler. |\n| **Tedarik zinciri** | Ham maddeden tüketiciye kadar geçen süreçler. |\n| **Gıda israfı** | Dünyada üretilen gıdanın yaklaşık **üçte biri** kaybolur ya da israf edilir. Gelişmekte olan ülkelerde **depolama-altyapı eksikliği**, gelişmiş ülkelerde **tüketim aşamasındaki savurganlık** öne çıkar. |\n\n> Güvence = **erişim**; güvenlik = **sağlıklı ve zararsız** olma. Sık karıştırılır!\n\n# Türkiye'de Tarımsal Üretim\n\n- **Tahıllar:** buğday, arpa, mısır, çeltik\n- **Baklagiller:** mercimek, nohut, fasulye\n- **Endüstri bitkileri:** pamuk, şeker pancarı, çay, ayçiçeği, tütün\n- **İhracatta öne çıkanlar:** fındık (dünya lideri), kuru incir, kuru kayısı, üzüm, zeytin, turunçgiller",
     "ornekler": [
      {
       "soru": "Bir ülkede yeterli gıda üretildiği hâlde yoksul kesimin gıdaya ulaşamaması hangi kavramla ilgili bir sorundur?",
       "cozum": "**Gıda güvencesi** (erişilebilirlik boyutu) sorunudur; gıda vardır ama ekonomik olarak erişilemez."
      }
     ],
     "ozet": [
      "Gıda güvencesi: erişim; gıda güvenliği: zararsızlık.",
      "Gıdanın yaklaşık 1/3'ü israf olur.",
      "Türkiye: fındıkta lider; tahıl, baklagil, endüstri bitkileri."
     ]
    }
   },
   {
    "id": "k2",
    "code": "5.2",
    "title": {
     "tr": "Sürdürülebilir tarım ve tarımda teknoloji",
     "en": "Sustainable agriculture and agricultural technology"
    },
    "content": {
     "anlatim": "# Sürdürülebilir Tarım\n\nDoğal kaynakları koruyarak, çevreye zarar vermeden ve **gelecek nesillerin ihtiyaçlarını tehlikeye atmadan** üretim. Çevresel, ekonomik ve sosyal ölçütlere dayanır.\n\n# Tarım 1.0 → 4.0\n\n| Evre | Özellik |\n|---|---|\n| Tarım 1.0 | İnsan ve hayvan gücü |\n| Tarım 2.0 | **Makineleşme**, kimyasal gübre ve ilaç (Yeşil Devrim) |\n| Tarım 3.0 | **Hassas tarım**, GPS destekli makineler |\n| Tarım 4.0 | **Dronlar, uydu görüntüleri, yapay zekâ, büyük veri, nesnelerin interneti (IoT)**, sensörler |\n\n# Yenilikçi Tarım Sistemleri\n\n- **Organik tarım:** Sentetik kimyasal yerine doğal gübre ve **biyolojik mücadele**.\n- **İyi Tarım Uygulamaları (İTU):** Çevre, insan ve hayvan sağlığını gözeten, **izlenebilir** üretim.\n- **Hidroponik (topraksız) tarım:** Besin çözeltisiyle, kapalı ortamda, **su tasarruflu** üretim.\n- **Agrivoltaik:** Aynı arazide hem tarım hem **güneş enerjisi** üretimi.\n- **Dikey tarım:** Çok katlı kapalı alanlarda yüksek verimli üretim; kentlerde arazi tasarrufu.\n- **Damla sulama:** Salma sulamaya göre su kaybını büyük ölçüde azaltır.",
     "ornekler": [
      {
       "soru": "Kurak bir bölgede su tasarrufu sağlayan iki tarım uygulaması öneriniz.",
       "cozum": "**Damla sulama** (suyu doğrudan köke verir) ve **hidroponik tarım** (suyu döngüde kullanır). Ayrıca sensörlü (Tarım 4.0) sulama ile toprak nemine göre sulama yapılabilir."
      }
     ],
     "ozet": [
      "Sürdürülebilir tarım: gelecek nesilleri gözetir.",
      "Tarım 4.0: dron, yapay zekâ, IoT.",
      "Organik, İTU, hidroponik, agrivoltaik, dikey tarım."
     ]
    }
   },
   {
    "id": "k3",
    "code": "5.3",
    "title": {
     "tr": "Stratejik ve kritik madenler",
     "en": "Strategic and critical minerals"
    },
    "content": {
     "anlatim": "# Temel Kavramlar\n\n- **Maden:** Yer kabuğunda doğal yollarla oluşan, ekonomik değeri olan mineral.\n- **Rezerv:** Henüz çıkarılmamış toplam miktar.\n- **Tenör:** Cevher içindeki **maden oranı** (yüksek tenör → işletme kârlı).\n- **Stratejik maden:** **Millî güvenlik, savunma** ve ekonomik istikrar için hayati.\n- **Kritik maden:** Sanayinin temel girdisi; **tedarik riski** yüksek.\n\n# Türkiye'de Başlıca Madenler\n\n| Maden | Kullanım | Türkiye'deki yerleri |\n|---|---|---|\n| **Bor** | Cam, seramik, deterjan, savunma, roket yakıtı, ileri teknoloji | Dünya rezervlerinin yaklaşık **%73'ü** → **dünya lideri**. Eskişehir-**Kırka**, Kütahya-**Emet**, Balıkesir-**Bigadiç**, Bursa-**Kestelek** |\n| **Krom** | **Paslanmaz çelik** | Elazığ (Guleman), Muğla, Denizli |\n| **Kobalt, nikel** | **Batarya**, elektrikli araç | Manisa, Eskişehir |\n| **Demir** | Demir-çelik sanayi | Sivas (Divriği), Malatya (Hekimhan) |\n| **Boksit** | **Alüminyum** | Konya-**Seydişehir** |\n| **Nadir toprak elementleri** | Elektronik, mıknatıs | Eskişehir-Beylikova |\n| **Lityum** | Batarya | Bor atıklarından üretim çalışmaları |",
     "ornekler": [
      {
       "soru": "Bor madeninin stratejik kabul edilmesinin nedenleri nelerdir?",
       "cozum": "Savunma sanayisi, enerji (roket yakıtı, nükleer kalkan), ileri teknoloji ve cam-seramik gibi geniş kullanım alanı vardır; Türkiye'nin dünya rezervlerinin yaklaşık **%73**'üne sahip olması ona **küresel pazar gücü** kazandırır."
      }
     ],
     "ozet": [
      "Rezerv: çıkarılmamış miktar; tenör: maden oranı.",
      "Bor: Türkiye dünya lideri (Kırka, Emet, Bigadiç).",
      "Krom paslanmaz çelik; boksit alüminyum (Seydişehir)."
     ]
    }
   },
   {
    "id": "k4",
    "code": "5.4",
    "title": {
     "tr": "Enerji kaynakları, koridor rolü ve sanayileşme",
     "en": "Energy, Türkiye's corridor role and industrialization"
    },
    "content": {
     "anlatim": "# Enerji Kaynakları\n\n| Yenilenemeyen | Yenilenebilir |\n|---|---|\n| Kömür, petrol, doğal gaz, nükleer (uranyum) | Güneş, rüzgâr, hidroelektrik, **jeotermal**, biyokütle, dalga |\n\n# Türkiye: Enerji Koridoru\n\nTürkiye, enerji zengini **Hazar–Orta Doğu–Rusya** ile enerji tüketen **Avrupa** arasında köprüdür.\n\n| Hat | Tür | Güzergâh |\n|---|---|---|\n| **Bakü–Tiflis–Ceyhan (BTC)** | Petrol | Azerbaycan → Gürcistan → Ceyhan |\n| **Kerkük–Yumurtalık** | Petrol | Irak → Yumurtalık |\n| **Bakü–Tiflis–Erzurum** | Doğal gaz | Azerbaycan → Erzurum |\n| **TANAP** | Doğal gaz | Azerbaycan → Türkiye → Avrupa (TAP ile) |\n| **Mavi Akım** | Doğal gaz | Rusya → Samsun (Karadeniz altından) |\n| **Türk Akım** | Doğal gaz | Rusya → Kıyıköy (Trakya) → Avrupa |\n\n# Sanayileşmenin Mekânsal Etkileri\n\n**Sanayi:** Ham maddenin işlenerek mamul maddeye dönüştürülmesi.\n\n**Kuruluş yeri faktörleri:** ham madde, enerji, su, ulaşım, pazar, iş gücü, sermaye, devlet politikaları.\n\n- **Endüstri 4.0:** siber-fiziksel sistemler, **akıllı fabrikalar**, robotlar.\n- **Etkileri:** göçü tetikler, **kentleşmeyi hızlandırır**, istihdam yaratır; ancak hava, su ve toprak **kirliliği** oluşturabilir.\n- **Yeşil OSB:** Enerji verimli, atık yönetimi güçlü, yenilenebilir enerji kullanan organize sanayi bölgeleri.",
     "ornekler": [
      {
       "soru": "Türkiye'nin 'enerji koridoru' olmasının ekonomik ve siyasi katkıları nelerdir?",
       "cozum": "**Ekonomik:** Transit geçiş ücretleri, enerji arz güvenliği, yatırım ve istihdam. **Siyasi:** Avrupa'nın enerji güvenliğinde kilit rol, bölgesel diplomatik etki artışı."
      }
     ],
     "ozet": [
      "Yenilenebilir: güneş, rüzgâr, HES, jeotermal, biyokütle.",
      "Hatlar: BTC, TANAP, Türk Akım, Mavi Akım.",
      "Sanayi kentleşmeyi hızlandırır; Yeşil OSB."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "6. Ünite: Afetler ve Sürdürülebilir Çevre",
   "en": "Unit 6: Disasters and Sustainable Environment"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "6.1",
    "title": {
     "tr": "Gezegen sınırları",
     "en": "Planetary boundaries"
    },
    "content": {
     "anlatim": "# Antroposen\n\nSanayi Devrimi ile insanın doğa üzerindeki baskısı arttı; **Holosen**'in dengeli koşulları geride kalarak insan etkisinin baskın olduğu **Antroposen** (insan çağı) kavramı ortaya atıldı.\n\n**Gezegen sınırı:** Dünya ekosisteminde **ani ve geri dönülmez** değişimleri önlemek için aşılmaması gereken güvenli çevresel eşikler (Rockström ve ark., 2009).\n\n# Dokuz Gezegen Sınırı\n\n1. İklim değişikliği\n2. Biyosfer bütünlüğü (biyoçeşitlilik kaybı)\n3. Biyojeokimyasal döngüler (**azot ve fosfor** akışı)\n4. Okyanus asitlenmesi\n5. Tatlı su kullanımı\n6. Arazi sistemi değişikliği (ormansızlaşma)\n7. Atmosferik aerosol yükü\n8. Stratosferik **ozon** incelmesi\n9. Yeni varlıklar (**kimyasallar, plastikler**)\n\n> Son değerlendirmelere göre dokuz sınırın **altısı aşılmış** durumdadır; ozon tabakası ise Montreal Protokolü sayesinde iyileşme eğilimindedir.\n\n# Ekolojik Açık ve Limit Aşım Günü\n\n**Küresel Ayak İzi Ağı (GFN):** İnsanlığın yıllık doğal kaynak tüketimi, Dünya'nın bir yılda yenileyebileceğinden fazladır. **Limit aşım günü** (Earth Overshoot Day), o yıl için yenilenebilir kaynakların tükendiği gündür; son yıllarda **temmuz sonu**na denk gelmektedir.",
     "ornekler": [
      {
       "soru": "Limit aşım gününün her yıl daha erken gelmesi ne anlama gelir?",
       "cozum": "İnsanlığın tüketiminin Dünya'nın yenileme kapasitesini **giderek daha fazla aştığını**, yani **ekolojik açığın büyüdüğünü** gösterir."
      }
     ],
     "ozet": [
      "Antroposen: insan etkisinin baskın olduğu dönem.",
      "9 gezegen sınırı; ozon iyileşiyor, çoğu aşıldı.",
      "Limit aşım günü: ekolojik açık göstergesi."
     ]
    }
   },
   {
    "id": "k2",
    "code": "6.2",
    "title": {
     "tr": "Küresel iklim değişikliği ve uyum",
     "en": "Global climate change and adaptation"
    },
    "content": {
     "anlatim": "# Nedenler ve Etkiler\n\n**Sera gazları:** karbondioksit (CO₂), metan (CH₄), diazot monoksit (N₂O), florlu gazlar → **sera etkisinin güçlenmesi** → küresel ısınma.\n\n- Küresel ortalama sıcaklık sanayi öncesine göre yaklaşık **1,1–1,3 °C** arttı; **2024** yılı ilk kez yıllık ortalamada **1,5 °C** eşiğini aştı.\n- Türkiye **Akdeniz havzasında** olduğu için iklim değişikliğine karşı kırılgandır: kötümser senaryolarda yüzyıl sonuna kadar sıcaklıkların **4–6 °C** artması, bazı bölgelerde yağışların belirgin azalması öngörülür.\n- Etkiler: kuraklık, orman yangınları, sel, buzul erimesi, deniz seviyesi yükselmesi, tarımsal verim kaybı, **iklim göçü**.\n\n# Uluslararası Anlaşmalar\n\n| Anlaşma | Yıl | İçerik |\n|---|---|---|\n| **Rio Zirvesi** | 1992 | **BM İklim Değişikliği Çerçeve Sözleşmesi (UNFCCC)** kabul edildi |\n| **Kyoto Protokolü** | 1997 | Gelişmiş ülkelere **bağlayıcı** emisyon azaltım yükümlülüğü |\n| **Paris Anlaşması** | 2015 | Isınmayı **2 °C'nin oldukça altında**, mümkünse **1,5 °C** ile sınırlama |\n\n**Türkiye:** Paris Anlaşması'nı **2021**'de onayladı; 2030'a kadar referans senaryoya göre **%41** emisyon azaltımı ve **2053 net sıfır emisyon** hedefi.\n\n# Uyum ve Yeşil Beceriler\n\n- **Azaltım (mitigation):** Emisyonu azaltmak — yenilenebilir enerji, enerji verimliliği, ağaçlandırma.\n- **Uyum (adaptation):** Etkilere hazırlanmak — kuraklığa dayanıklı tohum, sel önlemi, erken uyarı.\n- **Yeşil beceriler:** Sürdürülebilir ve kaynak verimli ekonomi için teknik ve çevre yönetimi becerileri.\n- **Kirlilik sığınağı hipotezi:** Gelişmiş ülkelerin kirletici sanayilerini çevre kuralları **esnek** ülkelere taşıması.",
     "ornekler": [
      {
       "soru": "Bir belediyenin yağmur suyu hasadı ve kuraklığa dayanıklı bitkiler kullanması azaltım mı, uyum mu?",
       "cozum": "**Uyum** stratejisidir; iklim değişikliğinin etkilerine (kuraklık) hazırlanmayı amaçlar. Güneş paneli kurmak ise **azaltım** olurdu."
      }
     ],
     "ozet": [
      "Sera gazları: CO₂, CH₄, N₂O.",
      "Rio 1992, Kyoto 1997, Paris 2015 (1,5–2 °C).",
      "Türkiye: 2053 net sıfır; azaltım vs uyum."
     ]
    }
   },
   {
    "id": "k3",
    "code": "6.3",
    "title": {
     "tr": "Türkiye'de suyun sürdürülebilir kullanımı",
     "en": "Sustainable water use in Türkiye"
    },
    "content": {
     "anlatim": "# Su Ayak İzi\n\nTüketilen mal ve hizmetlerin üretiminde harcanan **toplam su** miktarı.\n\n| Bileşen | Açıklama |\n|---|---|\n| **Yeşil su** | Bitkilerin kullandığı **yağmur suyu** (toprak nemi) |\n| **Mavi su** | Yüzey ve yer altı kaynaklarından **çekilen** su |\n| **Gri su** | Kirlenen suyu kabul edilebilir düzeye getirmek için gereken tatlı su |\n\n**Türkiye'de sektörel dağılım:** su ayak izinin yaklaşık **%89'u tarım**, %7'si evsel, %4'ü sanayi kaynaklıdır. Tarımsal suyun büyük kısmı tahıl ve yem bitkilerinde harcanır.\n\n# Falkenmark Su Stres İndeksi\n\nKişi başına yıllık kullanılabilir su miktarına göre:\n\n| m³/kişi/yıl | Durum |\n|---|---|\n| > 1700 | Su stresi yok |\n| 1000–1700 | **Su stresi** |\n| 500–1000 | Su kıtlığı |\n| < 500 | Mutlak kıtlık |\n\nTürkiye'de kişi başına kullanılabilir su yaklaşık **1300 m³** → **su stresi yaşayan** ülke. Nüfus artışı ve iklim değişikliğiyle bu değerin 2050'lerde daha da düşmesi beklenir.\n\n**Çözümler:** damla/yağmurlama sulama, kayıp-kaçakların azaltılması, gri suyun geri kazanımı, su tasarruflu ürün desenine geçiş, yağmur suyu hasadı.",
     "ornekler": [
      {
       "soru": "Kişi başına yıllık 900 m³ suya sahip bir ülke hangi kategoridedir?",
       "cozum": "500–1000 m³ arası → **su kıtlığı** çeken ülke."
      }
     ],
     "ozet": [
      "Su ayak izi: yeşil, mavi, gri su.",
      "Türkiye'de su ayak izinin ~%89'u tarım.",
      "Türkiye ~1300 m³ → su stresi."
     ]
    }
   }
  ]
 },
 {
  "id": "u7",
  "name": {
   "tr": "7. Ünite: Bölgeler, Ülkeler ve Küresel Bağlantılar",
   "en": "Unit 7: Regions, Countries and Global Connections"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "7.1",
    "title": {
     "tr": "Türkiye'nin kültürel hinterlandı",
     "en": "Türkiye's cultural hinterland"
    },
    "content": {
     "anlatim": "# Kültürel Hinterland\n\nBir ülkenin **kültürel olarak etkileşim** içinde olduğu coğrafi alan. Türkiye'nin konumu ve tarihî geçmişi nedeniyle geniş bir hinterlandı vardır.\n\n**Bölgeler:** Balkanlar, Kafkasya, Türkistan (Orta Asya), Orta Doğu, Kuzey Afrika ve **KKTC**.\n\n**Ortak unsurlar:** Osmanlı ve Selçuklu döneminden kalma mimari (cami, köprü, han, hamam, türbe), dil, din, gelenekler, mutfak, müzik.\n- Örnek eserler: Mostar Köprüsü (Bosna-Hersek), Mehmet Paşa Sokoloviç Köprüsü (Vişegrad), Ahmet Yesevi Türbesi (Kazakistan).\n\n# Kültürel Diplomasi Kurumları\n\n| Kurum | Görev |\n|---|---|\n| **TİKA** | Kalkınma yardımları, Türk-İslam eserlerinin restorasyonu |\n| **Yunus Emre Enstitüsü** | Yurt dışında Türkçe eğitimi ve kültür tanıtımı |\n| **TÜRKSOY** | Türk dünyasında ortak kültür ve sanat faaliyetleri |\n| **YTB** | Yurt dışındaki Türkler ve akraba topluluklarla ilişkiler |\n| **Türk Devletleri Teşkilatı (TDT)** | Türk dünyasıyla siyasi-ekonomik iş birliği |",
     "ornekler": [
      {
       "soru": "TİKA'nın Balkanlarda Osmanlı köprülerini restore etmesi hangi kavramla ilişkilidir?",
       "cozum": "**Kültürel hinterland** ve **kültürel diplomasi** ile ilişkilidir; ortak mirası koruyarak bölgeyle bağları güçlendirir."
      }
     ],
     "ozet": [
      "Hinterland: Balkanlar, Kafkasya, Orta Asya, Orta Doğu, K. Afrika, KKTC.",
      "Ortak mimari, dil, din, gelenek.",
      "TİKA, YEE, TÜRKSOY, YTB."
     ]
    }
   },
   {
    "id": "k2",
    "code": "7.2",
    "title": {
     "tr": "Örnek ülkeler: Hollanda, Almanya, Mısır, Avustralya, Rusya, Suudi Arabistan",
     "en": "Case countries"
    },
    "content": {
     "anlatim": "# Tarım: Hollanda\n\n- Batı Avrupa'da, Kuzey Denizi kıyısında; **Ren ve Maas** deltasında.\n- Toprakların önemli kısmı deniz seviyesinde ya da altında; denizden kazanılan **polder** arazileri yaygın.\n- **Ilıman okyanusal** iklim.\n- Küçük yüzölçümüne rağmen **ABD'den sonra dünyanın en büyük ikinci tarım ihracatçısı** (değer olarak).\n- **Süt hayvancılığı**, yüksek teknolojili **seracılık** (domates, salatalık, biber) ve **çiçekçilikte** (lale) dünya lideri.\n- Başarının temeli: dikey tarım, hidroponik, **Wageningen Üniversitesi** Ar-Ge çalışmaları.\n\n# Sanayi: Almanya – Mısır\n\n| Almanya | Mısır |\n|---|---|\n| **Erken** sanayileşti | Sanayileşmesi **geç** başladı |\n| **Ruhr Havzası**'nın kömür ve demiri ağır sanayiyi başlattı | **Nil** vadisi ve deltası nüfusun yoğunlaştığı alan; **Süveyş Kanalı** stratejik gelir kaynağı |\n| Otomotiv, makine, kimya — **ileri teknoloji** | Tekstil, gıda, inşaat — **düşük katma değer** |\n| Nitelikli iş gücü, güçlü **mesleki eğitim** | Nitelikli iş gücü ve **sermaye yetersiz** |\n| Hamburg Limanı, **Kiel Kanalı** | Yüksek nüfus, düşük verimlilik |\n\n# Madencilik: Avustralya\n\n- Güney Yarım Küre'de, büyük yüzölçümlü ülke.\n- **Eski jeolojik yapı** → zengin **demir cevheri, boksit, altın, lityum, kömür, nikel** rezervleri; demir cevheri, boksit ve lityum üretiminde dünyanın önde gelen ülkesidir.\n- **Açık ocak** madenciliği, **otonom** kamyonlar, yapay zekâ destekli otomasyon.\n\n# Enerji: Rusya – Suudi Arabistan\n\n| Rusya | Suudi Arabistan |\n|---|---|\n| Dünyanın **en büyük yüzölçümlü** ülkesi | Arap Yarımadası'nda, **çöl iklimi** |\n| Zengin **doğal gaz** (dünyanın en büyük rezervlerinden) ve petrol | Dünyanın en büyük **petrol** rezerv ve ihracatçılarından |\n| Avrupa'nın enerji arzında kilit rol; boru hatları, **Trans-Sibirya** demir yolu | Ekonomi petrol gelirine bağlı; **OPEC**'in lider üyesi; çeşitlendirme hedefi (Vizyon 2030) |\n\n> **Ünite özeti:** Coğrafi konum, iklim ve doğal kaynaklar ülkelerin tarım, madencilik, enerji ve sanayi gelişimini belirler; sürdürülebilir kalkınma için bu kaynaklar çevre bilinciyle yönetilmelidir.",
     "ornekler": [
      {
       "soru": "Hollanda'nın küçük yüzölçümüne rağmen tarımda dünya devi olmasının nedenleri nelerdir?",
       "cozum": "**Teknoloji ve Ar-Ge** (seracılık, hidroponik, dikey tarım), **verimli delta toprakları** ve polderler, ılıman okyanusal iklim, gelişmiş **lojistik** (Rotterdam Limanı) ve Avrupa pazarına yakınlık."
      },
      {
       "soru": "Almanya ile Mısır'ın sanayileşme düzeyleri arasındaki farkın iki nedenini yazınız.",
       "cozum": "Almanya **erken sanayileşmiş**, Ruhr'un kömür-demir kaynaklarını kullanmış ve **nitelikli iş gücü** yetiştirmiştir. Mısır geç sanayileşmiş, **sermaye ve teknoloji eksikliği** nedeniyle düşük katma değerli sektörlerde kalmıştır."
      }
     ],
     "ozet": [
      "Hollanda: polder, sera, çiçek, Wageningen.",
      "Almanya erken-ileri; Mısır geç-düşük katma değer.",
      "Avustralya maden; Rusya doğal gaz; S. Arabistan petrol (OPEC)."
     ]
    }
   }
  ]
 }
];
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"11/cografya","u":"u1","o":"k1","m":"## Bilimsel Yaklaşımla Sorunu Çözmek\n**Bilimsel yaklaşım**; kanıta dayanır, ölçülebilir veri kullanır ve sonucun başkasınca denetlenmesine açıktır. \"Bu mahallede sel çok oluyor\" bir gözlemdir. Eğim, yüzey kaplaması ve yağış haritaları **üst üste konduğunda** neden araştırılmış olur.\n\nCoğrafyanın üç temel ilkesi burada iş başındadır: **dağılış** (nerede?), **bağlantı** (neyle ilişkili?), **karşılaştırma** (benzer yerlerden farkı ne?).","s":["Dağılış, bağlantı ve karşılaştırma coğrafi çözümlemenin temelidir."],"g":[{"h":"Bilimsel Yaklaşımla Sorunu Çözmek","s":"akis | Mekânsal soruna coğrafi yaklaşım | Sor: nerede, neden orada? > Topla: harita, saha, istatistik > Çözümle: dağılış ve bağlantı > Öner: çözüm seçenekleri > Değerlendir: etki"}]},{"c":"11/cografya","u":"u2","o":"k1","m":"## Detay, Öznitelik ve Katman\n**Detay**, haritadaki her nokta, çizgi ya da alandır; bilgileri **öznitelik tablosunda** durur. **Veri girişi** (sayısallaştırma, GNSS, tablo yükleme) → **sorgulama** (\"nüfusu 5000'den çok ve okula 1 km'den uzak\") → **görüntüleme** (sembol, renk, ölçek) sırası izlenir. Ölçek küçüldükçe **genelleme** yapılır: ayrıntılar sadeleşir.","s":["Detay haritadaki nesne, öznitelik onun tablo bilgisidir."],"g":[{"h":"Detay, Öznitelik ve Katman","s":"katman | Bir CBS projesinde üst üste katmanlar | Okullar: nokta detay ; Yollar: çizgi detay ; Mahalleler: alan detay ; Uydu görüntüsü: altlık"},{"h":"Detay, Öznitelik ve Katman","s":"akis | Veriden haritaya | Veri girişi > Düzenleme > Sorgulama ve analiz > Görüntüleme > Paylaşım: bulut"}]},{"c":"11/cografya","u":"u3","o":"k1","m":"## Suyun Dağılışı Sayılarla\nKullanılabilir tatlı su, tatlı suyun küçük bölümüdür. Akarsu **rejimi** akımın yıl içindeki değişimidir: Akdeniz akarsuları kışın kabarır, Doğu Anadolu'dakiler karların erimesiyle ilkbaharda taşar. Havzasının suyunu denize ulaştırabilen akarsu **açık**, ulaştıramayan **kapalı havzadadır**.","s":["Tatlı suyun yaklaşık üçte ikisi buzullardadır."],"g":[{"h":"Suyun Dağılışı Sayılarla","s":"cubuk | Yeryüzündeki suyun dağılımı (%) | Tuzlu su=97.5 ; Tatlı su=2.5"},{"h":"Suyun Dağılışı Sayılarla","s":"cubuk | Tatlı suyun içinde (%) | Buzul ve kalıcı kar=68.7 ; Yer altı suyu=30.1 ; Yüzey suyu ve diğer=1.2"},{"h":"Suyun Dağılışı Sayılarla","s":"hazir | Su döngüsü | Su döngüsü"}]},{"c":"11/cografya","u":"u3","o":"k2","m":"## Sınıraşan ile Sınır Oluşturanı Ayırmak\nYukarı çığırdaki barajlar aşağı çığırdaki ülkeleri etkileyebilir; bu nedenle veri paylaşımı ve anlaşma önem kazanır. **Yer altı suyu** yenilenme hızından fazla çekilirse seviye düşer; Konya Havzası'ndaki obruk artışında bu etken öne çıkar.","q":[{"soru":"Bir sulak alanın kurutulup tarlaya çevrilmesi yerel çevreyi nasıl etkiler?","cozum":"Taşkın sularını tutma ve yer altı suyunu besleme görevi azalır, su kuşlarının yaşam alanı daralır, yörede nem ve sıcaklık farkları değişebilir. Kazanılan tarla zamanla tuzlanabilir."}],"s":["Fırat ve Dicle sınıraşan, Meriç büyük bölümüyle sınır oluşturan sudur."],"g":[{"h":"Sınıraşan ile Sınır Oluşturanı Ayırmak","s":"karsi | Akarsu ve sınır | Sınıraşan / Sınır oluşturan ; Durum: bir ülkeden diğerine geçer / iki ülkeyi ayırır ; Türkiye örneği: Fırat, Dicle, Çoruh / Meriç, Aras'ın bir bölümü"},{"h":"Sınıraşan ile Sınır Oluşturanı Ayırmak","s":"harita | Türkiye'den doğup sınır dışına çıkan büyük akarsuların havza illerinden örnekler | tr ; Fırat: Erzincan, Elazığ, Şanlıurfa ; Dicle: Diyarbakır, Batman, Şırnak ; Çoruh: Bayburt, Artvin"}]},{"c":"11/cografya","u":"u3","o":"k3","m":"## Deniz Yetki Alanları\n**Deniz hukuku** bu alanlardaki hak ve yükümlülükleri düzenler. Kıta sahanlığı ile MEB aynı şey değildir: ilki deniz yatağı ve toprak altını, ikincisi su kütlesini ve balıkçılığı da kapsar; MEB'in ilan edilmesi gerekir. **Mavi Vatan**, Türkiye'nin deniz yetki alanlarını anlatan kavramdır.\n**Stratejik su yönetimi**, suyu yalnız bugünkü ihtiyaçla değil; kuraklık, enerji, gıda ve komşu ülkelerle ilişkiler birlikte düşünülerek planlamaktır.","q":[{"soru":"Bir devlet MEB'inden geçen yabancı ticaret gemisini durdurabilir mi?","cozum":"Kural olarak hayır; MEB ekonomik haklar verir, seyrüsefer serbestliği sürer. İzinsiz balıkçılık gibi ekonomik hakları ihlal eden durumlarda ise yetki kullanabilir."}],"s":["Karasularında egemenlik, MEB'de ekonomik haklar vardır."],"g":[{"h":"Deniz Yetki Alanları","s":"katman | Kıyıdan açığa doğru | İç sular: tam egemenlik ; Karasuları: egemenlik, zararsız geçiş hakkı ; Bitişik bölge: gümrük, sağlık denetimi ; Kıta sahanlığı: deniz yatağı ve altındaki kaynaklar ; Münhasır ekonomik bölge: 200 deniz miline kadar ekonomik haklar ; Açık deniz: bütün devletlere açık"},{"h":"Deniz Yetki Alanları","s":"harita | Türkiye'yi çevreleyen kıyılardan örnek iller | tr ; Karadeniz: Zonguldak, Samsun, Trabzon ; Ege: İzmir, Aydın, Muğla ; Akdeniz: Antalya, Mersin, Hatay"}]},{"c":"11/cografya","u":"u4","o":"k1","m":"## Mekânsal Hiyerarşi\n**Mekânsal hiyerarşi**, yerleşmelerin sundukları hizmete göre basamaklanmasıdır. Üst basamakta yerleşme sayısı azalır, etki alanı büyür. Ekmek için mahalle bakkalı yeterken uzman hastane için il merkezine gidilir: ürün ne kadar seyrek aranıyorsa merkezi o kadar üst basamaktadır.","q":[{"soru":"Doğu Karadeniz'de dağınık, İç Anadolu'da toplu yerleşmenin yaygın olmasını açıkla.","cozum":"Doğu Karadeniz'de su boldur, arazi engebeli ve tarım alanları parçalıdır; evler dağılır. İç Anadolu'da su kaynakları sınırlı, arazi düzdür; evler su çevresinde toplanır."}],"s":["Hizmet ne kadar nadirse merkezi hiyerarşide o kadar yukarıdadır."],"g":[{"h":"Mekânsal Hiyerarşi","s":"piramit | Yerleşmelerin kademelenmesi | Küresel kent: İstanbul ; Bölgesel merkez: Ankara, İzmir, Gaziantep ; İl ve ilçe merkezi: hastane, lise, çarşı ; Köy ve mahalle: günlük ihtiyaç"},{"h":"Mekânsal Hiyerarşi","s":"karsi | Yerleşme deseni | Görünüm / Yaygın neden ; Toplu: evler bir arada / su azlığı, düz arazi ; Dağınık: evler seyrek / bol su, engebeli arazi ; Çizgisel: yol ya da vadi boyunca / ulaşım"}]},{"c":"11/cografya","u":"u4","o":"k2","m":"## Etki Alanı Nasıl Ölçülür?\nEtki alanı; hasta geliş haritası, otobüs seferleri, gazete dağıtımı ya da telefon trafiği gibi verilerle çizilir. **Olumlu etki**: iş, eğitim, sağlık. **Olumsuz etki**: çevre köylerin nüfus kaybı, tarım toprağının yapılaşması. Tek sektöre bağımlı şehirler kırılgandır; Detroit'in otomotivdeki daralmayla nüfus kaybetmesi buna örnektir.","q":[{"soru":"Yeni açılan hızlı tren hattı iki şehirden küçüğünü nasıl etkileyebilir?","cozum":"İki yönde: günübirlik ulaşım yeni yatırım ve ziyaretçi getirebilir; öte yandan alışveriş ve nitelikli iş gücü büyük şehre kayabilir. Sonuç, küçük şehrin sunduğu işlevlere bağlıdır."}],"s":["Tek sektöre bağımlılık yerleşmeyi kırılgan yapar."],"g":[{"h":"Etki Alanı Nasıl Ölçülür?","s":"akis | Bir üniversite şehrinin etkisi | Öğrenci gelir > Konut ve ulaşım talebi artar > Hizmet sektörü büyür > Çevre ilçelerden iş gücü çeker"}]},{"c":"11/cografya","u":"u5","o":"k1","m":"## Gıda Güvencesi mi, Gıda Güvenliği mi?\nÜrünün yetişeceği yeri iklim sınırlar: çay bol yağış, pamuk yazın kuraklık ve sulama ister. **Arazi kullanımı** planlanmazsa verimli ovalar yapılaşır; bu kayıp geri alınamaz.","q":[{"soru":"Pamuk Karadeniz kıyısında neden yaygın yetiştirilmez?","cozum":"Pamuk olgunlaşma döneminde kuraklık ister; Karadeniz kıyısı yazın da yağışlıdır ve bulutluluk güneşlenmeyi azaltır."}],"s":["Güvence miktar ve erişimi, güvenlik sağlığa uygunluğu anlatır."],"g":[{"h":"Gıda Güvencesi mi, Gıda Güvenliği mi?","s":"karsi | İki kavram | Gıda güvencesi / Gıda güvenliği ; Soru: herkes yeterli gıdaya ulaşabiliyor mu? / gıda sağlığa uygun mu? ; Örnek sorun: kuraklık, fiyat artışı / küf, ilaç kalıntısı"},{"h":"Gıda Güvencesi mi, Gıda Güvenliği mi?","s":"harita | Türkiye'de ürün–il eşleştirmesine örnekler | tr ; Çay: Rize, Artvin ; Fındık: Ordu, Giresun ; Pamuk: Şanlıurfa, Adana ; Kayısı: Malatya"}]},{"c":"11/cografya","u":"u5","o":"k2","m":"## Tarımın Dönüşümü\n**Sürdürülebilirlik** üç ayaklıdır: çevre, ekonomi, toplum. Damla sulama buharlaşma kaybını azaltır; ürün nöbeti toprağı dinlendirir; anıza ekim erozyonu düşürür. Teknoloji tek başına yeterli değildir: algılayıcı kurulan tarlada su yine de ihtiyaçtan fazla verilirse tuzlanma sürer.","q":[{"soru":"Aynı tarlada her yıl buğday ekmek yerine nohut ile nöbetleşe ekmenin iki yararını yaz.","cozum":"Baklagiller köklerindeki bakterilerle toprağa azot kazandırır, gübre ihtiyacı azalır. Buğdaya özgü zararlı ve hastalıkların sürekliliği kırılır."}],"s":["Hassas tarım, girdiyi yere ve ihtiyaca göre verir."],"g":[{"h":"Tarımın Dönüşümü","s":"zaman | Tarım 1.0'dan 4.0'a | Tarım 1.0: insan ve hayvan gücü ; Tarım 2.0: traktör, gübre ve ilaç ; Tarım 3.0: GNSS'li makine, hassas tarım ; Tarım 4.0: algılayıcı, dron, yapay zekâ, veri"}]},{"c":"11/cografya","u":"u5","o":"k3","m":"## Stratejik ve Kritik Maden\nTürkiye dünya bor rezervinin yaklaşık dörtte üçüne sahiptir. Madeni **ham** satmak ile işleyip ürün olarak satmak arasında büyük değer farkı vardır. **Tedarik zinciri** tek ülkeye bağlıysa savaş ya da kısıtlama üretimi durdurabilir; geri dönüşüm bu riski azaltır.","q":[{"soru":"Elektrikli araç üretimi neden lityumu kritik hâle getirir?","cozum":"Bataryaların temel ham maddesidir, talep hızla artar; üretim ve işleme az sayıda ülkede yoğunlaştığı için tedarik riski yüksektir."}],"s":["Kritiklik, önem ile tedarik riskinin birleşimidir."],"g":[{"h":"Stratejik ve Kritik Maden","s":"karsi | Kavramları ayır | Stratejik maden / Kritik maden ; Ölçüt: savunma ve ekonomi için vazgeçilmez / tedarik riski yüksek, ekonomik önemi büyük ; Örnek: bor, petrol / nadir toprak elementleri, lityum"},{"h":"Stratejik ve Kritik Maden","s":"harita | Madenlere örnek iller | tr ; Bor: Balıkesir, Eskişehir, Kütahya ; Krom: Elazığ, Muğla ; Linyit: Kahramanmaraş, Manisa ; Demir: Sivas, Malatya"}]},{"c":"11/cografya","u":"u5","o":"k4","m":"## Sanayi Türleri ve Yer Seçimi\n**Organize sanayi bölgesi (OSB)**, altyapısı hazır, arıtması ortak alanlardır; sanayiyi konuttan ve tarım toprağından ayırır. **Endüstri 4.0**, makinelerin birbirleriyle veri paylaştığı üretimdir.\n**Enerji yönetimi**, kaynak çeşitliliği, verimlilik ve depolamayı birlikte planlamaktır. Türkiye'nin boru hatlarının üzerinde olması ona **koridor** rolü kazandırır; bu rol tek başına enerji bağımsızlığı demek değildir.","q":[{"soru":"Şeker fabrikalarının pancar tarlalarına yakın kurulmasının nedeni nedir?","cozum":"Pancar ağır ve çabuk bozulan bir üründür, işlendiğinde büyük ağırlık kaybeder. Taşıma maliyetini ve şeker kaybını azaltmak için ham maddeye yakınlık seçilir."}],"s":["Ağırlık kaybeden ham madde fabrikayı kendine çeker."],"g":[{"h":"Sanayi Türleri ve Yer Seçimi","s":"agac | Sanayi kuruluşu neye göre yer seçer? | Yer seçimi ; Ham maddeye yakın: şeker, çimento, demir çelik ; Pazara yakın: ekmek, mobilya ; Enerjiye yakın: alüminyum ; Ulaşıma yakın: petrokimya, otomotiv"},{"h":"Sanayi Türleri ve Yer Seçimi","s":"karsi | Enerji kaynakları | Yenilenebilir / Yenilenemez ; Örnek: güneş, rüzgâr, jeotermal, hidrolik / kömür, petrol, doğal gaz, uranyum ; Üstünlük: tükenmez, salımı düşük / kesintisiz üretim, yüksek enerji yoğunluğu ; Sınır: hava koşuluna bağlı olabilir / tükenir, salım ya da atık bırakır"}]},{"c":"11/cografya","u":"u6","o":"k1","m":"## Dokuz Sınırın Neresindeyiz?\nOzon örneği umut vericidir: Montreal Protokolü (1987) sonrasında inceltici gazlar azaltıldı ve ozon tabakası toparlanma eğilimine girdi. Yani sınırlar **uluslararası iş birliğiyle** geri çekilebilir. Sınırlar birbirini etkiler: orman kaybı hem arazi hem iklim hem de biyoçeşitlilik sınırını zorlar.","q":[{"soru":"Aşırı gübre kullanımı hangi sınırı nasıl zorlar?","cozum":"Azot ve fosfor akışını artırır. Sulara karışan besin maddeleri alg patlamasına, ardından oksijensizliğe (ötrofikasyon) yol açar."}],"s":["Montreal Protokolü, küresel iş birliğinin işe yaradığını gösterir."],"g":[{"h":"Dokuz Sınırın Neresindeyiz?","s":"agac | Gezegen sınırları | Gezegen sınırları ; Aşıldığı değerlendirilenler: iklim değişikliği, biyosfer bütünlüğü, arazi sistemi, tatlı su, azot ve fosfor, yeni varlıklar (plastik ve kimyasallar), okyanus asitlenmesi (2025 değerlendirmesi) ; Güvenli bölgede: ozon tabakası, aerosol yükü"}]},{"c":"11/cografya","u":"u6","o":"k2","m":"## Azaltım ve Uyum\n**Hava durumu** birkaç günü, **iklim** en az 30 yıllık ortalamayı anlatır; soğuk bir hafta iklim değişikliğini çürütmez.","q":[{"soru":"Şehirde yeşil çatı yapmak azaltım mı, uyum mu?","cozum":"İkisi de: bitkiler karbon tutar ve soğutma enerjisini azaltır (azaltım); yağmur suyunu tutup sıcak dalgasının etkisini hafifletir (uyum)."}],"s":["Azaltım nedene, uyum sonuca yöneliktir."],"g":[{"h":"Azaltım ve Uyum","s":"karsi | İki strateji | Azaltım / Uyum ; Amaç: nedeni küçültmek / etkisine hazırlanmak ; Örnek: yenilenebilir enerji, ağaçlandırma / kuraklığa dayanıklı tohum, taşkın seti"},{"h":"Azaltım ve Uyum","s":"zaman | Anlaşmalar | 1992: BM İklim Değişikliği Çerçeve Sözleşmesi ; 1997: Kyoto Protokolü ; 2015: Paris Anlaşması ; 2021: Türkiye Paris Anlaşması'na taraf oldu"},{"h":"Azaltım ve Uyum","s":"dongu | Buz–albedo geri beslemesi | Sıcaklık artar > Buz erir > Koyu yüzey açığa çıkar > Daha çok ışık soğurulur"}]},{"c":"11/cografya","u":"u6","o":"k3","m":"## Kişi Başına Su\nTürkiye'de kişi başına düşen yıllık kullanılabilir su yaklaşık 1300 m³ dolayındadır: ülke **su stresi** yaşayan grupta yer alır, \"su zengini\" değildir.\nSuyun en büyük bölümü tarımda kullanıldığı için en büyük tasarruf da sulama yöntemini değiştirmekten gelir.","q":[{"soru":"80 milyon nüfuslu, yılda 112 milyar m³ kullanılabilir suyu olan ülkede kişi başına su kaçtır ve hangi gruptadır?","cozum":"$112\\cdot10^9:80\\cdot10^6=1400$ m³. 1000–1700 aralığında olduğundan su stresi vardır."}],"s":["Kişi başına 1700 m³ altı su stresi, 1000 altı kıtlıktır."],"g":[{"h":"Kişi Başına Su","s":"dogru | Falkenmark: kişi başına yıllık su (m³) | 0..2500 ; (0, 500) mutlak kıtlık ; (500, 1000) kıtlık ; (1000, 1700) su stresi ; (1700, 2500) yeterli"},{"h":"Kişi Başına Su","s":"cubuk | Yaklaşık su ayak izi (litre) | 1 fincan kahve=130 ; 1 kg buğday=1800 ; 1 pamuklu tişört=2500 ; 1 kg sığır eti=15400"}]},{"c":"11/cografya","u":"u7","o":"k1","m":"## Hinterlandı Haritada Görmek\n**Kültürel hinterland**; dil, din, tarih, mimari ve göç bağlarıyla etkileşimin sürdüğü alandır, siyasi sınırla ilgisi yoktur. Dil birliği Türk dünyasında, ortak mimari miras (köprü, cami, han) Balkanlar'da öne çıkar.","q":[{"soru":"Mostar Köprüsü'nün onarımına katkı neden kültürel diplomasi sayılır?","cozum":"Ortak mirası koruyarak iki toplum arasında güven ve görünürlük oluşturur; siyasi ya da askerî güç yerine kültür üzerinden ilişki kurar."}],"s":["Hinterland siyasi değil, kültürel etki alanıdır."],"g":[{"h":"Hinterlandı Haritada Görmek","s":"harita | Kültürel bağlardan örnekler | dunya ; Türk dünyası: Azerbaycan, Kazakistan, Özbekistan, Türkmenistan, Kırgızistan ; Balkanlar: Bosna-Hersek, Arnavutluk, Bulgaristan ; Orta Doğu ve Kuzey Afrika: Irak, Suriye, Mısır, Libya"},{"h":"Hinterlandı Haritada Görmek","s":"agac | Bağı sürdüren kurumlar | Kültürel diplomasi ; Eğitim ve dil: Yunus Emre Enstitüsü, Türkiye Bursları ; Kalkınma: TİKA ; Kültür: TÜRKSOY ; Topluluklar: YTB"}]},{"c":"11/cografya","u":"u7","o":"k2","m":"## Ülkeleri Karşılaştırmak\nKaynak zenginliği tek başına kalkınma getirmez; Hollanda küçük yüz ölçümüne karşın tarım ihracatında dünyanın önde gelen ülkelerindendir. Belirleyici olan **teknoloji, eğitim ve ulaşım** bağlantısıdır.","s":["Kalkınmayı kaynağın varlığından çok nasıl işlendiği belirler."],"g":[{"h":"Ülkeleri Karşılaştırmak","s":"harita | Ünitedeki örnek ülkeler | dunya ; Tarım: Hollanda ; Sanayi: Almanya, Mısır ; Madencilik: Avustralya ; Enerji: Rusya, Suudi Arabistan"},{"h":"Ülkeleri Karşılaştırmak","s":"karsi | Güçlü yön ve kırılganlık | Güçlü yön / Kırılganlık ; Hollanda: sera, teknoloji, liman / sınırlı arazi, azot kirliliği ; Almanya: nitelikli iş gücü, ihracat / ithal enerjiye bağımlılık ; Avustralya: zengin maden / pazara uzaklık, ham madde fiyatı ; Suudi Arabistan: ucuz petrol / tek ürüne bağımlılık, su azlığı"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
