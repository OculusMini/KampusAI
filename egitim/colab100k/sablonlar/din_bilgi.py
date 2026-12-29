"""Din Kültürü — doğrulanmış bilgi tabloları (MEB ders kitaplarındaki temel bilgiler)."""
from .din import KAYIT as K
from .tablo import T

TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
G = ("görevi", "Görevi", "{ad}: {deger}.")

T(K, "peygamber", "peygamber", "9.4", 9, "Peygamberler ve İlahi Kitaplar", "Kur'an'da adı geçen peygamberler", ("ad", "oz"), [
    ("Hz. Âdem", "ilk insan ve ilk peygamber"),
    ("Hz. Nuh", "tufanda inananları gemiyle kurtaran peygamber"),
    ("Hz. İbrahim", "putlara karşı tevhidi savunan, Kâbe'yi oğluyla birlikte inşa eden peygamber"),
    ("Hz. İsmail", "Hz. İbrahim'in oğlu; Kâbe'nin inşasında babasına yardım eden peygamber"),
    ("Hz. Yakub", "Hz. Yusuf'un babası olan peygamber"),
    ("Hz. Yusuf", "kardeşleri tarafından kuyuya atılan, sonra Mısır'da yönetici olan peygamber"),
    ("Hz. Musa", "Firavun'a karşı İsrailoğullarını kurtaran peygamber"),
    ("Hz. Davud", "Zebur'un indirildiği peygamber"),
    ("Hz. Süleyman", "peygamberliği hükümdarlıkla birleştiren peygamber"),
    ("Hz. Eyyub", "hastalıklara gösterdiği sabırla örnek gösterilen peygamber"),
    ("Hz. Yunus", "bir süre balığın karnında kalan peygamber"),
    ("Hz. Hud", "Âd kavmine gönderilen peygamber"),
    ("Hz. Salih", "Semud kavmine gönderilen peygamber"),
    ("Hz. Şuayb", "Medyen halkına gönderilen peygamber"),
    ("Hz. İsa", "babasız dünyaya gelen ve İncil'in indirildiği peygamber"),
    ("Hz. Muhammed", "son peygamber; Kur'an-ı Kerim'in indirildiği peygamber"),
], {"oz": ("bilinen özelliği", "Bilinen özelliği", "{ad}: {deger}.")}, sekil=True)

T(K, "kutsal_kitap", "ilahi kitap", "9.4", 9, "Peygamberler ve İlahi Kitaplar", "İlahi kitaplar ve suhuflar", ("ad", "peygamber"), [
    ("Tevrat", "Hz. Musa"), ("Zebur", "Hz. Davud"), ("İncil", "Hz. İsa"), ("Kur'an-ı Kerim", "Hz. Muhammed"),
    ("Suhuf (sayfalar)", "Hz. Âdem, Hz. Şit, Hz. İdris ve Hz. İbrahim"),
], {"peygamber": ("indirildiği peygamber", "İndirildiği peygamber", "{ad} şu peygambere indirilmiştir: {deger}.")}, sekil=False)

T(K, "melek", "melek", "9.4", 9, "İslam'da İnanç Esasları", "Meleklere iman", ("ad", "gorev"), [
    ("Cebrail", "Allah'ın emirlerini peygamberlere iletir (vahiy meleği)"),
    ("Mikail", "doğa olaylarının düzenlenmesiyle görevlidir"),
    ("İsrafil", "kıyametin kopması ve diriliş için sura üfleyecektir"),
    ("Azrail", "canlıların canını almakla görevlidir"),
    ("Kiramen Katibin", "insanların iyi ve kötü amellerini yazar"),
    ("Münker ve Nekir", "kabirde sorgu ile görevlidir"),
], {"gorev": G}, sekil=False)

T(K, "ibadet", "ibadet", "9.2", 9, "İbadetler", "İslam'da temel ibadetler", ("ad", "tanim", "hukum"), [
    ("Namaz", "belirli vakitlerde belirli hareket ve okumalarla yapılan ibadet", "farz"),
    ("Oruç", "Ramazan ayında tan yerinin ağarmasından güneşin batışına kadar yeme ve içmeden uzak durma", "farz"),
    ("Zekât", "nisap miktarı mala sahip olanın malının belirli bir kısmını ihtiyaç sahiplerine vermesi", "farz"),
    ("Hac", "gücü yeten Müslümanın ömründe bir kez belirli zamanda Kâbe ve çevresini ziyaret etmesi", "farz"),
    ("Kurban", "Kurban Bayramı günlerinde Allah rızası için belirli hayvanları kesme", "vacip (Hanefi mezhebine göre)"),
    ("Fitre (fıtır sadakası)", "Ramazan ayında ihtiyaç sahiplerine verilen sadaka", "vacip (Hanefi mezhebine göre)"),
    ("Vitir namazı", "yatsı namazından sonra kılınan üç rekâtlık namaz", "vacip (Hanefi mezhebine göre)"),
    ("Umre", "yılın herhangi bir zamanında ihrama girerek Kâbe'yi ziyaret etme", "sünnet"),
], {"tanim": TN, "hukum": ("dinî hükmü", "Dinî hükmü", "{ad} ibadetinin hükmü: {deger}.")}, sekil=False)

T(K, "hac_terim", "hac ve umre terimi", "10.3", 10, "Hac ve Kurban", "Hac ve umre ile ilgili kavramlar", ("ad", "tanim"), [
    ("İhram", "hac ya da umreye niyet ederek belirli giysilere bürünme ve bazı yasaklara uyma"),
    ("Tavaf", "Kâbe'nin etrafında yedi kez dönme"),
    ("Sa'y", "Safa ile Merve tepeleri arasında yedi kez gidip gelme"),
    ("Vakfe", "Arafat'ta belirli bir süre bulunma"),
    ("Telbiye", "\"Lebbeyk Allahümme lebbeyk\" diye başlayan dua"),
    ("Şeytan taşlama", "Mina'da cemrelere taş atma"),
    ("Mikat", "hac ya da umre için ihrama girilmesi gereken sınır yerler"),
], {"tanim": TN}, sekil=False)

T(K, "namaz_terim", "namaz terimi", "9.2", 9, "İbadetler", "Namaz ve temizlikle ilgili kavramlar", ("ad", "tanim"), [
    ("Ezan", "namaz vaktinin girdiğini duyurmak için yapılan çağrı"),
    ("Kamet", "farz namaza başlarken okunan, ezana benzeyen çağrı"),
    ("Rekât", "namazda kıyam, rükû ve secdelerden oluşan bölüm"),
    ("Kıyam", "namazda ayakta durma"),
    ("Rükû", "namazda elleri dizlere koyarak eğilme"),
    ("Secde", "namazda alnı ve burnu yere koyma"),
    ("Kade", "namazda oturma"),
    ("Kıble", "namazda yönelinen Kâbe'nin bulunduğu yön"),
    ("Abdest", "namaz için belirli organları yıkayarak yapılan temizlik"),
    ("Teyemmüm", "su bulunamadığında temiz toprakla alınan abdest"),
    ("Gusül", "bütün vücudun yıkanmasıyla yapılan boy abdesti"),
], {"tanim": TN}, sekil=False)

T(K, "inanc_kavram", "inanç kavramı", "9.3", 9, "İslam'da İnanç Esasları", "İnançla ilgili temel kavramlar", ("ad", "tanim"), [
    ("Tevhit", "Allah'ın varlığına ve birliğine inanma"),
    ("Şirk", "Allah'a ortak koşma"),
    ("Vahiy", "Allah'ın peygamberlerine bilgi ve emirlerini bildirmesi"),
    ("Mucize", "peygamberlerin elinde Allah'ın izniyle gerçekleşen olağanüstü olay"),
    ("Kader", "Allah'ın olacak her şeyi ezelde bilmesi ve belirlemesi"),
    ("Kaza", "kaderde belirlenenlerin zamanı gelince gerçekleşmesi"),
    ("Ecel", "canlının ömrünün sona erdiği an"),
    ("Rızık", "canlıların yararlandığı her türlü nimet"),
    ("Tevekkül", "gerekli çabayı gösterdikten sonra sonucu Allah'a bırakma"),
    ("Ahiret", "ölümden sonra başlayan sonsuz hayat"),
    ("Ruh", "insana hayat veren, Allah tarafından yaratılmış öz"),
], {"tanim": TN}, sekil=False)

T(K, "ahlak_kavram", "ahlak kavramı", "9.5", 9, "Ahlaki Tutum ve Davranışlar", "Ahlaki erdemler ve kusurlar", ("ad", "tanim"), [
    ("İhlas", "ibadet ve davranışları yalnızca Allah rızası için yapma"),
    ("Takva", "Allah'ın emir ve yasaklarına özen gösterme"),
    ("Sabır", "zorluklar karşısında dayanıklı olma"),
    ("Şükür", "verilen nimetlere karşı minnettarlık gösterme"),
    ("Tövbe", "yapılan hatadan pişmanlık duyup bir daha yapmamaya karar verme"),
    ("Emanet", "korunması için birine bırakılan şeyi gözetme sorumluluğu"),
    ("Tevazu", "alçakgönüllülük"),
    ("Kibir", "kendini başkalarından üstün görme"),
    ("Gıybet", "bir kimseyi arkasından hoşlanmayacağı biçimde anma"),
    ("Haset", "başkasının sahip olduğu nimetin ondan gitmesini isteme"),
    ("İnfak", "Allah rızası için malından ihtiyaç sahiplerine harcama"),
], {"tanim": TN}, sekil=False)

T(K, "siyer", "olay", "10.2", 10, "Hz. Muhammed'in Hayatı", "Hz. Muhammed'in hayatındaki önemli olaylar", ("ad", "yil"), [
    ("Hz. Muhammed'in doğumu", "571"), ("İlk vahyin gelişi", "610"), ("Habeşistan'a ilk hicret", "615"), ("Medine'ye hicret", "622"),
    ("Bedir Savaşı", "624"), ("Uhud Savaşı", "625"), ("Hendek Savaşı", "627"), ("Hudeybiye Antlaşması", "628"), ("Mekke'nin fethi", "630"),
    ("Veda Haccı", "632"),
], {"yil": ("gerçekleştiği yıl (miladi)", "Gerçekleştiği yıl", "{ad}: {deger}.")}, sekil=False)

T(K, "sure", "sure", "9.4", 10, "Kur'an-ı Kerim", "Kur'an-ı Kerim'in bazı sureleri", ("ad", "oz"), [
    ("Fatiha", "Kur'an-ı Kerim'in ilk suresi; namazın her rekâtında okunur"),
    ("Bakara", "Kur'an-ı Kerim'in en uzun suresi"),
    ("Kevser", "Kur'an-ı Kerim'in en kısa suresi"),
    ("Alak", "ilk inen ayetlerin yer aldığı sure"),
    ("İhlas", "Allah'ın birliğini özlü biçimde anlatan sure"),
    ("Tevbe", "besmeleyle başlamayan tek sure"),
    ("Asr", "zamanın değerini ve iman ile salih amelin önemini anlatan sure"),
    ("Fil", "Kâbe'yi yıkmaya gelen ordunun yok edilişini anlatan sure"),
    ("Kureyş", "Kureyş kabilesine verilen nimetleri hatırlatan sure"),
    ("Maun", "yetimi itip kakanları ve yardımı engelleyenleri kınayan sure"),
], {"oz": ("özelliği", "Özelliği", "{ad} suresi: {deger}.")}, sekil=False)

T(K, "din", "din", "11.5", 11, "Yahudilik, Hristiyanlık ve Diğer Dinler", "Dünya dinlerinin temel özellikleri", ("ad", "kurucu", "metin", "mabet"), [
    ("Yahudilik", "Hz. Musa'ya dayanır", "Tevrat (Tanah) ve Talmud", "sinagog"),
    ("Hristiyanlık", "Hz. İsa'ya dayanır", "Kitab-ı Mukaddes (Eski ve Yeni Ahit)", "kilise"),
    ("İslam", "Hz. Muhammed'e dayanır", "Kur'an-ı Kerim", "cami"),
    ("Hinduizm", "belirli bir kurucusu yoktur", "Vedalar", "mandir (Hindu tapınağı)"),
    ("Budizm", "Siddhartha Gautama (Buda)", "Tripitaka", "pagoda (Budist tapınağı)"),
    ("Sihizm", "Guru Nanak", "Guru Granth Sahib", "gurdvara"),
    ("Konfüçyüsçülük", "Konfüçyüs", "Beş Klasik ve Dört Kitap", None),
    ("Taoizm", "Lao Tzu", "Tao Te Ching", None),
    ("Şintoizm", "belirli bir kurucusu yoktur", "Kojiki ve Nihongi", "jinja (Şinto tapınağı)"),
    ("Zerdüştlük", "Zerdüşt", "Avesta", "ateşgede"),
    ("Caynizm", "Mahavira", "Agamalar", None),
], {"kurucu": ("kurucusu", "Kurucusu", "{ad}: {deger}."), "metin": ("kutsal metni", "Kutsal metni", "{ad} dininin kutsal metni: {deger}."),
    "mabet": ("ibadet yeri", "İbadet yeri", "{ad} dininde ibadet yeri: {deger}.")}, sekil=True, capraz=True)

T(K, "mezhep", "mezhep", "11.4", 11, "İslam Düşüncesinde Yorumlar", "İtikadi ve fıkhi mezhepler", ("ad", "kurucu", "tur"), [
    ("Hanefilik", "Ebu Hanife", "fıkhi mezhep"), ("Şafiilik", "İmam Şafii", "fıkhi mezhep"), ("Malikilik", "İmam Malik", "fıkhi mezhep"),
    ("Hanbelilik", "Ahmed bin Hanbel", "fıkhi mezhep"), ("Caferilik", "Cafer es-Sadık", "fıkhi mezhep"),
    ("Maturidilik", "Ebu Mansur el-Maturidi", "itikadi mezhep"), ("Eşarilik", "Ebu'l-Hasan el-Eşari", "itikadi mezhep"), ("Mutezile", "Vasıl bin Ata", "itikadi mezhep"),
], {"kurucu": ("kurucusu (adını aldığı kişi)", "Kurucusu", "{ad} mezhebinin kurucusu: {deger}."), "tur": ("türü", "Türü", "{ad}: {deger}.")}, sekil=True, capraz=True)

T(K, "tasavvuf", "tasavvufi yorum", "11.4", 11, "İslam Düşüncesinde Tasavvufi Yorumlar", "Tasavvufi yorumlar ve önderleri", ("ad", "kurucu"), [
    ("Mevlevilik", "Mevlana Celaleddin Rumi"), ("Alevilik-Bektaşilik", "Hacı Bektaş Veli"), ("Yesevilik", "Ahmet Yesevi"), ("Nakşibendilik", "Bahaeddin Nakşibend"),
    ("Kadirilik", "Abdülkadir Geylani"), ("Rifailik", "Ahmed er-Rifai"), ("Halvetilik", "Ömer el-Halveti"),
], {"kurucu": ("önderi", "Önderi", "{ad} yorumunun önderi: {deger}.")}, sekil=True)

T(K, "kaynak", "kavram", "10.4", 10, "İslam Düşüncesi", "İslam'ın temel kaynakları ve yöntemleri", ("ad", "tanim"), [
    ("Kur'an-ı Kerim", "İslam dininin temel kaynağı olan ilahi kitap"),
    ("Sünnet", "Hz. Peygamber'in söz, fiil ve onaylarının bütünü"),
    ("İcma", "âlimlerin bir konuda görüş birliğine varması"),
    ("Kıyas", "hükmü bulunmayan bir meseleyi benzer bir meselenin hükmüne göre değerlendirme"),
    ("İçtihat", "âlimin dinî hükümleri delillerden çıkarma çabası"),
], {"tanim": TN}, sekil=False)
