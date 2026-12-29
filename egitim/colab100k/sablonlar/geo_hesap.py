"""Coğrafya — kodla hesaplanan aileler: ölçek, yerel saat, Güneş ışınlarının geliş açısı, nüfus, iklim verileri, yükselti, nem, eğim, üretim grafikleri."""
from fractions import Fraction as F

from cekirdek import Soru, m
from .formul import fs as sayi
from .geo import KAYIT as K
from .ortak import kontrol


def nokta(x):
    return f"{int(x):,}".replace(",", ".")


def metin_sec(soru, dogru, yanlis, cozum, r, sekil=None, ver=""):
    y = [x for x in dict.fromkeys(yanlis) if x != dogru]
    kontrol(len(y) >= 4)
    return Soru(soru, cozum=cozum, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False, sekil=sekil, verilenler=ver)


OLCEK = [25000, 50000, 100000, 200000, 250000, 500000, 1000000, 2000000]


@K.aile(kod="9.2", sinif=9, unite="Harita Bilgisi", kazanim="Ölçek hesapları", formlar=7, sekil=(5, 6))
def olcek(r, f):
    N = r.choice(OLCEK)
    cm = r.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 15])
    km = F(cm * N, 100000)
    kontrol(km.denominator in (1, 2, 4))
    if f in (0, 5):
        soru = f"1/{nokta(N)} ölçekli bir haritada iki nokta arası {cm} cm'dir. Bu iki nokta arasındaki gerçek uzaklık kaç km'dir?"
        so = Soru(soru, km, [km * 10, km / 10, F(cm * N, 1000), km * 2], ["Gerçek uzunluk = harita uzunluğu × ölçek paydası.", f"${cm} \\cdot {nokta(N)}$ cm $= {sayi(km)}$ km."],
                  f"${sayi(km)}$ km", bicim=lambda t: m(sayi(t)) + " km", pozitif=True, ince_adim=True)
        if f == 5:
            so.soru = f"Tabloda bir haritanın ölçeği ve haritada ölçülen bir uzunluk verilmiştir. Bu uzunluğun gerçekteki karşılığı kaç km'dir?"
            so.sekil = ("tablo", dict(basliklar=["Harita ölçeği", "Haritadaki uzunluk"], satirlar=[[f"1/{nokta(N)}", f"{cm} cm"]]))
            so.verilenler = f"Ölçek 1/{nokta(N)}, {cm} cm."
        return so
    if f == 1:
        return Soru(f"Gerçekte {sayi(km)} km olan bir uzaklık 1/{nokta(N)} ölçekli haritada kaç cm ile gösterilir?", cm, [cm * 10, F(cm, 10), cm * 2, cm + 5],
                    [f"Harita uzunluğu = gerçek uzunluk ÷ ölçek paydası: ${sayi(km)}$ km $= {nokta(km * 100000)}$ cm; $\\div {nokta(N)} = {cm}$ cm."], f"${cm}$ cm",
                    bicim=lambda t: m(sayi(t)) + " cm", pozitif=True, ince_adim=True)
    if f == 2:
        N2 = r.choice([x for x in OLCEK if x != N])
        v = F(N, N2) * cm
        kontrol(F(v).denominator in (1, 2, 4, 5, 10))
        return Soru(f"1/{nokta(N)} ölçekli haritada {cm} cm olan bir uzunluk, 1/{nokta(N2)} ölçekli haritada kaç cm olur?", v, [F(N2, N) * cm, v * 2, v / 2, cm],
                    ["Gerçek uzunluk aynıdır; harita uzunluğu ölçek paydasıyla ters orantılıdır.", f"${cm} \\cdot \\frac{{{nokta(N)}}}{{{nokta(N2)}}} = {sayi(v)}$ cm."],
                    f"${sayi(v)}$ cm", bicim=lambda t: m(sayi(t)) + " cm", pozitif=True, ince_adim=True)
    if f == 3:
        ols = r.sample(OLCEK, 5)
        d = f"1/{nokta(min(ols))}"
        return metin_sec("Aşağıdaki ölçeklerden hangisiyle çizilen haritada ayrıntı en fazladır (ölçek en büyüktür)?", d, [f"1/{nokta(x)}" for x in ols],
                         ["Ölçek paydası küçüldükçe ölçek büyür ve ayrıntı artar.", f"En büyük ölçek: {d}."], r)
    if f == 4:
        alan = cm * cm
        v = F(alan * N * N, 10 ** 10)
        kontrol(v.denominator in (1, 2, 4))
        return Soru(f"1/{nokta(N)} ölçekli haritada {alan} cm² olarak ölçülen bir alanın gerçek yüzölçümü kaç km²'dir?", v, [v * 10, F(alan * N, 100000), v / 100, v * 2],
                    ["Alan hesabında ölçek paydasının karesi kullanılır.", f"${alan} \\cdot {nokta(N)}^2$ cm² $= {sayi(v)}$ km²."], f"${sayi(v)}$ km²",
                    bicim=lambda t: m(sayi(t)) + " km²", pozitif=True, ince_adim=True)
    ols = sorted(r.sample(OLCEK, 3))
    sek = ("tablo", dict(basliklar=["Harita", "Ölçek"], satirlar=[[h, f"1/{nokta(o)}"] for h, o in zip("KLM", ols)]))
    v = F(ols[2], ols[0])
    return Soru("Tabloda üç haritanın ölçekleri verilmiştir. Aynı uzunluk K haritasında M haritasındakinin kaç katı büyüklükte gösterilir?", v, [1 / v, v * 2, v / 2, F(ols[1], ols[0])],
                ["Harita uzunluğu ölçek paydasıyla ters orantılıdır.", f"$\\frac{{{nokta(ols[2])}}}{{{nokta(ols[0])}}} = {sayi(v)}$."], f"${sayi(v)}$", pozitif=True,
                sekil=sek, verilenler=f"K 1/{nokta(ols[0])}, L 1/{nokta(ols[1])}, M 1/{nokta(ols[2])}.")


def saat(dk):
    dk %= 24 * 60
    return f"{dk // 60:02d}.{dk % 60:02d}"


def boy(x):
    return "0° (başlangıç)" if x == 0 else f"{abs(x)}° {'doğu' if x > 0 else 'batı'}"


@K.aile(kod="9.2", sinif=9, unite="Dünya'nın Şekli ve Hareketleri", kazanim="Yerel saat hesapları", formlar=6, sekil=(4, 5))
def yerel_saat(r, f):
    b1, b2 = r.sample(range(-120, 151, 5), 2)
    t1 = r.randrange(6 * 60, 18 * 60, 30)
    fark = (b2 - b1) * 4
    t2 = t1 + fark
    if f in (0, 4):
        so = Soru(f"{boy(b1)} meridyeninde yerel saat {saat(t1)} iken {boy(b2)} meridyeninde yerel saat kaçtır?", cozum=[
            "Her 1° boylam farkı için yerel saat farkı 4 dakikadır; doğudaki yerin saati ileridir.", f"Fark: ${abs(b2 - b1)} \\cdot 4 = {abs(fark)}$ dk → {saat(t2)}."],
                  sonuc=saat(t2), dogru=saat(t2), secenekler=[saat(t2), saat(t1 - fark), saat(t2 + 60), saat(t2 - 60), saat(t1 + abs(fark) // 2)], bicim=lambda t: t, sirali=False)
        if f == 4:
            so.soru = "Tabloda iki merkezin boylamları ve birinin yerel saati verilmiştir. Diğer merkezdeki yerel saat kaçtır?"
            so.sekil = ("tablo", dict(basliklar=["Merkez", "Boylam", "Yerel saat"], satirlar=[["K", boy(b1), saat(t1)], ["L", boy(b2), "?"]]))
            so.verilenler = f"K: {boy(b1)}, {saat(t1)}; L: {boy(b2)}."
        kontrol(len(set(so.secenekler)) == 5)
        return so
    if f == 1:
        v = abs(fark)
        return Soru(f"{boy(b1)} ile {boy(b2)} meridyenleri arasındaki yerel saat farkı kaç dakikadır?", v, [v // 2 if v % 2 == 0 else v + 4, v * 2, abs(b2 - b1), v + 60],
                    [f"${abs(b2 - b1)} \\cdot 4 = {v}$ dk."], f"${v}$ dk", bicim=lambda t: m(str(t)) + " dk")
    if f == 2:
        dk = r.choice([20, 40, 60, 80, 100, 120, 180])
        b = b1 + dk // 4
        return Soru(f"{boy(b1)} meridyeninde yerel saat {saat(t1)} iken yerel saati {saat(t1 + dk)} olan bir yer hangi meridyendedir?", cozum=[
            f"Saat {dk} dk ileri → {dk // 4}° daha doğuda.", f"Boylam: {boy(b)}."], sonuc=boy(b), dogru=boy(b),
                    secenekler=[boy(b), boy(b1 - dk // 4), boy(b + 15), boy(b - 10), boy(b1 + dk)], bicim=lambda t: t, sirali=False)
    if f == 3:
        dogru = "doğusundadır" if b2 > b1 else "batısındadır"
        return metin_sec(f"{boy(b1)} meridyeninde yerel saat {saat(t1)} iken L merkezinde yerel saat {saat(t2)}'dir. L merkezi bu meridyenin hangi yönündedir?",
                         dogru, ["doğusundadır", "batısındadır", "kuzeyindedir", "güneyindedir", "aynı meridyen üzerindedir"],
                         ["Yerel saati ileri olan yer doğudadır." if fark > 0 else "Yerel saati geri olan yer batıdadır."], r)
    sehir = r.sample([("K", 26), ("L", 30), ("M", 36), ("N", 42), ("P", 44)], 3)
    sek = ("tablo", dict(basliklar=["Merkez", "Boylam (doğu)"], satirlar=[[a, f"{b}°"] for a, b in sehir]))
    en = max(sehir, key=lambda x: x[1])[0]
    return metin_sec("Tabloda bazı merkezlerin boylamları verilmiştir. Güneş'i ilk gören, yani yerel saati en ileri olan merkez hangisidir?", en,
                     [a for a, _ in sehir] + ["Hepsinde aynı", "Belirlenemez"], ["Dünya batıdan doğuya döndüğü için doğudaki yerlerde yerel saat ileridir."], r, sek,
                     "; ".join(f"{a}: {b}° D" for a, b in sehir) + ".")


TARIH = {"21 Mart": 0, "23 Eylül": 0, "21 Haziran": 1407, "21 Aralık": -1407}


def aci_metin(dk):
    return f"{dk // 60}°{dk % 60:02d}′" if dk % 60 else f"{dk // 60}°"


def enlem_metin(e):
    return "0° (Ekvator)" if e == 0 else f"{abs(e)}° {'kuzey' if e > 0 else 'güney'}"


@K.aile(kod="9.3", sinif=9, unite="Dünya'nın Şekli ve Hareketleri", kazanim="Güneş ışınlarının geliş açısı", formlar=5, sekil=(3, 4))
def gunes_acisi(r, f):
    tarih = r.choice(list(TARIH))
    d = TARIH[tarih]
    e = r.choice([x for x in range(-60, 61, 2) if abs(x * 60 - d) < 90 * 60])
    aci = 90 * 60 - abs(e * 60 - d)
    if f in (0, 3):
        so = Soru(f"{tarih} tarihinde öğle vakti {enlem_metin(e)} paralelinde Güneş ışınlarının geliş açısı kaç derecedir?", cozum=[
            f"{tarih} tarihinde ışınların dik geldiği paralel: {'Ekvator' if d == 0 else ('Yengeç Dönencesi (23°27′ K)' if d > 0 else 'Oğlak Dönencesi (23°27′ G)')}.",
            f"Açı = 90° − (enlem ile dik gelen paralel arası fark) = {aci_metin(aci)}."], sonuc=aci_metin(aci), dogru=aci_metin(aci),
                  secenekler=list(dict.fromkeys([aci_metin(aci), aci_metin(90 * 60 - abs(e) * 60), aci_metin(abs(e) * 60) if e else aci_metin(1407), aci_metin(min(90 * 60, aci + 1407)),
                                                  aci_metin(max(60, aci - 1407)), aci_metin(aci + 120 if aci + 120 <= 5400 else aci - 120)]))[:5], bicim=lambda t: t, sirali=False)
        kontrol(len(so.secenekler) == 5)
        if f == 3:
            so.soru = "Tabloda bir yerin enlemi ve tarih verilmiştir. Bu yerde öğle vakti Güneş ışınlarının geliş açısı kaç derecedir?"
            so.sekil = ("tablo", dict(basliklar=["Enlem", "Tarih"], satirlar=[[enlem_metin(e), tarih]]))
            so.verilenler = f"{enlem_metin(e)}, {tarih}."
        return so
    if f == 1:
        dik = {"21 Mart": "Ekvator", "23 Eylül": "Ekvator", "21 Haziran": "Yengeç Dönencesi (23°27′ kuzey)", "21 Aralık": "Oğlak Dönencesi (23°27′ güney)"}[tarih]
        return metin_sec(f"{tarih} tarihinde öğle vakti Güneş ışınları hangi paralele dik açıyla gelir?", dik,
                         ["Ekvator", "Yengeç Dönencesi (23°27′ kuzey)", "Oğlak Dönencesi (23°27′ güney)", "Kuzey Kutup Dairesi (66°33′ kuzey)", "Güney Kutup Dairesi (66°33′ güney)", "45° kuzey paraleli"],
                         [f"{tarih}: {dik}."], r)
    sec = r.sample(range(0, 61, 5), 5)
    d0 = TARIH["21 Mart"]
    en = max(sec, key=lambda x: 90 * 60 - abs(x * 60 - d0))
    sek = ("tablo", dict(basliklar=["Merkez", "Enlem"], satirlar=[[h, enlem_metin(x)] for h, x in zip("KLMNP", sec)]))
    d_ = "KLMNP"[sec.index(min(sec))]
    if f == 2:
        return metin_sec("21 Mart'ta öğle vakti Güneş ışınlarının en büyük açıyla geldiği yer, enlemleri aşağıda verilen merkezlerden hangisidir?\n" +
                         ", ".join(f"{h}: {enlem_metin(x)}" for h, x in zip("KLMNP", sec)), d_, list("KLMNP") + ["Hepsinde eşit"], ["21 Mart'ta ışınlar Ekvator'a dik gelir; Ekvator'a en yakın yerde açı en büyüktür."], r)
    d_ = "KLMNP"[sec.index(max(sec))]
    return metin_sec("Tabloda bazı merkezlerin enlemleri verilmiştir. 21 Aralık'ta gölge boyunun en uzun olduğu merkez hangisidir?", d_, list("KLMNP") + ["Hepsinde eşit"],
                     ["21 Aralık'ta ışınlar Oğlak Dönencesi'ne dik gelir; kuzeye gidildikçe açı küçülür ve gölge uzar."], r, sek, ", ".join(f"{h}: {x}° K" for h, x in zip("KLMNP", sec)) + ".")


@K.aile(kod="10.4", sinif=10, unite="Nüfus", kazanim="Nüfus hesapları", formlar=7, sekil=(4, 5, 6))
def nufus(r, f):
    alan = r.choice([2000, 4000, 5000, 8000, 10000, 12000, 15000, 20000, 25000, 40000])
    yog = r.randint(10, 300)
    N = alan * yog
    if f == 0:
        return Soru(f"Nüfusu {nokta(N)}, yüzölçümü {nokta(alan)} km² olan bir yerin aritmetik nüfus yoğunluğu kaç kişi/km²'dir?", yog, [yog * 10, yog + 10, yog // 2 if yog % 2 == 0 else yog + 5, yog * 2],
                    [f"${nokta(N)} \\div {nokta(alan)} = {yog}$."], f"${yog}$")
    if f == 1:
        tarim = alan // r.choice([2, 4, 5])
        v = N // tarim
        return Soru(f"Nüfusu {nokta(N)} olan bir ülkede tarım alanı {nokta(tarim)} km²'dir. Fizyolojik nüfus yoğunluğu kaç kişi/km²'dir?", v, [yog, v * 2, v // 2, v + yog],
                    ["Fizyolojik yoğunluk = toplam nüfus ÷ tarım alanı.", f"${nokta(N)} \\div {nokta(tarim)} = {nokta(v)}$."], f"${nokta(v)}$", bicim=lambda t: m(nokta(t)))
    if f == 2:
        dog = r.randint(15, 40)
        ol = r.randint(5, 14)
        Nn = r.choice([100000, 200000, 500000, 1000000])
        v = dog - ol
        return Soru(f"Nüfusu {nokta(Nn)} olan bir yerde bir yılda {nokta(dog * Nn // 1000)} doğum ve {nokta(ol * Nn // 1000)} ölüm olmuştur. Doğal nüfus artış hızı binde kaçtır?", v,
                    [dog, ol, dog + ol, v * 10], [f"Doğum oranı ‰{dog}, ölüm oranı ‰{ol}.", f"Artış hızı: ‰{v}."], f"‰${v}$", bicim=lambda t: "‰" + m(str(t)))
    if f == 3:
        kent = r.randint(20, 90)
        kn = N * kent // 100
        kontrol(N * kent % 100 == 0)
        return Soru(f"Nüfusu {nokta(N)} olan bir ülkede kentlerde yaşayan nüfus {nokta(kn)}'dir. Kentli nüfus oranı yüzde kaçtır?", kent, [100 - kent, kent + 10, kent - 10 if kent > 10 else kent + 15, kent // 2 if kent > 20 else kent + 20],
                    [f"${nokta(kn)} \\div {nokta(N)} \\cdot 100 = {kent}$."], f"%${kent}$", bicim=lambda t: "%" + m(str(t)))
    ulke = r.sample(range(5), 5)
    veri = [(h, r.choice([2000, 5000, 10000, 20000, 50000]), r.randint(1, 60) * 100000) for h in "ABCDE"]
    yogs = [n / a for _, a, n in veri]
    kontrol(len({round(y, 3) for y in yogs}) == 5)
    sek = ("tablo", dict(basliklar=["Ülke", "Yüzölçümü (km²)", "Nüfus"], satirlar=[[h, nokta(a), nokta(n)] for h, a, n in veri]))
    ver = "; ".join(f"{h}: {nokta(a)} km², {nokta(n)}" for h, a, n in veri) + "."
    if f == 4:
        d_ = veri[yogs.index(max(yogs))][0]
        return metin_sec("Tabloda bazı ülkelerin yüzölçümü ve nüfusu verilmiştir. Aritmetik nüfus yoğunluğu en fazla olan ülke hangisidir?", d_, list("ABCDE") + ["Hepsi eşit"],
                         [", ".join(f"{h}: {n // a}" for h, a, n in veri) + "."], r, sek, ver)
    if f == 5:
        d_ = veri[yogs.index(min(yogs))][0]
        return metin_sec("Tabloda bazı ülkelerin yüzölçümü ve nüfusu verilmiştir. Aritmetik nüfus yoğunluğu en az olan ülke hangisidir?", d_, list("ABCDE") + ["Hepsi eşit"],
                         [", ".join(f"{h}: {n // a}" for h, a, n in veri) + "."], r, sek, ver)
    genc = r.random() < 0.5
    oran = [38, 27, 17, 10, 6, 2] if genc else [12, 15, 20, 22, 19, 12]
    oran = [x + r.choice([-1, 0, 1]) for x in oran]
    sek2 = ("cubuk", dict(etiketler=["0-14", "15-29", "30-44", "45-59", "60-74", "75+"], degerler=oran, ylabel="nüfus oranı (%)", deger_yaz=True))
    d_ = "Doğum oranı ve genç nüfus oranı yüksektir." if genc else "Yaşlı nüfus oranı yüksek, doğum oranı düşüktür."
    return metin_sec("Grafikte bir ülkenin yaş gruplarına göre nüfus dağılımı verilmiştir. Bu ülke için aşağıdakilerden hangisi söylenebilir?", d_,
                     ["Doğum oranı ve genç nüfus oranı yüksektir.", "Yaşlı nüfus oranı yüksek, doğum oranı düşüktür.", "Nüfusun tamamı çalışma çağındadır.", "Yaş grupları eşit dağılmıştır.",
                      "Çocuk nüfusu hiç yoktur."], ["Piramidin tabanı genişse genç, üst kesimleri genişse yaşlı nüfus yapısı vardır."], r, sek2, "Oranlar: " + ", ".join(map(str, oran)) + ".")


AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
PROFIL = {"Akdeniz iklimi": ([10, 11, 13, 16, 20, 25, 28, 28, 24, 19, 15, 12], [140, 110, 80, 45, 25, 8, 2, 3, 15, 55, 100, 150]),
          "Karadeniz iklimi": ([7, 7, 9, 12, 16, 20, 23, 23, 20, 16, 12, 9], [110, 90, 80, 60, 55, 60, 50, 60, 100, 140, 130, 120]),
          "Karasal iklim": ([-3, -1, 5, 11, 16, 20, 24, 24, 18, 12, 5, 0], [40, 35, 40, 45, 50, 30, 10, 8, 15, 25, 30, 45]),
          "Ekvatoral iklim": ([27, 27, 27, 27, 27, 26, 26, 26, 27, 27, 27, 27], [240, 230, 250, 260, 220, 180, 170, 180, 200, 230, 250, 260]),
          "Çöl iklimi": ([18, 20, 24, 28, 32, 35, 36, 36, 33, 28, 23, 19], [5, 4, 3, 2, 1, 0, 0, 0, 1, 2, 3, 5]),
          "Tundra iklimi": ([-25, -26, -22, -14, -4, 3, 7, 6, 1, -8, -17, -22], [10, 10, 12, 12, 15, 25, 35, 40, 30, 20, 15, 12]),
          "Muson iklimi": ([20, 22, 26, 29, 30, 29, 28, 28, 28, 27, 24, 21], [10, 15, 20, 40, 150, 400, 450, 420, 300, 100, 25, 10]),
          "Ilıman okyanusal iklim": ([4, 5, 7, 9, 12, 15, 17, 17, 14, 11, 7, 5], [80, 60, 55, 50, 55, 55, 60, 65, 60, 75, 80, 85])}


def iklim_uret(r, tip):
    t, y = PROFIL[tip]
    t = [x + r.choice([-1, 0, 0, 1]) for x in t]
    y = [max(0, v + r.choice([-5, 0, 5]) * (1 if v > 20 else 0)) for v in y]
    return t, y


@K.aile(kod="9.4", sinif=9, unite="İklim", kazanim="İklim verilerini yorumlama", formlar=6, sekil=(0, 1, 2, 3, 4, 5))
def iklim_veri(r, f):
    tip = r.choice(list(PROFIL))
    t, y = iklim_uret(r, tip)
    sek = ("tablo", dict(basliklar=["Ay", "Sıcaklık (°C)", "Yağış (mm)"], satirlar=[[a, s, v] for a, s, v in zip(AYLAR, t, y)]))
    ver = "; ".join(f"{a}: {s} °C, {v} mm" for a, s, v in zip(AYLAR, t, y)) + "."
    if f in (0, 1):
        soru = ("Tabloda bir istasyona ait aylık ortalama sıcaklık ve yağış değerleri verilmiştir. Bu istasyonda görülen iklim tipi hangisidir?" if f == 0 else
                "Sıcaklık ve yağış değerleri tabloda verilen istasyonun bulunduğu yerin iklimi aşağıdakilerden hangisidir?")
        return metin_sec(soru, tip, list(PROFIL), [f"Sıcaklık ve yağışın yıl içindeki dağılımı {tip.lower()} özelliğindedir."], r, sek, ver)
    if f == 2:
        v = max(t) - min(t)
        return Soru("Tabloda bir istasyonun aylık ortalama sıcaklıkları verilmiştir. Bu istasyonda yıllık sıcaklık farkı kaç °C'dir?", v, [max(t), v + 4, v - 3 if v > 3 else v + 6, max(t) + min(t) if max(t) + min(t) != v else v + 8],
                    [f"En yüksek {max(t)} °C, en düşük {min(t)} °C.", f"Fark: ${v}$ °C."], f"${v}$ °C", bicim=lambda x: m(str(x)) + " °C", sekil=sek, verilenler=ver)
    if f == 3:
        enc = max(y)
        kontrol(y.count(enc) == 1)
        d_ = AYLAR[y.index(enc)]
        sek2 = ("cubuk", dict(etiketler=[a[:3] for a in AYLAR], degerler=y, ylabel="yağış (mm)"))
        return metin_sec("Grafikte bir istasyonun aylık ortalama yağış miktarları verilmiştir. En fazla yağışın düştüğü ay hangisidir?", d_, AYLAR,
                         [f"En yüksek yağış {enc} mm ({d_})."], r, sek2, "Yağışlar: " + ", ".join(f"{a} {v}" for a, v in zip(AYLAR, y)) + ".")
    if f == 4:
        v = sum(1 for x in y if x < 20)
        return Soru("Tabloda bir istasyonun aylık yağış değerleri verilmiştir. Yağışın 20 mm'nin altında kaldığı ay sayısı kaçtır?", v, [], [f"20 mm altındaki aylar: {', '.join(a for a, x in zip(AYLAR, y) if x < 20) or 'yok'}."],
                    f"${v}$", secenekler=[v] + [x for x in dict.fromkeys([v + 1, v + 2, v - 1, v + 3, v - 2, 12 - v]) if 0 <= x <= 12 and x != v][:4], bicim=lambda x: m(str(x)), sirali=False, sekil=sek, verilenler=ver)
    bitki = {"Akdeniz iklimi": "maki", "Karadeniz iklimi": "geniş yapraklı ve karışık ormanlar", "Karasal iklim": "bozkır", "Ekvatoral iklim": "tropikal yağmur ormanları",
             "Çöl iklimi": "seyrek çöl bitkileri (kserofitler)", "Tundra iklimi": "yosun ve likenler (tundra)", "Muson iklimi": "muson ormanları",
             "Ilıman okyanusal iklim": "geniş yapraklı ormanlar ve çayırlar"}
    return metin_sec("Tabloda bir istasyonun aylık sıcaklık ve yağış değerleri verilmiştir. Bu istasyon çevresindeki doğal bitki örtüsü büyük olasılıkla hangisidir?", bitki[tip],
                     list(bitki.values()), [f"İklim: {tip}; bitki örtüsü: {bitki[tip]}."], r, sek, ver)


@K.aile(kod="9.4", sinif=9, unite="İklim", kazanim="Yükselti, sıcaklık, nem ve eğim hesapları", formlar=6)
def fiziki_hesap(r, f):
    if f in (0, 1):
        T0 = r.randint(10, 30)
        H = r.choice(range(400, 4001, 200))
        dusus = F(H, 200)
        v = T0 - dusus
        if f == 0:
            return Soru(f"Deniz seviyesinde sıcaklığın {T0} °C olduğu bir yerde, her 200 m yükseldikçe sıcaklık 1 °C azalıyorsa {nokta(H)} m yükseltideki bir zirvede sıcaklık kaç °C olur?", v,
                        [T0 + dusus, v - 2, v + 2, dusus], [f"Azalma: ${nokta(H)} \\div 200 = {sayi(dusus)}$ °C.", f"${T0} - {sayi(dusus)} = {sayi(v)}$ °C."], f"${sayi(v)}$ °C",
                        bicim=lambda x: m(sayi(x)) + " °C", ince_adim=True)
        return Soru(f"Deniz seviyesinde {T0} °C olan sıcaklık, bir dağın zirvesinde {sayi(v)} °C ölçülmüştür. Her 200 m'de 1 °C azaldığına göre zirvenin yükseltisi kaç m'dir?", H,
                    [H // 2, H + 200, H - 200, H * 2], [f"Sıcaklık farkı ${sayi(dusus)}$ °C → ${sayi(dusus)} \\cdot 200 = {nokta(H)}$ m."], f"${nokta(H)}$ m", bicim=lambda x: m(nokta(x)) + " m")
    if f in (2, 3):
        maks = r.choice([10, 15, 20, 25, 30, 40, 50])
        bag = r.choice([20, 30, 40, 50, 60, 70, 80, 90])
        mut = F(maks * bag, 100)
        if f == 2:
            return Soru(f"Maksimum nemi {maks} g/m³ olan havada mutlak nem {sayi(mut)} g/m³'tür. Bağıl nem yüzde kaçtır?", bag, [100 - bag, bag + 10, bag - 10, maks],
                        [f"Bağıl nem = mutlak nem ÷ maksimum nem × 100 = {bag}."], f"%${bag}$", bicim=lambda x: "%" + m(str(x)))
        return Soru(f"Maksimum nemi {maks} g/m³ olan havada bağıl nem %{bag} ise mutlak nem kaç g/m³'tür?", mut, [maks - mut, mut * 2, F(bag, 10), mut + 5],
                    [f"${maks} \\cdot \\frac{{{bag}}}{{100}} = {sayi(mut)}$ g/m³."], f"${sayi(mut)}$ g/m³", bicim=lambda x: m(sayi(x)) + " g/m³", pozitif=True, ince_adim=True)
    if f == 4:
        fark = r.choice(range(50, 1001, 50))
        yatay = r.choice([500, 1000, 2000, 2500, 5000, 10000])
        v = F(fark * 100, yatay)
        kontrol(v.denominator in (1, 2, 4, 5))
        return Soru(f"Aralarındaki yükselti farkı {fark} m, yatay uzaklık {nokta(yatay)} m olan iki nokta arasındaki ortalama eğim yüzde kaçtır?", v, [v * 10, v / 10, v * 2, F(fark, 10)],
                    [f"Eğim = yükselti farkı ÷ yatay uzaklık × 100 = ${sayi(v)}$."], f"%${sayi(v)}$", bicim=lambda x: "%" + m(sayi(x)), pozitif=True, ince_adim=True)
    aralik = r.choice([50, 100, 200, 250])
    say_ = r.randint(3, 12)
    taban = r.choice([0, 100, 200, 500])
    v = taban + aralik * say_
    return Soru(f"Eş yükselti eğrileri arasındaki yükselti farkının {aralik} m olduğu bir haritada, {taban} m'lik eğriden başlayarak zirveye kadar {say_} eğri daha geçiliyor. Zirvedeki son eğrinin yükseltisi kaç m'dir?",
                v, [v - aralik, v + aralik, aralik * say_, taban + say_], [f"${taban} + {say_} \\cdot {aralik} = {nokta(v)}$ m."], f"${nokta(v)}$ m", bicim=lambda x: m(nokta(x)) + " m")


@K.aile(kod="11.3", sinif=11, unite="Ekonomik Faaliyetler", kazanim="Üretim verilerini yorumlama", formlar=4, sekil=(0, 1, 2, 3))
def uretim(r, f):
    urun = r.choice(["buğday", "pamuk", "fındık", "çay", "zeytin", "elektrik", "çelik", "turist sayısı"])
    birim = {"elektrik": "milyar kWh", "turist sayısı": "milyon kişi"}.get(urun, "bin ton")
    deg = [r.randint(2, 40) * 5 for _ in range(5)]
    kontrol(len(set(deg)) == 5)
    yerler = list("ABCDE")
    sek = ("cubuk", dict(etiketler=[f"{h} bölgesi" for h in yerler], degerler=deg, ylabel=f"{urun} ({birim})", deger_yaz=True))
    ver = "; ".join(f"{h}: {v}" for h, v in zip(yerler, deg)) + "."
    if f == 0:
        d_ = f"{yerler[deg.index(max(deg))]} bölgesi"
        return metin_sec(f"Grafikte bir ülkenin bölgelerine göre {urun} değerleri verilmiştir. Bu değerin en fazla olduğu bölge hangisidir?", d_, [f"{h} bölgesi" for h in yerler] + ["Hepsi eşit"],
                         [f"En yüksek değer {max(deg)} ({d_})."], r, sek, ver)
    if f == 1:
        i, j = r.sample(range(5), 2)
        if deg[i] < deg[j]:
            i, j = j, i
        v = deg[i] - deg[j]
        return Soru(f"Grafiğe göre {yerler[i]} bölgesindeki {urun} değeri {yerler[j]} bölgesindekinden kaç {birim} fazladır?", v, [deg[i], deg[j], v + 5, v * 2],
                    [f"${deg[i]} - {deg[j]} = {v}$."], f"${v}$ {birim}", bicim=lambda x: m(str(x)) + f" {birim}", sekil=sek, verilenler=ver)
    if f == 2:
        v = sum(deg)
        return Soru(f"Grafiğe göre ülkenin toplam {urun} değeri kaç {birim}'dir?", v, [v - 5, v + 10, v - 20, max(deg) * 5], [" + ".join(map(str, deg)) + f" = {v}."], f"${v}$ {birim}",
                    bicim=lambda x: m(str(x)) + f" {birim}", sekil=sek, verilenler=ver)
    i = r.randrange(5)
    pay = F(deg[i] * 100, sum(deg))
    kontrol(pay.denominator in (1, 2, 4, 5))
    return Soru(f"Grafiğe göre {yerler[i]} bölgesinin ülkedeki toplam {urun} içindeki payı yüzde kaçtır?", pay, [pay * 2, pay + 10, F(deg[i], 5), pay / 2],
                [f"${deg[i]} \\div {sum(deg)} \\cdot 100 = {sayi(pay)}$."], f"%${sayi(pay)}$", bicim=lambda x: "%" + m(sayi(x)), pozitif=True, ince_adim=True, sekil=sek, verilenler=ver)
