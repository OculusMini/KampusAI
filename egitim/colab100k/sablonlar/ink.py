"""Adım 10 — T.C. İnkılap Tarihi ve Atatürkçülük: doğrulanmış olay, antlaşma, inkılap tabloları + kronoloji aileleri."""
from kayit import Kayit
from .tablo import T
from .kronoloji import kronoloji_ailesi

KAYIT = Kayit("inkilap", "INK")
K = KAYIT
AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

# (olay, gün, ay, yıl) — gün/ay None ise yalnızca yıl kesin kabul edilir
OLAY_HAZIRLIK = [("Mondros Ateşkes Antlaşması", 30, 10, 1918), ("İzmir'in Yunanlılarca işgali", 15, 5, 1919), ("Mustafa Kemal'in Samsun'a çıkışı", 19, 5, 1919),
                 ("Havza Genelgesi", 28, 5, 1919), ("Amasya Genelgesi", 22, 6, 1919), ("Erzurum Kongresi'nin toplanması", 23, 7, 1919),
                 ("Sivas Kongresi'nin toplanması", 4, 9, 1919), ("Amasya Görüşmeleri", 20, 10, 1919), ("Temsil Heyeti'nin Ankara'ya gelişi", 27, 12, 1919),
                 ("Misak-ı Millî'nin kabulü", 28, 1, 1920), ("İstanbul'un resmen işgali", 16, 3, 1920), ("TBMM'nin açılışı", 23, 4, 1920), ("Sevr Antlaşması", 10, 8, 1920)]
OLAY_MUCADELE = [("Gümrü Antlaşması", 3, 12, 1920), ("I. İnönü Muharebesi'nin başlaması", 6, 1, 1921), ("Teşkilat-ı Esasiye Kanunu'nun kabulü", 20, 1, 1921),
                 ("Londra Konferansı'nın toplanması", 21, 2, 1921), ("İstiklal Marşı'nın kabulü", 12, 3, 1921), ("Moskova Antlaşması", 16, 3, 1921),
                 ("Başkomutanlık Kanunu", 5, 8, 1921), ("Sakarya Meydan Muharebesi'nin başlaması", 23, 8, 1921), ("Kars Antlaşması", 13, 10, 1921),
                 ("Ankara Antlaşması (Fransa ile)", 20, 10, 1921), ("Büyük Taarruz'un başlaması", 26, 8, 1922), ("Başkomutan Meydan Muharebesi", 30, 8, 1922),
                 ("İzmir'in kurtuluşu", 9, 9, 1922), ("Mudanya Ateşkes Antlaşması", 11, 10, 1922)]
OLAY_INKILAP = [("Saltanatın kaldırılması", 1, 11, 1922), ("İzmir İktisat Kongresi", 17, 2, 1923), ("Lozan Barış Antlaşması", 24, 7, 1923),
                ("Ankara'nın başkent oluşu", 13, 10, 1923), ("Cumhuriyetin ilanı", 29, 10, 1923), ("Halifeliğin kaldırılması", 3, 3, 1924),
                ("Şapka Kanunu", 25, 11, 1925), ("Tekke ve zaviyelerin kapatılması", 30, 11, 1925), ("Türk Medeni Kanunu'nun kabulü", 17, 2, 1926),
                ("Yeni Türk harflerinin kabulü", 1, 11, 1928), ("Kadınlara belediye seçimlerinde seçme ve seçilme hakkı", 3, 4, 1930),
                ("Türk Tarih Kurumunun kuruluşu", 12, 4, 1931), ("Türk Dil Kurumunun kuruluşu", 12, 7, 1932), ("Soyadı Kanunu", 21, 6, 1934),
                ("Kadınlara milletvekili seçme ve seçilme hakkı", 5, 12, 1934), ("Montrö Boğazlar Sözleşmesi", 20, 7, 1936), ("Laikliğin anayasaya girmesi", 5, 2, 1937),
                ("Hatay'ın anavatana katılması", None, None, 1939)]


def tarih_metni(g, a, y):
    return f"{g} {AY[a - 1]} {y}" if g else str(y)


def olay_tablosu(ad, unite, kazanim, olaylar):
    veri = [(o, tarih_metni(g, a, y), str(y)) for o, g, a, y in olaylar]
    T(K, ad, "olay", "8.1", 12, unite, kazanim, ("ad", "tarih", "yil"), [(o, t if g else None, yy) for (o, t, yy), (_, g, _, _) in zip(veri, olaylar)],
      {"tarih": ("tarihi", "Tarihi", "{ad}: {deger}."), "yil": ("gerçekleştiği yıl", "Gerçekleştiği yıl", "{ad} şu yılda gerçekleşmiştir: {deger}.")}, sekil=False)


olay_tablosu("olay_hazirlik", "Millî Mücadele'nin Hazırlık Dönemi", "Millî Mücadele'nin hazırlık dönemi olayları ve tarihleri", OLAY_HAZIRLIK)
olay_tablosu("olay_mucadele", "Millî Mücadele Dönemi", "Cepheler ve antlaşmalar dönemi olayları ve tarihleri", OLAY_MUCADELE)
olay_tablosu("olay_inkilap", "Atatürkçülük ve Türk İnkılabı", "İnkılaplar ve Cumhuriyet dönemi olayları ve tarihleri", OLAY_INKILAP)

TUM = [(o, (y, a or 0, g or 0), tarih_metni(g, a, y)) for o, g, a, y in OLAY_HAZIRLIK + OLAY_MUCADELE + OLAY_INKILAP]
kronoloji_ailesi(K, "ink_kronoloji", "8.1", 12, "Millî Mücadele ve İnkılaplar", "Olayların kronolojik sıralanması", TUM, sekil_formlar=True)

T(K, "kongre", "kongre veya belge", "8.1", 12, "Millî Mücadele'nin Hazırlık Dönemi", "Genelge, kongre ve belgelerin önemi", ("ad", "onem"), [
    ("Havza Genelgesi", "işgallerin mitinglerle protesto edilmesini isteyen genelge"),
    ("Amasya Genelgesi", "Millî Mücadele'nin gerekçesini, amacını ve yöntemini belirleyen genelge"),
    ("Erzurum Kongresi", "toplanış şekli bakımından bölgesel, aldığı kararlar bakımından ulusal kongre"),
    ("Sivas Kongresi", "bütün millî cemiyetlerin tek çatı altında birleştirildiği kongre"),
    ("Amasya Görüşmeleri", "İstanbul Hükümeti'nin Temsil Heyeti'ni hukuken tanıdığı görüşmeler"),
    ("Misak-ı Millî", "son Osmanlı Mebusan Meclisi'nde kabul edilen millî sınırlar ve tam bağımsızlık kararları"),
    ("Balıkesir Kongresi", "Batı Anadolu'da Kuvâ-yı Millîye'nin örgütlenmesini sağlayan kongre"),
], {"onem": ("önemi", "Önemi", "{ad}: {deger}.")}, sekil=True)

T(K, "antlasma", "antlaşma", "8.1", 12, "Millî Mücadele Dönemi", "Millî Mücadele dönemi antlaşmaları", ("ad", "taraf", "onem"), [
    ("Mondros Ateşkes Antlaşması", "İtilaf Devletleri", "Osmanlı Devleti'nin I. Dünya Savaşı'ndan çekilmesi"),
    ("Sevr Antlaşması", "İtilaf Devletleri", "Osmanlı Devleti'ni paylaşan ancak uygulanamayan antlaşma"),
    ("Gümrü Antlaşması", "Ermenistan", "TBMM'nin imzaladığı ilk uluslararası antlaşma"),
    ("Moskova Antlaşması", "Sovyet Rusya", "Misak-ı Millî'yi tanıyan ilk büyük devletle yapılan antlaşma"),
    ("Kars Antlaşması", "Kafkas cumhuriyetleri", "doğu sınırının kesinleşmesi"),
    ("Ankara Antlaşması", "yalnızca Fransa", "Misak-ı Millî'yi tanıyan ilk İtilaf devletiyle yapılan antlaşma"),
    ("Mudanya Ateşkes Antlaşması", "İtalya, Fransa ve İngiltere", "İstanbul ve Doğu Trakya'nın savaşsız kurtarılması"),
    ("Lozan Barış Antlaşması", "İtilaf Devletleri", "Türkiye'nin bağımsızlığının uluslararası alanda tanınması"),
], {"taraf": ("karşı tarafı", "Karşı tarafı", "{ad} şu taraf ile imzalanmıştır: {deger}."), "onem": ("önemi", "Önemi", "{ad}: {deger}.")}, sekil=True, capraz=True)

T(K, "muharebe", "muharebe", "8.1", 12, "Millî Mücadele Dönemi", "Batı Cephesi'ndeki muharebeler ve sonuçları", ("ad", "sonuc"), [
    ("I. İnönü Muharebesi", "Teşkilat-ı Esasiye Kanunu'nun kabul edilmesi ve Londra Konferansı'nın toplanması"),
    ("II. İnönü Muharebesi", "Mustafa Kemal'in \"milletin makûs talihini de yendiniz\" sözünü söylemesi"),
    ("Kütahya-Eskişehir Muharebeleri", "ordunun Sakarya'nın doğusuna çekilmesi ve Başkomutanlık Kanunu'nun çıkarılması"),
    ("Sakarya Meydan Muharebesi", "Mustafa Kemal'e Gazi unvanı ve mareşal rütbesinin verilmesi"),
    ("Büyük Taarruz", "Mudanya Ateşkes Antlaşması'nın imzalanması"),
], {"sonuc": ("önemli sonucu", "Önemli sonucu", "{ad}: {deger}.")}, sekil=False)

T(K, "inkilap", "inkılap", "8.2", 12, "Atatürkçülük ve Türk İnkılabı", "İnkılapların alanları ve ilgili ilkeler", ("ad", "alan", "ilke"), [
    ("Saltanatın kaldırılması", "siyasi alan", "Cumhuriyetçilik"), ("Cumhuriyetin ilanı", "siyasi alan", "Cumhuriyetçilik"), ("Halifeliğin kaldırılması", "siyasi alan", "Laiklik"),
    ("Tevhid-i Tedrisat Kanunu", "eğitim ve kültür alanı", "Laiklik"), ("Tekke ve zaviyelerin kapatılması", "toplumsal alan", "Laiklik"),
    ("Türk Medeni Kanunu", "hukuk alanı", "Laiklik"), ("Aşar vergisinin kaldırılması", "ekonomik alan", "Halkçılık"),
    ("Kadınlara siyasi hakların tanınması", "toplumsal alan", "Halkçılık"), ("Türk Tarih Kurumunun kurulması", "eğitim ve kültür alanı", "Milliyetçilik"),
    ("Türk Dil Kurumunun kurulması", "eğitim ve kültür alanı", "Milliyetçilik"), ("Kabotaj Kanunu", "ekonomik alan", "Milliyetçilik"),
    ("Birinci Beş Yıllık Sanayi Planı", "ekonomik alan", "Devletçilik"), ("Yeni Türk harflerinin kabulü", "eğitim ve kültür alanı", None),
    ("Şapka Kanunu", "toplumsal alan", None), ("Soyadı Kanunu", "toplumsal alan", None),
], {"alan": ("ait olduğu alan", "Ait olduğu alan", "{ad}: {deger}."), "ilke": ("en çok ilişkili olduğu ilke", "En çok ilişkili olduğu ilke", "{ad} en çok şu ilkeyle ilişkilidir: {deger}.")},
  sekil=True, capraz=True)

T(K, "ilke", "Atatürk ilkesi", "8.2", 12, "Atatürkçülük", "Atatürk ilkeleri", ("ad", "tanim"), [
    ("Cumhuriyetçilik", "egemenliğin kayıtsız şartsız millete ait olduğu yönetim anlayışı"),
    ("Milliyetçilik", "ortak tarih, dil ve kültür bağıyla birleşen milletin bağımsızlığını ve birliğini esas alan anlayış"),
    ("Halkçılık", "toplumda hiçbir kişiye, aileye ya da sınıfa ayrıcalık tanınmamasını esas alan anlayış"),
    ("Devletçilik", "özel girişimin yetersiz kaldığı alanlarda devletin ekonomiye yön vermesi"),
    ("Laiklik", "din ve devlet işlerinin birbirinden ayrılması, devletin bütün inançlara eşit mesafede durması"),
    ("İnkılapçılık", "yapılan inkılapların korunması ve çağın gereklerine göre geliştirilmesi"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")}, sekil=False)

T(K, "kisi", "kişi", "8.1", 12, "Millî Mücadele Dönemi", "Millî Mücadele'nin önemli şahsiyetleri", ("ad", "gorev"), [
    ("Kâzım Karabekir", "Doğu Cephesi komutanı"), ("Ali Fuat Cebesoy", "Batı Cephesi'nin ilk komutanı"), ("İsmet İnönü", "Lozan Konferansı'ndaki Türk heyetinin başkanı"),
    ("Fevzi Çakmak", "Millî Mücadele döneminde Genelkurmay Başkanı"), ("Mehmet Akif Ersoy", "İstiklal Marşı'nın şairi"), ("Halide Edip Adıvar", "Sultanahmet mitinginin konuşmacısı"),
    ("Rauf Orbay", "Mondros Ateşkes Antlaşması'nı imzalayan Bahriye Nazırı"), ("Hasan Tahsin", "İzmir'in işgalinde düşmana ilk kurşunu atan gazeteci"),
    ("Şahin Bey", "Antep savunmasının kahramanı"), ("Sütçü İmam", "Maraş'ta Fransızlara karşı ilk kurşunu atan kişi"),
], {"gorev": ("tanınan rolü", "Tanınan rolü", "{ad}: {deger}.")}, sekil=False)

T(K, "cemiyet", "cemiyet", "8.1", 12, "Millî Mücadele'nin Hazırlık Dönemi", "Mondros sonrası kurulan cemiyetler", ("ad", "tur"), [
    ("Müdafaa-i Hukuk cemiyetleri", "millî (yararlı) cemiyet"), ("Redd-i İlhak Cemiyeti", "millî (yararlı) cemiyet"), ("Kilikyalılar Cemiyeti", "millî (yararlı) cemiyet"),
    ("Trakya Paşaeli Cemiyeti", "millî (yararlı) cemiyet"), ("Mavri Mira Cemiyeti", "azınlıkların kurduğu zararlı cemiyet"), ("Pontus Rum Cemiyeti", "azınlıkların kurduğu zararlı cemiyet"),
    ("Taşnak ve Hınçak cemiyetleri", "azınlıkların kurduğu zararlı cemiyet"), ("İngiliz Muhipler Cemiyeti", "manda yanlısı zararlı cemiyet"), ("Wilson Prensipleri Cemiyeti", "manda yanlısı zararlı cemiyet"),
], {"tur": ("niteliği", "Niteliği", "{ad}: {deger}.")}, sekil=False)
