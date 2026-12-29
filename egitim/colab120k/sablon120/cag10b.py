"""Adım 10 (Çağdaş Türk ve Dünya Tarihi) — 23.12 eki: plandaki 11.000 soruyu tamamlamak için yazılmış yeni Maarif bilgi tabloları.
Soğuk Savaş ve sonrasındaki bölgesel örgütler, devrimler ve liderleri, Türkiye–Avrupa ilişkilerinin aşamaları, BM'ye bağlı kuruluşlar ve
insan hakları belgeleri. Mevcut Çağdaş Tarih tablolarındaki satırlar tekrar edilmez; her özellik değeri tablo içinde benzersizdir."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("cagdas_tarih", "CAG")
K = KAYIT
U1, U2, U3 = "1. Ünite: 20. Yüzyıl Başlarında Dünya", "2. Ünite: Soğuk Savaş Dönemi", "3. Ünite: Yumuşama Dönemi ve Sonrası"

T(K, "bolgesel_orgut", "örgüt", "CAG-K04", 12, U2, "Soğuk Savaş döneminde kurulan bölgesel örgütler", ("ad", "amac", "yil"), [
    ("Arap Birliği", "Arap ülkeleri arasında siyasi ve ekonomik iş birliği", "1945"),
    ("COMECON", "SSCB önderliğinde Doğu Bloku ülkelerinin ekonomik iş birliği", "1949"),
    ("ANZUS", "ABD, Avustralya ve Yeni Zelanda arasında güvenlik iş birliği", "1951"),
    ("SEATO", "Güneydoğu Asya'da komünizmin yayılmasını önlemek", "1954"),
    ("OPEC", "petrol ihraç eden ülkelerin petrol politikalarını uyumlu hâle getirmek", "1960"),
    ("Afrika Birliği Örgütü", "Afrika ülkelerinin birliği ve sömürgeciliğin sona erdirilmesi", "1963"),
], {"amac": ("kuruluş amacı", "Kuruluş amacı", "{ad}: {deger}."), "yil": ("kuruluş yılı", "Kuruluş yılı", "{ad}: {deger}.")}, capraz=True)

T(K, "devrim_lider", "devrim", "CAG-K02", 12, U2, "20. yüzyılda devrimler ve önderleri", ("ad", "lider", "yil"), [
    ("Mısır'da monarşinin yıkılması", "Hür Subaylar ve Cemal Abdünnasır", "1952"),
    ("Küba Devrimi", "Fidel Castro", "1959"),
    ("Çin'de komünist yönetimin kurulması", "Mao Zedong", "1949"),
    ("İran İslam Devrimi", "Ayetullah Humeyni", "1979"),
    ("Çekoslovakya'da Kadife Devrim", "Václav Havel", "1989"),
], {"lider": ("önderi", "Önderi", "{ad}: {deger}."), "yil": ("gerçekleştiği yıl", "Yılı", "{ad}: {deger}.")}, capraz=True)

T(K, "turkiye_avrupa", "aşama", "CAG-K03", 12, U3, "Türkiye ile Avrupa Birliği arasındaki ilişkilerin aşamaları", ("ad", "yil"), [
    ("Türkiye–AET Ortaklık Antlaşması'nın (Ankara Antlaşması) imzalanması", "1963"),
    ("Katma Protokol'ün imzalanması", "1970"),
    ("Türkiye'nin tam üyelik için başvurması", "1987"),
    ("Gümrük Birliği'nin yürürlüğe girmesi", "1996"),
    ("Türkiye'nin Helsinki Zirvesi'nde aday ülke kabul edilmesi", "1999"),
    ("Tam üyelik müzakerelerinin başlaması", "2005"),
], {"yil": ("gerçekleştiği yıl", "Yılı", "{ad}: {deger}.")})

T(K, "bm_kurum", "kuruluş", "CAG-K04", 12, U3, "Birleşmiş Milletlere bağlı kuruluşlar ve çalışma alanları", ("ad", "alan"), [
    ("UNICEF", "çocukların sağlığı, eğitimi ve haklarının korunması"),
    ("FAO", "gıda ve tarım alanında açlıkla mücadele"),
    ("ILO", "çalışma hayatı ve işçi hakları"),
    ("UNHCR", "mültecilerin korunması ve onlara yardım"),
    ("IAEA", "nükleer enerjinin barışçıl amaçlarla kullanılması"),
    ("UNEP", "çevrenin korunması"),
], {"alan": ("çalışma alanı", "Çalışma alanı", "{ad}: {deger}.")})

T(K, "hak_belge", "belge", "CAG-K04", 12, U3, "İnsan hakları alanındaki uluslararası belgeler", ("ad", "yil"), [
    ("İnsan Hakları Evrensel Beyannamesi", "1948"),
    ("Cenevre Sözleşmeleri (savaş hukuku)", "1949"),
    ("Avrupa İnsan Hakları Sözleşmesi", "1950"),
    ("Kadınlara Karşı Her Türlü Ayrımcılığın Önlenmesi Sözleşmesi (CEDAW)", "1979"),
    ("Çocuk Hakları Sözleşmesi", "1989"),
], {"yil": ("kabul edildiği yıl", "Kabul yılı", "{ad}: {deger}.")})

T(K, "ab_kurum", "kurum", "CAG-K04", 12, U3, "Avrupa Birliği'nin kurumları", ("ad", "gorev"), [
    ("Avrupa Komisyonu", "AB'nin yürütme organı olarak politikaları önerir ve uygular"),
    ("Avrupa Parlamentosu", "üye ülke vatandaşlarınca doğrudan seçilen yasama organı"),
    ("Avrupa Birliği Konseyi", "üye ülkelerin bakanlarından oluşan karar organı"),
    ("Avrupa Birliği Adalet Divanı", "AB hukukunun yorumlanmasını ve uygulanmasını denetleyen yargı organı"),
    ("Avrupa Merkez Bankası", "euronun para politikasını yöneten banka"),
], {"gorev": ("görevi", "Görevi", "{ad}: {deger}.")})

T(K, "kuresel_antlasma", "antlaşma ya da protokol", "CAG-K03", 12, U3, "Küresel sorunlara yönelik uluslararası antlaşmalar", ("ad", "amac", "yil"), [
    ("Nükleer Silahların Yayılmasını Önleme Antlaşması", "nükleer silahların yayılmasının önlenmesi", "1968"),
    ("Montreal Protokolü", "ozon tabakasını incelten maddelerin kullanımının azaltılması", "1987"),
    ("Rio Zirvesi (BM Çevre ve Kalkınma Konferansı)", "çevreyi koruyarak sürdürülebilir kalkınmanın sağlanması", "1992"),
    ("Kyoto Protokolü", "sanayileşmiş ülkelerin sera gazı salımlarının azaltılması", "1997"),
    ("Paris İklim Anlaşması", "küresel sıcaklık artışının sınırlandırılması", "2015"),
], {"amac": ("amacı", "Amacı", "{ad}: {deger}."), "yil": ("imzalandığı ya da kabul edildiği yıl", "Yılı", "{ad}: {deger}.")}, capraz=True)

T(K, "bagimsizlik2", "ülke", "CAG-K03", 12, U3, "Sömürge yönetiminden bağımsızlığını kazanan diğer ülkeler", ("ad", "somurgeci", "yil"), [
    ("Filipinler", "Amerika Birleşik Devletleri", "1946"),
    ("Myanmar (Burma)", "İngiltere", "1948"),
    ("Kongo", "Belçika", "1960"),
    ("Mozambik", "Portekiz", "1975"),
    ("Cibuti", "Fransa", "1977"),
], {"somurgeci": ("bağımsızlığını kazandığı devlet", "Sömürgeci devlet", "{ad}: {deger}."), "yil": ("bağımsızlık yılı", "Bağımsızlık yılı", "{ad}: {deger}.")}, capraz=True)

T(K, "ortadogu", "gelişme", "CAG-K02", 12, U2, "Orta Doğu'da önemli gelişmeler", ("ad", "sonuc", "yil"), [
    ("İsrail Devleti'nin ilanı", "Filistin topraklarında İsrail devletinin kurulması", "1948"),
    ("Altı Gün Savaşı", "İsrail'in Sina, Gazze, Batı Şeria ve Golan'ı ele geçirmesi", "1967"),
    ("Yom Kippur (Ekim) Savaşı", "Mısır ve Suriye'nin İsrail'e saldırısı ve ardından yaşanan petrol krizi", "1973"),
    ("Lübnan İç Savaşı'nın başlaması", "dinî ve siyasi gruplar arasında uzun süre devam eden iç savaş", "1975"),
    ("Oslo Antlaşması", "İsrail ile Filistin Kurtuluş Örgütü'nün birbirini tanıması", "1993"),
], {"sonuc": ("sonucu", "Sonucu", "{ad}: {deger}."), "yil": ("gerçekleştiği yıl", "Yılı", "{ad}: {deger}.")}, capraz=True)
