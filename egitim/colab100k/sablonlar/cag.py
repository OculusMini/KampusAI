"""Adım 10 — Çağdaş Türk ve Dünya Tarihi: doğrulanmış olay, kuruluş, lider ve kavram tabloları + kronoloji aileleri."""
from kayit import Kayit
from .tablo import T
from .kronoloji import kronoloji_ailesi

KAYIT = Kayit("cagdas_tarih", "CAG")
K = KAYIT

D1 = [("I. Dünya Savaşı'nın başlaması", 1914), ("Rusya'da Bolşevik Devrimi", 1917), ("Versay Antlaşması", 1919), ("Milletler Cemiyeti'nin kurulması", 1920),
      ("Dünya Ekonomik Buhranı'nın başlaması", 1929), ("Hitler'in Almanya'da iktidara gelmesi", 1933), ("Balkan Antantı", 1934), ("Montrö Boğazlar Sözleşmesi", 1936),
      ("Sadabat Paktı", 1937)]
D2 = [("Almanya'nın Polonya'yı işgal etmesi", 1939), ("Japonya'nın Pearl Harbor'a saldırması", 1941), ("Almanya'nın SSCB'ye saldırması", 1941),
      ("Normandiya çıkarması", 1944), ("Yalta Konferansı", 1945), ("Hiroşima'ya atom bombası atılması", 1945), ("Birleşmiş Milletler'in kurulması", 1945)]
D3 = [("Truman Doktrini", 1947), ("Marshall Planı", 1947), ("Hindistan'ın bağımsızlığı", 1947), ("İsrail Devleti'nin kurulması", 1948), ("NATO'nun kurulması", 1949),
      ("Çin Halk Cumhuriyeti'nin kurulması", 1949), ("Kore Savaşı'nın başlaması", 1950), ("Türkiye'nin NATO'ya girmesi", 1952), ("Varşova Paktı'nın kurulması", 1955),
      ("Bandung Konferansı", 1955), ("Süveyş Krizi", 1956), ("Roma Antlaşması (AET'nin kuruluşu)", 1957), ("Sputnik'in uzaya fırlatılması", 1957),
      ("Berlin Duvarı'nın yapılması", 1961), ("Küba Füze Krizi", 1962), ("Türkiye ile AET arasında Ankara Antlaşması", 1963), ("Ay'a ilk insanın ayak basması", 1969)]
D4 = [("Kıbrıs Barış Harekâtı", 1974), ("Helsinki Nihai Senedi", 1975), ("Vietnam Savaşı'nın sona ermesi", 1975), ("İran İslam Devrimi", 1979),
      ("SSCB'nin Afganistan'ı işgal etmesi", 1979), ("Kuzey Kıbrıs Türk Cumhuriyeti'nin kurulması", 1983), ("Çernobil nükleer kazası", 1986), ("Berlin Duvarı'nın yıkılması", 1989),
      ("Almanya'nın yeniden birleşmesi", 1990), ("SSCB'nin dağılması", 1991), ("Maastricht Antlaşması", 1992), ("Türkiye ile AB arasında Gümrük Birliği'nin yürürlüğe girmesi", 1996),
      ("Türkiye'nin AB'ye aday ülke ilan edilmesi (Helsinki Zirvesi)", 1999), ("ABD'de 11 Eylül saldırıları", 2001)]


def yil_tablosu(ad, unite, kazanim, olaylar):
    T(K, ad, "olay", "12.1", 12, unite, kazanim, ("ad", "yil"), [(o, str(y)) for o, y in olaylar],
      {"yil": ("gerçekleştiği yıl", "Gerçekleştiği yıl", "{ad} şu yılda gerçekleşmiştir: {deger}.")}, sekil=False)


yil_tablosu("olay_1914_1939", "İki Savaş Arasındaki Dönem", "1914–1939 arası önemli gelişmeler", D1)
yil_tablosu("olay_ii_ds", "II. Dünya Savaşı", "II. Dünya Savaşı'nın önemli olayları", D2)
yil_tablosu("olay_soguk", "Soğuk Savaş Dönemi", "Soğuk Savaş döneminin önemli olayları", D3)
yil_tablosu("olay_yumusama", "Yumuşama Dönemi ve Sonrası", "1970'lerden 2000'lere önemli olaylar", D4)

kronoloji_ailesi(K, "cag_kronoloji", "12.1", 12, "20. Yüzyıl ve Sonrası", "Olayların kronolojik sıralanması",
                 [(o, (y, 0, 0), str(y)) for o, y in D1 + D2 + D3 + D4], sekil_formlar=True)

T(K, "kurulus", "uluslararası kuruluş", "12.2", 12, "Soğuk Savaş Dönemi", "Uluslararası kuruluşlar ve amaçları", ("ad", "amac", "yil"), [
    ("Milletler Cemiyeti", "I. Dünya Savaşı'ndan sonra barışı korumak amacıyla kurulan örgüt", "1920"),
    ("Birleşmiş Milletler", "uluslararası barış ve güvenliği korumak amacıyla kurulan örgüt", "1945"),
    ("NATO", "Batı Bloku ülkelerinin ortak savunma örgütü", "1949"),
    ("Avrupa Konseyi", "Avrupa'da insan hakları ve demokrasiyi korumayı amaçlayan örgüt", "1949"),
    ("Varşova Paktı", "Doğu Bloku ülkelerinin askerî örgütü", "1955"),
    ("Bağdat Paktı (CENTO)", "Orta Doğu'da Sovyet yayılmacılığına karşı kurulan savunma örgütü", "1955"),
    ("Avrupa Ekonomik Topluluğu", "Avrupa ülkeleri arasında ortak pazar oluşturmayı amaçlayan topluluk", "1957"),
    ("OECD", "üye ülkelerin ekonomik kalkınması ve iş birliği için kurulan örgüt", "1961"),
    ("İslam İşbirliği Teşkilatı", "İslam ülkeleri arasında iş birliği amacıyla kurulan örgüt", "1969"),
    ("Balkan Antantı", "Balkan devletlerinin sınırlarını korumak için kurduğu ittifak", "1934"),
    ("Sadabat Paktı", "Türkiye, İran, Irak ve Afganistan arasında imzalanan saldırmazlık paktı", "1937"),
], {"amac": ("amacı", "Amacı", "{ad}: {deger}."), "yil": ("kuruluş yılı", "Kuruluş yılı", "{ad} şu yılda kurulmuştur: {deger}.")}, sekil=True, capraz=True)

T(K, "lider", "lider", "12.2", 12, "20. Yüzyıl Dünyası", "20. yüzyılın önemli liderleri", ("ad", "rol", "ulke"), [
    ("Mao Zedong", "Çin Halk Cumhuriyeti'nin kurucu lideri", "Çin"), ("Josef Stalin", "II. Dünya Savaşı'nda SSCB'nin lideri", "SSCB"),
    ("Winston Churchill", "II. Dünya Savaşı'nda İngiltere başbakanı", "İngiltere"), ("Franklin D. Roosevelt", "II. Dünya Savaşı'nın büyük bölümünde ABD başkanı", "ABD"),
    ("Adolf Hitler", "Nazi Almanyası'nın lideri", "Almanya"), ("Benito Mussolini", "Faşist İtalya'nın lideri", "İtalya"),
    ("Mahatma Gandhi", "Hindistan'ın şiddet karşıtı bağımsızlık önderi", "Hindistan"), ("Mihail Gorbaçov", "glasnost ve perestroyka politikalarını başlatan SSCB lideri", "SSCB"),
    ("John F. Kennedy", "Küba Füze Krizi sırasında ABD başkanı", "ABD"), ("Nikita Kruşçev", "Küba Füze Krizi sırasında SSCB lideri", "SSCB"),
    ("Cemal Abdünnasır", "Süveyş Kanalı'nı millîleştiren Mısır lideri", "Mısır"), ("Fidel Castro", "Küba Devrimi'nin lideri", "Küba"),
    ("Josip Broz Tito", "Bağlantısızlar Hareketi'nin öncülerinden Yugoslavya lideri", "Yugoslavya"), ("Harry S. Truman", "Truman Doktrini'ni ilan eden ABD başkanı", "ABD"),
    ("Nelson Mandela", "Güney Afrika'da ırk ayrımcılığına karşı mücadele eden lider", "Güney Afrika"), ("Charles de Gaulle", "Fransa'da V. Cumhuriyet'in kurucusu", "Fransa"),
], {"rol": ("tanınan rolü", "Tanınan rolü", "{ad}: {deger}."), "ulke": ("ülkesi", "Ülkesi", "{ad} şu ülkenin lideridir: {deger}.")}, sekil=False, capraz=True)

T(K, "kavram", "kavram", "12.2", 12, "20. Yüzyıl Dünyası", "Çağdaş tarihin temel kavramları", ("ad", "tanim"), [
    ("Soğuk Savaş", "ABD ve SSCB önderliğindeki blokların doğrudan savaşmadan sürdürdüğü rekabet"),
    ("Detant (yumuşama)", "Soğuk Savaş'ta iki blok arasındaki gerginliğin azaldığı dönem"),
    ("Demir Perde", "Doğu Bloku'nu Batı'dan ayıran siyasi ve ideolojik sınırı anlatan kavram"),
    ("Apartheid", "Güney Afrika'da uygulanan ırk ayrımcılığı politikası"),
    ("Glasnost", "SSCB'de açıklık ve şeffaflık politikası"), ("Perestroyka", "SSCB'de ekonomik ve siyasi yeniden yapılanma politikası"),
    ("Faşizm", "Mussolini'nin İtalya'da uyguladığı aşırı milliyetçi, tek parti diktatörlüğü"),
    ("Bağlantısızlar Hareketi", "iki bloktan da uzak durmayı amaçlayan ülkelerin oluşturduğu hareket"),
    ("Mihver devletleri", "II. Dünya Savaşı'nda Almanya, İtalya ve Japonya'nın oluşturduğu blok"),
    ("Sömürgecilik", "güçlü devletlerin başka toplumların topraklarını ve kaynaklarını denetim altına alması"),
    ("Küreselleşme", "ekonomik, kültürel ve teknolojik ilişkilerin dünya ölçeğinde yoğunlaşması"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")}, sekil=False)

T(K, "blok", "ülke", "12.2", 12, "Soğuk Savaş Dönemi", "II. Dünya Savaşı ve Soğuk Savaş'ta bloklar", ("ad", "ii_ds", "soguk"), [
    ("Almanya", "Mihver devletleri", None), ("İtalya", "Mihver devletleri", None), ("Japonya", "Mihver devletleri", None), ("İngiltere", "Müttefik devletler", "Batı Bloku"),
    ("ABD", "Müttefik devletler", "Batı Bloku"), ("SSCB", "Müttefik devletler", "Doğu Bloku"), ("Fransa", "Müttefik devletler", "Batı Bloku"),
    ("Polonya", None, "Doğu Bloku"), ("Macaristan", None, "Doğu Bloku"), ("Bulgaristan", None, "Doğu Bloku"), ("Doğu Almanya", None, "Doğu Bloku"),
    ("Batı Almanya", None, "Batı Bloku"), ("Türkiye", None, "Batı Bloku"), ("Yunanistan", None, "Batı Bloku"),
], {"ii_ds": ("II. Dünya Savaşı'ndaki bloğu", "II. Dünya Savaşı'ndaki bloğu", "{ad}: {deger}."), "soguk": ("Soğuk Savaş'taki bloğu", "Soğuk Savaş'taki bloğu", "{ad}: {deger}.")},
  sekil=False)

T(K, "antlasma", "antlaşma veya konferans", "12.1", 12, "20. Yüzyıl Dünyası", "Önemli antlaşmalar ve konferanslar", ("ad", "sonuc"), [
    ("Versay Antlaşması", "I. Dünya Savaşı'ndan sonra Almanya'ya ağır şartlar getiren antlaşma"),
    ("Kellogg-Briand Paktı", "savaşı dış politika aracı olarak reddeden uluslararası pakt"),
    ("Yalta Konferansı", "II. Dünya Savaşı sonrası düzenin büyük devletlerce konuşulduğu konferans"),
    ("Montrö Boğazlar Sözleşmesi", "Türk Boğazlarının yönetiminin Türkiye'ye bırakıldığı sözleşme"),
    ("Roma Antlaşması", "Avrupa Ekonomik Topluluğu'nu kuran antlaşma"),
    ("Helsinki Nihai Senedi", "Avrupa'da güvenlik ve iş birliğini düzenleyen belge"),
    ("Camp David Antlaşması", "Mısır ile İsrail arasında barış sağlayan antlaşma"),
    ("Maastricht Antlaşması", "Avrupa Birliği'nin kurulmasını sağlayan antlaşma"),
], {"sonuc": ("önemi", "Önemi", "{ad}: {deger}.")}, sekil=False)

T(K, "savas", "savaş veya kriz", "12.2", 12, "Soğuk Savaş Dönemi", "Soğuk Savaş ve sonrasındaki savaş ve krizler", ("ad", "oz"), [
    ("Kore Savaşı", "Türkiye'nin Birleşmiş Milletler kuvvetleri içinde asker gönderdiği savaş"),
    ("Süveyş Krizi", "İngiltere, Fransa ve İsrail'in Mısır'a müdahalesiyle başlayan kriz"),
    ("Küba Füze Krizi", "ABD ile SSCB'yi nükleer savaşın eşiğine getiren kriz"),
    ("Vietnam Savaşı", "ABD'nin uzun süre savaşıp sonunda çekildiği Güneydoğu Asya savaşı"),
    ("İran-Irak Savaşı", "1980–1988 yılları arasında iki komşu ülke arasında süren savaş"),
    ("Körfez Savaşı", "Irak'ın Kuveyt'i işgal etmesinin ardından çıkan savaş"),
    ("SSCB'nin Afganistan işgali", "SSCB'nin 1979'da başlattığı ve 1989'da sona erdirdiği askerî müdahale"),
], {"oz": ("özelliği", "Özelliği", "{ad}: {deger}.")}, sekil=False)
