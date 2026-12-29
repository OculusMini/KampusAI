"""Adım 7 — Türk Dili ve Edebiyatı II: Tanzimat'tan günümüze Türk edebiyatı (doğrulanmış tablolar)."""
from kayit import Kayit
from .tablo import T

KAYIT = Kayit("edebiyat", "EDB")
K = KAYIT

T1, T2, SF, FA, ME, CU = "Tanzimat I. dönem", "Tanzimat II. dönem", "Servet-i Fünun", "Fecr-i Âti", "Millî Edebiyat", "Cumhuriyet dönemi"
TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
O = ("özelliği", "Özelliği", "{ad}: {deger}.")

T(K, "eser_yazar", "eser", "11.2", 11, "Tanzimat'tan Cumhuriyet'e Türk Edebiyatı", "Eser, yazar, tür ve dönem bilgisi", ("ad", "yazar", "tur", "donem"), [
    ("Şair Evlenmesi", "Şinasi", "tiyatro", T1), ("Vatan yahut Silistre", "Namık Kemal", "tiyatro", T1), ("İntibah", "Namık Kemal", "roman", T1),
    ("Cezmi", "Namık Kemal", "roman", T1), ("Zavallı Çocuk", "Namık Kemal", "tiyatro", T1), ("Taaşşuk-ı Talat ve Fıtnat", "Şemsettin Sami", "roman", T1),
    ("Kamus-ı Türki", "Şemsettin Sami", "sözlük", None), ("Felâtun Bey ile Râkım Efendi", "Ahmet Mithat Efendi", "roman", T1),
    ("Letaif-i Rivayat", "Ahmet Mithat Efendi", "hikâye", T1), ("Hasan Mellah", "Ahmet Mithat Efendi", "roman", T1), ("Harabat", "Ziya Paşa", "antoloji", T1),
    ("Araba Sevdası", "Recaizade Mahmut Ekrem", "roman", T2), ("Zemzeme", "Recaizade Mahmut Ekrem", "şiir", T2),
    ("Talim-i Edebiyat", "Recaizade Mahmut Ekrem", "edebiyat kuramı", T2), ("Makber", "Abdülhak Hâmit Tarhan", "şiir", T2),
    ("Eşber", "Abdülhak Hâmit Tarhan", "tiyatro", T2), ("Sergüzeşt", "Samipaşazade Sezai", "roman", T2), ("Küçük Şeyler", "Samipaşazade Sezai", "hikâye", T2),
    ("Karabibik", "Nabizade Nazım", "hikâye", T2), ("Zehra", "Nabizade Nazım", "roman", T2),
    ("Mai ve Siyah", "Halit Ziya Uşaklıgil", "roman", SF), ("Aşk-ı Memnu", "Halit Ziya Uşaklıgil", "roman", SF), ("Kırık Hayatlar", "Halit Ziya Uşaklıgil", "roman", SF),
    ("Eylül", "Mehmet Rauf", "roman", SF), ("Rübab-ı Şikeste", "Tevfik Fikret", "şiir", SF), ("Haluk'un Defteri", "Tevfik Fikret", "şiir", SF),
    ("Hac Yolunda", "Cenap Şahabettin", "gezi yazısı", SF), ("Avrupa Mektupları", "Cenap Şahabettin", "gezi yazısı", SF), ("Hayat-ı Muhayyel", "Hüseyin Cahit Yalçın", "hikâye", SF),
    ("Göl Saatleri", "Ahmet Haşim", "şiir", None), ("Piyale", "Ahmet Haşim", "şiir", None), ("Frankfurt Seyahatnamesi", "Ahmet Haşim", "gezi yazısı", None),
    ("Kaşağı", "Ömer Seyfettin", "hikâye", ME), ("Kızıl Elma", "Ziya Gökalp", "şiir", ME), ("Memleket Hikâyeleri", "Refik Halit Karay", "hikâye", ME),
    ("Çalıkuşu", "Reşat Nuri Güntekin", "roman", ME), ("Ateşten Gömlek", "Halide Edip Adıvar", "roman", ME), ("Kiralık Konak", "Yakup Kadri Karaosmanoğlu", "roman", ME),
    ("Safahat", "Mehmet Akif Ersoy", "şiir", None),
    ("Yaban", "Yakup Kadri Karaosmanoğlu", "roman", CU), ("Sodom ve Gomore", "Yakup Kadri Karaosmanoğlu", "roman", CU), ("Ankara", "Yakup Kadri Karaosmanoğlu", "roman", CU),
    ("Yaprak Dökümü", "Reşat Nuri Güntekin", "roman", CU), ("Sinekli Bakkal", "Halide Edip Adıvar", "roman", CU), ("Vurun Kahpeye", "Halide Edip Adıvar", "roman", CU),
    ("Mor Salkımlı Ev", "Halide Edip Adıvar", "anı", CU), ("Kuyucaklı Yusuf", "Sabahattin Ali", "roman", CU), ("Kürk Mantolu Madonna", "Sabahattin Ali", "roman", CU),
    ("İnce Memed", "Yaşar Kemal", "roman", CU), ("Tutunamayanlar", "Oğuz Atay", "roman", CU), ("Tehlikeli Oyunlar", "Oğuz Atay", "roman", CU),
    ("Huzur", "Ahmet Hamdi Tanpınar", "roman", CU), ("Saatleri Ayarlama Enstitüsü", "Ahmet Hamdi Tanpınar", "roman", CU), ("Beş Şehir", "Ahmet Hamdi Tanpınar", "deneme", CU),
    ("Dokuzuncu Hariciye Koğuşu", "Peyami Safa", "roman", CU), ("Fatih-Harbiye", "Peyami Safa", "roman", CU), ("Semaver", "Sait Faik Abasıyanık", "hikâye", CU),
    ("Lüzumsuz Adam", "Sait Faik Abasıyanık", "hikâye", CU), ("Kaldırımlar", "Necip Fazıl Kısakürek", "şiir", CU), ("Bir Adam Yaratmak", "Necip Fazıl Kısakürek", "tiyatro", CU),
    ("Memleketimden İnsan Manzaraları", "Nâzım Hikmet", "şiir", CU), ("Otuz Beş Yaş", "Cahit Sıtkı Tarancı", "şiir", CU), ("Kendi Gök Kubbemiz", "Yahya Kemal Beyatlı", "şiir", CU),
    ("Aziz İstanbul", "Yahya Kemal Beyatlı", "deneme", CU), ("Aylak Adam", "Yusuf Atılgan", "roman", CU), ("Yılanların Öcü", "Fakir Baykurt", "roman", CU),
    ("Keşanlı Ali Destanı", "Haldun Taner", "tiyatro", CU), ("Bereketli Topraklar Üzerinde", "Orhan Kemal", "roman", CU), ("Devlet Ana", "Kemal Tahir", "roman", CU),
    ("Küçük Ağa", "Tarık Buğra", "roman", CU), ("Ayaşlı ve Kiracıları", "Memduh Şevket Esendal", "roman", CU), ("Üvercinka", "Cemal Süreya", "şiir", CU),
    ("Göğe Bakma Durağı", "Turgut Uyar", "şiir", CU), ("Yerçekimli Karanfil", "Edip Cansever", "şiir", CU), ("Ölmeye Yatmak", "Adalet Ağaoğlu", "roman", CU),
    ("Parasız Yatılı", "Füruzan", "hikâye", CU), ("Zeytindağı", "Falih Rıfkı Atay", "anı", CU), ("Mavi ve Kara", "Sabahattin Eyüboğlu", "deneme", CU),
    ("Anadolu Notları", "Reşat Nuri Güntekin", "gezi yazısı", CU), ("Çile", "Necip Fazıl Kısakürek", "şiir", CU),
], {"yazar": ("yazarı", "Yazarı", "{ad} adlı eserin yazarı: {deger}."), "tur": ("türü", "Türü", "{ad} adlı eserin türü: {deger}."),
    "donem": ("ait olduğu dönem", "Ait olduğu dönem", "{ad} şu döneme aittir: {deger}.")}, sekil=True, capraz=True)

T(K, "yazar_donem", "sanatçı", "11.2", 11, "Tanzimat'tan Cumhuriyet'e Türk Edebiyatı", "Sanatçıların dönemleri ve öne çıkan özellikleri", ("ad", "donem", "oz"), [
    ("Şinasi", T1, "Agâh Efendi ile ilk özel Türk gazetesini çıkaran yazar"),
    ("Namık Kemal", T1, "\"vatan\" ve \"hürriyet\" kavramlarını işlediği için vatan şairi olarak anılan sanatçı"),
    ("Ziya Paşa", T1, "Harabat adlı antolojiyi hazırlayan sanatçı"),
    ("Ahmet Mithat Efendi", T1, "halkı eğitmek amacıyla çok sayıda eser yazan, \"hâce-i evvel\" olarak anılan yazar"),
    ("Şemsettin Sami", T1, "Kamus-ı Türki sözlüğünü hazırlayan yazar"),
    ("Recaizade Mahmut Ekrem", T2, "\"güzel olan her şey şiirin konusudur\" görüşünü savunan sanatçı"),
    ("Abdülhak Hâmit Tarhan", T2, "\"Şair-i Azam\" olarak anılan sanatçı"),
    ("Samipaşazade Sezai", T2, "Sergüzeşt romanında esaret konusunu işleyen yazar"),
    ("Nabizade Nazım", T2, "Karabibik ile ilk köy hikâyesini yazan sanatçı"),
    ("Halit Ziya Uşaklıgil", SF, "Batılı teknikte Türk romanını olgunluğa ulaştıran yazar"),
    ("Tevfik Fikret", SF, "Servet-i Fünun topluluğunun şiirdeki öncüsü"),
    ("Mehmet Rauf", SF, "ilk psikolojik roman sayılan Eylül'ün yazarı"),
    ("Cenap Şahabettin", SF, "sembolizmden etkilenen, ağır ve süslü bir dil kullanan şair"),
    ("Ahmet Haşim", FA, "sembolist şiirleriyle tanınan, şiirin anlaşılmak için değil hissedilmek için yazıldığını savunan şair"),
    ("Ömer Seyfettin", ME, "Millî Edebiyat'ın en önemli hikâyecisi"),
    ("Ziya Gökalp", ME, "Türkçülük düşüncesinin kuramcısı"),
    ("Mehmet Emin Yurdakul", ME, "\"millî şair\" olarak anılan, hece ölçüsünü yaygınlaştıran şair"),
    ("Refik Halit Karay", ME, "Anadolu'yu konu alan Memleket Hikâyeleri'nin yazarı"),
    ("Necip Fazıl Kısakürek", CU, "mistik ve metafizik şiirleriyle tanınan, \"Üstat\" olarak anılan şair"),
    ("Nâzım Hikmet", CU, "serbest şiirin öncülerinden olan toplumcu şair"),
    ("Orhan Veli Kanık", CU, "Garip akımının kurucularından olan şair"),
    ("Cemal Süreya", CU, "İkinci Yeni şiirinin önemli temsilcisi"),
    ("Sait Faik Abasıyanık", CU, "durum (kesit) hikâyesinin önemli temsilcisi"),
    ("Yaşar Kemal", CU, "Çukurova'yı ve oranın insanlarını anlatan romancı"),
    ("Oğuz Atay", CU, "bilinç akışı ve ironiyle modern Türk romanının öncülerinden olan yazar"),
    ("Ahmet Hamdi Tanpınar", CU, "zaman kavramını ve kültürel değişimi işleyen romancı ve şair"),
    ("Faruk Nafiz Çamlıbel", CU, "Beş Hececiler'den, \"Han Duvarları\" şiiriyle tanınan şair"),
], {"donem": ("dönemi", "Dönemi", "{ad} şu dönemin sanatçısıdır: {deger}."), "oz": O}, capraz=True)

T(K, "donem_topluluk", "dönem veya topluluk", "11.2", 11, "Tanzimat'tan Cumhuriyet'e Türk Edebiyatı", "Edebî dönemler ve topluluklar", ("ad", "oz", "temsilci"), [
    ("Tanzimat I. dönem", "sanatı toplumu eğitmek için bir araç olarak gören dönem", "Namık Kemal"),
    ("Tanzimat II. dönem", "\"sanat sanat içindir\" anlayışına yönelen dönem", "Recaizade Mahmut Ekrem"),
    ("Servet-i Fünun", "ağır ve süslü bir dil kullanan, bireysel konuları işleyen topluluk", "Tevfik Fikret"),
    ("Fecr-i Âti", "\"sanat şahsi ve muhteremdir\" görüşünü benimseyen topluluk", "Ahmet Haşim"),
    ("Millî Edebiyat", "sade dil, hece ölçüsü ve millî konuları savunan anlayış", "Ömer Seyfettin"),
    ("Beş Hececiler", "Cumhuriyet'in ilk yıllarında hece ölçüsünü kullanan beş şair", "Faruk Nafiz Çamlıbel"),
    ("Yedi Meşaleciler", "1928'de ortak bir kitapla şiirde yenilik arayan yedi sanatçı", "Ziya Osman Saba"),
    ("Garip (Birinci Yeni)", "ölçü, uyak ve söz sanatlarını reddedip sıradan insanı anlatan akım", "Orhan Veli Kanık"),
    ("İkinci Yeni", "anlamı kapalı, imgeye dayalı şiiri savunan akım", "Cemal Süreya"),
    ("Hisarcılar", "geleneğe bağlı, millî ve manevi değerleri işleyen topluluk", "Mehmet Çınarlı"),
    ("Maviciler", "Mavi dergisi çevresinde toplanan, Garip'e tepki olarak doğan topluluk", "Attilâ İlhan"),
    ("Toplumcu gerçekçiler", "toplumsal sorunları ve sınıf çatışmasını işleyen sanatçılar", "Nâzım Hikmet"),
], {"oz": O, "temsilci": ("temsilcisi", "Temsilcisi", "{ad} için bir temsilci: {deger}.")}, capraz=True)

T(K, "ilkler", "eser veya yayın", "11.2", 11, "Tanzimat Edebiyatı", "Türk edebiyatında ilkler", ("ad", "ilk"), [
    ("Şair Evlenmesi", "ilk yerli tiyatro eseri"), ("Taaşşuk-ı Talat ve Fıtnat", "ilk yerli roman"), ("Takvim-i Vekayi", "ilk resmî Türk gazetesi"),
    ("Tercüman-ı Ahval", "ilk özel Türk gazetesi"), ("Tercüme-i Manzume", "Batı şiirinden ilk manzum çeviri"), ("Letaif-i Rivayat", "Batılı anlamda ilk hikâye denemeleri"),
    ("İntibah", "ilk edebî roman"), ("Cezmi", "ilk tarihî roman"), ("Karabibik", "ilk köy hikâyesi"), ("Eylül", "ilk psikolojik roman"),
    ("Telemak", "Batı'dan Türkçeye çevrilen ilk roman"),
], {"ilk": ("edebiyatımızdaki yeri", "Edebiyatımızdaki yeri", "{ad}: {deger}.")}, sekil=False)

T(K, "dergi", "dergi", "11.2", 11, "Tanzimat'tan Cumhuriyet'e Türk Edebiyatı", "Edebiyat dergileri", ("ad", "oz"), [
    ("Servet-i Fünun", "Servet-i Fünun topluluğunun yayın organı"),
    ("Genç Kalemler", "Selanik'te Millî Edebiyat akımının başlatıldığı dergi"),
    ("Varlık", "Yaşar Nabi Nayır'ın çıkardığı, Cumhuriyet döneminin en uzun soluklu edebiyat dergilerinden biri"),
    ("Hisar", "Hisarcılar topluluğunun yayın organı"),
    ("Mavi", "Maviciler topluluğunun yayın organı"),
    ("Dergâh", "Bergson felsefesinden etkilenen sanatçıların çıkardığı dergi"),
    ("Kadro", "devletçilik ve inkılapları savunan Kadrocuların dergisi"),
    ("Türk Yurdu", "Türkçülük düşüncesini yayan dergi"),
], {"oz": O}, sekil=False)

T(K, "kisi_karakter", "roman veya oyun", "11.2", 11, "Roman ve Tiyatro", "Eserlerin ana kişileri", ("ad", "kisi"), [
    ("Çalıkuşu", "Feride"), ("Aşk-ı Memnu", "Bihter"), ("Araba Sevdası", "Bihruz Bey"), ("Mai ve Siyah", "Ahmet Cemil"), ("Kuyucaklı Yusuf", "Yusuf"),
    ("İnce Memed", "Memed"), ("Yaban", "Ahmet Celal"), ("Sinekli Bakkal", "Rabia"), ("Huzur", "Mümtaz"), ("Saatleri Ayarlama Enstitüsü", "Hayri İrdal"),
    ("Tutunamayanlar", "Selim Işık"), ("Kürk Mantolu Madonna", "Raif Efendi"), ("Fatih-Harbiye", "Neriman"), ("Yaprak Dökümü", "Ali Rıza Bey"),
    ("Kiralık Konak", "Naim Efendi"), ("İntibah", "Ali Bey"), ("Sergüzeşt", "Dilber"), ("Vatan yahut Silistre", "İslam Bey"), ("Ateşten Gömlek", "Ayşe"),
    ("Keşanlı Ali Destanı", "Keşanlı Ali"),
], {"kisi": ("ana kişisi", "Ana kişisi", "{ad} adlı eserin ana kişisi: {deger}.")}, sekil=False)

T(K, "tiyatro_yazar", "tiyatro eseri", "11.4", 11, "Tiyatro", "Türk tiyatrosunun önemli eserleri", ("ad", "yazar"), [
    ("Şair Evlenmesi", "Şinasi"), ("Vatan yahut Silistre", "Namık Kemal"), ("Eşber", "Abdülhak Hâmit Tarhan"), ("Bir Adam Yaratmak", "Necip Fazıl Kısakürek"),
    ("Keşanlı Ali Destanı", "Haldun Taner"), ("İstanbul Efendisi", "Musahipzade Celal"), ("Paydos", "Cevat Fehmi Başkut"), ("Ah Şu Gençler", "Turgut Özakman"),
    ("Kurban", "Güngör Dilmen"), ("Cengiz Han'ın Bisikleti", "Refik Erduran"), ("Hürrem Sultan", "Orhan Asena"),
], {"yazar": ("yazarı", "Yazarı", "{ad} adlı oyunun yazarı: {deger}.")}, sekil=False)

T(K, "cumhuriyet_sair", "şair", "12.2", 12, "Cumhuriyet Dönemi Türk Edebiyatı", "Cumhuriyet dönemi şiiri", ("ad", "grup"), [
    ("Faruk Nafiz Çamlıbel", "Beş Hececiler"), ("Enis Behiç Koryürek", "Beş Hececiler"), ("Halit Fahri Ozansoy", "Beş Hececiler"), ("Orhan Seyfi Orhon", "Beş Hececiler"),
    ("Yusuf Ziya Ortaç", "Beş Hececiler"), ("Ziya Osman Saba", "Yedi Meşaleciler"), ("Sabri Esat Siyavuşgil", "Yedi Meşaleciler"),
    ("Orhan Veli Kanık", "Garip"), ("Oktay Rifat", "Garip"), ("Melih Cevdet Anday", "Garip"),
    ("Cemal Süreya", "İkinci Yeni"), ("Turgut Uyar", "İkinci Yeni"), ("Edip Cansever", "İkinci Yeni"), ("İlhan Berk", "İkinci Yeni"), ("Ece Ayhan", "İkinci Yeni"),
    ("Mehmet Çınarlı", "Hisarcılar"), ("Attilâ İlhan", "Maviciler"),
], {"grup": ("bağlı olduğu topluluk", "Bağlı olduğu topluluk", "{ad} şu topluluktandır: {deger}.")}, sekil=False)

T(K, "lakap", "lakap veya takma ad", "11.2", 11, "Tanzimat'tan Cumhuriyet'e Türk Edebiyatı", "Sanatçıların lakap ve takma adları", ("ad", "kisi"), [
    ("Vatan şairi", "Namık Kemal"), ("Şair-i Azam", "Abdülhak Hâmit Tarhan"), ("Hâce-i Evvel", "Ahmet Mithat Efendi"), ("Millî şair", "Mehmet Emin Yurdakul"),
    ("İstiklal şairi", "Mehmet Akif Ersoy"), ("Halikarnas Balıkçısı", "Cevat Şakir Kabaağaçlı"), ("Üstat", "Necip Fazıl Kısakürek"),
], {"kisi": ("ait olduğu sanatçı", "Ait olduğu sanatçı", "\"{ad}\" şu sanatçı için kullanılır: {deger}.")}, sekil=False)

T(K, "roman_egilim", "romancı veya hikâyeci", "12.3", 12, "Cumhuriyet Dönemi Türk Edebiyatı", "Cumhuriyet dönemi roman ve hikâyesinde eğilimler", ("ad", "egilim"), [
    ("Halide Edip Adıvar", "Millî Edebiyat anlayışını sürdürenler"), ("Yakup Kadri Karaosmanoğlu", "Millî Edebiyat anlayışını sürdürenler"),
    ("Reşat Nuri Güntekin", "Millî Edebiyat anlayışını sürdürenler"), ("Refik Halit Karay", "Millî Edebiyat anlayışını sürdürenler"),
    ("Sabahattin Ali", "toplumcu gerçekçiler"), ("Orhan Kemal", "toplumcu gerçekçiler"), ("Kemal Tahir", "toplumcu gerçekçiler"), ("Yaşar Kemal", "toplumcu gerçekçiler"),
    ("Fakir Baykurt", "köy edebiyatı"), ("Mahmut Makal", "köy edebiyatı"), ("Talip Apaydın", "köy edebiyatı"),
    ("Peyami Safa", "bireyin iç dünyasını işleyenler"), ("Ahmet Hamdi Tanpınar", "bireyin iç dünyasını işleyenler"), ("Yusuf Atılgan", "bireyin iç dünyasını işleyenler"),
    ("Oğuz Atay", "bireyin iç dünyasını işleyenler"), ("Tarık Buğra", "millî ve dinî duyarlılığı işleyenler"), ("Mustafa Kutlu", "millî ve dinî duyarlılığı işleyenler"),
    ("Rasim Özdenören", "millî ve dinî duyarlılığı işleyenler"), ("Sevinç Çokum", "millî ve dinî duyarlılığı işleyenler"),
], {"egilim": ("bağlı olduğu eğilim", "Bağlı olduğu eğilim", "{ad} şu eğilimdedir: {deger}.")}, sekil=False)

T(K, "gazete", "gazete", "11.1", 11, "Tanzimat Edebiyatı", "Tanzimat döneminde gazetecilik", ("ad", "kurucu"), [
    ("Takvim-i Vekayi", "II. Mahmut döneminde devlet tarafından çıkarılan resmî gazete"), ("Ceride-i Havadis", "William Churchill tarafından çıkarılan yarı resmî gazete"),
    ("Tercüman-ı Ahval", "Agâh Efendi ile Şinasi'nin çıkardığı gazete"), ("Tasvir-i Efkâr", "Şinasi'nin tek başına çıkardığı, sonra Namık Kemal'e bıraktığı gazete"),
    ("Muhbir", "Ali Suavi'nin çıkardığı gazete"), ("Hürriyet", "Namık Kemal ile Ziya Paşa'nın Londra'da çıkardığı gazete"), ("İbret", "Namık Kemal'in yazılarıyla tanınan gazete"),
], {"kurucu": ("çıkaranı ve niteliği", "Çıkaranı ve niteliği", "{ad}: {deger}.")}, sekil=False)
