"""Uzman sistemi (sos) — Coğrafya beceri temelli veri soruları: iklim tablosu ve nüfus tablosu yorumlama.

Değerler her soruda üretilir; iklim tipi üretim kalıbından, hesaplar koddan bellidir.
"""
import math

from cekirdek import Soru, m
from kayit import Kayit
from .ortak import kontrol

KAYIT = Kayit("cografya", "COG")
K = KAYIT

AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
MEVSIM = {"Kış": [11, 0, 1], "İlkbahar": [2, 3, 4], "Yaz": [5, 6, 7], "Sonbahar": [8, 9, 10]}
# iklim: (ocak sıcaklığı aralığı, temmuz aralığı, aylık yağış aralıkları (Oca..Ara))
IKLIM = {
    "Akdeniz iklimi": ((8, 12), (26, 29), [(110, 190), (90, 150), (60, 100), (35, 60), (20, 40), (5, 15), (0, 6), (0, 8), (8, 25), (40, 80), (80, 140), (120, 200)]),
    "Karadeniz iklimi": ((5, 8), (20, 23), [(70, 110), (55, 85), (50, 75), (45, 65), (45, 65), (50, 75), (40, 70), (55, 85), (90, 140), (120, 190), (110, 160), (90, 130)]),
    "Karasal iklim": ((-3, 2), (21, 25), [(30, 45), (25, 40), (30, 45), (35, 50), (40, 55), (25, 35), (5, 15), (3, 10), (10, 20), (20, 35), (25, 40), (35, 50)]),
    "Sert karasal iklim": ((-14, -7), (17, 21), [(20, 35), (20, 35), (30, 45), (50, 65), (65, 85), (45, 60), (20, 35), (15, 25), (15, 30), (30, 45), (25, 40), (20, 35)]),
}
YANLIS_IKLIM = ["Muson iklimi", "Ekvatoral iklim", "Çöl iklimi", "Tundra iklimi", "Okyanusal iklim"]
OZELLIK = {
    "Akdeniz iklimi": "Yazlar sıcak ve kurak, kışlar ılık ve yağışlı; yağış kış mevsiminde toplanmış.",
    "Karadeniz iklimi": "Her mevsim yağışlı, yaz ile kış arasındaki sıcaklık farkı az; en çok yağış sonbaharda.",
    "Karasal iklim": "Kışlar soğuk, yazlar sıcak ve kurak; yıllık yağış az ve en çok ilkbaharda.",
    "Sert karasal iklim": "Kışlar çok soğuk ve uzun, yazlar serin; yağış en çok ilkbaharda ve yaz başında.",
}


def istasyon(r, tip):
    (o1, o2), (t1, t2), yg = IKLIM[tip]
    ocak, temmuz = r.randint(o1, o2), r.randint(t1, t2)
    sic = []
    for i in range(12):
        w = (1 - math.cos(math.pi * min(i, 12 - i) / 6)) / 2
        sic.append(round(ocak + (temmuz - ocak) * w + r.uniform(-0.8, 0.8)))
    sic[0], sic[6] = ocak, temmuz
    yag = [r.randint(a, b) for a, b in yg]
    return sic, yag


def tablo_metni(sic, yag):
    return ("| Ay | " + " | ".join(AYLAR) + " |\n|---|" + "---|" * 12 + "\n"
            "| Sıcaklık (°C) | " + " | ".join(str(x) for x in sic) + " |\n"
            "| Yağış (mm) | " + " | ".join(str(x) for x in yag) + " |")


@K.aile(kod="9.3", sinif=9, unite="Doğal Sistemler ve Süreçler — iklim (veri)", kazanim="İklim verilerini yorumlama (beceri)", formlar=6, sekil=(1, 4))
def iklim_tablosu(r, f):
    tip = r.choice(list(IKLIM))
    sic, yag = istasyon(r, tip)
    giris = r.choice(["Tabloda bir meteoroloji istasyonunun aylık ortalama sıcaklık ve yağış değerleri verilmiştir.",
                      "Bir öğrenci, araştırma ödevi için bir istasyonun aylık ortalama sıcaklık ve yağış verilerini tabloya geçirmiştir.",
                      "Aşağıdaki tablo, bir yerleşim yerinde ölçülen aylık ortalama sıcaklık ve yağış değerlerini göstermektedir.",
                      "Bir istasyonda uzun yıllar boyunca ölçülen aylık ortalama değerler tabloda verilmiştir."])
    metin = giris + "\n\n" + tablo_metni(sic, yag) + "\n\n"
    sekil = ("tablo", dict(basliklar=["Ay"] + AYLAR, satirlar=[["°C"] + [str(x) for x in sic], ["mm"] + [str(x) for x in yag]]))
    ver = "Sıcaklık: " + ", ".join(map(str, sic)) + " · Yağış: " + ", ".join(map(str, yag))
    mevsim = {k: sum(yag[i] for i in v) for k, v in MEVSIM.items()}
    if f in (0, 1):
        dogru = tip
        so = Soru((metin if f == 0 else giris + "\n\n") + "Bu istasyonda görülen iklim tipi aşağıdakilerden hangisidir?",
                  cozum=[f"En soğuk ay (Ocak) {sic[0]} °C, en sıcak ay (Temmuz) {sic[6]} °C; yıllık sıcaklık farkı {max(sic) - min(sic)} °C.",
                         "Mevsimlik yağış: " + ", ".join(f"{k} {v} mm" for k, v in mevsim.items()) + f"; yıllık toplam {sum(yag)} mm.",
                         OZELLIK[tip], f"Bu özellikler {tip} ile uyumludur."],
                  sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample([x for x in IKLIM if x != tip] + YANLIS_IKLIM, 4),
                  bicim=lambda t: t, sirali=False)
    elif f in (2, 4):
        v = max(sic) - min(sic)
        so = Soru((metin if f == 2 else giris + "\n\n") + "Bu istasyonda yıllık sıcaklık farkı kaç °C'dir?", v, [],
                  [f"Yıllık sıcaklık farkı = en sıcak ayın ortalaması − en soğuk ayın ortalaması.",
                   f"En sıcak ay: {max(sic)} °C, en soğuk ay: {min(sic)} °C.", f"${max(sic)} - ({min(sic)}) = {v}$ °C."], f"${v}$ °C",
                  secenekler=[v] + [v + d for d in (-6, -3, 3, 6)], bicim=lambda t: m(str(t)) + " °C", sirali=True)
    elif f == 3:
        sirali = sorted(mevsim.items(), key=lambda x: -x[1])
        kontrol(sirali[0][1] - sirali[1][1] >= 15)
        dogru = sirali[0][0]
        so = Soru(metin + "Bu istasyonda en fazla yağış hangi mevsimde düşmektedir?",
                  cozum=["Mevsimler: Kış (Ara-Oca-Şub), İlkbahar (Mar-Nis-May), Yaz (Haz-Tem-Ağu), Sonbahar (Eyl-Eki-Kas)."] +
                        [f"{k}: {' + '.join(str(yag[i]) for i in v)} = {mevsim[k]} mm" for k, v in MEVSIM.items()] +
                        [f"En büyük toplam: {dogru} ({mevsim[dogru]} mm)."],
                  sonuc=dogru, dogru=dogru, secenekler=list(MEVSIM) + ["Yıl boyunca eşit"], bicim=lambda t: t, sirali=False)
    else:
        v = sum(yag)
        so = Soru(metin + "Bu istasyonun yıllık toplam yağış miktarı kaç mm'dir?", v, [],
                  ["Yıllık toplam yağış, 12 ayın yağış değerlerinin toplamıdır.", " + ".join(map(str, yag)) + f" = {v} mm."], f"${v}$ mm",
                  secenekler=[v] + [v + d for d in (-40, -20, 20, 40)], bicim=lambda t: m(str(t)) + " mm", sirali=True)
    if f in (1, 4):
        so.sekil = sekil
        so.verilenler = ver
    return so


SEHIR = ["A", "B", "C", "D", "E"]


@K.aile(kod="9.4", sinif=9, unite="Beşerî Sistemler ve Süreçler — nüfus (veri)", kazanim="Nüfus verilerini yorumlama (beceri)", formlar=5, sekil=(4,))
def nufus_tablosu(r, f):
    if f == 0:
        toplam = r.randrange(200, 2000) * 1000
        oran = r.randrange(30, 95)
        kent = toplam * oran // 100
        yer = r.choice(["ilin", "ülkenin", "bölgenin", "ilçenin"])
        return Soru(r.choice([f"Bir {yer} toplam nüfusu {toplam} kişidir. Bu nüfusun {kent} kişisi kentlerde, geri kalanı kırsal alanda yaşamaktadır.",
                              f"Toplam nüfusu {toplam} olan bir {yer[:-3] if yer != 'ülkenin' else 'ülke'}de kentlerde yaşayanların sayısı {kent} kişidir.",
                              f"Bir {yer} nüfus verileri: toplam nüfus {toplam}, kent nüfusu {kent}."]) +
                    "\n\n" + r.choice(["Buna göre kentleşme oranı yüzde kaçtır?", "Bu verilere göre kentleşme oranı yüzde kaçtır?",
                                        "Kentlerde yaşayan nüfusun toplam nüfusa oranı yüzde kaçtır?"]), oran, [],
                    ["Kentleşme oranı = kent nüfusu ÷ toplam nüfus × 100.", f"${kent} \\div {toplam} \\times 100 = {oran}$."], f"%{oran}",
                    secenekler=[oran] + [oran + d for d in (-10, -5, 5, 10) if 0 < oran + d <= 100], bicim=lambda t: f"%{t}", sirali=True)
    if f == 1:
        ilk = r.randrange(100, 900) * 1000
        oran = r.choice([x for x in range(-20, 41, 2) if x])
        son = ilk * (100 + oran) // 100
        kontrol(son * 100 == ilk * (100 + oran))
        y1 = r.randrange(1990, 2015, 5)
        return Soru(f"| Yıl | Nüfus |\n|---|---|\n| {y1} | {ilk} |\n| {y1 + 10} | {son} |\n\n" +
                    r.choice([f"Tabloda bir ilçenin iki sayım yılındaki nüfusu verilmiştir. Bu ilçenin nüfusu {y1}–{y1 + 10} arasında yüzde kaç değişmiştir?",
                              f"Tablo bir kasabanın {y1} ve {y1 + 10} yıllarındaki nüfusunu göstermektedir. Nüfustaki değişim oranı yüzde kaçtır?",
                              f"Bir ilin iki nüfus sayımı sonucu tabloda verilmiştir. {y1}'den {y1 + 10}'a nüfus yüzde kaç değişmiştir?"]), oran, [],
                    ["Değişim oranı = (son nüfus − ilk nüfus) ÷ ilk nüfus × 100.", f"$({son} - {ilk}) \\div {ilk} \\times 100 = {oran}$."],
                    f"%{oran}", secenekler=[oran] + [oran + d for d in (-10, -4, 4, 10)], bicim=lambda t: f"%{t}", sirali=True)
    if f == 2:
        calisan = r.randrange(40, 90) * 10000
        bagimli_oran = r.randrange(30, 90)
        bagimli = calisan * bagimli_oran // 100
        cocuk = bagimli * r.randrange(55, 85) // 100
        yasli = bagimli - cocuk
        return Soru(f"| Yaş grubu | Nüfus |\n|---|---|\n| 0–14 | {cocuk} |\n| 15–64 | {calisan} |\n| 65 ve üzeri | {yasli} |\n\n" +
                    r.choice(["Tabloda bir ülkenin yaş gruplarına göre nüfusu verilmiştir. Bu ülkede bağımlı nüfus oranı yüzde kaçtır?",
                              "Bir ilin yaş gruplarına göre nüfus dağılımı tabloda verilmiştir. Çalışma çağındaki nüfusa göre bağımlı nüfus oranı yüzde kaçtır?",
                              "Tablodaki verilere göre bu ülkede her 100 çalışma çağındaki kişiye kaç bağımlı kişi düşmektedir (yüzde olarak)?"]), bagimli_oran, [],
                    ["Bağımlı nüfus oranı = (0–14 yaş + 65 yaş ve üzeri) ÷ 15–64 yaş nüfusu × 100.",
                     f"${cocuk} + {yasli} = {bagimli}$.", f"${bagimli} \\div {calisan} \\times 100 = {bagimli_oran}$."], f"%{bagimli_oran}",
                    secenekler=[bagimli_oran] + [bagimli_oran + d for d in (-12, -6, 6, 12)], bicim=lambda t: f"%{t}", sirali=True)
    if f == 3:
        alan = r.randrange(2, 40) * 500
        yog = r.randrange(15, 400)
        nufus = alan * yog
        return Soru(r.choice([f"Yüz ölçümü {alan} km² olan bir ilin nüfusu {nufus} kişidir.", f"Nüfusu {nufus} kişi olan bir ilçenin yüz ölçümü {alan} km²'dir.",
                              f"Bir bölgenin yüz ölçümü {alan} km², nüfusu ise {nufus} kişidir."]) + "\n\n" +
                    r.choice(["Buna göre aritmetik nüfus yoğunluğu (kişi/km²) kaçtır?", "Bu yerin km²'ye düşen ortalama kişi sayısı kaçtır?"]), yog, [],
                    ["Aritmetik nüfus yoğunluğu = nüfus ÷ yüz ölçümü.", f"${nufus} \\div {alan} = {yog}$ kişi/km²."], f"${yog}$ kişi/km²",
                    secenekler=[yog] + [yog + d for d in (-20, -10, 10, 20) if yog + d > 0], bicim=lambda t: m(str(t)), sirali=True)
    satir, yogluk = [], {}
    for s in SEHIR:
        alan = r.randrange(2, 30) * 1000
        yog = r.randrange(20, 300)
        satir.append([s, str(alan), str(alan * yog)])
        yogluk[s] = yog
    sir = sorted(yogluk.items(), key=lambda x: -x[1])
    kontrol(sir[0][1] - sir[1][1] >= 5)
    dogru = sir[0][0]
    so = Soru("Görseldeki tabloda beş ilin yüz ölçümü (km²) ve nüfusu verilmiştir. Aritmetik nüfus yoğunluğu en fazla olan il hangisidir?",
              cozum=["Aritmetik nüfus yoğunluğu = nüfus ÷ yüz ölçümü."] + [f"{s}: {n} ÷ {a} = {yogluk[s]} kişi/km²" for s, a, n in satir] +
                    [f"En büyük değer: {dogru} ({yogluk[dogru]} kişi/km²)."],
              sonuc=dogru, dogru=dogru, secenekler=SEHIR[:], bicim=lambda t: t, sirali=False)
    so.sekil = ("tablo", dict(basliklar=["İl", "Yüz ölçümü (km²)", "Nüfus"], satirlar=satir))
    so.verilenler = "; ".join(f"{s}: {a} km², {n} kişi" for s, a, n in satir)
    return so
