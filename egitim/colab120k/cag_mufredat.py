"""Çağdaş Türk ve Dünya Tarihi — Maarif uyumlu müfredat haritası (3 ünite · 5 öğrenme çıktısı), aile eşlemesi, temel ilkeler ve
kronoloji hesapları. Adım 10. Aileler: 100K Çağdaş Tarih aileleri (colab100k/sablonlar/cag*.py) ve sablon120/cag10.py tabloları."""

UNITELER = {
    1: dict(ad="1. Ünite: 20. Yüzyılın İlk Yarısı", maarif_tema="İki Dünya Savaşı Arası ve II. Dünya Savaşı", siniflar=[12]),
    2: dict(ad="2. Ünite: Soğuk Savaş Dönemi", maarif_tema="Soğuk Savaş", siniflar=[12]),
    3: dict(ad="3. Ünite: Yumuşama ve Küreselleşme", maarif_tema="Küreselleşen Dünya", siniflar=[12]),
}

KAZANIMLAR = {
    "CAG-K01": (1, "20. yüzyılın ilk yarısındaki gelişmeleri, ideolojileri ve blokları açıklar.", [12], "maarif", "10"),
    "CAG-K02": (2, "Soğuk Savaş dönemini, krizleri ve Türkiye'nin konumunu açıklar.", [12], "maarif", "10"),
    "CAG-K03": (3, "Yumuşama, sömürgelerin bağımsızlığı ve küreselleşme sürecini açıklar.", [12], "maarif", "10"),
    "CAG-K04": (3, "Uluslararası kuruluşları, antlaşmaları ve liderleri tanır.", [12], "maarif", "10"),
    "CAG-K05": (2, "Olayları kronolojik olarak sıralar ve aralarındaki süreyi hesaplar.", [12], "maarif", "10"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "olay_1914_1939": "CAG-K01", "olay_ii_ds": "CAG-K01", "ideoloji": "CAG-K01", "blok": "CAG-K01",
    "olay_soguk": "CAG-K02", "kavram": "CAG-K02", "savas": "CAG-K02", "turkiye_soguk": "CAG-K02", "uzay_bilim": "CAG-K02",
    "olay_yumusama": "CAG-K03", "bagimsizlik": "CAG-K03", "kuresel_olay": "CAG-K03",
    "orgut_merkez": "CAG-K04", "doktrin": "CAG-K02", "kadin_hak": "CAG-K01", "turk_cumhuriyet": "CAG-K03", "ii_ds_konferans": "CAG-K01",
    "kurulus": "CAG-K04", "antlasma": "CAG-K04", "lider": "CAG-K04",
    "bolgesel_orgut": "CAG-K04", "ab_kurum": "CAG-K04", "bagimsizlik2": "CAG-K03", "ortadogu": "CAG-K02", "kuresel_antlasma": "CAG-K03", "devrim_lider": "CAG-K02", "turkiye_avrupa": "CAG-K03", "bm_kurum": "CAG-K04", "hak_belge": "CAG-K04",
    "cag_kronoloji": "CAG-K05", "kronoloji_tablo": "CAG-K05",
}

BECERI_AILELER = {"cag_kronoloji", "kronoloji_tablo", "blok"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("kavram", "tanım", "Soğuk Savaş", "Soğuk Savaş, II. Dünya Savaşı'ndan sonra ABD liderliğindeki Batı Bloku ile SSCB liderliğindeki Doğu Bloku arasında doğrudan savaşa dönüşmeyen rekabet dönemidir.", "Dönem 1991'de SSCB'nin dağılmasıyla sona erdi.", ["soğuk savaş", "blok"]),
    ("kurulus", "tanım", "Birleşmiş Milletler", "Birleşmiş Milletler, II. Dünya Savaşı'ndan sonra 1945'te dünya barışını korumak amacıyla kurulan uluslararası örgüttür.", "Türkiye kurucu üyeler arasındadır.", ["birleşmiş milletler", "1945"]),
    ("olay_1914_1939", "tanım", "Dünya Ekonomik Buhranı", "Dünya Ekonomik Buhranı, 1929'da New York Borsası'nın çöküşüyle başlayan ve bütün dünyayı etkileyen ekonomik krizdir.", "Buhran pek çok ülkede devletçi politikaların yaygınlaşmasına yol açtı.", ["buhran", "1929"]),
]


def hesap_bilgileri(kota, r, adim):
    import kronoloji_hesap as KH
    from sablonlar.cag2 import OLAYLAR
    ek = [("İnsan Hakları Evrensel Beyannamesi'nin kabulü", (1948, 12, 10)), ("Çin Halk Cumhuriyeti'nin ilanı", (1949, 10, 1)),
          ("Kore Ateşkes Antlaşması'nın imzalanması", (1953, 7, 27)), ("Kıbrıs Cumhuriyeti'nin kuruluşu", (1960, 8, 16)),
          ("Yuri Gagarin'in uzaya çıkışı", (1961, 4, 12)), ("John F. Kennedy'ye suikast", (1963, 11, 22)),
          ("Kuzey Kıbrıs Türk Cumhuriyeti'nin ilanı", (1983, 11, 15)), ("Çernobil nükleer kazası", (1986, 4, 26)),
          ("Avrupa Birliği'nin resmen kurulması (Maastricht'in yürürlüğe girmesi)", (1993, 11, 1)),
          ("Türkiye–AB Gümrük Birliği'nin yürürlüğe girmesi", (1996, 1, 1)), ("Euronun nakit olarak tedavüle girmesi", (2002, 1, 1))]   # 23.12: yalnızca bilgi kayıtları için
    return KH.bilgiler(OLAYLAR + ek, "CAG-K05", kota, r)


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
