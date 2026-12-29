"""Biyoloji — Maarif uyumlu müfredat haritası (4 ünite · 25 öğrenme çıktısı), aile eşlemesi ve el ile yazılmış kanonik bilgiler.

Maarif biyoloji temaları: 9. sınıf Yaşam, Organizasyon · 10. sınıf Enerji, Ekoloji · 11. sınıf Tepki, Homeostazi · 12. sınıf Üreme, Gen
(veri/uzman/maarif/maarif_temalar.json). Öğrenme çıktısı kodları (BIY-Bxx) bu veri setinin iç kodlarıdır.
Aileler: 100K'da doğrulanmış biyoloji aileleri (colab100k/sablonlar/biyo*.py) + Adım 5'te yazılan tablolar (sablon120/bio5.py).
"""

UNITELER = {
    1: dict(ad="1. Ünite: Yaşam ve Organizasyon", maarif_tema="Yaşam; Organizasyon", siniflar=[9]),
    2: dict(ad="2. Ünite: Enerji ve Ekoloji", maarif_tema="Enerji; Ekoloji", siniflar=[10, 12]),
    3: dict(ad="3. Ünite: Tepki ve Homeostazi", maarif_tema="Tepki; Homeostazi", siniflar=[11]),
    4: dict(ad="4. Ünite: Üreme ve Gen", maarif_tema="Üreme; Gen", siniflar=[10, 11, 12]),
}

KAZANIMLAR = {
    "BIY-B01": (1, "Bilimsel yöntemi, biyolojinin gelişimini ve mikroskobu kullanmayı açıklar.", [9], "maarif", "05"),
    "BIY-B02": (1, "Karbonhidrat, lipit ve proteinlerin yapı ve görevlerini açıklar.", [9], "maarif", "05"),
    "BIY-B03": (1, "Enzimlerin çalışmasını ve etki eden etmenleri yorumlar.", [9], "maarif", "05"),
    "BIY-B04": (1, "Vitamin ve minerallerin canlılar için önemini açıklar.", [9], "maarif", "05"),
    "BIY-B05": (1, "Hücrenin yapısını ve organellerin görevlerini açıklar.", [9], "maarif", "05"),
    "BIY-B06": (1, "Hücre zarından madde geçişini ve osmozu yorumlar.", [9], "maarif", "05"),
    "BIY-B07": (1, "Canlıları âlemlere göre sınıflandırır ve âlemlerin özelliklerini açıklar.", [9], "maarif", "05"),
    "BIY-B08": (1, "Hayvanlar âlemindeki grupları ve özelliklerini açıklar.", [9], "maarif", "05"),
    "BIY-B09": (2, "Fotosentez, kemosentez, hücresel solunum ve fermantasyonu karşılaştırır.", [10, 12], "maarif", "05"),
    "BIY-B10": (2, "Ekosistemin bileşenlerini ve enerji akışını açıklar.", [10], "maarif", "05"),
    "BIY-B11": (2, "Popülasyon ve komünite kavramlarını kullanır.", [10], "maarif", "05"),
    "BIY-B12": (2, "Türler arası ilişkileri, madde döngülerini ve adaptasyonu açıklar.", [10, 12], "maarif", "05"),
    "BIY-B13": (2, "Çevre sorunlarını ve sürdürülebilirliği biyolojik açıdan değerlendirir.", [10], "maarif", "05"),
    "BIY-B14": (3, "Sinir sisteminin ve duyu organlarının yapı ve görevlerini açıklar.", [11], "maarif", "05"),
    "BIY-B15": (3, "Endokrin bezleri ve hormonların görevlerini açıklar.", [11], "maarif", "05"),
    "BIY-B16": (3, "Destek ve hareket sisteminin yapısını açıklar.", [11], "maarif", "05"),
    "BIY-B17": (3, "Sindirim sisteminin yapısını ve kimyasal sindirimi açıklar.", [11], "maarif", "05"),
    "BIY-B18": (3, "Kalp, damarlar, kan ve dolaşımı açıklar.", [11], "maarif", "05"),
    "BIY-B19": (3, "Bağışıklık sisteminin vücudu savunmasını açıklar.", [11], "maarif", "05"),
    "BIY-B20": (3, "Solunum ve boşaltım sistemlerinin homeostazideki rolünü açıklar.", [11], "maarif", "05"),
    "BIY-B21": (4, "Hücre bölünmelerini ve eşeysiz üremeyi açıklar.", [10], "maarif", "05"),
    "BIY-B22": (4, "Kalıtımın genel ilkelerini kullanır.", [10, 12], "maarif", "05"),
    "BIY-B23": (4, "DNA'nın yapısını, protein sentezini ve biyoteknolojiyi açıklar.", [12], "maarif", "05"),
    "BIY-B24": (4, "İnsanda üreme sistemini ve embriyonik gelişimi açıklar.", [11], "maarif", "05"),
    "BIY-B25": (4, "Bitkilerin yapısını, büyümesini, taşımasını ve üremesini açıklar.", [12], "maarif_gecis", "05"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "bilim_insani": "BIY-B01", "biyoloji_yontem": "BIY-B01", "mikroskop": "BIY-B01",
    "biyomolekul": "BIY-B02", "enzim_grafik": "BIY-B03", "vitamin": "BIY-B04", "mineral": "BIY-B04",
    "organel": "BIY-B05", "doku": "BIY-B05", "madde_gecisi": "BIY-B06", "osmoz": "BIY-B06",
    "alem": "BIY-B07", "alem_oz": "BIY-B07", "hayvan_sinif": "BIY-B08", "hayvan_sinif_oz": "BIY-B08",
    "enerji_denklem": "BIY-B09", "enerji_evre": "BIY-B09",
    "enerji_akisi": "BIY-B10", "ekoloji_kavram": "BIY-B10",
    "populasyon": "BIY-B11", "tur_iliski": "BIY-B12", "evrim_kavram": "BIY-B12",
    "sinir_yapi": "BIY-B14", "duyu_yapi": "BIY-B14", "hormon": "BIY-B15", "destek_hareket": "BIY-B16",
    "sindirim_enzim": "BIY-B17", "sindirim_organ": "BIY-B17",
    "kalp_damar": "BIY-B18", "kan_dolasim": "BIY-B18", "kan_nakli": "BIY-B18", "debi": "BIY-B18",
    "bagisiklik": "BIY-B19", "solunum_yapi": "BIY-B20", "bosaltim_yapi": "BIY-B20",
    "bolunme": "BIY-B21", "bolunme_evre": "BIY-B21", "eseysiz": "BIY-B21",
    "kalitim": "BIY-B22", "genetik_kavram": "BIY-B22", "kalitsal_hastalik": "BIY-B22",
    "dna": "BIY-B23", "protein_sentezi": "BIY-B23", "molekuler": "BIY-B23", "biyoteknoloji": "BIY-B23",
    "insan_ureme": "BIY-B24", "embriyo": "BIY-B24",
    "bitki_doku": "BIY-B25", "bitki_hormon": "BIY-B25", "cicek": "BIY-B25", "bitki_tasima": "BIY-B25", "bitki_hareket": "BIY-B25",
    # Adım 5'te yazılan tablolar (sablon120/bio5.py)
    "populasyon_kavram": "BIY-B11", "komunite_kavram": "BIY-B11", "madde_dongusu": "BIY-B12", "cevre_sorun": "BIY-B13",
    "biyocesitlilik": "BIY-B13", "sinir_hucre": "BIY-B14", "beyin_bolum": "BIY-B14", "iskelet_kemik": "BIY-B16",
    "kas_doku": "BIY-B16", "bagisiklik_hucre": "BIY-B19", "bagisiklik_tur": "BIY-B19", "bosaltim_organ": "BIY-B20",
    "solunum_olay": "BIY-B20", "kemosentez_canli": "BIY-B09", "hucre_dongusu": "BIY-B21", "ureme_tur": "BIY-B21",
    "sindirim_hormon": "BIY-B17", "kan_hucre": "BIY-B18", "enzim_kavram": "BIY-B03", "enzim_etmen": "BIY-B03",
}

BECERI_AILELER = {"mikroskop", "enzim_grafik", "osmoz", "enerji_akisi", "populasyon", "debi", "kalitim", "dna", "protein_sentezi",
                  "bolunme", "kan_nakli", "enerji_denklem", "biyoloji_yontem", "cevre_sorun", "kalitsal_hastalik", "madde_gecisi",
                  "komunite_kavram", "bagisiklik_tur", "tur_iliski", "enzim_etmen"}

BILGI_HAVUZU = {}
HATA = {}

# (aile, kategori, anahtar, bilgi, açıklama, anahtar kelimeler) — el ile yazılmış temel ilkeler
BILGILER = [
    ("biyoloji_yontem", "ilke", "bilimsel yöntem", "Bilimsel yöntem; gözlem, problemin belirlenmesi, hipotez kurma, kontrollü deney, verilerin analizi ve sonuç çıkarma basamaklarından oluşur.", "Deneyde yalnızca bağımsız değişken değiştirilir; diğer etmenler sabit tutulur.", ["hipotez", "deney"]),
    ("mikroskop", "formül", "mikroskopta büyütme", "Işık mikroskobunda toplam büyütme, oküler merceğin büyütmesi ile objektif merceğin büyütmesinin çarpımıdır.", "Örneğin 10x oküler ve 40x objektif ile toplam büyütme 400 kattır.", ["büyütme", "oküler", "objektif"]),
    ("enzim_grafik", "ilke", "enzim etkinliği", "Enzimler protein yapılı biyolojik katalizörlerdir; en yüksek etkinliği optimum sıcaklık ve pH'ta gösterirler. Substrat derişimi arttıkça tepkime hızı, tüm enzimler doyana kadar artar.", "Yüksek sıcaklık enzimin yapısını bozar (denatürasyon).", ["enzim", "optimum", "substrat"]),
    ("osmoz", "ilke", "osmoz", "Osmoz, suyun seçici geçirgen zardan az yoğun (hipotonik) ortamdan çok yoğun (hipertonik) ortama geçişidir.", "Hipertonik ortamdaki bitki hücresinde plazmoliz, hipotonik ortamda turgor görülür.", ["osmoz", "hipertonik", "hipotonik"]),
    ("enerji_akisi", "ilke", "enerji akışı", "Besin zincirinde bir beslenme basamağından sonrakine enerjinin yaklaşık %10'u aktarılır; kalanı solunumla ısı olarak kaybedilir veya kullanılmaz.", "Bu nedenle besin zincirleri genellikle 4–5 basamaktan uzun olmaz.", ["enerji", "basamak", "%10"]),
    ("populasyon", "formül", "popülasyon yoğunluğu", "Popülasyon yoğunluğu, birey sayısının yaşanılan alana (ya da hacme) bölümüdür.", "Doğum ve göçle gelme popülasyonu artırır; ölüm ve göçle gitme azaltır.", ["yoğunluk", "birey"]),
    ("debi", "formül", "kalp debisi", "Kalp debisi, bir dakikada sol karıncıktan pompalanan kan miktarıdır: atım hacmi ile kalp atım sayısının çarpımı.", "Örneğin 70 mL atım hacmi ve dakikada 72 atımda debi 5040 mL/dk olur.", ["debi", "atım hacmi"]),
    ("kalitim", "ilke", "Mendel'in ayrılma ilkesi", "Gamet oluşumunda her karakter için alel çiftindeki genler birbirinden ayrılır ve her gamete bir alel geçer; bağımsız genler gametlere birbirinden bağımsız dağılır.", "Heterozigot gen sayısı n olan bir birey $2^n$ çeşit gamet oluşturur.", ["alel", "gamet", "heterozigot"]),
    ("dna", "ilke", "Chargaff kuralı", "Çift zincirli DNA'da adenin sayısı timine, guanin sayısı sitozine eşittir; adenin ile timin arasında iki, guanin ile sitozin arasında üç hidrojen bağı bulunur.", "Bu nedenle pürin bazları toplamı pirimidin bazları toplamına eşittir.", ["adenin", "guanin", "hidrojen bağı"]),
    ("protein_sentezi", "ilke", "genetik şifre", "mRNA'daki ardışık üç nükleotit bir kodonu oluşturur ve bir amino asidi şifreler; başlama kodonu AUG'dur, UAA, UAG ve UGA durdurma kodonlarıdır.", "Durdurma kodonları amino asit şifrelemez.", ["kodon", "mrna", "amino asit"]),
    ("bolunme", "ilke", "mitoz ve mayoz", "Mitozla bir hücreden kromozom sayısı aynı olan iki hücre oluşur; mayozla bir hücreden kromozom sayısı yarıya inmiş dört hücre oluşur.", "Mayozda krossing-over ve homologların rastgele ayrılması kalıtsal çeşitliliği artırır.", ["mitoz", "mayoz", "kromozom"]),
    ("kan_nakli", "ilke", "kan nakli", "Kan naklinde vericinin alyuvar antijenleri alıcının plazmasındaki antikorlarla çökelme yapmamalıdır; 0 Rh(-) genel verici, AB Rh(+) genel alıcıdır.", "A grubu kanın plazmasında anti-B, B grubunda anti-A antikoru bulunur.", ["antijen", "antikor", "verici"]),
    ("enerji_denklem", "ilke", "fotosentez ve solunum", "Fotosentezde ışık enerjisiyle karbondioksit ve sudan glikoz ve oksijen üretilir; oksijenli solunumda glikoz karbondioksit ve suya yıkılarak ATP üretilir.", "Fotosentez kloroplastta, oksijenli solunumun büyük kısmı mitokondride gerçekleşir.", ["fotosentez", "solunum", "glikoz"]),
    ("cevre_sorun", "ilke", "sürdürülebilirlik", "Sürdürülebilirlik, doğal kaynakların gelecek kuşakların gereksinimlerini tehlikeye atmadan kullanılmasıdır.", "Biyoçeşitliliğin korunması ekosistemlerin dengesini sürdürür.", ["sürdürülebilir", "kaynak"]),
]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
