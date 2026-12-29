"""Felsefe — Maarif uyumlu müfredat haritası (4 ünite · 10 öğrenme çıktısı), aile eşlemesi ve temel ilkeler.

Adım 7. Öğrenme çıktısı kodları (FEL-Fxx) bu veri setinin iç kodlarıdır. Aileler: 100K felsefe aileleri (colab100k/sablonlar/fel*.py)
ve Adım 7'de yazılan tablolar (sablon120/fel7.py).
"""

UNITELER = {
    1: dict(ad="1. Ünite: Felsefeyle Tanışma", maarif_tema="Felsefeyle Tanışma", siniflar=[10]),
    2: dict(ad="2. Ünite: Bilgi, Bilim ve Varlık Felsefesi", maarif_tema="Felsefi Düşünme", siniflar=[10]),
    3: dict(ad="3. Ünite: Ahlak, Siyaset, Sanat ve Din Felsefesi", maarif_tema="Değerler ve Felsefe", siniflar=[10]),
    4: dict(ad="4. Ünite: Felsefe Tarihi ve Mantık", maarif_tema="Felsefe Tarihi; Mantık", siniflar=[11]),
}

KAZANIMLAR = {
    "FEL-F01": (1, "Felsefenin anlamını, felsefi düşüncenin özelliklerini ve bilgi türlerini açıklar.", [10], "maarif", "07"),
    "FEL-F02": (1, "Felsefenin alanlarını ve bu alanların temel sorularını ilişkilendirir.", [10], "maarif", "07"),
    "FEL-F03": (2, "Bilgi ve bilim felsefesinin temel kavram ve yaklaşımlarını açıklar.", [10], "maarif", "07"),
    "FEL-F04": (2, "Varlık felsefesinin temel kavram ve yaklaşımlarını açıklar.", [10], "maarif", "07"),
    "FEL-F05": (3, "Ahlak ve siyaset felsefesinin temel kavram ve yaklaşımlarını açıklar.", [10], "maarif", "07"),
    "FEL-F06": (3, "Sanat ve din felsefesinin temel yaklaşımlarını açıklar.", [10], "maarif", "07"),
    "FEL-F07": (4, "Felsefe tarihindeki filozofları ve dönemleri tanır.", [11], "maarif", "07"),
    "FEL-F08": (4, "Felsefe tarihindeki eserleri, okulları ve akımları ilişkilendirir.", [11], "maarif", "07"),
    "FEL-F09": (4, "Felsefi kavramları filozoflarıyla ilişkilendirir.", [11], "maarif", "07"),
    "FEL-F10": (4, "Klasik ve sembolik mantığın temel kavramlarını kullanır.", [11], "maarif", "07"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "fel_genel": "FEL-F01", "bilgi_turu": "FEL-F01", "fel_dal": "FEL-F02", "fel_soru": "FEL-F02",
    "bilgi_akim": "FEL-F03", "bilgi_kavram": "FEL-F03", "bilim_fel": "FEL-F03",
    "varlik_gorus": "FEL-F04", "varlik_kavram": "FEL-F04",
    "ahlak_gorus": "FEL-F05", "ahlak_kavram": "FEL-F05", "siyaset": "FEL-F05",
    "sanat_fel": "FEL-F06", "din_fel": "FEL-F06",
    "filozof": "FEL-F07", "donem": "FEL-F07",
    "fel_eser": "FEL-F08", "fel_okul": "FEL-F08", "filozof_okul": "FEL-F08",
    "fel_kavram2": "FEL-F09",
    "mantik_kavram": "FEL-F10", "onerme": "FEL-F10", "dogruluk": "FEL-F10", "kiyas": "FEL-F10", "onerme_ornek": "FEL-F10",
}

BECERI_AILELER = {"onerme", "dogruluk", "kiyas", "onerme_ornek", "fel_soru"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("fel_genel", "tanım", "felsefe", "Felsefe, varlık, bilgi ve değerler üzerine akıl yoluyla, eleştirel ve sistemli biçimde düşünme etkinliğidir.", "Felsefi düşünce sorgulayıcı, refleksif (düşünce üzerine düşünme), tutarlı ve evrenseldir.", ["felsefe", "akıl"]),
    ("bilgi_akim", "tanım", "rasyonalizm ve empirizm", "Rasyonalizme göre doğru bilginin kaynağı akıl, empirizme göre deneyimdir.", "Kant'ın kritisizmi, bilginin akıl ile deneyimin birlikte çalışmasıyla oluştuğunu savunur.", ["akıl", "deney"]),
    ("onerme", "kural", "önerme türleri", "Klasik mantıkta önermeler niceliğe göre tümel ya da tikel, niteliğe göre olumlu ya da olumsuz olur; böylece dört temel önerme türü (A, E, I, O) ortaya çıkar.", "'Bütün insanlar ölümlüdür.' tümel olumlu, 'Bazı öğrenciler sporcu değildir.' tikel olumsuz önermedir.", ["tümel", "tikel"]),
    ("dogruluk", "kural", "bağlaçların doğruluk değeri", "Sembolik mantıkta 've' bağlacıyla kurulan önerme iki bileşen de doğruysa, 'veya' bağlacıyla kurulan önerme en az bir bileşen doğruysa doğrudur; 'ise' bağlacı yalnızca doğrudan yanlışa gidildiğinde yanlıştır.", "'Ancak ve ancak' bağlacı iki bileşenin doğruluk değerleri aynıysa doğrudur.", ["ve", "veya", "ise"]),
    ("ahlak_gorus", "tanım", "ödev ahlakı", "Kant'ın ödev ahlakına göre bir eylemin ahlaki değeri sonucuna değil, ödev bilinciyle yapılmasına bağlıdır.", "Kant'a göre insan, eyleminin genel bir yasa olmasını isteyebileceği biçimde davranmalıdır.", ["ödev", "kant"]),
]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
