"""Coğrafya — doğrulanmış bilgi tabloları."""
from .geo import KAYIT as K
from .tablo import T

TN = ("tanımı", "Tanımı", "{ad}: {deger}.")

T(K, "yer_sekli", "yer şekli", "10.2", 10, "Dış Kuvvetler", "Dış kuvvetlerin oluşturduğu yer şekilleri", ("ad", "tanim", "etmen"), [
    ("Lapya", "kalkerli yüzeylerde erimeyle oluşan küçük oluk ve çukurluklar", "karstik aşınım"),
    ("Dolin", "kalkerli arazide erimeyle oluşan küçük, çukur biçimli şekil", "karstik aşınım"),
    ("Polye", "karstik arazide erimeyle oluşan geniş tabanlı ova", "karstik aşınım"),
    ("Obruk", "yeraltındaki boşluğun tavanının çökmesiyle oluşan derin çukur", "karstik aşınım"),
    ("Sarkıt", "mağara tavanından aşağı doğru uzanan kalker birikintisi", "karstik birikim"),
    ("Dikit", "mağara tabanından yukarı doğru yükselen kalker birikintisi", "karstik birikim"),
    ("Traverten", "kireçli suların yüzeyde çökeltmesiyle oluşan basamaklı şekil", "karstik birikim"),
    ("Menderes", "akarsuyun eğimin azaldığı yerlerde çizdiği büklümler", "akarsu"),
    ("Delta", "akarsuyun taşıdığı malzemeyi denize döküldüğü yerde biriktirmesiyle oluşan ova", "akarsu"),
    ("Kanyon", "akarsuyun yatağını derine kazmasıyla oluşan dik yamaçlı dar vadi", "akarsu"),
    ("Dev kazanı", "akarsuyun döndürdüğü çakılların yatak tabanını oymasıyla oluşan çukur", "akarsu"),
    ("Peribacası", "tüf gibi farklı dirençteki tabakaların aşınmasıyla oluşan konik sütunlar", "yağmur ve sel sularının farklı dirençteki tüfleri aşındırması"),
    ("Mantar kaya", "rüzgârın kayaların alt kısmını daha çok aşındırmasıyla oluşan şekil", "rüzgâr"),
    ("Barkan", "rüzgârın biriktirdiği hilal biçimli kum tepesi", "rüzgâr"),
    ("Lös", "rüzgârın taşıyıp biriktirdiği ince, verimli toz toprak", "rüzgâr"),
    ("Sirk", "buzulun dağ yamacında oyduğu çanak biçimli çukur", "buzul"),
    ("Moren", "buzulun taşıyıp biriktirdiği karışık malzeme", "buzul"),
    ("Falez", "dalgaların kıyıyı aşındırmasıyla oluşan dik yar", "dalga ve akıntı"),
    ("Tombolo", "bir adayı kıyıya bağlayan kum dili", "dalga ve akıntı"),
    ("Kıyı oku", "kıyıdan denize doğru uzanan kum birikintisi", "dalga ve akıntı"),
    ("Lagün", "kıyı kordonuyla denizden ayrılmış kıyı gölü", "dalga ve akıntı"),
], {"tanim": TN, "etmen": ("oluşturan etmen", "Oluşturan etmen", "{ad} oluşturan etmen: {deger}.")}, sekil=True, capraz=True)

T(K, "gol", "göl", "10.2", 10, "Türkiye'nin Yer Şekilleri", "Türkiye'deki göller ve oluşum tipleri", ("ad", "tip"), [
    ("Van Gölü", "volkanik set gölü"), ("Çıldır Gölü", "volkanik set gölü"), ("Nemrut Krater Gölü", "krater (kaldera) gölü"), ("Meke Gölü", "maar (volkanik patlama çukuru) gölü"),
    ("Tuz Gölü", "tektonik göl"), ("Hazar Gölü", "tektonik göl"), ("Burdur Gölü", "tektonik göl"), ("Salda Gölü", "karstik göl"),
    ("Abant Gölü", "heyelan set gölü"), ("Tortum Gölü", "heyelan set gölü"), ("Sera Gölü", "heyelan set gölü"), ("Uzungöl", "heyelan set gölü"),
    ("Bafa Gölü", "alüvyal set gölü"), ("Eymir Gölü", "alüvyal set gölü"), ("Mogan Gölü", "alüvyal set gölü"), ("Küçükçekmece Gölü", "kıyı set gölü (lagün)"),
], {"tip": ("oluşum tipi", "Oluşum tipi", "{ad}: {deger}.")}, sekil=True)

T(K, "dag", "dağ", "10.2", 10, "Türkiye'nin Yer Şekilleri", "Türkiye'deki dağların oluşumu", ("ad", "olusum"), [
    ("Kuzey Anadolu Dağları", "kıvrım dağı"), ("Toros Dağları", "kıvrım dağı"), ("Bozdağlar", "kırık (horst) dağı"), ("Aydın Dağları", "kırık (horst) dağı"),
    ("Kaz Dağı", "kırık (horst) dağı"), ("Uludağ", "kırık (horst) dağı"), ("Ağrı Dağı", "volkanik dağ"), ("Erciyes Dağı", "volkanik dağ"), ("Hasan Dağı", "volkanik dağ"),
    ("Süphan Dağı", "volkanik dağ"), ("Karacadağ", "volkanik dağ"),
], {"olusum": ("oluşum şekli", "Oluşum şekli", "{ad}: {deger}.")}, sekil=False)

T(K, "iklim", "iklim tipi", "9.4", 9, "İklim", "Dünya'daki iklim tipleri ve bitki örtüleri", ("ad", "oz", "bitki"), [
    ("Akdeniz iklimi", "yazları sıcak ve kurak, kışları ılık ve yağışlı", "maki"),
    ("Karadeniz iklimi", "her mevsim yağışlı, yazları serin, kışları ılık", "geniş yapraklı ve karışık ormanlar"),
    ("Karasal iklim", "yazları sıcak ve kurak, kışları soğuk ve kar yağışlı", "bozkır"),
    ("Ekvatoral iklim", "her ay sıcak ve bol yağışlı, yıllık sıcaklık farkı çok az", "tropikal yağmur ormanları"),
    ("Savan iklimi", "yaz mevsimi yağışlı, kış mevsimi kurak ve sıcak", "savan (uzun boylu otlar)"),
    ("Muson iklimi", "yazları muson rüzgârlarıyla çok yağışlı, kışları kurak", "muson ormanları"),
    ("Çöl iklimi", "yağış çok az, gece ile gündüz arası sıcaklık farkı çok fazla", "seyrek çöl bitkileri (kserofitler)"),
    ("Tundra iklimi", "kışları çok uzun ve soğuk, yazları kısa ve serin", "yosun ve likenler (tundra)"),
    ("Ilıman okyanusal iklim", "her mevsim yağışlı, kışları ılık, yazları serin", "geniş yapraklı ormanlar ve çayırlar"),
    ("Sert karasal (tayga) iklimi", "kışları çok soğuk ve uzun, yazları kısa ve ılık", "iğne yapraklı tayga ormanları"),
], {"oz": ("özelliği", "Özelliği", "{ad}: {deger}."), "bitki": ("doğal bitki örtüsü", "Doğal bitki örtüsü", "{ad} için doğal bitki örtüsü: {deger}.")}, sekil=True, capraz=True)

T(K, "tarim", "tarım ürünü", "11.3", 11, "Türkiye'de Tarım", "Türkiye'de tarım ürünlerinin yetiştiği başlıca yöreler", ("ad", "yore"), [
    ("Fındık", "Karadeniz kıyıları (Ordu, Giresun)"), ("Çay", "Doğu Karadeniz kıyıları (Rize)"), ("Zeytin", "Ege ve Marmara kıyıları"), ("Muz", "Anamur ve Alanya"),
    ("Turunçgiller", "Akdeniz kıyıları"), ("Haşhaş", "Afyonkarahisar ve çevresi"), ("Kayısı", "Malatya"), ("İncir", "Büyük Menderes vadisi (Aydın)"),
    ("Antep fıstığı", "Gaziantep ve çevresi"), ("Buğday", "İç Anadolu (Konya Ovası)"), ("Pamuk", "Çukurova, Ege ve Güneydoğu Anadolu"), ("Ayçiçeği", "Trakya (Ergene havzası)"),
    ("Şeker pancarı", "İç Anadolu ve geçiş bölgeleri"),
], {"yore": ("başlıca yetiştiği yöre", "Başlıca yetiştiği yöre", "{ad}: {deger}.")}, sekil=False)

T(K, "maden", "maden veya kaynak", "11.3", 11, "Türkiye'de Madenler ve Enerji", "Türkiye'de madenlerin çıkarıldığı başlıca yerler", ("ad", "yer"), [
    ("Bor", "Kırka (Eskişehir)"), ("Krom", "Guleman (Elazığ)"), ("Demir", "Divriği (Sivas)"), ("Bakır", "Murgul (Artvin)"), ("Boksit", "Seydişehir (Konya)"),
    ("Taş kömürü", "Zonguldak"), ("Linyit", "Afşin-Elbistan (Kahramanmaraş)"), ("Petrol", "Batman"), ("Lületaşı", "Eskişehir (Sepetçi ve Margı köyleri çevresi)"), ("Mermer", "Marmara Adası (Balıkesir)"),
], {"yer": ("başlıca çıkarıldığı yer", "Başlıca çıkarıldığı yer", "{ad}: {deger}.")}, sekil=False)

T(K, "baraj", "baraj", "11.3", 11, "Türkiye'de Enerji", "Türkiye'deki önemli barajlar", ("ad", "akarsu"), [
    ("Atatürk Barajı", "Fırat"), ("Keban Barajı", "Fırat"), ("Karakaya Barajı", "Fırat"), ("Ilısu Barajı", "Dicle"), ("Hirfanlı Barajı", "Kızılırmak"),
    ("Altınkaya Barajı", "Kızılırmak"), ("Hasan Uğurlu Barajı", "Yeşilırmak"), ("Sarıyar Barajı", "Sakarya"), ("Seyhan Barajı", "Seyhan"), ("Aslantaş Barajı", "Ceyhan"),
], {"akarsu": ("kurulduğu akarsu", "Kurulduğu akarsu", "{ad} şu akarsu üzerindedir: {deger}.")}, sekil=False)

T(K, "akarsu", "akarsu", "10.2", 10, "Türkiye'nin Su Kaynakları", "Türkiye'deki akarsuların döküldüğü yerler", ("ad", "dokuldugu"), [
    ("Kızılırmak", "Karadeniz"), ("Yeşilırmak", "Karadeniz"), ("Sakarya", "Karadeniz"), ("Fırat", "Basra Körfezi"), ("Dicle", "Basra Körfezi"),
    ("Seyhan", "Akdeniz"), ("Ceyhan", "Akdeniz"), ("Göksu", "Akdeniz"), ("Büyük Menderes", "Ege Denizi"), ("Gediz", "Ege Denizi"), ("Meriç", "Ege Denizi"),
    ("Susurluk", "Marmara Denizi"), ("Aras", "Hazar Denizi"), ("Kura", "Hazar Denizi"),
], {"dokuldugu": ("döküldüğü yer", "Döküldüğü yer", "{ad} şuraya dökülür: {deger}.")}, sekil=False)

T(K, "bolge", "coğrafi bölge", "9.5", 10, "Türkiye'nin Bölgeleri", "Türkiye'nin coğrafi bölgelerinin belirgin özellikleri", ("ad", "oz"), [
    ("Karadeniz Bölgesi", "yıllık yağışın en fazla olduğu bölge"), ("İç Anadolu Bölgesi", "Tuz Gölü çevresiyle yağışın en az olduğu yerleri içeren bölge"),
    ("Güneydoğu Anadolu Bölgesi", "yaz sıcaklıklarının en yüksek olduğu bölge"), ("Doğu Anadolu Bölgesi", "ortalama yükseltinin en fazla olduğu bölge"),
    ("Marmara Bölgesi", "nüfus yoğunluğunun ve sanayileşmenin en fazla olduğu bölge"), ("Ege Bölgesi", "dağların kıyıya dik uzandığı, graben ovalarının bulunduğu bölge"),
    ("Akdeniz Bölgesi", "Toros Dağlarının kıyıya paralel uzandığı, seracılığın yaygın olduğu bölge"),
], {"oz": ("belirgin özelliği", "Belirgin özelliği", "{ad}: {deger}.")}, sekil=False)

T(K, "kayac", "kayaç", "9.3", 10, "Doğal Sistemler", "Kayaç türleri", ("ad", "tur"), [
    ("Granit", "derinlik (iç püskürük) katılaşım kayacı"), ("Bazalt", "yüzey (dış püskürük) katılaşım kayacı"), ("Andezit", "yüzey (dış püskürük) katılaşım kayacı"),
    ("Kalker", "kimyasal tortul kayaç"), ("Traverten", "kimyasal tortul kayaç"), ("Kumtaşı", "fiziksel (mekanik) tortul kayaç"), ("Kil taşı", "fiziksel (mekanik) tortul kayaç"),
    ("Kömür", "organik tortul kayaç"), ("Mercan kalkeri", "organik tortul kayaç"), ("Mermer", "başkalaşım (metamorfik) kayacı"), ("Gnays", "başkalaşım (metamorfik) kayacı"),
    ("Kuvarsit", "başkalaşım (metamorfik) kayacı"),
], {"tur": ("kayaç türü", "Kayaç türü", "{ad}: {deger}.")}, sekil=False)

T(K, "jeoloji", "jeolojik zaman", "10.2", 10, "Doğal Sistemler", "Jeolojik zamanlar", ("ad", "olay"), [
    ("Prekambriyen (İlk zaman öncesi)", "Türkiye'de Menderes ve Kırşehir masiflerinin oluştuğu zaman"),
    ("I. jeolojik zaman (Paleozoik)", "Zonguldak çevresindeki taş kömürü yataklarının oluştuğu zaman"),
    ("II. jeolojik zaman (Mezozoik)", "dinozorların yaşadığı ve Tetis denizinin geniş yer kapladığı zaman"),
    ("III. jeolojik zaman (Tersiyer)", "Alp kıvrımlarıyla Türkiye'nin bugünkü dağlarının oluştuğu, linyit ve petrolün oluştuğu zaman"),
    ("IV. jeolojik zaman (Kuaterner)", "buzul dönemlerinin yaşandığı ve İstanbul ile Çanakkale boğazlarının oluştuğu zaman"),
], {"olay": ("öne çıkan olayı", "Öne çıkan olayı", "{ad}: {deger}.")}, sekil=False)

T(K, "harita_kavram", "harita ve konum kavramı", "9.2", 9, "Harita Bilgisi", "Harita ve konum ile ilgili temel kavramlar", ("ad", "tanim"), [
    ("Ölçek", "haritadaki uzunluğun gerçek uzunluğa oranı"), ("İzohips", "aynı yükseltideki noktaları birleştiren eğri"),
    ("Paralel", "Ekvator'a paralel olarak çizildiği varsayılan daireler"), ("Meridyen", "kutup noktalarını birleştiren yarım daireler"),
    ("Enlem", "bir noktanın Ekvator'a olan açısal uzaklığı"), ("Boylam", "bir noktanın başlangıç meridyenine olan açısal uzaklığı"),
    ("Ekvator", "Dünya'yı Kuzey ve Güney yarım kürelere ayıran 0° paraleli"), ("Başlangıç meridyeni", "Greenwich'ten geçen 0° meridyeni"),
    ("Dönenceler", "Güneş ışınlarının yıl içinde dik açıyla gelebildiği en uç paraleller"), ("Kutup daireleri", "66°33′ kuzey ve güney paralelleri"),
    ("Eğim", "iki nokta arasındaki yükselti farkının yatay uzaklığa oranı"),
], {"tanim": TN}, sekil=False)

T(K, "nufus_kavram", "nüfus kavramı", "10.4", 10, "Nüfus", "Nüfus ile ilgili temel kavramlar", ("ad", "tanim"), [
    ("Aritmetik nüfus yoğunluğu", "toplam nüfusun yüzölçümüne bölünmesiyle bulunan değer"),
    ("Fizyolojik nüfus yoğunluğu", "toplam nüfusun tarım alanına bölünmesiyle bulunan değer"),
    ("Tarımsal nüfus yoğunluğu", "tarımla geçinen nüfusun tarım alanına bölünmesiyle bulunan değer"),
    ("Doğal nüfus artışı", "doğum oranı ile ölüm oranı arasındaki fark"),
    ("Nüfus piramidi", "nüfusun yaş ve cinsiyete göre dağılımını gösteren grafik"),
    ("Beyin göçü", "nitelikli iş gücünün başka ülkelere göç etmesi"),
    ("Mevsimlik göç", "tarım ve turizm gibi işler için belirli dönemlerde yapılan geçici göç"),
    ("Bağımlı nüfus", "çalışma çağı dışındaki çocuk ve yaşlı nüfus"),
    ("Kentleşme", "kent nüfusunun toplam nüfus içindeki payının artması"),
], {"tanim": TN}, sekil=False)

T(K, "ruzgar", "yerel rüzgâr", "9.4", 9, "İklim", "Türkiye'de esen yerel rüzgârlar", ("ad", "yon"), [
    ("Yıldız", "kuzey"), ("Poyraz", "kuzeydoğu"), ("Gün doğusu", "doğu"), ("Keşişleme", "güneydoğu"), ("Kıble", "güney"), ("Lodos", "güneybatı"),
    ("Gün batısı", "batı"), ("Karayel", "kuzeybatı"),
], {"yon": ("estiği yön", "Estiği yön", "{ad} rüzgârı şu yönden eser: {deger}.")}, sekil=False)

T(K, "dogal_yer", "doğal güzellik", "11.3", 11, "Türkiye'de Turizm", "Türkiye'deki doğal turizm alanları ve yer şekilleri", ("ad", "sekil"), [
    ("Pamukkale (Denizli)", "traverten"), ("Göreme (Nevşehir)", "peribacası"), ("Damlataş Mağarası (Alanya)", "sarkıt ve dikit"), ("Saklıkent (Muğla-Antalya)", "kanyon"),
    ("Ihlara Vadisi (Aksaray)", "Melendiz Çayı'nın oluşturduğu vadi ve kaya oyma kiliseler"), ("Salda Gölü (Burdur)", "karstik göl"), ("Ölüdeniz (Fethiye)", "lagün"), ("Tortum Şelalesi (Erzurum)", "heyelan set gölü çıkışındaki şelale"),
], {"sekil": ("öne çıkan yer şekli", "Öne çıkan yer şekli", "{ad}: {deger}.")}, sekil=False)
