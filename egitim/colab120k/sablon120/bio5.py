"""Adım 5 (Biyoloji) — 120K için yazılmış yeni Maarif bilgi tabloları (popülasyon ve komünite, madde döngüleri, çevre sorunları,
biyoçeşitlilik, sinir hücresi ve beyin, iskelet ve kaslar, bağışıklık, boşaltım ve solunum olayları, kemosentez, hücre döngüsü,
üreme türleri, sindirim hormonları, kan hücreleri). Tablolar ders kitabı düzeyindeki yerleşik bilgilerdir; çeldiriciler motor
tarafından aynı tablonun diğer satırlarından seçilir. 100K biyoloji kaydına (sablonlar.biyo.KAYIT) eklenir."""
from sablonlar.biyo import KAYIT as K
from sablonlar.tablo import T

TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
G = ("görevi", "Görevi", "{ad}: {deger}.")

T(K, "populasyon_kavram", "ekoloji kavramı", "BIY-B11", 10, "2. Ünite: Enerji ve Ekoloji", "Popülasyon kavramları", ("ad", "tanim"), [
    ("Popülasyon", "belirli bir alanda yaşayan aynı türe ait bireylerin oluşturduğu topluluk"),
    ("Komünite", "aynı alanda yaşayan farklı tür popülasyonlarının oluşturduğu topluluk"),
    ("Ekosistem", "komünitenin cansız çevresiyle birlikte oluşturduğu sistem"),
    ("Habitat", "bir canlının yaşadığı doğal ortam"),
    ("Ekolojik niş", "bir türün ekosistemdeki görevi ve kaynak kullanım biçimi"),
    ("Taşıma kapasitesi", "bir ortamın sürekli olarak barındırabileceği en fazla birey sayısı"),
    ("Biyotik potansiyel", "uygun koşullarda bir popülasyonun gösterebileceği en yüksek üreme gücü"),
    ("Çevre direnci", "popülasyonun büyümesini sınırlayan besin, yer ve hastalık gibi etmenlerin tümü"),
    ("Biyosfer", "yeryüzünde canlıların yaşadığı tüm ortamların toplamı"),
    ("Popülasyon yoğunluğu", "birim alan ya da hacimdeki birey sayısı"),
], {"tanim": TN})

T(K, "komunite_kavram", "popülasyon olayı", "BIY-B11", 10, "2. Ünite: Enerji ve Ekoloji", "Popülasyon büyüklüğünü değiştiren olaylar", ("ad", "etki", "aciklama"), [
    ("Doğum (natalite)", "popülasyonu artırır", "birim zamanda doğan birey sayısı"),
    ("Ölüm (mortalite)", "popülasyonu azaltır", "birim zamanda ölen birey sayısı"),
    ("Göçle gelme (imigrasyon)", "popülasyonu artırır", "başka bir popülasyondan bireylerin katılması"),
    ("Göçle gitme (emigrasyon)", "popülasyonu azaltır", "bireylerin popülasyondan ayrılması"),
    ("Salgın hastalık", "popülasyonu azaltır", "kısa sürede çok sayıda bireyin hastalanıp ölmesi"),
    ("Besin bolluğu", "popülasyonu artırır", "çevre direncinin azalması ve üremenin hızlanması"),
    ("Avcı sayısının artması", "popülasyonu azaltır", "av türünün bireylerinin daha çok tüketilmesi"),
], {"etki": ("popülasyona etkisi", "Popülasyona etkisi", "{ad}: {deger}."), "aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "madde_dongusu", "döngü olayı", "BIY-B12", 10, "2. Ünite: Enerji ve Ekoloji", "Madde döngüleri", ("ad", "dongu", "aciklama"), [
    ("Azot bağlama", "azot döngüsü", "havadaki azotun bazı bakterilerce amonyağa dönüştürülmesi"),
    ("Amonifikasyon", "azot döngüsü", "ayrıştırıcıların organik azotlu atıkları amonyağa dönüştürmesi"),
    ("Nitrifikasyon", "azot döngüsü", "amonyağın nitrit ve nitrat bakterilerince nitrata dönüştürülmesi"),
    ("Denitrifikasyon", "azot döngüsü", "nitratın bazı bakterilerce serbest azot gazına dönüştürülmesi"),
    ("Fotosentez", "karbon döngüsü", "atmosferdeki karbondioksitin organik maddeye katılması"),
    ("Hücresel solunum", "karbon döngüsü", "organik maddedeki karbonun karbondioksit olarak atmosfere verilmesi"),
    ("Fosil yakıtların yanması", "karbon döngüsü", "milyonlarca yıl önce depolanmış karbonun atmosfere salınması"),
    ("Terleme (transpirasyon)", "su döngüsü", "bitkilerin yapraklarından su buharı kaybetmesi"),
    ("Buharlaşma", "su döngüsü", "deniz, göl ve toprak yüzeyindeki suyun buhar hâline geçmesi"),
    ("Yoğuşma ve yağış", "su döngüsü", "atmosferdeki su buharının bulut oluşturup yeryüzüne inmesi"),
], {"dongu": ("ilgili döngü", "İlgili döngü", "{ad}: {deger}."), "aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "cevre_sorun", "çevre sorunu", "BIY-B13", 10, "2. Ünite: Enerji ve Ekoloji", "Çevre sorunları ve sürdürülebilirlik", ("ad", "neden", "sonuc"), [
    ("Küresel ısınma", "sera gazlarının (özellikle karbondioksit ve metanın) atmosferde artması", "buzulların erimesi ve deniz seviyesinin yükselmesi"),
    ("Asit yağmurları", "kükürt ve azot oksitlerin atmosferde suyla birleşmesi", "ormanların zarar görmesi ve göllerin asitlenmesi"),
    ("Ozon tabakasının incelmesi", "kloroflorokarbon (CFC) gazlarının atmosfere salınması", "yeryüzüne ulaşan morötesi ışınların artması"),
    ("Ötrofikasyon", "tarım gübrelerindeki nitrat ve fosfatların sulara karışması", "algların aşırı çoğalması ve sudaki oksijenin azalması"),
    ("Biyolojik birikim", "DDT ve ağır metaller gibi yıkılamayan maddelerin besin zincirine girmesi", "besin zincirinin üst basamaklarında zehir miktarının artması"),
    ("Erozyon", "bitki örtüsünün yok edilmesi", "verimli toprağın su ve rüzgârla taşınması"),
    ("Habitat kaybı", "ormansızlaşma, kentleşme ve sulak alanların kurutulması", "türlerin yok olması ve biyoçeşitliliğin azalması"),
    ("Işık kirliliği", "gece boyunca aşırı ve yanlış yönlendirilmiş yapay aydınlatma", "göçmen kuşların ve deniz kaplumbağalarının yön bulmasının bozulması"),
], {"neden": ("başlıca nedeni", "Başlıca nedeni", "{ad}: {deger}."), "sonuc": ("başlıca sonucu", "Başlıca sonucu", "{ad}: {deger}.")})

T(K, "biyocesitlilik", "koruma kavramı", "BIY-B13", 10, "2. Ünite: Enerji ve Ekoloji", "Biyoçeşitlilik ve koruma", ("ad", "tanim"), [
    ("Endemik tür", "yalnızca belirli bir coğrafi bölgede doğal olarak yaşayan tür"),
    ("İstilacı tür", "doğal yayılış alanı dışına taşınıp yerli türlere zarar veren tür"),
    ("Gen bankası", "tohum ve genetik materyalin gelecekte kullanılmak üzere saklandığı yer"),
    ("Milli park", "doğal ve kültürel değerleri korunan, bilim ve turizm amaçlı ayrılan alan"),
    ("Tabiat parkı", "bitki örtüsü ve yaban hayatı bütünlüğü içinde dinlenme amaçlı korunan alan"),
    ("Tür çeşitliliği", "bir bölgede bulunan farklı türlerin sayısı ve bolluğu"),
    ("Genetik çeşitlilik", "bir türün bireyleri arasındaki kalıtsal farklılıklar"),
    ("Ekosistem çeşitliliği", "bir bölgedeki farklı yaşam ortamlarının çokluğu"),
], {"tanim": TN})

T(K, "sinir_hucre", "nöron yapısı", "BIY-B14", 11, "3. Ünite: Tepki ve Homeostazi", "Sinir hücresi ve impuls iletimi", ("ad", "gorev"), [
    ("Dendrit", "uyarıları alıp hücre gövdesine iletmek"),
    ("Akson", "impulsu hücre gövdesinden uzaklaştırarak iletmek"),
    ("Miyelin kılıf", "aksonu yalıtarak impuls iletimini hızlandırmak"),
    ("Ranvier boğumu", "impulsun boğumdan boğuma atlayarak iletilmesini sağlamak"),
    ("Sinaps", "bir nöronla başka bir nöron ya da hedef hücre arasında iletim sağlamak"),
    ("Duyu nöronu", "uyarıları reseptörlerden merkezi sinir sistemine taşımak"),
    ("Motor nöron", "emirleri merkezi sinir sisteminden kas ve bezlere iletmek"),
    ("Ara nöron", "duyu ve motor nöronlar arasında bağlantı kurmak"),
    ("Nörotransmitter", "sinaps aralığında impulsu kimyasal olarak bir sonraki hücreye aktarmak"),
], {"gorev": G})

T(K, "beyin_bolum", "merkezi sinir sistemi bölümü", "BIY-B14", 11, "3. Ünite: Tepki ve Homeostazi", "Beyin ve omuriliğin bölümleri", ("ad", "gorev", "bolum"), [
    ("Beyin kabuğu (serebrum)", "istemli hareketler, düşünme, öğrenme ve hafıza", "ön beyin"),
    ("Talamus", "duyu impulslarını beyin kabuğundaki ilgili merkeze aktarma", "ön beyin"),
    ("Hipotalamus", "vücut sıcaklığı, açlık ve susuzluk merkezlerinin denetimi", "ön beyin"),
    ("Orta beyin", "görme ve işitmeyle ilgili refleksler", "orta beyin"),
    ("Beyincik", "denge ve kas hareketlerinin koordinasyonu", "arka beyin"),
    ("Omurilik soğanı", "soluk alıp verme, kalp atışı ve yutkunma gibi hayati olayların denetimi", "arka beyin"),
    ("Pons", "beyin bölümleri arasında köprü oluşturma ve solunumun düzenlenmesine yardım", "arka beyin"),
    ("Omurilik", "refleks merkezi olma ve impulsları beyne iletme", "omurilik"),
], {"gorev": G, "bolum": ("ait olduğu bölüm", "Ait olduğu bölüm", "{ad}: {deger}.")})

T(K, "iskelet_kemik", "kemik", "BIY-B16", 11, "3. Ünite: Tepki ve Homeostazi", "Kemik çeşitleri", ("ad", "tip"), [
    ("Uyluk kemiği", "uzun kemik"), ("Kol kemiği", "uzun kemik"), ("Parmak kemikleri", "uzun kemik"),
    ("El bilek kemikleri", "kısa kemik"), ("Ayak bilek kemikleri", "kısa kemik"),
    ("Kafatası kemikleri", "yassı kemik"), ("Kürek kemiği", "yassı kemik"), ("Kaburgalar", "yassı kemik"), ("Göğüs kemiği", "yassı kemik"),
    ("Omurlar", "düzensiz kemik"),
], {"tip": ("kemik tipi", "Kemik tipi", "{ad}: {deger}.")})

T(K, "kas_doku", "destek ve hareket yapısı", "BIY-B16", 11, "3. Ünite: Tepki ve Homeostazi", "Eklemler, kaslar ve bağ yapıları", ("ad", "ozellik"), [
    ("Çizgili kas", "iskelete bağlı, istemli çalışan ve çok çekirdekli hücrelerden oluşan kas"),
    ("Düz kas", "iç organların duvarında bulunan, istemsiz çalışan ve tek çekirdekli hücrelerden oluşan kas"),
    ("Kalp kası", "çizgili görünümlü olduğu hâlde istemsiz çalışan kas"),
    ("Tendon (kiriş)", "kası kemiğe bağlayan sağlam bağ doku"),
    ("Ligament", "eklemlerde kemikleri birbirine bağlayan bağ doku"),
    ("Oynar eklem", "diz ve omuzda görülen, geniş hareket sağlayan eklem"),
    ("Yarı oynar eklem", "omurlar arasında görülen, sınırlı hareket sağlayan eklem"),
    ("Oynamaz eklem", "kafatası kemikleri arasında görülen, hareket sağlamayan eklem"),
    ("Kıkırdak", "eklem yüzeylerini kaplayarak sürtünmeyi azaltan esnek doku"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "bagisiklik_hucre", "savunma hücresi ya da molekülü", "BIY-B19", 11, "3. Ünite: Tepki ve Homeostazi", "Bağışıklık hücreleri ve molekülleri", ("ad", "gorev", "savunma"), [
    ("Nötrofil", "mikroplara karşı ilk ulaşan fagositoz yapan akyuvar olmak", "doğal (özgül olmayan) savunma"),
    ("Makrofaj", "mikropları fagositozla yutup antijenleri lenfositlere sunmak", "doğal (özgül olmayan) savunma"),
    ("Doğal öldürücü hücre", "virüsle enfekte olmuş ve kanserli hücreleri öldürmek", "doğal (özgül olmayan) savunma"),
    ("B lenfosit", "antijeni tanıyıp plazma hücrelerine farklılaşmak", "edinsel (özgül) savunma"),
    ("Plazma hücresi", "antikor üretip kana salgılamak", "edinsel (özgül) savunma"),
    ("Yardımcı T hücresi", "B ve sitotoksik T hücrelerini uyararak bağışıklık yanıtını başlatmak", "edinsel (özgül) savunma"),
    ("Sitotoksik T hücresi", "enfekte olmuş vücut hücrelerini doğrudan yok etmek", "edinsel (özgül) savunma"),
    ("Bellek hücresi", "aynı antijenle yeniden karşılaşıldığında hızlı ve güçlü yanıt sağlamak", "edinsel (özgül) savunma"),
    ("İnterferon", "virüsle enfekte hücreden salgılanıp komşu hücreleri virüse karşı korumak", "doğal (özgül olmayan) savunma"),
], {"gorev": G, "savunma": ("savunma türü", "Savunma türü", "{ad}: {deger}.")})

T(K, "bagisiklik_tur", "bağışıklık kazanma yolu", "BIY-B19", 11, "3. Ünite: Tepki ve Homeostazi", "Aktif ve pasif bağışıklık", ("ad", "tur"), [
    ("Hastalığı geçirme", "doğal aktif bağışıklık"),
    ("Aşı yaptırma", "yapay aktif bağışıklık"),
    ("Anne sütüyle antikor alma", "doğal pasif bağışıklık"),
    ("Plasentadan anneden antikor geçmesi", "doğal pasif bağışıklık"),
    ("Hazır antikor içeren serum alma", "yapay pasif bağışıklık"),
    ("Mikrobun zayıflatılmış hâliyle karşılaşma", "yapay aktif bağışıklık"),
    ("Yılan sokmasında panzehir serumu uygulama", "yapay pasif bağışıklık"),
], {"tur": ("bağışıklık türü", "Bağışıklık türü", "{ad}: {deger}.")})

T(K, "bosaltim_organ", "boşaltıma katılan organ", "BIY-B20", 11, "3. Ünite: Tepki ve Homeostazi", "Boşaltıma yardımcı organlar", ("ad", "atilan"), [
    ("Böbrekler", "üre, fazla su ve tuzları idrar olarak"),
    ("Akciğerler", "karbondioksit ve su buharını soluk verme ile"),
    ("Deri", "su, tuz ve az miktarda üreyi ter ile"),
    ("Karaciğer", "yıkılan alyuvarlardan oluşan bilirubini safra ile"),
    ("Kalın bağırsak", "sindirilmeyen artıkları dışkı ile"),
], {"atilan": ("uzaklaştırdığı madde", "Uzaklaştırdığı madde", "{ad}: {deger}.")})

T(K, "solunum_olay", "solunum olayı", "BIY-B20", 11, "3. Ünite: Tepki ve Homeostazi", "Soluk alma, soluk verme ve gaz taşınması", ("ad", "aciklama"), [
    ("Soluk alma (inspirasyon)", "diyafram kasılıp düzleşir ve göğüs boşluğunun hacmi artar"),
    ("Soluk verme (ekspirasyon)", "diyafram gevşeyip kubbeleşir ve göğüs boşluğunun hacmi azalır"),
    ("Alveollerde gaz değişimi", "oksijen alveolden kana, karbondioksit kandan alveole difüzyonla geçer"),
    ("Oksijenin taşınması", "oksijenin büyük kısmı alyuvarlardaki hemoglobine bağlanarak taşınır"),
    ("Karbondioksitin taşınması", "karbondioksitin büyük kısmı kan plazmasında bikarbonat iyonu olarak taşınır"),
    ("Doku düzeyinde gaz değişimi", "oksijen kandan dokulara, karbondioksit dokulardan kana geçer"),
], {"aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "kemosentez_canli", "enerji dönüşümü", "BIY-B09", 12, "2. Ünite: Enerji ve Ekoloji", "Enerji dönüşümleri ve ürünleri", ("ad", "urun", "yer"), [
    ("Fotosentez", "glikoz ve oksijen", "kloroplast"),
    ("Kemosentez", "inorganik maddelerin oksidasyon enerjisiyle üretilen organik madde", "bazı bakterilerin sitoplazması ve hücre zarı"),
    ("Oksijenli solunum", "karbondioksit, su ve çok miktarda ATP", None),
    ("Etil alkol fermantasyonu", "etil alkol, karbondioksit ve az miktarda ATP", None),
    ("Laktik asit fermantasyonu", "laktik asit ve az miktarda ATP", "kas hücrelerinin sitoplazması (oksijen yetersizken)"),
    ("Glikoliz", "pirüvat, NADH ve net 2 ATP", None),
    ("Krebs döngüsü", "karbondioksit, NADH ve FADH₂", "mitokondri matriksi"),
    ("Elektron taşıma sistemi", "NADH ve FADH₂ elektronlarıyla ATP sentezi ve suyun oluşumu", "mitokondri iç zarı"),
], {"urun": ("oluşan ürün", "Oluşan ürün", "{ad}: {deger}."), "yer": ("gerçekleştiği yer", "Gerçekleştiği yer", "{ad}: {deger}.")})

T(K, "hucre_dongusu", "hücre döngüsü kavramı", "BIY-B21", 10, "4. Ünite: Üreme ve Gen", "Hücre döngüsü ve kromozom yapısı", ("ad", "tanim"), [
    ("Kromatin", "DNA ve proteinlerden oluşan, bölünmeyen hücrede gevşek hâlde bulunan yapı"),
    ("Kromatit", "eşlenmiş kromozomun sentromerle bağlı iki kolundan her biri"),
    ("Sentromer", "kardeş kromatitlerin birbirine bağlandığı bölge"),
    ("Homolog kromozom", "biri anneden biri babadan gelen, aynı genleri taşıyan kromozom çifti"),
    ("Tetrat", "mayoz I profazında eşleşen homolog kromozomların oluşturduğu dört kromatitli yapı"),
    ("Krossing-over", "homolog kromozomların kardeş olmayan kromatitleri arasında parça değişimi"),
    ("Sitokinez", "çekirdek bölünmesinden sonra sitoplazmanın bölünmesi"),
    ("Kontrol noktası", "hücre döngüsünde bir sonraki evreye geçişin denetlendiği aşama"),
], {"tanim": TN})

T(K, "ureme_tur", "üreme biçimi", "BIY-B21", 10, "4. Ünite: Üreme ve Gen", "Eşeysiz ve eşeyli üreme örnekleri", ("ad", "ornek"), [
    ("İkiye bölünme", "bakteri ve amip"),
    ("Tomurcuklanma", "bira mayası ve hidra"),
    ("Sporla üreme", "küf mantarı"),
    ("Rejenerasyon", "deniz yıldızı ve planarya"),
    ("Vejetatif üreme", "çilekte stolon ve patateste yumru"),
    ("Partenogenez", "arı erkeklerinin döllenmemiş yumurtadan gelişmesi"),
    ("Döllenmeyle üreme", "insan, kurbağa ve çiçekli bitkiler"),
], {"ornek": ("örneği", "Örneği", "{ad}: {deger}.")})

T(K, "sindirim_hormon", "sindirimi düzenleyen hormon", "BIY-B17", 11, "3. Ünite: Tepki ve Homeostazi", "Sindirimi düzenleyen hormonlar", ("ad", "salgilayan", "etki"), [
    ("Gastrin", "mide", "mide özsuyunun salgılanmasını uyarmak"),
    ("Sekretin", "on iki parmak bağırsağı", "pankreastan bikarbonatça zengin öz su salgılatmak"),
    ("Kolesistokinin", "on iki parmak bağırsağı", "safra kesesini kasıp pankreastan enzim salgılatmak"),
    ("İnsülin", "pankreas", "kan şekerini düşürmek"),
    ("Glukagon", "pankreas", "karaciğerde glikojeni yıkarak kan şekerini yükseltmek"),
    ("Ghrelin", "mide", "açlık hissini artırmak"),
], {"salgilayan": ("salgılandığı organ", "Salgılandığı organ", "{ad}: {deger}."), "etki": ("etkisi", "Etkisi", "{ad}: {deger}.")})

T(K, "kan_hucre", "kan bileşeni", "BIY-B18", 11, "3. Ünite: Tepki ve Homeostazi", "Kanın bileşenleri", ("ad", "gorev"), [
    ("Alyuvar (eritrosit)", "hemoglobin ile oksijen taşımak"),
    ("Akyuvar (lökosit)", "vücudu mikroplara karşı savunmak"),
    ("Kan pulcuğu (trombosit)", "kanın pıhtılaşmasını başlatmak"),
    ("Kan plazması", "besin, hormon ve artık maddeleri çözünmüş olarak taşımak"),
    ("Fibrinojen", "pıhtılaşmada fibrin ipliklerine dönüşmek"),
    ("Albümin", "kanın osmotik basıncını korumak"),
    ("Hemoglobin", "alyuvarlarda oksijene bağlanmak"),
], {"gorev": G})

T(K, "enzim_kavram", "enzim kavramı", "BIY-B03", 9, "1. Ünite: Yaşam ve Organizasyon", "Enzimlerin yapısı ve çalışması", ("ad", "tanim"), [
    ("Aktif bölge", "enzimde substratın bağlandığı ve tepkimenin gerçekleştiği bölge"),
    ("Substrat", "enzimin etki ettiği ve ürüne dönüştürdüğü madde"),
    ("Apoenzim", "bileşik enzimin protein kısmı"),
    ("Kofaktör", "bileşik enzimin çalışması için gereken metal iyonu gibi inorganik yardımcı kısım"),
    ("Koenzim", "çoğu vitaminlerden oluşan organik yardımcı kısım"),
    ("Holoenzim", "apoenzim ile yardımcı kısmın birleşmesiyle oluşan etkin enzim"),
    ("İnhibitör", "enzimin etkinliğini azaltan ya da durduran madde"),
    ("Aktivatör", "enzimin etkinliğini artıran madde"),
    ("Denatürasyon", "yüksek sıcaklık veya uygun olmayan pH nedeniyle enzimin yapısının bozulması"),
    ("Aktivasyon enerjisi", "tepkimenin başlaması için gereken enerji; enzimler bu enerjiyi düşürür"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "enzim_etmen", "enzim etkinliğine etki eden etmen", "BIY-B03", 9, "1. Ünite: Yaşam ve Organizasyon", "Enzim etkinliğine etki eden etmenler", ("ad", "etki"), [
    ("Sıcaklığın optimuma kadar artması", "moleküllerin çarpışması artar ve hız optimumda en yüksek olur"),
    ("Sıcaklığın optimumun çok üstüne çıkması", "enzim denatüre olur ve tepkime durur"),
    ("Sıcaklığın çok düşmesi", "enzim geçici olarak yavaşlar, ısınınca yeniden çalışır"),
    ("Substrat derişiminin artması", "hız, enzimler doyana kadar artıp sonra sabitlenir"),
    ("Enzim derişiminin artması", "substrat bol olduğu sürece hız enzim miktarıyla orantılı artar"),
    ("Ortam pH'ının optimumdan uzaklaşması", "aktif bölgenin yükleri değişir ve enzim etkinliği düşer"),
    ("Ortama inhibitör eklenmesi", "inhibitör enzime bağlanarak substratın bağlanmasını engeller"),
], {"etki": ("tepkimeye etkisi", "Tepkimeye etkisi", "{ad}: {deger}.")})
