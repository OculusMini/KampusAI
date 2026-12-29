"""Adım 10 (Çağdaş Türk ve Dünya Tarihi) — 120K için yazılmış yeni Maarif bilgi tabloları: 20. yüzyıl ideolojileri, bağımsızlığını
kazanan ülkeler, uzay ve bilim gelişmeleri, Soğuk Savaş'ta Türkiye, küreselleşme dönemi gelişmeleri."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("cagdas_tarih", "CAG")
K = KAYIT
U1, U2, U3 = "1. Ünite: 20. Yüzyılın İlk Yarısı", "2. Ünite: Soğuk Savaş Dönemi", "3. Ünite: Yumuşama ve Küreselleşme"

T(K, "ideoloji", "ideoloji", "CAG-K01", 12, U1, "20. yüzyıl ideolojileri", ("ad", "tanim"), [
    ("Komünizm", "üretim araçlarının ortak mülkiyetini ve sınıfsız toplumu savunan ideoloji"),
    ("Nazizm", "Almanya'da ırkçılık ve yayılmacılığa dayanan totaliter ideoloji"),
    ("Liberalizm", "bireysel özgürlükleri ve serbest piyasayı savunan ideoloji"),
    ("Kapitalizm", "özel mülkiyete ve kâr amaçlı serbest girişime dayanan ekonomik sistem"),
    ("Sosyalizm", "üretim ve dağıtımın toplum yararına düzenlenmesini savunan ideoloji"),
    ("Militarizm", "askerî gücü ve ordunun siyasetteki ağırlığını öne çıkaran anlayış"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "bagimsizlik", "ülke", "CAG-K03", 12, U3, "Sömürgecilikten kurtulan ülkeler", ("ad", "somurgeci", "yil"), [
    ("Hindistan", "İngiltere", "1947"), ("Pakistan", "İngiltere", "1947"), ("Endonezya", "Hollanda", "1945"),
    ("Libya", "İtalya (BM kararıyla)", "1951"), ("Tunus", "Fransa", "1956"), ("Fas", "Fransa", "1956"),
    ("Gana", "İngiltere", "1957"), ("Cezayir", "Fransa", "1962"), ("Kenya", "İngiltere", "1963"),
], {"somurgeci": ("bağımsızlığını kazandığı devlet", "Sömürgeci devlet", "{ad}: {deger}."), "yil": ("bağımsızlık yılı", "Bağımsızlık yılı", "{ad}: {deger}.")})

T(K, "uzay_bilim", "gelişme", "CAG-K02", 12, U2, "20. yüzyılda bilim ve uzay çalışmaları", ("ad", "aciklama"), [
    ("Sputnik 1", "1957'de SSCB'nin fırlattığı ilk yapay uydu"),
    ("Yuri Gagarin", "1961'de uzaya çıkan ilk insan"),
    ("Apollo 11", "1969'da Ay'a ilk insanlı inişi gerçekleştiren ABD görevi"),
    ("ARPANET", "1969'da kurulan ve internetin temelini oluşturan ağ"),
    ("Penisilin", "1928'de Alexander Fleming'in keşfettiği ilk antibiyotik"),
    ("DNA'nın yapısı", "1953'te Watson ve Crick'in çift sarmal modelini açıkladığı keşif"),
    ("Hubble Uzay Teleskobu", "1990'da yörüngeye yerleştirilen uzay teleskobu"),
], {"aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "turkiye_soguk", "gelişme", "CAG-K02", 12, U2, "Soğuk Savaş döneminde Türkiye", ("ad", "onem"), [
    ("Kore Savaşı'na asker gönderilmesi", "Türkiye'nin NATO'ya kabulünü kolaylaştırdı"),
    ("Balkan Paktı", "1953'te Yunanistan ve Yugoslavya ile kurulan savunma işbirliği"),
    ("Bağdat Paktı'na katılım", "Orta Doğu'da Sovyet yayılmasına karşı kurulan savunma örgütü"),
    ("Johnson Mektubu", "1964'te ABD'nin Kıbrıs'a müdahaleyi engellemek için gönderdiği mektup"),
    ("ABD silah ambargosu", "1974 Kıbrıs Barış Harekâtı sonrasında Türkiye'ye uygulanan yaptırım"),
    ("Kıbrıs Cumhuriyeti'nin kurulması", "1960'ta Türk ve Rum toplumlarının ortaklığıyla kurulan devlet"),
], {"onem": ("önemi", "Önemi", "{ad}: {deger}.")})

T(K, "kuresel_olay", "olay", "CAG-K03", 12, U3, "Soğuk Savaş sonrası ve küreselleşme döneminde gelişmeler", ("ad", "sonuc"), [
    ("Almanya'nın birleşmesi", "1990'da Doğu ve Batı Almanya tek devlet oldu"),
    ("SSCB'nin dağılması", "1991'de Soğuk Savaş sona erdi ve bağımsız Türk cumhuriyetleri kuruldu"),
    ("Bosna Savaşı", "1995 Dayton Antlaşması ile sona erdi"),
    ("11 Eylül saldırıları", "2001'den sonra küresel terörle mücadele dış politikaların merkezine yerleşti"),
    ("Avrupa Birliği'nin genişlemesi", "2004'te on yeni ülke AB'ye katıldı"),
    ("Arap Baharı", "2010'dan itibaren Kuzey Afrika ve Orta Doğu'da yönetim değişikliklerine yol açtı"),
], {"sonuc": ("sonucu", "Sonucu", "{ad}: {deger}.")})

T(K, "orgut_merkez", "uluslararası kuruluş", "CAG-K04", 12, U3, "Uluslararası kuruluşların merkezleri", ("ad", "merkez"), [
    ("Birleşmiş Milletler", "New York"), ("NATO", "Brüksel"), ("Avrupa Birliği", "Brüksel"), ("UNESCO", "Paris"),
    ("Dünya Sağlık Örgütü", "Cenevre"), ("Avrupa Konseyi", "Strazburg"), ("İslam İşbirliği Teşkilatı", "Cidde"),
    ("OECD", "Paris"), ("Dünya Bankası", "Washington"), ("Uluslararası Para Fonu (IMF)", "Washington"),
    ("Türk Devletleri Teşkilatı", "İstanbul"),
], {"merkez": ("merkezi", "Merkezi", "{ad}: {deger}.")})

T(K, "doktrin", "doktrin ya da plan", "CAG-K02", 12, U2, "Soğuk Savaş dönemi doktrin ve planları", ("ad", "amac"), [
    ("Truman Doktrini", "Türkiye ve Yunanistan'a Sovyet yayılmasına karşı askerî ve ekonomik yardım"),
    ("Marshall Planı", "savaşta yıkılan Avrupa ülkelerine ekonomik yardım"),
    ("Molotov Planı", "Doğu Bloku ülkelerine Sovyet ekonomik yardımı"),
    ("Eisenhower Doktrini", "Orta Doğu ülkelerini komünizme karşı desteklemek"),
    ("Brejnev Doktrini", "Doğu Bloku ülkelerine gerektiğinde askerî müdahale hakkı"),
    ("Nixon Doktrini", "ABD'nin müttefiklerinden kendi savunmalarını üstlenmelerini istemesi"),
], {"amac": ("amacı", "Amacı", "{ad}: {deger}.")})

T(K, "kadin_hak", "ülke", "CAG-K01", 12, U1, "Kadınlara seçme ve seçilme hakkı tanınması", ("ad", "yil"), [
    ("Yeni Zelanda", "1893 (seçme hakkı tanıyan ilk ülke)"), ("Finlandiya", "1906"), ("Amerika Birleşik Devletleri", "1920"),
    ("İngiltere", "1928 (erkeklerle eşit koşullarda)"), ("Türkiye", "1934 (milletvekili seçme ve seçilme)"), ("Fransa", "1944"),
    ("İsviçre", "1971 (federal düzeyde)"),
], {"yil": ("kadınlara seçme hakkının tanındığı yıl", "Kadınlara seçme hakkının tanındığı yıl", "{ad}: {deger}.")})

T(K, "turk_cumhuriyet", "Türk cumhuriyeti", "CAG-K03", 12, U3, "SSCB'nin dağılmasıyla bağımsızlığını kazanan Türk cumhuriyetleri", ("ad", "baskent"), [
    ("Azerbaycan", "Bakü"), ("Kazakistan", "Astana"), ("Kırgızistan", "Bişkek"), ("Özbekistan", "Taşkent"), ("Türkmenistan", "Aşkabat"),
], {"baskent": ("başkenti", "Başkenti", "{ad}: {deger}.")})

T(K, "ii_ds_konferans", "konferans ya da görüşme", "CAG-K01", 12, U1, "II. Dünya Savaşı sırasındaki konferanslar", ("ad", "konu"), [
    ("Atlantik Bildirisi", "1941'de ABD ve İngiltere'nin savaş sonrası dünya düzenine dair ilkeleri"),
    ("Adana Görüşmesi", "1943'te Churchill ile İnönü'nün Türkiye'nin savaşa girmesini görüşmesi"),
    ("Tahran Konferansı", "1943'te Roosevelt, Churchill ve Stalin'in ikinci cephe açılmasını görüşmesi"),
    ("Kahire Konferansı", "1943'te Türkiye'nin savaşa katılması ve Uzak Doğu meselelerinin görüşülmesi"),
    ("Potsdam Konferansı", "1945'te yenilen Almanya'nın yönetimi ve paylaşımı"),
    ("San Francisco Konferansı", "1945'te Birleşmiş Milletler Antlaşması'nın imzalanması"),
], {"konu": ("konusu", "Konusu", "{ad}: {deger}.")})
