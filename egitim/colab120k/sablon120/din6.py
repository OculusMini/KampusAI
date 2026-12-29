"""Adım 6 (Din Kültürü ve Ahlak Bilgisi) — 120K için yazılmış yeni Maarif bilgi tabloları: Allah'ın isim ve sıfatları,
Kur'an-ı Kerim kavramları, Hz. Muhammed'in ailesi ve sahabe, ahlaki değerler, tasavvuf önderlerinin eserleri, dünya dinlerinin
kavramları. Ders kitabı düzeyindeki yerleşik bilgilerdir; 100K din tablolarındaki satırlar tekrar edilmez."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("din", "DIN")
K = KAYIT
AN = ("anlamı", "Anlamı", "{ad}: {deger}.")

T(K, "esma", "esma (Allah'ın güzel ismi)", "DIN-D01", 9, "1. Ünite: İnanç", "Esma-ül Hüsna", ("ad", "anlam"), [
    ("Rahman", "dünyada bütün canlılara merhamet eden"), ("Rahim", "ahirette müminlere merhamet eden"),
    ("Kuddüs", "her türlü eksiklikten uzak olan"), ("Selam", "kullarını esenliğe çıkaran"),
    ("Halik", "yoktan var eden, yaratan"), ("Rezzak", "rızık veren"), ("Gaffar", "günahları çokça bağışlayan"),
    ("Alim", "her şeyi bilen"), ("Basir", "her şeyi gören"), ("Semi", "her şeyi işiten"),
    ("Kadir", "her şeye gücü yeten"), ("Vedud", "kullarını seven ve sevilmeye layık olan"), ("Adl", "mutlak adalet sahibi olan"),
], {"anlam": AN})

T(K, "allah_sifat", "sıfat", "DIN-D01", 9, "1. Ünite: İnanç", "Allah'ın zati ve subuti sıfatları", ("ad", "anlam", "tur"), [
    ("Vücud", "Allah'ın var olması", "zati sıfat"), ("Kıdem", "Allah'ın varlığının başlangıcı olmaması", "zati sıfat"),
    ("Beka", "Allah'ın varlığının sonu olmaması", "zati sıfat"), ("Vahdaniyet", "Allah'ın bir ve tek olması", "zati sıfat"),
    ("Muhalefetün li'l-havadis", "Allah'ın yaratılmışlara benzememesi", "zati sıfat"),
    ("Kıyam bi nefsihi", "Allah'ın varlığının kendinden olup hiçbir şeye muhtaç olmaması", "zati sıfat"),
    ("Hayat", "Allah'ın diri olması", "subuti sıfat"), ("İlim", "Allah'ın her şeyi bilmesi", "subuti sıfat"),
    ("İrade", "Allah'ın dilemesi", "subuti sıfat"), ("Kudret", "Allah'ın her şeye gücünün yetmesi", "subuti sıfat"),
    ("Kelam", "Allah'ın konuşması", "subuti sıfat"), ("Tekvin", "Allah'ın yaratması", "subuti sıfat"),
], {"anlam": AN, "tur": ("sıfat türü", "Sıfat türü", "{ad}: {deger}.")})

T(K, "kuran_kavram", "Kur'an kavramı", "DIN-D03", 9, "1. Ünite: İnanç", "Kur'an-ı Kerim ile ilgili kavramlar", ("ad", "tanim"), [
    ("Ayet", "Kur'an-ı Kerim'in surelerini oluşturan cümlelerden her biri"),
    ("Sure", "Kur'an-ı Kerim'in ayetlerden oluşan bölümlerinden her biri"),
    ("Cüz", "Kur'an-ı Kerim'in yaklaşık yirmi sayfalık bölümlerinden her biri"),
    ("Mushaf", "Kur'an-ı Kerim'in kitap hâline getirilmiş biçimi"),
    ("Hatim", "Kur'an-ı Kerim'in baştan sona okunması"),
    ("Mukabele", "özellikle Ramazan'da Kur'an'ın birinin okuyup diğerlerinin takip etmesiyle okunması"),
    ("Hafız", "Kur'an-ı Kerim'in tamamını ezberleyen kişi"),
    ("Tefsir", "Kur'an ayetlerinin anlamlarını açıklama bilimi"),
    ("Meal", "Kur'an ayetlerinin başka bir dile yaklaşık anlamıyla aktarılması"),
    ("Tecvit", "Kur'an'ı harflerin özelliklerine uygun ve güzel okuma kuralları"),
    ("Mekki sure", "hicretten önce indirilen sure"),
    ("Medeni sure", "hicretten sonra indirilen sure"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "sahabe", "kişi", "DIN-D07", 10, "3. Ünite: Hz. Muhammed ve Örnekliği", "Hz. Muhammed'in ailesi ve yakın sahabesi", ("ad", "yakinlik", "ozellik"), [
    ("Hz. Amine", "annesi", "Hz. Muhammed altı yaşındayken vefat etti"),
    ("Abdülmuttalip", "dedesi", "annesinin vefatından sonra onu himayesine aldı"),
    ("Ebu Talip", "amcası", "dedesinin vefatından sonra onu yıllarca korudu"),
    ("Halime", "süt annesi", "çocukluğunun ilk yıllarında çölde onu emzirip büyüttü"),
    ("Hz. Hatice", "ilk eşi", "ilk Müslüman olan kişi"),
    ("Hz. Fatıma", "kızı", "Hz. Ali ile evlendi; Hz. Hasan ve Hz. Hüseyin'in annesi"),
    ("Hz. Hamza", "amcası", "Uhud'da şehit olan ve 'şehitlerin efendisi' denilen sahabi"),
    ("Hz. Ebubekir", "yakın dostu ve ilk halife", "Kur'an-ı Kerim'in kitap hâlinde toplanmasını sağladı"),
    ("Hz. Ömer", "ikinci halife", "hicri takvimi başlattı"),
    ("Hz. Osman", "üçüncü halife", "Kur'an-ı Kerim'in çoğaltılarak merkezlere gönderilmesini sağladı"),
    ("Hz. Ali", "amcasının oğlu ve dördüncü halife", "ilk Müslüman olan çocuk"),
], {"yakinlik": ("Hz. Muhammed'e yakınlığı", "Yakınlığı", "{ad}: {deger}."), "ozellik": ("öne çıkan özelliği", "Öne çıkan özelliği", "{ad}: {deger}.")})

T(K, "ahlak_deger", "ahlaki tutum", "DIN-D08", 9, "4. Ünite: Ahlak ve Değerler", "Ahlaki erdemler ve kusurlar", ("ad", "tanim", "tur"), [
    ("Adalet", "her şeyi yerli yerine koymak ve hakkı sahibine vermek", "erdem"),
    ("Merhamet", "başkalarının sıkıntısını hissedip ona yardım etmeye yönelmek", "erdem"),
    ("Sıdk", "sözde ve davranışta doğru olmak", "erdem"),
    ("İffet", "insanın namusunu ve onurunu korumak", "erdem"),
    ("Vefa", "sevgi ve dostlukta sadakat göstermek", "erdem"),
    ("Hilm", "öfkeye kapılmayıp yumuşak huylu olmak", "erdem"),
    ("Haya", "çirkin söz ve davranışlardan utanıp kaçınmak", "erdem"),
    ("İsraf", "malı ve nimetleri gereksiz yere harcamak", "kusur"),
    ("Cimrilik", "elindekini gereken yerde bile harcamaktan kaçınmak", "kusur"),
    ("Kizb", "yalan söylemek", "kusur"),
    ("Nifak", "inandığından farklı görünmek, ikiyüzlülük", "kusur"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}."), "tur": ("niteliği", "Niteliği", "{ad}: {deger}.")})

T(K, "tasavvuf_eser", "tasavvuf önderi", "DIN-D10", 11, "5. Ünite: Din, Kültür ve Medeniyet", "Tasavvuf önderlerinin eserleri", ("ad", "eser"), [
    ("Mevlana Celaleddin Rumi", "Mesnevi"), ("Hacı Bektaş Veli", "Makalat"), ("Hoca Ahmet Yesevi", "Divan-ı Hikmet"),
    ("Yunus Emre", "Risaletü'n-Nushiyye"), ("Muhyiddin İbnü'l-Arabi", "Fütuhat-ı Mekkiye"), ("İmam Gazali", "İhyau Ulumi'd-Din"),
    ("Kuşeyri", "Risale"), ("Hücviri", "Keşfü'l-Mahcub"),
], {"eser": ("tanınmış eseri", "Tanınmış eseri", "{ad}: {deger}.")})

T(K, "dunya_dini_kavram", "dinî kavram", "DIN-D11", 11, "5. Ünite: Din, Kültür ve Medeniyet", "Dünya dinlerine ait kavramlar", ("ad", "din", "tanim"), [
    ("Vaftiz", "Hristiyanlık", "kişinin kutsanmış suyla yıkanarak Hristiyanlığa kabulü"),
    ("Teslis", "Hristiyanlık", "baba, oğul ve kutsal ruhtan oluşan üçleme inancı"),
    ("Paskalya", "Hristiyanlık", "Hz. İsa'nın dirilişine inanılarak kutlanan bayram"),
    ("Sebt", "Yahudilik", "cumartesi günü çalışmayıp ibadete ayrılan kutsal gün"),
    ("Yom Kippur", "Yahudilik", "oruç tutularak geçirilen kefaret günü"),
    ("Hanuka", "Yahudilik", "Kudüs'teki mabedin yeniden ibadete açılışının anıldığı ışık bayramı"),
    ("Karma", "Hinduizm", "insanın yaptıklarının sonuçlarını sonraki hayatında göreceği inancı"),
    ("Nirvana", "Budizm", "arzulardan kurtulup acıdan tamamen kurtulma hâli"),
    ("Kast sistemi", "Hinduizm", "toplumun doğuştan belirlenen tabakalara ayrılması"),
    ("Ahura Mazda", "Zerdüştlük", "iyiliği temsil eden yüce tanrı"),
], {"din": ("ait olduğu din", "Ait olduğu din", "{ad}: {deger}."), "tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "dua_zikir", "dua ya da sure", "DIN-D04", 9, "2. Ünite: İbadet", "Namazda ve ibadetlerde okunan dualar", ("ad", "yer"), [
    ("Sübhaneke", "namazın başında, ilk rekâtta tekbirden sonra"),
    ("Fatiha Suresi", "namazın her rekâtında kıyamda"),
    ("Tahiyyat (Ettehiyyatü)", "namazdaki her oturuşta"),
    ("Salli ve Barik duaları", "son oturuşta Tahiyyat'tan sonra"),
    ("Rabbena duaları", "son oturuşta Salli ve Barik'ten sonra"),
    ("Kunut duaları", "vitir namazının üçüncü rekâtında"),
    ("Ayete'l-Kürsi", "Bakara Suresi'nin 255. ayeti; Allah'ın sıfatlarını anlatır"),
], {"yer": ("okunduğu yer ya da özelliği", "Okunduğu yer", "{ad}: {deger}.")})

T(K, "fikih_hukum", "dinî hüküm", "DIN-D09", 10, "5. Ünite: Din, Kültür ve Medeniyet", "Fıkhi hüküm kavramları", ("ad", "tanim"), [
    ("Farz", "yapılması kesin delille emredilen davranış"),
    ("Vacip", "yapılması farz kadar kesin olmayan delille istenen davranış"),
    ("Sünnet", "Hz. Muhammed'in yaptığı ve yapılmasını tavsiye ettiği davranış"),
    ("Müstehap (mendup)", "yapılması güzel görülen, yapılmaması kınanmayan davranış"),
    ("Mübah", "yapılıp yapılmaması serbest bırakılan davranış"),
    ("Mekruh", "yapılması hoş görülmeyen davranış"),
    ("Haram", "yapılması kesin delille yasaklanan davranış"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "oruc_kavram", "oruç kavramı", "DIN-D04", 9, "2. Ünite: İbadet", "Oruçla ilgili kavramlar", ("ad", "tanim"), [
    ("Sahur", "oruç tutmak için imsaktan önce yenen yemek"),
    ("İftar", "güneş battıktan sonra orucu açmak"),
    ("İmsak", "orucun başladığı, yeme içmenin kesildiği vakit"),
    ("Fidye", "sürekli hastalık ya da yaşlılık nedeniyle oruç tutamayanın her gün için yoksulu doyurması"),
    ("Kaza orucu", "geçerli bir nedenle tutulamayan Ramazan orucunun sonradan tutulması"),
    ("Keffaret orucu", "Ramazan orucunu bilerek bozan kişinin aralıksız altmış gün oruç tutması"),
    ("İtikâf", "Ramazan'ın son on gününde ibadet amacıyla camide inzivaya çekilme"),
    ("Teravih", "Ramazan gecelerinde yatsı namazından sonra kılınan sünnet namaz"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "kandil_gece", "mübarek gece", "DIN-D04", 9, "2. Ünite: İbadet", "Mübarek gün ve geceler", ("ad", "anlam"), [
    ("Mevlit Kandili", "Hz. Muhammed'in doğumunun anıldığı gece"),
    ("Regaip Kandili", "Recep ayının ilk cuma gecesi; üç ayların başlangıcına yakın gece"),
    ("Miraç Kandili", "Hz. Muhammed'in miraca yükseldiğinin anıldığı gece"),
    ("Berat Kandili", "Şaban ayının on beşinci gecesi; af ve bağışlanma gecesi"),
    ("Kadir Gecesi", "Kur'an-ı Kerim'in indirilmeye başlandığı, bin aydan hayırlı gece"),
], {"anlam": ("anlamı", "Anlamı", "{ad}: {deger}.")})

T(K, "islam_kurum", "medeniyet kurumu", "DIN-D09", 10, "5. Ünite: Din, Kültür ve Medeniyet", "İslam medeniyetinde kurumlar", ("ad", "islev"), [
    ("Beytülhikme", "Abbasiler döneminde Bağdat'ta kurulan tercüme ve bilim merkezi"),
    ("Nizamiye Medreseleri", "Büyük Selçuklu veziri Nizamülmülk'ün kurduğu eğitim kurumları"),
    ("Vakıf", "bir malın gelirinin hayır amacıyla topluma bağışlandığı kurum"),
    ("İmaret", "yoksullara ve öğrencilere yemek dağıtılan aşevi"),
    ("Darüşşifa", "hastaların tedavi edildiği sağlık kurumu"),
    ("Kervansaray", "ticaret yollarında yolcuların ve kervanların konakladığı yapı"),
    ("Külliye", "cami, medrese, imaret ve darüşşifa gibi yapılardan oluşan yapı topluluğu"),
], {"islev": ("işlevi", "İşlevi", "{ad}: {deger}.")})

T(K, "peygamber_sifat", "peygamberlik sıfatı", "DIN-D03", 9, "1. Ünite: İnanç", "Peygamberlerin ortak sıfatları", ("ad", "anlam"), [
    ("Sıdk", "peygamberlerin her zaman doğru sözlü olması"), ("Emanet", "peygamberlerin güvenilir olması"),
    ("Fetanet", "peygamberlerin akıllı ve zeki olması"), ("Tebliğ", "peygamberlerin vahyi eksiksiz insanlara iletmesi"),
    ("İsmet", "peygamberlerin günah işlemekten korunmuş olması"),
], {"anlam": ("anlamı", "Anlamı", "{ad}: {deger}.")})

T(K, "hac_yer", "hac mekânı", "DIN-D05", 10, "2. Ünite: İbadet", "Hac ibadetinin yapıldığı yerler", ("ad", "ibadet"), [
    ("Kâbe", "çevresinde yedi kez dönülerek tavaf yapılır"), ("Arafat", "arefe günü vakfe yapılır"),
    ("Müzdelife", "Arafat'tan dönüşte vakfe yapılır ve şeytan taşlamak için taş toplanır"),
    ("Mina", "bayram günlerinde şeytan taşlanır"), ("Safa ve Merve", "iki tepe arasında yedi kez gidip gelinerek sa'y yapılır"),
    ("Mikat sınırları", "hacılar bu sınırları geçmeden ihrama girer"),
], {"ibadet": ("yapılan ibadet", "Yapılan ibadet", "{ad}: {deger}.")})
