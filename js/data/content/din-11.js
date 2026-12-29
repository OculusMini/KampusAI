/* =========================================================
   11. Sınıf Din Kültürü ve Ahlak Bilgisi — konu anlatım notları
   Kaynak: kullanıcının verdiği "11. Sınıf Din Kültürü ve Ahlak Bilgisi Analiz ve Notları" (5 ünite).
   Kazanım kodları kaynaktaki bölüm numaralarıdır. Düzeltmeler: Beytülhikme Abbasîler döneminde Bağdat'ta kuruldu (Şam Emevî başkentidir); Kitab-ı Mukaddes Ahd-i Atik ile Ahd-i Cedid'den (dört İncil, Resullerin İşleri, mektuplar, Vahiy) oluşur. Yahudilik bölümü kaynaktaki tek paragraftan genişletildi.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["11/din"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Kader, İrade ve Sorumluluk",
   "en": "Unit 1: Destiny, Will and Responsibility"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Kader, kaza ve sünnetullah",
     "en": "Destiny, decree and the laws of God"
    },
    "content": {
     "anlatim": "# Anahtar Kavramlar\n\n| Kavram | Anlamı |\n|---|---|\n| **Kader** | Allah'ın evrendeki her şeyi sonsuz **ilmi** ve kudretiyle **planlaması, ölçüyle takdir etmesi** |\n| **Kaza** | Takdir edilen planın zamanı ve yeri geldiğinde **gerçekleşmesi** |\n| **Küllî irade** | Allah'ın sınırsız iradesi |\n| **Cüz'î irade** | İnsanın sınırlı seçme gücü; insan bu yüzden **sorumludur** |\n\nİnsan; akıl ve irade sahibi, seçimlerinden sorumlu, **en güzel biçimde yaratılmış** varlıktır (Tîn, 4).\n\n# Sünnetullah — Evrensel Yasalar\n\nAllah'ın evrende koyduğu **değişmez** yasalar. Kur'an: \"Allah'ın kanununda hiçbir değişiklik bulamazsın.\" (Fetih, 23)\n\n| Yasa | Örnek |\n|---|---|\n| **Fiziksel** | Yer çekimi, gece-gündüzün oluşumu, Güneş ve Ay'ın bir hesaba göre hareketi (Rahman, 5) |\n| **Biyolojik** | Canlıların doğması, büyümesi, beslenmesi, üremesi, ölmesi |\n| **Toplumsal** | Toplumların yükselişi-çöküşü; \"**Adalet mülkün temelidir**\"; zulmün yıkıma götürmesi |\n\n# Rızık, Ömür ve Ecel\n\n- **Rızık:** Allah'ın canlılara verdiği maddi-manevi nimetler. Veren **Rezzâk** olan Allah'tır; ancak insan **helal yoldan çalışmalı**, sonra tevekkül etmelidir. Hz. Muhammed: En hayırlı kazanç **el emeğiyle** kazanılandır.\n- **Ömür:** Doğumla ölüm arasındaki süre.\n- **Ecel:** Ömrün sona erdiği an. \"Ecelleri geldiğinde ne bir an geri kalabilirler ne de öne geçebilirler.\" (A'râf, 34)",
     "ornekler": [
      {
       "soru": "Kader ile kaza arasındaki fark nedir? Bir örnekle açıklayınız.",
       "cozum": "**Kader** planlama ve takdirdir; **kaza** bu takdirin zamanı gelince gerçekleşmesidir. Ör. bir mimarın binayı projelendirmesi kadere, binanın inşa edilmesi kazaya benzetilir."
      },
      {
       "soru": "Sünnetullahın değişmez olması insana ne kazandırır?",
       "cozum": "Yasaların sabit olması evreni **öngörülebilir** kılar; insan bu yasaları keşfederek **bilim** yapar ve davranışlarının sonuçlarını hesaba katarak **sorumluluk** alır."
      }
     ],
     "ozet": [
      "Kader takdir, kaza gerçekleşme.",
      "Sünnetullah: fiziksel, biyolojik, toplumsal yasalar.",
      "Rızık için çalışmak, sonra tevekkül."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Kaderle ilgili kavramlar ve yanlış kader anlayışları",
     "en": "Concepts related to destiny and misconceptions"
    },
    "content": {
     "anlatim": "# Kaderle Bağlantılı Kavramlar\n\n- **Sabır:** Zorluklar karşısında direnç göstermek, acele etmemek. \"Sizi biraz korku, açlık, mal, can ve ürün eksilmesiyle deneriz; sabredenleri müjdele.\" (Bakara, 155). Allah'ın ismi: **es-Sabûr**.\n- **Hidayet:** Allah'ın doğru yolu göstermesi. **Dalalet:** İnsanın kendi iradesiyle bu yoldan sapması. \"Biz ona yolu gösterdik; ister şükredici olsun ister nankör.\" (İnsan, 3)\n- **Hayır ve şer:** Allah'ın rızasına uygun ve faydalı olan **hayır**; yasaklanan ve zarar veren **şer**. Görünüşte şer olan zorluklar **imtihan** vesilesi olabilir.\n- **Dua:** Kulun aczini kabul edip Allah'tan yardım istemesi. \"De ki: Duanız olmasa Rabbim size ne diye değer versin?\" (Furkan, 77)\n- **Tevekkül:** Üzerine düşeni yapıp **tedbiri aldıktan sonra** sonucu Allah'a bırakmak. Hadis: \"**Deveni bağla, sonra tevekkül et.**\"\n- **Rıza, imtihan, teslimiyet:** Başa gelene isyan etmeden razı olmak; hayatı imtihan bilinciyle karşılamak.\n\n# Yanlış Kader Anlayışları\n\n- Kaderin insanı **mecbur** kıldığını, iradenin olmadığını sanmak.\n- **Emek harcamadan** kazanç beklemek: \"Kaderimde varsa olur.\"\n- Başarısızlık ve hataları kadere yükleyip **sorumluluktan kaçmak**.\n\nKur'an: \"Başınıza gelen her musibet **kendi ellerinizle yaptıklarınız** yüzündendir; Allah çoğunu affeder.\" (Şûrâ, 30)",
     "ornekler": [
      {
       "soru": "Sınava hiç çalışmayan bir öğrencinin 'Kaderimde varsa geçerim' demesi neden yanlış bir kader anlayışıdır?",
       "cozum": "İnsan **cüz'î iradesiyle** çalışıp çalışmamayı seçer ve bundan sorumludur. Tevekkül **tedbirden sonra** gelir ('Deveni bağla, sonra tevekkül et'). Çalışmadan sonucu kadere bağlamak sorumluluktan kaçmaktır."
      }
     ],
     "ozet": [
      "Tevekkül: tedbirden sonra sonucu Allah'a bırakmak.",
      "Hidayet Allah'tan; dalalet insanın tercihi.",
      "Yanlış anlayış: emeksiz kazanç, sorumluluktan kaçış."
     ]
    }
   },
   {
    "id": "k3",
    "code": "1.3",
    "title": {
     "tr": "Akıl, irade ve sorumluluk; Bakara 284–286",
     "en": "Reason, will and responsibility; Baqarah 284–286"
    },
    "content": {
     "anlatim": "# Sorumluluk Sahibi Varlık Olarak İnsan\n\n- **Temyiz:** Söz ve davranışların sonuçlarını ayırt edebilme gücü.\n- **Tefrik:** Kavramlar arasındaki farkı ayırt edebilme yeteneği.\n- **Özgürlük:** Dış baskılardan bağımsız karar verebilmek; ancak **ahlaki ve toplumsal sınırları** vardır.\n- **Mükellef:** Dinî hükümlerle yükümlü kişi. Şartları: **akıllı olmak** ve **ergenlik çağına (bulûğ) ulaşmak**.\n\n# Bakara Suresi 284–286 (Âmenerrasûlü)\n\n285. ayet **inanç esaslarını** özetler: Allah'a, meleklere, kitaplara ve peygamberlere iman; \"İşittik ve itaat ettik.\"\n\n286. ayet:\n> \"Allah bir kimseyi ancak **gücünün yettiği** şeyle yükümlü kılar. Kazandığı iyilik kendi yararına, kötülük de kendi zararınadır. Rabbimiz! **Unutur ya da yanılırsak** bizi sorumlu tutma. Rabbimiz! Bize gücümüzün yetmeyeceği yükü yükleme; bizi affet, bağışla, bize acı...\"\n\n**Mesajlar:**\n- Sorumluluk **güç ve imkânla** sınırlıdır; İslam **kolaylık dinidir**.\n- Herkes **kendi** yaptığından sorumludur.\n- Unutma ve yanılma durumlarında sorumluluk kalkar.",
     "ornekler": [
      {
       "soru": "Bakara 286'ya göre ağır hasta birinin ayakta namaz kılamaması nasıl değerlendirilir?",
       "cozum": "Allah kimseyi **gücünün üstünde** yükümlü kılmaz; hasta oturarak ya da ima ile kılabilir. Sorumluluk imkânla sınırlıdır."
      }
     ],
     "ozet": [
      "Mükellefiyet şartları: akıl ve ergenlik.",
      "Temyiz ve tefrik sorumluluğun temeli.",
      "Bakara 286: güç yetecek kadar sorumluluk."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Din, Felsefe, Bilim ve Sanat",
   "en": "Unit 2: Religion, Philosophy, Science and Art"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Din kavramı ve farklı disiplinlerin yaklaşımı",
     "en": "The concept of religion and disciplinary approaches"
    },
    "content": {
     "anlatim": "# Din\n\n**Sözlükte:** itaat, ceza, mükâfat, kanun, yol.\n**Terim olarak:** Akıl sahiplerini **kendi özgür iradeleriyle** hayırlı olana yönelten **ilahi kurallar bütünü**. \"Din\" kelimesi Kur'an'da **90'dan fazla** yerde geçer.\n\n| Disiplin | Dine bakışı |\n|---|---|\n| **Din felsefesi** | Dinin iddialarını akılla inceler; insanın kozmik düzeni ve varoluşunu anlamlandırma çabası |\n| **Din psikolojisi** | Bireyin iç dünyasındaki inanç, duygu ve yaşantılar |\n| **Din sosyolojisi** | Dinin toplumu bir arada tutan, bütünleştirici işlevi |\n| **Din antropolojisi** | Kültürlerdeki inanç ve ritüeller; manevi varlıklara inanç |\n\n> Bu disiplinlerin hiçbiri dini **tek başına** tam olarak kuşatamaz; her biri bir boyutunu (bireysel, toplumsal, düşünsel) inceler. İslam'da din, **vahiy temelli bir hayat nizamıdır**.",
     "ornekler": [
      {
       "soru": "Bir araştırmacının ibadetlerin toplumsal dayanışmaya etkisini incelemesi hangi disiplinin konusudur?",
       "cozum": "**Din sosyolojisi**nin konusudur."
      }
     ],
     "ozet": [
      "Din: özgür iradeyle hayra yönelten ilahi kurallar.",
      "Felsefe, psikoloji, sosyoloji, antropoloji dini farklı yönlerden inceler.",
      "Hiçbiri dini tek başına kuşatamaz."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Din, felsefe ve bilim ilişkisi; İslam medeniyetinde bilim kurumları",
     "en": "Religion, philosophy and science; scientific institutions"
    },
    "content": {
     "anlatim": "# Üç Alan\n\n| Alan | Yöntem | Katkı |\n|---|---|---|\n| **Din** | Vahiy ve iman | Manevi ihtiyaçlar, hayatın **anlamı** |\n| **Bilim** | Deney, gözlem, test | Fiziksel yasaların açıklanması |\n| **Felsefe** | Akıl ve eleştiri | Varlık, bilgi ve değer alanlarında sistemli sorgulama |\n\nİslam düşüncesinde akıl ve bilim dinle çelişmez: \"Göklerin ve yerin yaratılışında, gece ile gündüzün birbiri ardınca gelişinde **akıl sahipleri için deliller** vardır.\" (Âl-i İmrân, 190)\n\n# İslam Medeniyetinde Bilim ve Eğitim Kurumları\n\n| Kurum | İşlev |\n|---|---|\n| **Cami / mescit** | İbadetin yanında ilk eğitim yeri; Mescid-i Nebevi'deki **Suffe** |\n| **Medrese** | Yükseköğretim kurumu; **Nizamiye Medreseleri** (Büyük Selçuklu, Nizamülmülk) |\n| **Beytülhikme** | Bağdat'ta (Abbasiler) **tercüme** ve ileri araştırma merkezi |\n| **Rasathane** | Astronomi gözlemleri — Meraga, Semerkant (Uluğ Bey), İstanbul (Takiyüddin) |\n| **Şifahane / darüşşifa** | Hastane ve tıp eğitimi — Divriği, Edirne II. Bayezid Darüşşifası |\n| **Kütüphane, darülhadis, darülkurra** | Kitap, hadis ve Kur'an eğitimi |\n\n**Önemli bilginler:** Harezmî (cebir), İbn Sina (tıp — *el-Kanun fi't-Tıb*), Bîrûnî (astronomi), İbnü'l-Heysem (optik), Farabi (felsefe, müzik), Cezerî (mekanik).",
     "ornekler": [
      {
       "soru": "Beytülhikme'nin İslam bilim tarihindeki önemi nedir?",
       "cozum": "Abbasiler döneminde Bağdat'ta kurulan Beytülhikme, Yunan, Hint ve Fars eserlerinin **Arapçaya tercüme** edildiği ve özgün araştırmaların yapıldığı merkezdir; bilgi birikimini koruyup geliştirmiş ve sonraki dönemlerde Avrupa'ya aktarılmasını sağlamıştır."
      }
     ],
     "ozet": [
      "Din anlam, bilim yasalar, felsefe akılla sorgulama.",
      "Âl-i İmrân 190: evren akıl sahiplerine delil.",
      "Kurumlar: medrese, Beytülhikme, rasathane, darüşşifa."
     ]
    }
   },
   {
    "id": "k3",
    "code": "2.3",
    "title": {
     "tr": "Din ve sanat; Âl-i İmrân 190–191",
     "en": "Religion and art; Al-i Imran 190–191"
    },
    "content": {
     "anlatim": "# Din ve Sanat\n\n**Sanat:** Duygu ve düşünceleri estetik biçimde ortaya koyma becerisi. Allah'ın **Cemîl** (güzel) ismi ve evrendeki kusursuz uyum İslam estetiğinin kaynağıdır. Hadis: \"Allah güzeldir, güzeli sever.\"\n\n**İslam sanatları:**\n- **Hat:** Güzel yazı sanatı (Şeyh Hamdullah, Hafız Osman).\n- **Tezhip:** Altın ve boyalarla süsleme.\n- **Ebru:** Su üzerine boyalarla desen.\n- **Çini:** Sırlı seramik (İznik, Kütahya).\n- **Minyatür**, **kündekari** (geçme ahşap), **mimari** (Mimar Sinan — Selimiye), **musiki** (Itrî).\n\n# Âl-i İmrân 190–191\n\n> \"Göklerin ve yerin yaratılışında, gece ile gündüzün birbiri ardınca gelişinde akıl sahipleri için elbette ibretler vardır. Onlar ayakta dururken, otururken ve yanları üzerine yatarken Allah'ı anarlar, göklerin ve yerin yaratılışı hakkında **düşünürler**: 'Rabbimiz! Sen bunu **boş yere yaratmadın**. Seni tenzih ederiz; bizi cehennem azabından koru.'\"\n\n**Mesajlar:** Evreni gözlemlemek ve **tefekkür** etmek; evrenin bir **amaçla** yaratıldığı bilinci; zikir ile düşünmenin birlikteliği.",
     "ornekler": [
      {
       "soru": "İslam sanatında soyut motiflerin (geometrik desen, rumi) yaygın olmasının bir nedeni nedir?",
       "cozum": "İslam sanatı **tevhit** düşüncesiyle sonsuzluğu ve evrendeki düzeni simgeleyen **soyut ve geometrik** anlatımı tercih etmiştir; özellikle ibadet mekânlarında canlı tasvirinden kaçınılmıştır."
      }
     ],
     "ozet": [
      "Allah Cemîl'dir, güzeli sever.",
      "Hat, tezhip, ebru, çini, mimari, musiki.",
      "Âl-i İmrân 190–191: tefekkür; evren boşuna yaratılmadı."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: İslam Medeniyeti ve Gönül Coğrafyamız",
   "en": "Unit 3: Islamic Civilization and Our Cultural Geography"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Medeniyetin oluşumu ve İslam medeniyetinin havzaları",
     "en": "Formation of civilization and centers of Islamic civilization"
    },
    "content": {
     "anlatim": "# Medeniyet\n\nArapça **medine** (şehir) kelimesinden türemiştir. Toplumların düzenli, barış ve huzur içinde **yerleşik hayat** sürmesini sağlayan maddi ve manevi değerler bütünü.\n\n| Maddi unsurlar | Manevi unsurlar |\n|---|---|\n| Mimari, yazı, bilim, teknoloji, sanat | Din, eğitim, ahlak, adalet, toplumsal dayanışma (**vakıflar**) |\n\n**Kültür–medeniyet farkı:** Kültür daha çok **özgün ve yerel**; medeniyet **evrensel** nitelikli ve kültürlerin birikimiyle oluşur.\n\n# İslam Medeniyetinin Havzaları\n\n1. **Hicaz:** Mekke ve Medine; İslam'ın doğduğu, Kâbe'nin bulunduğu ilk merkez.\n2. **Kudüs:** Birçok peygamberin tevhit mücadelesi verdiği; **Mescid-i Aksa** ve **Kubbetü's-Sahra**.\n3. **Şam ve Bağdat:** Şam **Emevîlerin**, Bağdat **Abbasîlerin** başkenti; Bağdat'ta **Beytülhikme** kuruldu, felsefe ve pozitif bilimler zirveye ulaştı.\n4. **Horasan, Türkistan, Mâverâünnehir:** Buhara, Semerkant; **Farabi, İbn Sina, Bîrûnî, Harezmî, İmam Mâtürîdî** gibi âlimlerin yurdu.\n5. **Anadolu, Balkanlar, Hint alt kıtası, Kuzey Afrika ve Endülüs:** Kurtuba Camii, **Elhamra Sarayı** (Endülüs); Selçuklu ve Osmanlı ile Anadolu ve Balkanlar.\n\n# Horasan, Anadolu ve Rumeli Erenleri\n\n| Kişi | Katkısı |\n|---|---|\n| **Ahmed Yesevî** | \"Pîr-i Türkistan\"; *Divan-ı Hikmet*; Türk tasavvuf geleneğinin kurucusu |\n| **Hacı Bektaş Velî** | *Makâlât*; sevgi, birlik, hoşgörü |\n| **Ahi Evran** | **Ahilik** teşkilatı; meslek ahlakı ve dürüstlük |\n| **Yunus Emre** | İlahi aşk ve insan sevgisi; \"Yaratılanı severiz Yaratandan ötürü\" |\n| **Mevlânâ** | *Mesnevî*, *Divan-ı Kebîr*; evrensel hoşgörü |\n| **Hacı Bayram Velî** | Çalışma, alın teri ve toplumsal dayanışma; Bayramiyye |",
     "ornekler": [
      {
       "soru": "Ahilik teşkilatının toplumsal hayata katkısı nedir?",
       "cozum": "Esnaf ve zanaatkârları **meslek ahlakı**, dürüstlük, kaliteli üretim ve dayanışma ilkeleriyle örgütlemiş; usta-çırak ilişkisiyle meslek eğitimi vermiştir."
      }
     ],
     "ozet": [
      "Medeniyet: medine (şehir); maddi + manevi unsurlar.",
      "Havzalar: Hicaz, Kudüs, Şam-Bağdat, Horasan-Mâverâünnehir, Anadolu-Endülüs.",
      "Erenler: Yesevî, Hacı Bektaş, Ahi Evran, Yunus, Mevlânâ, Hacı Bayram."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "İslam medeniyetinin bugünü ve geleceği; Rum 9",
     "en": "Islamic civilization today and tomorrow; Rum 9"
    },
    "content": {
     "anlatim": "# Gönül Coğrafyasında Kurumlar\n\n| Kurum | Faaliyet |\n|---|---|\n| **TİKA** | Eğitim, sağlık, tarım, içme suyu projeleri; cami, türbe, köprü restorasyonları |\n| **YTB** | Soydaş ve akraba topluluklarla bağlar; **Türkiye Bursları** |\n| **Yunus Emre Enstitüsü** | Yabancılara Türkçe öğretimi; kültür ve sanat tanıtımı |\n| **Türkiye Maarif Vakfı** | Yurt dışında okul öncesinden üniversiteye eğitim kurumları |\n| **Türkiye Diyanet Vakfı** | Cami, Kur'an kursu, küresel insani yardım; \"İnsanların en hayırlısı insanlara faydalı olandır.\" |\n\n# Rum Suresi 9. Ayet\n\n> \"Yeryüzünde gezip kendilerinden öncekilerin sonunun nasıl olduğuna bakmadılar mı? Onlar bunlardan daha güçlüydüler; toprağı sürüp işlemişler, onu bunların imar ettiğinden daha çok imar etmişlerdi. Peygamberleri onlara apaçık delillerle gelmişti. Allah onlara zulmedecek değildi, fakat onlar kendilerine zulmediyorlardı.\"\n\n**Mesajlar:** Maddi güç ve teknoloji, **ahlak ve adaletle** desteklenmezse medeniyetler yıkılır; **tarihten ders çıkarmak** gerekir.",
     "ornekler": [
      {
       "soru": "Rum 9. ayetin günümüz toplumlarına mesajı nedir?",
       "cozum": "Yalnızca **maddi kalkınma** yeterli değildir; adalet, ahlak ve manevi değerlerden kopan toplumlar güçlü olsalar da çöküşe sürüklenebilir."
      }
     ],
     "ozet": [
      "TİKA, YTB, YEE, Maarif Vakfı, TDV.",
      "Gönül coğrafyası ile dayanışma.",
      "Rum 9: ahlaksız güç yıkılır; tarihten ders."
     ]
    }
   },
   {
    "id": "k3",
    "code": "3.3",
    "title": {
     "tr": "İslam medeniyetinde şehir, vakıf ve sanat",
     "en": "City, waqf and art in Islamic civilisation"
    },
    "content": {
     "anlatim": "# İslam Şehrinin Yapısı\n\nMerkezde **cami**, çevresinde **çarşı (bedesten, han)**, **medrese**, **hamam**, **imaret** ve mahalleler. Şehirler bilim ve ticaretin merkezi oldu: **Bağdat, Kurtuba, Kahire, Semerkant, Buhara, Isfahan, İstanbul**.\n\n# Vakıf Sistemi\n\n**Vakıf:** Bir malın gelirinin, sahibinin isteğiyle **kalıcı olarak** hayır hizmetine ayrılması. **Vakfiye**, vakfın şartlarını belirleyen belgedir.\n| Hizmet alanı | Örnek |\n|---|---|\n| Eğitim | Medreseler, kütüphaneler, sıbyan mektepleri |\n| Sağlık | **Darüşşifa**lar (Edirne II. Bayezid Darüşşifası — müzikle tedavi) |\n| Sosyal yardım | İmaretler (aşevleri), **sadaka taşları**, kervansaraylar |\n| Çevre ve hayvanlar | Göçmen kuşlar için vakıflar, **kuş evleri**, su kuyuları, çeşmeler |\n\nVakıflar devlet yükünü hafifletmiş, **toplumsal dayanışmayı** kurumsallaştırmıştır. Bugün **Vakıflar Genel Müdürlüğü** tarihî vakıf eserlerini korur.\n\n# Sanat\n\n- **Mimari:** Kubbe, minare, avlu; **Mimar Sinan** — Şehzade (çıraklık), **Süleymaniye** (kalfalık), **Selimiye** (ustalık).\n- **Hat (güzel yazı):** Kur'an'a saygıdan doğdu; **Şeyh Hamdullah**, **Hâfız Osman**.\n- **Tezhip, minyatür, ebru, çini** (İznik), **musiki** (tekke ve saray müziği).\n- İslam sanatında **soyut ve geometrik** motifler (arabesk, rumi), **sonsuzluk** fikrini yansıtır.",
     "ornekler": [
      {
       "soru": "Osmanlı'da göçmen kuşlara bakan vakıfların bulunması vakıf anlayışı hakkında ne gösterir?",
       "cozum": "Vakıf hizmetlerinin yalnızca insanlarla sınırlı kalmayıp **tüm canlıları ve çevreyi** kapsadığını; merhametin dinî ve toplumsal bir değer olarak kurumsallaştığını gösterir."
      },
      {
       "soru": "Mimar Sinan'ın “ustalık eserim” dediği yapı hangisidir ve nerededir?",
       "cozum": "**Selimiye Camii**, **Edirne**."
      }
     ],
     "ozet": [
      "Vakıf: malın gelirinin kalıcı olarak hayra ayrılması; vakfiye şartları belirler.",
      "Darüşşifa, imaret, sadaka taşı, kuş evleri.",
      "Sinan: Şehzade çıraklık, Süleymaniye kalfalık, Selimiye ustalık."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: İnançla İlgili Meseleler",
   "en": "Unit 4: Issues Related to Faith"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "İnançla ilgili felsefi yaklaşımlar",
     "en": "Philosophical approaches related to faith"
    },
    "content": {
     "anlatim": "# Felsefi Akımlar\n\n| Akım | Temel iddia |\n|---|---|\n| **Teizm** | Evreni yaratan, ona müdahale eden ve **vahiy gönderen** tek Tanrı'ya inanç |\n| **Deizm** | Tanrı evreni yaratmıştır ama **müdahale etmez**; vahiy ve peygamberliği kabul etmez |\n| **Materyalizm** | Varlık yalnızca **maddedir**; ruh ve metafizik gerçek dışıdır |\n| **Pozitivizm** | Yalnızca **deney ve gözlemle** doğrulanan bilgi geçerlidir; metafizik anlamsızdır (Comte) |\n| **Sekülarizm** | Hayatın ve toplumsal kurumların **dinden bağımsızlaşması**; dinin bireysel vicdana çekilmesi |\n| **Agnostisizm** | Tanrı'nın varlığı ya da yokluğu hakkında **kesin bilgi edinilemez** |\n| **Ateizm** | Tanrı'nın varlığını **reddeder** |\n| **Nihilizm** | Değerlerin, ahlakın ve inançların **anlamsız** olduğunu savunur |\n| **Transhümanizm** | İnsanı teknolojiyle biyolojik sınırlarından kurtarıp dönüştürmeyi, ölümsüzlüğü hedefler |\n\n> Bu akımlar kendi **tarihî ve kültürel bağlamlarında** (ör. Avrupa'da kilise–bilim çatışması) değerlendirilmelidir. **İslam inancına** göre evrenin yaratıcısı Allah'tır, evreni **başıboş bırakmamış**; vahiy ve peygamberlerle insanlığa rehberlik etmiştir. Ahiret inancı hayatı bütüncül olarak anlamlandırır.",
     "ornekler": [
      {
       "soru": "Deizm ile İslam'ın Allah anlayışı arasındaki temel fark nedir?",
       "cozum": "Deizm Tanrı'nın evrene ve insana **müdahale etmediğini**, vahyi ve peygamberleri kabul etmediğini savunur. İslam'da Allah evreni **sürekli yönetir**, vahiy gönderir ve peygamberlerle insanlara yol gösterir."
      }
     ],
     "ozet": [
      "Teizm vahiy kabul eder; deizm etmez.",
      "Materyalizm, pozitivizm metafiziği reddeder.",
      "Agnostisizm bilinemezcilik; nihilizm değer reddi."
     ]
    }
   },
   {
    "id": "k2",
    "code": "4.2",
    "title": {
     "tr": "Kötülük problemi (teodise)",
     "en": "The problem of evil (theodicy)"
    },
    "content": {
     "anlatim": "# Kötülük Problemi\n\n**Teodise** (Tanrı'nın adaleti): \"Her şeye gücü yeten ve mutlak iyi bir Tanrı varsa dünyada acı, hastalık ve kötülük neden var?\" Ateizmin önemli argümanlarından biridir.\n\n**Kötülük türleri:**\n- **Ahlaki kötülük:** İnsanın iradesiyle yaptığı (zulüm, savaş, hırsızlık).\n- **Doğal kötülük:** Deprem, sel, hastalık gibi.\n\n# İslam Düşüncesindeki Cevaplar\n\n1. **İmtihan dünyası:** \"O, hanginizin daha güzel amel yapacağını sınamak için ölümü ve hayatı yaratandır.\" (Mülk, 2)\n2. **İnsan iradesi:** Ahlaki kötülüğün kaynağı insanın yanlış tercihleridir. \"İnsanların kendi elleriyle yaptıkları yüzünden karada ve denizde fesat ortaya çıktı.\" (Rum, 41)\n3. **İlahi hikmet:** Doğal olaylar hikmetle yaratılmıştır; sınırlı insan aklı her şeyin nihai amacını hemen kavrayamaz. Deprem bir **doğa yasasıdır**; zarar büyük ölçüde **tedbirsizlik** (çürük yapı) ile ilgilidir.\n4. **Zıtlıkla anlama:** İyilik ve güzellik, zıtlarıyla daha iyi fark edilir.\n\n> Allah **mutlak adildir** ve kullarına zulmetmez (Yunus, 44).",
     "ornekler": [
      {
       "soru": "Depremde yıkılan binaların çoğunun yönetmeliğe aykırı olması kötülük problemi açısından neyi gösterir?",
       "cozum": "Deprem doğal bir **yasadır (sünnetullah)**; can kayıplarının büyük kısmı ise **insan iradesiyle** alınmayan tedbirlerden (çürük yapı, denetimsizlik) kaynaklanır. Bu, ahlaki sorumluluğun insanda olduğunu gösterir."
      }
     ],
     "ozet": [
      "Teodise: kötülük varken Tanrı'nın iyiliği.",
      "Cevaplar: imtihan, insan iradesi, ilahi hikmet.",
      "Ahlaki kötülük insandan; doğa olayları yasa gereği."
     ]
    }
   },
   {
    "id": "k3",
    "code": "4.3",
    "title": {
     "tr": "Yeni dinî hareketler, din istismarı, İslamofobi; Hadid 1–5",
     "en": "New religious movements, exploitation of religion, Islamophobia; Hadid 1–5"
    },
    "content": {
     "anlatim": "# Din İstismarı\n\nDinî kavramların ve kutsal değerlerin **kişisel, siyasi ya da ekonomik çıkar** için kötüye kullanılması. İstismarcılar **yardım, bağış, kutsal rüya, mehdilik, kurtarıcılık** gibi söylemlerle insanları aldatır.\n\n**Korunma yolları:** Dinin **sahih kaynaklarını** (Kur'an ve sünnet) doğru öğrenmek, eleştirel düşünmek, akla ve bilime aykırı iddialara şüpheyle yaklaşmak, sorgulanamaz liderlere karşı dikkatli olmak.\n\n# Yeni Dinî Hareketler\n\n20. yüzyılda geleneksel dinlerin dışında ortaya çıkan, Hristiyanlık ya da Uzak Doğu mistisizmi (reiki, meditasyon vb.) unsurlarını harmanlayan **kült ve tarikat benzeri** yapılar. Özellikleri: **karizmatik lider**, gizli ritüeller, **kıyamet** vurgusu, üyeleri toplumdan yalıtma.\n\n**Din istismarına dayalı terör örgütleri:** Ders kitabında dinî kavramları çarpıtarak çıkar ve terör ağı kuran **FETÖ** ve şiddeti İslam'a mal eden **DEAŞ** örnek olarak verilir.\n\n# İslamofobi\n\nİslam ve Müslümanlara karşı üretilen **korku, nefret ve düşmanlık**. Bazı medya organları ve siyasi söylemlerle körüklenir; ayrımcılığa yol açar ve **insan haklarına aykırıdır**.\n\n# Hadid Suresi 1–5\n\n- Göklerde ve yerde olan her şey Allah'ı **tesbih** eder.\n- 3. ayet: Allah **Evvel** (başlangıcı olmayan), **Âhir** (sonu olmayan), **Zâhir** (varlığı apaçık), **Bâtın** (mahiyeti gizli) olandır.\n- 4. ayet: \"**Nerede olursanız olun O sizinle beraberdir**; Allah yaptıklarınızı görür.\" → ilahi denetim bilinci, sorumluluk.",
     "ornekler": [
      {
       "soru": "'Bağış yaparsan tüm dertlerin biter, rüyamda gördüm' diyen birine karşı nasıl bir tutum takınılmalıdır?",
       "cozum": "Bu bir **din istismarı** göstergesidir. İslam'da kurtuluş kişinin kendi **iman ve amelleriyle**dir; rüya dinî hüküm kaynağı değildir. İddia sahih kaynaklarla karşılaştırılmalı ve **eleştirel** yaklaşılmalıdır."
      }
     ],
     "ozet": [
      "Din istismarı: kutsalı çıkar için kullanmak.",
      "Yeni dinî hareketler: karizmatik lider, kıyamet vurgusu.",
      "Hadid 3: Evvel, Âhir, Zâhir, Bâtın; Hadid 4: O sizinle beraberdir."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Ünite: Yahudilik ve Hristiyanlık",
   "en": "Unit 5: Judaism and Christianity"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Yahudilik",
     "en": "Judaism"
    },
    "content": {
     "anlatim": "# Yahudilik\n\n- Kökeni **Hz. İbrahim**'e dayanır; dinin temel öğretileri **Hz. Musa**'ya indirilen vahye dayanır. **Etnik ve millî kimlik** taşıyan, bilinen en eski **tek tanrılı (semavi)** dinlerdendir. Adı Hz. Yakup'un oğlu **Yahuda**'dan gelir.\n- **Kutsal metinler:** **Tanah** (Ahd-i Atik) — Tevrat (Tora, Musa'nın beş kitabı), Neviim (peygamberler), Ketuvim (yazılar). Sözlü gelenek ve yorumların yazıya geçirilmesiyle oluşan **Talmud**.\n- **İnanç esasları:** Tek Tanrı (**Yahve**), seçilmiş halk inancı, **Mesih** beklentisi, **On Emir**, ahiret inancı. Maimonides 13 inanç esasını sistemleştirmiştir.\n- **İbadet yeri:** **Sinagog** (havra). Din adamı: **haham** (rabbi).\n- **Ritüeller:** Günlük dualar, **Şabat** (cumartesi tatili), **koşer** beslenme kuralları, sünnet.\n- **Bayramlar:** **Hamursuz (Pesah)** — Mısır'dan çıkış; **Yom Kippur** — kefaret günü; Roş Haşana (yılbaşı); Haftalar Bayramı (Şavuot); Çardak Bayramı (Sukot).\n- **Mezhepler:** **Ortodoks** (geleneğe sıkı bağlı), **Reform** (modern yorum), **Muhafazakâr** (ılımlı orta yol).\n- **Sembol:** Davut Yıldızı, **menora** (yedi kollu şamdan).",
     "ornekler": [
      {
       "soru": "Yahudiliğin 'etnik' bir din olarak nitelendirilmesinin nedeni nedir?",
       "cozum": "Yahudilik büyük ölçüde **İsrailoğulları soyuna** bağlı bir kimlikle tanımlanır; **misyonerlik yapmaz** ve dine giriş genellikle doğumla (anne soyu) belirlenir."
      }
     ],
     "ozet": [
      "Hz. İbrahim ve Hz. Musa; kutsal metin Tanah ve Talmud.",
      "Sinagog, haham, Şabat, koşer.",
      "Mezhepler: Ortodoks, Reform, Muhafazakâr."
     ]
    }
   },
   {
    "id": "k2",
    "code": "5.2",
    "title": {
     "tr": "Hristiyanlık",
     "en": "Christianity"
    },
    "content": {
     "anlatim": "# Hristiyanlık\n\nHz. **İsa**'nın peygamberliği (Hristiyan inancına göre ilahlığı ve **mesihliği**) etrafında şekillenen dindir. Pavlus'un (Pavlus) misyon faaliyetleri dinin yayılmasında belirleyici olmuştur.\n\n**Kutsal kitap: Kitab-ı Mukaddes**\n- **Ahd-i Atik** (Eski Ahit — Yahudilerle ortak)\n- **Ahd-i Cedid** (Yeni Ahit): Dört İncil (**Matta, Markos, Luka, Yuhanna**), Resullerin İşleri, Mektuplar ve Vahiy.\n\n**Temel inançlar:**\n- **Teslis:** Baba, Oğul ve Kutsal Ruh — tek Tanrı'nın üç unsuru.\n- **Enkarnasyon:** Tanrı'nın İsa'da **beden alması**.\n- **Asli günah ve kefaret:** Hz. Âdem'den gelen günahın, İsa'nın çarmıhta ölmesiyle bağışlandığı inancı.\n- **Diriliş ve ikinci geliş.**\n\n> İslam'a göre Hz. İsa Allah'ın **kulu ve peygamberidir**; teslis kabul edilmez ve her insan yalnızca **kendi günahından** sorumludur.\n\n**Sakramentler (kutsal ayinler):** **Vaftiz** ve **Evharistiya (Komünyon / Aşai Rabbani)** en temelleridir; Katolik ve Ortodokslarda toplam yedi sakrament vardır.\n\n**İbadet yeri:** Kilise. **Bayramlar:** **Noel** (İsa'nın doğumu), **Paskalya** (dirilişi).\n\n**Mezhepler:**\n| Mezhep | Özellik |\n|---|---|\n| **Katoliklik** | Merkez Vatikan, **Papa**'nın otoritesi |\n| **Ortodoksluk** | Doğu kiliseleri; 1054'te Katolik kilisesinden ayrıldı; patrikler |\n| **Protestanlık** | 16. yy'da **Martin Luther** reformu; Papa otoritesini ve endüljansı reddeder, kutsal kitabı temel alır |",
     "ornekler": [
      {
       "soru": "Protestanlığın ortaya çıkmasının başlıca nedeni nedir?",
       "cozum": "16. yüzyılda Katolik kilisesinin **endüljans** (günah çıkarma belgesi) satışı ve Papa'nın mutlak otoritesine tepki olarak **Martin Luther**'in başlattığı reform hareketidir."
      }
     ],
     "ozet": [
      "Kitab-ı Mukaddes: Ahd-i Atik + Ahd-i Cedid (4 İncil…).",
      "Teslis, enkarnasyon, kefaret; vaftiz ve evharistiya.",
      "Katolik (Papa), Ortodoks (1054), Protestan (Luther)."
     ]
    }
   },
   {
    "id": "k3",
    "code": "5.3",
    "title": {
     "tr": "Yahudilik ve Hristiyanlıkta ibadet, kutsal günler ve İslam ile karşılaştırma",
     "en": "Worship and holy days in Judaism and Christianity, compared with Islam"
    },
    "content": {
     "anlatim": "# Yahudilik\n\n| Konu | Açıklama |\n|---|---|\n| Kutsal metin | **Tanah** (Tevrat, Neviim, Ketuvim) ve **Talmud** |\n| İbadet yeri | **Sinagog** (havra) |\n| Kutsal gün | **Şabat** (cuma gün batımından cumartesi gün batımına; çalışmak yasak) |\n| Bayramlar | **Pesah** (Hamursuz — Mısır'dan çıkış), **Yom Kippur** (Kefaret günü, oruç), **Roş Haşana** (Yılbaşı), **Hanuka** |\n| Diğer | **Koşer** (dinen uygun yiyecek), sünnet (**brit mila**), bar/bat mitzva (dinî ergenlik) |\n\n# Hristiyanlık\n\n| Konu | Açıklama |\n|---|---|\n| Kutsal metin | **Kitab-ı Mukaddes**: Eski Ahit + **Yeni Ahit** (4 İncil: Matta, Markos, Luka, Yuhanna) |\n| İnanç | **Teslis** (Baba–Oğul–Kutsal Ruh), **ilk günah**, Hz. İsa'nın kurtarıcılığı |\n| İbadet yeri | Kilise |\n| Kutsal gün | **Pazar** |\n| Sakramentler | **Vaftiz**, **Evharistiya (komünyon/Aşai Rabbani)**, evlilik vb. |\n| Bayramlar | **Noel** (doğum), **Paskalya** (diriliş inancı) |\n| Mezhepler | **Katoliklik** (Papa), **Ortodoksluk** (patrikler), **Protestanlık** (Luther, 1517) |\n\n# İslam ile Karşılaştırma\n\n- Üç din de **Hz. İbrahim**'e bağlanır (**İbrahimî dinler**) ve tek Tanrı inancını esas alır.\n- İslam'da Hz. İsa **peygamberdir**; teslis ve ilk günah kabul edilmez, **her insan kendi yaptığından sorumludur**.\n- İslam'da haftalık topluca ibadet **cuma namazı**dır; dinlenme günü gibi bir yasak öngörülmez.",
     "ornekler": [
      {
       "soru": "Yahudilikte Şabat günü hangi zaman dilimidir ve ne yasaktır?",
       "cozum": "**Cuma gün batımından cumartesi gün batımına** kadar sürer; bu sürede **çalışmak** ve iş sayılan pek çok eylem yasaktır."
      },
      {
       "soru": "Hristiyanlıktaki “ilk günah” inancı ile İslam'ın bu konudaki yaklaşımını karşılaştırınız.",
       "cozum": "Hristiyanlığa göre Âdem'in günahı tüm insanlığa geçmiş, kurtuluş Hz. İsa ile mümkündür. İslam'da günah **kişiseldir**, kimse başkasının günahını yüklenmez; Hz. Âdem tövbe etmiş ve **affedilmiştir**."
      }
     ],
     "ozet": [
      "Yahudilik: Tanah–Talmud, sinagog, Şabat, Pesah, Yom Kippur.",
      "Hristiyanlık: Yeni Ahit, teslis, kilise, pazar, Noel–Paskalya; Katolik–Ortodoks–Protestan.",
      "İslam'da günah kişiseldir; Hz. İsa peygamberdir."
     ]
    }
   }
  ]
 }
];
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"11/din","u":"u1","o":"k1","m":"## Kader ve Kaza İlişkisi\nSünnetullah üç alanda örneklenir: **fiziksel** (yer çekimi), **biyolojik** (doğma, büyüme, ölüm), **toplumsal** (adaletin güven, zulmün çöküş getirmesi). Yasalar bilindiği için tedbir alınabilir; \"kader\" demek yasaları yok saymak değildir.","q":[{"soru":"Emniyet kemeri takmayan birinin yaralanınca \"kaderim buymuş\" demesini değerlendir.","cozum":"Çarpmada gövdenin savrulması fiziksel bir yasadır ve tedbir insanın sorumluluğudur. Tedbir almadan sonucu kadere yüklemek sorumluluktan kaçıştır."}],"s":["Kader ölçü ve plan, kaza onun gerçekleşmesidir."],"g":[{"h":"Kader ve Kaza İlişkisi","s":"akis | Kavramların sırası | İlim: Allah'ın her şeyi bilmesi > Kader: ölçü ve plan > Kaza: zamanı gelince gerçekleşmesi > Sünnetullah: evrendeki düzen"}]},{"c":"11/din","u":"u1","o":"k2","m":"## Tevekkülün Doğru Sırası\n\"Önce deveni bağla, sonra tevekkül et\" anlamındaki hadis bu sırayı özetler. **Cebriye** insanın iradesini yok sayar, **Mu'tezile** kulun eylemini kendisinin yarattığını savunur; **Mâtürîdî** ve **Eş'arî** anlayışlar insan iradesi ile ilahi yaratma arasında denge kurar.","q":[{"soru":"Sınava çalışmadan yalnız dua eden öğrencinin tutumu tevekkül müdür?","cozum":"Değildir. Tevekkül, gerekli çalışma ve hazırlıktan sonra sonucu Allah'a bırakmaktır; çalışma basamağı atlanmıştır."}],"s":["Tevekkül, tedbirin alternatifi değil devamıdır."],"g":[{"h":"Tevekkülün Doğru Sırası","s":"akis | Tevekkül | Azim: karar ver > Çalışma ve tedbir > Dua > Sonuca rıza"},{"h":"Tevekkülün Doğru Sırası","s":"karsi | Doğru ve yanlış anlayış | Doğru / Yanlış ; Tevekkül: elinden geleni yapıp güvenmek / hiçbir şey yapmadan beklemek ; Rızık: çalışarak aramak / \"nasipse gelir\" deyip oturmak ; Hastalık: tedavi olmak / tedaviyi kadere aykırı görmek"}]},{"c":"11/din","u":"u1","o":"k3","m":"## İradeden Sorumluluğa\n**Küllî irade** Allah'ın sınırsız iradesi, **cüzî irade** insana verilen sınırlı seçme gücüdür. İnsan doğduğu yeri ve ırkını seçmez, bunlardan sorumlu tutulmaz; doğruluk, emek, söz gibi seçtiklerinden sorumludur. Bakara 286. ayet, kimseye gücünün üstünde yükümlülük verilmeyeceğini bildirir.","q":[{"soru":"Uykusunda ya da unutarak yapılan bir davranıştan sorumluluk neden kalkar?","cozum":"Bilinçli seçim (irade) yoktur. Sorumluluk akıl, irade ve güç bulunduğunda doğar."}],"s":["Cüzî irade, insanın sorumluluğunun temelidir."],"g":[{"h":"İradeden Sorumluluğa","s":"akis | Sorumluluğun koşulları | Akıl: ayırt eder > İrade: seçer > Güç: yapabilir > Sorumluluk: sonucunu üstlenir"},{"h":"İradeden Sorumluluğa","s":"karsi | Neyden sorumluyuz? | Sorumlu değil / Sorumlu ; Örnek: doğum yeri, göz rengi / yalan, yardım, çalışma ; Neden: seçim yok / akıl ve irade var"}]},{"c":"11/din","u":"u2","o":"k1","m":"## Aynı Olguya Farklı Sorular\nBir bilim dalının tanımı dinin bütününü değil, o dalın baktığı **yönü** anlatır. Kurban ibadetinde sosyolog dayanışmayı, psikolog paylaşma duygusunu, ilahiyatçı ibadetin anlamını inceler.","q":[{"soru":"\"Ramazan ayında toplumsal yardımlaşma artar.\" önermesini hangi dal, hangi yöntemle inceler?","cozum":"Din sosyolojisi; anket, gözlem ve yardım kuruluşlarının verileriyle. Önerme inancın doğruluğuna değil toplumsal etkisine ilişkindir."}],"s":["Disiplinler dine farklı sorularla yaklaşır; tanımları birbirini tamamlar."],"g":[{"h":"Aynı Olguya Farklı Sorular","s":"karsi | Disiplinlerin dine bakışı | Sorduğu soru ; Din sosyolojisi: din toplumu nasıl etkiler? ; Din psikolojisi: birey dini nasıl yaşar? ; Din felsefesi: inanç akılla temellendirilebilir mi? ; Dinler tarihi: dinler nasıl gelişti, ne söyler? ; İlahiyat: inanan için ne anlama gelir?"}]},{"c":"11/din","u":"u2","o":"k2","m":"## Bilgi Alanlarını Karıştırmamak\nBîrûnî, İbn Sînâ, İbnü'l-Heysem gibi bilginler dinî ilimlerle doğa bilimlerini birlikte çalışmıştır. İbnü'l-Heysem görmenin gözden çıkan ışınla değil, cisimden gelen ışıkla olduğunu deneyle savunmuştur.","q":[{"soru":"\"Yağmur nasıl oluşur?\" ile \"Yağmura neden şükredilir?\" soruları hangi alanlara aittir?","cozum":"İlki bilimin (buharlaşma, yoğuşma), ikincisi dinin (nimet ve anlam) sorusudur. Yanıtlar farklı düzeydedir; biri diğerini geçersiz kılmaz."}],"s":["Bilim \"nasıl\", din \"niçin ve nasıl yaşamalı\" sorularına yönelir."],"g":[{"h":"Bilgi Alanlarını Karıştırmamak","s":"karsi | Din, felsefe ve bilim | Din / Felsefe / Bilim ; Kaynak: vahiy / akıl / gözlem, deney ; Soru: nasıl yaşamalı, niçin varız? / varlık, bilgi, değer nedir? / nasıl işler? ; Sınama: iman ve yorum / gerekçe / ölçme, tekrar"},{"h":"Bilgi Alanlarını Karıştırmamak","s":"zaman | Kurumlar | 832: Beytülhikme (Bağdat) ; 859: Karaviyyin (Fas) ; 970'ler: Ezher (Kahire) ; 1067: Nizamiye Medresesi (Bağdat) ; 1259: Meraga Gözlemevi ; 1421: Uluğ Bey Medresesi (Semerkant)"}]},{"c":"11/din","u":"u2","o":"k3","m":"## Sanatta Tevhid\nGeometrik desenin sonsuza uzanır gibi tekrarlanması **sonsuzluk ve birlik** düşüncesini çağrıştırır. Âl-i İmrân 190–191. ayetler göklerin ve yerin yaratılışı üzerine **düşünmeye** çağırır; sanat ve bilim bu düşünmenin iki yolu sayılabilir.","q":[{"soru":"Selimiye Camii'nde kubbenin mekânı tek örtü altında toplaması nasıl yorumlanır?","cozum":"Cemaati bölünmeden bir araya getirir; mimari çözüm, birlik düşüncesiyle uyumlu biçimde yorumlanmıştır."}],"s":["Geometrik tekrar sonsuzluk ve birlik düşüncesini çağrıştırır."],"g":[{"h":"Sanatta Tevhid","s":"agac | İslam sanatının dalları | İslam sanatı ; Yazı: hat ; Süsleme: tezhip, ebru, çini ; Ses: musiki, tilavet ; Yapı: cami, külliye, köprü"},{"h":"Sanatta Tevhid","s":"cizim | Bir karenin döndürülmesiyle oluşan sekiz köşeli yıldız | cokgen 1,1 -1,1 -1,-1 1,-1 ; cokgen 1.414,0 0,1.414 -1.414,0 0,-1.414 ; cember 0,0 1.414"}]},{"c":"11/din","u":"u3","o":"k1","m":"## Havzaları Haritada Görmek\nMedeniyet, farklı kültürlerin katkısıyla büyüdü: Yunancadan çeviriler, Hint rakamları, Fars edebiyatı, Türk mimarisi. **Horasan erenleri** (Ahmed Yesevî'nin izinden gidenler), Anadolu ve Balkanlar'da tekke ve zaviyelerle yerleşmenin ve toplumsal kaynaşmanın öncüleri oldu.","q":[{"soru":"Hacı Bektaş Veli, Yunus Emre ve Sarı Saltuk'un ortak yönü nedir?","cozum":"Anadolu ve Rumeli'de halkın diliyle sevgi, hoşgörü ve ahlakı anlatan erenler olarak anılmaları; yerleşik yaşamın ve kültürel birliğin oluşmasına katkı sağlamaları."}],"s":["İslam medeniyeti pek çok milletin ortak ürünüdür."],"g":[{"h":"Havzaları Haritada Görmek","s":"harita | İslam medeniyeti havzalarından örnekler (bugünkü ülkeler) | dunya ; Hicaz ve Şam: Suudi Arabistan, Suriye, Ürdün ; Mısır ve Mağrib: Mısır, Fas, Cezayir, Tunus ; Horasan ve Türkistan: İran, Özbekistan, Türkmenistan, Afganistan ; Hint ve Güneydoğu Asya: Pakistan, Hindistan, Endonezya, Malezya"}]},{"c":"11/din","u":"u3","o":"k2","m":"## Geçmişten Ders Çıkarmak\nRum suresi 9. ayet, yeryüzünde gezip önceki toplulukların sonuna bakmaya çağırır: güçlü ve bayındır toplumlar da adaletsizlik yüzünden çöker. Bu, tarihî kalıntıya yalnız turistik değil **ibret alıcı** bir gözle bakmaktır.","q":[{"soru":"Efes'i gezen öğrenci Rum 9 doğrultusunda hangi soruyu sorabilir?","cozum":"\"Bu kadar gelişmiş bir şehir neden terk edildi; doğal ve toplumsal hangi etkenler rol oynadı, biz bundan ne öğreniriz?\""}],"s":["Kur'an geçmiş toplumların hâlinden ibret almaya çağırır."],"g":[{"h":"Geçmişten Ders Çıkarmak","s":"dongu | Medeniyetin yenilenmesi | Bilgi üret > Adaleti koru > Emek ve ahlakla çalış > Hatanı gör > Yenilen"},{"h":"Geçmişten Ders Çıkarmak","s":"karsi | Gönül coğrafyasında çalışan kurumlar | Çalışma alanı ; TİKA: kalkınma ve onarım ; Yunus Emre Enstitüsü: dil ve kültür ; Türk Kızılay ve AFAD: insani yardım ; Türkiye Diyanet Vakfı: eğitim ve sosyal destek"}]},{"c":"11/din","u":"u3","o":"k3","m":"## Vakfın Döngüsü\nVakfın temel özellikleri: **devredilemez, bölüşülemez, amacı değiştirilemez** (kural olarak). Kuşlara su, borçlulara destek, yolculara yemek gibi özel amaçlı vakıflar kurulmuştur. Şehirde cami çevresindeki **külliye** eğitim, sağlık ve ticareti bir araya getirir.","q":[{"soru":"Bir çeşmenin bakımı için dükkân kirasının ayrılması vakıf sisteminde hangi işlevi görür?","cozum":"Hizmetin sürekliliğini sağlar: gelir getiren mal (akar), hayır eserinin giderini karşılar."}],"s":["Akar gelir getirir, hayrat halkın yararlandığı eserdir."],"g":[{"h":"Vakfın Döngüsü","s":"dongu | Vakıf nasıl işler? | Bağış: mal ayrılır > Vakfiye: amaç yazılır > Gelir: kira, hasılat > Hizmet: okul, imaret, hastane > Bakım: mal korunur"},{"h":"Vakfın Döngüsü","s":"cizim | Osmanlı şehrinin yalın şeması | dolu -1,-1 1,-1 1,1 -1,1 ; cokgen -2.4,-1.7 2.4,-1.7 2.4,1.7 -2.4,1.7 ; cokgen -4,-2.8 4,-2.8 4,2.8 -4,2.8 ; yazi 0,0 cami ; yazi 0,1.35 medrese, imaret, han ; yazi 0,2.3 mahalleler"}]},{"c":"11/din","u":"u4","o":"k1","m":"## Görüşleri Bir Çizgide Ayırmak\n**Nihilizm** değer ve anlamın temelini, **sekülerizm** dinin toplumsal hayattaki belirleyiciliğini konu alır; ikisi ateizmle eş anlamlı değildir. **Materyalizm** her şeyin maddeden ibaret olduğunu savunur.","q":[{"soru":"\"Tanrı evreni yarattı ama insanla ilgilenmez.\" görüşü hangisidir ve İslam inancından hangi noktada ayrılır?","cozum":"Deizm. İslam inancında Allah hem yaratan hem yaşatan, dualara karşılık veren ve peygamber gönderendir; vahiy ve ahiret deizmde kabul edilmez."}],"s":["Deizm yaratıcıyı kabul eder, vahyi reddeder."],"g":[{"h":"Görüşleri Bir Çizgide Ayırmak","s":"karsi | Tanrı ve evren hakkında yaklaşımlar | Tanrı var mı? / Evrene müdahale ; Teizm: var / vardır, vahiy gönderir ; Deizm: var / yoktur ; Agnostisizm: bilinemez / bilinemez ; Ateizm: yok / – ; Panteizm: evrenle özdeş / ayrım yok"}]},{"c":"11/din","u":"u4","o":"k2","m":"## Kötülük Türleri\nBu tartışma, kötülük karşısında edilgen kalmayı **gerektirmez**: depreme dayanıklı bina yapmak, mazluma yardım etmek dinî ve ahlaki sorumluluktur.","q":[{"soru":"Depremde yıkımın bir bölümü neden \"ahlaki kötülük\" sayılabilir?","cozum":"Deprem doğal olaydır; ancak malzemeden çalmak ya da kurallara uymamak insanın bilinçli seçimidir ve can kaybını artırır."}],"s":["Ahlaki kötülük insan iradesinden, doğal kötülük doğadan kaynaklanır."],"g":[{"h":"Kötülük Türleri","s":"agac | Kötülük | Kötülük problemi ; Ahlaki kötülük: savaş, hırsızlık, zulüm ; Doğal kötülük: deprem, hastalık ; Metafizik kötülük: varlığın sınırlı olması"},{"h":"Kötülük Türleri","s":"karsi | İslam düşüncesindeki yaklaşımlardan örnekler | Ana fikir ; İmtihan: hayat bir sınanmadır ; İrade: ahlaki kötülük insanın seçimidir ; Bütün içinde anlam: tek olaya bakarak hüküm eksik kalır (Gazâlî, İbn Sînâ) ; Ahiret: adalet tam olarak orada gerçekleşir"}]},{"c":"11/din","u":"u4","o":"k3","m":"## İstismarı Tanımak\n**Din istismarı**, dinî duyguları kişisel çıkar, güç ya da para için kullanmaktır. **İslamofobi**, İslam'a ve Müslümanlara yönelik ön yargı, korku ve düşmanlıktır; bir düşünceyi eleştirmek ile bir topluluğu aşağılamak aynı şey değildir.\nHadid suresinin ilk ayetleri Allah'ın her şeyi bildiğini ve göklerle yerin hükümranlığının O'na ait olduğunu bildirir; bu bilinç, kişileri kutsallaştırmaya karşı bir ölçüdür.","q":[{"soru":"\"Bizim grubumuz dışında kimse kurtulamaz, sorularını kimseye anlatma.\" diyen yapıda hangi uyarı işaretleri vardır?","cozum":"Kurtuluşu tekeline alma, eleştiriye kapatma ve gizlilik isteme. Güvenilir bir yetişkine danışmak ve uzak durmak gerekir."}],"s":["Gizlilik, sorgusuz itaat ve para talebi istismar işaretleridir."],"g":[{"h":"İstismarı Tanımak","s":"akis | Dinî bir iddiayı sınama | Kaynağı sor: ayet, sahih hadis > Uzmanına danış > Para, itaat, gizlilik istiyor mu? > Aileden koparıyor mu? > Uzak dur ve bildir"}]},{"c":"11/din","u":"u5","o":"k1","m":"## Yahudiliği Tanıma Haritası\n**On Emir**'de tek Tanrı'ya kulluk, anne babaya saygı, öldürmeme, çalmama ve yalan tanıklık etmeme gibi ilkeler vardır.","q":[{"soru":"On Emir ile İslam ahlakı arasındaki ortak ilkelerden üçünü yaz.","cozum":"Tek Tanrı'ya kulluk, anne babaya saygı, cana kıymama. Hırsızlık ve yalan tanıklığın yasaklanması da ortaktır."}],"s":["Tora, Tanah'ın ilk ve en temel bölümüdür."],"g":[{"h":"Yahudiliği Tanıma Haritası","s":"agac | Yahudilik | Yahudilik ; Kutsal kitap: Tanah (Tora, Neviim, Ketuvim), Talmud ; İnanç: tek Tanrı, ahit, Mesih beklentisi ; İbadet: günde üç vakit dua, Şabat ; Mekân: sinagog, Kudüs ; Mezhep: Ortodoks, Muhafazakâr, Reformist"},{"h":"Yahudiliği Tanıma Haritası","s":"zaman | Yahudi tarihinden duraklar | MÖ XIII. yy (geleneksel): Hz. Musa ve Mısır'dan çıkış ; MÖ X. yy: Süleyman Mabedi ; MÖ 586: Babil sürgünü ; 70: İkinci Mabed'in yıkılması ; 1492: İspanya'dan sürülenlerin bir bölümü Osmanlı'ya sığındı"}]},{"c":"11/din","u":"u5","o":"k2","m":"## Hristiyanlığın Kolları\n**Kitab-ı Mukaddes** Eski ve Yeni Ahit'ten oluşur; dört İncil (Matta, Markos, Luka, Yuhanna) Yeni Ahit'tedir. Hristiyanlıkta Hz. İsa teslis inancı içinde değerlendirilir; İslam'da ise Allah'ın kulu ve peygamberidir.","q":[{"soru":"1054 ile 1517 tarihlerini hangi olaylarla eşleştirirsin?","cozum":"1054 Katolik–Ortodoks ayrılığı, 1517 Protestanlığın doğuşuna yol açan Reform hareketinin başlangıcıdır."}],"s":["Dört İncil Yeni Ahit'in içindedir."],"g":[{"h":"Hristiyanlığın Kolları","s":"karsi | Başlıca mezhepler | Katolik / Ortodoks / Protestan ; Merkez: Vatikan, Papa / patrikhaneler / tek merkez yok ; Otorite: kilise ve kutsal metin / kilise geleneği / kutsal metin öne çıkar ; Din görevlisi: evlenmez (Latin geleneği) / evli rahip olabilir / evlenebilir"},{"h":"Hristiyanlığın Kolları","s":"zaman | Dönüm noktaları | 325: İznik Konsili ; 1054: Doğu ve Batı kiliselerinin ayrılması ; 1517: Martin Luther ve Reform"}]},{"c":"11/din","u":"u5","o":"k3","m":"## Üç Dinin Karşılaştırması\nKarşılaştırmada amaç üstünlük yarışı değil, doğru tanımaktır. Bir din, kendi kaynaklarından ve mensuplarının anlattığı biçimde öğrenilir.","q":[{"soru":"Üç dinin de Kudüs'e önem vermesinin nedenlerini birer cümleyle belirt.","cozum":"Yahudiler için Süleyman Mabedi'nin yeri; Hristiyanlar için Hz. İsa'nın yaşamının son günlerinin geçtiği şehir; Müslümanlar için ilk kıble ve Mescid-i Aksâ'nın bulunduğu yerdir."}],"s":["Hz. İbrahim üç dinde de saygın bir ortak atadır."],"g":[{"h":"Üç Dinin Karşılaştırması","s":"karsi | İbadet ve kutsallar | Yahudilik / Hristiyanlık / İslam ; Kutsal gün: Şabat (cumartesi) / pazar / cuma ; İbadet yeri: sinagog / kilise / cami ; Oruç: Yom Kippur / perhiz dönemleri / Ramazan ; Bayram: Pesah / Paskalya, Noel / Ramazan ve Kurban"},{"h":"Üç Dinin Karşılaştırması","s":"venn | Yahudilik ile İslam'ın karşılaştırılması | Yahudilik: Şabat, Tora ; İslam: namaz, Kur'an ; ortak: tek Tanrı, Hz. İbrahim, dua"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
