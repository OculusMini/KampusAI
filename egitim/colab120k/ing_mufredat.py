"""İngilizce — Maarif uyumlu müfredat haritası (3 ünite · 12 öğrenme çıktısı), aile eşlemesi, temel ilkeler ve hesaplanmış bilgiler.

Adım 8. Yönerge ve çözümler Türkçe, İngilizce parçalar özgündür. Öğrenme çıktısı kodları (ING-Ixx) bu veri setinin iç kodlarıdır.
Aileler: 100K İngilizce aileleri (colab100k/sablonlar/ing*.py) ve Adım 8'de yazılan tablolar (sablon120/ing8.py).
"""

UNITELER = {
    1: dict(ad="1. Ünite: Vocabulary (Sözcük Bilgisi)", maarif_tema="Vocabulary", siniflar=[9, 10, 11]),
    2: dict(ad="2. Ünite: Grammar (Dil Bilgisi)", maarif_tema="Grammar", siniflar=[9, 10, 11]),
    3: dict(ad="3. Ünite: Reading and Communication (Okuma ve İletişim)", maarif_tema="Reading; Communication", siniflar=[9, 10]),
}

KAZANIMLAR = {
    "ING-I01": (1, "Kişiler, aile, meslekler, duygular, beden ve giyimle ilgili sözcükleri kullanır.", [9], "maarif", "08"),
    "ING-I02": (1, "Ev, okul, yiyecek ve eğitimle ilgili sözcükleri kullanır.", [9, 10], "maarif", "08"),
    "ING-I03": (1, "Şehir, seyahat, alışveriş, iş ve toplum hayatıyla ilgili sözcükleri kullanır.", [10, 11], "maarif", "08"),
    "ING-I04": (1, "Doğa, çevre, hava durumu ve bilimle ilgili sözcükleri kullanır.", [10, 11], "maarif", "08"),
    "ING-I05": (1, "Sağlık, spor, teknoloji ve medya ile ilgili sözcükleri kullanır.", [10, 11], "maarif", "08"),
    "ING-I06": (1, "Eş ve zıt anlamlılar, deyimsel fiiller, eşdizimler ve sözcük türetme bilgisini kullanır.", [10, 11], "maarif", "08"),
    "ING-I07": (2, "Zamanları, zaman ifadelerini ve düzensiz fiilleri doğru kullanır.", [9, 10], "maarif", "08"),
    "ING-I08": (2, "İsim, zamir, tanımlık, miktar sözcükleri, karşılaştırma ve edatları kullanır.", [9], "maarif", "08"),
    "ING-I09": (2, "Kipleri, bağlaçları, gerund ve mastar yapılarını ve soru eklerini kullanır.", [10], "maarif", "08"),
    "ING-I10": (2, "Edilgen yapı, koşul cümleleri, ilgi cümlecikleri ve dolaylı anlatımı kullanır.", [11], "maarif", "08"),
    "ING-I11": (3, "Tarife, fiyat listesi, hava raporu, afiş ve tablo gibi gerçek metinleri okur.", [9, 10], "maarif", "08"),
    "ING-I12": (3, "Günlük iletişim işlevlerini, diyalogları ve çeviriyi doğru kullanır.", [9, 10], "maarif", "08"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "aile": "ING-I01", "meslek": "ING-I01", "duygu": "ING-I01", "vucut": "ING-I01", "giyim": "ING-I01", "sifat2": "ING-I01",
    "ev": "ING-I02", "okul": "ING-I02", "yemek": "ING-I02", "kelime_egitim": "ING-I02",
    "sehir": "ING-I03", "seyahat": "ING-I03", "alisveris": "ING-I03", "kelime_toplum": "ING-I03", "kelime_is": "ING-I03",
    "doga": "ING-I04", "cevre": "ING-I04", "hava": "ING-I04", "kelime_bilim": "ING-I04",
    "saglik": "ING-I05", "spor": "ING-I05", "teknoloji": "ING-I05", "medya": "ING-I05",
    "es_anlam": "ING-I06", "zit_anlam": "ING-I06", "fiil1": "ING-I06", "sifat1": "ING-I06", "kelime_turetme": "ING-I06",
    "phrasal": "ING-I06", "make_do": "ING-I06", "fiil2": "ING-I06",
    "zamanlar": "ING-I07", "zaman_ifadesi": "ING-I07", "duzensiz_fiil": "ING-I07", "zaman_edati": "ING-I07", "tense_use": "ING-I07",
    "cogul": "ING-I08", "a_an": "ING-I08", "zamirler": "ING-I08", "miktar": "ING-I08", "karsilastirma": "ING-I08", "preposition": "ING-I08",
    "modal": "ING-I09", "gerund": "ING-I09", "soru_eki": "ING-I09", "baglac": "ING-I09", "gerund_inf": "ING-I09",
    "edilgen": "ING-I10", "kosul": "ING-I10", "ilgi_zamiri": "ING-I10", "dolayli": "ING-I10", "passive_form": "ING-I10",
    "conditional_type": "ING-I10", "relative_pronoun": "ING-I10", "reported_change": "ING-I10",
    "tarife": "ING-I11", "fiyat": "ING-I11", "hava_2": "ING-I11", "anket": "ING-I11", "acilis": "ING-I11", "ders_programi": "ING-I11",
    "afis": "ING-I11", "tarif": "ING-I11", "saat": "ING-I11",
    "diyalog": "ING-I12", "ceviri": "ING-I12", "islev": "ING-I12",
}

BECERI_AILELER = {"tarife", "fiyat", "hava_2", "anket", "acilis", "ders_programi", "afis", "tarif", "diyalog", "ceviri", "islev",
                  "zamanlar", "kosul", "edilgen", "dolayli", "tense_use", "reported_change", "conditional_type", "passive_form"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("zamanlar", "kural", "Simple Present Tense", "Simple Present Tense alışkanlıkları, genel doğruları ve düzenli tekrarlanan eylemleri anlatır; üçüncü tekil kişide (he, she, it) fiile -s/-es eklenir.", "Örneğin 'She walks to school every day.'", ["simple present", "every day"]),
    ("duzensiz_fiil", "kural", "düzensiz fiiller", "Düzensiz fiillerin geçmiş zaman (V2) ve üçüncü biçimleri (V3) -ed ekiyle değil, ezberlenmesi gereken özel biçimlerle yapılır.", "Örneğin go – went – gone, write – wrote – written.", ["v2", "v3"]),
    ("karsilastirma", "kural", "karşılaştırma sıfatları", "Tek heceli sıfatlarda karşılaştırma -er ve -est ekleriyle, uzun sıfatlarda 'more' ve 'the most' ile yapılır.", "Düzensiz biçimler: good – better – the best, bad – worse – the worst.", ["-er", "more"]),
    ("kosul", "kural", "koşul cümleleri", "Birinci tip koşul cümlesi gerçek bir olasılığı (If + present, will + V1), ikinci tip gerçek dışı bir şimdiki durumu (If + past, would + V1) anlatır.", "Örneğin 'If it rains, we will stay at home.'", ["if", "would"]),
    ("edilgen", "kural", "edilgen yapı", "Edilgen yapı 'be' fiilinin uygun biçimi ile fiilin üçüncü hâlinden (V3) oluşur; eylemi yapan önemli değilse ya da bilinmiyorsa kullanılır.", "Örneğin 'The bridge was built in 1990.'", ["be", "v3"]),
    ("modal", "kural", "kipler", "'Must' zorunluluk, 'should' tavsiye, 'can' yetenek ya da izin, 'might' düşük olasılık bildirir; kiplerden sonra fiil yalın hâlde gelir.", "'Mustn't' yasak, 'don't have to' zorunluluk olmadığını bildirir.", ["must", "should"]),
    ("tarife", "ilke", "tablo okuma", "Tarife ve çizelge sorularında istenen bilgi, ilgili satır ile sütunun kesiştiği hücreden okunur; süre hesaplarında başlangıç ve bitiş saatleri arasındaki fark alınır.", "Örneğin 09:15'te kalkıp 11:05'te varan otobüsün yolculuğu 1 saat 50 dakika sürer.", ["timetable", "süre"]),
]

# ------------------------------------------------------------------ hesaplanmış bilgiler (kodla)
_BIR = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
        "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
_ON = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
_SIRA = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth"}


def sayi_ing(n: int) -> str:
    if n < 20:
        return _BIR[n]
    if n < 100:
        return _ON[n // 10] + ("-" + _BIR[n % 10] if n % 10 else "")
    if n < 1000:
        return _BIR[n // 100] + " hundred" + (" and " + sayi_ing(n % 100) if n % 100 else "")
    return sayi_ing(n // 1000) + " thousand" + ((" and " if n % 1000 < 100 else " ") + sayi_ing(n % 1000) if n % 1000 else "")


def sira_ing(n: int) -> str:
    s = sayi_ing(n)
    bas, _, son = s.rpartition(" ") if " " in s else ("", "", s)
    if "-" in son:
        b2, _, son = son.rpartition("-")
        bas = (bas + " " if bas else "") + b2 + "-"
        ek = ""
    else:
        ek = " " if bas else ""
    if son in _SIRA:
        son = _SIRA[son]
    elif son.endswith("y"):
        son = son[:-1] + "ieth"
    else:
        son = son + "th"
    return (bas + ek if ek else bas) + son


def saat_ing(h: int, m: int) -> str:
    sa = sayi_ing(h % 12 or 12)
    if m == 0:
        return f"{sa} o'clock"
    if m == 15:
        return f"quarter past {sa}"
    if m == 30:
        return f"half past {sa}"
    if m == 45:
        return f"quarter to {sayi_ing((h + 1) % 12 or 12)}"
    if m < 30:
        return f"{sayi_ing(m)} past {sa}"
    return f"{sayi_ing(60 - m)} to {sayi_ing((h + 1) % 12 or 12)}"


def hesap_bilgileri(kota, r, adim):
    out = []
    sayilar = list(range(21, 1000)) + [1000 * k + j for k in range(1, 10) for j in (0, 5, 50, 250, 500)]
    r.shuffle(sayilar)
    saatler = [(h, m) for h in range(1, 13) for m in range(5, 60, 5)] + [(h, 0) for h in range(1, 13)]
    r.shuffle(saatler)
    sira = list(range(1, 101))
    r.shuffle(sira)
    pay_saat, pay_sira = min(len(saatler), kota // 6), min(len(sira), kota // 8)
    for h, m in saatler[:pay_saat]:
        out.append(dict(kod="ING-I11", anahtar=f"saat {h}:{m:02d}", soru=f"Saat {h}:{m:02d} İngilizcede nasıl söylenir?",
                        bilgi=f"Saat {h}:{m:02d} İngilizcede '{saat_ing(h, m)}' olarak söylenir.",
                        aciklama="Yarım saate kadar 'past', yarım saatten sonra bir sonraki saate göre 'to' kullanılır; 15 dakika 'quarter', 30 dakika 'half' ile söylenir."))
    for n in sira[:pay_sira]:
        out.append(dict(kod="ING-I08", anahtar=f"sıra {n}", soru=f"{n}. (sıra sayısı) İngilizcede nasıl yazılır?",
                        bilgi=f"{n}. sıra sayısı İngilizcede '{sira_ing(n)}' olarak yazılır.",
                        aciklama="Sıra sayıları çoğunlukla -th ekiyle yapılır; first, second, third, fifth, eighth, ninth ve twelfth düzensizdir."))
    for n in sayilar:
        if len(out) >= kota:
            break
        out.append(dict(kod="ING-I08", anahtar=f"sayı {n}", soru=f"{n} sayısı İngilizcede nasıl yazılır?",
                        bilgi=f"{n} sayısı İngilizcede '{sayi_ing(n)}' olarak yazılır.",
                        aciklama="21–99 arasındaki bileşik sayılar kısa çizgiyle yazılır; İngiliz İngilizcesinde yüzlerden sonra 'and' kullanılır."))
    return out[:kota]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
