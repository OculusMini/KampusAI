/* =========================================================
   12. Sınıf T.C. İnkılap Tarihi ve Atatürkçülük — konu anlatım notları
   Kaynak: kullanıcının verdiği "İnkılap Tarihi 12 Detaylı Konu Anlatım Notları" (6 ünite).
   Kaynak notlar yalnızca ünite başlıklarını ve kazanımları içerdiği için her ünite ders kitabı düzeyinde genişletildi (ilkelerin uygulamaları, inkılap kronolojisi, Lozan'dan kalan sorunlar tablosu, II. Dünya Savaşı ve Soğuk Savaş dönemi). 21. yüzyıl bölümü 2026 ortasına kadarki gelişmeleri kapsar; güncel dış politika konuları tarafsız biçimde özetlenmiştir.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["12/inkilap"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Atatürkçülük ve Atatürk İlkeleri",
   "en": "Unit 1: Kemalism and Atatürk's Principles"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Atatürkçülük ve temel ilkeler: Cumhuriyetçilik, Milliyetçilik, Halkçılık",
     "en": "Kemalism; republicanism, nationalism, populism"
    },
    "content": {
     "anlatim": "# Atatürkçülük\n\nTürk milletinin **tam bağımsızlığını**, refahını, devletin millet egemenliğine dayanmasını, aklın ve bilimin rehberliğinde **çağdaş uygarlık seviyesinin üstüne** çıkarılmasını amaçlayan; devlet hayatına, fikir hayatına, ekonomik ve toplumsal hayata ilişkin **temel fikirler bütünü**.\n\n**Kaynakları:** Türk milletinin tarihî ve kültürel değerleri, Atatürk'ün kişiliği ve deneyimleri, **akıl ve bilim**, dönemin dünya gelişmeleri.\n**Temel ilkeler (altı ok):** 1937'de Anayasa'ya girdi.\n\n# Cumhuriyetçilik\n\n- Devlet yönetiminde **millet egemenliği**; yöneticilerin seçimle belirlenmesi.\n- \"**Egemenlik kayıtsız şartsız milletindir.**\"\n- Uygulamalar: TBMM'nin açılışı (1920), saltanatın kaldırılması (1922), **Cumhuriyet'in ilanı (29 Ekim 1923)**, halifeliğin kaldırılması (1924), çok partili hayat denemeleri.\n- Bağlantılı olduğu ilkeler: halkçılık, laiklik, milliyetçilik.\n\n# Milliyetçilik\n\n- **Birleştirici, bütünleştirici**, ırkçılığa ve bölücülüğe karşı; **dil, kültür, tarih birliği** ve ortak ülkü temelinde.\n- \"Ne mutlu Türk'üm diyene!\" — Türkiye Cumhuriyeti'ni kuran Türk halkı **millettir**.\n- Saldırgan ve yayılmacı değil; **barışçı**, insanlığın bir parçası olma bilinciyle.\n- Uygulamalar: **Türk Tarih Kurumu** (1931), **Türk Dil Kurumu** (1932), soyadı kanunu, kapitülasyonların kaldırılması, millî ekonomi, Hatay'ın katılımı.\n\n# Halkçılık\n\n- Toplumda **sınıf ayrıcalıklarının reddi**; kanun önünde eşitlik; devletin halkın yararına çalışması.\n- \"Türkiye Cumhuriyeti halkı **sınıflardan oluşmuş değil**, meslek gruplarından oluşmuş bir toplumdur.\"\n- Uygulamalar: Aşar vergisinin kaldırılması (1925), unvan ve lakapların kaldırılması (1934), **kadınlara seçme-seçilme hakkı** (1930, 1934), **Medeni Kanun** (1926), Halkevleri (1932), Millet Mektepleri.",
     "ornekler": [
      {
       "soru": "Aşar vergisinin kaldırılması hangi ilkelerle ilişkilendirilebilir?",
       "cozum": "**Halkçılık** (nüfusun büyük çoğunluğu olan köylünün yükünü hafifletme) ve **devletçilik** (ekonomide devletin halk yararına düzenleme yapması)."
      }
     ],
     "ozet": [
      "Atatürkçülük: tam bağımsızlık, millet egemenliği, çağdaşlaşma.",
      "Cumhuriyetçilik: egemenlik milletin; milliyetçilik: birleştirici, kültür temelli.",
      "Halkçılık: sınıf ayrıcalığına karşı, kanun önünde eşitlik."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Devletçilik, Laiklik, İnkılapçılık ve bütünleyici ilkeler",
     "en": "Statism, secularism, revolutionism and complementary principles"
    },
    "content": {
     "anlatim": "# Devletçilik\n\n- Özel girişimin yetersiz kaldığı alanlarda **devletin ekonomiye yatırımcı olarak girmesi**; özel teşebbüsü dışlamayan karma ekonomi.\n- 1929 **Dünya Ekonomik Bunalımı** ve özel sermaye yetersizliği nedeniyle 1930'larda ağırlık kazandı.\n- Uygulamalar: **Sümerbank** (1933), **Etibank** (1935), **I. Beş Yıllık Sanayi Planı** (1934), Kayseri ve Nazilli bez fabrikaları, Karabük Demir-Çelik (1937 temeli), demir yollarının millîleştirilmesi.\n\n# Laiklik\n\n- **Din ve devlet işlerinin ayrılması**; devletin tüm inançlara **eşit mesafede** olması, **din ve vicdan özgürlüğü**; hukuk düzeninin akıl ve bilime dayanması.\n- Uygulamalar: Saltanat (1922) ve **halifeliğin kaldırılması** (1924), **Tevhid-i Tedrisat** (1924), Şeriye ve Evkaf Vekâleti'nin kaldırılıp **Diyanet İşleri Başkanlığı**'nın kurulması (1924), tekke ve zaviyelerin kapatılması (1925), **Medeni Kanun** (1926), \"Devletin dini İslam'dır\" ibaresinin Anayasa'dan çıkarılması (1928), **laikliğin Anayasa'ya girmesi** (1937).\n\n# İnkılapçılık\n\n- Yapılan inkılapları **korumak** ve çağın gereklerine göre **ileri götürmek**; durağanlığa karşı akılcı ve bilimsel gelişme.\n- Atatürk ilkelerinin **dinamizmini** sağlar; diğer ilkeleri koruyan ilkedir.\n\n# Bütünleyici İlkeler\n\n**Millî egemenlik, millî bağımsızlık, millî birlik ve beraberlik, yurtta sulh cihanda sulh, çağdaşlaşma, bilimsellik ve akılcılık, insan ve insanlık sevgisi**.\n\n> İlkeler birbirini **tamamlar** ve bir bütün olarak ele alınmalıdır; ortak hedef Türk milletinin **çağdaşlaşmasıdır**.",
     "ornekler": [
      {
       "soru": "Tevhid-i Tedrisat Kanunu hangi ilkelerle doğrudan ilişkilidir?",
       "cozum": "**Laiklik** (eğitimin dinî kurumlardan ayrılıp devlet denetimine alınması), **milliyetçilik** ve **halkçılık** (millî ve tek tip eğitim), **inkılapçılık** (eğitimde çağdaşlaşma)."
      }
     ],
     "ozet": [
      "Devletçilik: 1929 bunalımı, Sümerbank, Etibank, I. Beş Yıllık Plan.",
      "Laiklik: halifeliğin kaldırılması, Tevhid-i Tedrisat, 1937 Anayasa.",
      "İnkılapçılık ilkeleri korur ve geliştirir; bütünleyici ilkeler."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Türk İnkılabı",
   "en": "Unit 2: The Turkish Revolution"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Siyasi, hukuki, eğitim-kültür, toplumsal ve ekonomik inkılaplar",
     "en": "Political, legal, educational, social and economic reforms"
    },
    "content": {
     "anlatim": "# İnkılap Kavramı ve Niteliği\n\n**İnkılap:** Bir toplumun yönetim, hukuk, eğitim ve sosyal yapısında köklü ve kalıcı değişim. Türk İnkılabı **akılcı, millî, halkçı, çağdaş** ve **bağımsızlıkçı**dır; dış baskıyla değil **millet iradesiyle** gerçekleşmiştir.\n\n# Siyasi Alan\n\n| İnkılap | Tarih |\n|---|---|\n| TBMM'nin açılması | 23 Nisan 1920 |\n| Saltanatın kaldırılması | 1 Kasım 1922 |\n| Ankara'nın başkent olması | 13 Ekim 1923 |\n| **Cumhuriyet'in ilanı** | 29 Ekim 1923 |\n| **Halifeliğin kaldırılması** | 3 Mart 1924 |\n| 1924 Anayasası | 20 Nisan 1924 |\n| Çok partili hayat denemeleri | Terakkiperver Cumhuriyet Fırkası (1924), Serbest Cumhuriyet Fırkası (1930) |\n\n# Hukuk Alanında\n\n**Türk Medeni Kanunu (17 Şubat 1926)** — İsviçre'den uyarlandı: **tek eşlilik**, resmî nikâh, kadın-erkek eşitliği (miras, boşanma, tanıklık). Ayrıca Ceza, Borçlar, Ticaret kanunları; **hukuk birliği** sağlandı.\n\n# Eğitim ve Kültür\n\n- **Tevhid-i Tedrisat** (1924), **Harf İnkılabı** (1 Kasım 1928) ve **Millet Mektepleri**.\n- **Türk Tarih Kurumu** (1931), **Türk Dil Kurumu** (1932), **Üniversite Reformu** (1933 — Darülfünun yerine İstanbul Üniversitesi), Ankara'da Hukuk Mektebi, DTCF (1936).\n- Halkevleri (1932), konservatuvar, güzel sanatlar.\n\n# Toplumsal Hayat\n\nŞapka Kanunu (1925), **tekke ve zaviyelerin kapatılması** (1925), **uluslararası takvim, saat ve ölçüler** (1925–1931), **Soyadı Kanunu** (1934), lakap ve unvanların kaldırılması (1934), **kadın hakları**: belediye seçimleri (1930), muhtarlık (1933), **milletvekili seçme-seçilme** (5 Aralık 1934), hafta tatilinin pazar günü olması (1935).\n\n# Ekonomi\n\n**İzmir İktisat Kongresi** (1923), **Aşar vergisinin kaldırılması** (1925), **Kabotaj Kanunu** (1926), **Teşvik-i Sanayi Kanunu** (1927), **Türkiye Cumhuriyet Merkez Bankası** (1930), Türkiye İş Bankası (1924), **I. Beş Yıllık Sanayi Planı** (1934).\n\n# Dirençler\n\nŞeyh Said İsyanı (1925), Menemen Olayı (1930) gibi karşı tepkiler; **Takrir-i Sükûn Kanunu** ve İstiklal Mahkemeleriyle karşılık verildi.",
     "ornekler": [
      {
       "soru": "Medeni Kanun'un toplumsal hayata etkileri nelerdir?",
       "cozum": "**Kadın-erkek eşitliği** (miras, boşanma, tanıklık), **tek eşlilik** ve resmî nikâh zorunluluğu getirdi; aile yapısını çağdaş hukuka dayandırdı ve **hukuk birliğini** sağladı."
      }
     ],
     "ozet": [
      "Siyasi: saltanat 1922, Cumhuriyet 1923, halifelik 1924.",
      "Hukuk: Medeni Kanun 1926; eğitim: Tevhid-i Tedrisat 1924, Harf İnkılabı 1928.",
      "Kadın hakları 1930–1934; ekonomi: İzmir İktisat Kongresi, Aşar'ın kaldırılması."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Atatürk dönemi ekonomisi: İzmir İktisat Kongresi'nden devletçiliğe",
     "en": "The economy in Atatürk's era: from the İzmir Economic Congress to statism"
    },
    "content": {
     "anlatim": "# Devralınan Ekonomi\n\nSavaşlarla yıkılmış tarım, sermaye ve yetişmiş insan eksikliği; **kapitülasyonların** yarattığı bağımlılık (Lozan'da kaldırıldı); **Osmanlı borçları** (Lozan'da paylaştırıldı, Türkiye'nin payı 1954'te ödenip bitti).\n\n# İzmir İktisat Kongresi (17 Şubat – 4 Mart 1923)\n\n- Çiftçi, tüccar, sanayici ve işçi temsilcileri katıldı; **Misak-ı İktisadi** (ekonomik and) kabul edildi.\n- İlkeler: **yerli malı** kullanımı, **millî sanayinin** kurulması, yabancı sermayeye **millî çıkarlar gözetilerek** izin, tekelciliğe karşı çıkma.\n- Siyasi bağımsızlığın **ekonomik bağımsızlıkla** tamamlanması fikri.\n\n# Liberal Dönem (1923–1929)\n\n- **Türkiye İş Bankası** (1924), **Sanayi ve Maadin Bankası** (1925), **Teşvik-i Sanayi Kanunu** (1927).\n- **Aşar vergisinin kaldırılması** (1925): Köylü üzerindeki ağır yük kalktı.\n- **Kabotaj Kanunu** (1 Temmuz 1926): Türk karasularında taşımacılık hakkı **Türk gemilerine** verildi (Denizcilik ve Kabotaj Bayramı).\n\n# Devletçilik Dönemi (1930–1939)\n\n**1929 Dünya Ekonomik Bunalımı** ve özel sermayenin yetersizliği nedeniyle devlet ekonomiye **doğrudan** girdi.\n- **Merkez Bankası** (1930), **Sümerbank** ve **Etibank** (1933, 1935).\n- **I. Beş Yıllık Sanayi Planı** (1934): Kayseri ve Nazilli bez fabrikaları, Paşabahçe şişe, Karabük demir–çelik (1939'da temeli).\n- Demiryolu yapımı ve yabancı şirketlerin elindeki demiryollarının **millîleştirilmesi** (\"Demir ağlarla ördük anayurdu\").",
     "ornekler": [
      {
       "soru": "Kabotaj Kanunu'nun ekonomik ve siyasi önemi nedir?",
       "cozum": "Lozan'da kaldırılan kapitülasyonların bir kalıntısı olan yabancı gemilerin Türk limanları arasında taşımacılık hakkı sona erdi; **ekonomik bağımsızlık** pekişti ve Türk denizciliği gelişti."
      },
      {
       "soru": "Türkiye'nin 1930'larda devletçilik politikasına geçmesinin iki temel nedeni nedir?",
       "cozum": "**1929 Dünya Ekonomik Bunalımı** ve **özel sektörün sermaye ve tecrübe yetersizliği** nedeniyle beklenen sanayileşmenin gerçekleşmemesi."
      }
     ],
     "ozet": [
      "İzmir İktisat Kongresi (1923): Misak-ı İktisadi, yerli malı, millî sanayi.",
      "Aşar kaldırıldı (1925); Kabotaj Kanunu (1926).",
      "1929 bunalımı → devletçilik; Sümerbank, Etibank, I. Beş Yıllık Plan (1934)."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Atatürk Dönemi Türk Dış Politikası (1923–1938)",
   "en": "Unit 3: Turkish Foreign Policy in Atatürk's Era"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Lozan'dan kalan sorunlar ve barışçı dış politika",
     "en": "Issues left from Lausanne and peaceful foreign policy"
    },
    "content": {
     "anlatim": "# İlkeler\n\n\"**Yurtta sulh, cihanda sulh.**\" Gerçekçi, **barışçı**, dengeli, tam bağımsızlıkçı, uluslararası hukuka dayalı dış politika; antlaşmalara bağlılık, statükonun korunması.\n\n# Lozan'dan Kalan Sorunlar\n\n| Sorun | Çözüm |\n|---|---|\n| **Nüfus mübadelesi** (Türk–Yunan) | 1923 sözleşmesi; \"**etabli**\" (yerleşik) anlaşmazlığı **1930 Ankara Antlaşması** ile çözüldü |\n| **Yabancı okullar** | Türk kanunlarına bağlandı; Türkçe, tarih ve coğrafya derslerinin Türk öğretmenlerce okutulması |\n| **Osmanlı borçları** | Paris'te 1928 anlaşmasıyla taksitlendirildi; ilk taksit 1929 |\n| **Musul sorunu** | Milletler Cemiyeti kararı; **1926 Ankara Antlaşması** ile Musul **Irak'a (İngiliz mandası)** bırakıldı; petrol gelirinin %10'u 25 yıl Türkiye'ye |\n| **Boğazlar** | **Montrö Boğazlar Sözleşmesi (1936)** — Boğazlar üzerinde tam **Türk egemenliği** |\n| **Hatay** | 1938 Hatay Devleti; **1939**'da Türkiye'ye katıldı (Atatürk'ün vefatından sonra) |\n\n# Bölgesel İş Birlikleri\n\n- **Milletler Cemiyeti**'ne üyelik (1932).\n- **Balkan Antantı (1934):** Türkiye, Yunanistan, Romanya, Yugoslavya — İtalya'nın yayılmacılığına karşı Balkan sınırlarının korunması.\n- **Sadabat Paktı (1937):** Türkiye, İran, Irak, Afganistan — doğu sınırlarının güvenliği.\n- SSCB ile dostluk ve tarafsızlık antlaşması (1925).",
     "ornekler": [
      {
       "soru": "Montrö Boğazlar Sözleşmesi Lozan'a göre Türkiye'ye ne kazandırdı?",
       "cozum": "Lozan'da Boğazlar uluslararası bir komisyonun denetiminde ve **askerden arındırılmıştı**. Montrö ile komisyon kaldırıldı, Türkiye Boğazları **silahlandırma** ve geçişleri **denetleme** hakkını kazanarak tam egemenlik sağladı."
      }
     ],
     "ozet": [
      "Yurtta sulh, cihanda sulh.",
      "Lozan sorunları: mübadele, Musul (1926), borçlar, yabancı okullar.",
      "Balkan Antantı 1934, Sadabat 1937, Montrö 1936, Hatay 1939."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Montrö, Balkan Antantı, Sadabat Paktı ve Hatay'ın anavatana katılması",
     "en": "Montreux, the Balkan Pact, the Saadabad Pact and Hatay joining the homeland"
    },
    "content": {
     "anlatim": "# Dönemin Ortamı\n\n1930'larda **İtalya** (Akdeniz'de yayılmacılık) ve **Almanya**'nın saldırgan politikaları; Türkiye **güvenlik ve bölgesel işbirliği** arar. Türkiye **Milletler Cemiyeti**'ne **1932**'de katıldı.\n\n# Balkan Antantı (9 Şubat 1934)\n\n**Türkiye, Yunanistan, Romanya, Yugoslavya** → Balkan sınırlarının korunması, İtalya'ya karşı ortak güvenlik. (Bulgaristan ve Arnavutluk katılmadı.)\n\n# Montrö Boğazlar Sözleşmesi (20 Temmuz 1936)\n\n- Lozan'da Boğazlar **uluslararası komisyona** bırakılmış, kıyılar silahsızlandırılmıştı.\n- Montrö ile **komisyon kaldırıldı**, Boğazların yönetimi ve güvenliği **Türkiye'ye** geçti; kıyılar **silahlandırılabildi**.\n- Barışta ticaret gemileri serbest; savaş gemilerine **tonaj ve süre sınırlaması**; Türkiye savaşta ya da savaş tehdidinde Boğazları **istediği gibi** kapatabilir.\n- **Lozan'ın eksik kalan maddelerinden biri barışçı yolla** düzeltildi.\n\n# Sadabat Paktı (8 Temmuz 1937)\n\n**Türkiye, İran, Irak, Afganistan** → doğu sınırlarının güvenliği, saldırmazlık, iç işlerine karışmama.\n\n# Hatay Meselesi\n\n- 1921 **Ankara Antlaşması** ile Fransa'ya bırakılan İskenderun Sancağı'na özel yönetim tanınmıştı.\n- Fransa'nın Suriye'den çekilme kararı (1936) → Atatürk meseleyi **Milletler Cemiyeti**'ne taşıdı.\n- **1937:** Hatay iç işlerinde bağımsız, dış işlerinde Suriye'ye bağlı → **1938 Hatay Devleti** (cumhurbaşkanı Tayfur Sökmen) → **29 Haziran 1939** Hatay Meclisi kararıyla **Türkiye'ye katıldı**.\n- Misak-ı Millî sınırları içinde olup Atatürk döneminde başlayan son mesele; Atatürk'ün vefatından sonra tamamlandı.",
     "ornekler": [
      {
       "soru": "Montrö Boğazlar Sözleşmesi'nin Lozan Antlaşması'ndaki hangi düzenlemeyi değiştirdiğini açıklayınız.",
       "cozum": "Lozan'da Boğazlar **uluslararası bir komisyona** bırakılmış ve kıyılar **silahsızlandırılmıştı**. Montrö ile komisyon kaldırıldı, Boğazlar üzerinde **tam Türk egemenliği** sağlandı ve kıyılar silahlandırılabildi."
      },
      {
       "soru": "Balkan Antantı ve Sadabat Paktı'nın ortak amacı nedir?",
       "cozum": "Türkiye'nin **batı (Balkan)** ve **doğu** sınırlarını güvence altına almak; bölgesel barış ve işbirliğiyle **saldırgan devletlere** karşı güvenlik sağlamak."
      }
     ],
     "ozet": [
      "Türkiye 1932'de Milletler Cemiyeti'ne katıldı.",
      "Balkan Antantı 1934, Montrö 1936, Sadabat 1937.",
      "Hatay: 1938 Hatay Devleti, 29 Haziran 1939 anavatana katılım."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: İkinci Dünya Savaşı ve Türkiye",
   "en": "Unit 4: World War II and Türkiye"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "II. Dünya Savaşı'nda Türkiye ve savaş sonrası çok partili hayat",
     "en": "Türkiye in WWII and post-war multi-party politics"
    },
    "content": {
     "anlatim": "# Savaşın Nedenleri ve Seyri (1939–1945)\n\n- I. Dünya Savaşı sonrası antlaşmaların yarattığı memnuniyetsizlik, **1929 ekonomik bunalımı**, totaliter rejimlerin (Almanya, İtalya, Japonya) yayılmacılığı, Milletler Cemiyeti'nin etkisizliği.\n- **Almanya'nın Polonya'yı işgali (1 Eylül 1939)** ile başladı. **Mihver** (Almanya, İtalya, Japonya) – **Müttefikler** (İngiltere, Fransa, SSCB, ABD).\n- Japonya'ya atılan **atom bombaları** (Ağustos 1945) ile sona erdi; **Birleşmiş Milletler** kuruldu (1945).\n\n# Türkiye'nin Politikası — İsmet İnönü Dönemi\n\n- **Aktif tarafsızlık ve denge politikası:** Ülkeyi savaşın dışında tutmak.\n- **İngiltere–Fransa–Türkiye Üçlü İttifakı** (1939) ve **Almanya ile saldırmazlık paktı** (1941).\n- Müttefiklerin baskısı: **Adana Görüşmesi** (1943), **Kahire Konferansı** (1943).\n- **23 Şubat 1945**'te Almanya ve Japonya'ya **sembolik** savaş ilanı → BM kurucu konferansına katılım.\n\n# Savaşın Türkiye'ye Etkileri\n\n- Ordu seferber edildi; savunma harcamaları arttı.\n- **Millî Korunma Kanunu** (1940), **ekmek karnesi**, karaborsa ve enflasyon.\n- **Varlık Vergisi** (1942): Savaş zenginlerinden olağanüstü vergi; uygulamada özellikle gayrimüslimlere yüksek vergi biçilmesi nedeniyle eleştirilmiştir.\n- **Toprak Mahsulleri Vergisi** (1943).\n- Köy Enstitüleri (1940), Tercüme Bürosu gibi eğitim-kültür atılımları.\n\n# Savaş Sonrası Çok Partili Hayat\n\n- Demokratik ülkelerin zaferi ve BM'ye katılım iç siyaseti etkiledi.\n- **Dörtlü Takrir** (1945) → **Demokrat Parti** kuruldu (7 Ocak 1946).\n- **1946 seçimleri** (açık oy, gizli tasnif) — CHP kazandı.\n- **14 Mayıs 1950 seçimleri** — **Demokrat Parti iktidara geldi**; Adnan Menderes başbakan, Celâl Bayar cumhurbaşkanı → demokratik bir iktidar değişimi.",
     "ornekler": [
      {
       "soru": "Türkiye'nin 1945'te Almanya'ya savaş ilan etmesinin nedeni nedir?",
       "cozum": "Yalta Konferansı'nda **1 Mart 1945'e kadar Mihver'e savaş ilan eden** devletlerin Birleşmiş Milletler kurucu konferansına katılabileceği kararlaştırılmıştı. Türkiye **savaş sonrası düzende yer almak** için sembolik olarak savaş ilan etti."
      }
     ],
     "ozet": [
      "Türkiye: aktif tarafsızlık ve denge politikası.",
      "Etkiler: Millî Korunma Kanunu, karne, Varlık Vergisi.",
      "Çok partili hayat: DP 1946; 1950'de iktidar değişimi."
     ]
    }
   },
   {
    "id": "k2",
    "code": "4.2",
    "title": {
     "tr": "Demokrat Parti dönemi (1950–1960)",
     "en": "The Democrat Party era (1950–1960)"
    },
    "content": {
     "anlatim": "# Çok Partili Hayata Geçiş\n\n- **1945:** Nuri Demirağ'ın **Millî Kalkınma Partisi** (ilk başarılı muhalefet partisi denemesi).\n- **7 Ocak 1946:** **Demokrat Parti** (Celal Bayar, Adnan Menderes, Fuat Köprülü, Refik Koraltan — **Dörtlü Takrir**).\n- **1946 seçimleri:** **açık oy – gizli tasnif** → CHP kazandı.\n- **1950 seçimleri:** **gizli oy – açık tasnif** ile yapıldı; **14 Mayıs 1950**'de DP iktidara geldi; Celal Bayar cumhurbaşkanı, Adnan Menderes başbakan oldu.\n\n# İç Politika\n\n- **Ezanın yeniden Arapça okunmasına** izin (1950).\n- Tarımda **makineleşme** (Marshall yardımlarıyla traktör), karayolu yapımı, köyden kente **göç** ve **gecekondulaşma**.\n- 1954'ten sonra enflasyon, dış borç, döviz sıkıntısı; muhalefete yönelik kısıtlamalar (**Tahkikat Komisyonu**, basına baskı) gerginliği artırdı.\n- **27 Mayıs 1960 askerî darbesi:** DP iktidarı devrildi; **Yassıada** yargılamaları sonunda Menderes, Zorlu ve Polatkan idam edildi.\n\n# Dış Politika\n\n- **Kore Savaşı'na asker gönderilmesi** (1950) → **NATO üyeliği** (18 Şubat **1952**).\n- **Balkan Paktı** (1953–54: Türkiye, Yunanistan, Yugoslavya), **Bağdat Paktı** (1955; Irak çekilince **CENTO**).\n- Batı bloğuyla yakın ilişki; ABD ile ikili anlaşmalar.",
     "ornekler": [
      {
       "soru": "1946 ve 1950 seçimlerinin yapılış biçimi arasındaki fark nedir?",
       "cozum": "1946: **açık oy, gizli tasnif** (oylar açık verilip gizli sayıldı) — demokratik bulunmadı. 1950: **gizli oy, açık tasnif** → daha adil seçim; DP iktidara geldi."
      },
      {
       "soru": "Türkiye'nin NATO'ya girişini kolaylaştıran gelişme nedir?",
       "cozum": "**Kore Savaşı**'na (1950) BM kuvvetleri içinde asker göndermesi; Türkiye **1952**'de NATO üyesi oldu."
      }
     ],
     "ozet": [
      "DP 1946'da kuruldu; 14 Mayıs 1950'de iktidar.",
      "Kore Savaşı → NATO (1952); Bağdat Paktı (1955).",
      "27 Mayıs 1960 darbesi; Yassıada yargılamaları."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Ünite: Soğuk Savaş Dönemi ve Türkiye",
   "en": "Unit 5: The Cold War and Türkiye"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Soğuk Savaş'ın başlaması, NATO ve Kıbrıs meselesi",
     "en": "Start of the Cold War, NATO and the Cyprus issue"
    },
    "content": {
     "anlatim": "# Soğuk Savaş\n\nII. Dünya Savaşı sonrası **ABD liderliğindeki Batı Bloku** ile **SSCB liderliğindeki Doğu Bloku** arasındaki, doğrudan sıcak savaşa dönüşmeyen siyasi, ideolojik, ekonomik ve askerî rekabet (1947–1991).\n\n# Türkiye'nin Batı Blokuna Yönelişi\n\n- SSCB'nin **Boğazlar'da üs** ve **Kars-Ardahan** talepleri (1945) Türkiye'yi Batı'ya yöneltti.\n- **Truman Doktrini** (1947): Türkiye ve Yunanistan'a askerî ve ekonomik yardım.\n- **Marshall Planı** (1948): Avrupa'nın ekonomik kalkınması; Türkiye'ye tarım makineleri ve kara yolu yatırımları.\n- **Avrupa Konseyi** üyeliği (1949).\n- **Kore Savaşı** (1950–1953): BM kararıyla Türk tugayı gönderildi (Kunuri, Taegu).\n- **NATO** üyeliği: **18 Şubat 1952**.\n- **Balkan Paktı** (1953–54), **Bağdat Paktı** (1955) → CENTO.\n\n# Kıbrıs Meselesi\n\n- 1878'den beri İngiliz yönetiminde; Rumların **Enosis** (Yunanistan'a bağlanma) amacı ve EOKA saldırıları.\n- **Zürih ve Londra Antlaşmaları (1959)** → **Kıbrıs Cumhuriyeti (1960)**: Türkiye, Yunanistan, İngiltere **garantör**.\n- 1963 **Kanlı Noel** ve Türklere yönelik saldırılar; **Johnson Mektubu** (1964) ilişkileri gerdi.\n- Yunanistan destekli darbe sonrası (1974) Türkiye garantörlük hakkına dayanarak **Kıbrıs Barış Harekâtı**'nı başlattı (20 Temmuz 1974).\n- **Kıbrıs Türk Federe Devleti** (1975) → **Kuzey Kıbrıs Türk Cumhuriyeti** (15 Kasım 1983; yalnızca Türkiye tarafından tanınmaktadır).",
     "ornekler": [
      {
       "soru": "SSCB'nin 1945'teki talepleri Türkiye'nin dış politikasını nasıl etkiledi?",
       "cozum": "Boğazlarda üs ve doğu illerinde toprak talepleri Türkiye'yi **güvenlik kaygısıyla** Batı Bloku'na yöneltti; Truman Doktrini, Marshall Planı ve 1952'de **NATO üyeliği** bu yönelimin sonuçlarıdır."
      }
     ],
     "ozet": [
      "Soğuk Savaş: ABD–SSCB rekabeti (1947–1991).",
      "Truman 1947, Marshall 1948, Kore, NATO 1952.",
      "Kıbrıs: 1960 Cumhuriyeti, 1974 Barış Harekâtı, 1983 KKTC."
     ]
    }
   },
   {
    "id": "k2",
    "code": "5.2",
    "title": {
     "tr": "1960–1990 iç ve dış gelişmeler; Avrupa ile ilişkiler",
     "en": "Domestic and foreign developments 1960–1990; relations with Europe"
    },
    "content": {
     "anlatim": "# İç Gelişmeler\n\n| Olay | Sonuç |\n|---|---|\n| **27 Mayıs 1960 askerî darbesi** | DP iktidarı devrildi; **1961 Anayasası** (geniş temel haklar, Anayasa Mahkemesi, iki meclisli parlamento) |\n| Planlı kalkınma dönemi | **Devlet Planlama Teşkilatı** (1960); beş yıllık kalkınma planları |\n| **12 Mart 1971 muhtırası** | Hükümet istifa etti; anayasada değişiklikler |\n| 1970'lerde siyasi istikrarsızlık | Koalisyonlar, ekonomik kriz, toplumsal çatışmalar |\n| **12 Eylül 1980 askerî darbesi** | **1982 Anayasası**; 1983'te sivil yönetime dönüş |\n| **24 Ocak 1980 kararları** | Dışa açık, **serbest piyasa** ekonomisine geçiş; 1980'lerde Turgut Özal dönemi |\n\n# Dış Gelişmeler\n\n- **Johnson Mektubu** (1964) ve Kıbrıs meselesi → **çok yönlü dış politika** arayışı, SSCB ve Bağlantısızlarla ilişkilerin gelişmesi.\n- **Haşhaş krizi**, 1974 sonrası **ABD silah ambargosu** (1975–1978).\n- **Ege sorunları:** Kıta sahanlığı, kara suları, hava sahası, adaların silahlandırılması.\n- **ASALA** terör örgütünün Türk diplomatlarına saldırıları (1970–80'ler).\n- **İran–Irak Savaşı** (1980–1988) ve bölgesel gelişmeler.\n\n# Avrupa ile İlişkiler\n\n- **Ankara Antlaşması** (1963): Avrupa Ekonomik Topluluğu ile **ortaklık**.\n- **Katma Protokol** (1970).\n- **Tam üyelik başvurusu** (1987).\n- **Gümrük Birliği** (1 Ocak 1996).\n- **Helsinki Zirvesi** (1999): adaylık statüsü; **2005**'te katılım müzakereleri başladı.\n\n# Soğuk Savaş'ın Sonu\n\n**Berlin Duvarı'nın yıkılması** (1989), **SSCB'nin dağılması** (1991) → Türkiye için **Türk cumhuriyetleriyle** yeni ilişkiler (bağımsızlıklarını ilk tanıyan ülke Türkiye).",
     "ornekler": [
      {
       "soru": "24 Ocak 1980 kararları Türkiye ekonomisinde nasıl bir dönüşüm başlattı?",
       "cozum": "**İthal ikameci, devlet ağırlıklı** modelden **ihracata dayalı, dışa açık serbest piyasa** ekonomisine geçiş başladı; döviz kuru serbestleşti, ihracat teşvik edildi, özelleştirme gündeme geldi."
      }
     ],
     "ozet": [
      "1960 darbesi ve 1961 Anayasası; 1971 muhtırası; 1980 darbesi ve 1982 Anayasası.",
      "24 Ocak 1980: serbest piyasaya geçiş.",
      "AB yolu: Ankara Antlaşması 1963, Gümrük Birliği 1996, adaylık 1999."
     ]
    }
   },
   {
    "id": "k3",
    "code": "5.3",
    "title": {
     "tr": "1960–1980 askerî müdahaleleri ve anayasalar",
     "en": "Military interventions and constitutions of 1960–1980"
    },
    "content": {
     "anlatim": "# 1961 Anayasası\n\n27 Mayıs sonrası **Kurucu Meclis** hazırladı; **halkoylamasıyla** kabul edilen **ilk** anayasa.\n- **İki meclisli** yapı: Millet Meclisi + **Cumhuriyet Senatosu**.\n- **Anayasa Mahkemesi** kuruldu; **Millî Güvenlik Kurulu** (MGK) anayasaya girdi.\n- Geniş **temel hak ve özgürlükler** (sendika, grev, toplu sözleşme), üniversite ve TRT'ye **özerklik**.\n- **Devlet Planlama Teşkilatı** (1960) → **Beş Yıllık Kalkınma Planları** (1963'ten itibaren).\n\n# 12 Mart 1971 Muhtırası\n\nSiyasi istikrarsızlık, öğrenci olayları ve şiddet ortamında Genelkurmay'ın **muhtıra** vermesiyle **Demirel hükûmeti çekildi**; \"partiler üstü\" hükûmetler kuruldu, anayasada özgürlükleri kısıtlayan değişiklikler yapıldı.\n\n# 12 Eylül 1980 Askerî Darbesi\n\n1970'lerde **sağ–sol çatışmaları**, ekonomik kriz (karaborsa, kuyruklar), **cumhurbaşkanı seçilememesi** (1980'de aylarca) → Kenan Evren başkanlığında **Millî Güvenlik Konseyi** yönetime el koydu; partiler kapatıldı.\n\n# 1982 Anayasası\n\n- **7 Kasım 1982** halkoylamasıyla kabul edildi (hâlen yürürlükte, birçok kez değiştirildi).\n- **Tek meclisli** yapı; **güçlendirilmiş cumhurbaşkanı**, Yükseköğretim Kurulu (**YÖK**), Devlet Güvenlik Mahkemeleri.\n- **1983 seçimleri** → **Turgut Özal** (ANAP) hükûmeti; **24 Ocak 1980 kararları** ile başlayan serbest piyasa ekonomisine geçiş hızlandı.",
     "ornekler": [
      {
       "soru": "1961 Anayasası'nı daha önceki anayasalardan ayıran iki özellik nedir?",
       "cozum": "**Halkoylamasıyla kabul edilen ilk anayasa**dır; **Anayasa Mahkemesi** ve **Cumhuriyet Senatosu** (iki meclisli yapı) gibi kurumlar getirmiş, temel hak ve özgürlükleri genişletmiştir."
      },
      {
       "soru": "24 Ocak 1980 kararlarının amacı nedir?",
       "cozum": "İthal ikamesine dayalı korumacı ekonomiden **dışa açık, serbest piyasa ekonomisine** geçiş; ihracatı teşvik, kur ayarlaması, fiyat serbestisi."
      }
     ],
     "ozet": [
      "1961 Anayasası: halkoylaması, Anayasa Mahkemesi, iki meclis.",
      "12 Mart 1971 muhtırası; 12 Eylül 1980 darbesi.",
      "1982 Anayasası: tek meclis, YÖK; Özal ve serbest piyasa."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "6. Ünite: 21. Yüzyılın Eşiğinde ve 21. Yüzyılda Türkiye",
   "en": "Unit 6: Türkiye in the 21st Century"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "6.1",
    "title": {
     "tr": "Küreselleşme, uluslararası örgütler ve Türkiye'nin konumu",
     "en": "Globalization, international organizations and Türkiye's position"
    },
    "content": {
     "anlatim": "# Küreselleşme\n\nEkonomik, kültürel, siyasi ve teknolojik etkileşimin dünya ölçeğinde yoğunlaşması.\n- **Olumlu:** Ticaretin ve bilgiye erişimin artması, teknolojik gelişme, iletişim.\n- **Olumsuz:** Gelir eşitsizlikleri, kültürel yozlaşma kaygısı, küresel krizlerin hızla yayılması (2008 finans krizi), salgınlar (**COVID-19**, 2020), **iklim değişikliği**.\n- **Bilgi toplumu** ve dijital dönüşüm, **yapay zekâ**, siber güvenlik.\n\n# 1990 Sonrası Bölgesel Gelişmeler\n\n- **Körfez Savaşı** (1990–91), **Yugoslavya'nın dağılması** ve Bosna Savaşı (1992–95), Kosova.\n- **Karabağ** sorunu; **2020**'de Azerbaycan topraklarının önemli bölümünü geri aldı.\n- **11 Eylül 2001** saldırıları ve terörle mücadele; Afganistan ve **Irak** (2003) müdahaleleri.\n- **Arap Baharı** (2010 sonrası), **Suriye iç savaşı** ve Türkiye'ye yönelen büyük **göç**.\n- **Rusya–Ukrayna Savaşı** (2022) ve Karadeniz güvenliği; Türkiye'nin **Montrö**'yü uygulaması ve arabuluculuk girişimleri (Tahıl Koridoru).\n- Doğu Akdeniz ve Ege'de deniz yetki alanları tartışmaları (**Mavi Vatan**).\n\n# Türkiye ve Uluslararası Örgütler\n\n| Örgüt | Türkiye |\n|---|---|\n| **BM** | Kurucu üye (1945) |\n| **NATO** | 1952'den beri üye |\n| **Avrupa Konseyi** | 1949 |\n| **AB** | Aday ülke (1999), Gümrük Birliği |\n| **İİT** (İslam İşbirliği Teşkilatı) | Üye |\n| **Türk Devletleri Teşkilatı** | Kurucu üye (Türk Konseyi 2009 → TDT 2021) |\n| **G20** | Üye |\n| **KEİ** (Karadeniz Ekonomik İşbirliği) | Kurucu (1992) |\n| **D-8**, **EİT**, **AGİT**, **OECD** | Üye |\n\n# Atatürk İlke ve İnkılaplarının Güncelliği\n\n- **Millî egemenlik ve demokrasi**, hukukun üstünlüğü, **laiklik**, **bilim ve akılcılık**, kadın-erkek eşitliği, tam bağımsızlık ve \"**yurtta sulh, cihanda sulh**\" ilkesi günümüzde de yol göstericidir.\n- **İnkılapçılık** ilkesi, değişen dünyaya akıl ve bilimle uyum sağlamayı gerektirir.",
     "ornekler": [
      {
       "soru": "Atatürk'ün 'Hayatta en hakiki mürşit ilimdir' sözü günümüzdeki küresel sorunlarla nasıl ilişkilendirilebilir?",
       "cozum": "Salgın hastalıklar, iklim değişikliği ve teknolojik dönüşüm gibi küresel sorunların çözümünde **bilimsel bilgi ve akılcılığın** rehber alınması gerektiğini vurgular; bu, Atatürkçülüğün **bilimsellik** ilkesinin güncelliğini gösterir."
      }
     ],
     "ozet": [
      "Küreselleşme: fırsatlar ve riskler (kriz, salgın, iklim).",
      "Bölgesel gelişmeler: Balkanlar, Kafkasya, Orta Doğu, Rusya–Ukrayna.",
      "Türkiye: BM, NATO, TDT, G20; AB adaylığı; Atatürk ilkelerinin güncelliği."
     ]
    }
   },
   {
    "id": "k2",
    "code": "6.2",
    "title": {
     "tr": "Türkiye'nin güncel dış politika meseleleri: Ege, Kıbrıs, Kafkasya ve Orta Doğu",
     "en": "Current foreign policy issues of Türkiye: Aegean, Cyprus, Caucasus and Middle East"
    },
    "content": {
     "anlatim": "# Ege Sorunları (Yunanistan ile)\n\n- **Karasuları:** Türkiye 6 mil uygular; Yunanistan'ın 12 mile çıkarma girişimini Türkiye **savaş sebebi (casus belli)** sayar (TBMM, 1995).\n- **Kıta sahanlığı**, **hava sahası** (10 mil iddiası), **adaların silahlandırılması** (Lozan ve Paris antlaşmalarına aykırı), **egemenliği belirsiz ada ve kayalıklar** (Kardak krizi, 1996).\n\n# Kıbrıs Meselesi\n\n- 1960 **Kıbrıs Cumhuriyeti** (Türkiye, Yunanistan, İngiltere garantör) → 1963 **Kanlı Noel** saldırıları.\n- **1974:** Yunan cuntası destekli darbe (Enosis girişimi) üzerine Türkiye garantörlük hakkıyla **Kıbrıs Barış Harekâtı** düzenledi.\n- **1983:** **Kuzey Kıbrıs Türk Cumhuriyeti (KKTC)**; Rauf Denktaş. **2004 Annan Planı**: Türkler \"evet\", Rumlar \"hayır\" dedi; Rum kesimi AB'ye üye oldu.\n- Doğu Akdeniz'de **enerji kaynakları ve deniz yetki alanları** tartışması.\n\n# Kafkasya ve Türk Dünyası\n\n- SSCB'nin dağılmasıyla (1991) bağımsızlığını kazanan Türk cumhuriyetlerini **ilk tanıyan** Türkiye oldu; **TİKA** (1992), **Türk Devletleri Teşkilatı** (2021).\n- **Karabağ:** Ermenistan işgali (1990'lar) → **2020'de Azerbaycan** topraklarının büyük bölümünü geri aldı.\n- Bakü–Tiflis–Ceyhan petrol boru hattı (2006), TANAP.\n\n# Orta Doğu\n\nKörfez Savaşı (1991), Irak'ın işgali (2003), **Suriye iç savaşı** (2011 sonrası) ve **göç** meselesi; terörle mücadele.",
     "ornekler": [
      {
       "soru": "Türkiye 1974'te Kıbrıs'a hangi hukuki dayanakla müdahale etmiştir?",
       "cozum": "**1960 Garanti Antlaşması**'ndan doğan **garantörlük hakkı**; Yunanistan destekli darbe adayı Yunanistan'a bağlama (Enosis) amacı taşıyordu."
      },
      {
       "soru": "Türkiye'nin Ege'de karasularının 12 mile çıkarılmasına karşı çıkmasının nedeni nedir?",
       "cozum": "Ege'nin yarı kapalı bir deniz olması ve çok sayıda Yunan adası nedeniyle 12 mil uygulaması Türkiye'nin **açık denize çıkışını** ve uluslararası sularını büyük ölçüde engeller; TBMM bunu **savaş sebebi** saymıştır."
      }
     ],
     "ozet": [
      "Ege: karasuları, kıta sahanlığı, hava sahası, adaların silahlandırılması.",
      "Kıbrıs: 1974 Barış Harekâtı, 1983 KKTC, 2004 Annan Planı.",
      "Türk cumhuriyetlerini ilk tanıyan Türkiye; Karabağ 2020."
     ]
    }
   }
  ]
 },
 {
  "id": "u7",
  "name": {
   "tr": "7. Ünite (Ek): Millî Mücadele (1918–1923)",
   "en": "Unit 7 (Extra): The National Struggle (1918–1923)"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "İTA.E1",
    "title": {
     "tr": "Mondros Ateşkesi, işgaller ve cemiyetler",
     "en": "The Armistice of Mudros, occupations and societies"
    },
    "content": {
     "anlatim": "# Mondros Ateşkes Antlaşması (30 Ekim 1918)\n\nOsmanlı Devleti I. Dünya Savaşı'ndan yenik çıkınca imzalandı. Ağır maddeleri:\n- **7. madde:** İtilaf Devletleri güvenliklerini tehdit eden bir durumda **herhangi bir stratejik yeri işgal** edebilecekti (işgallere kapı açtı).\n- **24. madde:** \"Vilayât-ı Sitte\"de (altı doğu ili) karışıklık çıkarsa buralar işgal edilebilecekti (Ermeni devleti kurulmasına zemin).\n- Ordu terhis edilecek, boğazlar ve tüneller İtilaf Devletlerine açılacaktı.\n\n# İşgaller ve Tepkiler\n\n- İngilizler Musul, Urfa, Antep, Maraş'ı; Fransızlar Adana çevresini; İtalyanlar Antalya'yı işgal etti; **15 Mayıs 1919**'da **Yunanlar İzmir'i** işgal etti. İzmir'in işgalinde **Hasan Tahsin** ilk kurşunu attı.\n- Halk **Kuvâ-yı Millîye** (millî kuvvetler) birliklerini kurdu: Batı Anadolu'da Yunan ilerleyişini yavaşlattı, düzenli ordu kurulana kadar zaman kazandırdı; ancak disiplinsizliği nedeniyle sonra düzenli orduya katıldı.\n\n# Cemiyetler\n\n| Zararlı cemiyetler | Yararlı (millî) cemiyetler |\n|---|---|\n| Azınlık cemiyetleri (Mavri Mira, Pontus, Taşnak) | **Müdafaa-i Hukuk** cemiyetleri (Trakya-Paşaeli, İzmir, Doğu Anadolu) |\n| İngiliz Muhipler, Wilson Prensipleri (manda yanlısı) | **Kilikyalılar**, **Redd-i İlhak** |\n| Kürt Teali, Teali-i İslam | Millî Kongre Cemiyeti |\n- Millî cemiyetler **bölgesel** çalıştı; Sivas Kongresi'nde tek çatı altında birleşti.",
     "ornekler": [
      {
       "soru": "Mondros Ateşkesi'nin hangi maddesi, İtilaf Devletlerine Anadolu'nun her yerini işgal etme olanağı vermiştir?",
       "cozum": "**7. madde** (stratejik bir noktanın güvenlik gerekçesiyle işgali)."
      },
      {
       "soru": "Kuvâ-yı Millîye'nin Millî Mücadele'ye en önemli katkısı nedir?",
       "cozum": "Düzenli ordu kurulana kadar düşman ilerleyişini **yavaşlatıp zaman kazandırması**."
      }
     ],
     "ozet": [
      "Mondros: 7. madde işgallere, 24. madde doğuda Ermeni devletine zemin hazırladı.",
      "15 Mayıs 1919'da Yunanlar İzmir'i işgal etti.",
      "Kuvâ-yı Millîye düzenli ordu kurulana kadar zaman kazandırdı.",
      "Müdafaa-i Hukuk cemiyetleri bölgeseldi; Sivas'ta birleştirildi."
     ]
    }
   },
   {
    "id": "k2",
    "code": "İTA.E2",
    "title": {
     "tr": "Samsun'dan Sivas'a: genelge, kongreler ve Misak-ı Millî",
     "en": "From Samsun to Sivas: circular, congresses and the National Pact"
    },
    "content": {
     "anlatim": "# Mustafa Kemal'in Samsun'a Çıkışı (19 Mayıs 1919)\n\n9. Ordu Müfettişi olarak Samsun'a çıktı; **Millî Mücadele'nin başlangıcı** kabul edilir. Havza Genelgesi'yle işgallerin mitinglerle protesto edilmesini istedi.\n\n# Amasya Genelgesi (22 Haziran 1919)\n\n\"**Vatanın bütünlüğü, milletin bağımsızlığı tehlikededir.** İstanbul hükûmeti sorumluluğunu yerine getirememektedir. **Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır.**\"\n- Millî egemenliğe ilk kez vurgu yapıldı; Sivas'ta bir kongre toplanması kararlaştırıldı. Bunun üzerine Mustafa Kemal askerlik görevinden istifa etti.\n\n# Erzurum Kongresi (23 Temmuz–7 Ağustos 1919)\n\nToplanış amacı **bölgesel**, aldığı kararlar **ulusal** niteliktedir: millî sınırlar içinde vatan bir bütündür, **manda ve himaye kabul edilemez**, Kuvâ-yı Millîye'yi etken ve millî iradeyi hâkim kılmak esastır. **Temsil Heyeti** seçildi.\n\n# Sivas Kongresi (4–11 Eylül 1919)\n\nUlusal nitelikteki ilk kongredir. Bütün millî cemiyetler **Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti** adıyla birleştirildi; **manda ve himaye kesin olarak reddedildi**; Temsil Heyeti tüm yurdu temsil eder hâle geldi.\n\n# Misak-ı Millî (28 Ocak 1920)\n\nSon Osmanlı Mebusan Meclisi'nde kabul edilen **millî ant**: Mondros'ta işgal edilmemiş topraklar bölünemez; Batı Trakya, Kars–Ardahan–Batum'da halk oylaması; kapitülasyonlar kabul edilmez; azınlık hakları komşu ülkelerdeki Müslümanlara tanınan haklar ölçüsünde olacaktır. Bunun üzerine İtilaf Devletleri **16 Mart 1920**'de İstanbul'u resmen işgal etti ve meclis dağıtıldı.",
     "ornekler": [
      {
       "soru": "Erzurum Kongresi'nin toplanış amacı ile aldığı kararlar arasındaki farkı açıklayınız.",
       "cozum": "Doğu illerini korumak amacıyla **bölgesel** olarak toplanmış, ancak \"millî sınırlar içinde vatan bir bütündür\" gibi **ulusal** kararlar almıştır."
      },
      {
       "soru": "Millî egemenliğe ilk kez hangi belgede vurgu yapılmıştır?",
       "cozum": "**Amasya Genelgesi**: \"Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır.\""
      }
     ],
     "ozet": [
      "19 Mayıs 1919 Samsun'a çıkış Millî Mücadele'nin başlangıcıdır.",
      "Amasya Genelgesi millî egemenliği ilk kez vurguladı.",
      "Erzurum: bölgesel toplanıp ulusal kararlar; Sivas: cemiyetler birleştirildi, manda reddedildi.",
      "Misak-ı Millî son Osmanlı Mebusan Meclisi'nde kabul edildi; ardından İstanbul resmen işgal edildi."
     ]
    }
   },
   {
    "id": "k3",
    "code": "İTA.E3",
    "title": {
     "tr": "TBMM'nin açılması, isyanlar ve Sevr Antlaşması",
     "en": "Opening of the Grand National Assembly, revolts and the Treaty of Sèvres"
    },
    "content": {
     "anlatim": "# TBMM'nin Açılması (23 Nisan 1920)\n\nİstanbul'un işgali ve meclisin dağıtılması üzerine Ankara'da açıldı.\n- **Güçler birliği** ilkesini benimsedi (yasama, yürütme ve yargı mecliste); **meclis hükûmeti** sistemi uygulandı.\n- Olağanüstü dönemde çıkarılan önemli kararlar: **Hıyanet-i Vataniye Kanunu** (vatana ihanet), **İstiklal Mahkemeleri**, düzenli ordunun kurulması.\n\n# İç İsyanlar\n\nİstanbul hükûmetinin kışkırttığı (Kuva-yı İnzibatiye, Anzavur), azınlıkların, Kuvâ-yı Millîye yanlılarının (Çerkez Ethem) ve bazı yerel çıkar gruplarının isyanları bastırıldı. İsyanlar düzenli ordunun kurulmasını geciktirdi ama **düzenli ordu ihtiyacını** da ortaya koydu.\n\n# Sevr Antlaşması (10 Ağustos 1920)\n\nİstanbul hükûmeti ile İtilaf Devletleri arasında imzalandı. Anadolu'yu paylaşmayı, boğazları uluslararası yönetime bırakmayı, doğuda Ermeni devleti kurulmasını öngörüyordu.\n- **Osmanlı Mebusan Meclisi onaylamadığı için hukuken geçersizdir**; TBMM tanımadı ve imzalayanları vatan haini ilan etti. **Ölü doğmuş** bir antlaşmadır ama İtilaf Devletlerinin amacını açıkça ortaya koymuştur.\n\n# 1921 Anayasası (Teşkilât-ı Esasiye)\n\n\"**Egemenlik kayıtsız şartsız milletindir**\" ilkesini koyan ilk anayasadır; yeni Türk devletinin hukuki temelini oluşturdu.",
     "ornekler": [
      {
       "soru": "Sevr Antlaşması neden hukuken geçersizdir?",
       "cozum": "Osmanlı anayasasına göre antlaşmaların **Mebusan Meclisi tarafından onaylanması** gerekiyordu; meclis kapatıldığı için onaylanmamıştır."
      },
      {
       "soru": "TBMM'nin güçler birliği ilkesini benimsemesinin nedeni nedir?",
       "cozum": "Olağanüstü savaş koşullarında **hızlı ve etkili karar** alabilmek."
      }
     ],
     "ozet": [
      "TBMM 23 Nisan 1920'de açıldı; güçler birliği ve meclis hükûmeti sistemi.",
      "İsyanlar düzenli ordunun gerekliliğini gösterdi.",
      "Sevr Mebusan Meclisi'nce onaylanmadığından hukuken geçersizdir.",
      "1921 Anayasası: egemenlik kayıtsız şartsız milletindir."
     ]
    }
   },
   {
    "id": "k4",
    "code": "İTA.E4",
    "title": {
     "tr": "Cepheler ve Büyük Taarruz",
     "en": "The fronts and the Great Offensive"
    },
    "content": {
     "anlatim": "# Doğu Cephesi (Ermenilere karşı)\n\nKâzım Karabekir komutasında kazanıldı; **Gümrü Antlaşması** (3 Aralık 1920) TBMM'nin uluslararası alanda imzaladığı **ilk antlaşmadır** ve TBMM'nin ilk askerî ve siyasi başarısıdır.\n\n# Güney Cephesi (İngiliz ve Fransızlara karşı)\n\nDüzenli ordu yerine **Kuvâ-yı Millîye** ile savaşıldı. Antep, Maraş ve Urfa halkının direnişi öne çıktı; TBMM bu şehirlere **gazi** ve **şanlı** unvanları verdi; Kahramanmaraş \"kahraman\" unvanını aldı. Fransızlarla **Ankara Antlaşması** (1921) imzalandı.\n\n# Batı Cephesi (Yunanlara karşı)\n\n| Savaş | Önemi |\n|---|---|\n| **I. İnönü** (Ocak 1921) | Düzenli ordunun ilk zaferi; **Teşkilât-ı Esasiye** kabul edildi, **İstiklâl Marşı** kabul edildi (12 Mart 1921) |\n| **II. İnönü** (Mart–Nisan 1921) | Mustafa Kemal: \"Siz orada yalnız düşmanı değil, milletin makûs talihini de yendiniz.\" |\n| **Kütahya–Eskişehir** (Temmuz 1921) | Ordu Sakarya'nın doğusuna çekildi; Mustafa Kemal'e **Başkomutanlık** yetkisi verildi, **Tekâlif-i Millîye** emirleri çıkarıldı |\n| **Sakarya Meydan Muharebesi** (Ağustos–Eylül 1921) | \"**Hattı müdafaa yoktur, sathı müdafaa vardır.**\" Türk ordusunun geri çekilmesi sona erdi; Mustafa Kemal'e **Mareşal** rütbesi ve **Gazi** unvanı verildi |\n| **Büyük Taarruz** (26 Ağustos 1922) | Başkomutanlık Meydan Muharebesi (30 Ağustos) kazanıldı; \"Ordular, ilk hedefiniz Akdeniz'dir. İleri!\" — **9 Eylül 1922**'de İzmir kurtarıldı |",
     "ornekler": [
      {
       "soru": "TBMM'nin uluslararası alanda imzaladığı ilk antlaşma hangisidir?",
       "cozum": "**Gümrü Antlaşması** (Doğu Cephesi, 1920)."
      },
      {
       "soru": "\"Hattı müdafaa yoktur, sathı müdafaa vardır\" sözü hangi savaşta söylenmiştir ve ne anlama gelir?",
       "cozum": "**Sakarya Meydan Muharebesi**'nde; savunmanın bir çizgiye değil, **vatanın tüm yüzeyine** dayandığını ve her karışın savunulacağını anlatır."
      }
     ],
     "ozet": [
      "Doğu Cephesi: Gümrü, TBMM'nin ilk uluslararası antlaşması.",
      "Güney Cephesi'nde Kuvâ-yı Millîye savaştı; Antep, Maraş, Urfa'ya unvanlar verildi.",
      "I. İnönü: ilk düzenli ordu zaferi; İstiklâl Marşı kabul edildi.",
      "Sakarya: Mareşal ve Gazi unvanı; Büyük Taarruz: 30 Ağustos ve 9 Eylül 1922."
     ]
    }
   },
   {
    "id": "k5",
    "code": "İTA.E5",
    "title": {
     "tr": "Mudanya Ateşkesi, saltanatın kaldırılması ve Lozan Barış Antlaşması",
     "en": "The Armistice of Mudanya, abolition of the sultanate and the Treaty of Lausanne"
    },
    "content": {
     "anlatim": "# Mudanya Ateşkes Antlaşması (11 Ekim 1922)\n\nBatı Cephesi'ndeki zaferden sonra imzalandı. **Doğu Trakya ve İstanbul savaş yapılmadan** (diplomatik yolla) kurtarıldı; Kurtuluş Savaşı'nın askerî dönemi sona erdi ve siyasi dönem başladı.\n\n# Saltanatın Kaldırılması (1 Kasım 1922)\n\nİtilaf Devletlerinin Lozan'a hem TBMM'yi hem İstanbul hükûmetini davet etmesi üzerine **saltanat kaldırıldı**; Osmanlı Devleti hukuken sona erdi ve TBMM ülkenin tek temsilcisi oldu.\n\n# Lozan Barış Antlaşması (24 Temmuz 1923)\n\nTürk heyetine **İsmet Paşa** başkanlık etti.\n- **Kapitülasyonlar** tamamen kaldırıldı.\n- Sınırlar: Yunanistan ile Meriç nehri; Suriye sınırı Ankara Antlaşması'ndaki gibi; **Irak (Musul) sınırı** sonraya bırakıldı.\n- **Boğazlar** uluslararası bir komisyona bırakıldı (1936 Montrö ile Türkiye'ye geçti).\n- Azınlıklar **Türk vatandaşı** sayıldı; Türkiye ile Yunanistan arasında **nüfus mübadelesi** kararlaştırıldı.\n- Osmanlı borçları paylaştırıldı, taksitle ödenmesi kararlaştırıldı.\n\n> Lozan, Sevr'in yerine geçen ve yeni Türk devletinin bağımsızlığını uluslararası alanda tescil eden belgedir; ancak Musul, boğazlar ve Hatay gibi bazı sorunlar sonraya kalmıştır.",
     "ornekler": [
      {
       "soru": "Mudanya Ateşkesi'nin önemi nedir?",
       "cozum": "İstanbul ve Doğu Trakya **savaşmadan** kurtarıldı; Kurtuluş Savaşı'nın askerî safhası sona erdi."
      },
      {
       "soru": "Lozan Antlaşması'nda çözümsüz kalan konulara iki örnek veriniz.",
       "cozum": "**Musul (Irak sınırı)** ve **boğazların** yönetimi (ayrıca Hatay sorunu ve dış borçların ödenmesi)."
      }
     ],
     "ozet": [
      "Mudanya: İstanbul ve Doğu Trakya savaşsız kurtarıldı.",
      "1 Kasım 1922'de saltanat kaldırıldı.",
      "Lozan: kapitülasyonlar kaldırıldı, azınlıklar Türk vatandaşı sayıldı, nüfus mübadelesi yapıldı.",
      "Musul ve boğazlar sorunu Lozan'dan sonraya kaldı."
     ]
    }
   }
  ]
 }
];

/* KAMPUSAI ENRICHMENT 1.64 — generated by tools/apply-enrichment.mjs */
(function(){ const additions=[
  {
    "key": "12/inkilap",
    "unit": "u7",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-044",
      "code": "EK.12.044",
      "title": {
        "tr": "Millî Mücadele belgelerinde kronoloji ve temsil",
        "en": "Chronology and representation in documents"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=355",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Millî Mücadele belgelerinde kronoloji ve temsil\n\nGenelge, kongre kararı ve meclis tutanağı farklı belge türleridir. Tarih, üretici, hedef kitle ve koşulu belirle. İlan edilen kararla uygulanmasını ayır. Sonradan yazılan hatırat birinci el tanıklık taşıyabilir ama olay anındaki tutanakla aynı tür kanıt değildir. Amasya, Erzurum, Sivas ve Meclis açılışını sırala. Birden çok belgeyi karşılaştır, yorumunun dayanağını görünür yap.\n\n### Dikkat noktaları\n\n- Belge türü ve tarih önemli.\n- İlan ve uygulama farklı.\n- Kronolojiyi kaynakla doğrula.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=355)",
        "ornekler": [
          {
            "soru": "Sivas Kongresi ile TBMM’nin açılışından hangisi önce?",
            "cozum": "Sivas Kongresi Eylül 1919; TBMM 23 Nisan 1920. Temsil yapıları ayrıca karşılaştırılır."
          }
        ],
        "ozet": [
          "Belge türü ve tarih önemli.",
          "İlan ve uygulama farklı.",
          "Kronolojiyi kaynakla doğrula."
        ]
      }
    }
  }
]; additions.forEach(({key,unit,unitName,lesson})=>{const units=App.data.content[key];let u=units.find(x=>x.id===unit);if(!u){u={id:unit,name:{tr:unitName,en:unitName},outcomes:[]};const at=units.findIndex(x=>/^u/.test(x.id)||(/^t/.test(x.id)&&Number(x.id.slice(1))>Number(unit.slice(1))));if(at<0)units.push(u);else units.splice(at,0,u);}u.outcomes.push(lesson);}); })();

/* KAMPUSAI TEXTBOOK ADDITIONS — tools/apply-textbooks.mjs */
(function () {
  const additions = [
  {
    "key": "12/inkilap",
    "unit": "meb-yuzyil",
    "unitName": {
      "tr": "Ders kitabı · 20. yüzyıl başlarında Osmanlı ve dünya",
      "en": "Textbook · Ottoman Empire and the world in the early 20th century"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Mustafa Kemal'in yetiştiği çevre",
        "en": "The environment in which Mustafa Kemal grew up"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-03",
        "pages": "16–28"
      },
      "content": {
        "anlatim": "# Mustafa Kemal'in yetiştiği çevre\n\nKitap Mustafa Kemal'in öğrenimini, yaşadığı şehirleri ve fikir hayatını etkileyen okumalarını birlikte ele alır. Osmanlı'nın siyasi, ekonomik ve toplumsal koşulları bu çevrenin parçasıdır.\n\n## Üzerinde düşün\n\nBir şehir veya okulun hangi deneyimi sağladığını kaynakla ilişkilendir.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · T.C. İnkılap Tarihi ve Atatürkçülük 12. Sınıf Ders Kitabı · PDF sayfaları 16–28.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Kitap Mustafa Kemal'in öğrenimini, yaşadığı şehirleri ve fikir hayatını etkileyen okumalarını birlikte ele alır. Osmanlı'nın siyasi, ekonomik ve toplumsal koşulları bu çevrenin parçasıdır."
          }
        ],
        "ozet": [
          "Kitap Mustafa Kemal'in öğrenimini, yaşadığı şehirleri ve fikir hayatını etkileyen okumalarını birlikte ele alır.",
          "Bir şehir veya okulun hangi deneyimi sağladığını kaynakla ilişkilendir."
        ]
      }
    }
  },
  {
    "key": "12/inkilap",
    "unit": "meb-yuzyil",
    "unitName": {
      "tr": "Ders kitabı · 20. yüzyıl başlarında Osmanlı ve dünya",
      "en": "Textbook · Ottoman Empire and the world in the early 20th century"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Osmanlı ve I. Dünya Savaşı",
        "en": "The Ottomans and World War I"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-03",
        "pages": "29–50"
      },
      "content": {
        "anlatim": "# Osmanlı ve I. Dünya Savaşı\n\nSavaşa katılan devletlerin amaçları ve ittifakları, savaşın farklı cephelerdeki gelişimiyle birlikte incelenir. Savaşın sonunda ateşkes ve barış girişimleri yeni koşullar oluşturdu.\n\n## Üzerinde düşün\n\nBir cepheyi değerlendirirken askerî amaç ile sonunda ortaya çıkan siyasi durumu ayır.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · T.C. İnkılap Tarihi ve Atatürkçülük 12. Sınıf Ders Kitabı · PDF sayfaları 29–50.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Savaşa katılan devletlerin amaçları ve ittifakları, savaşın farklı cephelerdeki gelişimiyle birlikte incelenir. Savaşın sonunda ateşkes ve barış girişimleri yeni koşullar oluşturdu."
          }
        ],
        "ozet": [
          "Savaşa katılan devletlerin amaçları ve ittifakları, savaşın farklı cephelerdeki gelişimiyle birlikte incelenir.",
          "Bir cepheyi değerlendirirken askerî amaç ile sonunda ortaya çıkan siyasi durumu ayır."
        ]
      }
    }
  }
];
  additions.forEach(({key, unit, unitName, lesson}) => {
    const units = App.data.content[key];
    let parent = units.find(row => row.id === unit);
    if (!parent) { parent = {id: unit, name: unitName, outcomes: []}; units.push(parent); }
    if (!parent.outcomes.some(row => row.id === lesson.id)) parent.outcomes.push(lesson);
  });
})();
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"12/inkilap","u":"u1","o":"k1","m":"## İlkeyi Uygulamadan Tanı\nAynı uygulama birden çok ilkeyle ilgili olabilir; soru kökündeki **gerekçeye** bak: yönetim biçimi ve seçim vurgusu cumhuriyetçiliği, eşitlik ve ayrıcalıksızlık vurgusu halkçılığı gösterir.","q":[{"soru":"\"Hiçbir kişiye, aileye, zümreye imtiyaz tanınamaz.\" ifadesi hangi ilkeyi vurgular?","cozum":"**Halkçılık**: kanun önünde eşitliği ve ayrıcalıksız toplumu anlatır."}],"s":["Cumhuriyetçilik egemenliğin kaynağıyla, halkçılık toplumsal eşitlikle ilgilidir."],"g":[{"h":"İlkeyi Uygulamadan Tanı","s":"karsi | Hangi inkılap hangi ilkeyle? | İlke ; TBMM'nin açılması, cumhuriyetin ilanı: Cumhuriyetçilik ; Türk Tarih ve Türk Dil Kurumları: Milliyetçilik ; Aşar vergisinin ve soyadı dışındaki unvanların kaldırılması: Halkçılık ; Kadınlara siyasi haklar: Cumhuriyetçilik ve Halkçılık"},{"h":"İlkeyi Uygulamadan Tanı","s":"akis | Millî egemenliğin yolu | Amasya Genelgesi: milletin azmi > Kongreler: millî irade > TBMM > Saltanatın kaldırılması > Cumhuriyet"}]},{"c":"12/inkilap","u":"u1","o":"k2","m":"## İlkeler Birbirini Tamamlar\nDevletçilikte devlet, özel girişimin sermayesinin yetmediği alanlarda yatırım yapar; özel mülkiyeti kaldırmaz. İnkılapçılık, yapılanı korumakla yetinmeyip **çağa göre yenilemeyi** ister.","q":[{"soru":"1933'te Sümerbank'ın kurulması hangi ilkenin uygulamasıdır? Gerekçesi nedir?","cozum":"**Devletçilik.** 1929 buhranı sonrasında özel sermaye büyük sanayi yatırımı için yetersizdi; devlet üretici olarak devreye girdi."}],"s":["Altı ilke 1937'de anayasaya girmiştir."],"g":[{"h":"İlkeler Birbirini Tamamlar","s":"agac | Atatürk ilkeleri | Temel ilke ve bütünleyicisi ; Cumhuriyetçilik: millî egemenlik ; Milliyetçilik: millî birlik, bağımsızlık ; Halkçılık: eşitlik, dayanışma ; Laiklik: akılcılık, bilimsellik ; İnkılapçılık: çağdaşlaşma"},{"h":"İlkeler Birbirini Tamamlar","s":"zaman | Laiklik yolunda adımlar | 1922: saltanat ile halifelik ayrılır, saltanat kaldırılır ; 1924: halifelik kaldırılır, Tevhid-i Tedrisat ; 1926: Türk Medeni Kanunu ; 1928: \"Devletin dini\" ifadesi anayasadan çıkarılır ; 1937: laiklik anayasaya girer"}]},{"c":"12/inkilap","u":"u2","o":"k1","m":"## On Beş Yılın Haritası","q":[{"soru":"Yeni harflerin kabulünden hemen sonra **Millet Mektepleri** neden açıldı?","cozum":"Yeni alfabeyi yalnız okuldaki çocuklara değil **yetişkinlere** de kısa sürede öğretmek ve okuryazarlığı yaymak için."}],"s":["Medeni Kanun, kadın–erkek eşitliğini özel hukukta kuran düzenlemedir."],"g":[{"h":"On Beş Yılın Haritası","s":"zaman | İnkılaplar | 1922: saltanatın kaldırılması ; 1923: Ankara başkent, cumhuriyetin ilanı ; 1924: halifeliğin kaldırılması, Tevhid-i Tedrisat ; 1925: Şapka Kanunu, tekke ve zaviyelerin kapatılması, takvim ve saat ; 1926: Türk Medeni Kanunu ; 1928: yeni Türk harfleri ; 1930–1934: kadınlara siyasi haklar ; 1934: Soyadı Kanunu"},{"h":"On Beş Yılın Haritası","s":"karsi | Medeni Kanun ne değiştirdi? | Önce / Sonra ; Evlilik: resmî nikâh zorunlu değil, çok eşlilik mümkün / resmî nikâh ve tek eşlilik ; Miras: kadın ve erkek payı farklı / eşit pay ; Boşanma: büyük ölçüde erkeğin hakkı / iki tarafa hak"},{"h":"On Beş Yılın Haritası","s":"karsi | Kadınların siyasi hakları | Seçme ve seçilme ; 1930: belediye ; 1933: muhtarlık ve ihtiyar heyeti ; 1934: milletvekilliği"}]},{"c":"12/inkilap","u":"u2","o":"k2","m":"## Karar, Kriz, Yön Değişikliği\nAşarın kaldırılması köylüyü rahatlattı ama devletin önemli bir **gelirini** azalttı; Lozan gereği gümrük vergilerinin 1929'a kadar artırılamaması da yerli sanayinin korunmasını geciktirdi.","s":["Kabotaj hakkı, Türk limanları arasındaki taşımacılığın Türk gemilerine ait olmasıdır."],"g":[{"h":"Karar, Kriz, Yön Değişikliği","s":"akis | Ekonomide yön | 1923: İzmir İktisat Kongresi > Özel girişim teşviki (1927 Teşvik-i Sanayi) > 1929 buhranı > Özel sermaye yetersiz > Devletçilik ve I. Beş Yıllık Sanayi Planı"},{"h":"Karar, Kriz, Yön Değişikliği","s":"zaman | Kurumlar ve yasalar | 1924: Türkiye İş Bankası ; 1925: aşarın kaldırılması ; 1926: Kabotaj Kanunu yürürlükte ; 1930: Merkez Bankası Kanunu ; 1933: Sümerbank ; 1934: I. Beş Yıllık Sanayi Planı ; 1935: Etibank ve MTA"}]},{"c":"12/inkilap","u":"u3","o":"k1","m":"## Sorun–Çözüm Tablosu\n\"Yurtta sulh, cihanda sulh\" pasiflik değildir: sorunlar öncelikle **antlaşma ve müzakereyle**, ulusal çıkar gözetilerek çözülür.","q":[{"soru":"Musul sorununda Türkiye'nin askerî seçeneği kullanamamasında etkili olan iç gelişme nedir?","cozum":"1925'teki **Şeyh Sait İsyanı**; ordu ve devletin dikkati iç güvenliğe yöneldi, müzakere gücü azaldı."}],"s":["Musul 1926 Ankara Antlaşması ile Irak'a bırakıldı."],"g":[{"h":"Sorun–Çözüm Tablosu","s":"karsi | Lozan'dan kalanlar | Muhatap / Sonuç ; Musul: İngiltere / 1926 Ankara Antlaşması, Irak'ta kaldı ; Nüfus mübadelesi (établi): Yunanistan / 1930 antlaşmasıyla çözüldü ; Yabancı okullar: Fransa ve diğerleri / iç mesele sayıldı, Türk denetimi ; Osmanlı borçları: Fransa ağırlıkta / 1933 Paris Antlaşması ile taksitlendirildi"},{"h":"Sorun–Çözüm Tablosu","s":"harita | Musul'un kaldığı Irak ve komşu iki ülke | dunya ; Türkiye: Türkiye ; Musul'un kaldığı ülke: Irak ; Komşular: Suriye, İran"}]},{"c":"12/inkilap","u":"u3","o":"k2","m":"## Savaş Yaklaşırken Güvenlik Halkaları\nBalkan Antantı'nın üyesi **Yugoslavya** idi; haritada günümüz devletlerinden Sırbistan ile temsil edilmiştir.","s":["Montrö ile Boğazlarda Türk egemenliği tam olarak kuruldu."],"g":[{"h":"Savaş Yaklaşırken Güvenlik Halkaları","s":"harita | Balkan Antantı (1934) ve Sadabat Paktı (1937) | dunya ; Türkiye (ikisinde de): Türkiye ; Balkan Antantı: Yunanistan, Romanya, Sırbistan ; Sadabat Paktı: İran, Irak, Afganistan"},{"h":"Savaş Yaklaşırken Güvenlik Halkaları","s":"karsi | Boğazlar | Lozan (1923) / Montrö (1936) ; Yönetim: uluslararası komisyon / Türkiye ; Asker: silahsız bölge / Türk askeri bulunur ; Savaş gemileri: geniş serbestlik / tonaj ve süre sınırı"},{"h":"Savaş Yaklaşırken Güvenlik Halkaları","s":"akis | Hatay | 1921 Ankara Antlaşması: özel yönetim > 1936: Fransa Suriye'den çekilme kararı > 1937: ayrı statü > 1938: Hatay Devleti > 1939: Türkiye'ye katılma"}]},{"c":"12/inkilap","u":"u4","o":"k1","m":"## Savaşa Girmeden Savaşın Yükü\nOrdunun büyütülmesi üretimi azalttı, fiyatlar arttı. Varlık Vergisi'nin uygulanışı özellikle gayrimüslim yurttaşlara ağır yük getirdi ve 1944'te kaldırıldı.","q":[{"soru":"Türkiye 1945'te, savaşın sonunda neden savaş ilan etti?","cozum":"San Francisco Konferansı'na katılıp **Birleşmiş Milletlerin kurucu üyesi** olabilmek için; bu koşul Yalta'da konmuştu."}],"s":["Türkiye fiilen çatışmaya girmeden savaşı atlattı."],"g":[{"h":"Savaşa Girmeden Savaşın Yükü","s":"zaman | Türkiye ve savaş | 1939: savaş başlar; İngiltere ve Fransa ile ittifak ; 1940: Millî Korunma Kanunu ; 1941: Almanya ile saldırmazlık paktı ; 1942: Varlık Vergisi; ekmek karnesi ; 1943: Adana ve Kahire görüşmeleri ; 1945: Almanya ve Japonya'ya savaş ilanı, BM kurucu üyeliği ; 1946: çok partili seçim"},{"h":"Savaşa Girmeden Savaşın Yükü","s":"karsi | Denge politikası | Baskı / Türkiye'nin yanıtı ; Müttefikler: savaşa gir / önce silah ve malzeme eksiği giderilsin ; Almanya: müttefiklerden uzak dur / saldırmazlık paktı, ticaret"}]},{"c":"12/inkilap","u":"u4","o":"k2","m":"## Üç Seçim, On Yıl\nDönem **27 Mayıs 1960** askerî müdahalesiyle sona erdi; seçilmiş hükûmetin zorla görevden uzaklaştırılması demokrasiyi kesintiye uğrattı.","s":["14 Mayıs 1950 seçimiyle iktidar ilk kez seçimle el değiştirdi."],"g":[{"h":"Üç Seçim, On Yıl","s":"cubuk | Demokrat Parti'nin oy oranı (%, yaklaşık) | 1950=53 ; 1954=57 ; 1957=48"},{"h":"Üç Seçim, On Yıl","s":"karsi | Dönemin iki yüzü | İlk yıllar / Son yıllar ; Ekonomi: tarımda makineleşme, büyüme / enflasyon, döviz darlığı, 1958 devalüasyonu ; Siyaset: geniş destek / basın ve muhalefetle gerilim ; Toplum: kara yolu, köyden kente göç başlar / hızlı şehirleşme, gecekondu"}]},{"c":"12/inkilap","u":"u5","o":"k1","m":"## Batı Blokuna Giden Yol\n**Garantörlük** hakkı, 1960 düzenini korumak için Türkiye, Yunanistan ve İngiltere'ye tanındı; 1974 harekâtı bu hakka dayandırıldı.","q":[{"soru":"1964 Johnson Mektubu Türk dış politikasını nasıl etkiledi?","cozum":"ABD'nin Kıbrıs'a müdahaleye karşı çıkması güveni sarstı; Türkiye tek yönlü bağlılık yerine **çok yönlü dış politikaya** yöneldi."}],"s":["Türkiye 1952'de Yunanistan'la birlikte NATO'ya üye oldu."],"g":[{"h":"Batı Blokuna Giden Yol","s":"akis | 1945–1952 | SSCB'nin Boğazlar ve doğu sınırı istekleri > Truman Doktrini (1947) > Marshall Planı > Kore'ye asker (1950) > NATO üyeliği (1952)"},{"h":"Batı Blokuna Giden Yol","s":"zaman | Kıbrıs | 1878: yönetim İngiltere'ye bırakılır ; 1959: Zürih ve Londra Antlaşmaları ; 1960: Kıbrıs Cumhuriyeti ; 1963: Kanlı Noel ; 1974: Kıbrıs Barış Harekâtı ; 1983: KKTC'nin ilanı"}]},{"c":"12/inkilap","u":"u5","o":"k2","m":"## Avrupa Yolculuğu\nDönemin dış sorunları: Yunanistan'la Ege, Kıbrıs, ABD silah ambargosu (1975–1978) ve ASALA terörü. 24 Ocak 1980 kararlarıyla ekonomi **dışa açılmaya** yöneldi.","q":[{"soru":"1975'teki ABD silah ambargosunun nedeni ve uzun vadeli bir sonucu nedir?","cozum":"Nedeni 1974 **Kıbrıs Barış Harekâtı**; sonucu yerli savunma sanayisine yönelişin güçlenmesidir."}],"s":["Ankara Anlaşması 1963'te AET ile ortaklık ilişkisi kurdu."],"g":[{"h":"Avrupa Yolculuğu","s":"zaman | Avrupa ile ilişkiler | 1949: Avrupa Konseyi ; 1959: AET'ye başvuru ; 1963: Ankara Anlaşması ; 1987: tam üyelik başvurusu ; 1996: Gümrük Birliği yürürlükte ; 1999: Helsinki, aday ülke ; 2005: müzakereler başlar"},{"h":"Avrupa Yolculuğu","s":"karsi | Karıştırma! | Avrupa Konseyi / Avrupa Birliği ; Amaç: insan hakları, demokrasi / ekonomik ve siyasi bütünleşme ; Mahkeme: Avrupa İnsan Hakları Mahkemesi / Adalet Divanı ; Türkiye: üye / aday"}]},{"c":"12/inkilap","u":"u5","o":"k3","m":"## İki Anayasayı Yan Yana Koy\nMüdahalelerin ortak sonucu: partilerin kapatılması ya da baskılanması, temel hakların kısıtlanması ve seçilmiş kurumlara **güvenin zedelenmesi**.","s":["Anayasa Mahkemesi ilk kez 1961 Anayasası ile kuruldu."],"g":[{"h":"İki Anayasayı Yan Yana Koy","s":"karsi | Anayasalar | 1961 / 1982 ; Yasama: iki meclis (Millet Meclisi, Cumhuriyet Senatosu) / tek meclis ; Vurgu: özgürlük ve denge / otorite ve düzen ; Yeni kurum: Anayasa Mahkemesi, MGK, DPT / YÖK ; Kabul: halkoyu / halkoyu"},{"h":"İki Anayasayı Yan Yana Koy","s":"zaman | Demokrasiye müdahaleler | 27 Mayıs 1960: darbe ; 12 Mart 1971: muhtıra ; 12 Eylül 1980: darbe ; 28 Şubat 1997: MGK kararları süreci ; 15 Temmuz 2016: darbe girişimi, halk direnişiyle önlenir"}]},{"c":"12/inkilap","u":"u6","o":"k1","m":"## Hangi Örgüt, Hangi İş?","q":[{"soru":"2008 krizinin ABD'de başlayıp başka ülkeleri etkilemesi küreselleşmenin hangi yönünü gösterir?","cozum":"Ekonomilerin **karşılıklı bağımlılığını**: finans ağları krizi de taşır."}],"s":["Türk Devletleri Teşkilatı 2009'da Türk Konseyi adıyla kuruldu, 2021'de bugünkü adını aldı."],"g":[{"h":"Hangi Örgüt, Hangi İş?","s":"karsi | Türkiye'nin üye olduğu örgütler | Alanı ; BM: barış ve güvenlik ; NATO: ortak savunma ; G20: küresel ekonomi ; İİT: İslam ülkeleri iş birliği ; KEİ: Karadeniz'de ekonomik iş birliği ; Türk Devletleri Teşkilatı: Türk dünyası"},{"h":"Hangi Örgüt, Hangi İş?","s":"harita | Türk Devletleri Teşkilatının üyeleri ve bazı gözlemcileri | dunya ; Üye: Türkiye, Azerbaycan, Kazakistan, Kırgızistan, Özbekistan ; Gözlemci: Macaristan, Türkmenistan"},{"h":"Hangi Örgüt, Hangi İş?","s":"karsi | Küreselleşme | Fırsat / Risk ; Ekonomi: pazar, yatırım / dışa bağımlılık, kriz bulaşması ; Kültür: etkileşim / tek tipleşme ; Bilgi: hızlı erişim / dezenformasyon"}]},{"c":"12/inkilap","u":"u6","o":"k2","m":"## Denizi Paylaşmanın Kavramları","s":["Türkiye, Yunanistan'ın Ege'de 12 mil uygulamasını savaş nedeni sayacağını 1995'te açıkladı."],"g":[{"h":"Denizi Paylaşmanın Kavramları","s":"cizim | Kıyıdan açığa deniz yetki alanları (ölçeksiz) | dolu 0,0 2,0 2,1 0,1.6 ; cizgi 2,1 14,1 ; cizgi 2,0 5,-0.4 9,-1.4 14,-2 ; kesik 5,2.4 5,-0.4 ; kesik 11,2.4 11,-1.6 ; yazi 1,2 kara ; yazi 3.5,1.4 kara suları ; yazi 8,2 münhasır ; yazi 8,1.4 ekonomik bölge ; yazi 6,-2 deniz tabanı: kıta sahanlığı ; yazi 12.5,1.4 açık deniz"},{"h":"Denizi Paylaşmanın Kavramları","s":"karsi | Ege'de görüşler | Türkiye / Yunanistan ; Kara suları: 6 mil korunmalı / 12 mile çıkarma hakkı olduğu ; Kıta sahanlığı: Anadolu'nun doğal uzantısı esas / adaların da sahanlığı olduğu ; Adalar: antlaşma gereği silahsız kalmalı / savunma hakkı olduğu"},{"h":"Denizi Paylaşmanın Kavramları","s":"karsi | Diğer başlıklar | Türkiye'nin öncelikleri ; Kıbrıs: iki halkın egemen eşitliği ; Kafkasya: Azerbaycan ile ittifak, bölgesel ulaşım ; Irak ve Suriye: sınır güvenliği, toprak bütünlüğü, terörle mücadele"}]},{"c":"12/inkilap","u":"u7","o":"k1","m":"## Yedinci Madde Nasıl Kullanıldı?\nİzmir'in **15 Mayıs 1919'da** işgali, millî bilinci uyandıran dönüm noktasıdır; cemiyetler önce **bölgesel** kurtuluşu amaçladı, Sivas Kongresi'nde birleştirildi.","s":["Millî cemiyetler Sivas Kongresi'nde tek çatı altında toplandı."],"g":[{"h":"Yedinci Madde Nasıl Kullanıldı?","s":"karsi | Mondros'un kritik maddeleri | İçerik / Sonuç ; 7. madde: güvenlik gerekçesiyle stratejik nokta işgali / işgallere bahane ; 24. madde: altı doğu ilinde karışıklık çıkarsa işgal / Ermeni devleti hazırlığı ; Boğazlar: açılması ve işgali / İstanbul'un güvenliği kalmaz ; Ordu: terhis / savunmasızlık"},{"h":"Yedinci Madde Nasıl Kullanıldı?","s":"harita | İşgaller (1918–1919, başlıca iller) | tr ; Güneyde İngiltere ve Fransa: Gaziantep, Şanlıurfa, Kahramanmaraş, Adana ; İtalya: Antalya, Muğla, Burdur ; Yunanistan: İzmir, Aydın, Manisa"}]},{"c":"12/inkilap","u":"u7","o":"k2","m":"## Karar Karar İlerleyen Program\nMustafa Kemal'in askerlikten ayrılıp **sivil** olarak devam etmesi, gücünü makamdan değil milletten aldığını gösterir.","s":["Manda ve himaye Erzurum'da reddedildi, Sivas'ta kesin olarak reddedildi."],"g":[{"h":"Karar Karar İlerleyen Program","s":"harita | Millî Mücadele'nin hazırlık durakları | tr ; Çıkış ve ilk genelge: Samsun ; Genelge: Amasya ; Kongreler: Erzurum, Sivas ; Merkez: Ankara"},{"h":"Karar Karar İlerleyen Program","s":"karsi | Belgenin farkı | Amaç–yöntem–karar ; Havza Genelgesi: mitinglerle ulusal tepki ; Amasya Genelgesi: amaç, gerekçe ve yöntem ilk kez açıklandı ; Erzurum Kongresi: bölgesel toplandı, ulusal karar aldı; manda reddedildi ; Sivas Kongresi: her yönüyle ulusal, cemiyetler birleşti ; Misak-ı Millî: millî sınırlar Mebusan Meclisinde kabul edildi"}]},{"c":"12/inkilap","u":"u7","o":"k3","m":"## Meclis Ne Yaptı da Ayakta Kaldı?\nSevr **hukuken geçersizdir**: Mebusan Meclisi kapalıydı, Osmanlı anayasasına göre onay verecek meclis yoktu; TBMM ise antlaşmayı imzalayanları vatan haini saydı.","s":["1921 Anayasası egemenliğin kayıtsız şartsız millete ait olduğunu ilan etti."],"g":[{"h":"Meclis Ne Yaptı da Ayakta Kaldı?","s":"akis | İsyana karşı önlemler | Hıyanet-i Vataniye Kanunu > İstiklal Mahkemeleri > İstanbul'la haberleşmenin kesilmesi > Ankara müftüsünün karşı fetvası > Düzenli ordu"},{"h":"Meclis Ne Yaptı da Ayakta Kaldı?","s":"karsi | İlk TBMM'nin özelliği | Anlamı ; Güçler birliği: yasama ve yürütme mecliste; hızlı karar ; Kurucu meclis: 1921 Anayasası'nı yaptı ; Meclis hükûmeti: bakanlar tek tek meclisçe seçilir ; Ulusal egemenlik: \"Meclisin üstünde güç yoktur\""}]},{"c":"12/inkilap","u":"u7","o":"k4","m":"## Her Zaferin Diplomatik Karşılığı\nSakarya'daki \"Hattımüdafaa yoktur, sathımüdafaa vardır\" emri, tek bir çizgiyi değil **bütün vatan yüzeyini** savunmayı anlatır.","s":["Güney Cephesi'nde düzenli ordu değil, ağırlıkla Kuvayımilliye savaştı."],"g":[{"h":"Her Zaferin Diplomatik Karşılığı","s":"karsi | Cephe ve sonuç | Siyasi kazanç ; Doğu Cephesi: Gümrü Antlaşması (1920) ; I. İnönü: Londra Konferansı, Moskova Antlaşması, İstiklal Marşı ; Sakarya: Kars ve Ankara Antlaşmaları (1921) ; Büyük Taarruz: Mudanya Ateşkesi (1922)"},{"h":"Her Zaferin Diplomatik Karşılığı","s":"harita | Batı Cephesi'nin başlıca savaş alanları (günümüz illeri) | tr ; İnönü savaşları: Eskişehir, Bilecik ; Sakarya: Ankara ; Büyük Taarruz: Afyonkarahisar, Kütahya ; Kurtuluş: İzmir"},{"h":"Her Zaferin Diplomatik Karşılığı","s":"akis | Ordunun hazırlanışı | Kütahya–Eskişehir: geri çekilme > Başkomutanlık Kanunu > Tekâlif-i Millîye > Sakarya: savunma > Büyük Taarruz: saldırı"}]},{"c":"12/inkilap","u":"u7","o":"k5","m":"## Lozan'ın Bilançosu","s":["Lozan'da taviz verilmeyecek iki konu: Ermeni yurdu ve kapitülasyonlar."],"g":[{"h":"Lozan'ın Bilançosu","s":"karsi | Konu | Sevr (1920) / Lozan (1923) ; Boğazlar: Türkiye'nin olmadığı komisyon / başkanı Türk olan komisyon ; Kapitülasyonlar: genişletildi / kaldırıldı ; Doğu Anadolu: Ermenistan ve özerk bölge / Türkiye'nin ; Azınlıklar: geniş ayrıcalık / Türk vatandaşı, eşit hak"},{"h":"Lozan'ın Bilançosu","s":"agac | Lozan sonrasında kalan | Sonraya kalan ; Musul: 1926 ; Boğazlarda tam egemenlik: 1936 ; Hatay: 1939 ; Borçların ödeme biçimi: 1933"},{"h":"Lozan'ın Bilançosu","s":"akis | Saltanatın sonu | Lozan'a Ankara ve İstanbul birlikte çağrılır > İki başlılık tehlikesi > 1 Kasım 1922: saltanat kaldırılır > Türkiye'yi yalnız TBMM temsil eder"}]},{"c":"12/inkilap","u":"u7","o":"ek164-044","m":"## Belgeye Dört Soru","q":[{"soru":"\"Kuvayımilliyeyi amil, millî iradeyi hâkim kılmak esastır.\" kararı hangi iki düşünceyi birleştirir?","cozum":"Silahlı **millî gücü** etkin kılmak ile yönetimde **millet iradesini** üstün tutmayı."}],"s":["Kongrenin toplanış biçimi bölgesel, kararları ulusal olabilir (Erzurum)."],"g":[{"h":"Belgeye Dört Soru","s":"akis | Belge okuma | Kim yazdı? > Ne zaman, neden? > Kimin adına konuşuyor? > Başka kaynak doğruluyor mu?"},{"h":"Belgeye Dört Soru","s":"zaman | 1919'un sırası | 15 Mayıs: İzmir'in işgali ; 19 Mayıs: Samsun ; 28 Mayıs: Havza Genelgesi ; 22 Haziran: Amasya Genelgesi ; 23 Temmuz: Erzurum Kongresi ; 4 Eylül: Sivas Kongresi ; 27 Aralık: Ankara"}]},{"c":"12/inkilap","u":"meb-yuzyil","o":"k1","m":"## Şehirler ve Etkiler","q":[{"soru":"Balkan Savaşları hangi fikir akımının geçerliliğini büyük ölçüde yitirmesine yol açtı?","cozum":"**Osmanlıcılık**: Balkan milletlerinin ayrılması, ortak Osmanlı vatandaşlığı düşüncesini zayıflattı."}],"s":["Mustafa Kemal Çanakkale'de Anafartalar'daki başarısıyla tanındı."],"g":[{"h":"Şehirler ve Etkiler","s":"karsi | Mustafa Kemal'i hazırlayan şehirler | Etkisi ; Selanik: çok kültürlü liman, yeni fikirler ; Manastır: askerî idadi, tarih ve edebiyat ilgisi; milliyetçi hareketleri gözlemleme ; İstanbul: Harp Okulu ve Akademisi, siyasi tartışmalar ; Sofya: ataşemiliterlik, parlamento ve çağdaş yaşam gözlemi"},{"h":"Şehirler ve Etkiler","s":"zaman | Eğitim ve ilk görevler | 1881: Selanik'te doğum ; 1893: Askerî Rüştiye ; 1896: Manastır Askerî İdadisi ; 1899: Harp Okulu ; 1905: kurmay yüzbaşı, Şam ; 1911: Trablusgarp ; 1915: Çanakkale"},{"h":"Şehirler ve Etkiler","s":"karsi | Fikir akımları | Birleştirici bağ ; Osmanlıcılık: ortak vatandaşlık ; İslamcılık: din ; Türkçülük: dil ve soy birliği ; Batıcılık: çağdaş kurumlar"}]},{"c":"12/inkilap","u":"meb-yuzyil","o":"k2","m":"## Yedi Cephede Bir Devlet","q":[{"soru":"Çanakkale Zaferi Rusya'yı nasıl etkiledi?","cozum":"Boğazlar açılamadığı için müttefik yardımı ulaşamadı; ekonomik bunalım derinleşti ve **1917 devrimini** kolaylaştıran etkenlerden biri oldu."}],"s":["Osmanlı, Goeben ve Breslau'nun Rus limanlarını bombalamasıyla savaşa girdi."],"g":[{"h":"Yedi Cephede Bir Devlet","s":"karsi | Osmanlı cepheleri | Tür / Akılda kalsın ; Kafkas: taarruz / Sarıkamış ; Kanal: taarruz / Süveyş ; Çanakkale: savunma / savaşı uzattı ; Irak: savunma / Kûtü'l-Amâre ; Suriye–Filistin: savunma / çekilme ; Hicaz–Yemen: savunma / Medine müdafaası ; Galiçya, Romanya, Makedonya: müttefike yardım / sınır dışı"},{"h":"Yedi Cephede Bir Devlet","s":"zaman | Savaşın akışı | 1914: savaş başlar; Osmanlı girer ; 1915: Çanakkale Cephesi, İtalya saf değiştirir ; 1917: ABD savaşa girer, Rusya'da devrim ; 1918: Mondros ; 1919: Versay"},{"h":"Yedi Cephede Bir Devlet","s":"karsi | İki blok | İtilaf / İttifak ; Başlangıçta: İngiltere, Fransa, Rusya / Almanya, Avusturya-Macaristan ; Sonradan: İtalya, ABD, Yunanistan / Osmanlı, Bulgaristan"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
