"""Adım 6–7 (Türk Dili ve Edebiyatı) — 120K için yazılmış yeni Maarif bilgi tabloları.

Adım 6 (EDB-E01…E14): ekler, fiil kipleri, fiilimsiler, zamir/sıfat/zarf türleri, edat-bağlaç-ünlem, sözcükte ve cümlede anlam,
yazım yanlışları, noktalama görevleri, düşünceyi geliştirme yolları, öğretici metin türleri, nazım birimleri ve uyak, divan ve halk
nazım biçimleri, destanlar, geçiş dönemi eserleri, âşık ve tekke şairleri, divan şairleri, halk hikâyeleri, geleneksel tiyatro.
Adım 7 (EDB-E15…E23): Tanzimat, Servet-i Fünun, Fecr-i Âti ve Millî Edebiyat sanatçıları ve eserleri, Cumhuriyet şiiri, romanı,
hikâyesi ve tiyatrosu, edebî dergiler, Batı akımlarının temsilci ve eserleri, dünya edebiyatı, roman ve tiyatro kavramları.
Tablolar ders kitabı düzeyindeki yerleşik bilgilerdir; 100K edb tablolarındaki satır/özellik çiftleri tekrar edilmez.
"""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("edebiyat", "EDB")
K = KAYIT
TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
OR = ("örneği", "Örneği", "{ad}: {deger}.")
U1, U2, U3, U4 = ("1. Ünite: Anlamın Yapı Taşları (Dil Bilgisi ve Sözcükte Anlam)", "2. Ünite: Anlam Arayışı (Cümle, Paragraf ve Metin Türleri)",
                  "3. Ünite: Şiir ve Söz Sanatları", "4. Ünite: İslamiyet Öncesi, Halk ve Divan Edebiyatı")
U5, U6, U7 = "5. Ünite: Tanzimat, Servet-i Fünun ve Fecr-i Âti", "6. Ünite: Millî Edebiyat ve Cumhuriyet Dönemi", "7. Ünite: Edebî Akımlar ve Dünya Edebiyatı"

# ================================================================== ADIM 6
T(K, "ek_turu", "ek", "EDB-E02", 9, U1, "Yapım ve çekim ekleri", ("ad", "tur", "ornek"), [
    ("-lik", "isimden isim yapım eki", "gözlük"),
    ("-ci", "isimden isim yapım eki", "simitçi"),
    ("-siz", "isimden isim yapım eki", "evsiz"),
    ("-le", "isimden fiil yapım eki", "temizlemek"),
    ("-al", "isimden fiil yapım eki", "daralmak"),
    ("-ar (isimden)", "isimden fiil yapım eki", "morarmak"),
    ("-gi", "fiilden isim yapım eki", "sevgi"),
    ("-ici", "fiilden isim yapım eki", "yapıcı"),
    ("-im", "fiilden isim yapım eki", "doğum"),
    ("-dir", "fiilden fiil yapım eki", "yazdırmak"),
    ("-il", "fiilden fiil yapım eki", "açılmak"),
    ("-iş", "fiilden fiil yapım eki", "görüşmek"),
    ("-ler", "çekim eki (çoğul eki)", "kitaplar"),
    ("-de (hâl eki)", "çekim eki (bulunma hâl eki)", "evde"),
    ("-den (hâl eki)", "çekim eki (ayrılma hâl eki)", "okuldan"),
], {"tur": ("ek türü", "Ek türü", "{ad}: {deger}."), "ornek": OR})

T(K, "fiil_kip", "fiil kipi", "EDB-E02", 10, U1, "Fiillerde kip ve kişi", ("ad", "ek", "ornek", "grup"), [
    ("Görülen geçmiş zaman", "-di", "geldi", "haber (bildirme) kipi"),
    ("Öğrenilen geçmiş zaman", "-miş", "gelmiş", "haber (bildirme) kipi"),
    ("Şimdiki zaman", "-yor", "geliyor", "haber (bildirme) kipi"),
    ("Gelecek zaman", "-ecek", "gelecek", "haber (bildirme) kipi"),
    ("Geniş zaman", "-r / -ar / -ir", "gelir", "haber (bildirme) kipi"),
    ("Dilek-şart kipi", "-se", "gelse", "dilek (tasarlama) kipi"),
    ("Gereklilik kipi", "-meli", "gelmeli", "dilek (tasarlama) kipi"),
    ("İstek kipi", "-e", "gele", "dilek (tasarlama) kipi"),
    ("Emir kipi", "ek almaz (2. tekil kişi)", "gel", "dilek (tasarlama) kipi"),
], {"ek": ("kip eki", "Kip eki", "{ad}: {deger}."), "ornek": OR, "grup": ("kip grubu", "Kip grubu", "{ad}: {deger}.")}, capraz=True)

T(K, "fiilimsi", "fiilimsi eki", "EDB-E02", 10, U1, "Fiilimsiler", ("ad", "tur", "ornek"), [
    ("-me", "isim-fiil", "okuma"), ("-mek", "isim-fiil", "yazmak"), ("-iş", "isim-fiil", "gidiş"),
    ("-en", "sıfat-fiil", "koşan çocuk"), ("-esi", "sıfat-fiil", "okunası kitap"), ("-mez", "sıfat-fiil", "tükenmez kalem"),
    ("-dik", "sıfat-fiil", "okuduğum kitap"), ("-ecek", "sıfat-fiil", "gidilecek yer"), ("-miş", "sıfat-fiil", "pişmiş aş"),
    ("-ip", "zarf-fiil", "gülüp geçti"), ("-ince", "zarf-fiil", "görünce sevindi"), ("-ken", "zarf-fiil", "yürürken düştü"),
    ("-meden", "zarf-fiil", "düşünmeden konuştu"), ("-erek", "zarf-fiil", "koşarak geldi"), ("-dikçe", "zarf-fiil", "okudukça öğrendi"),
    ("-e ... -e", "zarf-fiil", "güle güle"),
], {"tur": ("fiilimsi türü", "Fiilimsi türü", "{ad}: {deger}."), "ornek": OR})

T(K, "zamir_turu", "zamir türü", "EDB-E02", 9, U1, "Zamirler", ("ad", "tanim", "ornek"), [
    ("Kişi zamiri", "kişilerin yerini tutan zamir", "ben, sen, o, biz, siz, onlar"),
    ("İşaret zamiri", "varlıkları işaret yoluyla karşılayan zamir", "bu, şu, o, bunlar, öteki"),
    ("Belgisiz zamir", "varlıkların yerini belirsiz biçimde tutan zamir", "biri, herkes, hepsi, kimse"),
    ("Soru zamiri", "varlıkların yerini soru yoluyla tutan zamir", "kim, ne, hangisi, kaçı"),
    ("Dönüşlülük zamiri", "kişi zamirinin yerini tutan ve 'kendi' sözcüğüyle kurulan zamir", "kendim, kendin, kendisi"),
    ("İlgi zamiri", "tamlayanın yerini tutan '-ki' eki", "benimki, seninki, okulunki"),
], {"tanim": TN, "ornek": OR})

T(K, "sifat_turu", "sıfat türü", "EDB-E02", 9, U1, "Sıfatlar", ("ad", "tanim", "ornek"), [
    ("Niteleme sıfatı", "varlığın rengini, biçimini ya da durumunu bildiren sıfat", "kırmızı elma"),
    ("İşaret sıfatı", "varlığı işaret yoluyla belirten sıfat", "bu kalem"),
    ("Asıl sayı sıfatı", "varlığın kaç tane olduğunu bildiren sıfat", "üç kitap"),
    ("Belgisiz sıfat", "varlığı belirsiz olarak belirten sıfat", "bazı insanlar"),
    ("Soru sıfatı", "varlığı soru yoluyla belirten sıfat", "hangi ev"),
    ("Üleştirme sayı sıfatı", "varlığın eşit parçalara bölündüğünü bildiren sıfat", "ikişer elma"),
    ("Sıra sayı sıfatı", "varlığın sırasını bildiren sıfat", "üçüncü kat"),
], {"tanim": TN, "ornek": OR})

T(K, "zarf_turu", "zarf türü", "EDB-E02", 9, U1, "Zarflar", ("ad", "tanim", "ornek"), [
    ("Durum zarfı", "eylemin nasıl yapıldığını bildiren zarf", "hızlı koştu"),
    ("Zaman zarfı", "eylemin ne zaman yapıldığını bildiren zarf", "yarın gelecek"),
    ("Yer-yön zarfı", "eylemin yönünü bildiren zarf", "aşağı indi"),
    ("Miktar (azlık-çokluk) zarfı", "eylemin ya da niteliğin derecesini bildiren zarf", "çok çalıştı"),
    ("Soru zarfı", "eylemi soru yoluyla belirten zarf", "nasıl geldin"),
], {"tanim": TN, "ornek": OR})

T(K, "edat_baglac", "sözcük", "EDB-E02", 9, U1, "Edat, bağlaç ve ünlemler", ("ad", "tur", "ornek"), [
    ("gibi", "edat (ilgeç)", "kuş gibi uçtu"), ("için", "edat (ilgeç)", "senin için geldim"), ("kadar", "edat (ilgeç)", "akşama kadar bekledi"),
    ("göre", "edat (ilgeç)", "bana göre doğru"), ("üzere", "edat (ilgeç)", "gitmek üzere kalktı"),
    ("ve", "bağlaç", "kalem ve defter"), ("ama", "bağlaç", "yorgundu ama çalıştı"), ("çünkü", "bağlaç", "gelmedi çünkü hastaydı"),
    ("ya da", "bağlaç", "çay ya da kahve"), ("hem ... hem", "bağlaç", "hem okudu hem yazdı"),
    ("eyvah", "ünlem", "eyvah, otobüsü kaçırdık"), ("hey", "ünlem", "hey, buraya bak"), ("vah vah", "ünlem", "vah vah, çok yazık"),
], {"tur": ("sözcük türü", "Sözcük türü", "{ad}: {deger}."), "ornek": OR})

T(K, "anlam_iliski", "sözcükte anlam kavramı", "EDB-E03", 9, U1, "Sözcükte anlam ve anlam ilişkileri", ("ad", "tanim", "ornek"), [
    ("Gerçek (temel) anlam", "sözcüğün akla gelen ilk ve yaygın anlamı", "keskin bıçak"),
    ("Mecaz anlam", "sözcüğün temel anlamından tamamen uzaklaşarak kazandığı anlam", "keskin sözler"),
    ("Yan anlam", "temel anlamla ilgisini koruyarak kazanılan yeni anlam", "masanın ayağı"),
    ("Terim anlam", "bir bilim, sanat ya da meslek dalına özgü anlam", "açı (geometri)"),
    ("Somut anlam", "beş duyudan biriyle algılanabilen varlıkları karşılayan anlam", "taş, su"),
    ("Soyut anlam", "duyularla algılanamayan, zihinde var olan kavramları karşılayan anlam", "sevgi, korku"),
    ("Ad aktarması (mecaz-ı mürsel)", "benzetme amacı gütmeden bir sözcüğün başka bir sözcük yerine kullanılması", "Bütün salon alkışladı."),
    ("Dolaylama", "bir kavramın birden fazla sözcükle dolaylı yoldan anlatılması", "İstanbul için 'yedi tepeli şehir'"),
    ("İkileme", "anlamı güçlendirmek için sözcüklerin tekrarlanması ya da eş, yakın veya karşıt anlamlıların yan yana getirilmesi", "yavaş yavaş"),
    ("Yansıma sözcük", "doğadaki seslerin taklit edilmesiyle oluşan sözcük", "şırıl, hışırtı"),
], {"tanim": TN, "ornek": OR})

T(K, "cumle_anlam", "cümlede anlam ilişkisi", "EDB-E05", 10, U2, "Cümlede anlam ilişkileri", ("ad", "tanim", "ornek"), [
    ("Neden-sonuç", "yargının gerçekleşme nedeninin belirtilmesi", "Yağmur yağdığı için maç ertelendi."),
    ("Amaç-sonuç", "eylemin hangi amaçla yapıldığının belirtilmesi", "Sınavı kazanmak için çok çalıştı."),
    ("Koşul-sonuç", "yargının bir şarta bağlanması", "Erken çıkarsan treni yakalarsın."),
    ("Karşılaştırma", "iki ya da daha fazla varlığın benzer ya da farklı yönlerinin ortaya konması", "Kardeşi ondan daha sabırlıdır."),
    ("Öneri", "bir sorunun çözümü için yol gösterilmesi", "Bu konuyu bir uzmana danışmalısın."),
    ("Tahmin", "bir olayın gerçekleşeceğinin kesin olmadan kestirilmesi", "Akşama doğru kar yağabilir."),
    ("Abartma", "bir durumun olduğundan çok büyük ya da küçük gösterilmesi", "Bu yolu bin kere anlattım."),
    ("Ön yargı", "bir konuda deneyime dayanmadan önceden kesin yargıya varılması", "Bu filmi izlemeden sıkıcı olduğunu biliyorum."),
    ("Varsayım", "bir durumun gerçekmiş gibi kabul edilerek düşünülmesi", "Diyelim ki yarın tatil oldu."),
    ("Ünlem (sitem)", "kırgınlığın ve yakınmanın dile getirilmesi", "Bir telefon bile etmedin!"),
], {"tanim": TN, "ornek": OR})

T(K, "yazim_dogru", "sözcük", "EDB-E04", 9, U1, "Sık yanlış yazılan sözcükler", ("ad", "yanlis"), [
    ("herkes", "herkez"), ("yalnız", "yanlız"), ("yanlış", "yalnış"), ("şoför", "şöför"), ("kirpik", "kirbik"),
    ("orijinal", "orjinal"), ("eşofman", "eşortman"), ("kılavuz", "klavuz"), ("laboratuvar", "labaratuvar"), ("sürpriz", "süpriz"),
    ("unvan", "ünvan"), ("tıraş", "traş"), ("egzoz", "egzos"), ("antrenman", "antreman"), ("makine", "makina"),
    ("mütevazı", "mütevazi"), ("kibrit", "kirbit"), ("deterjan", "deterjen"),
], {"yanlis": ("yaygın yanlış yazımı", "Yaygın yanlış yazımı", "{ad}: doğru yazım; '{deger}' biçimi yanlıştır.")})

T(K, "noktalama_gorev", "kullanım", "EDB-E04", 9, U1, "Noktalama işaretlerinin kullanım yerleri", ("ad", "isaret"), [
    ("Kısaltmaların sonunda", "nokta"), ("Sıra bildiren sayılardan sonra (1. gibi)", "nokta"),
    ("Eş görevli sözcüklerin arasında", "virgül"), ("Uzun cümlelerde yüklemden uzak kalmış özneden sonra", "virgül"),
    ("Örneklere geçilirken ve açıklama yapılacağı zaman", "iki nokta"),
    ("Tamamlanmamış cümlelerin sonunda", "üç nokta"),
    ("Özel adlara getirilen eklerin ayrılmasında", "kesme işareti"),
    ("Başkasından aktarılan sözlerin başında ve sonunda", "tırnak işareti"),
    ("Cümlelerin ortasındaki açıklamaları ayırmak için", "yay ayraç"),
    ("Ögeleri arasında virgül bulunan sıralı cümleleri ayırmak için", "noktalı virgül"),
    ("Satır sonuna sığmayan sözcükleri bölerken", "kısa çizgi"),
], {"isaret": ("kullanılan noktalama işareti", "Kullanılan noktalama işareti", "{ad}: {deger}.")})

T(K, "dusunce_gelistirme", "ipucu", "EDB-E06", 10, U2, "Düşünceyi geliştirme yollarını tanıma", ("ad", "yol"), [
    ("Bir kavramın 'nedir' sorusuna cevap verilerek açıklanması", "tanımlama"),
    ("Soyut bir düşüncenin somut bir olayla desteklenmesi", "örneklendirme"),
    ("İki varlığın benzer ve farklı yönlerinin ortaya konması", "karşılaştırma"),
    ("Düşüncenin ünlü birinin sözüyle desteklenmesi", "tanık gösterme"),
    ("İstatistik ve yüzdelerle düşüncenin kanıtlanması", "sayısal verilerden yararlanma"),
    ("Bir durumun başka bir durumla benzerliğinden yararlanılması", "benzetme"),
    ("Okurun tutumunu değiştirmek için karşıt görüşün çürütülmesi", "tartışmacı anlatım"),
], {"yol": ("düşünceyi geliştirme yolu ya da anlatım biçimi", "Kullanılan yol", "{ad}: {deger}.")})

T(K, "ogretici_metin", "öğretici metin", "EDB-E07", 10, U2, "Öğretici metinlerin özellikleri", ("ad", "ozellik", "ornek"), [
    ("Deneme", "yazarın bir konudaki kişisel görüşlerini kanıtlama kaygısı olmadan samimi bir dille anlatması", "Montaigne'in Denemeler'i"),
    ("Makale", "bir düşüncenin kanıtlara dayanarak nesnel bir dille savunulması", None),
    ("Fıkra (köşe yazısı)", "güncel bir konunun kısa ve öz biçimde gazete sütununda yorumlanması", "Ahmet Rasim'in Şehir Mektupları"),
    ("Sohbet (söyleşi)", "bir konunun okurla konuşuyormuş gibi rahat bir dille işlenmesi", None),
    ("Eleştiri", "bir eserin güçlü ve zayıf yönlerinin değerlendirilmesi", "Nurullah Ataç'ın eleştiri yazıları"),
    ("Anı (hatıra)", "yazarın yaşadığı ya da tanık olduğu olayları üzerinden zaman geçtikten sonra anlatması", "Falih Rıfkı Atay'ın Zeytindağı'"),
    ("Biyografi", "bir kişinin hayatının başka biri tarafından anlatılması", "Ali Canip Yöntem'in Ömer Seyfettin biyografisi"),
    ("Günlük (günce)", "yaşananların her gün tarih atılarak kaleme alınması", "Anne Frank'ın Hatıra Defteri"),
    ("Gezi yazısı", "gezilip görülen yerlerin izlenimlerle birlikte anlatılması", "Evliya Çelebi'nin Seyahatname'si"),
    ("Mektup", "bir kişinin bir başkasına haber ya da duygu iletmek için yazdığı yazı", "Cahit Sıtkı'nın Ziya'ya Mektuplar'ı"),
], {"ozellik": ("temel özelliği", "Temel özelliği", "{ad}: {deger}."), "ornek": OR})

T(K, "nazim_birimi", "şiir yapı kavramı", "EDB-E08", 9, U3, "Nazım birimi ve şiir yapısı", ("ad", "tanim"), [
    ("Dize (mısra)", "şiirin tek satırı"),
    ("Beyit", "anlamca bütünlük taşıyan iki dizelik nazım birimi"),
    ("Dörtlük", "dört dizeden oluşan nazım birimi"),
    ("Bent", "ikiden fazla dizeden oluşan ve şiirin bölümlerini oluşturan nazım birimi"),
    ("Kıta", "divan şiirinde iki beyitten oluşan, ilk beyti uyaksız olabilen nazım biçimi"),
    ("Nakarat", "şiirde bentlerin sonunda tekrarlanan dize ya da dizeler"),
    ("Serbest şiir", "ölçü ve uyak gibi kurallara bağlı kalınmadan yazılan şiir"),
], {"tanim": TN})

T(K, "uyak_turu", "uyak kavramı", "EDB-E10", 9, U3, "Uyak ve redif", ("ad", "tanim"), [
    ("Yarım uyak", "dize sonlarında tek sesin benzerliğiyle oluşan uyak"),
    ("Tam uyak", "dize sonlarında iki sesin benzerliğiyle oluşan uyak"),
    ("Zengin uyak", "dize sonlarında üç ya da daha fazla sesin benzerliğiyle oluşan uyak"),
    ("Cinaslı uyak", "yazılışları aynı, anlamları farklı sözcüklerle yapılan uyak"),
    ("Redif", "dize sonlarında görevi ve anlamı aynı olan ek, sözcük ya da sözcük gruplarının tekrarı"),
    ("Düz uyak", "aaxa biçiminde birinci, ikinci ve dördüncü dizelerin uyaklı olduğu düzen"),
    ("Sarma uyak", "abba biçiminde birinci ile dördüncü, ikinci ile üçüncü dizelerin uyaklı olduğu düzen"),
    ("Çapraz uyak", "abab biçiminde dizelerin birer atlayarak uyaklandığı düzen"),
], {"tanim": TN})

T(K, "divan_nazim", "divan nazım biçimi", "EDB-E13", 10, U4, "Divan şiirinde nazım biçimleri", ("ad", "konu", "uyak"), [
    ("Gazel", "aşk, şarap ve güzellik", "aa, ba, ca"),
    ("Kaside", "din ve devlet büyüklerini övme", "aa, ba, ca"),
    ("Mesnevi", "uzun aşk, savaş ve öğüt hikâyeleri", "aa, bb, cc"),
    ("Rubai", "felsefe, hayatın anlamı ve tasavvuf", "aaxa"),
    ("Tuyuğ", "rubaiye benzer konular, cinaslı uyak", "aaxa"),
    ("Şarkı", "bestelenmek için yazılan aşk ve eğlence", "aaaA, bbbA"),
    ("Murabba", "dörtlüklerle yazılan çeşitli konular", "aaaa, bbba"),
    ("Kıta", "tek bir düşüncenin iki beyitle anlatılması", "xaxa"),
], {"konu": ("başlıca konusu", "Başlıca konusu", "{ad}: {deger}."), "uyak": ("uyak düzeni", "Uyak düzeni", "{ad}: {deger}.")})

T(K, "tekke_nazim", "tekke şiiri türü", "EDB-E12", 10, U4, "Tekke (dinî-tasavvufi halk) şiiri", ("ad", "tanim"), [
    ("İlahi", "Allah'ı övmek ve O'na yakarmak için yazılan, ezgiyle okunan şiir"),
    ("Nefes", "Bektaşi şairlerince yazılan, tarikat inançlarını anlatan şiir"),
    ("Deme", "Alevi şairlerince yazılan ve cemlerde saz eşliğinde okunan şiir"),
    ("Nutuk", "tarikat büyüklerinin müritlerine tarikat âdabını öğretmek için yazdığı şiir"),
    ("Devriye", "varlığın Allah'tan gelip yine O'na dönüşünü (devir anlayışını) anlatan şiir"),
    ("Şathiye", "Allah'a karşı söylenmiş gibi görünen alaycı ve şaşırtıcı ifadeli tasavvufi şiir"),
], {"tanim": TN})

T(K, "destan_toplum", "destan", "EDB-E11", 10, U4, "Türk destanları", ("ad", "toplum", "konu"), [
    ("Alp Er Tunga Destanı", "Saka Türkleri", "Saka hükümdarı Alp Er Tunga'nın İranlılarla savaşı"),
    ("Şu Destanı", "Saka Türkleri", "Şu Han'ın Büyük İskender'e karşı mücadelesi"),
    ("Oğuz Kağan Destanı", "Hun Türkleri", "Oğuz Kağan'ın doğumu, cihan hâkimiyeti ve oğullarına yurt paylaştırması"),
    ("Bozkurt Destanı", "Göktürkler", "bir dişi kurdun soyunu sürdürdüğü Türklerin yeniden çoğalması"),
    ("Ergenekon Destanı", "Göktürkler", "Türklerin Ergenekon'dan demirden dağı eriterek çıkışı"),
    ("Türeyiş Destanı", "Uygurlar", "Uygurların bir kurt ile hükümdar kızından türeyişi"),
    ("Göç Destanı", "Uygurlar", "kutlu taşın kaldırılmasıyla gelen kıtlık sonucu yurdun terk edilmesi"),
    ("Manas Destanı", "Kırgızlar", "Manas'ın Kırgızları birleştirmesi ve kahramanlıkları"),
], {"toplum": ("ait olduğu Türk topluluğu", "Ait olduğu Türk topluluğu", "{ad}: {deger}."), "konu": ("konusu", "Konusu", "{ad}: {deger}.")})

T(K, "gecis_eser", "geçiş dönemi eseri", "EDB-E11", 10, U4, "Geçiş dönemi (Karahanlı) eserleri", ("ad", "yazar", "ozellik"), [
    ("Kutadgu Bilig", "Yusuf Has Hacib", "mutluluk veren bilgi anlamına gelen, aruzla yazılmış ilk siyasetname"),
    ("Divanü Lügati't-Türk", "Kaşgarlı Mahmut", "Araplara Türkçe öğretmek amacıyla yazılmış ilk Türkçe sözlük"),
    ("Atabetü'l-Hakayık", "Edip Ahmet Yükneki", "dörtlüklerle yazılmış didaktik ahlak kitabı"),
    ("Divan-ı Hikmet", "Hoca Ahmet Yesevi", "hikmet adı verilen tasavvufi şiirlerden oluşan eser"),
    ("Kısasü'l-Enbiya", "Rabguzi", "peygamber hayatlarını anlatan düzyazı eser"),
    ("Muhabbetname", "Harezmi", "Harezm sahasında yazılmış ilk mesnevi"),
    ("Nehcü'l-Feradis", "Kerderli Mahmut", "cennetin açık yolu anlamına gelen dinî-ahlaki düzyazı eser"),
], {"yazar": ("yazarı", "Yazarı", "{ad}: {deger}."), "ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")}, capraz=True)

T(K, "asik_sair", "halk şairi", "EDB-E12", 10, U4, "Âşık ve tekke şairleri", ("ad", "yuzyil", "ozellik"), [
    ("Yunus Emre", "13–14. yüzyıl", "tekke şiirinin en büyük temsilcisi; Risaletü'n-Nushiyye'nin şairi"),
    ("Kaygusuz Abdal", "14–15. yüzyıl", "Bektaşi şiirinde mizahi söyleyişin öncüsü"),
    ("Pir Sultan Abdal", "16. yüzyıl", "Alevi-Bektaşi geleneğinin isyankâr şairi"),
    ("Köroğlu", "16. yüzyıl", "koçaklamalarıyla tanınan kahraman âşık"),
    ("Karacaoğlan", "17. yüzyıl", "aşk ve doğayı yalın bir dille işleyen âşık"),
    ("Âşık Ömer", "17. yüzyıl", "aruzla da şiirler yazan, divan şiirinden etkilenen âşık"),
    ("Gevheri", "17. yüzyıl", "divan şiiri etkisinde semailer söyleyen âşık"),
    ("Dadaloğlu", "19. yüzyıl", "Avşar boyunun iskâna karşı direnişini dile getiren âşık"),
    ("Erzurumlu Emrah", "19. yüzyıl", "divan şiiri etkisinde kalan ve aruzla da yazan âşık"),
    ("Seyrani", "19. yüzyıl", "taşlamalarıyla toplumu eleştiren âşık"),
    ("Âşık Veysel", "20. yüzyıl", "Sivaslı, gözleri görmeyen; 'Uzun ince bir yoldayım' dizesinin şairi"),
], {"yuzyil": ("yaşadığı yüzyıl", "Yaşadığı yüzyıl", "{ad}: {deger}."), "ozellik": ("öne çıkan özelliği", "Öne çıkan özelliği", "{ad}: {deger}.")}, capraz=True)

T(K, "divan_sair", "divan şairi", "EDB-E13", 10, U4, "Divan şairlerinin yüzyılları ve eserleri", ("ad", "yuzyil", "eser"), [
    ("Süleyman Çelebi", "15. yüzyıl", "Vesiletü'n-Necat (Mevlid)"),
    ("Şeyhi", "15. yüzyıl", "Harname"),
    ("Ali Şir Nevai", "15. yüzyıl", "Muhakemetü'l-Lugateyn"),
    ("Ahmedi", "14. yüzyıl", "İskendername"),
    ("Fuzuli", "16. yüzyıl", "Şikâyetname"),
    ("Baki", "16. yüzyıl", "Kanuni Mersiyesi"),
    ("Nef'i", "17. yüzyıl", "Siham-ı Kaza"),
    ("Nabi", "17. yüzyıl", "Hayriyye"),
    ("Nedim", "18. yüzyıl", "Divan (şarkılarıyla tanınan)"),
    ("Şeyh Galip", "18. yüzyıl", "Hüsn ü Aşk"),
], {"yuzyil": ("yaşadığı yüzyıl", "Yaşadığı yüzyıl", "{ad}: {deger}."), "eser": ("tanınmış eseri", "Tanınmış eseri", "{ad}: {deger}.")})

T(K, "divan_nesir", "divan nesri eseri", "EDB-E13", 10, U4, "Divan nesri", ("ad", "yazar", "tur"), [
    ("Seyahatname", "Evliya Çelebi", "gezi yazısı"),
    ("Tazarruname", "Sinan Paşa", "süslü nesirle yazılmış dinî-tasavvufi eser"),
    ("Keşfü'z-Zünun", "Kâtip Çelebi", "kitapları tanıtan ansiklopedik bibliyografya"),
    ("Habname", "Veysi", "rüya biçiminde yazılmış siyasi-ahlaki eser"),
    ("Hamse-i Nergisi", "Nergisi", "süslü nesrin örneği olan hikâyeler"),
    ("Tarih-i Naima", "Naima", "Osmanlı tarihini anlatan vakanüvis tarihi"),
    ("Heşt Behişt", "Sehi Bey", "Anadolu sahasında yazılmış ilk şairler tezkiresi"),
], {"yazar": ("yazarı", "Yazarı", "{ad}: {deger}."), "tur": ("türü", "Türü", "{ad}: {deger}.")})

T(K, "halk_hikayesi", "halk hikâyesi", "EDB-E12", 10, U4, "Halk hikâyeleri", ("ad", "tur"), [
    ("Kerem ile Aslı", "aşk hikâyesi"), ("Arzu ile Kamber", "aşk hikâyesi"), ("Tahir ile Zühre", "aşk hikâyesi"),
    ("Âşık Garip", "aşk hikâyesi"), ("Ferhat ile Şirin", "aşk hikâyesi"),
    ("Köroğlu", "kahramanlık hikâyesi"), ("Battal Gazi", "dinî-destani menkıbe"),
    ("Danişmend Gazi", "dinî-destani menkıbe"), ("Dede Korkut Hikâyeleri", "destandan halk hikâyesine geçiş eseri"),
], {"tur": ("türü", "Türü", "{ad}: {deger}.")})

T(K, "geleneksel_tiyatro", "geleneksel tiyatro ögesi", "EDB-E14", 9, U4, "Geleneksel Türk tiyatrosunun ögeleri", ("ad", "tur", "aciklama"), [
    ("Hacivat", "Karagöz oyunu kişisi", "medrese görmüş, Arapça ve Farsça sözcüklerle konuşan kişi"),
    ("Karagöz", "Karagöz oyunu kişisi", "halkı temsil eden, okumamış ama zeki ve açık sözlü kişi"),
    ("Mukaddime", "Karagöz oyunu bölümü", "Hacivat'ın perde gazeliyle oyunu açtığı giriş bölümü"),
    ("Muhavere", "Karagöz oyunu bölümü", "Karagöz ile Hacivat'ın karşılıklı konuşma bölümü"),
    ("Fasıl", "Karagöz oyunu bölümü", "oyunun asıl konusunun işlendiği bölüm"),
    ("Pişekâr", "ortaoyunu kişisi", "oyunu yöneten, aydın kesimi temsil eden kişi"),
    ("Kavuklu", "ortaoyunu kişisi", "halktan, saf görünümlü ana kişi"),
    ("Meydan", "ortaoyunu ögesi", "seyircilerin çevrelediği, sahne görevi gören alan"),
    ("Meddah", "tek kişilik anlatım sanatı", "elinde mendil ve sopasıyla hikâye anlatıp taklit yapan sanatçı"),
], {"tur": ("türü", "Türü", "{ad}: {deger}."), "aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "fikra_tipi", "fıkra tipi", "EDB-E12", 10, U4, "Halk fıkraları ve fıkra tipleri", ("ad", "ozellik"), [
    ("Nasreddin Hoca", "Türk fıkra geleneğinin nükteli ve bilge kahramanı"),
    ("İncili Çavuş", "saray çevresindeki hazırcevap fıkra kahramanı"),
    ("Bekri Mustafa", "İstanbul fıkralarının eğlence düşkünü kahramanı"),
    ("Temel", "Karadeniz fıkralarının saf ve atak kahramanı"),
    ("Bektaşi", "dinî kuralları mizahla yorumlayan fıkra tipi"),
    ("Keloğlan", "masallarda zekâsıyla zorlukları yenen kahraman"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "deyim2", "deyim", "EDB-E03", 9, U1, "Deyimler ve anlamları (2)", ("ad", "anlam"), [
    ("Ağzı açık kalmak", "çok şaşırmak"), ("Burnundan solumak", "çok öfkelenmek"), ("Çenesi düşmek", "çok konuşmak"),
    ("Dört gözle beklemek", "büyük bir özlemle beklemek"), ("Eli kulağında olmak", "çok yakında gerçekleşecek olmak"),
    ("Etekleri zil çalmak", "çok sevinmek"), ("Gözü pek olmak", "korkusuz olmak"), ("Göz boyamak", "aldatıcı görüntüyle kandırmak"),
    ("İğneyle kuyu kazmak", "zor bir işi büyük sabırla yapmak"), ("Kafa patlatmak", "bir konu üzerinde çok düşünmek"),
    ("Kulak kesilmek", "dikkatle dinlemek"), ("Nabzına göre şerbet vermek", "kişinin hoşuna gidecek biçimde davranmak"),
    ("Pabucunu ters giydirmek", "birini çok kurnazca alt etmek"), ("Sırtını yere getirmemek", "yenilgiye uğramamak"),
    ("Tepesi atmak", "birden öfkelenmek"), ("Yüz çevirmek", "ilgiyi kesmek"), ("Zılgıt yemek", "azar işitmek"),
    ("Ağzında bakla ıslanmamak", "sır saklayamamak"), ("Bir taşla iki kuş vurmak", "bir işle iki sonuç elde etmek"),
    ("Can kulağıyla dinlemek", "büyük bir ilgiyle dinlemek"), ("Dil dökmek", "birini inandırmak için tatlı sözler söylemek"),
    ("El ele vermek", "birlikte çalışmak, dayanışmak"), ("Gözden kaçırmak", "fark etmemek"), ("Hapı yutmak", "kötü bir duruma düşmek"),
], {"anlam": ("anlamı", "Anlamı", "{ad}: {deger}.")})

T(K, "atasozu2", "atasözü", "EDB-E03", 9, U1, "Atasözleri ve anlamları (2)", ("ad", "anlam"), [
    ("Ak akçe kara gün içindir", "biriktirilen para sıkıntılı günlerde işe yarar"),
    ("Anlayana sivrisinek saz, anlamayana davul zurna az", "anlayışlı kişiye küçük bir işaret yeter"),
    ("Balık baştan kokar", "bozulma önce yöneticilerden başlar"),
    ("Bugünün işini yarına bırakma", "zamanında yapılması gereken iş ertelenmemelidir"),
    ("Çok yaşayan bilmez, çok gezen bilir", "bilgi ve görgü deneyimle kazanılır"),
    ("Dikensiz gül olmaz", "her güzel şeyin bir sıkıntısı da vardır"),
    ("Emek olmadan yemek olmaz", "çalışmadan kazanç elde edilmez"),
    ("Gülme komşuna, gelir başına", "başkasının başına gelen kötülüğe gülen kişi aynı şeyi yaşayabilir"),
    ("İt ürür, kervan yürür", "kötü niyetli sözler doğru yolda ilerleyeni durduramaz"),
    ("Keskin sirke küpüne zarar", "aşırı öfkeli kişi en çok kendine zarar verir"),
    ("Mum dibine ışık vermez", "insan çoğu zaman en yakınlarına yararlı olamaz"),
    ("Nerede birlik, orada dirlik", "birlik olan toplulukta huzur olur"),
    ("Öfkeyle kalkan zararla oturur", "öfkeyle davranan kişi sonunda zarar görür"),
    ("Su testisi su yolunda kırılır", "insan sürekli yaptığı işte zarar görebilir"),
    ("Tatlı dil yılanı deliğinden çıkarır", "güzel söz en zor insanı bile yumuşatır"),
    ("Yalancının mumu yatsıya kadar yanar", "yalan uzun süre gizli kalmaz"),
    ("Ummadığın taş baş yarar", "önemsenmeyen kişi ya da şey beklenmedik zarar verebilir"),
    ("Zaman her şeyin ilacıdır", "üzüntüler zamanla hafifler"),
], {"anlam": ("anlamı", "Anlamı", "{ad}: {deger}.")})

T(K, "es_anlam2", "sözcük", "EDB-E03", 9, U1, "Eş anlamlı sözcükler (2)", ("ad", "es"), [
    ("Ad", "isim"), ("Akıl", "us"), ("Amaç", "gaye"), ("Anı", "hatıra"), ("Armağan", "hediye"), ("Basamak", "kademe"),
    ("Cevap", "yanıt"), ("Çaba", "gayret"), ("Deney", "tecrübe"), ("Düş", "rüya"), ("Eser", "yapıt"), ("Gelenek", "anane"),
    ("Hayal", "imge"), ("Hız", "sürat"), ("İlke", "prensip"), ("Kuşku", "şüphe"), ("Önem", "ehemmiyet"), ("Rastlantı", "tesadüf"),
    ("Sorun", "problem"), ("Tutsak", "esir"), ("Uyarı", "ikaz"), ("Yetenek", "kabiliyet"), ("Yoksul", "fakir"),
], {"es": ("eş anlamlısı", "Eş anlamlısı", "{ad}: {deger}.")})

T(K, "zit_anlam2", "sözcük", "EDB-E03", 9, U1, "Zıt anlamlı sözcükler (2)", ("ad", "zit"), [
    ("Alçak", "yüksek"), ("Az", "çok"), ("Bereketli", "verimsiz"), ("Boş", "dolu"), ("Çirkin", "güzel"), ("Dost", "düşman"),
    ("Eski", "yeni"), ("Geniş", "dar"), ("Hızlı", "yavaş"), ("İç", "dış"), ("Kısa", "uzun"), ("Kirli", "temiz"),
    ("Yorgun", "dinç"), ("Kazanmak", "kaybetmek"), ("Sevmek", "nefret etmek"), ("Uyumak", "uyanmak"), ("Varlık", "yokluk"),
    ("Yakın", "uzak"), ("Neşeli", "hüzünlü"), ("Soyut", "somut"),
], {"zit": ("zıt anlamlısı", "Zıt anlamlısı", "{ad}: {deger}.")})

T(K, "yabanci2", "yabancı sözcük", "EDB-E03", 9, U1, "Yabancı sözcüklerin Türkçe karşılıkları (2)", ("ad", "tr"), [
    ("Organizasyon", "düzenleme"), ("Prosedür", "işlem yolu"), ("Performans", "başarım"), ("Sponsor", "destekçi"),
    ("Trend", "eğilim"), ("Spot", "ikinci el"), ("Fast food", "hazır yemek"), ("Check-in", "giriş işlemi"),
    ("Back-up", "yedek"), ("Web site", "web sitesi"), ("Boykot", "protesto amaçlı ilişki kesme"), ("Kampüs", "yerleşke"),
    ("Brifing", "bilgilendirme"), ("Deadline", "son gün"), ("Mobbing", "yıldırma"), ("Ekspres", "hızlı"),
    ("Showroom", "sergi salonu"), ("Influencer", "etkileyici"),
], {"tr": ("Türkçe karşılığı", "Türkçe karşılığı", "{ad}: {deger}.")})

T(K, "soz_sanati_cumle", "cümle", "EDB-E09", 9, U3, "Cümlelerde söz sanatlarını belirleme", ("ad", "sanat"), [
    ("Gözlerin deniz gibi mavi ve derindi.", "teşbih (benzetme)"),
    ("Aslanım bugün sınavı birincilikle kazandı.", "istiare (eğretileme)"),
    ("Gecenin karanlığında yıldızlar bize göz kırpıyordu.", "teşhis (kişileştirme)"),
    ("Yaşlı çınar, 'Bu köyün bütün sırlarını bilirim.' dedi.", "intak (konuşturma)"),
    ("Hem gülüyor hem ağlıyordu sevincinden.", "tezat (karşıtlık)"),
    ("Öyle ağladım ki gözyaşlarım ırmak olup aktı.", "mübalağa (abartma)"),
    ("Kuşlar, baharı müjdelemek için sabahtan beri ötüyordu.", "hüsn-i talil (güzel nedene bağlama)"),
    ("Ankara bu karara henüz yanıt vermedi.", "mecaz-ı mürsel (ad aktarması)"),
    ("Ey bu toprakların yiğit evlatları, uyanın!", "nida (seslenme)"),
    ("Gönül, gönül, neden bu kadar sabırsızsın?", "tekrir (yineleme)"),
], {"sanat": ("cümledeki söz sanatı", "Cümledeki söz sanatı", "{ad} — {deger}.")})

T(K, "anlatim_parca", "metin parçası", "EDB-E06", 10, U2, "Metin parçalarında anlatım biçimi ve düşünceyi geliştirme yolu", ("ad", "yol"), [
    ("Kasabanın girişinde, dalları yere değen yaşlı bir çınar vardı; gölgesinde serin bir çeşme akardı.", "betimleyici anlatım"),
    ("Sabah erkenden yola çıktık; öğleye doğru köye vardığımızda herkes bizi bekliyordu.", "öyküleyici anlatım"),
    ("Bazıları teknolojinin insanları yalnızlaştırdığını söyler; oysa doğru kullanıldığında uzaktaki sevdiklerimizi yakınlaştırır.", "tartışmacı anlatım"),
    ("Deneme, yazarın bir konudaki kişisel düşüncelerini kesin hükümlere varmadan anlattığı yazı türüdür.", "tanımlama"),
    ("Kitap okumak hayal gücünü geliştirir; örneğin masal dinleyerek büyüyen çocuklar zengin bir iç dünya kurar.", "örneklendirme"),
    ("Şehirde hayat hızlı akar; köyde ise zaman çok daha ağır ilerler.", "karşılaştırma"),
    ("Mevlana'nın dediği gibi, insan ya olduğu gibi görünmeli ya da göründüğü gibi olmalıdır.", "tanık gösterme"),
    ("Yapılan bir araştırmaya göre gençlerin yüzde altmışı günde üç saatten fazla ekran başında vakit geçiriyor.", "sayısal verilerden yararlanma"),
    ("Hayat bir yolculuğa benzer; her durakta yeni yolcularla tanışır, bazılarıyla vedalaşırız.", "benzetme"),
], {"yol": ("anlatım biçimi ya da düşünceyi geliştirme yolu", "Kullanılan yol", "{ad} — {deger}.")})

T(K, "gelenek_ozellik", "özellik", "EDB-E12", 10, U4, "Edebî geleneklerin ayırt edici özellikleri", ("ad", "gelenek"), [
    ("Ozanların kopuz eşliğinde sagu ve koşuk söylemesi", "İslamiyet öncesi Türk edebiyatı"),
    ("Şiirlerin şölen, sığır ve yuğ törenlerinde söylenmesi", "İslamiyet öncesi Türk edebiyatı"),
    ("Aruz ölçüsünün ve beyit biriminin kullanılması", "divan edebiyatı"),
    ("Arapça ve Farsça sözcüklerin ve tamlamaların yoğun kullanılması", "divan edebiyatı"),
    ("Mazmunlarla ve kalıplaşmış benzetmelerle söyleyiş", "divan edebiyatı"),
    ("Şiirlerin saz eşliğinde doğaçlama söylenmesi", "âşık edebiyatı"),
    ("Atışma, muamma ve leb değmez gibi söyleme geleneklerinin olması", "âşık edebiyatı"),
    ("Tasavvufi düşüncenin sade bir dille halka anlatılması", "tekke edebiyatı"),
    ("İlahi, nefes ve devriye türlerinin görülmesi", "tekke edebiyatı"),
    ("Söyleyeni belli olmayan türkü, mani ve ninnilerin halk arasında yaşaması", "anonim halk edebiyatı"),
    ("Sözlü geleneğe dayanması ve kuşaktan kuşağa değişerek aktarılması", "anonim halk edebiyatı"),
], {"gelenek": ("ilgili edebî gelenek", "İlgili edebî gelenek", "{ad}: {deger}.")})

T(K, "ses_olayi_sozcuk", "sözcük", "EDB-E01", 9, U1, "Sözcüklerdeki ses olayları", ("ad", "olay"), [
    ("ağzı", "ünlü düşmesi"), ("burnu", "ünlü düşmesi"), ("oğlu", "ünlü düşmesi"),
    ("kitabı", "ünsüz yumuşaması"), ("ağacı", "ünsüz yumuşaması"), ("kitapçı", "ünsüz benzeşmesi"), ("sokakta", "ünsüz benzeşmesi"),
    ("başlıyor", "ünlü daralması"), ("söylüyor", "ünlü daralması"),
    ("kapıyı", "kaynaştırma"), ("bahçeye", "kaynaştırma"),
    ("hakkı", "ünsüz türemesi"), ("affetmek", "ünsüz türemesi"),
    ("küçücük", "ünsüz düşmesi"), ("yükselmek", "ünsüz düşmesi"),
], {"olay": ("sözcükteki ses olayı", "Sözcükteki ses olayı", "{ad}: {deger}.")})

T(K, "dilbilgisi_terim", "dil bilgisi terimi", "EDB-E02", 9, U1, "Sözcük yapısı ve dil bilgisi terimleri", ("ad", "tanim"), [
    ("Kök", "sözcüğün anlamlı en küçük parçası"),
    ("Gövde", "kökün yapım eki alarak oluşturduğu yeni sözcük"),
    ("Yapım eki", "sözcüğün anlamını değiştirerek yeni sözcük türeten ek"),
    ("Çekim eki", "sözcüğün anlamını değiştirmeden ona görev kazandıran ek"),
    ("Basit sözcük", "yapım eki almamış sözcük"),
    ("Türemiş sözcük", "yapım eki alarak oluşmuş sözcük"),
    ("Birleşik sözcük", "iki ya da daha fazla sözcüğün birleşerek yeni bir anlam kazandığı sözcük"),
    ("Ek fiil", "isim soylu sözcükleri yüklem yapan ya da birleşik zamanlı fiil oluşturan ek"),
    ("İsim tamlaması", "iki ismin tamlayan ve tamlanan ilişkisiyle oluşturduğu sözcük grubu"),
    ("Sıfat tamlaması", "bir sıfatla bir ismin oluşturduğu sözcük grubu"),
    ("Edilgen çatı", "öznesi belli olmayan ve sözde özne alan fiil çatısı"),
    ("Geçişli fiil", "nesne alabilen fiil"),
], {"tanim": TN})

T(K, "tamlama_ornek", "sözcük grubu", "EDB-E02", 9, U1, "Tamlama türleri", ("ad", "tur"), [
    ("okulun bahçesi", "belirtili isim tamlaması"), ("evin kapısı", "belirtili isim tamlaması"), ("ağabeyimin arabası", "belirtili isim tamlaması"),
    ("okul bahçesi", "belirtisiz isim tamlaması"), ("kapı kolu", "belirtisiz isim tamlaması"), ("Türk bayrağı", "belirtisiz isim tamlaması"),
    ("demir kapı", "takısız isim tamlaması"), ("altın yüzük", "takısız isim tamlaması"), ("taş duvar", "takısız isim tamlaması"),
    ("kırmızı elma", "sıfat tamlaması"), ("büyük ev", "sıfat tamlaması"), ("üç kalem", "sıfat tamlaması"),
], {"tur": ("tamlama türü", "Tamlama türü", "{ad}: {deger}.")})

T(K, "cumle_yapi_ornek", "cümle", "EDB-E05", 10, U2, "Yapısına göre cümleler", ("ad", "yapi"), [
    ("Hava bugün çok güzel.", "basit cümle"), ("Yarın erkenden okula gideceğim.", "basit cümle"), ("Kardeşim akşamları kitap okur.", "basit cümle"),
    ("Kapıyı açtı, sessizce içeri girdi.", "sıralı cümle"), ("Rüzgâr esti, yapraklar savruldu.", "sıralı cümle"),
    ("Ders çalıştı ama sınavı geçemedi.", "bağlı cümle"), ("Kardeşim hem çalışıyor hem okuyor.", "bağlı cümle"),
    ("Erken gelirsen seni istasyonda beklerim.", "şartlı birleşik cümle"), ("Hava güzel olursa pikniğe gideriz.", "şartlı birleşik cümle"),
], {"yapi": ("yapısına göre türü", "Yapısına göre türü", "{ad} — {deger}.")})

T(K, "divan_kavram", "divan şiiri kavramı", "EDB-E13", 10, U4, "Divan şiirinde kaside bölümleri, üsluplar ve akımlar", ("ad", "tanim"), [
    ("Nesip", "kasidenin genellikle doğa tasviriyle başlayan giriş bölümü"),
    ("Girizgâh", "kasidede giriş bölümünden övgüye geçilen beyit"),
    ("Methiye", "kasidede övülen kişinin niteliklerinin anlatıldığı bölüm"),
    ("Tegazzül", "kasidenin arasına yerleştirilen gazel"),
    ("Fahriye", "kasidede şairin kendini övdüğü bölüm"),
    ("Mazmun", "divan şiirinde kalıplaşmış ve ortak kullanılan benzetme ve imgeler"),
    ("Sebk-i Hindi", "anlamı kapalı, ince hayallere ve soyut söyleyişe dayanan üslup"),
    ("Mahallîleşme", "yerli unsurların, İstanbul hayatının ve halk söyleyişinin divan şiirine girmesi"),
    ("Hikemî tarz", "hayat ve insan üzerine öğüt veren, düşünceyi öne çıkaran söyleyiş"),
    ("Türk-i basit", "Arapça ve Farsçaya yer vermeden sade Türkçeyle şiir yazma akımı"),
    ("Tahmis", "başka bir şairin gazelinin beyitlerine üçer dize eklenerek beşlik bentler oluşturulması"),
    ("Müstezat", "uzun dizelerin ardından kısa dizelerin geldiği aruzlu nazım biçimi"),
], {"tanim": TN})

T(K, "halk_kavram2", "halk şiiri kavramı", "EDB-E12", 10, U4, "Âşık edebiyatı kavramları", ("ad", "tanim"), [
    ("Ayak", "halk şiirinde uyak"),
    ("Cönk", "halk şairlerinin şiirlerinin yazıldığı uzunlamasına açılan defter"),
    ("Bade içme", "âşığın rüyasında pirin elinden içtiği kutsal içkiyle âşıklık yeteneği kazanması"),
    ("Muamma", "âşıkların birbirine manzum bilmece sorup cevap aradığı söyleme"),
    ("Usta malı", "âşığın başka bir ustanın şiirini söylemesi"),
    ("Divani", "halk şairlerinin aruzla yazdığı ve 'mef'ulü fâilâtü mefâilü fâilün' kalıbıyla söylenen şiir"),
    ("Semai (ezgi)", "sekizli hece ölçüsüyle söylenen ve kendine özgü ezgisi olan halk şiiri"),
    ("Kalenderi", "halk şairlerinin aruzun 'mef'ûlü mefâîlü mefâîlü feûlün' kalıbıyla yazdığı şiir"),
    ("Âşık karşılaşması", "iki âşığın saz eşliğinde belli bir ayak üzerine sırayla şiir söylemesi"),
], {"tanim": TN})

T(K, "yazim_ornek", "doğru yazım", "EDB-E04", 9, U1, "Yazım kurallarını örnekte belirleme", ("ad", "kural"), [
    ("Ankara'da", "özel adlara getirilen ekler kesme işaretiyle ayrılır"),
    ("Sen de gel.", "bağlaç olan 'de' ayrı yazılır"),
    ("Duydum ki gelmişsin.", "bağlaç olan 'ki' ayrı yazılır"),
    ("Geldin mi?", "soru eki 'mi' ayrı yazılır"),
    ("hiçbir", "'hiçbir' bitişik yazılır"),
    ("her şey", "'her şey' ayrı yazılır"),
    ("masmavi", "pekiştirmeli sözcükler bitişik yazılır"),
    ("on beş", "sayılar ayrı yazılır"),
    ("hissetmek", "ses türemesine uğrayan 'etmek' birleşimleri bitişik yazılır"),
    ("kaybolmak", "ses düşmesine uğrayan 'olmak' birleşimleri bitişik yazılır"),
    ("yardım etmek", "ses olayına uğramayan 'etmek' birleşimleri ayrı yazılır"),
    ("TDK'ye", "kısaltmalara getirilen ekler kısaltmanın okunuşuna göre yazılır"),
], {"kural": ("ilgili yazım kuralı", "İlgili yazım kuralı", "{ad}: {deger}.")})

T(K, "oge_ornek", "altı çizili söz", "EDB-E05", 10, U2, "Cümlenin öğelerini örnekte belirleme", ("ad", "oge"), [
    ("'Kuşlar' (Kuşlar sabahleyin ötüyordu.)", "özne"),
    ("'sabahleyin' (Kuşlar sabahleyin ötüyordu.)", "zarf tamlayıcısı"),
    ("'ötüyordu' (Kuşlar sabahleyin ötüyordu.)", "yüklem"),
    ("'kitabı' (Ali kitabı masaya bıraktı.)", "belirtili nesne"),
    ("'masaya' (Ali kitabı masaya bıraktı.)", "yer tamlayıcısı"),
    ("'su' (Annem bahçeye su döktü.)", "belirtisiz nesne"),
    ("'bahçeye' (Annem bahçeye su döktü.)", "yer tamlayıcısı"),
    ("'Çocuklar' (Çocuklar okuldan yeni döndü.)", "özne"),
    ("'yeni' (Çocuklar okuldan yeni döndü.)", "zarf tamlayıcısı"),
    ("'mektup' (Dedem bana mektup yazdı.)", "belirtisiz nesne"),
    ("'hızla' (Araba köprüden hızla geçti.)", "zarf tamlayıcısı"),
    ("'köprüden' (Araba köprüden hızla geçti.)", "yer tamlayıcısı"),
], {"oge": ("cümledeki öğesi", "Cümledeki öğesi", "{ad}: {deger}.")})

T(K, "anonim_tur", "anonim halk ürünü", "EDB-E12", 10, U4, "Anonim halk edebiyatı türleri", ("ad", "ozellik", "ortam"), [
    ("Ninni", "çocuğu uyutmak için ezgiyle söylenen sevgi dolu şiir", "beşik başı"),
    ("Ağıt", "ölen birinin ardından duyulan acıyı dile getiren şiir", "yas ve cenaze"),
    ("Bilmece", "bir varlığın özelliklerini dolaylı anlatıp adını sorduran söz", "aile ve köy oda sohbetleri"),
    ("Tekerleme", "ses benzerliklerine dayanan, çoğu zaman anlamdan çok ahenge önem veren söz", "masal başları ve çocuk oyunları"),
    ("Mani", "yedi heceli dizelerle ve aaxa uyak düzeniyle söylenen tek dörtlüklük şiir", "kına geceleri ve eğlenceler"),
    ("Türkü", "bentlerden ve kavuştaklardan oluşan, ezgisiyle söylenen anonim şiir", "düğün, iş ve eğlence ortamları"),
    ("Halk destanı", "savaş, deprem ve salgın gibi toplumu etkileyen olayları anlatan uzun şiir", "panayır ve meydanlar"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}."), "ortam": ("söylendiği ortam", "Söylendiği ortam", "{ad}: {deger}.")})

# ================================================================== ADIM 7
ES = ("tanınmış eseri", "Tanınmış eseri", "{ad}: {deger}.")
OZ = ("öne çıkan özelliği", "Öne çıkan özelliği", "{ad}: {deger}.")

T(K, "tanzimat_sanatci", "Tanzimat sanatçısı", "EDB-E15", 11, U5, "Tanzimat sanatçıları ve eserleri", ("ad", "eser", "ozellik"), [
    ("Şinasi", "Şair Evlenmesi", "Agâh Efendi ile Tercüman-ı Ahval'i çıkararak Tanzimat edebiyatını başlatan sanatçı"),
    ("Namık Kemal", "Vatan yahut Silistre", "vatan ve hürriyet kavramlarını edebiyatta işleyen sanatçı"),
    ("Ziya Paşa", "Harabat", "divan şiirinden seçmeler içeren antolojiyi hazırlayan sanatçı"),
    ("Ahmet Mithat Efendi", "Felâtun Bey ile Râkım Efendi", "halkı eğitmek için çok sayıda roman yazan, 'yazı makinesi' denilen sanatçı"),
    ("Şemsettin Sami", "Kamus-ı Türki", "ilk yerli romanı yazan ve önemli bir Türkçe sözlük hazırlayan sanatçı"),
    ("Ahmet Vefik Paşa", "Lehçe-i Osmani", "Moliere'in komedilerini Türkçeye uyarlayan sanatçı"),
    ("Recaizade Mahmut Ekrem", "Araba Sevdası", "Talim-i Edebiyat'la yeni edebiyatın kuramını savunan sanatçı"),
    ("Abdülhak Hâmit Tarhan", "Makber", "'Şair-i Azam' unvanıyla anılan, tiyatrolarıyla da tanınan sanatçı"),
    ("Samipaşazade Sezai", "Sergüzeşt", "esir ticaretini işleyen romanıyla romantizmden realizme geçişi gösteren sanatçı"),
    ("Nabizade Nazım", "Karabibik", "köy hayatını işleyen ilk eseri yazan sanatçı"),
    ("Muallim Naci", "Ömrüm", "eski edebiyatı savunarak Recaizade ile tartışan sanatçı"),
], {"eser": ES, "ozellik": OZ}, capraz=True)

T(K, "servetifunun_sanatci", "Servet-i Fünun ya da Fecr-i Âti sanatçısı", "EDB-E16", 11, U5, "Servet-i Fünun ve Fecr-i Âti sanatçıları", ("ad", "eser", "ozellik"), [
    ("Tevfik Fikret", "Rübab-ı Şikeste", "Servet-i Fünun dergisini yöneten, 'Sis' şiiriyle istibdadı eleştiren şair"),
    ("Cenap Şahabettin", "Hac Yolunda", "sembolizm etkisindeki şiirleri ve ağır diliyle tanınan şair"),
    ("Halit Ziya Uşaklıgil", "Kırık Hayatlar", "Batılı anlamda romanın ustası sayılan Servet-i Fünun romancısı"),
    ("Mehmet Rauf", "Eylül", "edebiyatımızdaki ilk psikolojik romanın yazarı"),
    ("Hüseyin Cahit Yalçın", "Hayat-ı Muhayyel", "Servet-i Fünun topluluğunun hikâyeci ve eleştirmen gazetecisi"),
    ("Süleyman Nazif", "Firak-ı Irak", "milliyetçi duyguları coşkulu bir dille işleyen Servet-i Fünun şairi"),
    ("Ahmet Haşim", "Göl Saatleri", "Fecr-i Âti'nin sembolist şairi; 'Şiir Hakkında Bazı Mülahazalar' yazısının sahibi"),
    ("Şahabettin Süleyman", "Çıkmaz", "Fecr-i Âti'nin tiyatro ve hikâye yazarı"),
    ("Emin Bülent Serdaroğlu", "Fecr-i Âti beyannamesi", "Fecr-i Âti topluluğunun ilk başkanı"),
], {"eser": ES, "ozellik": OZ}, capraz=True)

T(K, "milli_sanatci", "Millî Edebiyat sanatçısı", "EDB-E17", 11, U6, "Millî Edebiyat sanatçıları ve eserleri", ("ad", "eser", "tur"), [
    ("Ömer Seyfettin", "Kaşağı", "hikâye"), ("Ziya Gökalp", "Türkçülüğün Esasları", "fikir eseri"),
    ("Mehmet Emin Yurdakul", "Türkçe Şiirler", "şiir"), ("Halide Edip Adıvar", "Ateşten Gömlek", "roman"),
    ("Yakup Kadri Karaosmanoğlu", "Sodom ve Gomore", "roman"), ("Reşat Nuri Güntekin", "Yeşil Gece", "roman"),
    ("Refik Halit Karay", "Memleket Hikâyeleri", "hikâye"), ("Mehmet Akif Ersoy", "Safahat", "şiir"),
    ("Yahya Kemal Beyatlı", "Kendi Gök Kubbemiz", "şiir"), ("Faruk Nafiz Çamlıbel", "Han Duvarları", "şiir"),
    ("Falih Rıfkı Atay", "Zeytindağı", "anı"), ("Aka Gündüz", "Dikmen Yıldızı", "roman"),
], {"eser": ES, "tur": ("eserinin türü", "Eserinin türü", "{ad}: {deger}.")}, capraz=True)

T(K, "cumhuriyet_sair2", "Cumhuriyet dönemi şairi", "EDB-E18", 12, U6, "Cumhuriyet dönemi şairleri ve eserleri", ("ad", "eser", "egilim"), [
    ("Nâzım Hikmet Ran", "Memleketimden İnsan Manzaraları", "toplumcu gerçekçi şiir"),
    ("Necip Fazıl Kısakürek", "Çile", "dinî-mistik şiir"),
    ("Ahmet Muhip Dıranas", "Fahriye Abla", "saf (öz) şiir"),
    ("Cahit Sıtkı Tarancı", "Otuz Beş Yaş", "saf (öz) şiir"),
    ("Ahmet Hamdi Tanpınar", "Bursa'da Zaman", "saf (öz) şiir"),
    ("Orhan Veli Kanık", "Garip", "Garip (Birinci Yeni)"),
    ("Cemal Süreya", "Üvercinka", "İkinci Yeni"),
    ("Edip Cansever", "Yerçekimli Karanfil", "İkinci Yeni"),
    ("Turgut Uyar", "Göğe Bakma Durağı", "İkinci Yeni"),
    ("Attilâ İlhan", "Sisler Bulvarı", "Maviciler"),
    ("Arif Nihat Asya", "Bayrak", "millî-dinî duyarlılık"),
    ("Sezai Karakoç", "Monna Rosa", "millî-dinî duyarlılık"),
    ("Ahmet Arif", "Hasretinden Prangalar Eskittim", "toplumcu gerçekçi şiir"),
    ("Behçet Necatigil", "Evler", "bireysel ve geleneksel çizgi"),
    ("Fazıl Hüsnü Dağlarca", "Çocuk ve Allah", "bireysel ve geleneksel çizgi"),
], {"eser": ES, "egilim": ("bağlı olduğu eğilim", "Bağlı olduğu eğilim", "{ad}: {deger}.")}, capraz=True)

T(K, "cumhuriyet_yazar", "Cumhuriyet dönemi yazarı", "EDB-E19", 12, U6, "Cumhuriyet dönemi roman ve hikâye yazarları", ("ad", "eser", "tur"), [
    ("Sait Faik Abasıyanık", "Semaver", "durum hikâyesi"), ("Memduh Şevket Esendal", "Ayaşlı ve Kiracıları", "roman"),
    ("Sabahattin Ali", "İçimizdeki Şeytan", "roman"), ("Orhan Kemal", "Bereketli Topraklar Üzerinde", "roman"),
    ("Kemal Tahir", "Devlet Ana", "roman"), ("Yaşar Kemal", "Orta Direk", "roman"),
    ("Peyami Safa", "Dokuzuncu Hariciye Koğuşu", "roman"), ("Oğuz Atay", "Tehlikeli Oyunlar", "roman"),
    ("Yusuf Atılgan", "Anayurt Oteli", "roman"), ("Tarık Buğra", "Küçük Ağa", "roman"),
    ("Halikarnas Balıkçısı", "Aganta Burina Burinata", "roman"), ("Rıfat Ilgaz", "Hababam Sınıfı", "roman"),
    ("Aziz Nesin", "Zübük", "mizahi roman"), ("Füruzan", "Parasız Yatılı", "hikâye"),
    ("Adalet Ağaoğlu", "Ölmeye Yatmak", "roman"), ("Orhan Pamuk", "Kar", "roman"),
    ("Haldun Taner", "Şişhaneye Yağmur Yağıyordu", "hikâye"), ("Mahmut Makal", "Bizim Köy", "röportaj (köy gözlemleri)"),
], {"eser": ES, "tur": ("eserinin türü", "Eserinin türü", "{ad}: {deger}.")})

T(K, "akim_eser", "eser", "EDB-E21", 11, U7, "Batı edebiyatında akımlar ve eserler", ("ad", "akim"), [
    ("Cimri", "klasisizm"), ("Fedra", "klasisizm"), ("Le Cid", "klasisizm"),
    ("Sefiller", "romantizm"), ("Genç Werther'in Acıları", "romantizm"), ("Notre Dame'ın Kamburu", "romantizm"),
    ("Madam Bovary", "realizm"), ("Goriot Baba", "realizm"), ("Kızıl ve Kara", "realizm"), ("Babalar ve Oğullar", "realizm"),
    ("Germinal", "natüralizm"), ("Nana", "natüralizm"),
    ("Kötülük Çiçekleri", "sembolizm"), ("Yabancı", "egzistansiyalizm (varoluşçuluk)"), ("Bulantı", "egzistansiyalizm (varoluşçuluk)"),
    ("Godot'yu Beklerken", "absürt tiyatro"),
], {"akim": ("bağlı olduğu akım", "Bağlı olduğu akım", "{ad}: {deger}.")})

T(K, "dunya_eser", "dünya edebiyatı eseri", "EDB-E22", 12, U7, "Dünya edebiyatından eserler", ("ad", "yazar", "ulke"), [
    ("İlyada", "Homeros", "Antik Yunan"), ("İlahi Komedya", "Dante", "İtalya"), ("Don Kişot", "Cervantes", "İspanya"),
    ("Hamlet", "Shakespeare", "İngiltere"), ("Savaş ve Barış", "Tolstoy", "Rusya"), ("Suç ve Ceza", "Dostoyevski", "Rusya"),
    ("Faust", "Goethe", "Almanya"), ("Dönüşüm", "Kafka", "Çekya (Prag)"), ("Yüzyıllık Yalnızlık", "Gabriel García Márquez", "Kolombiya"),
    ("Küçük Prens", "Antoine de Saint-Exupéry", "Fransa"), ("Yaşlı Adam ve Deniz", "Ernest Hemingway", "ABD"),
    ("Fareler ve İnsanlar", "John Steinbeck", "ABD"), ("Şehname", "Firdevsi", "İran"), ("Robinson Crusoe", "Daniel Defoe", "İngiltere"),
    ("Gulliver'in Gezileri", "Jonathan Swift", "İrlanda"), ("Monte Kristo Kontu", "Alexandre Dumas", "Fransa"),
    ("Oliver Twist", "Charles Dickens", "İngiltere"), ("Hayvan Çiftliği", "George Orwell", "İngiltere"),
], {"yazar": ("yazarı", "Yazarı", "{ad}: {deger}."), "ulke": ("ait olduğu ülke ya da kültür", "Ait olduğu ülke", "{ad}: {deger}.")}, capraz=True)

T(K, "roman_tur", "roman türü", "EDB-E23", 12, U7, "Roman türleri", ("ad", "tanim", "ornek"), [
    ("Tarihî roman", "geçmişte yaşanmış olayları ve kişileri kurmaca içinde işleyen roman", "Küçük Ağa"),
    ("Psikolojik roman", "kişilerin iç dünyasını ve ruh hâllerini çözümleyen roman", "Eylül"),
    ("Köy romanı", "köy hayatını ve köylünün sorunlarını işleyen roman", "Yılanların Öcü"),
    ("Polisiye roman", "bir suçun çözülme sürecini işleyen roman", "Agatha Christie'nin romanları"),
    ("Bilimkurgu romanı", "bilimsel gelişmelerden yola çıkarak gelecekte ya da başka dünyalarda geçen kurmaca", "Jules Verne'in Ay'a Yolculuk'u"),
    ("Distopik roman", "baskıcı ve karanlık bir gelecek toplumunu anlatan roman", "1984"),
    ("Macera romanı", "heyecan verici, beklenmedik olaylarla dolu serüvenleri anlatan roman", "Robinson Crusoe"),
    ("Biyografik roman", "gerçek bir kişinin hayatını kurmaca öğelerle anlatan roman", "Yunus Emre'nin hayatını anlatan romanlar"),
], {"tanim": TN, "ornek": OR})

T(K, "tiyatro_kavram2", "tiyatro kavramı", "EDB-E23", 12, U7, "Tiyatro terimleri", ("ad", "tanim"), [
    ("Protagonist", "oyundaki ana kahraman"), ("Antagonist", "ana kahramana karşı çıkan karakter"),
    ("Replik", "oyuncunun sırası gelince söylediği söz"), ("Mizansen", "oyuncuların sahnedeki yer ve hareket düzeni"),
    ("Rejisör", "oyunu sahneye koyan yönetmen"), ("Aksesuar", "sahnede kullanılan küçük eşyalar"),
    ("Melodram", "duygusallığı abartılı, müzik eşliğinde oynanan oyun türü"),
    ("Vodvil", "karışık olaylara ve yanlış anlamalara dayanan hafif güldürü"),
    ("Absürt tiyatro", "hayatın anlamsızlığını mantık dışı diyaloglarla yansıtan tiyatro anlayışı"),
    ("Epik tiyatro", "Brecht'in geliştirdiği, seyircinin oyunu eleştirel gözle izlemesini amaçlayan tiyatro"),
    ("Tirat", "bir oyuncunun uzun ve kesintisiz konuşması"),
], {"tanim": TN})

T(K, "anlati_teknik", "anlatım tekniği", "EDB-E23", 12, U7, "Modern anlatı teknikleri", ("ad", "tanim"), [
    ("Bilinç akışı", "kişinin zihninden geçenlerin mantık ve zaman sırası gözetilmeden aktarılması"),
    ("İç monolog", "kişinin kendi kendine konuşmasının birinci kişi ağzından verilmesi"),
    ("Geriye dönüş", "anlatılan zamandan geçmişteki bir olaya dönülmesi"),
    ("Montaj", "farklı metinlerden alınan parçaların esere yerleştirilmesi"),
    ("Leitmotiv", "eserde belli aralıklarla tekrarlanan söz, imge ya da durum"),
    ("Özetleme", "uzun bir süreçte yaşananların kısaca aktarılması"),
    ("Pastiş", "başka bir yazarın üslubunu taklit ederek yeni bir metin oluşturma"),
], {"tanim": TN})

T(K, "eser_konu", "roman", "EDB-E19", 12, U6, "Romanların konuları", ("ad", "konu"), [
    ("Araba Sevdası", "yanlış Batılılaşmanın Bihruz Bey kişiliğinde alaya alınması"),
    ("Sergüzeşt", "esir kız Dilber'in acıklı hayatı"),
    ("Mai ve Siyah", "Ahmet Cemil'in edebî hayalleri ve hayal kırıklığı"),
    ("Aşk-ı Memnu", "Bihter ile Behlül arasındaki yasak aşk"),
    ("Çalıkuşu", "Feride'nin Anadolu'da öğretmenlik yaparken yaşadıkları"),
    ("Yaban", "Ahmet Celal'in Anadolu köyünde yaşadığı yabancılaşma"),
    ("Kiralık Konak", "bir konakta üç kuşak arasındaki çatışma"),
    ("Yaprak Dökümü", "Ali Rıza Bey ailesinin değişen değerler karşısında dağılması"),
    ("Sinekli Bakkal", "II. Abdülhamit dönemi İstanbul'unda Rabia'nın hayatı"),
    ("Huzur", "Mümtaz ile Nuran'ın aşkı ve Doğu-Batı arasındaki arayış"),
    ("Kuyucaklı Yusuf", "Yusuf'un kasabada haksızlıklara karşı yaşadıkları"),
    ("İnce Memed", "ağalara karşı dağa çıkan Memed'in mücadelesi"),
    ("Kürk Mantolu Madonna", "Raif Efendi'nin Berlin'de yaşadığı aşk"),
    ("Tutunamayanlar", "Selim Işık'ın toplumla uyuşamayan aydın kişiliği"),
    ("Fatih-Harbiye", "Neriman'ın Doğu ve Batı kültürleri arasında kalışı"),
    ("Anayurt Oteli", "otel kâtibi Zebercet'in yalnızlığı ve bunalımı"),
], {"konu": ("konusu", "Konusu", "{ad}: {deger}.")})

T(K, "donem_ozellik", "özellik", "EDB-E16", 11, U5, "Edebî dönem ve toplulukların ayırt edici özellikleri", ("ad", "donem"), [
    ("Toplum için sanat anlayışıyla halkı eğitmeyi amaçlama", "Tanzimat I. dönem"),
    ("Sanat için sanat anlayışını Tanzimat içinde benimseme", "Tanzimat II. dönem"),
    ("Arapça ve Farsça tamlamalarla ağır bir dil ve parnasizm-sembolizm etkisi", "Servet-i Fünun"),
    ("'Sanat şahsi ve muhteremdir' anlayışını benimseme", "Fecr-i Âti"),
    ("Sade dil, hece ölçüsü ve millî konuları esas alma", "Millî Edebiyat"),
    ("Ölçü, uyak ve söz sanatlarını reddedip sıradan insanı anlatma", "Garip (Birinci Yeni)"),
    ("Anlamı kapalı, imge ağırlıklı ve soyut bir şiir dili kurma", "İkinci Yeni"),
    ("Geleneğe bağlı kalarak ölçülü ve uyaklı şiiri sürdürme", "Hisarcılar"),
    ("İşçi ve köylü sorunlarını sınıf bilinciyle işleme", "Toplumcu gerçekçiler"),
], {"donem": ("ait olduğu dönem ya da topluluk", "Ait olduğu dönem", "{ad}: {deger}.")})

T(K, "dunya_sair", "şair", "EDB-E22", 12, U7, "Dünya şiirinden şairler", ("ad", "eser", "ulke"), [
    ("Charles Baudelaire", "Kötülük Çiçekleri", "Fransa"), ("Arthur Rimbaud", "Cehennemde Bir Mevsim", "Fransa"),
    ("Pablo Neruda", "Yirmi Aşk Şiiri ve Umutsuz Bir Şarkı", "Şili"), ("Rainer Maria Rilke", "Duino Ağıtları", "Avusturya"),
    ("Walt Whitman", "Çimen Yaprakları", "ABD"), ("Aleksandr Puşkin", "Yevgeni Onegin", "Rusya"),
    ("Federico García Lorca", "Kanlı Düğün", "İspanya"), ("T. S. Eliot", "Çorak Ülke", "İngiltere"),
    ("Rabindranath Tagore", "Gitanjali", "Hindistan"), ("Hafız-ı Şirazi", "Divan-ı Hafız", "İran"),
    ("Ömer Hayyam", "Rubailer", "İran"), ("Victor Hugo", "Doğu Şiirleri", "Fransa"),
], {"eser": ES, "ulke": ("ülkesi", "Ülkesi", "{ad}: {deger}.")})

T(K, "nobel_yazar", "Nobel Edebiyat Ödülü sahibi", "EDB-E22", 12, U7, "Nobel Edebiyat Ödülü alan yazarlar", ("ad", "yil", "ulke"), [
    ("Rabindranath Tagore", "1913", "Hindistan"), ("Thomas Mann", "1929", "Almanya"), ("Hermann Hesse", "1946", "İsviçre"),
    ("T. S. Eliot", "1948", "İngiltere"), ("William Faulkner", "1949", "ABD"), ("Ernest Hemingway", "1954", "ABD"),
    ("Albert Camus", "1957", "Fransa"), ("John Steinbeck", "1962", "ABD"), ("Jean-Paul Sartre", "1964 (ödülü reddetti)", "Fransa"),
    ("Pablo Neruda", "1971", "Şili"), ("Gabriel García Márquez", "1982", "Kolombiya"), ("Orhan Pamuk", "2006", "Türkiye"),
], {"yil": ("ödülü aldığı yıl", "Ödülü aldığı yıl", "{ad}: {deger}."), "ulke": ("ülkesi", "Ülkesi", "{ad}: {deger}.")})

T(K, "edebi_kavram", "edebî kavram", "EDB-E23", 12, U7, "Temel edebiyat kavramları", ("ad", "tanim"), [
    ("Kurmaca", "gerçek hayattan esinlenerek yazarın hayal gücüyle oluşturduğu dünya"),
    ("Üslup", "bir yazarın konuyu işleyiş ve dili kullanış biçimi"),
    ("Motif", "eserde tekrarlanan, anlamın kurulmasına katkı veren küçük anlam birimi"),
    ("İmge", "duyu ve düşüncelerin zihinde canlandırılan somut görüntüsü"),
    ("Sembol", "bir kavramı temsil eden somut nesne ya da varlık"),
    ("Alegori", "soyut düşüncelerin sembolik kişi ve olaylarla anlatılması"),
    ("Parodi", "bir eserin ya da üslubun gülünç biçimde taklit edilmesi"),
    ("İroni", "söylenenle kastedilenin zıt olduğu alaycı söyleyiş"),
    ("Satir", "toplumdaki aksaklıkların alaycı bir dille eleştirilmesi"),
    ("Grotesk", "gülünç ile korkunç ve çirkinin bir arada verildiği anlatım"),
    ("Ütopya", "hayal edilen kusursuz toplum düzeni"),
    ("Tema", "eserde işlenen ana duygu ya da düşünce"),
], {"tanim": TN})

T(K, "cumhuriyet_tiyatro", "tiyatro yazarı", "EDB-E19", 12, U6, "Cumhuriyet dönemi tiyatro yazarları", ("ad", "eser"), [
    ("Haldun Taner", "Gözlerimi Kaparım Vazifemi Yaparım"), ("Turan Oflazoğlu", "IV. Murat"), ("Necati Cumalı", "Boş Beşik"),
    ("Recep Bilginer", "İsyancılar"), ("Cevat Fehmi Başkut", "Harput'ta Bir Amerikalı"), ("Güngör Dilmen", "Midas'ın Kulakları"),
    ("Melih Cevdet Anday", "Mikado'nun Çöpleri"), ("Orhan Asena", "Tohum ve Toprak"), ("Necip Fazıl Kısakürek", "Reis Bey"),
    ("Aziz Nesin", "Biraz Gelir misiniz?"), ("Nâzım Hikmet Ran", "Ferhat ile Şirin"),
], {"eser": ("tiyatro eseri", "Tiyatro eseri", "{ad}: {deger}.")})
