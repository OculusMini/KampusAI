"""T.C. İnkılap Tarihi ve Atatürkçülük — Maarif uyumlu müfredat haritası (4 ünite · 9 öğrenme çıktısı), aile eşlemesi, temel ilkeler
ve kronoloji hesapları. Adım 10. Aileler: 100K İnkılap aileleri (colab100k/sablonlar/ink*.py) ve sablon120/ink10.py tabloları."""

UNITELER = {
    1: dict(ad="1. Ünite: Atatürk ve Millî Mücadele'ye Hazırlık", maarif_tema="Millî Mücadele", siniflar=[12]),
    2: dict(ad="2. Ünite: Millî Mücadele ve TBMM", maarif_tema="Millî Mücadele", siniflar=[12]),
    3: dict(ad="3. Ünite: Atatürkçülük ve İnkılaplar", maarif_tema="Atatürkçülük", siniflar=[12]),
    4: dict(ad="4. Ünite: Atatürk Dönemi İç ve Dış Politika", maarif_tema="Türkiye Cumhuriyeti", siniflar=[12]),
}

KAZANIMLAR = {
    "INK-K01": (1, "Mustafa Kemal'in hayatını, askerî başarılarını ve Millî Mücadele'nin önderlerini tanır.", [12], "maarif", "10"),
    "INK-K02": (1, "Millî Mücadele'nin hazırlık dönemindeki olayları, kongreleri ve cemiyetleri açıklar.", [12], "maarif", "10"),
    "INK-K03": (2, "Cepheleri, muharebeleri ve antlaşmaları açıklar.", [12], "maarif", "10"),
    "INK-K04": (2, "TBMM'nin kararlarını ve ayaklanmalara karşı mücadelesini açıklar.", [12], "maarif", "10"),
    "INK-K05": (3, "İnkılapları alanları ve amaçlarıyla açıklar.", [12], "maarif", "10"),
    "INK-K06": (3, "Atatürk ilkelerini ve Atatürk'ün eserlerini açıklar.", [12], "maarif", "10"),
    "INK-K07": (4, "Atatürk dönemi dış politikasını açıklar.", [12], "maarif", "10"),
    "INK-K08": (4, "Cumhuriyet döneminde çok partili hayata geçiş denemelerini açıklar.", [12], "maarif", "10"),
    "INK-K09": (2, "Olayları kronolojik olarak sıralar ve aralarındaki süreyi hesaplar.", [12], "maarif", "10"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "ataturk_hayat": "INK-K01", "kisi": "INK-K01", "cumhuriyet_kisi": "INK-K01", "ekonomi_kurum": "INK-K05", "egitim_kultur": "INK-K05",
    "lozan_madde": "INK-K03", "mondros_madde": "INK-K02",
    "ataturk_donum": "INK-K01", "kuvayi_milliye_kisi": "INK-K01", "toplumsal_kanun": "INK-K05", "basin_yayin": "INK-K02", "anayasa_degisiklik": "INK-K05", "kalkinma_eser": "INK-K05", "tarih_dil": "INK-K05", "tbmm_yonetim": "INK-K04",
    "olay_hazirlik": "INK-K02", "kongre": "INK-K02", "cemiyet": "INK-K02",
    "olay_mucadele": "INK-K03", "antlasma": "INK-K03", "muharebe": "INK-K03",
    "tbmm_karar": "INK-K04", "isyan": "INK-K04",
    "olay_inkilap": "INK-K05", "inkilap": "INK-K05", "inkilap_amac": "INK-K05",
    "ilke": "INK-K06", "ataturk_eser": "INK-K06",
    "dis_politika": "INK-K07", "parti": "INK-K08",
    "ink_kronoloji": "INK-K09", "kronoloji_tablo": "INK-K09",
}

BECERI_AILELER = {"ink_kronoloji", "kronoloji_tablo", "inkilap_amac", "tbmm_karar"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("ilke", "tanım", "cumhuriyetçilik", "Cumhuriyetçilik, millî egemenliğe dayanan, yöneticilerin seçimle belirlendiği yönetim biçimini benimseyen Atatürk ilkesidir.", "Saltanatın kaldırılması ve Cumhuriyetin ilanı bu ilkeyle ilgilidir.", ["cumhuriyet", "egemenlik"]),
    ("ilke", "tanım", "laiklik", "Laiklik, din ve devlet işlerinin birbirinden ayrılmasını ve din ve vicdan özgürlüğünü esas alan Atatürk ilkesidir.", "Halifeliğin kaldırılması ve Tevhid-i Tedrisat Kanunu laiklik ilkesiyle ilgilidir.", ["laiklik", "din"]),
    ("antlasma", "tanım", "Lozan Barış Antlaşması", "Lozan Barış Antlaşması (24 Temmuz 1923) yeni Türk devletinin bağımsızlığının uluslararası alanda tanındığı antlaşmadır.", "Kapitülasyonlar bu antlaşmayla tamamen kaldırıldı.", ["lozan", "kapitülasyon"]),
]


def hesap_bilgileri(kota, r, adim):
    import kronoloji_hesap as KH
    from sablonlar.ink2 import OLAYLAR
    ek = [("Havza Genelgesi'nin yayımlanması", (1919, 5, 28)), ("Başkomutanlık Kanunu'nun kabulü", (1921, 8, 5)),
          ("İzmir İktisat Kongresi'nin toplanması", (1923, 2, 17))]      # 23.12: yalnızca bilgi kayıtları için ek olaylar
    return KH.bilgiler(OLAYLAR + ek, "INK-K09", kota, r)


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
