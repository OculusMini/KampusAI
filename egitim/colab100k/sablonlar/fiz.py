"""Adım 3 — Fizik (9–12. sınıf): formül aileleri + grafik/şema soruları. g = 10 m/s², π = 3 alınır."""
import math
import random
from fractions import Fraction as F

from kayit import Kayit
from .formul import kural_ailesi, fs
from cekirdek import Soru, m, sayi
from kayit import Tekrar
from .ortak import kontrol

KAYIT = Kayit("fizik", "FIZ")
K = KAYIT


def ri(r, a, b):
    return r.randint(a, b)


def secf(r, liste):
    return F(r.choice(liste))


# ---------------- şema çizimleri ----------------
def blok_sek(etiket_kutle, kuvvetler):
    og = [("cizgi", (0.5, 1.5), (9.5, 1.5), "-"), ("kutu", 4, 1.5, 2, 1.5, "#dfe7f3"), ("metin", 5, 2.25, etiket_kutle)]
    for yon, et in kuvvetler:
        if yon == "sag":
            og.append(("ok", (6, 2.25), (8.6, 2.25), et))
        elif yon == "sol":
            og.append(("ok", (4, 2.25), (1.4, 2.25), et))
        elif yon == "yukari":
            og.append(("ok", (5, 3), (5, 4.6), et))
        elif yon == "ust":                                   # vektör olmayan bilgi (katsayı, ivme, iş): ok çizilmez
            og.append(("metin", 5, 3.9, et))
        elif yon == "yol":                                   # yer değiştirme: hareket yönünde, zeminin altında
            og += [("ok", (4, 0.95), (8.4, 0.95), ""), ("metin", 6.2, 0.55, et)]
    return ("serbest", dict(ogeler=og, xlim=(0, 10), ylim=(0.2, 5)))


def arac_sek(etiketler):
    og = [("cizgi", (0.3, 1.2), (9.7, 1.2), "-"), ("kutu", 1.0, 1.5, 2.2, 1.0, "#dfe7f3"), ("daire", 1.5, 1.4, 0.25, "black"), ("daire", 2.7, 1.4, 0.25, "black"),
          ("ok", (3.4, 2.0), (6.0, 2.0), "")]
    y = 4.3
    for et in etiketler:
        og.append(("metin", 6.5, y, et, 12))
        y -= 0.7
    return ("serbest", dict(ogeler=og, xlim=(0, 10), ylim=(0.8, 5)))


def devre_sek(etiketler, paralel=False):
    og = [("cizgi", (1, 1), (1, 5), "-"), ("cizgi", (1, 5), (8, 5), "-"), ("cizgi", (8, 5), (8, 1), "-"), ("cizgi", (1, 1), (8, 1), "-"),
          ("cizgi", (0.6, 3.2), (1.4, 3.2), "-"), ("cizgi", (0.8, 2.8), (1.2, 2.8), "-")]
    og.append(("metin", 0.0, 3.0, etiketler[0], 11))
    akim = [e for e in etiketler[1:] if e.startswith("I =")]      # akım bir devre elemanı değildir: tel üzerine yazılır
    dir_ = [e for e in etiketler[1:] if not e.startswith("I =")]
    og += [("ok", (4.0, 1.0), (5.6, 1.0), ""), ("metin", 4.8, 0.65, akim[0], 11)] if akim else []
    if paralel:
        xs = [4.0, 6.0, 8.0][:len(dir_)]
        for x, et in zip(xs, dir_):
            og += [("cizgi", (x, 5), (x, 1), "-"), ("kutu", x - 0.35, 2.5, 0.7, 1.0, "white"), ("metin", x - 0.9, 3.0, et, 11)]
    else:
        xs = [2.8, 4.6, 6.4][:len(dir_)]
        for x, et in zip(xs, dir_):
            og += [("kutu", x - 0.5, 4.7, 1.0, 0.6, "white"), ("metin", x, 5.6, et, 11)]
    return ("serbest", dict(ogeler=og, xlim=(-0.5, 9), ylim=(0.3, 6.2)))


def kap_sek(etiketler):
    og = [("cizgi", (2, 5), (2, 1), "-"), ("cizgi", (2, 1), (7, 1), "-"), ("cizgi", (7, 1), (7, 5), "-"), ("kutu", 2, 1, 5, 3, "#cfe2f3"),
          ("cizgi", (7.5, 4), (7.5, 1), "-"), ("metin", 8.6, 2.5, etiketler[0], 11)]
    y = 5.6
    for et in etiketler[1:]:
        og.append(("metin", 4.5, y, et, 11))
        y += 0.55
    return ("serbest", dict(ogeler=og, xlim=(0, 10), ylim=(0.5, 7)))


def dalga_sek(etiketler):
    import numpy as np
    xs = [i / 10 for i in range(0, 81)]
    og = [("cizgi", (xs[i], 3 + math.sin(xs[i] * 1.5708)), (xs[i + 1], 3 + math.sin(xs[i + 1] * 1.5708)), "-") for i in range(80)]
    og.append(("cizgi", (0, 3), (8, 3), "--"))
    y = 5.4
    for et in etiketler:
        og.append(("metin", 4, y, et, 12))
        y -= 0.6
    return ("serbest", dict(ogeler=og, xlim=(-0.3, 8.3), ylim=(1.5, 6)))


def etiket(vals, deg, u):
    return [f"{deg[s][0]}: {fs(vals[s]).replace('{,}', ',')} {deg[s][1]}".strip() for s in deg if s != u and s in vals]


def sekil_uret(tur):
    def f(vals, u, bi):
        return None if bi % 2 else tur(vals, u)
    return f


# ================= MEKANİK =================
U9 = "2. Ünite: Kuvvet ve Hareket"
U10 = "1. Ünite: Kuvvet ve Hareket"
U11 = "1. Ünite: Kuvvet ve Hareket"
U12 = "1. Ünite: Çembersel Hareket"

D = dict(x=("alınan yol", "m"), v=("hız", "m/s"), t=("süre", "s"))
kural_ailesi(K, ad="sabit_hiz", kod="FİZ.10.1.1", sinif=10, unite=U10, kazanim="Sabit hızlı hareket: temel kavramlar ve grafikler", degisken=D,
             coz={"x": ("x = v \\cdot t", "x = {v} \\cdot {t}"), "v": ("v = \\frac{x}{t}", "v = \\frac{{{x}}}{{{t}}}"), "t": ("t = \\frac{x}{v}", "t = \\frac{{{x}}}{{{v}}}")},
             uret=lambda r: (lambda v, t: dict(v=v, t=t, x=v * t))(ri(r, 2, 40), ri(r, 2, 60)),
             baglam=["Sabit hızla giden bir araç için", "Düzgün doğrusal hareket yapan bir koşucu için", "Raylarda sabit hızla ilerleyen bir tren için", "Sabit hızlı bir bisikletli için"],
             sekil=sekil_uret(lambda vals, u: arac_sek(etiket(vals, D, u))), sekil_sayisi=6,
             cel=lambda v, u: [v["v"] + v["t"], v["v"] * v["t"] * 2] if u == "x" else [F(v["t"], v["x"]) if v["x"] else 1, v["x"] * v["t"]])

D2 = dict(v=("son hız", "m/s"), v0=("ilk hız", "m/s"), a=("ivme", "m/s²"), t=("süre", "s"))
kural_ailesi(K, ad="ivmeli_hiz", kod="FİZ.10.1.3", sinif=10, unite=U10, kazanim="Bir boyutta sabit ivmeli hareket: denklemler ve grafikler", degisken=D2,
             coz={"v": ("v = v_0 + a t", "v = {v0} + {a} \\cdot {t}"), "a": ("a = \\frac{v - v_0}{t}", "a = \\frac{{{v} - {v0}}}{{{t}}}"), "t": ("t = \\frac{v - v_0}{a}", "t = \\frac{{{v} - {v0}}}{{{a}}}")},
             uret=lambda r: (lambda v0, a, t: dict(v0=v0, a=a, t=t, v=v0 + a * t))(ri(r, 0, 20), ri(r, 1, 6), ri(r, 2, 12)),
             baglam=["Sabit ivmeyle hızlanan bir araç için", "Doğrusal yolda hızlanan bir motosiklet için", "Kalkış yapan bir uçak için"],
             sekil=sekil_uret(lambda vals, u: arac_sek(etiket(vals, D2, u))), sekil_sayisi=6, kontrolcu=lambda v: v["v0"] < v["v"])

D3 = dict(x=("alınan yol", "m"), a=("ivme", "m/s²"), t=("süre", "s"))
kural_ailesi(K, ad="ivmeli_yol", kod="FİZ.10.1.3", sinif=10, unite=U10, kazanim="Bir boyutta sabit ivmeli hareket: denklemler ve grafikler", degisken=D3,
             coz={"x": ("x = \\frac{1}{2} a t^{2}", "x = \\frac{{1}}{{2}} \\cdot {a} \\cdot {t}^{{2}}"), "a": ("a = \\frac{2x}{t^{2}}", "a = \\frac{{2 \\cdot {x}}}{{{t}^{{2}}}}")},
             uret=lambda r: (lambda a, t: dict(a=a, t=t, x=F(a * t * t, 2)))(ri(r, 1, 8), ri(r, 1, 10)),
             baglam=["Durgun hâlden sabit ivmeyle harekete başlayan bir araç için", "Durgun hâlden kayan bir kızak için", "Duruştan hızlanan bir asansör için"],
             sekil=sekil_uret(lambda vals, u: arac_sek(["ilk hız: 0"] + etiket(vals, D3, u))), sekil_sayisi=4)

D4 = dict(F=("net kuvvet", "N"), m=("kütle", "kg"), a=("ivme", "m/s²"))
kural_ailesi(K, ad="newton2", kod="11 1.3", sinif=11, unite=U11, kazanim="Newton'ın hareket yasaları", degisken=D4,
             coz={"F": ("F = m \\cdot a", "F = {m} \\cdot {a}"), "m": ("m = \\frac{F}{a}", "m = \\frac{{{F}}}{{{a}}}"), "a": ("a = \\frac{F}{m}", "a = \\frac{{{F}}}{{{m}}}")},
             uret=lambda r: (lambda mm, a: dict(m=mm, a=a, F=mm * a))(ri(r, 1, 20), ri(r, 1, 10)),
             baglam=["Sürtünmesiz yatay düzlemdeki bir cisim için", "Bir arabaya etki eden kuvvetler için", "Buz üzerinde kayan bir disk için", "Bir oyuncak araba için"],
             sekil=sekil_uret(lambda vals, u: blok_sek(f"{fs(vals['m'])} kg" if u != "m" else "m", [("sag", f"{fs(vals['F'])} N" if u != "F" else "F")] + ([("ust", f"a = {fs(vals['a'])} m/s² (kuvvet yönünde)")] if u != "a" else []))),
             sekil_sayisi=6, cel=lambda v, u: [v["m"] + v["a"], F(v["m"], v["a"])] if u == "F" else [v["F"] * v["a"] if u == "m" else v["F"] * v["m"]])

D5 = dict(G=("ağırlık", "N"), m=("kütle", "kg"))
kural_ailesi(K, ad="agirlik", kod="FİZ.9.2.5", sinif=9, unite=U9, kazanim="Doğadaki temel kuvvetleri karşılaştırır", degisken=D5,
             coz={"G": ("G = m \\cdot g", "G = {m} \\cdot 10"), "m": ("m = \\frac{G}{g}", "m = \\frac{{{G}}}{{10}}")},
             uret=lambda r: (lambda mm: dict(m=mm, G=mm * 10))(ri(r, 1, 120)),
             baglam=["Yeryüzünde ($g = 10$ m/s²) bir öğrencinin", "Yeryüzünde ($g = 10$ m/s²) bir çantanın", "Yeryüzünde ($g = 10$ m/s²) bir taşın"], sekil_sayisi=0)

D6 = dict(f=("sürtünme kuvveti", "N"), k=("sürtünme katsayısı", ""), m=("kütle", "kg"))
kural_ailesi(K, ad="surtunme", kod="11 1.4", sinif=11, unite=U11, kazanim="Sürtünme kuvveti", degisken=D6,
             coz={"f": ("f_s = k \\cdot m \\cdot g", "f_s = {k} \\cdot {m} \\cdot 10"), "k": ("k = \\frac{f_s}{m g}", "k = \\frac{{{f}}}{{{m} \\cdot 10}}"), "m": ("m = \\frac{f_s}{k g}", "m = \\frac{{{f}}}{{{k} \\cdot 10}}")},
             uret=lambda r: (lambda k, mm: dict(k=k, m=mm, f=k * mm * 10))(secf(r, [F(1, 10), F(1, 5), F(3, 10), F(2, 5), F(1, 2), F(1, 4)]), ri(r, 1, 20)),
             baglam=["Yatay düzlemde kayan bir cisme etki eden kinetik sürtünmede ($g = 10$ m/s²)", "Yatay zeminde itilen bir dolaba etki eden kinetik sürtünmede ($g = 10$ m/s²)", "Yatay masada kayan bir kitaba etki eden kinetik sürtünmede ($g = 10$ m/s²)"],
             sekil=sekil_uret(lambda vals, u: blok_sek(f"{fs(vals['m'])} kg".replace("{,}", ",") if u != "m" else "m", [("sol", f"f = {fs(vals['f'])} N".replace("{,}", ",") if u != "f" else "f"), ("ust", f"sürtünme katsayısı k = {fs(vals['k'])}".replace("{,}", ",") if u != "k" else "sürtünme katsayısı k = ?")])),
             sekil_sayisi=6, ek_kural="($g = 10$ m/s²)", kontrolcu=lambda v: F(v["f"]).denominator == 1)

D7 = dict(a=("ivme", "m/s²"), F=("uygulanan kuvvet", "N"), m=("kütle", "kg"))
kural_ailesi(K, ad="surtunmeli_ivme", kod="11 1.4", sinif=11, unite=U11, kazanim="Sürtünme kuvveti", degisken=D7,
             coz={"a": ("a = \\frac{F - k m g}{m}", "a = \\frac{{{F} - " + "{k} \\cdot {m} \\cdot 10}}{{{m}}}")},
             uret=lambda r: (lambda k, mm, a: dict(k=k, m=mm, a=a, F=mm * a + k * mm * 10))(secf(r, [F(1, 10), F(1, 5), F(1, 2), F(1, 4)]), ri(r, 1, 10), ri(r, 1, 6)),
             baglam=["Sürtünme katsayısı $k$ olan yatay düzlemde yatay kuvvetle çekilen bir cisim için ($g = 10$ m/s²)",
                     "Sürtünmeli yatay zeminde itilen bir sandık için ($g = 10$ m/s²)", "Sürtünmeli yatay masada çekilen bir blok için ($g = 10$ m/s²)"],
             sekil=sekil_uret(lambda vals, u: blok_sek(f"{fs(vals['m'])} kg", [("sag", f"{fs(vals['F'])} N".replace("{,}", ",")), ("ust", f"sürtünme katsayısı k = {fs(vals['k'])}".replace("{,}", ","))])), sekil_sayisi=2)
D7["k"] = ("sürtünme katsayısı", "")

D8 = dict(W=("yapılan iş", "J"), F=("kuvvet", "N"), x=("yol", "m"))
kural_ailesi(K, ad="is_", kod="FİZ.10.2.1", sinif=10, unite="2. Ünite: Enerji", kazanim="İş ve kuvvet–yer değiştirme grafiği", degisken=D8,
             coz={"W": ("W = F \\cdot x", "W = {F} \\cdot {x}"), "F": ("F = \\frac{W}{x}", "F = \\frac{{{W}}}{{{x}}}"), "x": ("x = \\frac{W}{F}", "x = \\frac{{{W}}}{{{F}}}")},
             uret=lambda r: (lambda Fq, x: dict(F=Fq, x=x, W=Fq * x))(ri(r, 2, 100), ri(r, 1, 30)),
             baglam=["Hareket doğrultusunda sabit kuvvetle çekilen bir kasa için", "Yatay yolda itilen bir el arabası için", "İple çekilen bir kızak için (kuvvet hareket yönünde)"],
             sekil=sekil_uret(lambda vals, u: blok_sek("", [("sag", f"F = {fs(vals['F'])} N" if u != "F" else "F = ?"), ("yol", f"x = {fs(vals['x'])} m") if u != "x" else ("ust", "W = " + fs(vals['W']) + " J")])),
             sekil_sayisi=6)

D9 = dict(E=("kinetik enerji", "J"), m=("kütle", "kg"), v=("hız", "m/s"))
kural_ailesi(K, ad="kinetik", kod="FİZ.10.2.4", sinif=10, unite="2. Ünite: Enerji", kazanim="Mekanik enerji ve korunumu", degisken=D9,
             coz={"E": ("E_k = \\frac{1}{2} m v^{2}", "E_k = \\frac{{1}}{{2}} \\cdot {m} \\cdot {v}^{{2}}"), "m": ("m = \\frac{2E_k}{v^{2}}", "m = \\frac{{2 \\cdot {E}}}{{{v}^{{2}}}}")},
             uret=lambda r: (lambda mm, v: dict(m=mm, v=v, E=F(mm * v * v, 2)))(ri(r, 1, 20), ri(r, 1, 20)),
             baglam=["Hareket eden bir top için", "Yolda giden bir bisiklet için", "Kayan bir kızak için"],
             sekil=sekil_uret(lambda vals, u: arac_sek(etiket(vals, D9, u))), sekil_sayisi=4)

D10 = dict(E=("potansiyel enerji", "J"), m=("kütle", "kg"), h=("yükseklik", "m"))
kural_ailesi(K, ad="potansiyel", kod="FİZ.10.2.4", sinif=10, unite="2. Ünite: Enerji", kazanim="Mekanik enerji ve korunumu", degisken=D10,
             coz={"E": ("E_p = m g h", "E_p = {m} \\cdot 10 \\cdot {h}"), "m": ("m = \\frac{E_p}{g h}", "m = \\frac{{{E}}}{{10 \\cdot {h}}}"), "h": ("h = \\frac{E_p}{m g}", "h = \\frac{{{E}}}{{{m} \\cdot 10}}")},
             uret=lambda r: (lambda mm, h: dict(m=mm, h=h, E=mm * 10 * h))(ri(r, 1, 30), ri(r, 1, 40)),
             baglam=["Yerden yüksekteki bir cismin yere göre çekim potansiyel enerjisinde ($g = 10$ m/s²)", "Bir rafa konan kitabın yere göre çekim potansiyel enerjisinde ($g = 10$ m/s²)",
                     "Vinçle kaldırılan bir yükün yere göre çekim potansiyel enerjisinde ($g = 10$ m/s²)"],
             sekil=sekil_uret(lambda vals, u: ("serbest", dict(ogeler=[("cizgi", (0.5, 1), (9.5, 1), "-"), ("kutu", 4, 1 + 3.5, 1.4, 1.0, "#dfe7f3"), ("metin", 4.7, 5.0, f"{fs(vals['m'])} kg" if u != "m" else "m"),
                                                                       ("cizgi", (6, 1), (6, 4.5), "--"), ("metin", 7.2, 2.8, f"h = {fs(vals['h'])} m" if u != "h" else "h = ?"),
                                                                       ("metin", 2.2, 3, f"Ep = {fs(vals['E'])} J" if u != "E" else "")], xlim=(0, 10), ylim=(0.5, 6)))), sekil_sayisi=6)

D11 = dict(P=("güç", "W"), W=("iş", "J"), t=("süre", "s"))
kural_ailesi(K, ad="guc", kod="FİZ.10.2.2", sinif=10, unite="2. Ünite: Enerji", kazanim="İş, enerji ve güç ilişkisi", degisken=D11,
             coz={"P": ("P = \\frac{W}{t}", "P = \\frac{{{W}}}{{{t}}}"), "W": ("W = P \\cdot t", "W = {P} \\cdot {t}"), "t": ("t = \\frac{W}{P}", "t = \\frac{{{W}}}{{{P}}}")},
             uret=lambda r: (lambda P, t: dict(P=P, t=t, W=P * t))(ri(r, 5, 500), ri(r, 2, 60)),
             baglam=["Bir elektrik motoru için", "Yük kaldıran bir vinç için", "Merdiven çıkan bir sporcu için"], sekil_sayisi=6)

D12 = dict(n=("verim", "%"), Wc=("faydalı iş", "J"), Wg=("harcanan enerji", "J"))
kural_ailesi(K, ad="verim", kod="FİZ.10.2.5", sinif=10, unite="2. Ünite: Enerji", kazanim="Enerji kaynakları ve verimlilik", degisken=D12,
             coz={"n": ("\\eta = \\frac{W_{faydalı}}{W_{harcanan}} \\cdot 100", "\\eta = \\frac{{{Wc}}}{{{Wg}}} \\cdot 100"), "Wc": ("W_{faydalı} = \\frac{\\eta \\cdot W_{harcanan}}{100}", "W = \\frac{{{n} \\cdot {Wg}}}{{100}}")},
             uret=lambda r: (lambda n, Wg: dict(n=n, Wg=Wg, Wc=F(n * Wg, 100)))(r.choice([20, 25, 40, 50, 60, 75, 80, 90]), ri(r, 1, 50) * 100),
             baglam=["Bir elektrikli su ısıtıcısı için", "Bir elektrik motoru için", "Bir hidroelektrik santral türbini için"], sekil_sayisi=4)

D13 = dict(p=("momentum", "kg·m/s"), m=("kütle", "kg"), v=("hız", "m/s"))
kural_ailesi(K, ad="momentum", kod="11 2.2", sinif=11, unite="2. Ünite: Enerji ve Momentum", kazanim="İtme ve çizgisel momentum", degisken=D13,
             coz={"p": ("p = m \\cdot v", "p = {m} \\cdot {v}"), "m": ("m = \\frac{p}{v}", "m = \\frac{{{p}}}{{{v}}}"), "v": ("v = \\frac{p}{m}", "v = \\frac{{{p}}}{{{m}}}")},
             uret=lambda r: (lambda mm, v: dict(m=mm, v=v, p=mm * v))(ri(r, 1, 40), ri(r, 1, 30)),
             baglam=["Hareket eden bir oyuncak araba için", "Raylarda giden bir vagon için", "Kayan bir buz hokeyi diski için"], sekil=sekil_uret(lambda vals, u: arac_sek(etiket(vals, D13, u))), sekil_sayisi=6)

D14 = dict(F=("ortalama kuvvet", "N"), dt=("etkileşme süresi", "s"), dp=("momentum değişimi", "kg·m/s"))
kural_ailesi(K, ad="itme", kod="11 2.2", sinif=11, unite="2. Ünite: Enerji ve Momentum", kazanim="İtme ve çizgisel momentum", degisken=D14,
             coz={"F": ("F = \\frac{\\Delta p}{\\Delta t}", "F = \\frac{{{dp}}}{{{dt}}}"), "dp": ("\\Delta p = F \\cdot \\Delta t", "\\Delta p = {F} \\cdot {dt}")},
             uret=lambda r: (lambda Fq, dt: dict(F=Fq, dt=dt, dp=Fq * dt))(ri(r, 10, 500), secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, F(1, 20)])),
             baglam=["Topa vuran bir futbolcunun uyguladığı itmede", "Duvara çarpan bir topun etkileşmesinde", "Çekiçle çakılan bir çivinin etkileşmesinde"],
             kontrolcu=lambda v: F(v["dp"]).denominator == 1, sekil_sayisi=4)

D15 = dict(h=("düşme yüksekliği", "m"), t=("düşme süresi", "s"))
kural_ailesi(K, ad="serbest_dusme", kod="11 1.1", sinif=11, unite=U11, kazanim="Serbest düşme ve düşey atış", degisken=D15,
             coz={"h": ("h = \\frac{1}{2} g t^{2}", "h = \\frac{{1}}{{2}} \\cdot 10 \\cdot {t}^{{2}}"), "t": ("t = \\sqrt{\\frac{2h}{g}}", "t = \\sqrt{{\\frac{{2 \\cdot {h}}}{{10}}}}")},
             uret=lambda r: (lambda t: dict(t=t, h=5 * t * t))(ri(r, 1, 8)),
             baglam=["Serbest bırakılan bir cisim için ($g = 10$ m/s², hava direnci önemsiz)", "Bir binanın tepesinden serbest bırakılan bir taş için ($g = 10$ m/s²)", "Bir köprüden serbest bırakılan bir anahtar için ($g = 10$ m/s²)"],
             sekil_sayisi=4)

D16 = dict(v=("yere çarpma hızı", "m/s"), t=("düşme süresi", "s"))
kural_ailesi(K, ad="serbest_hiz", kod="11 1.1", sinif=11, unite=U11, kazanim="Serbest düşme ve düşey atış", degisken=D16,
             coz={"v": ("v = g t", "v = 10 \\cdot {t}"), "t": ("t = \\frac{v}{g}", "t = \\frac{{{v}}}{{10}}")},
             uret=lambda r: (lambda t: dict(t=t, v=10 * t))(ri(r, 1, 9)),
             baglam=["Serbest düşmeye bırakılan bir cisim için ($g = 10$ m/s²)", "Yüksekten düşen bir meyve için ($g = 10$ m/s²)"], sekil_sayisi=2)

D17 = dict(x=("menzil (yatay uzaklık)", "m"), v0=("atış hızı", "m/s"), t=("uçuş süresi", "s"))
kural_ailesi(K, ad="yatay_atis", kod="11 1.2", sinif=11, unite=U11, kazanim="İki boyutta hareket: yatay ve eğik atış", degisken=D17,
             coz={"x": ("x = v_0 \\cdot t", "x = {v0} \\cdot {t}"), "v0": ("v_0 = \\frac{x}{t}", "v_0 = \\frac{{{x}}}{{{t}}}")},
             uret=lambda r: (lambda v0, t: dict(v0=v0, t=t, x=v0 * t))(ri(r, 2, 30), ri(r, 1, 6)),
             baglam=["Yatay atılan bir cisim için (hava direnci önemsiz)", "Bir masadan yatay fırlayan bilye için (hava direnci önemsiz)", "Uçurumdan yatay atılan taş için (hava direnci önemsiz)"], sekil_sayisi=4)

D18 = dict(a=("merkezcil ivme", "m/s²"), v=("çizgisel hız", "m/s"), r=("yarıçap", "m"))
kural_ailesi(K, ad="merkezcil", kod="11 1.6", sinif=11, unite=U11, kazanim="Düzgün çembersel hareket", degisken=D18,
             coz={"a": ("a_m = \\frac{v^{2}}{r}", "a_m = \\frac{{{v}^{{2}}}}{{{r}}}"), "r": ("r = \\frac{v^{2}}{a_m}", "r = \\frac{{{v}^{{2}}}}{{{a}}}")},
             uret=lambda r: (lambda v, rr: dict(v=v, r=rr, a=F(v * v, rr)))(ri(r, 2, 20), ri(r, 1, 20)),
             baglam=["Düzgün çembersel hareket yapan bir cisim için", "Virajda sabit süratle dönen bir araç için", "İpe bağlı döndürülen bir taş için"],
             kontrolcu=lambda v: F(v["a"]).denominator == 1, sekil_sayisi=4)

D19 = dict(Fm=("merkezcil kuvvet", "N"), m=("kütle", "kg"), v=("sürat", "m/s"), r=("yarıçap", "m"))
kural_ailesi(K, ad="merkezcil_kuvvet", kod="12 1.1", sinif=12, unite=U12, kazanim="Düzgün çembersel hareket ve virajda emniyetli dönüş", degisken=D19,
             coz={"Fm": ("F_m = \\frac{m v^{2}}{r}", "F_m = \\frac{{{m} \\cdot {v}^{{2}}}}{{{r}}}")},
             uret=lambda r: (lambda mm, v, rr: dict(m=mm, v=v, r=rr, Fm=F(mm * v * v, rr)))(ri(r, 1, 10), ri(r, 2, 12), ri(r, 1, 10)),
             baglam=["Yatay düzlemde düzgün çembersel hareket yapan bir cisim için", "Virajı dönen bir araç için", "Döner salıncaktaki bir çocuk için"],
             kontrolcu=lambda v: F(v["Fm"]).denominator == 1, sekil_sayisi=2)

D20 = dict(tau=("tork", "N·m"), F=("kuvvet", "N"), d=("kuvvet kolu", "m"))
kural_ailesi(K, ad="tork", kod="11 1.7", sinif=11, unite=U11, kazanim="Tork, denge ve kütle merkezi", degisken=D20,
             coz={"tau": ("\\tau = F \\cdot d", "\\tau = {F} \\cdot {d}"), "F": ("F = \\frac{\\tau}{d}", "F = \\frac{{{tau}}}{{{d}}}"), "d": ("d = \\frac{\\tau}{F}", "d = \\frac{{{tau}}}{{{F}}}")},
             uret=lambda r: (lambda Fq, d: dict(F=Fq, d=d, tau=Fq * d))(ri(r, 2, 100), secf(r, [F(1, 2), 1, 2, 3, F(3, 2), 4, F(1, 4)])),
             baglam=["Kuvvet kola dik uygulanan bir anahtar için", "Kapı koluna dik uygulanan kuvvet için", "Somun sıkan bir İngiliz anahtarı için"],
             kontrolcu=lambda v: F(v["tau"]).denominator == 1, sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: ("serbest", dict(ogeler=[("cizgi", (1, 3), (8, 3), "-"), ("daire", 1, 3, 0.2, "black"), ("ok", (8, 3), (8, 4.6), f"F = {fs(vals['F'])} N".replace('{,}', ',') if u != "F" else "F = ?"),
                                                                     ("metin", 4.5, 2.5, f"d = {fs(vals['d'])} m".replace('{,}', ',') if u != "d" else "d = ?"), ("metin", 4.5, 4.8, f"τ = {fs(vals['tau'])} N·m".replace('{,}', ',') if u != "tau" else "")],
                                                             xlim=(0, 9.5), ylim=(1.5, 5.5)))))

D21 = dict(F2=("dengeleyen kuvvet", "N"), F1=("yük", "N"), d1=("yükün desteğe uzaklığı", "m"), d2=("kuvvetin desteğe uzaklığı", "m"))
kural_ailesi(K, ad="kaldirac", kod="FİZ.9.E4", sinif=9, unite="6. Ünite (Ek): Genleşme ve Basit Makineler", kazanim="Basit makineler: kaldıraç, makara, eğik düzlem", degisken=D21,
             coz={"F2": ("F_1 d_1 = F_2 d_2", "F_2 = \\frac{{{F1} \\cdot {d1}}}{{{d2}}}"), "F1": ("F_1 d_1 = F_2 d_2", "F_1 = \\frac{{{F2} \\cdot {d2}}}{{{d1}}}")},
             uret=lambda r: (lambda F1, d1, d2: dict(F1=F1, d1=d1, d2=d2, F2=F(F1 * d1, d2)))(ri(r, 10, 200), ri(r, 1, 6), ri(r, 1, 8)),
             baglam=["Yatay dengedeki ağırlığı önemsiz bir kaldıraçta", "Dengedeki bir tahterevallide", "Dengedeki bir manivela çubuğunda"],
             kontrolcu=lambda v: F(v["F2"]).denominator == 1 and v["d1"] != v["d2"], sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: ("serbest", dict(ogeler=[("cizgi", (0.5, 3), (9.5, 3), "-"), ("poligon", [(4.5, 3), (4.0, 2.2), (5.0, 2.2)], "#dfe7f3"),
                                                                     ("ok", (1.5, 2.9), (1.5, 1.6), f"{fs(vals['F1'])} N" if u != "F1" else "yük ?"), ("ok", (8.0, 2.9), (8.0, 1.6), f"{fs(vals['F2'])} N" if u != "F2" else "F ?"),
                                                                     ("metin", 3.0, 3.35, f"{fs(vals['d1'])} m"), ("metin", 6.25, 3.35, f"{fs(vals['d2'])} m")], xlim=(0, 10), ylim=(1, 5)))))

D22 = dict(F=("çekme kuvveti", "N"), G=("yükün ağırlığı", "N"), h=("eğik düzlemin yüksekliği", "m"), L=("eğik düzlemin boyu", "m"))
kural_ailesi(K, ad="egik_duzlem", kod="FİZ.9.E4", sinif=9, unite="6. Ünite (Ek): Genleşme ve Basit Makineler", kazanim="Basit makineler: kaldıraç, makara, eğik düzlem", degisken=D22,
             coz={"F": ("F \\cdot L = G \\cdot h", "F = \\frac{{{G} \\cdot {h}}}{{{L}}}"), "G": ("F \\cdot L = G \\cdot h", "G = \\frac{{{F} \\cdot {L}}}{{{h}}}")},
             uret=lambda r: (lambda G, k, tri: dict(G=G, h=tri[0] * k, L=tri[2] * k, F=F(G * tri[0], tri[2])))(ri(r, 1, 30) * 10, ri(r, 1, 3), r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (1, 1, 2), (1, 1, 4)])),
             baglam=["Sürtünmesiz bir eğik düzlemde yükü sabit hızla yukarı çıkarmak için düzleme paralel kuvvet uygulanıyor.", "Sürtünmesiz rampadan bir kasa sabit hızla çekiliyor."],
             kontrolcu=lambda v: F(v["F"]).denominator == 1, sekil_sayisi=4,
             sekil=sekil_uret(lambda vals, u: ("serbest", dict(ogeler=[("poligon", [(1, 1), (9, 1), (9, 5.8)], "#eef3fa"), ("metin", 9.6, 3.4, f"{fs(vals['h'])} m"), ("metin", 4.6, 3.8, f"{fs(vals['L'])} m"),
                                                                     ("kutu", 5.2, 3.15, 0.9, 0.7, "#dfe7f3"), ("metin", 5.6, 4.4, f"{fs(vals['G'])} N" if u != "G" else "G ?")], xlim=(0, 10.5), ylim=(0.5, 6.5)))))

# ================= MADDE, BASINÇ, ISI =================
UA = "3. Ünite: Akışkanlar"
UE = "4. Ünite: Enerji"
D23 = dict(d=("özkütle", "g/cm³"), m=("kütle", "g"), V=("hacim", "cm³"))
kural_ailesi(K, ad="ozkutle", kod="FİZ.9.E1", sinif=9, unite="5. Ünite (Ek): Madde ve Özellikleri", kazanim="Kütle, hacim ve özkütle; karışımların özkütlesi", degisken=D23,
             coz={"d": ("d = \\frac{m}{V}", "d = \\frac{{{m}}}{{{V}}}"), "m": ("m = d \\cdot V", "m = {d} \\cdot {V}"), "V": ("V = \\frac{m}{d}", "V = \\frac{{{m}}}{{{d}}}")},
             uret=lambda r: (lambda d, V: dict(d=d, V=V, m=d * V))(secf(r, [F(1, 2), 1, F(3, 2), 2, F(5, 2), 3, 4, F(27, 10), F(79, 10), F(19, 2)]), ri(r, 2, 100)),
             baglam=["Bir metal parça için", "Bir sıvı numunesi için", "Bir taş parçası için"],
             kontrolcu=lambda v: F(v["m"]).denominator <= 10, sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: ("tablo", dict(basliklar=["Kütle (g)", "Hacim (cm³)", "Özkütle (g/cm³)"], satirlar=[[fs(vals['m']).replace('{,}', ',') if u != "m" else "?", fs(vals['V']) if u != "V" else "?", fs(vals['d']).replace('{,}', ',') if u != "d" else "?"]],
                                                         baslik="Ölçüm sonuçları"))))

D24 = dict(P=("basınç", "Pa"), F=("dik kuvvet", "N"), A=("yüzey alanı", "m²"))
kural_ailesi(K, ad="kati_basinc", kod="FİZ.9.3.1", sinif=9, unite=UA, kazanim="Basınçla ilgili çıkarım yapar; basınca etki eden etmenleri belirler", degisken=D24,
             coz={"P": ("P = \\frac{F}{A}", "P = \\frac{{{F}}}{{{A}}}"), "F": ("F = P \\cdot A", "F = {P} \\cdot {A}"), "A": ("A = \\frac{F}{P}", "A = \\frac{{{F}}}{{{P}}}")},
             uret=lambda r: (lambda P, A: dict(P=P, A=A, F=P * A))(ri(r, 1, 50) * 100, secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, F(1, 4)])),
             baglam=["Yatay zemine konan bir kutunun zemine uyguladığı basınçta", "Bir masaya konan blok için", "Karda duran bir kayakçı için"],
             kontrolcu=lambda v: F(v["F"]).denominator == 1, sekil_sayisi=6)

D25 = dict(P=("sıvı basıncı", "Pa"), d=("sıvının özkütlesi", "kg/m³"), h=("derinlik", "m"))
kural_ailesi(K, ad="sivi_basinc", kod="FİZ.9.3.2", sinif=9, unite=UA, kazanim="Durgun sıvılarda basınçla ilgili çıkarım yapar", degisken=D25,
             coz={"P": ("P = d \\cdot g \\cdot h", "P = {d} \\cdot 10 \\cdot {h}"), "h": ("h = \\frac{P}{d g}", "h = \\frac{{{P}}}{{{d} \\cdot 10}}"), "d": ("d = \\frac{P}{g h}", "d = \\frac{{{P}}}{{10 \\cdot {h}}}")},
             uret=lambda r: (lambda d, h: dict(d=d, h=h, P=d * 10 * h))(r.choice([800, 1000, 1200, 1500, 13600]), ri(r, 1, 20)),
             baglam=["Durgun bir sıvıda ($g = 10$ m/s²)", "Bir sıvı deposunda ($g = 10$ m/s²)", "Sıvı dolu bir tankta ($g = 10$ m/s²)"], sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: kap_sek([f"h = {fs(vals['h'])} m" if u != "h" else "h = ?", f"d = {fs(vals['d'])} kg/m³" if u != "d" else "d = ?", f"P = {fs(vals['P'])} Pa" if u != "P" else "P = ?"])))

D26 = dict(Fk=("kaldırma kuvveti", "N"), V=("batan hacim", "dm³"), d=("sıvının özkütlesi", "kg/dm³"))
kural_ailesi(K, ad="kaldirma", kod="FİZ.9.3.5", sinif=9, unite=UA, kazanim="Deneyle kaldırma kuvvetinin bağlı olduğu değişkenleri analiz eder", degisken=D26,
             coz={"Fk": ("F_k = V_b \\cdot d_s \\cdot g", "F_k = {V} \\cdot {d} \\cdot 10"), "V": ("V_b = \\frac{F_k}{d_s g}", "V_b = \\frac{{{Fk}}}{{{d} \\cdot 10}}")},
             uret=lambda r: (lambda V, d: dict(V=V, d=d, Fk=V * d * 10))(ri(r, 1, 40), secf(r, [F(4, 5), 1, F(6, 5), F(3, 2), F(1, 2)])),
             baglam=["Bir sıvıya tamamen batırılan bir cisim için ($g = 10$ m/s²)", "Bir sıvıda yüzen bir cisim için ($g = 10$ m/s²)"],
             kontrolcu=lambda v: F(v["Fk"]).denominator == 1, sekil_sayisi=4)

D27 = dict(Q=("verilen ısı", "cal"), m=("kütle", "g"), c=("öz ısı", "cal/g·°C"), dT=("sıcaklık değişimi", "°C"))
kural_ailesi(K, ad="isi", kod="FİZ.9.4.2", sinif=9, unite=UE, kazanim="Isı, öz ısı, ısı sığası ve sıcaklık farkı arasındaki matematiksel modele ulaşır", degisken=D27,
             coz={"Q": ("Q = m \\cdot c \\cdot \\Delta T", "Q = {m} \\cdot {c} \\cdot {dT}"), "m": ("m = \\frac{Q}{c \\Delta T}", "m = \\frac{{{Q}}}{{{c} \\cdot {dT}}}"), "dT": ("\\Delta T = \\frac{Q}{m c}", "\\Delta T = \\frac{{{Q}}}{{{m} \\cdot {c}}}")},
             uret=lambda r: (lambda mm, c, dT: dict(m=mm, c=c, dT=dT, Q=mm * c * dT))(ri(r, 1, 50) * 10, secf(r, [1, F(1, 2), F(1, 5), F(1, 10), F(9, 100)]), ri(r, 2, 80)),
             baglam=["Isıtılan bir madde için", "Bir kaptaki sıvının ısıtılmasında", "Ocakta ısıtılan bir metal için"],
             kontrolcu=lambda v: F(v["Q"]).denominator == 1, sekil_sayisi=6)

D28 = dict(Q=("gereken ısı", "cal"), m=("kütle", "g"), L=("erime ısısı", "cal/g"))
kural_ailesi(K, ad="hal_degisimi", kod="FİZ.9.4.3", sinif=9, unite=UE, kazanim="Saf maddelerin hâl değişimini etkileyen nitelikler ve gereken ısının bağlı olduğu değişkenler hakkında çıkarım yapar", degisken=D28,
             coz={"Q": ("Q = m \\cdot L", "Q = {m} \\cdot {L}"), "m": ("m = \\frac{Q}{L}", "m = \\frac{{{Q}}}{{{L}}}")},
             uret=lambda r: (lambda mm, L: dict(m=mm, L=L, Q=mm * L))(ri(r, 1, 50) * 10, r.choice([80, 540, 25, 60, 100])),
             baglam=["Erime sıcaklığındaki bir katının tamamen erimesi için", "Erime sıcaklığındaki buzun tamamen erimesi için"], sekil_sayisi=2)

D29 = dict(T=("denge sıcaklığı", "°C"), m1=("sıcak suyun kütlesi", "g"), T1=("sıcak suyun sıcaklığı", "°C"), m2=("soğuk suyun kütlesi", "g"), T2=("soğuk suyun sıcaklığı", "°C"))
kural_ailesi(K, ad="isil_denge", kod="FİZ.9.4.4", sinif=9, unite=UE, kazanim="Isıl denge durumuyla ilgili araştırma ve bilimsel gözlem yapar", degisken=D29,
             coz={"T": ("m_1 (T_1 - T) = m_2 (T - T_2)", "T = \\frac{{{m1} \\cdot {T1} + {m2} \\cdot {T2}}}{{{m1} + {m2}}}")},
             uret=lambda r: (lambda m1, T1, m2, T2: dict(m1=m1, T1=T1, m2=m2, T2=T2, T=F(m1 * T1 + m2 * T2, m1 + m2)))(ri(r, 1, 20) * 10, ri(r, 50, 90), ri(r, 1, 20) * 10, ri(r, 5, 40)),
             baglam=["Isıca yalıtılmış bir kapta sıcak ve soğuk su karıştırılıyor.", "Yalıtılmış bir termosta iki farklı sıcaklıktaki su karıştırılıyor."],
             kontrolcu=lambda v: F(v["T"]).denominator == 1, sekil_sayisi=2)

D30 = dict(dL=("uzama miktarı", "mm"), L0=("ilk boy", "m"), k=("boyca uzama katsayısı (mm/m·°C)", ""), dT=("sıcaklık artışı", "°C"))
kural_ailesi(K, ad="genlesme", kod="FİZ.9.E3", sinif=9, unite="6. Ünite (Ek): Genleşme ve Basit Makineler", kazanim="Katı, sıvı ve gazlarda genleşme", degisken=D30,
             coz={"dL": ("\\Delta L = L_0 \\cdot \\lambda \\cdot \\Delta T", "\\Delta L = {L0} \\cdot {k} \\cdot {dT}")},
             uret=lambda r: (lambda L0, k, dT: dict(L0=L0, k=k, dT=dT, dL=L0 * k * dT))(ri(r, 1, 20), secf(r, [F(1, 100), F(2, 100), F(12, 1000)]), ri(r, 10, 100)),
             baglam=["Isıtılan metal bir çubuk için", "Yazın ısınan bir demiryolu rayı için"], kontrolcu=lambda v: F(v["dL"]).denominator <= 10, sekil_sayisi=2)

# ================= ELEKTRİK =================
UEL = "3. Ünite: Elektrik"
D31 = dict(V=("potansiyel farkı", "V"), I=("akım", "A"), R=("direnç", "Ω"))
kural_ailesi(K, ad="ohm", kod="FİZ.10.3.3", sinif=10, unite=UEL, kazanim="Ohm yasası ve ölçü aletleri", degisken=D31,
             coz={"V": ("V = I \\cdot R", "V = {I} \\cdot {R}"), "I": ("I = \\frac{V}{R}", "I = \\frac{{{V}}}{{{R}}}"), "R": ("R = \\frac{V}{I}", "R = \\frac{{{V}}}{{{I}}}")},
             uret=lambda r: (lambda I, R: dict(I=I, R=R, V=I * R))(secf(r, [F(1, 2), 1, 2, 3, 4, 5, F(3, 2), 6]), ri(r, 1, 30)),
             baglam=["Bir iletken tel için", "Bir elektrik devresindeki direnç için", "Bir lamba için", "Bir ısıtıcı teli için"],
             kontrolcu=lambda v: F(v["V"]).denominator == 1, sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: devre_sek([f"{fs(vals['V'])} V" if u != "V" else "V = ?", f"{fs(vals['R'])} Ω" if u != "R" else "R = ?"] + ([f"I = {fs(vals['I'])} A".replace('{,}', ',')] if u != "I" else []))))

D32 = dict(I=("ana koldan geçen akım", "A"), V=("üreteç gerilimi", "V"), R1=("1. direnç", "Ω"), R2=("2. direnç", "Ω"), R3=("3. direnç", "Ω"))
kural_ailesi(K, ad="seri_devre", kod="FİZ.10.3.4", sinif=10, unite=UEL, kazanim="Dirençlerin bağlanması", degisken=D32,
             coz={"I": ("I = \\frac{V}{R_1 + R_2 + R_3}", "I = \\frac{{{V}}}{{{R1} + {R2} + {R3}}}")},
             uret=lambda r: (lambda R1, R2, R3, I: dict(R1=R1, R2=R2, R3=R3, I=I, V=I * (R1 + R2 + R3)))(ri(r, 1, 10), ri(r, 1, 10), ri(r, 1, 10), ri(r, 1, 5)),
             baglam=["Üç direnç seri bağlanıp üretece bağlanıyor (iç direnç önemsiz).", "Seri bağlı üç lamba bir üretece bağlanıyor (iç direnç önemsiz)."], sekil_sayisi=4,
             sekil=lambda vals, u, bi: devre_sek([f"{fs(vals['V'])} V", f"{fs(vals['R1'])} Ω", f"{fs(vals['R2'])} Ω", f"{fs(vals['R3'])} Ω"]))

D33 = dict(Re=("eşdeğer direnç", "Ω"), R1=("1. direnç", "Ω"), R2=("2. direnç", "Ω"))
kural_ailesi(K, ad="paralel_devre", kod="FİZ.10.3.4", sinif=10, unite=UEL, kazanim="Dirençlerin bağlanması", degisken=D33,
             coz={"Re": ("R_{eş} = \\frac{R_1 R_2}{R_1 + R_2}", "R_{{eş}} = \\frac{{{R1} \\cdot {R2}}}{{{R1} + {R2}}}")},
             uret=lambda r: (lambda R1, R2: dict(R1=R1, R2=R2, Re=F(R1 * R2, R1 + R2)))(ri(r, 1, 30), ri(r, 1, 30)),
             baglam=["İki direnç paralel bağlanıyor.", "İki ısıtıcı teli paralel bağlanıyor.", "İki lamba paralel bağlanıyor."], kontrolcu=lambda v: F(v["Re"]).denominator == 1, sekil_sayisi=3,
             sekil=lambda vals, u, bi: devre_sek(["", f"{fs(vals['R1'])} Ω", f"{fs(vals['R2'])} Ω"], paralel=True))

D34 = dict(P=("elektriksel güç", "W"), V=("gerilim", "V"), I=("akım", "A"))
kural_ailesi(K, ad="elektrik_guc", kod="11 3.2", sinif=11, unite="3. Ünite: Elektrik ve Manyetizma", kazanim="Elektrik akımı, Ohm yasası ve devreler", degisken=D34,
             coz={"P": ("P = V \\cdot I", "P = {V} \\cdot {I}"), "I": ("I = \\frac{P}{V}", "I = \\frac{{{P}}}{{{V}}}"), "V": ("V = \\frac{P}{I}", "V = \\frac{{{P}}}{{{I}}}")},
             uret=lambda r: (lambda V, I: dict(V=V, I=I, P=V * I))(r.choice([6, 9, 12, 24, 110, 220]), secf(r, [F(1, 2), 1, 2, 3, 5, 10])),
             baglam=["Bir elektrikli cihaz için", "Bir saç kurutma makinesi için", "Bir lamba için"], kontrolcu=lambda v: F(v["P"]).denominator == 1, sekil_sayisi=6)

D35 = dict(E=("harcanan enerji", "kWh"), P=("güç", "kW"), t=("çalışma süresi", "saat"))
kural_ailesi(K, ad="elektrik_enerji", kod="11 3.2", sinif=11, unite="3. Ünite: Elektrik ve Manyetizma", kazanim="Elektrik akımı, Ohm yasası ve devreler", degisken=D35,
             coz={"E": ("E = P \\cdot t", "E = {P} \\cdot {t}"), "t": ("t = \\frac{E}{P}", "t = \\frac{{{E}}}{{{P}}}")},
             uret=lambda r: (lambda P, t: dict(P=P, t=t, E=P * t))(secf(r, [F(1, 2), 1, 2, F(3, 2), 3]), ri(r, 1, 12)),
             baglam=["Bir fırın için", "Bir klima için", "Bir çamaşır makinesi için"], kontrolcu=lambda v: F(v["E"]).denominator <= 2, sekil_sayisi=2)

D36 = dict(Vs=("ikincil gerilim", "V"), Vp=("birincil gerilim", "V"), Np=("birincil sarım sayısı", ""), Ns=("ikincil sarım sayısı", ""))
kural_ailesi(K, ad="transformator", kod="11 3.4", sinif=11, unite="3. Ünite: Elektrik ve Manyetizma", kazanim="Alternatif akım, transformatörler ve elektrik enerjisinin iletimi", degisken=D36,
             coz={"Vs": ("\\frac{V_p}{V_s} = \\frac{N_p}{N_s}", "V_s = \\frac{{{Vp} \\cdot {Ns}}}{{{Np}}}")},
             uret=lambda r: (lambda Vp, Np, Ns: dict(Vp=Vp, Np=Np, Ns=Ns, Vs=F(Vp * Ns, Np)))(r.choice([12, 24, 110, 220, 240]), ri(r, 1, 20) * 50, ri(r, 1, 20) * 50),
             baglam=["İdeal bir transformatörde", "Kayıpsız bir transformatörde"], kontrolcu=lambda v: F(v["Vs"]).denominator == 1 and v["Np"] != v["Ns"], sekil_sayisi=2)

# ================= DALGALAR, OPTİK, MODERN =================
UD = "4. Ünite: Dalgalar"
D37 = dict(v=("yayılma hızı", "m/s"), lam=("dalga boyu", "m"), f=("frekans", "Hz"))
kural_ailesi(K, ad="dalga", kod="FİZ.10.4.2", sinif=10, unite=UD, kazanim="Dalgaların temel kavramları", degisken=D37,
             coz={"v": ("v = \\lambda \\cdot f", "v = {lam} \\cdot {f}"), "lam": ("\\lambda = \\frac{v}{f}", "\\lambda = \\frac{{{v}}}{{{f}}}"), "f": ("f = \\frac{v}{\\lambda}", "f = \\frac{{{v}}}{{{lam}}}")},
             uret=lambda r: (lambda lam, f: dict(lam=lam, f=f, v=lam * f))(secf(r, [F(1, 2), 1, 2, 3, 4, 5, F(1, 4)]), ri(r, 1, 50)),
             baglam=["Bir yay dalgası için", "Su yüzeyinde ilerleyen bir dalga için", "Bir ip üzerinde ilerleyen dalga için", "Bir ses dalgası için"],
             kontrolcu=lambda v: F(v["v"]).denominator == 1, sekil_sayisi=6,
             sekil=sekil_uret(lambda vals, u: dalga_sek([f"λ = {fs(vals['lam'])} m".replace('{,}', ',') if u != "lam" else "λ = ?", f"f = {fs(vals['f'])} Hz" if u != "f" else "f = ?", f"v = {fs(vals['v'])} m/s" if u != "v" else "v = ?"])))

D38 = dict(T=("periyot", "s"), f=("frekans", "Hz"))
kural_ailesi(K, ad="periyot", kod="FİZ.10.4.1", sinif=10, unite=UD, kazanim="Periyodik hareketler: sarkaçlar, periyot ve frekans", degisken=D38,
             coz={"T": ("T = \\frac{1}{f}", "T = \\frac{{1}}{{{f}}}"), "f": ("f = \\frac{1}{T}", "f = \\frac{{1}}{{{T}}}")},
             uret=lambda r: (lambda f: dict(f=f, T=1 / F(f)))(secf(r, [F(1, 2), F(1, 4), F(1, 5), 2, 4, 5, 10, 20, F(1, 10)])),
             baglam=["Salınım yapan bir sarkaç için", "Titreşen bir yay için", "Dönen bir çark için"], sekil_sayisi=2)

D39 = dict(n=("kırıcılık indisi", ""), v=("ışığın ortamdaki hızı", "×10⁸ m/s"))
kural_ailesi(K, ad="kirilma_indisi", kod="11 4.1", sinif=11, unite="4. Ünite: Dalgalar ve Optik", kazanim="Dalga büyüklükleri, yansıma, kırılma, girişim, kırınım", degisken=D39,
             coz={"n": ("n = \\frac{c}{v}", "n = \\frac{{3}}{{{v}}}"), "v": ("v = \\frac{c}{n}", "v = \\frac{{3}}{{{n}}}")},
             uret=lambda r: (lambda n: dict(n=n, v=3 / F(n)))(secf(r, [F(3, 2), F(4, 3), 2, F(5, 4), F(6, 5), F(5, 3)])),
             baglam=["Işık hızı boşlukta $3 \\times 10^{8}$ m/s olmak üzere bir cam için", "Boşlukta ışık hızı $3 \\times 10^{8}$ m/s olmak üzere bir sıvı için"], sekil_sayisi=0)

D40 = dict(di=("görüntünün merceğe uzaklığı", "cm"), do=("cismin merceğe uzaklığı", "cm"), fo=("odak uzaklığı", "cm"))
kural_ailesi(K, ad="mercek", kod="11 4.2", sinif=11, unite="4. Ünite: Dalgalar ve Optik", kazanim="Aynalar ve mercekler", degisken=D40,
             coz={"di": ("\\frac{1}{f} = \\frac{1}{d_c} + \\frac{1}{d_g}", "d_g = \\frac{{{fo} \\cdot {do}}}{{{do} - {fo}}}"), "fo": ("\\frac{1}{f} = \\frac{1}{d_c} + \\frac{1}{d_g}", "f = \\frac{{{do} \\cdot {di}}}{{{do} + {di}}}")},
             uret=lambda r: (lambda fo, do: dict(fo=fo, do=do, di=F(fo * do, do - fo)) if do > fo else None)(ri(r, 5, 30), ri(r, 10, 90)),
             baglam=["İnce kenarlı bir mercekte gerçek görüntü oluşuyor.", "Yakınsak bir mercekle ekranda gerçek görüntü elde ediliyor."],
             kontrolcu=lambda v: F(v["di"]).denominator == 1, sekil_sayisi=2)

D41 = dict(Ek=("fotoelektronların en büyük kinetik enerjisi", "eV"), E=("foton enerjisi", "eV"), W=("eşik enerjisi (bağlanma enerjisi)", "eV"))
kural_ailesi(K, ad="fotoelektrik", kod="12 5.2", sinif=12, unite="5. Ünite: Modern Fizik", kazanim="Kuantum fiziğine giriş: siyah cisim, fotoelektrik, Compton, de Broglie", degisken=D41,
             coz={"Ek": ("E_k = E_{foton} - W_0", "E_k = {E} - {W}"), "W": ("W_0 = E_{foton} - E_k", "W_0 = {E} - {Ek}")},
             uret=lambda r: (lambda W, Ek: dict(W=W, Ek=Ek, E=W + Ek))(secf(r, [2, F(5, 2), 3, F(7, 2), 4, F(9, 2)]), secf(r, [F(1, 2), 1, F(3, 2), 2, 3])),
             baglam=["Bir metal yüzeye ışık düşürülüyor.", "Fotoelektrik deneyinde bir katot ışıklandırılıyor."], sekil_sayisi=2)

D42 = dict(N=("kalan madde miktarı", "g"), N0=("başlangıç miktarı", "g"), n=("geçen yarı ömür sayısı", ""))
kural_ailesi(K, ad="yari_omur", kod="12 4.2", sinif=12, unite="4. Ünite: Atom Fiziğine Giriş ve Radyoaktivite", kazanim="Radyoaktivite, fisyon, füzyon ve radyasyonun etkileri", degisken=D42,
             coz={"N": ("N = \\frac{N_0}{2^{n}}", "N = \\frac{{{N0}}}{{2^{{{n}}}}}"), "N0": ("N_0 = N \\cdot 2^{n}", "N_0 = {N} \\cdot 2^{{{n}}}")},
             uret=lambda r: (lambda N0, n: dict(N0=N0, n=n, N=F(N0, 2 ** n)))(r.choice([16, 32, 64, 80, 96, 128, 160, 200, 256, 320]), ri(r, 1, 5)),
             baglam=["Radyoaktif bir örnekte", "Bir laboratuvardaki radyoaktif izotopta"], kontrolcu=lambda v: F(v["N"]).denominator == 1, sekil_sayisi=2)

D43 = dict(F=("yay kuvveti", "N"), k=("yay sabiti", "N/m"), x=("uzama miktarı", "m"))
kural_ailesi(K, ad="yay", kod="12 2.1", sinif=12, unite="2. Ünite: Basit Harmonik Hareket", kazanim="Basit harmonik hareket, yay ve basit sarkaç", degisken=D43,
             coz={"F": ("F = k \\cdot x", "F = {k} \\cdot {x}"), "k": ("k = \\frac{F}{x}", "k = \\frac{{{F}}}{{{x}}}"), "x": ("x = \\frac{F}{k}", "x = \\frac{{{F}}}{{{k}}}")},
             uret=lambda r: (lambda k, x: dict(k=k, x=x, F=k * x))(ri(r, 1, 20) * 10, secf(r, [F(1, 10), F(1, 5), F(1, 2), F(1, 20), F(3, 10)])),
             baglam=["Esnek bir yay için", "Bir dinamometre yayı için", "Bir araba süspansiyon yayı için"], kontrolcu=lambda v: F(v["F"]).denominator == 1, sekil_sayisi=6)

D44 = dict(Ep=("yayda depolanan enerji", "J"), k=("yay sabiti", "N/m"), x=("sıkışma miktarı", "m"))
kural_ailesi(K, ad="yay_enerji", kod="12 2.2", sinif=12, unite="2. Ünite: Basit Harmonik Hareket", kazanim="Basit harmonik harekette enerji ve grafikler", degisken=D44,
             coz={"Ep": ("E_p = \\frac{1}{2} k x^{2}", "E_p = \\frac{{1}}{{2}} \\cdot {k} \\cdot {x}^{{2}}")},
             uret=lambda r: (lambda k, x: dict(k=k, x=x, Ep=F(k, 2) * x * x))(ri(r, 1, 50) * 20, secf(r, [F(1, 10), F(1, 5), F(1, 2), 1])),
             baglam=["Sıkıştırılmış bir yay için", "Gerilen bir yay için"], kontrolcu=lambda v: F(v["Ep"]).denominator <= 2, sekil_sayisi=2)


# ================= GRAFİK SORULARI (görsel) =================
@K.aile(kod="FİZ.10.1.1", sinif=10, unite=U10, kazanim="Sabit hızlı hareket: temel kavramlar ve grafikler", formlar=10, sekil=tuple(range(10)))
def hareket_grafik(r, f):
    if f in (0, 1):
        v = ri(r, 1, 10)
        T = ri(r, 3, 8)
        sek = ("fonksiyon", dict(egriler=[([0, T], [0, v * T], "-")], xlim=(0, T + 1), ylim=(0, v * T * 1.2), xtik=list(range(0, T + 2)), ytik=[0, v * T], xlabel="t (s)", ylabel="x (m)"))
        if f == 0:
            return Soru("Şekilde bir hareketlinin konum-zaman grafiği verilmiştir. Hareketlinin hızı kaç m/s'dir?", v, [v * T, v + 1, F(T, v), v * 2], [f"Eğim = hız: $\\frac{{{v * T}}}{{{T}}} = {v}$."], f"${v}$ m/s",
                        bicim=lambda t: m(fs(t)) + " m/s", sekil=sek, verilenler=f"{T} saniyede {v * T} m.")
        t2 = ri(r, T + 1, T + 6)
        return Soru(f"Şekilde bir hareketlinin konum-zaman grafiği verilmiştir. Hareket aynı şekilde sürerse {t2}. saniyede konumu kaç m olur?", v * t2, [v * T, v * t2 + v, v * (t2 - 1), v * T + t2], [f"Hız ${v}$ m/s; $x = {v} \\cdot {t2} = {v * t2}$."],
                    f"${v * t2}$ m", bicim=lambda t: m(fs(t)) + " m", sekil=sek, verilenler=f"{T} saniyede {v * T} m.")
    if f in (2, 3, 4):
        a = ri(r, 1, 5)
        T = ri(r, 2, 6)
        T2 = T + ri(r, 1, 4)
        vmax = a * T
        sek = ("fonksiyon", dict(egriler=[([0, T, T2], [0, vmax, vmax], "-o")], xlim=(0, T2 + 1), ylim=(0, vmax * 1.3), xtik=list(range(0, T2 + 2)), ytik=[0, vmax], xlabel="t (s)", ylabel="v (m/s)"))
        if f == 2:
            return Soru("Şekilde bir aracın hız-zaman grafiği verilmiştir. İlk aralıktaki ivme kaç m/s²'dir?", a, [vmax, a + 1, F(T, vmax), a * 2], [f"İvme = eğim: $\\frac{{{vmax}}}{{{T}}} = {a}$."], f"${a}$ m/s²",
                        bicim=lambda t: m(fs(t)) + " m/s²", sekil=sek, verilenler=f"0–{T} s: 0'dan {vmax} m/s'ye; sonra sabit.")
        yol = F(vmax * T, 2) + vmax * (T2 - T)
        if f == 3:
            return Soru(f"Şekilde bir aracın hız-zaman grafiği verilmiştir. Araç 0–{T2} s aralığında kaç m yol almıştır?", yol, [vmax * T2, yol + vmax, F(vmax * T2, 2), yol - 1], ["Hız-zaman grafiğinin altındaki alan yolu verir.", f"$\\frac{{{vmax} \\cdot {T}}}{{2}} + {vmax} \\cdot {T2 - T} = {fs(yol)}$."],
                        f"${fs(yol)}$ m", bicim=lambda t: m(fs(t)) + " m", sekil=sek, verilenler=f"0–{T} s: 0'dan {vmax} m/s'ye; {T}–{T2} s sabit {vmax} m/s.")
        return Soru(f"Şekilde bir aracın hız-zaman grafiği verilmiştir. Araç {T}–{T2} s aralığında kaç m yol almıştır?", vmax * (T2 - T), [vmax * T2, F(vmax * T, 2), vmax * (T2 - T) + vmax, vmax],
                    [f"Sabit hız: ${vmax} \\cdot {T2 - T} = {vmax * (T2 - T)}$."], f"${vmax * (T2 - T)}$ m", bicim=lambda t: m(fs(t)) + " m", sekil=sek, verilenler=f"{T}–{T2} s arası sabit {vmax} m/s.")
    if f in (5, 6):
        a1, a2 = ri(r, 1, 4), ri(r, 1, 4)
        T = ri(r, 2, 5)
        sek = ("fonksiyon", dict(egriler=[([0, T, T, 2 * T], [a1, a1, -a2, -a2], "-")], xlim=(0, 2 * T + 1), ylim=(-a2 - 2, a1 + 2), xtik=list(range(0, 2 * T + 2)), ytik=list(range(-a2 - 1, a1 + 2)), xlabel="t (s)", ylabel="a (m/s²)"))
        v1 = a1 * T
        v2 = v1 - a2 * T
        if f == 5:
            return Soru(f"Şekilde durgun hâlden harekete başlayan bir cismin ivme-zaman grafiği verilmiştir. {T}. saniyedeki hızı kaç m/s'dir?", v1, [a1, v1 + a1, v1 * 2, T], ["İvme-zaman grafiğinin altındaki alan hız değişimidir.", f"${a1} \\cdot {T} = {v1}$."], f"${v1}$ m/s",
                        bicim=lambda t: m(fs(t)) + " m/s", sekil=sek, verilenler=f"0–{T} s: a = {a1}; {T}–{2 * T} s: a = −{a2} (m/s²).")
        return Soru(f"Şekilde durgun hâlden harekete başlayan bir cismin ivme-zaman grafiği verilmiştir. {2 * T}. saniyedeki hızı kaç m/s'dir?", v2, [v1, v1 + a2 * T, -v2 if v2 else 1, v2 + 1], [f"Hız değişimi: ${a1} \\cdot {T} - {a2} \\cdot {T} = {v2}$."], f"${v2}$ m/s",
                    bicim=lambda t: m(fs(t)) + " m/s", sekil=sek, verilenler=f"0–{T} s: a = {a1}; {T}–{2 * T} s: a = −{a2} (m/s²).")
    if f in (7, 8):
        k = ri(r, 1, 10) * 10
        xm = secf(r, [F(1, 10), F(1, 5), F(3, 10), F(2, 5), F(1, 2)])
        Fm = k * xm
        sek = ("fonksiyon", dict(egriler=[([0, float(xm)], [0, float(Fm)], "-")], xlim=(0, float(xm) * 1.3), ylim=(0, float(Fm) * 1.3), xtik=[0, float(xm)], ytik=[0, float(Fm)], xlabel="x (m)", ylabel="F (N)"))
        if f == 7:
            return Soru("Şekilde bir yaya uygulanan kuvvetin uzama miktarına bağlı grafiği verilmiştir. Yay sabiti kaç N/m'dir?", k, [Fm, k * 2, F(k, 2), k + 10], [f"Eğim $= \\frac{{{fs(Fm)}}}{{{fs(xm)}}} = {k}$."], f"${k}$ N/m",
                        bicim=lambda t: m(fs(t)) + " N/m", sekil=sek, verilenler=f"{fs(xm).replace('{,}', ',')} m uzamada {fs(Fm).replace('{,}', ',')} N.")
        W = Fm * xm / 2
        return Soru("Şekilde bir yayın kuvvet-uzama grafiği verilmiştir. Yayı bu kadar germek için yapılan iş kaç J'dür?", W, [Fm * xm, W + 1, Fm, W * 4], ["Kuvvet-yol grafiğinin altındaki alan işi verir.", f"$\\frac{{{fs(Fm)} \\cdot {fs(xm)}}}{{2}} = {fs(W)}$."], f"${fs(W)}$ J",
                    bicim=lambda t: m(fs(t)) + " J", sekil=sek, verilenler=f"{fs(xm).replace('{,}', ',')} m uzamada {fs(Fm).replace('{,}', ',')} N.")
    V = ri(r, 1, 12) * 2
    I = ri(r, 1, 6)
    R = F(V, I)
    sek = ("fonksiyon", dict(egriler=[([0, I], [0, V], "-")], xlim=(0, I * 1.3), ylim=(0, V * 1.3), xtik=list(range(0, I + 2)), ytik=[0, V], xlabel="I (A)", ylabel="V (V)"))
    return Soru("Şekilde bir direncin uçları arasındaki gerilimin akıma bağlı grafiği verilmiştir. Direnç kaç ohm'dur?", R, [F(I, V), V * I, R + 1, R * 2], [f"Eğim $= \\frac{{{V}}}{{{I}}} = {fs(R)}$."], f"${fs(R)}$ Ω",
                bicim=lambda t: m(fs(t)) + " Ω", sekil=sek, verilenler=f"{I} A için {V} V.")


@K.aile(kod="FİZ.9.2.4", sinif=9, unite=U9, kazanim="Vektörleri toplar ve bileşenlerine ayırır", formlar=10, sekil=(6, 7, 8, 9))
def vektor(r, f):
    a, b = ri(r, 1, 20), ri(r, 1, 20)
    if f == 0:
        return Soru(f"Aynı doğrultu ve yönde {a} N ve {b} N'lık iki kuvvetin bileşkesi kaç N'dur?", a + b, [abs(a - b) or 1, a * b, a + b + 1, max(a, b)], ["Aynı yönlü kuvvetler toplanır."], f"${a + b}$ N", bicim=lambda t: m(fs(t)) + " N")
    if f == 1:
        kontrol(a != b)
        return Soru(f"Aynı doğrultuda zıt yönlü {a} N ve {b} N'lık iki kuvvetin bileşkesi kaç N'dur?", abs(a - b), [a + b, abs(a - b) + 1, a * b, min(a, b)], ["Zıt yönlü kuvvetlerin farkı alınır."], f"${abs(a - b)}$ N", bicim=lambda t: m(fs(t)) + " N")
    p, q, c = r.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (12, 16, 20)])
    if f == 2:
        return Soru(f"Birbirine dik {p} N ve {q} N'lık iki kuvvetin bileşkesi kaç N'dur?", c, [p + q, q - p if q > p else p - q, c + 1, c - 1], [f"$\\sqrt{{{p}^{{2}} + {q}^{{2}}}} = {c}$."], f"${c}$ N", bicim=lambda t: m(fs(t)) + " N")
    if f == 3:
        return Soru(f"Büyüklüğü {c} N olan bir kuvvetin yatay bileşeni {p} N ise düşey bileşeni kaç N'dur?", q, [c - p, p, q + 1, c], [f"$\\sqrt{{{c}^{{2}} - {p}^{{2}}}} = {q}$."], f"${q}$ N", bicim=lambda t: m(fs(t)) + " N")
    if f == 4:
        Fq = ri(r, 2, 20) * 2
        return Soru(f"Büyüklüğü {Fq} N olan kuvvet yatayla 30° açı yapıyor. Düşey bileşeni kaç N'dur?", Fq // 2, [Fq, Fq * 2, Fq // 2 + 1, Fq // 4 if Fq % 4 == 0 else Fq + 1], ["Düşey bileşen $F \\sin 30° = \\frac{F}{2}$."], f"${Fq // 2}$ N", bicim=lambda t: m(fs(t)) + " N")
    if f == 5:
        return Soru(f"Büyüklükleri {a} N ve {b} N olan iki kuvvetin bileşkesinin alabileceği en büyük değer kaç N'dur?", a + b, [abs(a - b) or 1, a * b, a + b - 1, max(a, b)], ["Aynı yönde olduklarında en büyüktür."], f"${a + b}$ N", bicim=lambda t: m(fs(t)) + " N")
    if f in (6, 7):
        sek = ("serbest", dict(ogeler=[("ok", (2, 1), (2 + p * 0.4, 1), f"{p} N"), ("ok", (2, 1), (2, 1 + q * 0.3), f"{q} N")], xlim=(0, 9), ylim=(0, 7)))
        return Soru("Şekilde bir noktaya etki eden birbirine dik iki kuvvet verilmiştir. Bileşke kuvvet kaç N'dur?", c, [p + q, c + 1, c - 1, abs(q - p) or 1], [f"$\\sqrt{{{p}^{{2}} + {q}^{{2}}}} = {c}$."], f"${c}$ N",
                    bicim=lambda t: m(fs(t)) + " N", sekil=sek, verilenler=f"Kuvvetler {p} N (yatay) ve {q} N (düşey).")
    kontrol(a != b)
    sek = blok_sek("", [("sag", f"{a} N"), ("sol", f"{b} N")])
    if f == 8:
        return Soru("Şekilde bir cisme etki eden yatay kuvvetler verilmiştir. Bileşke kuvvetin büyüklüğü kaç N'dur?", abs(a - b), [a + b, abs(a - b) + 1, max(a, b), min(a, b)], [f"$|{a} - {b}| = {abs(a - b)}$."], f"${abs(a - b)}$ N",
                    bicim=lambda t: m(fs(t)) + " N", sekil=sek, verilenler=f"Sağa {a} N, sola {b} N.")
    yon = "sağa" if a > b else "sola"
    return Soru("Şekilde bir cisme etki eden yatay kuvvetler verilmiştir. Bileşke kuvvetin yönü nedir?", cozum=[f"Büyük kuvvet {yon} doğru; bileşke {yon}."], sonuc=yon.capitalize(), dogru=yon.capitalize(),
                secenekler=["Sağa", "Sola", "Yukarı", "Aşağı", "Bileşke sıfırdır"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=f"Sağa {a} N, sola {b} N.")


@K.aile(kod="FİZ.9.2.1", sinif=9, unite=U9, kazanim="Temel ve türetilmiş nicelikleri sınıflandırır; skaler ve vektörel nicelikleri karşılaştırır", formlar=8)
def nicelikler(r, f):
    temel = ["kütle", "uzunluk", "zaman", "sıcaklık", "elektrik akımı", "madde miktarı", "ışık şiddeti"]
    turetilmis = ["hız", "kuvvet", "enerji", "basınç", "özkütle", "ivme", "güç", "hacim", "iş", "momentum"]
    skaler = ["kütle", "zaman", "sıcaklık", "enerji", "iş", "özkütle", "hacim", "sürat", "güç", "uzunluk"]
    vektorel = ["hız", "kuvvet", "ivme", "yer değiştirme", "momentum", "ağırlık", "itme"]
    birim = {"kuvvet": "newton (N)", "enerji": "joule (J)", "güç": "watt (W)", "basınç": "pascal (Pa)", "kütle": "kilogram (kg)", "zaman": "saniye (s)", "elektrik akımı": "amper (A)", "sıcaklık": "kelvin (K)", "uzunluk": "metre (m)"}
    if f in (0, 1):
        hedef, havuz, diger = ("temel", temel, turetilmis) if f == 0 else ("türetilmiş", turetilmis, temel)
        d = r.choice(havuz)
        return Soru(f"Aşağıdakilerden hangisi {hedef} bir büyüklüktür?", cozum=["Temel büyüklükler: uzunluk, kütle, zaman, sıcaklık, elektrik akımı, madde miktarı, ışık şiddeti.", f"{d.capitalize()} {hedef} büyüklüktür."],
                    sonuc=d.capitalize(), dogru=d.capitalize(), secenekler=[d.capitalize()] + [x.capitalize() for x in r.sample(diger, 4)], bicim=lambda t: t, sirali=False)
    if f in (2, 3):
        hedef, havuz, diger = ("vektörel", vektorel, skaler) if f == 2 else ("skaler", skaler, vektorel)
        d = r.choice(havuz)
        return Soru(f"Aşağıdakilerden hangisi {hedef} bir büyüklüktür?", cozum=["Vektörel büyüklüklerin yönü vardır; skaler büyüklükler yalnız sayı ve birimle ifade edilir.", f"{d.capitalize()} {hedef}dir.".replace("skalerdir", "skalerdir")],
                    sonuc=d.capitalize(), dogru=d.capitalize(), secenekler=[d.capitalize()] + [x.capitalize() for x in r.sample([y for y in diger if y not in havuz], 4)], bicim=lambda t: t, sirali=False)
    if f in (4, 5):
        b, bt = r.choice(list(birim.items()))
        diger = [v for k, v in birim.items() if k != b]
        return Soru(f"SI birim sisteminde {b} büyüklüğünün birimi aşağıdakilerden hangisidir?", cozum=[f"{b.capitalize()} birimi {bt}."], sonuc=bt, dogru=bt, secenekler=[bt] + r.sample(diger, 4), bicim=lambda t: t, sirali=False)
    if f == 6:
        km = ri(r, 1, 50) * 18
        v = F(km * 1000, 3600)
        return Soru(f"{km} km/sa kaç m/s'dir?", v, [km, v * 2, F(km, 36), v + 5], [f"$\\frac{{{km} \\cdot 1000}}{{3600}} = {fs(v)}$."], f"${fs(v)}$ m/s", bicim=lambda t: m(fs(t)) + " m/s")
    ms = ri(r, 1, 40) * 5
    v = F(ms * 3600, 1000)
    return Soru(f"{ms} m/s kaç km/sa'dir?", v, [ms, F(ms * 1000, 3600), v + 18, v * 2], [f"$\\frac{{{ms} \\cdot 3600}}{{1000}} = {fs(v)}$."], f"${fs(v)}$ km/sa", bicim=lambda t: m(fs(t)) + " km/sa")


# ================= EK AİLELER =================
DA = dict(v=("ortalama sürat", "m/s"), x1=("ilk bölümdeki yol", "m"), t1=("ilk bölümün süresi", "s"), x2=("ikinci bölümdeki yol", "m"), t2=("ikinci bölümün süresi", "s"))
kural_ailesi(K, ad="ortalama_hiz", kod="FİZ.9.2.6", sinif=9, unite=U9, kazanim="Hareketin temel kavramlarını tanımlar, bunlarla ilgili akıl yürütür", degisken=DA,
             coz={"v": ("v_{ort} = \\frac{x_1 + x_2}{t_1 + t_2}", "v_{{ort}} = \\frac{{{x1} + {x2}}}{{{t1} + {t2}}}")},
             uret=lambda r: (lambda x1, t1, x2, t2: dict(x1=x1, t1=t1, x2=x2, t2=t2, v=F(x1 + x2, t1 + t2)))(ri(r, 1, 30) * 10, ri(r, 1, 20), ri(r, 1, 30) * 10, ri(r, 1, 20)),
             baglam=["İki bölümde yolculuk yapan bir araç için", "Bir koşucunun iki etaplık antrenmanı için", "İki aşamalı bir bisiklet turu için"], kontrolcu=lambda v: F(v["v"]).denominator == 1, sekil_sayisi=2)

DB = dict(q=("geçen yük", "C"), I=("akım", "A"), t=("süre", "s"))
kural_ailesi(K, ad="yuk_akim", kod="FİZ.10.3.2", sinif=10, unite=UEL, kazanim="Elektrik akımı", degisken=DB,
             coz={"q": ("q = I \\cdot t", "q = {I} \\cdot {t}"), "I": ("I = \\frac{q}{t}", "I = \\frac{{{q}}}{{{t}}}"), "t": ("t = \\frac{q}{I}", "t = \\frac{{{q}}}{{{I}}}")},
             uret=lambda r: (lambda I, t: dict(I=I, t=t, q=I * t))(secf(r, [F(1, 2), 1, 2, 3, 4, 5, 10]), ri(r, 2, 120)),
             baglam=["Bir iletkenin kesitinden geçen yük için", "Şarj olan bir pil için", "Bir lambanın telinden geçen yük için"], kontrolcu=lambda v: F(v["q"]).denominator == 1, sekil_sayisi=3)

DC = dict(F2=("büyük pistona etki eden kuvvet", "N"), F1=("küçük pistona uygulanan kuvvet", "N"), A1=("küçük piston alanı", "cm²"), A2=("büyük piston alanı", "cm²"))
kural_ailesi(K, ad="hidrolik", kod="FİZ.9.3.3", sinif=9, unite=UA, kazanim="Günlük hayatta sıvı basıncının kullanımına ilişkin çıkarım yapar", degisken=DC,
             coz={"F2": ("\\frac{F_1}{A_1} = \\frac{F_2}{A_2}", "F_2 = \\frac{{{F1} \\cdot {A2}}}{{{A1}}}"), "F1": ("\\frac{F_1}{A_1} = \\frac{F_2}{A_2}", "F_1 = \\frac{{{F2} \\cdot {A1}}}{{{A2}}}")},
             uret=lambda r: (lambda F1, A1, k: dict(F1=F1, A1=A1, A2=A1 * k, F2=F1 * k))(ri(r, 1, 50) * 10, ri(r, 1, 20), ri(r, 2, 20)),
             baglam=["Bir hidrolik kriko düzeneğinde", "Hidrolik bir fren sisteminde", "Hidrolik bir pres düzeneğinde"], sekil_sayisi=4)

DD = dict(v=("çizgisel hız", "m/s"), w=("açısal hız", "rad/s"), rr=("yarıçap", "m"))
kural_ailesi(K, ad="acisal", kod="11 1.6", sinif=11, unite=U11, kazanim="Düzgün çembersel hareket", degisken=DD,
             coz={"v": ("v = \\omega \\cdot r", "v = {w} \\cdot {rr}"), "w": ("\\omega = \\frac{v}{r}", "\\omega = \\frac{{{v}}}{{{rr}}}"), "rr": ("r = \\frac{v}{\\omega}", "r = \\frac{{{v}}}{{{w}}}")},
             uret=lambda r: (lambda w, rr: dict(w=w, rr=rr, v=w * rr))(ri(r, 1, 20), secf(r, [F(1, 2), 1, 2, 3, F(3, 2), 4, 5])),
             baglam=["Düzgün çembersel hareket yapan bir cisim için", "Dönen bir tekerleğin kenarındaki nokta için", "Dönme dolaptaki bir kabin için"], kontrolcu=lambda v: F(v["v"]).denominator == 1, sekil_sayisi=3)

DE = dict(f=("frekans", "Hz"), n=("tur sayısı", ""), t=("süre", "s"))
kural_ailesi(K, ad="frekans_tur", kod="FİZ.10.4.1", sinif=10, unite=UD, kazanim="Periyodik hareketler: sarkaçlar, periyot ve frekans", degisken=DE,
             coz={"f": ("f = \\frac{n}{t}", "f = \\frac{{{n}}}{{{t}}}"), "n": ("n = f \\cdot t", "n = {f} \\cdot {t}"), "t": ("t = \\frac{n}{f}", "t = \\frac{{{n}}}{{{f}}}")},
             uret=lambda r: (lambda f, t: dict(f=f, t=t, n=f * t))(ri(r, 1, 30), ri(r, 2, 60)),
             baglam=["Dönen bir pervane için", "Salınan bir sarkaç için"], sekil_sayisi=2)

DF = dict(d=("engele uzaklık", "m"), t=("yankının duyulma süresi", "s"))
kural_ailesi(K, ad="yanki", kod="11 4.3", sinif=11, unite="4. Ünite: Dalgalar ve Optik", kazanim="Ses dalgaları ve Doppler olayı", degisken=DF,
             coz={"d": ("2d = v_{ses} \\cdot t", "d = \\frac{{340 \\cdot {t}}}{{2}}"), "t": ("t = \\frac{2d}{v_{ses}}", "t = \\frac{{2 \\cdot {d}}}{{340}}")},
             uret=lambda r: (lambda t: dict(t=t, d=170 * t))(secf(r, [F(1, 2), 1, F(3, 2), 2, 3, 4, F(1, 5), F(2, 5)])),
             baglam=["Sesin havadaki hızı 340 m/s olmak üzere bir kayalığa bağıran kişinin yankıyı duyması için", "Ses hızı 340 m/s olmak üzere bir duvara el çırpan öğrencinin yankıyı duyması için"],
             kontrolcu=lambda v: F(v["d"]).denominator == 1, sekil_sayisi=2)

DG = dict(C=("ısı sığası", "cal/°C"), m=("kütle", "g"), c=("öz ısı", "cal/g·°C"))
kural_ailesi(K, ad="isi_sigasi", kod="FİZ.9.4.2", sinif=9, unite=UE, kazanim="Isı, öz ısı, ısı sığası ve sıcaklık farkı arasındaki matematiksel modele ulaşır", degisken=DG,
             coz={"C": ("C = m \\cdot c", "C = {m} \\cdot {c}"), "m": ("m = \\frac{C}{c}", "m = \\frac{{{C}}}{{{c}}}")},
             uret=lambda r: (lambda mm, c: dict(m=mm, c=c, C=mm * c))(ri(r, 1, 50) * 10, secf(r, [1, F(1, 2), F(1, 5), F(1, 10)])), baglam=["Bir maddenin", "Bir metal bloğun"], kontrolcu=lambda v: F(v["C"]).denominator == 1, sekil_sayisi=2)


@K.aile(kod="12 1.3", sinif=12, unite=U12, kazanim="Kütle çekimi ve Kepler kanunları; Coulomb kuvveti oranları", formlar=12)
def oran_kuvvet(r, f):
    if f < 4:
        k, n = ri(r, 1, 6), ri(r, 1, 4)
        kontrol(k != n * n)
        v = F(k, n * n)
        ctx = ["Bir gezegenin kütlesi Dünya'nınkinin", "Bir uydunun bağlı olduğu gök cisminin kütlesi Dünya'nınkinin", "Hayalî bir gezegenin kütlesi Dünya'nınkinin", "Bir yıldızın kütlesi Güneş'inkinin"][f]
        return Soru(f"{ctx} {k} katı, yarıçapı {n} katıdır. Bu gök cisminin yüzeyindeki çekim ivmesi, karşılaştırılan gök cismininkinin kaç katıdır?", v, [F(k, n), F(k * n, 1), F(n * n, k), v * 2],
                    ["$g = \\frac{GM}{R^{2}}$; $g$ kütleyle doğru, yarıçapın karesiyle ters orantılıdır.", f"$\\frac{{{k}}}{{{n}^{{2}}}} = {fs(v)}$."], f"${fs(v)}$")
    if f < 8:
        a, b, c = ri(r, 1, 4), ri(r, 1, 4), ri(r, 1, 4)
        v = F(a * b, c * c)
        kontrol(v != 1)
        return Soru(f"Aralarında $d$ uzaklığı bulunan iki noktasal yük arasındaki elektriksel kuvvet $F$'tir. Yüklerden biri {a} katına, diğeri {b} katına çıkarılıp aradaki uzaklık {c} katına çıkarılırsa yeni kuvvet $F$'nin kaç katı olur?",
                    v, [F(a * b, c), F(a + b, c * c), v * 2, F(c * c, a * b)], ["Coulomb yasası: $F = k\\frac{q_1 q_2}{d^{2}}$.", f"$\\frac{{{a} \\cdot {b}}}{{{c}^{{2}}}} = {fs(v)}$."], f"${fs(v)}$")
    a, c = ri(r, 1, 4), ri(r, 2, 5)
    v = F(a, c * c)
    return Soru(f"İki cisim arasındaki kütle çekim kuvveti $F$'tir. Cisimlerden birinin kütlesi {a} katına çıkarılıp aradaki uzaklık {c} katına çıkarılırsa kuvvet $F$'nin kaç katı olur?", v, [F(a, c), F(c * c, a), v * 2, F(a * c, 1)],
                ["$F = G\\frac{m_1 m_2}{d^{2}}$.", f"$\\frac{{{a}}}{{{c}^{{2}}}} = {fs(v)}$."], f"${fs(v)}$")


@K.aile(kod="FİZ.10.E2", sinif=10, unite="5. Ünite (Ek): Optik", kazanim="Yansıma kanunları ve düz ayna", formlar=8, sekil=(4, 5, 6, 7))
def duz_ayna(r, f):
    gelme = ri(r, 10, 80)
    d = ri(r, 1, 20)
    if f == 0:
        return Soru(f"Düz aynaya gelme açısı {gelme}° olan ışığın yansıma açısı kaç derecedir?", gelme, [90 - gelme, 180 - gelme, 2 * gelme, gelme + 10], ["Gelme açısı yansıma açısına eşittir."], f"${gelme}°$", bicim=lambda t: m(f"{fs(t)}°"))
    if f == 1:
        return Soru(f"Düz aynaya {d} m uzaklıktaki bir cismin görüntüsü cisme kaç m uzaklıktadır?", 2 * d, [d, F(d, 2), 3 * d, 2 * d + 1], ["Görüntü, aynanın arkasında cisimle aynı uzaklıktadır.", f"Cisim-görüntü uzaklığı $2 \\cdot {d} = {2 * d}$."], f"${2 * d}$ m", bicim=lambda t: m(fs(t)) + " m")
    if f == 2:
        aci = ri(r, 10, 80)
        return Soru(f"Işın düz ayna yüzeyiyle {aci}° açı yapacak şekilde geliyor. Gelme açısı kaç derecedir?", 90 - aci, [aci, 180 - aci, 2 * aci, 90 + aci], ["Gelme açısı normal ile ölçülür.", f"$90° - {aci}° = {90 - aci}°$."], f"${90 - aci}°$", bicim=lambda t: m(f"{fs(t)}°"))
    if f == 3:
        v = ri(r, 1, 6)
        return Soru(f"Düz aynaya doğru {v} m/s hızla yürüyen bir kişi, görüntüsüne göre kaç m/s hızla yaklaşır?", 2 * v, [v, 0, F(v, 2), 3 * v], ["Görüntü de aynaya aynı hızla yaklaşır; bağıl hız toplamdır."], f"${2 * v}$ m/s", bicim=lambda t: m(fs(t)) + " m/s")
    sek = ("serbest", dict(ogeler=[("cizgi", (1, 1), (9, 1), "-"), ("cizgi", (5, 1), (5, 5.5), "--"), ("ok", (2, 4.5), (5, 1), ""), ("ok", (5, 1), (8, 4.5), ""), ("metin", 4.2, 2.6, f"{gelme}°"), ("metin", 5.0, 0.6, "ayna")],
                           xlim=(0, 10), ylim=(0.3, 6)))
    if f in (4, 5):
        return Soru("Şekilde düz aynaya gelen ışın ve normal (kesikli) verilmiştir. Yansıma açısı kaç derecedir?", gelme, [90 - gelme, 180 - gelme, 2 * gelme, gelme + 10], ["Yansıma açısı gelme açısına eşittir."], f"${gelme}°$", bicim=lambda t: m(f"{fs(t)}°"),
                    sekil=sek, verilenler=f"Gelme açısı ${gelme}°$.")
    return Soru("Şekilde düz aynaya gelen ışın ve normal (kesikli) verilmiştir. Gelen ışın ile yansıyan ışın arasındaki açı kaç derecedir?", 2 * gelme, [gelme, 180 - 2 * gelme if 180 - 2 * gelme > 0 else 3 * gelme, 90 - gelme, 2 * gelme + 10],
                ["İki ışın arasındaki açı gelme ve yansıma açılarının toplamıdır."], f"${2 * gelme}°$", bicim=lambda t: m(f"{fs(t)}°"), sekil=sek, verilenler=f"Gelme açısı ${gelme}°$.")
