"""Biyoloji — doğrulanmış bilgi tabloları (1): hücre, biyomoleküller, sistemler."""
from .biyo import KAYIT as K
from .tablo import T

G = ("görevi", "Görevi", "{ad}: {deger}.")
O = ("özelliği", "Özelliği", "{ad}: {deger}.")
TN = ("tanımı", "Tanımı", "{ad}: {deger}.")

T(K, "organel", "hücre yapısı", "9.2", 9, "Hücre", "Hücrenin yapısı ve organeller", ("ad", "gorev", "zar"), [
    ("Mitokondri", "oksijenli solunumla ATP üretimi", "çift zarlı"),
    ("Kloroplast", "fotosentez", "çift zarlı"),
    ("Çekirdek", "hücre etkinliklerinin yönetimi ve kalıtım bilgisinin saklanması", "çift zarlı"),
    ("Ribozom", "protein sentezi", "zarsız"),
    ("Golgi cisimciği", "salgı maddelerinin paketlenmesi ve salgılanması", "tek zarlı"),
    ("Lizozom", "hücre içi sindirim", "tek zarlı"),
    ("Granüllü endoplazmik retikulum", "ribozomlarda sentezlenen proteinlerin taşınması", "tek zarlı"),
    ("Granülsüz endoplazmik retikulum", "lipit sentezi ve zararlı maddelerin etkisizleştirilmesi", "tek zarlı"),
    ("Sentrozom", "hayvan hücresinde bölünme sırasında iğ ipliklerinin oluşturulması", "zarsız"),
    ("Koful", "su, besin ve artık maddelerin depolanması", "tek zarlı"),
    ("Peroksizom", "hidrojen peroksidin parçalanması", "tek zarlı"),
    ("Hücre duvarı", "bitki hücresine destek ve koruma sağlanması", None),
    ("Hücre zarı", "madde alışverişinin seçici olarak denetlenmesi", None),
], {"gorev": G, "zar": ("zar yapısı", "Zar yapısı", "{ad}: {deger}.")})

T(K, "bolunme_evre", "bölünme evresi", "10.1", 10, "Hücre Bölünmeleri", "Mitoz ve mayoz evreleri", ("ad", "olay"), [
    ("İnterfaz", "DNA'nın eşlenmesi ve hücrenin bölünmeye hazırlanması"),
    ("Profaz", "kromatin ipliklerinin kısalıp kalınlaşarak kromozomların belirginleşmesi"),
    ("Metafaz", "kromozomların hücrenin ekvator düzleminde dizilmesi"),
    ("Anafaz", "kardeş kromatitlerin zıt kutuplara çekilmesi"),
    ("Telofaz", "kutuplarda çekirdek zarının yeniden oluşması"),
    ("Sitokinez", "sitoplazmanın bölünmesi"),
    ("Profaz I", "homolog kromozomlar arasında krossing-over gerçekleşmesi"),
    ("Anafaz I", "homolog kromozomların zıt kutuplara ayrılması"),
], {"olay": ("gerçekleşen olay", "Gerçekleşen olay", "{ad}: {deger}.")})

T(K, "biyomolekul", "biyomolekül", "9.1", 9, "Canlıların Temel Bileşenleri", "Karbonhidratlar, lipitler ve proteinler", ("ad", "oz"), [
    ("Glikoz", "hücrelerin temel enerji kaynağı olan monosakkarit"),
    ("Sükroz", "glikoz ve fruktozdan oluşan disakkarit"),
    ("Laktoz", "glikoz ve galaktozdan oluşan disakkarit"),
    ("Maltoz", "iki glikoz molekülünden oluşan disakkarit"),
    ("Nişasta", "bitkilerin depo polisakkariti"),
    ("Glikojen", "hayvanlarda karaciğer ve kaslarda depolanan polisakkarit"),
    ("Selüloz", "bitki hücre duvarının yapısına katılan polisakkarit"),
    ("Kitin", "mantar hücre duvarında ve eklem bacaklıların dış iskeletinde bulunan polisakkarit"),
    ("Fosfolipit", "hücre zarının temel yapısını oluşturan lipit"),
    ("Kolesterol", "hayvan hücre zarında bulunan ve bazı hormonların öncülü olan steroit"),
    ("Enzim", "tepkimeleri hızlandıran, çoğunlukla protein yapılı biyolojik katalizör"),
    ("ATP", "hücrede enerji aktarımını sağlayan nükleotit"),
], {"oz": O})

T(K, "vitamin", "vitamin", "9.1", 9, "Canlıların Temel Bileşenleri", "Vitaminler", ("ad", "eksik", "coz"), [
    ("A vitamini", "gece körlüğü", "yağda çözünür"),
    ("D vitamini", "raşitizm (kemik gelişim bozukluğu)", "yağda çözünür"),
    ("K vitamini", "kanın pıhtılaşmasında gecikme", "yağda çözünür"),
    ("E vitamini", None, "yağda çözünür"),
    ("C vitamini", "skorbüt (diş eti kanaması)", "suda çözünür"),
    ("B1 vitamini", "beriberi", "suda çözünür"),
    ("B3 vitamini (niasin)", "pellagra", "suda çözünür"),
    ("B12 vitamini", "kansızlık (pernisiyöz anemi)", "suda çözünür"),
], {"eksik": ("eksikliğinde görülen rahatsızlık", "Eksikliğinde görülen rahatsızlık", "{ad} eksikliğinde görülen rahatsızlık: {deger}."),
    "coz": ("çözünürlüğü", "Çözünürlüğü", "{ad}: {deger}.")})

T(K, "mineral", "mineral", "9.1", 9, "Canlıların Temel Bileşenleri", "Mineraller", ("ad", "gorev"), [
    ("Demir", "hemoglobinin yapısına katılır"),
    ("Kalsiyum", "kemik ve diş yapısına katılır, kanın pıhtılaşmasında görev alır"),
    ("İyot", "tiroksin hormonunun yapısına katılır"),
    ("Magnezyum", "klorofilin yapısına katılır"),
    ("Flor", "diş minesini güçlendirir"),
    ("Sodyum", "hücre dışı sıvının başlıca iyonu olarak vücudun su ve tuz dengesini sağlar"),
    ("Fosfor", "ATP ve nükleik asitlerin yapısına katılır"),
], {"gorev": G})

T(K, "madde_gecisi", "madde geçişi", "9.2", 9, "Hücre", "Hücre zarından madde geçişi", ("ad", "tanim", "enerji"), [
    ("Difüzyon", "maddelerin çok yoğun ortamdan az yoğun ortama kendiliğinden geçişi", "ATP harcanmaz"),
    ("Kolaylaştırılmış difüzyon", "maddelerin taşıyıcı proteinler yardımıyla yoğunluk farkı yönünde geçişi", "ATP harcanmaz"),
    ("Osmoz", "suyun seçici geçirgen zardan az yoğun çözeltiden çok yoğun çözeltiye geçişi", "ATP harcanmaz"),
    ("Aktif taşıma", "maddelerin az yoğun ortamdan çok yoğun ortama taşınması", "ATP harcanır"),
    ("Endositoz", "büyük moleküllerin zar kesecikleriyle hücre içine alınması", "ATP harcanır"),
    ("Ekzositoz", "büyük moleküllerin zar kesecikleriyle hücre dışına atılması", "ATP harcanır"),
    ("Fagositoz", "katı parçacıkların yalancı ayaklarla hücre içine alınması", "ATP harcanır"),
    ("Pinositoz", "sıvı damlacıklarının küçük keseciklerle hücre içine alınması", "ATP harcanır"),
], {"tanim": TN, "enerji": ("enerji kullanımı", "Enerji kullanımı", "{ad} sırasında enerji kullanımı: {deger}.")})

T(K, "enerji_evre", "metabolik evre", "12.2", 12, "Canlılarda Enerji Dönüşümleri", "Fotosentez ve hücresel solunum evreleri", ("ad", "yer", "olay"), [
    ("Glikoliz", "sitoplazma", "glikozun iki pirüvata yıkılması"),
    ("Krebs döngüsü", "mitokondri matriksi", "asetil-KoA'nın yıkılarak CO₂ açığa çıkması"),
    ("Elektron taşıma sistemi (solunum)", "mitokondri iç zarı", "ATP'nin büyük kısmının üretilmesi ve suyun oluşması"),
    ("Işığa bağımlı tepkimeler", "kloroplastın tilakoit zarları", "suyun ayrışması ve O₂ açığa çıkması"),
    ("Calvin döngüsü", "kloroplast stroması", "CO₂'nin özümlenerek organik madde oluşturulması"),
    ("Etil alkol fermantasyonu", "sitoplazma", "oksijensiz ortamda etil alkol ve CO₂ oluşması"),
    ("Laktik asit fermantasyonu", "sitoplazma", "oksijensiz ortamda laktik asit oluşması"),
], {"yer": ("gerçekleştiği yer", "Gerçekleştiği yer", "{ad} için gerçekleşme yeri: {deger}."), "olay": ("gerçekleşen olay", "Gerçekleşen olay", "{ad}: {deger}.")})

T(K, "doku", "doku", "10.3", 10, "Hayvan Dokuları", "Hayvansal dokular", ("ad", "oz"), [
    ("Epitel doku", "vücudun dış yüzeyini ve organların iç yüzeyini örter"),
    ("Kıkırdak doku", "kan damarı içermeyen esnek destek dokusudur"),
    ("Kemik doku", "vücuda destek sağlar ve kalsiyum depolar"),
    ("Kan", "plazma ve kan hücrelerinden oluşan sıvı bağ dokudur"),
    ("Yağ doku", "enerji depolar ve ısı yalıtımı sağlar"),
    ("Çizgili kas", "iskelete bağlıdır ve istemli çalışır"),
    ("Düz kas", "iç organların duvarında bulunur ve istemsiz çalışır"),
    ("Kalp kası", "çizgili görünümlüdür ancak istemsiz çalışır"),
    ("Sinir dokusu", "uyartıları alır ve iletir"),
], {"oz": O})

T(K, "sindirim_enzim", "sindirim enzimi", "11.1", 11, "Sindirim Sistemi", "Kimyasal sindirim ve enzimler", ("ad", "yer", "besin"), [
    ("Tükürük amilazı", "tükürük bezleri", "nişasta"),
    ("Pepsin", "mide", "protein"),
    ("Pankreas amilazı", "pankreas", "nişasta"),
    ("Tripsin", "pankreas", "protein"),
    ("Pankreas lipazı", "pankreas", "yağ"),
    ("Maltaz", "ince bağırsak", "maltoz"),
    ("Laktaz", "ince bağırsak", "laktoz"),
    ("Sükraz", "ince bağırsak", "sükroz"),
    ("Peptidaz", "ince bağırsak", "küçük peptitler"),
], {"yer": ("salgılandığı yer", "Salgılandığı yer", "{ad} için salgılandığı yer: {deger}."), "besin": ("etki ettiği besin", "Etki ettiği besin", "{ad} için etki ettiği besin: {deger}.")})

T(K, "sindirim_organ", "sindirim yapısı", "11.1", 11, "Sindirim Sistemi", "Sindirim sistemi organları", ("ad", "gorev"), [
    ("Ağız", "nişastanın kimyasal sindiriminin başladığı yer"),
    ("Yemek borusu", "besinlerin peristaltik hareketlerle mideye iletildiği yapı"),
    ("Mide", "proteinlerin kimyasal sindiriminin başladığı yer"),
    ("İnce bağırsak", "kimyasal sindirimin tamamlandığı ve besinlerin emildiği yer"),
    ("Kalın bağırsak", "su ve minerallerin emildiği yer"),
    ("Karaciğer", "safranın üretildiği organ"),
    ("Safra kesesi", "safranın depolandığı yapı"),
    ("Pankreas", "sindirim enzimlerini ince bağırsağa salgılayan organ"),
], {"gorev": G})

T(K, "kalp_damar", "damar", "11.2", 11, "Dolaşım Sistemi", "Kalp ve büyük damarlar", ("ad", "bag", "kan"), [
    ("Aort", "sol karıncıktan çıkar", "oksijence zengin kan"),
    ("Akciğer atardamarı", "sağ karıncıktan çıkar", "oksijence fakir kan"),
    ("Akciğer toplardamarı", "sol kulakçığa açılır", "oksijence zengin kan"),
    ("Üst ana toplardamar", "sağ kulakçığa açılır", "oksijence fakir kan"),
    ("Alt ana toplardamar", "sağ kulakçığa açılır", "oksijence fakir kan"),
    ("Koroner atardamar", "aorttan ayrılarak kalp kasını besler", "oksijence zengin kan"),
], {"bag": ("kalple bağlantısı", "Kalple bağlantısı", "{ad}: {deger}."), "kan": ("taşıdığı kan", "Taşıdığı kan", "{ad} içindeki kan: {deger}.")})

T(K, "kan_dolasim", "dolaşım yapısı", "11.2", 11, "Dolaşım Sistemi", "Kan ve dolaşım yapıları", ("ad", "gorev"), [
    ("Alyuvar", "oksijen taşır"),
    ("Akyuvar", "vücudu mikroplara karşı savunur"),
    ("Trombosit (kan pulcuğu)", "kanın pıhtılaşmasında görev alır"),
    ("Kan plazması", "besin, hormon ve atık maddeleri taşıyan sıvı kısımdır"),
    ("Lenf damarları", "doku sıvısını toplayarak kana geri döndürür"),
    ("Kılcal damar", "kan ile doku arasında madde alışverişini sağlar"),
    ("Kalp kapakçıkları", "kanın geri akmasını önler"),
    ("Lenf düğümü", "lenfteki mikropları süzer"),
], {"gorev": G})

T(K, "solunum_yapi", "solunum yapısı", "11.3", 11, "Solunum Sistemi", "Solunum sistemi yapıları", ("ad", "gorev"), [
    ("Burun boşluğu", "havayı ısıtır, nemlendirir ve temizler"),
    ("Gırtlak", "ses tellerini içerir"),
    ("Soluk borusu", "kıkırdak halkalarla desteklenen hava yoludur"),
    ("Bronş", "soluk borusunun akciğerlere giren dallarıdır"),
    ("Alveol", "gaz alışverişinin gerçekleştiği hava keseciğidir"),
    ("Diyafram", "kasılınca göğüs boşluğunu genişleterek soluk almayı sağlar"),
    ("Akciğer zarı (plevra)", "akciğerleri saran çift katlı zardır"),
], {"gorev": G})

T(K, "bosaltim_yapi", "boşaltım yapısı", "11.4", 11, "Üriner Sistem", "Böbrek ve nefronun yapısı", ("ad", "gorev"), [
    ("Glomerulus", "kanın süzüldüğü kılcal damar yumağıdır"),
    ("Bowman kapsülü", "glomerulustan süzülen sıvıyı toplar"),
    ("Proksimal tüp", "glikoz ve amino asitlerin tamamına yakınının geri emildiği bölümdür"),
    ("Henle kulpu", "su ve tuz geri emilimiyle idrarın yoğunlaşmasına katkı sağlar"),
    ("Toplama kanalı", "ADH etkisiyle suyun geri emildiği bölümdür"),
    ("Üreter", "idrarı böbrekten idrar kesesine taşır"),
    ("İdrar kesesi", "idrarın geçici olarak depolandığı yerdir"),
    ("Üretra", "idrarı vücut dışına atar"),
], {"gorev": G})

T(K, "hormon", "hormon", "11.5", 11, "Endokrin Sistem", "Hormonlar ve salgılandığı bezler", ("ad", "bez", "etki"), [
    ("İnsülin", "pankreas", "kan şekerini düşürür"),
    ("Glukagon", "pankreas", "karaciğerde glikojeni yıkarak kan şekerini yükseltir"),
    ("Tiroksin", "tiroit bezi", "metabolizma hızını artırır"),
    ("Kalsitonin", "tiroit bezi", "kandaki kalsiyum düzeyini düşürür"),
    ("Parathormon", "paratiroit bezi", "kandaki kalsiyum düzeyini yükseltir"),
    ("Adrenalin", "böbrek üstü bezi öz bölgesi", "ani stres anında kalp atım hızını artırır"),
    ("Aldosteron", "böbrek üstü bezi kabuk bölgesi", "böbreklerde sodyum geri emilimini artırır"),
    ("Kortizol", "böbrek üstü bezi kabuk bölgesi", "stres anında proteinlerden glikoz üretimini artırır"),
    ("ADH (antidiüretik hormon)", "hipofiz bezi arka lobu", "böbreklerde suyun geri emilimini artırır"),
    ("Oksitosin", "hipofiz bezi arka lobu", "doğum sırasında rahim kasılmalarını artırır"),
    ("Büyüme hormonu", "hipofiz bezi ön lobu", "kemik ve kas büyümesini uyarır"),
    ("Prolaktin", "hipofiz bezi ön lobu", "süt bezlerinde süt üretimini uyarır"),
    ("TSH (tiroit uyarıcı hormon)", "hipofiz bezi ön lobu", "tiroit bezini uyarır"),
    ("Melatonin", "epifiz bezi", "uyku ve uyanıklık düzenine etki eder"),
    ("Testosteron", "testis", "erkek sekonder eşey özelliklerinin gelişimini sağlar"),
    ("Östrojen", "yumurtalık", "dişi sekonder eşey özelliklerinin gelişimini sağlar"),
    ("Progesteron", "yumurtalık", "rahim duvarını gebeliğe hazırlar ve korur"),
], {"bez": ("salgılandığı bez", "Salgılandığı bez", "{ad} için salgılandığı bez: {deger}."), "etki": ("etkisi", "Etkisi", "{ad}: {deger}.")})

T(K, "sinir_yapi", "sinir sistemi yapısı", "11.5", 11, "Sinir Sistemi", "Merkezi ve çevresel sinir sistemi", ("ad", "gorev"), [
    ("Uç beyin (beyin kabuğu)", "düşünme, öğrenme ve istemli hareketlerin kontrolü"),
    ("Beyincik", "vücut dengesinin ve kas hareketlerinin koordinasyonu"),
    ("Omurilik soğanı", "soluk alıp verme ve kalp atışının düzenlenmesi"),
    ("Hipotalamus", "vücut sıcaklığının, açlık ve susama hissinin düzenlenmesi"),
    ("Talamus", "duyu uyartılarının beyin kabuğuna aktarılması"),
    ("Omurilik", "refleks merkezi olma ve beyin ile vücut arasında iletim"),
    ("Sempatik sinir sistemi", "stres anında vücudu harekete hazırlama"),
    ("Parasempatik sinir sistemi", "vücudu dinlenme durumuna döndürme"),
], {"gorev": G})

T(K, "duyu_yapi", "duyu yapısı", "11.5", 11, "Duyu Organları", "Göz ve kulağın yapısı", ("ad", "gorev"), [
    ("Kornea", "göze gelen ışığı kıran saydam tabaka"),
    ("İris", "göz bebeğinin büyüklüğünü ayarlayan yapı"),
    ("Göz merceği", "ışığı retinaya odaklayan yapı"),
    ("Retina", "ışığa duyarlı reseptörleri içeren tabaka"),
    ("Çubuk hücreleri", "loş ışıkta siyah-beyaz görmeyi sağlayan reseptörler"),
    ("Koni hücreleri", "renkli görmeyi sağlayan reseptörler"),
    ("Sarı benek", "görüntünün en net algılandığı bölge"),
    ("Kör nokta", "görme sinirinin çıktığı, reseptör bulunmayan bölge"),
    ("Kulak zarı", "ses dalgalarıyla titreşen zar"),
    ("Çekiç, örs ve üzengi", "titreşimleri iç kulağa ileten kemikçikler"),
    ("Östaki borusu", "orta kulaktaki basıncı dış ortamla dengeleyen yapı"),
    ("Salyangoz (koklea)", "işitme reseptörlerini içeren yapı"),
    ("Yarım daire kanalları", "dönme hareketlerinde dengeyi algılayan yapı"),
], {"gorev": G})

T(K, "destek_hareket", "destek ve hareket yapısı", "11.1", 11, "Destek ve Hareket Sistemi", "İskelet, eklemler ve kaslar", ("ad", "oz"), [
    ("Kırmızı kemik iliği", "kan hücrelerinin üretildiği dokudur"),
    ("Sarı kemik iliği", "yağ depolayan dokudur"),
    ("Periost (kemik zarı)", "kemiğin enine büyümesini ve onarımını sağlar"),
    ("Büyüme kıkırdağı", "kemiğin boyca uzamasını sağlar"),
    ("Oynar eklem", "geniş hareket sağlar (diz, dirsek)"),
    ("Yarı oynar eklem", "sınırlı hareket sağlar (omurlar arası)"),
    ("Oynamaz eklem", "hareket sağlamaz (kafatası kemikleri)"),
    ("Kiriş (tendon)", "kası kemiğe bağlar"),
    ("Bağ (ligament)", "kemikleri eklem yerinde birbirine bağlar"),
], {"oz": O})

T(K, "bagisiklik", "bağışıklık kavramı", "11.2", 11, "Bağışıklık Sistemi", "Vücudun savunulması", ("ad", "tanim"), [
    ("Antijen", "vücutta bağışıklık tepkisi başlatan yabancı molekül"),
    ("Antikor", "plazma hücrelerinin ürettiği, antijene özgü protein"),
    ("Aşı", "zayıflatılmış veya öldürülmüş etkenle aktif bağışıklık kazandırma"),
    ("Serum", "hazır antikor verilerek pasif bağışıklık kazandırma"),
    ("Makrofaj", "yabancı maddeleri fagositozla yok eden savunma hücresi"),
    ("Hafıza hücresi", "aynı antijenle ikinci karşılaşmada hızlı yanıt sağlayan lenfosit"),
    ("T lenfosit", "timusta olgunlaşan, hücresel bağışıklıktan sorumlu lenfosit"),
    ("Deri ve mukoza", "vücudun doğuştan gelen ilk savunma hattı"),
], {"tanim": TN})

T(K, "insan_ureme", "üreme yapısı", "11.6", 11, "Üreme Sistemi ve Embriyonik Gelişim", "İnsanda üreme sistemi", ("ad", "gorev"), [
    ("Testis", "sperm ve testosteron üretir"),
    ("Epididimis", "spermlerin olgunlaştığı ve depolandığı yapıdır"),
    ("Prostat bezi", "spermlerin hareketini kolaylaştıran sıvıyı salgılar"),
    ("Yumurtalık", "yumurta hücresi ile östrojen ve progesteron üretir"),
    ("Fallop tüpü", "döllenmenin gerçekleştiği yerdir"),
    ("Rahim (uterus)", "embriyonun tutunup geliştiği yerdir"),
    ("Plasenta", "anne ile embriyo arasında madde alışverişini sağlar"),
], {"gorev": G})
