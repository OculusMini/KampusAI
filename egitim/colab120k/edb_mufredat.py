"""Türk Dili ve Edebiyatı — Maarif uyumlu müfredat haritası (7 ünite · 23 öğrenme çıktısı), aile eşlemesi ve temel ilkeler.

Adım 6: Ünite 1–4 (dil bilgisi, anlam ve paragraf, şiir, İslamiyet öncesi / halk / divan edebiyatı) — 9. ve 10. sınıf.
Adım 7: Ünite 5–7 (Tanzimat'tan Cumhuriyet'e Türk edebiyatı, Cumhuriyet dönemi, edebî akımlar ve dünya edebiyatı) — 11. ve 12. sınıf.
Öğrenme çıktısı kodları (EDB-Exx) bu veri setinin iç kodlarıdır. Aileler: 100K edebiyat aileleri (colab100k/sablonlar/edb*.py) ve
Adım 6–7'de yazılan tablolar (sablon120/edb6.py).
"""

UNITELER = {
    1: dict(ad="1. Ünite: Anlamın Yapı Taşları (Dil Bilgisi ve Sözcükte Anlam)", maarif_tema="Anlamın Yapı Taşları", siniflar=[9, 10]),
    2: dict(ad="2. Ünite: Anlam Arayışı (Cümle, Paragraf ve Metin Türleri)", maarif_tema="Anlam Arayışı", siniflar=[9, 10]),
    3: dict(ad="3. Ünite: Şiir ve Söz Sanatları", maarif_tema="Sözün İnceliği", siniflar=[9, 10]),
    4: dict(ad="4. Ünite: İslamiyet Öncesi, Halk ve Divan Edebiyatı", maarif_tema="Kültürel Miras", siniflar=[10]),
    5: dict(ad="5. Ünite: Tanzimat, Servet-i Fünun ve Fecr-i Âti", maarif_tema="Kültürel Miras; Değişim", siniflar=[11]),
    6: dict(ad="6. Ünite: Millî Edebiyat ve Cumhuriyet Dönemi", maarif_tema="Değişim; Kimlik", siniflar=[11, 12]),
    7: dict(ad="7. Ünite: Edebî Akımlar ve Dünya Edebiyatı", maarif_tema="Dünya Edebiyatı", siniflar=[11, 12]),
}

KAZANIMLAR = {
    "EDB-E01": (1, "Ses bilgisini, ses olaylarını ve hece yapısını açıklar.", [9], "maarif", "06"),
    "EDB-E02": (1, "Sözcük türlerini, ekleri ve fiilimsileri ayırt eder.", [9, 10], "maarif", "06"),
    "EDB-E03": (1, "Sözcükte anlamı, deyim ve atasözlerini yorumlar.", [9], "maarif", "06"),
    "EDB-E04": (1, "Yazım kurallarını ve noktalama işaretlerini uygular.", [9], "maarif", "06"),
    "EDB-E05": (2, "Cümlenin öğelerini, cümle türlerini ve cümlede anlam ilişkilerini çözümler.", [9, 10], "maarif", "06"),
    "EDB-E06": (2, "Paragrafta anlamı, anlatım biçimlerini ve düşünceyi geliştirme yollarını belirler.", [9, 10], "maarif", "06"),
    "EDB-E07": (2, "Öğretici ve olay çevresinde oluşan metin türlerinin özelliklerini açıklar.", [9, 10], "maarif", "06"),
    "EDB-E08": (3, "Nazım biçimlerini, nazım birimlerini ve şiir türlerini ayırt eder.", [9, 10], "maarif", "06"),
    "EDB-E09": (3, "Söz sanatlarını ve şiir dilini yorumlar.", [9, 10], "maarif", "06"),
    "EDB-E10": (3, "Ölçü, uyak ve redifi belirler.", [9], "maarif", "06"),
    "EDB-E11": (4, "İslamiyet öncesi ve geçiş dönemi Türk edebiyatını tanır.", [10], "maarif", "06"),
    "EDB-E12": (4, "Halk edebiyatının (âşık, tekke, anonim) özelliklerini ve temsilcilerini açıklar.", [10], "maarif", "06"),
    "EDB-E13": (4, "Divan edebiyatının nazım biçimlerini, terimlerini, şair ve eserlerini açıklar.", [10], "maarif", "06"),
    "EDB-E14": (4, "Anlatı unsurlarını ve geleneksel Türk tiyatrosunu tanır.", [9, 10], "maarif", "06"),
    "EDB-E15": (5, "Tanzimat edebiyatının dönemlerini, sanatçılarını ve eserlerini açıklar.", [11], "maarif", "07"),
    "EDB-E16": (5, "Servet-i Fünun ve Fecr-i Âti edebiyatlarını açıklar.", [11], "maarif", "07"),
    "EDB-E17": (6, "Millî Edebiyat dönemini ve sanatçılarını açıklar.", [11], "maarif", "07"),
    "EDB-E18": (6, "Cumhuriyet dönemi Türk şiirinin eğilimlerini ve temsilcilerini açıklar.", [12], "maarif", "07"),
    "EDB-E19": (6, "Cumhuriyet dönemi roman, hikâye ve tiyatrosunu açıklar.", [12], "maarif", "07"),
    "EDB-E20": (6, "Edebiyatımızdaki ilkleri, dergileri ve gazeteleri tanır.", [11], "maarif", "07"),
    "EDB-E21": (7, "Batı edebiyatındaki akımları ve temsilcilerini açıklar.", [11], "maarif", "07"),
    "EDB-E22": (7, "Dünya edebiyatının önemli yazar ve eserlerini tanır.", [11, 12], "maarif", "07"),
    "EDB-E23": (7, "Roman, hikâye ve tiyatro türlerini ve kavramlarını ayırt eder.", [11, 12], "maarif", "07"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    # 100K — edb.py (Adım 6 ağırlıklı)
    "ses_olayi": "EDB-E01", "ses_olaylari": "EDB-E01", "unlu_uyumu": "EDB-E01", "hece": "EDB-E01",
    "sozcuk_turu": "EDB-E02",
    "es_anlam": "EDB-E03", "zit_anlam": "EDB-E03", "deyim": "EDB-E03", "atasozu": "EDB-E03", "yabanci_karsilik": "EDB-E03",
    "noktalama": "EDB-E04", "yazim_kurali": "EDB-E04",
    "cumle_ogesi": "EDB-E05", "cumle_turu": "EDB-E05",
    "anlatim": "EDB-E06", "nesnel_oznel": "EDB-E06",
    "metin_turu": "EDB-E07",
    "nazim_bicimi": "EDB-E08", "siir_turu": "EDB-E08", "divan_terim": "EDB-E10",
    "soz_sanati": "EDB-E09", "hece_olcusu": "EDB-E10", "uyak_duzeni": "EDB-E10",
    "ilk_donem": "EDB-E11", "halk_gelenek": "EDB-E12", "klasik_eser": "EDB-E13", "klasik_sair": "EDB-E13",
    "anlati_unsuru": "EDB-E14", "tiyatro": "EDB-E14",
    "bati_akim": "EDB-E21",
    # 100K — edb3.py / edb4.py (adım adım dil ve paragraf becerileri)
    "hece_adim": "EDB-E01", "unlu_adim": "EDB-E01", "olcu_adim": "EDB-E10",
    "ana_dusunce": "EDB-E06", "deginilmeyen": "EDB-E06", "bosluk": "EDB-E06", "akis_bozan": "EDB-E06", "anlatim_bicimi": "EDB-E06",
    # 100K — edb2.py (Adım 7)
    "eser_yazar": "EDB-E15", "yazar_donem": "EDB-E17", "donem_topluluk": "EDB-E16", "ilkler": "EDB-E20", "dergi": "EDB-E20",
    "kisi_karakter": "EDB-E19", "tiyatro_yazar": "EDB-E19", "cumhuriyet_sair": "EDB-E18", "lakap": "EDB-E17",
    "roman_egilim": "EDB-E19", "gazete": "EDB-E20",
    # Adım 6 tabloları (sablon120/edb6.py)
    "ek_turu": "EDB-E02", "fiil_kip": "EDB-E02", "fiilimsi": "EDB-E02", "zamir_turu": "EDB-E02", "sifat_turu": "EDB-E02",
    "zarf_turu": "EDB-E02", "edat_baglac": "EDB-E02", "anlam_iliski": "EDB-E03", "cumle_anlam": "EDB-E05", "yazim_dogru": "EDB-E04",
    "noktalama_gorev": "EDB-E04", "dusunce_gelistirme": "EDB-E06", "ogretici_metin": "EDB-E07", "nazim_birimi": "EDB-E08",
    "uyak_turu": "EDB-E10", "divan_nazim": "EDB-E13", "tekke_nazim": "EDB-E12", "destan_toplum": "EDB-E11", "gecis_eser": "EDB-E11",
    "asik_sair": "EDB-E12", "divan_sair": "EDB-E13", "divan_nesir": "EDB-E13", "halk_hikayesi": "EDB-E12",
    "geleneksel_tiyatro": "EDB-E14", "fikra_tipi": "EDB-E12",
    "soz_sanati_cumle": "EDB-E09", "anlatim_parca": "EDB-E06", "gelenek_ozellik": "EDB-E12", "ses_olayi_sozcuk": "EDB-E01",
    "dilbilgisi_terim": "EDB-E02", "tamlama_ornek": "EDB-E02", "cumle_yapi_ornek": "EDB-E05",
    "tanzimat_sanatci": "EDB-E15", "servetifunun_sanatci": "EDB-E16", "milli_sanatci": "EDB-E17", "cumhuriyet_sair2": "EDB-E18",
    "cumhuriyet_yazar": "EDB-E19", "akim_eser": "EDB-E21", "dunya_eser": "EDB-E22", "roman_tur": "EDB-E23",
    "tiyatro_kavram2": "EDB-E23", "anlati_teknik": "EDB-E23", "eser_konu": "EDB-E19", "donem_ozellik": "EDB-E16",
    "dunya_sair": "EDB-E22", "nobel_yazar": "EDB-E22", "edebi_kavram": "EDB-E23", "cumhuriyet_tiyatro": "EDB-E19",
    "anonim_tur": "EDB-E12", "divan_kavram": "EDB-E13", "halk_kavram2": "EDB-E12", "yazim_ornek": "EDB-E04", "oge_ornek": "EDB-E05",
    "deyim2": "EDB-E03", "atasozu2": "EDB-E03", "es_anlam2": "EDB-E03", "zit_anlam2": "EDB-E03", "yabanci2": "EDB-E03",
}

BECERI_AILELER = {"hece_adim", "unlu_adim", "olcu_adim", "ana_dusunce", "deginilmeyen", "bosluk", "akis_bozan", "anlatim_bicimi",
                  "hece_olcusu", "uyak_duzeni", "cumle_ogesi", "nesnel_oznel", "cumle_anlam", "dusunce_gelistirme", "anlatim",
                  "fiilimsi", "ek_turu", "soz_sanati", "yazim_dogru", "noktalama_gorev",
                  "soz_sanati_cumle", "anlatim_parca", "ses_olayi_sozcuk", "tamlama_ornek", "cumle_yapi_ornek", "gelenek_ozellik", "yazim_ornek", "oge_ornek"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("unlu_uyumu", "kural", "büyük ünlü uyumu", "Büyük ünlü uyumuna göre Türkçe bir sözcüğün ilk hecesindeki ünlü kalınsa sonraki hecelerdeki ünlüler de kalın, inceyse ince olur.", "Kalın ünlüler a, ı, o, u; ince ünlüler e, i, ö, ü'dür.", ["kalın", "ince", "ünlü"]),
    ("unlu_uyumu", "kural", "küçük ünlü uyumu", "Küçük ünlü uyumuna göre düz ünlülerden (a, e, ı, i) sonra düz ünlüler; yuvarlak ünlülerden (o, ö, u, ü) sonra ya düz-geniş (a, e) ya da dar-yuvarlak (u, ü) ünlüler gelir.", "Örneğin 'yolcu' ve 'gözlük' küçük ünlü uyumuna uyar.", ["düz", "yuvarlak", "ünlü"]),
    ("hece", "kural", "hece", "Türkçede her hecede bir ünlü bulunur; bir sözcükteki hece sayısı ünlü sayısına eşittir.", "İki ünsüz arasındaki ünlü bir heceyi oluşturur.", ["hece", "ünlü"]),
    ("hece_olcusu", "tanım", "hece ölçüsü", "Hece ölçüsü, dizelerdeki hece sayısının eşitliğine dayanan ölçüdür; halk şiirinde en çok 7, 8 ve 11'li kalıplar kullanılır.", "Koşma genellikle 11'li (6+5 ya da 4+4+3), semai 8'li, mani 7'li hece ölçüsüyle yazılır.", ["hece ölçüsü", "durak"]),
    ("cumle_ogesi", "kural", "cümlenin öğeleri", "Cümlenin temel öğesi yüklemdir; özne, nesne, yer tamlayıcısı (dolaylı tümleç) ve zarf tamlayıcısı yükleme sorulan sorularla bulunur.", "Özne 'kim/ne', belirtili nesne 'kimi/neyi', yer tamlayıcısı 'kime, nerede, nereden' sorularına cevap verir.", ["yüklem", "özne", "nesne"]),
    ("ana_dusunce", "tanım", "ana düşünce", "Ana düşünce, yazarın paragrafta okura asıl vermek istediği iletidir; çoğunlukla giriş ya da sonuç cümlesinde yer alır.", "Yardımcı düşünceler ana düşünceyi destekler ve açıklar.", ["ana düşünce", "paragraf"]),
    ("anlatim", "tanım", "anlatım biçimleri", "Temel anlatım biçimleri açıklayıcı, tartışmacı, öyküleyici, betimleyici ve emredici anlatımdır.", "Öyküleyici anlatımda olay, betimleyici anlatımda tasvir ön plandadır.", ["anlatım", "betimleyici"]),
    ("soz_sanati", "tanım", "teşbih", "Teşbih (benzetme), aralarında ilgi bulunan iki şeyden zayıf olanı nitelikçe güçlü olana benzetmektir; benzeyen, kendisine benzetilen, benzetme yönü ve benzetme edatı ögelerinden oluşur.", "Yalnızca benzeyen ve kendisine benzetilenle yapılan teşbihe teşbih-i beliğ denir.", ["benzetme", "teşbih"]),
    ("nazim_bicimi", "tanım", "nazım biçimi", "Nazım biçimi, şiirin nazım birimi, birim sayısı ve uyak düzeni bakımından taşıdığı dış yapıdır.", "Gazel ve kaside beyitlerle, koşma ve mani dörtlüklerle kurulur.", ["nazım biçimi", "beyit"]),
    ("ilk_donem", "tanım", "destan", "Destan, bir milletin hayatında derin izler bırakan olayların halk muhayyilesinde olağanüstü unsurlarla birleşerek anlatıldığı uzun manzum eserlerdir.", "Doğal destanlar anonimdir; yapma destanlar bir şair tarafından yazılır.", ["destan", "anonim"]),
    ("klasik_eser", "tanım", "divan", "Divan, bir şairin şiirlerinin belirli bir düzene göre bir araya getirildiği kitaptır.", "Divanlarda genellikle önce kasideler, sonra gazeller yer alır.", ["divan", "şair"]),
    ("tiyatro", "tanım", "Karagöz", "Karagöz, perde üzerine yansıtılan deri tasvirlerle oynanan geleneksel gölge oyunudur; mukaddime, muhavere, fasıl ve bitiş bölümlerinden oluşur.", "Oyunun başkişileri Karagöz ile Hacivat'tır.", ["karagöz", "gölge"]),
    ("eser_yazar", "tanım", "Tanzimat edebiyatı", "Tanzimat edebiyatı, 1860'ta Şinasi ile Agâh Efendi'nin Tercüman-ı Ahvâl gazetesini çıkarmasıyla başlayan Batı etkisindeki edebiyattır.", "Birinci dönem sanatçıları toplum için sanat, ikinci dönem sanatçıları sanat için sanat anlayışını benimsedi.", ["tanzimat", "tercüman-ı ahvâl"]),
    ("donem_topluluk", "tanım", "Servet-i Fünun", "Servet-i Fünun (Edebiyat-ı Cedide), 1896'da Recaizade Mahmut Ekrem'in desteğiyle Tevfik Fikret yönetimindeki Servet-i Fünun dergisi etrafında oluşan topluluktur.", "Sanat için sanat anlayışını benimseyen topluluk ağır ve süslü bir dil kullandı.", ["servet-i fünun", "tevfik fikret"]),
    ("yazar_donem", "tanım", "Millî Edebiyat", "Millî Edebiyat, 1911'de Selanik'te çıkan Genç Kalemler dergisinin sade dil ve millî konular anlayışıyla başlayan dönemdir.", "Ömer Seyfettin, Ali Canip ve Ziya Gökalp dönemin öncüleridir.", ["genç kalemler", "millî edebiyat"]),
    ("cumhuriyet_sair", "tanım", "Garip akımı", "Garip (Birinci Yeni) akımı, 1941'de Orhan Veli, Oktay Rifat ve Melih Cevdet'in yayımladığı Garip kitabıyla başlayan; ölçü, uyak ve söz sanatlarını reddeden şiir anlayışıdır.", "Şiirde sıradan insanı ve günlük konuşma dilini öne çıkardılar.", ["garip", "orhan veli"]),
    ("bati_akim", "tanım", "klasisizm", "Klasisizm, 17. yüzyılda Fransa'da akıl, sağduyu ve sanatta ölçülülüğü esas alan, konularını Antik Yunan ve Latin eserlerinden alan akımdır.", "Temsilcileri arasında Racine, Corneille, Moliere ve La Fontaine vardır.", ["klasisizm", "akıl"]),
]


def _sozcukler():
    """Ses bilgisi hesapları için sözcük havuzu: 100K hece sözcükleri + tablolardaki tek sözcüklük değerler (yalnızca Türkçe harfli,
    üç ünsüz yan yana gelmeyen sözcükler; hecele() bu kümede kurala uygun sonuç verir)."""
    import re
    from sablonlar import edb3
    from sablonlar.tablo import T as _T  # noqa: F401  (tablolar uret_genel üzerinden yüklenir)
    havuz = list(edb3.SOZCUK)
    try:
        import __main__ as BG      # bilgi_genel.py ana betik olarak çalışır; yakalanan tablolar orada
        for t in getattr(BG, "TABLOLAR", []):
            for s in t["satirlar"]:
                for v in s.values():
                    if isinstance(v, str):
                        havuz += v.split()
    except Exception:
        pass
    temiz = []
    for w in havuz:
        w = w.strip(".,;:!?()'\"")
        if not w or w[0].isupper():      # özel adlar (Kerem, Sehi…) alınmaz
            continue
        w = w.lower()
        if not re.fullmatch(r"[abcçdefgğhıijklmnoöprsştuüvyz]{3,}", w):
            continue
        if re.search(r"[^aeıioöuü]{3}", w):
            continue
        temiz.append(w)
    return sorted(dict.fromkeys(temiz))


def hesap_bilgileri(kota, r, adim):
    """Ses bilgisi hesapları (kodla): hece sayısı, heceleme, büyük ve küçük ünlü uyumu. Yalnızca Adım 6 (EDB-E01) içindir."""
    if adim != "06":
        raise SystemExit(f"edebiyat adım {adim}: hesaplanmış bilgi yok; bilgi hedefi tablo bilgisi kadar olmalı")
    from sablonlar import edb3
    from sablonlar.turkce import buyuk_uyum, kucuk_uyum, unluler
    out = []
    havuz = [w for w in _sozcukler() if len(unluler(w)) >= 2]
    r.shuffle(havuz)
    onekler = set()
    for w in havuz:
        if len(out) >= kota:
            break
        if w[:4] in onekler or len(w) < 4:      # aynı kökten çekimli biçimler (yazıldı / yazıldığı) yakın tekrar oluşturur
            continue
        h = edb3.hecele(w)
        imza = (w[-3:], len(h), buyuk_uyum(w), kucuk_uyum(w))
        if imza in onekler:      # silgi / bilgi gibi aynı sonlu ve aynı sonuçlu sözcükler yakın tekrar sayılır
            continue
        if len(h) != len(unluler(w)):
            continue
        b = "uyar" if buyuk_uyum(w) else "uymaz"
        k = "uyar" if kucuk_uyum(w) else "uymaz"
        onekler.add(w[:4])
        onekler.add(imza)
        out.append(dict(kod="EDB-E01", anahtar=f"{w} hece ve ünlü uyumu",
                        soru=f"'{w}' sözcüğü kaç hecelidir ve ünlü uyumlarına uyar mı?",
                        bilgi=f"'{w}' sözcüğü {len(h)} hecelidir ({'-'.join(h)}); büyük ünlü uyumuna {b}, küçük ünlü uyumuna {k}.",
                        aciklama="Hece sayısı ünlü sayısına eşittir; uyumlar ünlülerin kalın-ince ve düz-yuvarlak özelliklerine göre denetlenir."))
    if len(out) < kota:
        raise SystemExit(f"edebiyat: ses bilgisi hesabı için sözcük yetmedi ({len(out)}/{kota})")
    return out


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
