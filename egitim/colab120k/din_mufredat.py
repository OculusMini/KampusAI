"""Din Kültürü ve Ahlak Bilgisi — Maarif uyumlu müfredat haritası (5 ünite · 11 öğrenme çıktısı), aile eşlemesi ve temel ilkeler.

Adım 6. Öğrenme çıktısı kodları (DIN-Dxx) bu veri setinin iç kodlarıdır. Aileler: 100K din aileleri (colab100k/sablonlar/din*.py)
ve Adım 6'da yazılan tablolar (sablon120/din6.py). Sorular bilgi düzeyindedir; inanç tercihi dayatılmaz, kavramlar tanıtılır.
"""

UNITELER = {
    1: dict(ad="1. Ünite: İnanç", maarif_tema="İnanç", siniflar=[9, 10]),
    2: dict(ad="2. Ünite: İbadet", maarif_tema="İbadet", siniflar=[9, 10]),
    3: dict(ad="3. Ünite: Hz. Muhammed ve Örnekliği", maarif_tema="Hz. Muhammed", siniflar=[10]),
    4: dict(ad="4. Ünite: Ahlak ve Değerler", maarif_tema="Ahlak ve Değerler", siniflar=[9]),
    5: dict(ad="5. Ünite: Din, Kültür ve Medeniyet", maarif_tema="Din, Kültür ve Medeniyet", siniflar=[10, 11]),
}

KAZANIMLAR = {
    "DIN-D01": (1, "Allah'ın isim ve sıfatlarını açıklar.", [9], "maarif", "06"),
    "DIN-D02": (1, "Melek, ahiret ve kader inancıyla ilgili kavramları açıklar.", [9], "maarif", "06"),
    "DIN-D03": (1, "Peygamberleri, ilahi kitapları ve Kur'an-ı Kerim'le ilgili kavramları tanır.", [9, 10], "maarif", "06"),
    "DIN-D04": (2, "Namaz ve oruç başta olmak üzere temel ibadetleri açıklar.", [9], "maarif", "06"),
    "DIN-D05": (2, "Hac, kurban ve zekât ibadetlerini ve kavramlarını açıklar.", [9, 10], "maarif", "06"),
    "DIN-D06": (3, "Hz. Muhammed'in hayatındaki önemli olayları kronolojik olarak açıklar.", [10], "maarif", "06"),
    "DIN-D07": (3, "Hz. Muhammed'in ailesini ve yakın sahabesini tanır.", [10], "maarif", "06"),
    "DIN-D08": (4, "Ahlaki erdemleri ve kusurları ayırt eder.", [9], "maarif", "06"),
    "DIN-D09": (5, "İslam düşüncesinin kaynaklarını ve mezhepleri açıklar.", [10, 11], "maarif", "06"),
    "DIN-D10": (5, "Tasavvufi yorumları, önderlerini ve eserlerini tanır.", [11], "maarif", "06"),
    "DIN-D11": (5, "Dünya dinlerinin temel özelliklerini ve kavramlarını açıklar.", [11], "maarif", "06"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "esma": "DIN-D01", "allah_sifat": "DIN-D01",
    "melek": "DIN-D02", "inanc_kavram": "DIN-D02",
    "peygamber": "DIN-D03", "kutsal_kitap": "DIN-D03", "sure": "DIN-D03", "kuran_kavram": "DIN-D03",
    "ibadet": "DIN-D04", "namaz_terim": "DIN-D04", "rekat": "DIN-D04",
    "hac_terim": "DIN-D05", "zekat": "DIN-D05", "hac_yer": "DIN-D05", "peygamber_sifat": "DIN-D03",
    "siyer": "DIN-D06", "kronoloji": "DIN-D06", "sahabe": "DIN-D07",
    "ahlak_kavram": "DIN-D08", "ahlak_deger": "DIN-D08",
    "kaynak": "DIN-D09", "mezhep": "DIN-D09",
    "tasavvuf": "DIN-D10", "tasavvuf_eser": "DIN-D10",
    "din": "DIN-D11", "dunya_dini_kavram": "DIN-D11",
    "dua_zikir": "DIN-D04", "fikih_hukum": "DIN-D09", "oruc_kavram": "DIN-D04", "kandil_gece": "DIN-D04", "islam_kurum": "DIN-D09",
}

BECERI_AILELER = {"zekat", "rekat", "kronoloji", "siyer", "ahlak_deger"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("ibadet", "tanım", "ibadet", "İbadet, Allah'a saygı ve bağlılığı ifade eden, O'nun rızasını kazanmak amacıyla yapılan davranışların tümüdür.", "İslam'ın beş şartı kelime-i şehadet, namaz, oruç, zekât ve hacdır.", ["ibadet", "şart"]),
    ("zekat", "kural", "zekâtın oranı", "Nisap miktarı mala sahip olan ve üzerinden bir yıl geçen Müslüman, malının kırkta birini (%2,5) zekât olarak verir.", "Zekât; fakir, yoksul, borçlu ve yolda kalmış gibi Kur'an'da belirtilen kişilere verilir.", ["kırkta bir", "nisap"]),
    ("siyer", "tanım", "hicret", "Hicret, Hz. Muhammed'in ve Müslümanların 622 yılında Mekke'den Medine'ye göç etmesidir; hicri takvimin başlangıcı kabul edilir.", "Hicri takvim Hz. Ömer döneminde kullanılmaya başlanmıştır.", ["hicret", "622"]),
    ("mezhep", "tanım", "mezhep", "Mezhep, dinin ana ilkelerine bağlı kalınarak inanç veya uygulama konularında ortaya konan yorum ve düşünce ekolüdür.", "İtikadi mezhepler inanç, fıkhi mezhepler ibadet ve muamelat konularıyla ilgilenir.", ["mezhep", "yorum"]),
    ("tasavvuf", "tanım", "tasavvuf", "Tasavvuf, Allah'ı sevmeyi ve O'na yakın olmayı esas alan, nefsi arındırmayı amaçlayan bir yoldur.", "Tasavvufi yolların kurumsallaşmış biçimine tarikat denir.", ["tasavvuf", "tarikat"]),
    ("din", "tanım", "din", "Din, insanların inanç, ibadet ve ahlak alanlarında bağlandığı ilkeler bütünüdür.", "Dinler kaynağına göre vahye dayalı ve vahye dayanmayan dinler olarak sınıflandırılır.", ["din", "vahiy"]),
]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
