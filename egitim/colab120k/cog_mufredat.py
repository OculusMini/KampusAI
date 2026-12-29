"""Coğrafya — Maarif uyumlu müfredat haritası (4 ünite · 11 öğrenme çıktısı), aile eşlemesi, temel ilkeler ve hesaplanmış bilgiler.

Adım 9. Öğrenme çıktısı kodları (COG-Cxx) bu veri setinin iç kodlarıdır. Aileler: 100K coğrafya aileleri (colab100k/sablonlar/geo*.py)
ve Adım 9'da yazılan tablolar (sablon120/cog9.py). Hesaplanmış bilgiler (yerel saat, ölçek, sıcaklık-yükselti, güneş açısı,
nüfus yoğunluğu) koddan gelir.
"""
from fractions import Fraction as F

UNITELER = {
    1: dict(ad="1. Ünite: Doğal Sistemler", maarif_tema="Doğal Sistemler ve Süreçler", siniflar=[9, 10]),
    2: dict(ad="2. Ünite: Beşerî Sistemler", maarif_tema="Beşerî Sistemler ve Süreçler", siniflar=[9, 10]),
    3: dict(ad="3. Ünite: Ekonomik Faaliyetler", maarif_tema="Ekonomik Faaliyetler ve Etkileri", siniflar=[11]),
    4: dict(ad="4. Ünite: Küresel Ortam ve Çevre", maarif_tema="Küresel Ortam; Çevre ve Toplum", siniflar=[11, 12]),
}

KAZANIMLAR = {
    "COG-C01": (1, "Harita bilgisini ve ölçek hesaplarını kullanır.", [9], "maarif", "09"),
    "COG-C02": (1, "Dünya'nın şekli ve hareketlerinin sonuçlarını (yerel saat, güneş ışınlarının açısı) hesaplar.", [9], "maarif", "09"),
    "COG-C03": (1, "İklim elemanlarını, iklim tiplerini ve iklim verilerini yorumlar.", [9], "maarif", "09"),
    "COG-C04": (1, "Yer şekillerini, iç ve dış kuvvetleri ve kayaçları açıklar.", [10], "maarif", "09"),
    "COG-C05": (1, "Türkiye'nin su kaynaklarını (göl, akarsu, baraj) tanır.", [10], "maarif", "09"),
    "COG-C06": (1, "Toprak türlerini ve oluşum koşullarını açıklar.", [10], "maarif", "09"),
    "COG-C07": (2, "Nüfus özelliklerini, nüfus hesaplarını ve göçleri yorumlar.", [10], "maarif", "09"),
    "COG-C08": (2, "Türkiye'nin bölgelerini, illerini ve doğal turizm alanlarını tanır.", [9, 10], "maarif", "09"),
    "COG-C09": (3, "Tarım, madencilik, sanayi ve enerji faaliyetlerinin dağılışını açıklar.", [11], "maarif", "09"),
    "COG-C10": (4, "Küresel ortamda ülkeleri, kıtaları ve önemli coğrafi unsurları tanır.", [11, 12], "maarif", "09"),
    "COG-C11": (4, "Doğal afetlerin nedenlerini ve Türkiye'deki dağılışını açıklar.", [11], "maarif", "09"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "harita_kavram": "COG-C01", "olcek": "COG-C01", "harita_tur": "COG-C01",
    "yerel_saat": "COG-C02", "gunes_acisi": "COG-C02",
    "iklim": "COG-C03", "iklim_veri": "COG-C03", "iklim_tablosu": "COG-C03", "ruzgar": "COG-C03", "fiziki_hesap": "COG-C03",
    "iklim_alet": "COG-C03", "yagis_tur": "COG-C03",
    "yer_sekli": "COG-C04", "dag": "COG-C04", "jeoloji": "COG-C04", "kayac": "COG-C04", "ova_bolge": "COG-C04",
    "gol": "COG-C05", "akarsu": "COG-C05", "baraj": "COG-C05", "toprak_tur": "COG-C06",
    "nufus": "COG-C07", "nufus_kavram": "COG-C07", "nufus_tablosu": "COG-C07", "goc_tur": "COG-C07", "kiyi_tip": "COG-C04",
    "bolge": "COG-C08", "il_bolge": "COG-C08", "dogal_yer": "COG-C08",
    "tarim": "COG-C09", "maden": "COG-C09", "uretim": "COG-C09", "ekonomik_faaliyet": "COG-C09", "sanayi_yer": "COG-C09",
    "enerji_kaynak": "COG-C09", "dag_bolge": "COG-C04", "milli_park": "COG-C08", "ulke_kita": "COG-C10", "dunya_rekor": "COG-C10", "afet_tur": "COG-C11",
}

BECERI_AILELER = {"olcek", "yerel_saat", "gunes_acisi", "iklim_veri", "iklim_tablosu", "fiziki_hesap", "nufus", "nufus_tablosu",
                  "uretim", "yagis_tur", "afet_tur", "goc_tur"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("yerel_saat", "kural", "yerel saat farkı", "Dünya kendi ekseni etrafındaki dönüşünü 24 saatte tamamladığından iki meridyen arasındaki 1° boylam farkı 4 dakikalık yerel saat farkına karşılık gelir; doğudaki yerin yerel saati ileridir.", "15° boylam farkı 1 saatlik yerel saat farkı demektir.", ["boylam", "4 dakika"]),
    ("olcek", "formül", "ölçek", "Gerçek uzunluk, haritadaki uzunluğun ölçek paydasıyla çarpılmasıyla bulunur: $Gerçek\\ uzunluk = Harita\\ uzunluğu \\times Ölçek\\ paydası$.", "Ölçek paydası küçüldükçe ölçek büyür ve harita daha ayrıntılı olur.", ["ölçek", "payda"]),
    ("gunes_acisi", "formül", "güneş ışınlarının geliş açısı", "21 Mart ve 23 Eylül'de öğle vakti güneş ışınlarının geliş açısı $90° - enlem$ bağıntısıyla bulunur; 21 Haziran'da Kuzey Yarım Küre'de bu değere 23°27' eklenir, 21 Aralık'ta çıkarılır.", "Güneş ışınları yılda iki kez Ekvator'a dik gelir.", ["geliş açısı", "enlem"]),
    ("fiziki_hesap", "kural", "sıcaklığın yükseltiyle azalması", "Troposferde yükseldikçe sıcaklık her 100 metrede ortalama 0,5 °C azalır.", "Bu nedenle aynı enlemdeki yüksek yerler daha soğuktur.", ["100 m", "0,5"]),
    ("nufus", "formül", "aritmetik nüfus yoğunluğu", "Aritmetik nüfus yoğunluğu, toplam nüfusun yüzölçümüne bölünmesiyle bulunur ve km² başına düşen kişi sayısını gösterir.", "Fizyolojik yoğunlukta nüfus tarım alanına bölünür.", ["yoğunluk", "km²"]),
    ("iklim", "tanım", "iklim", "İklim, bir yerde uzun yıllar boyunca görülen ortalama hava koşullarıdır; hava durumu ise kısa süreli atmosfer olaylarını ifade eder.", "İklim tipleri sıcaklık ve yağışın yıl içindeki dağılışına göre belirlenir.", ["iklim", "hava durumu"]),
]


def _dakika(d):
    h, m = divmod(d % (24 * 60), 60)
    return f"{h:02d}.{m:02d}"


def _sayi(x):
    x = F(x)
    if x.denominator == 1:
        return f"{x.numerator:,}".replace(",", ".")
    return str(float(x)).replace(".", ",")


def hesap_bilgileri(kota, r, adim):
    out, gor = [], set()
    # 1) yerel saat (boylam farkı × 4 dk)
    n_saat = kota * 30 // 100
    while len(out) < n_saat:
        b1, b2 = r.randint(1, 180), r.randint(1, 180)
        y1, y2 = r.choice("DB"), r.choice("DB")
        if (b1, y1, b2, y2) in gor or (b1 == b2 and y1 == y2):
            continue
        gor.add((b1, y1, b2, y2))
        bb1, bb2 = (b1 if y1 == "D" else -b1), (b2 if y2 == "D" else -b2)
        fark = abs(bb1 - bb2)
        saat = r.randint(0, 23) * 60 + r.choice([0, 15, 30, 45])
        s2 = saat + (bb2 - bb1) * 4
        ad = lambda b, y: f"{b}° {'doğu' if y == 'D' else 'batı'}"
        out.append(dict(kod="COG-C02", anahtar=f"saat {b1}{y1}-{b2}{y2}",
                        soru=f"{ad(b1, y1)} meridyeninde yerel saat {_dakika(saat)} iken {ad(b2, y2)} meridyeninde yerel saat kaçtır?",
                        bilgi=f"{ad(b1, y1)} meridyeninde yerel saat {_dakika(saat)} iken {ad(b2, y2)} meridyeninde yerel saat {_dakika(s2)} olur (boylam farkı {fark}°, saat farkı {fark * 4} dakika).",
                        aciklama="1° boylam farkı 4 dakikadır; doğudaki yerin saati ileridir."))
    # 2) ölçek
    n_olcek = kota * 25 // 100
    while len(out) < n_saat + n_olcek:
        payda = r.choice([5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000, 2000000, 4000000])
        cm = F(r.randint(1, 40), r.choice([1, 2]))
        if (payda, cm) in gor:
            continue
        gor.add((payda, cm))
        km = cm * payda / 100000
        out.append(dict(kod="COG-C01", anahtar=f"ölçek {payda}-{cm}",
                        soru=f"1/{_sayi(payda)} ölçekli bir haritada {_sayi(cm)} cm olarak gösterilen uzaklık gerçekte kaç km'dir?",
                        bilgi=f"1/{_sayi(payda)} ölçekli haritada {_sayi(cm)} cm, gerçekte {_sayi(km)} km'dir.",
                        aciklama="Gerçek uzunluk = harita uzunluğu × ölçek paydası; 1 km = 100.000 cm."))
    # 3) sıcaklık-yükselti
    n_sic = kota * 15 // 100
    while len(out) < n_saat + n_olcek + n_sic:
        h1, h2 = r.randint(0, 20) * 100, r.randint(0, 40) * 100
        t1 = r.randint(-5, 30)
        if h1 == h2 or (h1, h2, t1) in gor:
            continue
        gor.add((h1, h2, t1))
        t2 = F(t1) - F(h2 - h1, 200)
        out.append(dict(kod="COG-C03", anahtar=f"sıcaklık {h1}-{h2}-{t1}",
                        soru=f"{h1} m yükseltideki sıcaklığın {t1} °C olduğu bir dağda {h2} m yükseltideki sıcaklık yaklaşık kaç °C'dir?",
                        bilgi=f"{h1} m'de sıcaklık {t1} °C iken {h2} m yükseltide sıcaklık yaklaşık {_sayi(t2)} °C olur.",
                        aciklama="Her 100 m yükseltide sıcaklık ortalama 0,5 °C değişir."))
    # 4) güneş açısı (21 Mart / 21 Haziran / 21 Aralık, Kuzey Yarım Küre)
    for enlem in range(24, 67):
        for tarih, ek in (("21 Mart", 0), ("21 Haziran", 1), ("21 Aralık", -1)):
            if len(out) >= kota * 85 // 100:
                break
            dak = (90 - enlem) * 60 + ek * (23 * 60 + 27)
            aci = f"{dak // 60}°{dak % 60:02d}'" if dak % 60 else f"{dak // 60}°"
            imza = (tarih, frozenset({enlem, dak // 60, dak % 60}))
            if imza in gor:      # 25° → 65° ile 65° → 25° gibi ayna çiftler yakın tekrar sayılır
                continue
            gor.add(imza)
            out.append(dict(kod="COG-C02", anahtar=f"açı {enlem}-{tarih}",
                            soru=f"{enlem}° kuzey enleminde {tarih} günü öğle vakti güneş ışınlarının geliş açısı kaç derecedir?",
                            bilgi=f"{enlem}° kuzey enleminde {tarih} günü öğle vakti güneş ışınlarının geliş açısı {aci} olur.",
                            aciklama="21 Mart'ta açı 90° − enlem; 21 Haziran'da buna 23°27' eklenir, 21 Aralık'ta çıkarılır."))
    # 5) nüfus yoğunluğu
    while len(out) < kota:
        alan = r.choice([500, 1000, 2000, 2500, 4000, 5000, 8000, 10000, 20000, 25000, 40000, 50000])
        yog = r.randint(5, 400)
        if (alan, yog) in gor:
            continue
        gor.add((alan, yog))
        out.append(dict(kod="COG-C07", anahtar=f"yoğunluk {alan}-{yog}",
                        soru=f"Yüzölçümü {_sayi(alan)} km², nüfusu {_sayi(alan * yog)} olan bir ilin aritmetik nüfus yoğunluğu kaçtır?",
                        bilgi=f"Yüzölçümü {_sayi(alan)} km² ve nüfusu {_sayi(alan * yog)} olan ilin aritmetik nüfus yoğunluğu km² başına {yog} kişidir.",
                        aciklama="Aritmetik nüfus yoğunluğu = nüfus ÷ yüzölçümü."))
    return out[:kota]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
