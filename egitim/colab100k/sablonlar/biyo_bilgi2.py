"""Biyoloji — doğrulanmış bilgi tabloları (2): sınıflandırma, ekoloji, kalıtım kavramları, bitkiler, bilim tarihi."""
from .biyo import KAYIT as K
from .tablo import T

G = ("görevi", "Görevi", "{ad}: {deger}.")
O = ("özelliği", "Özelliği", "{ad}: {deger}.")
TN = ("tanımı", "Tanımı", "{ad}: {deger}.")

T(K, "alem", "canlı", "9.3", 9, "Canlıların Sınıflandırılması", "Canlı âlemleri ve örnekleri", ("ad", "alem"), [
    ("Öglena", "Protistler"), ("Amip", "Protistler"), ("Paramesyum", "Protistler"),
    ("Şapkalı mantar", "Mantarlar"), ("Bira mayası", "Mantarlar"), ("Küf mantarı", "Mantarlar"),
    ("Siyanobakteri", "Bakteriler"), ("Escherichia coli", "Bakteriler"),
    ("Metanojen arke", "Arkeler"), ("Tuz seven (halofil) arke", "Arkeler"),
    ("Eğrelti", "Bitkiler"), ("Kara yosunu", "Bitkiler"), ("Çam", "Bitkiler"), ("Buğday", "Bitkiler"),
    ("Sünger", "Hayvanlar"), ("Denizanası", "Hayvanlar"), ("Toprak solucanı", "Hayvanlar"), ("Bal arısı", "Hayvanlar"),
], {"alem": ("âlemi", "Âlemi", "{ad} şu âleme aittir: {deger}.")})

T(K, "alem_oz", "âlem", "9.3", 9, "Canlıların Sınıflandırılması", "Âlemlerin genel özellikleri", ("ad", "oz"), [
    ("Bakteriler", "prokaryot hücreli, peptidoglikan hücre duvarlı canlılar"),
    ("Arkeler", "aşırı tuzlu veya sıcak ortamlarda da yaşayabilen prokaryot canlılar"),
    ("Protistler", "çoğu tek hücreli olan ökaryot canlılar"),
    ("Mantarlar", "kitin yapılı hücre duvarına sahip, heterotrof ökaryotlar"),
    ("Bitkiler", "selüloz hücre duvarına sahip, fotosentez yapan ökaryotlar"),
    ("Hayvanlar", "hücre duvarı bulunmayan, heterotrof ve çok hücreli ökaryotlar"),
], {"oz": O})

T(K, "hayvan_sinif", "hayvan", "9.3", 9, "Canlıların Sınıflandırılması", "Hayvanlar âleminin sınıfları", ("ad", "sinif"), [
    ("Yunus", "Memeliler"), ("Yarasa", "Memeliler"), ("Balina", "Memeliler"), ("Kirpi", "Memeliler"),
    ("Penguen", "Kuşlar"), ("Deve kuşu", "Kuşlar"), ("Kartal", "Kuşlar"),
    ("Kaplumbağa", "Sürüngenler"), ("Timsah", "Sürüngenler"), ("Yılan", "Sürüngenler"), ("Kertenkele", "Sürüngenler"),
    ("Kurbağa", "İki yaşamlılar"), ("Semender", "İki yaşamlılar"),
    ("Köpek balığı", "Balıklar"), ("Alabalık", "Balıklar"),
    ("Örümcek", "Eklem bacaklılar"), ("Kelebek", "Eklem bacaklılar"), ("Yengeç", "Eklem bacaklılar"),
    ("Ahtapot", "Yumuşakçalar"), ("Midye", "Yumuşakçalar"),
], {"sinif": ("sınıfı (grubu)", "Sınıfı", "{ad} şu gruptadır: {deger}.")})

T(K, "hayvan_sinif_oz", "hayvan grubu", "9.3", 9, "Canlıların Sınıflandırılması", "Hayvan gruplarının özellikleri", ("ad", "oz"), [
    ("Memeliler", "yavrularını süt bezleriyle besler, vücutları kılla örtülüdür"),
    ("Kuşlar", "vücutları tüyle örtülüdür, kemikleri havalıdır"),
    ("Sürüngenler", "vücutları kuru pullarla örtülüdür, kabuklu yumurta bırakırlar"),
    ("İki yaşamlılar", "larva evresinde solungaçla, ergin evrede akciğer ve deriyle solunum yaparlar"),
    ("Balıklar", "solungaçla solunum yapar, yüzgeçlerle hareket ederler"),
    ("Eklem bacaklılar", "kitin yapılı dış iskelete ve eklemli üyelere sahiptir"),
    ("Yumuşakçalar", "vücutları yumuşaktır, çoğunda kalsiyum karbonat kabuk bulunur"),
], {"oz": O})

T(K, "ekoloji_kavram", "ekoloji kavramı", "10.3", 10, "Ekosistem Ekolojisi", "Ekosistemin bileşenleri", ("ad", "tanim"), [
    ("Popülasyon", "aynı türe ait, aynı alanda yaşayan bireylerin oluşturduğu topluluk"),
    ("Komünite", "belirli bir alanda yaşayan farklı türlere ait popülasyonların tümü"),
    ("Ekosistem", "komünite ile cansız çevrenin oluşturduğu bütün"),
    ("Habitat", "bir canlının yaşadığı doğal ortam"),
    ("Ekolojik niş", "bir türün ekosistemdeki rolü ve yaşam biçimi"),
    ("Biyosfer", "Dünya'da canlıların yaşadığı tüm ortamlar"),
    ("Üretici", "inorganik maddelerden organik besin üreten canlı"),
    ("Ayrıştırıcı", "ölü organik maddeleri inorganik maddelere parçalayan canlı"),
    ("Tüketici", "besinini başka canlılardan hazır olarak alan canlı"),
], {"tanim": TN})

T(K, "tur_iliski", "ilişki türü", "10.3", 10, "Ekosistem Ekolojisi", "Türler arası ilişkiler ve madde döngüleri", ("ad", "tanim"), [
    ("Mutualizm", "iki türün de yarar sağladığı birliktelik"),
    ("Kommensalizm", "bir türün yararlanıp diğerinin etkilenmediği birliktelik"),
    ("Parazitlik", "bir türün yararlanıp diğerinin zarar gördüğü birliktelik"),
    ("Av–avcı ilişkisi", "bir türün diğerini besin olarak tükettiği ilişki"),
    ("Rekabet", "aynı kaynağı kullanan türlerin birbirini olumsuz etkilediği ilişki"),
    ("Azot bağlama", "atmosferdeki azotun bakterilerce amonyağa dönüştürülmesi"),
    ("Nitrifikasyon", "amonyağın bakterilerce nitrit ve nitrata dönüştürülmesi"),
    ("Denitrifikasyon", "nitratın bakterilerce azot gazına dönüştürülmesi"),
], {"tanim": TN})

T(K, "bitki_doku", "bitki dokusu veya yapısı", "12.3", 12, "Bitki Biyolojisi", "Bitkisel dokular", ("ad", "gorev"), [
    ("Meristem", "sürekli bölünerek bitkinin büyümesini sağlar"),
    ("Epidermis", "bitkinin dış yüzeyini örterek korur"),
    ("Parankima", "fotosentez ve besin depolama gibi işler görür"),
    ("Kollenkima", "genç gövde ve yapraklarda esnek destek sağlar"),
    ("Sklerenkima", "çeperi kalınlaşmış ölü hücrelerle sağlam destek sağlar"),
    ("Ksilem", "su ve mineralleri kökten yapraklara taşır"),
    ("Floem", "organik besinleri bitkinin her yerine taşır"),
    ("Stoma", "gaz alışverişini ve terlemeyi sağlar"),
    ("Kök tüyü", "topraktan su ve mineral emilimini artırır"),
    ("Kambiyum", "gövdenin enine büyümesini sağlar"),
], {"gorev": G})

T(K, "bitki_hormon", "bitki hormonu", "12.3", 12, "Bitki Biyolojisi", "Bitkilerde büyüme düzenleyiciler", ("ad", "etki"), [
    ("Oksin", "hücre uzamasını ve ışığa yönelimi sağlar"),
    ("Giberellin", "gövde uzamasını ve tohum çimlenmesini uyarır"),
    ("Sitokinin", "hücre bölünmesini uyarır"),
    ("Absisik asit", "kuraklıkta stomaların kapanmasını sağlar"),
    ("Etilen", "meyve olgunlaşmasını hızlandırır"),
], {"etki": ("etkisi", "Etkisi", "{ad}: {deger}.")})

T(K, "cicek", "çiçek ve tohum yapısı", "12.3", 12, "Bitki Biyolojisi", "Bitkilerde eşeyli üreme", ("ad", "gorev"), [
    ("Başçık (anter)", "polenlerin üretildiği yapıdır"),
    ("Tepecik", "polenlerin tutunduğu dişi organ kısmıdır"),
    ("Dişicik borusu", "polen tüpünün yumurtalığa ilerlediği yoldur"),
    ("Yumurtalık", "döllenmeden sonra meyveye dönüşür"),
    ("Tohum taslağı", "döllenmeden sonra tohuma dönüşür"),
    ("Taç yaprak", "renkli yapısıyla tozlaşmayı sağlayan canlıları çeker"),
    ("Çanak yaprak", "tomurcuk hâlindeki çiçeği korur"),
    ("Endosperm", "tohumda embriyonun beslenmesini sağlayan besin dokusudur"),
], {"gorev": G})

T(K, "eseysiz", "üreme biçimi", "10.1", 10, "Hücre Bölünmeleri", "Eşeysiz üreme çeşitleri", ("ad", "ornek"), [
    ("Bölünerek üreme", "amip ve bakteriler"),
    ("Tomurcuklanma", "bira mayası ve hidra"),
    ("Rejenerasyon", "planarya ve deniz yıldızı"),
    ("Sporla üreme", "küf mantarı ve eğrelti"),
    ("Vejetatif üreme", "çilek ve patates"),
    ("Partenogenez", "erkek bal arılarının oluşumu"),
], {"ornek": ("örnek canlı ya da olay", "Örneği", "{ad} için örnek: {deger}.")})

T(K, "genetik_kavram", "kalıtım kavramı", "10.2", 10, "Kalıtımın Genel İlkeleri", "Kalıtımla ilgili temel kavramlar", ("ad", "tanim"), [
    ("Allel", "bir genin farklı biçimleri"),
    ("Genotip", "bireyin sahip olduğu genlerin bileşimi"),
    ("Fenotip", "genotip ve çevrenin etkisiyle ortaya çıkan gözlenebilir özellik"),
    ("Homozigot", "bir özellik için aynı allelleri taşıyan birey"),
    ("Heterozigot", "bir özellik için farklı allelleri taşıyan birey"),
    ("Mutasyon", "DNA'da meydana gelen kalıtsal değişiklik"),
    ("Modifikasyon", "çevre etkisiyle oluşan, kalıtsal olmayan değişiklik"),
    ("Krossing-over", "homolog kromozomlar arasında parça değişimi"),
    ("Eş baskınlık", "iki allelin fenotipte birlikte etkisini göstermesi"),
    ("Eksik baskınlık", "heterozigot bireyde ara fenotipin ortaya çıkması"),
    ("Karyotip", "bir bireyin kromozomlarının sayı ve yapısını gösteren düzenli dizilim"),
], {"tanim": TN})

T(K, "kalitsal_hastalik", "kalıtsal durum", "10.2", 10, "Kalıtımın Genel İlkeleri", "İnsanda kalıtım ve kalıtsal hastalıklar", ("ad", "kalitim"), [
    ("Renk körlüğü", "X kromozomuna bağlı çekinik"),
    ("Hemofili", "X kromozomuna bağlı çekinik"),
    ("Albinizm", "otozomal çekinik"),
    ("Orak hücre anemisi", "otozomal çekinik"),
    ("Fenilketonüri", "otozomal çekinik"),
    ("Kistik fibrozis", "otozomal çekinik"),
    ("Huntington hastalığı", "otozomal baskın"),
    ("Polidaktili (çok parmaklılık)", "otozomal baskın"),
    ("Down sendromu", "kromozom sayısındaki değişiklik"),
    ("Turner sendromu", "kromozom sayısındaki değişiklik"),
    ("Klinefelter sendromu", "kromozom sayısındaki değişiklik"),
], {"kalitim": ("kalıtım biçimi (nedeni)", "Kalıtım biçimi", "{ad}: {deger}.")})

T(K, "molekuler", "moleküler yapı veya enzim", "12.1", 12, "Genden Proteine", "DNA eşlenmesi ve protein sentezinde görevli yapılar", ("ad", "gorev"), [
    ("DNA helikaz", "DNA'nın çift zincirini açar"),
    ("DNA polimeraz", "eşlenmede nükleotitleri kalıba göre birleştirir"),
    ("DNA ligaz", "DNA parçalarını birbirine bağlar"),
    ("RNA polimeraz", "transkripsiyonda mRNA sentezler"),
    ("Restriksiyon enzimi", "DNA'yı belirli baz dizilerinden keser"),
    ("mRNA", "genetik şifreyi ribozoma taşır"),
    ("tRNA", "amino asitleri ribozoma taşır"),
    ("rRNA", "ribozomun yapısına katılır"),
    ("Gen", "belirli bir özelliği belirleyen DNA bölümüdür"),
    ("Kodon", "bir amino asidi şifreleyen üçlü baz dizisidir"),
], {"gorev": G})

T(K, "biyoteknoloji", "biyoteknoloji kavramı", "12.1", 12, "Genden Proteine", "Biyoteknoloji ve genetik mühendisliği", ("ad", "tanim"), [
    ("Klonlama", "genetik olarak özdeş birey veya hücre elde etme"),
    ("PCR", "DNA'nın belirli bir bölgesinin laboratuvarda çok sayıda kopyalanması"),
    ("Gen aktarımı", "bir canlıya başka bir canlıdan gen aktarılması"),
    ("Plazmit", "bakterilerde bulunan, gen aktarımında vektör olarak kullanılan halkasal DNA"),
    ("Gen tedavisi", "hatalı genin işlevini sağlam gen aktararak düzeltmeyi amaçlayan yöntem"),
    ("Kök hücre", "farklı hücre tiplerine dönüşebilen özelleşmemiş hücre"),
    ("DNA parmak izi", "bireylerin DNA dizilerindeki farklılıklarla tanınması"),
], {"tanim": TN})

T(K, "bilim_insani", "bilim insanı", "9.1", 9, "Yaşam Bilimi Biyoloji", "Biyolojinin gelişimine katkı sağlayan bilim insanları", ("ad", "katki"), [
    ("Gregor Mendel", "bezelyelerle kalıtımın temel ilkelerini ortaya koydu"),
    ("Watson ve Crick", "DNA'nın çift sarmal modelini önerdi"),
    ("Robert Hooke", "mantar dokusunda hücreyi ilk kez gözlemleyip adlandırdı"),
    ("Antonie van Leeuwenhoek", "geliştirdiği mikroskopla mikroskobik canlıları ilk gözlemleyenlerden oldu"),
    ("Schleiden ve Schwann", "tüm canlıların hücrelerden oluştuğunu ileri sürdü"),
    ("Rudolf Virchow", "her hücrenin önceden var olan bir hücreden oluştuğunu belirtti"),
    ("Louis Pasteur", "kendiliğinden oluş görüşünü deneylerle çürüttü"),
    ("Charles Darwin", "doğal seçilim yoluyla evrim kuramını ortaya koydu"),
    ("Carl Linnaeus", "canlılar için ikili adlandırma sistemini geliştirdi"),
    ("Alexander Fleming", "penisilini keşfetti"),
], {"katki": ("bilime katkısı", "Bilime katkısı", "{ad}: {deger}.")})

T(K, "biyoloji_yontem", "bilimsel yöntem kavramı", "9.1", 9, "Yaşam Bilimi Biyoloji", "Bilimsel yöntem", ("ad", "tanim"), [
    ("Hipotez", "gözleme dayanan, test edilebilir geçici açıklama"),
    ("Kontrol grubu", "deneyde değişkenin uygulanmadığı karşılaştırma grubu"),
    ("Bağımsız değişken", "deneyde araştırmacının bilerek değiştirdiği faktör"),
    ("Bağımlı değişken", "bağımsız değişkene bağlı olarak ölçülen sonuç"),
    ("Sabit tutulan değişken", "deney boyunca değiştirilmeyen koşul"),
    ("Teori (kuram)", "çok sayıda deneyle desteklenmiş kapsamlı açıklama"),
    ("Gözlem", "duyu organları veya araçlarla bilgi toplama"),
], {"tanim": TN})

T(K, "evrim_kavram", "evrim kavramı", "12.4", 12, "Canlılar ve Çevre", "Adaptasyon ve doğal seçilim", ("ad", "tanim"), [
    ("Adaptasyon", "canlının çevresine uyumunu artıran kalıtsal özellik"),
    ("Doğal seçilim", "çevreye uyumlu bireylerin daha fazla hayatta kalıp üremesi"),
    ("Varyasyon", "aynı türün bireyleri arasındaki kalıtsal farklılıklar"),
    ("Yapay seçilim", "insanın istediği özellikteki bireyleri seçerek çoğaltması"),
    ("Fosil", "geçmişte yaşamış canlıların kalıntıları ya da izleri"),
    ("Homolog organ", "kökeni aynı, görevi farklı olabilen organ"),
    ("Analog organ", "görevi aynı, kökeni farklı olan organ"),
    ("Körelmiş organ", "işlevini büyük ölçüde yitirmiş organ"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "bitki_tasima", "taşıma kavramı", "12.3", 12, "Bitki Biyolojisi", "Bitkilerde madde taşınması", ("ad", "tanim"), [
    ("Terleme", "yapraklardan su buharı kaybı; suyun yukarı çekilmesine katkı sağlar"),
    ("Kök basıncı", "kökte biriken suyun gövdeye doğru itilmesi"),
    ("Kohezyon", "su molekülleri arasındaki çekim kuvveti"),
    ("Adhezyon", "su molekülleri ile ksilem çeperi arasındaki çekim"),
    ("Kılcallık", "ince borularda suyun kendiliğinden yükselmesi"),
    ("Damlama (gutasyon)", "yaprak kenarlarından sıvı hâlde su damlaları çıkması"),
    ("Kütle akışı", "floemde organik besinlerin basınç farkıyla taşınması"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "bitki_hareket", "bitki hareketi", "12.3", 12, "Bitki Biyolojisi", "Bitkilerde tropizma ve nasti hareketleri", ("ad", "tanim"), [
    ("Fototropizma", "bitki organlarının ışığa yönelmesi"),
    ("Gravitropizma", "bitki organlarının yer çekimine göre yönelmesi"),
    ("Hidrotropizma", "köklerin suya doğru yönelmesi"),
    ("Tigmotropizma", "sarılıcı bitkilerin dokunduğu desteğe yönelmesi"),
    ("Kemotropizma", "polen tüpünün kimyasal uyarıya doğru ilerlemesi"),
    ("Nasti", "uyarının yönünden bağımsız gerçekleşen hareket (küstüm otunun yaprak kapatması)"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "embriyo", "gelişim evresi veya tabakası", "11.6", 11, "Üreme Sistemi ve Embriyonik Gelişim", "Embriyonik gelişim", ("ad", "tanim"), [
    ("Zigot", "sperm ile yumurtanın birleşmesiyle oluşan ilk hücre"),
    ("Morula", "bölünmelerle oluşan dut görünümlü hücre topluluğu"),
    ("Blastula", "içinde sıvı dolu boşluk bulunan embriyo evresi"),
    ("Gastrula", "embriyonik tabakaların oluştuğu evre"),
    ("Ektoderm", "deri ve sinir sistemini oluşturan tabaka"),
    ("Mezoderm", "kas, kemik ve dolaşım sistemini oluşturan tabaka"),
    ("Endoderm", "sindirim kanalının iç yüzeyini ve akciğerleri oluşturan tabaka"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})
