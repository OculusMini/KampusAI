"""Matematik I — geometri: üçgende açı-kenar, paralel doğrular, Pisagor, Tales-Öklid-benzerlik, dönüşümler,
trigonometri, yardımcı elemanlar, alan, kosinüs/sinüs teoremi, çember, dörtgenler, çokgenler, daire, katı cisimler,
analitik geometri."""
import math
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kok_sadelestir, kok_yaz, kontrol, m, sayi

U9G = "3. Tema: Geometrik Şekiller"
U9B = "4. Tema: Eşlik ve Benzerlik"
U10G = "1. Tema: Geometrik Şekiller"
U10A = "6. Tema: Analitik İnceleme"
U11D = "2. Tema: Geometrik Şekiller — Dörtgenler"
U11C = "6. Tema (Ek): Çember, Daire ve Katı Cisimler"
OKLID_H = [(p, k) for p in range(1, 41) for k in range(1, 41) if p != k and math.isqrt(p * k) ** 2 == p * k]
OKLID_K = [(p, k) for p in range(1, 41) for k in range(1, 41) if math.isqrt(p * (p + k)) ** 2 == p * (p + k)]
UCLU = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (6, 8, 10), (9, 12, 15), (12, 16, 20), (20, 21, 29), (9, 40, 41)]


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: m(x), sirali=False)


def ucgen_koseler(r, tur="genel"):
    if tur == "dik":
        return [(0, 0), (r.uniform(3.5, 5.5), 0), (0, r.uniform(2.5, 3.8))]
    return [(0, 0), (r.uniform(5, 6.5), 0), (r.uniform(1.2, 4.2), r.uniform(2.6, 3.8))]


@K.aile(kod="MAT.9.3.1", sinif=9, unite=U9G, formlar=8, sekil=(0, 1, 2, 3),
        kazanim="Üçgende açı ve kenarla ilgili özellikleri, üçgenin açı ve kenarları arasındaki ilişkileri doğrulayabilme veya ispatlayabilme")
def ucgen_aci(r, f):
    A, B, C = r.choice([("A", "B", "C"), ("K", "L", "M"), ("D", "E", "F"), ("P", "R", "S")])
    kos = ucgen_koseler(r)
    if f == 0:
        a, b = r.randint(25, 95), r.randint(25, 95)
        kontrol(a + b < 160)
        v = 180 - a - b
        return Soru(f"Şekildeki ${A}{B}{C}$ üçgeninde $m(\\widehat{{{A}}}) = {a}°$ ve $m(\\widehat{{{B}}}) = {b}°$ olduğuna göre $m(\\widehat{{{C}}}) = x$ kaç derecedir?".replace("\\widehat", "\\hat"),
                    v, [v + 10, v - 10, a + b, 180 - a], ["Üçgenin iç açıları toplamı $180°$.", f"$x = 180° - {a}° - {b}° = {v}°$."], f"${v}°$",
                    bicim=lambda t: m(f"{t}°"), sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, A), (1, B), (2, C)], aci_etiket=[(0, f"{a}°"), (1, f"{b}°"), (2, "x")])),
                    verilenler=f"${A}$ açısı ${a}°$, ${B}$ açısı ${b}°$.")
    if f == 1:
        a, b = r.randint(30, 80), r.randint(30, 80)
        v = a + b
        kos2 = kos + [(kos[1][0] + 2.0, 0)]
        return Soru(f"Şekilde ${A}{B}{C}$ üçgeninin $[{A}{B}]$ kenarı $B$ yönünde uzatılmıştır. $m(\\hat{{{A}}}) = {a}°$, $m(\\hat{{{C}}}) = {b}°$ olduğuna göre ${B}$ köşesindeki dış açı $x$ kaç derecedir?".replace("$B$ yönünde", f"${B}$ yönünde"),
                    v, [180 - v, v - 10, 180 - a, v + 10], ["Bir dış açı, kendisine komşu olmayan iki iç açının toplamına eşittir.", f"$x = {a}° + {b}° = {v}°$."], f"${v}°$",
                    bicim=lambda t: m(f"{t}°"),
                    sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, A), (1, B), (2, C)], aci_etiket=[(0, f"{a}°"), (2, f"{b}°")],
                                          ekstra_cizgi=[(kos[1], (kos[1][0] + 2.0, 0), "-", None)], nokta=[(kos[1][0] + 0.45, 0.25, "x", 0)])),
                    verilenler=f"${A}$ açısı ${a}°$, ${C}$ açısı ${b}°$.")
    if f == 2:
        tepe = r.choice(range(20, 141, 4))
        v = (180 - tepe) // 2
        koseler = [(0, 0), (6, 0), (3, 3.6)]
        return Soru(f"Şekildeki ${A}{B}{C}$ üçgeninde $|{C}{A}| = |{C}{B}|$ ve $m(\\hat{{{C}}}) = {tepe}°$ olduğuna göre $m(\\hat{{{A}}})$ kaç derecedir?",
                    v, [tepe, 180 - tepe, v + 10, 90 - tepe // 2 + 10 if 90 - tepe // 2 + 10 != v else v - 8], ["İkizkenar üçgende taban açıları eşittir.", f"$\\frac{{180° - {tepe}°}}{{2}} = {v}°$."], f"${v}°$",
                    bicim=lambda t: m(f"{t}°"), sekil=("cokgen", dict(koseler=koseler, kose_etiket=[(0, A), (1, B), (2, C)], aci_etiket=[(2, f"{tepe}°")],
                                                                    ekstra_cizgi=[((1.35, 1.95), (1.65, 1.65), "-", None), ((4.35, 1.65), (4.65, 1.95), "-", None)])),
                    verilenler=f"$|{C}{A}| = |{C}{B}|$, tepe açısı ${tepe}°$.")
    if f == 3:
        x = r.randint(10, 40)
        p, q = r.randint(1, 3), r.randint(1, 3)
        c1, c2 = r.randint(-10, 30), r.randint(-10, 30)
        ucuncu = 180 - (p * x + c1) - (q * x + c2)
        kontrol(ucuncu > 10 and p * x + c1 > 10 and q * x + c2 > 10)
        e1 = f"{p if p > 1 else ''}x {'+' if c1 >= 0 else '-'} {abs(c1)}°".replace(" + 0°", "").replace(" - 0°", "")
        e2 = f"{q if q > 1 else ''}x {'+' if c2 >= 0 else '-'} {abs(c2)}°".replace(" + 0°", "").replace(" - 0°", "")
        return Soru(f"Şekildeki üçgende açıların ölçüleri ${e1}$, ${e2}$ ve ${ucuncu}°$ olarak verilmiştir. Buna göre $x$ kaçtır?", x,
                    [x + 5, x - 5, ucuncu, x * 2], [f"İç açılar toplamı: $({e1}) + ({e2}) + {ucuncu}° = 180°$.", f"${p + q}x + {c1 + c2 + ucuncu} = 180 \\Rightarrow x = {x}$."], f"$x = {x}$",
                    sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, A), (1, B), (2, C)], aci_etiket=[(0, e1), (1, e2), (2, f"{ucuncu}°")])),
                    verilenler=f"Açılar: ${e1}$, ${e2}$, ${ucuncu}°$.")
    if f == 4:
        a, b = r.randint(2, 15), r.randint(2, 15)
        kontrol(a != b)
        S = [x for x in range(1, a + b) if abs(a - b) < x < a + b]
        tur = r.choice(["sayısı", "toplamı", "en büyüğü"])
        v = len(S) if tur == "sayısı" else (sum(S) if tur == "toplamı" else max(S))
        return Soru(f"Bir üçgenin iki kenar uzunluğu {a} cm ve {b} cm'dir. Üçüncü kenarın alabileceği tam sayı değerlerinin {tur} kaçtır?", v,
                    [v + 1, v - 1, a + b, v + 2], ["Üçgen eşitsizliği: $|a - b| < x < a + b$.", f"${abs(a - b)} < x < {a + b}$; tam sayılar ${S[0]}, \\ldots, {S[-1]}$."], f"${v}$")
    if f == 5:
        import itertools
        acilar = r.sample(range(30, 100), 2)
        ac = [acilar[0], acilar[1], 180 - sum(acilar)]
        kontrol(ac[2] > 10 and len(set(ac)) == 3)
        kenar = {A: f"{B}{C}", B: f"{A}{C}", C: f"{A}{B}"}
        ad = dict(zip([A, B, C], ac))
        sira = sorted([A, B, C], key=lambda k: ad[k], reverse=True)
        dogru = " > ".join(f"|{kenar[k]}|" for k in sira)
        tum = [" > ".join(f"|{kenar[k]}|" for k in p) for p in itertools.permutations([A, B, C])]
        return Soru(f"${A}{B}{C}$ üçgeninde $m(\\hat{{{A}}}) = {ac[0]}°$, $m(\\hat{{{B}}}) = {ac[1]}°$ olduğuna göre kenar uzunlukları arasındaki sıralama aşağıdakilerden hangisidir?",
                    cozum=[f"$m(\\hat{{{C}}}) = {ac[2]}°$.", "Büyük açı karşısında büyük kenar bulunur.", f"Sıralama: ${dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, tum))
    if f == 6:
        a = r.randint(20, 80)
        v = 90 - a // 2 if False else 90 + a // 2
        kontrol(a % 2 == 0)
        return Soru(f"Bir ${A}{B}{C}$ üçgeninde $m(\\hat{{{A}}}) = {a}°$'dir. ${B}$ ve ${C}$ köşelerindeki iç açıortaylar $D$ noktasında kesişiyor. $m(\\widehat{{{B}D{C}}})$ kaç derecedir?".replace("\\widehat", "\\hat").replace(f"{a}°$'dir", f"{a}°$"),
                    v, [180 - a, 90 - a // 2, v + 10, 2 * a], ["İç açıortayların kesişiminde: $m(\\widehat{BDC}) = 90° + \\frac{m(\\hat{A})}{2}$.".replace("\\widehat", "\\hat"), f"$90° + \\frac{{{a}°}}{{2}} = {v}°$."],
                    f"${v}°$", bicim=lambda t: m(f"{t}°"))
    if f == 7:
        d = r.randrange(10, 161, 2)
        x = F(180 - d, 2)
        kontrol(x.denominator == 1 and x > 0)
        return Soru(f"Bir üçgenin {A} köşesindeki dış açı, aynı köşedeki iç açıdan ${d}°$ fazladır. Bu iç açı kaç derecedir?", x,
                    [x + d, 180 - x if 180 - x != x + d else x + 10, F(d, 2), x + 10], [f"İç açı $x$, dış açı $x + {d}°$; komşu iç ve dış açının toplamı $180°$.", f"$2x + {d}° = 180° \\Rightarrow x = {sayi(x)}°$."],
                    f"${sayi(x)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    raise Tekrar()


@K.aile(kod="MAT.9.3.1", sinif=9, unite=U9G, formlar=6, sekil=(0, 1, 2, 3),
        kazanim="Üçgende açı ve kenarla ilgili özellikleri, üçgenin açı ve kenarları arasındaki ilişkileri doğrulayabilme veya ispatlayabilme")
def paralel_aci(r, f):
    if f in (0, 1, 2):
        a = r.randint(35, 145)
        kontrol(a != 90)
        ilisk = ["yöndeş", "iç ters", "karşı durumlu"][f]
        v = a if f in (0, 1) else 180 - a
        ogeler = [("cizgi", (0.5, 4.5), (9.5, 4.5), "-"), ("cizgi", (0.5, 2), (9.5, 2), "-"), ("cizgi", (3, 6), (7, 0.5), "-"),
                  ("metin", 9.8, 4.5, "d₁"), ("metin", 9.8, 2, "d₂"), ("metin", 4.95, 4.95, f"{a}°", 12)]
        x_yer = {0: (6.77, 2.45), 1: (4.0, 1.6), 2: (4.0, 2.45)}[f]
        ogeler.append(("metin", x_yer[0], x_yer[1], "x", 14))
        return Soru(f"Şekilde $d_1 \\parallel d_2$ ve bu doğruları kesen bir doğru verilmiştir. Verilen açı ${a}°$ olduğuna göre $x$ kaç derecedir?", v,
                    [180 - v, v + 10, v - 10, 90], [f"Paralel iki doğruyu kesen doğrunun oluşturduğu açılar ya eşittir ya da toplamları $180°$'dir.".replace("$180°$'dir", "$180°$ olur"),
                                                    f"Şekildeki konuma göre $x = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"),
                    sekil=("serbest", dict(ogeler=ogeler, xlim=(0, 10.5), ylim=(0, 6.5))), verilenler=f"$d_1 \\parallel d_2$, açı ${a}°$.")
    if f == 3:
        a, b = r.randint(25, 70), r.randint(25, 70)
        v = a + b
        ogeler = [("cizgi", (0.5, 5), (9, 5), "-"), ("cizgi", (0.5, 1), (9, 1), "-"), ("cizgi", (2, 5), (6, 3), "-"), ("cizgi", (6, 3), (2, 1), "-"),
                  ("metin", 9.4, 5, "d₁"), ("metin", 9.4, 1, "d₂"), ("metin", 3.1, 4.55, f"{a}°"), ("metin", 3.1, 1.45, f"{b}°"), ("metin", 5.4, 3.0, "x", 14)]
        return Soru(f"Şekilde $d_1 \\parallel d_2$'dir. Kırık çizginin paralel doğrularla yaptığı açılar ${a}°$ ve ${b}°$ olduğuna göre kırılma noktasındaki $x$ açısı kaç derecedir?".replace("d_2$'dir", "d_2$"),
                    v, [180 - v, abs(a - b) if abs(a - b) != v else v + 5, v + 10, 360 - v], ["Paralel doğrular arasındaki kırık çizgide (zikzak) içteki açı, dış kenarlardaki açıların toplamına eşittir.", f"$x = {a}° + {b}° = {v}°$."],
                    f"${v}°$", bicim=lambda t: m(f"{t}°"), sekil=("serbest", dict(ogeler=ogeler, xlim=(0, 10), ylim=(0, 6))), verilenler=f"Açılar ${a}°$ ve ${b}°$.")
    if f == 4:
        a = r.randint(10, 80)
        tur = r.choice(["tümleyeni", "bütünleyeni"])
        v = 90 - a if tur == "tümleyeni" else 180 - a
        return Soru(f"${a}°$ lik bir açının {tur} kaç derecedir?".replace("$ lik", "$'lik"), v,
                    [180 - a if tur == "tümleyeni" else 90 - a, a, v + 10, 360 - a], [f"{'Tümler açıların toplamı $90°$' if tur == 'tümleyeni' else 'Bütünler açıların toplamı $180°$'}.",
                                                                                     f"${90 if tur == 'tümleyeni' else 180}° - {a}° = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"), zorluk=1)
    if f == 5:
        k = r.choice([2, 3, 4])
        d = r.randrange(0, 120, 5)
        x = F(90 * k + d - 180, k - 1)
        kontrol(x.denominator == 1 and 0 < x < 90)
        return Soru(f"Bir açının bütünleyeni, tümleyeninin {k} katından ${d}°$ fazladır. Bu açı kaç derecedir?".replace(" $0°$ fazladır", " katına eşittir").replace("katından katına", "katına"), x,
                    [90 - x, 180 - x, x + 10, x - 5 if x > 5 else x + 15], [f"Açı $x$: bütünleyeni $180° - x$, tümleyeni $90° - x$.", f"$180 - x = {k}(90 - x) + {d} \\Rightarrow {k - 1}x = {90 * k + d - 180} \\Rightarrow x = {sayi(x)}°$."],
                    f"${sayi(x)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    raise Tekrar()


@K.aile(kod="MAT.9.4.4", sinif=9, unite=U9B, formlar=9, sekil=(0, 1, 2, 3), kazanim="Tales, Öklid ve Pisagor teoremlerini ispatlayabilme")
def pisagor(r, f):
    a, b, c = r.choice(UCLU)
    k = r.choice([1, 1, 2, 3])
    a, b, c = a * k, b * k, c * k
    A, B, C = r.choice([("A", "B", "C"), ("K", "L", "M"), ("D", "E", "F")])
    olc = 4.6 / max(a, b)
    kos = [(0, 0), (max(1.2, a * olc), 0), (0, max(1.2, b * olc))]
    if f == 0:
        return Soru(f"Şekildeki ${A}{B}{C}$ dik üçgeninde $m(\\hat{{{A}}}) = 90°$, $|{A}{B}| = {a}$ cm ve $|{A}{C}| = {b}$ cm olduğuna göre $|{B}{C}|$ kaç cm'dir?",
                    c, [a + b, c + 1, c - 1, c + 2], ["Pisagor: $|BC|^{2} = |AB|^{2} + |AC|^{2}$.".replace("BC", B + C).replace("AB", A + B).replace("AC", A + C),
                                                      f"${a}^{{2}} + {b}^{{2}} = {a * a + b * b} = {c}^{{2}}$; $|{B}{C}| = {c}$."], f"${c}$ cm", bicim=lambda t: m(str(t)) + " cm",
                    sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, A), (1, B), (2, C)], kenar_etiket=[(0, 1, str(a)), (0, 2, str(b)), (1, 2, "x")], dik_aci=[0])),
                    verilenler=f"Dik kenarlar ${a}$ ve ${b}$ cm.")
    if f == 1:
        return Soru(f"Şekildeki ${A}{B}{C}$ dik üçgeninde $m(\\hat{{{A}}}) = 90°$, $|{B}{C}| = {c}$ cm ve $|{A}{B}| = {a}$ cm olduğuna göre $|{A}{C}|$ kaç cm'dir?",
                    b, [c - a, b + 1, b - 1, b + 2], [f"$|{A}{C}|^{{2}} = {c}^{{2}} - {a}^{{2}} = {c * c - a * a}$.", f"$|{A}{C}| = {b}$."], f"${b}$ cm", bicim=lambda t: m(str(t)) + " cm",
                    sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, A), (1, B), (2, C)], kenar_etiket=[(0, 1, str(a)), (1, 2, str(c)), (0, 2, "x")], dik_aci=[0])),
                    verilenler=f"Hipotenüs ${c}$, bir dik kenar ${a}$ cm.")
    if f == 2:
        # iki dik üçgen ortak kenar: AD yükseklik; |AB| ve |BD| ile |DC| verilmiş → |AC|
        h = r.choice([12, 24, 8, 15, 16, 20, 21, 36, 40])
        adaylar = [x for x in range(1, 60) if math.isqrt(h * h + x * x) ** 2 == h * h + x * x]
        kontrol(len(adaylar) >= 2)
        p, q = r.sample(adaylar, 2)
        hip1 = int(math.isqrt(h * h + p * p))
        v = math.isqrt(h * h + q * q)
        koseler = [(0, 0), (6.4, 0), (2.4, 3.5)]
        return Soru(f"Şekilde $[AD] \\perp [BC]$, $|AB| = {hip1}$ cm, $|BD| = {p}$ cm ve $|DC| = {q}$ cm olduğuna göre $|AC|$ kaç cm'dir?",
                    v, [hip1, v + 2, h + q, v - 1], [f"$ABD$ üçgeninde $|AD|^{{2}} = {hip1}^{{2}} - {p}^{{2}} = {h * h}$, $|AD| = {h}$.", f"$ADC$ üçgeninde $|AC|^{{2}} = {h}^{{2}} + {q}^{{2}} = {v * v}$, $|AC| = {v}$."],
                    f"${v}$ cm", bicim=lambda t: m(str(t)) + " cm",
                    sekil=("cokgen", dict(koseler=koseler, kose_etiket=[(0, "B"), (1, "C"), (2, "A")], ekstra_cizgi=[((2.4, 3.5), (2.4, 0), "--", None)], nokta=[(2.4, 0, "D")],
                                          kenar_etiket=[(0, 2, str(hip1))])), verilenler=f"$|AB| = {hip1}$, $|BD| = {p}$, $|DC| = {q}$, $AD \\perp BC$.")
    if f == 3:
        dik = r.choice([F(1), F(2), F(3)]) * r.choice([1, 2, 3, 4])
        v = kok_yaz(int(dik), 2)
        kontrol(dik.denominator == 1)
        koseler = [(0, 0), (4, 0), (0, 4)]
        return Soru(f"Şekildeki ikizkenar dik üçgende dik kenarların uzunluğu ${int(dik)}$ cm olduğuna göre hipotenüs kaç cm'dir?",
                    cozum=["İkizkenar dik üçgende ($45°-45°-90°$) hipotenüs, dik kenarın $\\sqrt{2}$ katıdır.", f"Hipotenüs: ${v}$ cm."], sonuc=f"${v}$ cm",
                    sekil=("cokgen", dict(koseler=koseler, kenar_etiket=[(0, 1, str(int(dik))), (0, 2, str(int(dik)))], dik_aci=[0], aci_etiket=[(1, "45°"), (2, "45°")])),
                    verilenler=f"Dik kenarlar ${int(dik)}$ cm.", **ifade_sec(v, [kok_yaz(int(dik), 3), str(2 * int(dik)), kok_yaz(2 * int(dik), 2), str(int(dik) + 2), kok_yaz(int(dik) + 1, 2)]))
    if f == 4:
        L = c
        uzak = a
        return Soru(f"{L} m uzunluğundaki bir merdiven dik bir duvara dayanmıştır. Merdivenin alt ucu duvardan {uzak} m uzakta olduğuna göre üst ucu yerden kaç m yüksekliktedir?",
                    b, [L - uzak, b + 1, b - 1, L + uzak], [f"Duvar, yer ve merdiven dik üçgen oluşturur; merdiven hipotenüs.", f"$h = \\sqrt{{{L}^{{2}} - {uzak}^{{2}}}} = \\sqrt{{{L * L - uzak * uzak}}} = {b}$ m."], f"${b}$ m",
                    bicim=lambda t: m(str(t)) + " m")
    if f == 5:
        hip = r.choice([2, 4, 6, 8, 10, 12, 14, 16])
        kisa = hip // 2
        hangisi = r.choice(["kısa", "uzun"])
        dogru = str(kisa) if hangisi == "kısa" else kok_yaz(kisa, 3)
        yanlis = [kok_yaz(kisa, 3) if hangisi == "kısa" else str(kisa), kok_yaz(kisa, 2), str(hip), kok_yaz(hip, 3), str(kisa + 1)]
        return Soru(f"$30°-60°-90°$ dik üçgeninde hipotenüs ${hip}$ cm olduğuna göre {hangisi} dik kenar kaç cm'dir?",
                    cozum=["$30°$ karşısındaki kenar hipotenüsün yarısı, $60°$ karşısındaki kenar bunun $\\sqrt{3}$ katıdır.",
                           f"Kısa kenar ${kisa}$, uzun kenar ${kok_yaz(kisa, 3)}$ cm."], sonuc=f"${dogru}$ cm", **ifade_sec(dogru, yanlis))
    if f == 6:
        x1, y1 = r.randint(-6, 6), r.randint(-6, 6)
        dx, dy = r.choice([(3, 4), (4, 3), (5, 12), (12, 5), (6, 8), (8, 6), (-3, 4), (4, -3), (-6, -8)])
        x2, y2 = x1 + dx, y1 + dy
        v = int(math.hypot(dx, dy))
        return Soru(f"Analitik düzlemde $A({x1}, {y1})$ ve $B({x2}, {y2})$ noktaları arasındaki uzaklık kaç birimdir?", v,
                    [abs(dx) + abs(dy), v + 1, v - 1, v * 2], ["$|AB| = \\sqrt{(x_2 - x_1)^{2} + (y_2 - y_1)^{2}}$.", f"$\\sqrt{{{isaretli(dx)}^{{2}} + {isaretli(dy)}^{{2}}}} = \\sqrt{{{dx * dx + dy * dy}}} = {v}$."], f"${v}$")
    if f == 7:
        d0 = r.choice([(3, 4), (5, 12), (8, 15), (7, 24), (20, 21), (4, 3), (12, 5)])
        kk = r.randint(1, 5)
        d = (d0[0] * kk, d0[1] * kk)
        v = int(math.hypot(*d))
        return Soru(f"Kenarları {d[0]} cm ve {d[1]} cm olan bir dikdörtgenin köşegen uzunluğu kaç cm'dir?", v,
                    [d[0] + d[1], v + 2, v - 2, v + 1], [f"Köşegen, kenarlarla dik üçgen oluşturur: $\\sqrt{{{d[0]}^{{2}} + {d[1]}^{{2}}}} = {v}$."], f"${v}$ cm", bicim=lambda t: m(str(t)) + " cm")
    if f == 8:
        a2 = r.randint(2, 10)
        v = kok_yaz(*kok_sadelestir(3 * a2 * a2)) if False else kok_yaz(a2, 3)
        h = F(a2, 2)
        dogru = kok_yaz(a2, 3) if a2 % 2 == 0 else f"\\frac{{{a2}\\sqrt{{3}}}}{{2}}"
        dogru = (kok_yaz(a2 // 2, 3) if a2 % 2 == 0 else f"\\frac{{{a2}\\sqrt{{3}}}}{{2}}")
        yanlis = [kok_yaz(a2, 3), kok_yaz(a2, 2), str(a2), f"\\frac{{{a2}\\sqrt{{2}}}}{{2}}", str(a2 * 2)]
        return Soru(f"Bir kenarı ${a2}$ cm olan eşkenar üçgenin yüksekliği kaç cm'dir?",
                    cozum=["Eşkenar üçgende yükseklik $h = \\frac{a\\sqrt{3}}{2}$.", f"$h = \\frac{{{a2}\\sqrt{{3}}}}{{2}} = {dogru}$ cm."], sonuc=f"${dogru}$ cm", **ifade_sec(dogru, yanlis))
    raise Tekrar()


@K.aile(kod="MAT.9.4.5", sinif=9, unite=U9B, formlar=9, sekil=(0, 1, 2, 3, 4),
        kazanim="Eşlik ve benzerlikle ilgili çıkarım ve teoremleri içeren problemleri çözebilme")
def benzerlik(r, f):
    tri = [(0, 0), (6.4, 0), (2.6, 4.2)]
    if f in (0, 1):
        ad, db = r.randint(2, 9), r.randint(2, 9)
        de = r.randint(2, 10)
        bc = F(de * (ad + db), ad)
        kontrol(bc.denominator == 1)
        t = ad / (ad + db)
        D = (2.6 * (1 - t) + 0 * t, 4.2 * (1 - t))
        D = (tri[2][0] + (tri[0][0] - tri[2][0]) * t, tri[2][1] + (tri[0][1] - tri[2][1]) * t)
        E = (tri[2][0] + (tri[1][0] - tri[2][0]) * t, tri[2][1] + (tri[1][1] - tri[2][1]) * t)
        if f == 0:
            v = bc
            soru = f"Şekildeki $ABC$ üçgeninde $[DE] \\parallel [BC]$, $|AD| = {ad}$, $|DB| = {db}$ ve $|DE| = {de}$ birim olduğuna göre $|BC|$ kaç birimdir?"
            cozum = ["$DE \\parallel BC$ olduğundan $ADE$ ile $ABC$ benzerdir (Temel Orantı Teoremi).", f"$\\frac{{|AD|}}{{|AB|}} = \\frac{{|DE|}}{{|BC|}} \\Rightarrow \\frac{{{ad}}}{{{ad + db}}} = \\frac{{{de}}}{{|BC|}}$.",
                     f"$|BC| = {sayi(bc)}$."]
            cel = [de + db, v + 1, F(de * db, ad), v - 2]
        else:
            ae = r.randint(2, 9)
            ec = F(ae * db, ad)
            kontrol(ec.denominator == 1)
            v = ec
            soru = f"Şekildeki $ABC$ üçgeninde $[DE] \\parallel [BC]$, $|AD| = {ad}$, $|DB| = {db}$ ve $|AE| = {ae}$ birim olduğuna göre $|EC|$ kaç birimdir?"
            cozum = ["Tales: $\\frac{|AD|}{|DB|} = \\frac{|AE|}{|EC|}$.", f"$\\frac{{{ad}}}{{{db}}} = \\frac{{{ae}}}{{|EC|}} \\Rightarrow |EC| = {sayi(ec)}$."]
            cel = [ae, v + 1, F(ae * ad, db) if F(ae * ad, db) != v else v + 2, v + 3]
        return Soru(soru, v, cel, cozum, f"${sayi(v)}$",
                    sekil=("cokgen", dict(koseler=[tri[2], tri[0], tri[1]], kose_etiket=[(0, "A"), (1, "B"), (2, "C")], ekstra_cizgi=[(D, E, "-", None)], nokta=[(D[0] - 0.45, D[1], "D"), (E[0] + 0.1, E[1], "E")])),
                    verilenler=f"$|AD| = {ad}$, $|DB| = {db}$" + (f", $|DE| = {de}$" if f == 0 else f", $|AE| = {ae}$") + ".")
    if f in (2, 3):
        p, k = r.choice(OKLID_H if f == 2 else OKLID_K)
        h = int(math.isqrt(p * k))
        Hx = 6.4 * min(0.8, max(0.2, p / (p + k)))
        koseler = [(0, 0), (6.4, 0), (Hx, 3.0)]
        if f == 2:
            v = h
            soru = f"Şekildeki $ABC$ dik üçgeninde $m(\\hat{{A}}) = 90°$, $[AH] \\perp [BC]$, $|BH| = {p}$ ve $|HC| = {k}$ birim olduğuna göre $|AH|$ kaç birimdir?"
            cozum = ["Öklid bağıntısı: $|AH|^{2} = |BH| \\cdot |HC|$.", f"$|AH|^{{2}} = {p} \\cdot {k} = {p * k} \\Rightarrow |AH| = {h}$."]
            cel = [p + k, v + 1, abs(k - p) if abs(k - p) != v else v + 2, v * 2]
        else:
            ab2 = p * (p + k)
            ab = math.isqrt(ab2)
            v = ab
            soru = f"Şekildeki $ABC$ dik üçgeninde $m(\\hat{{A}}) = 90°$, $[AH] \\perp [BC]$, $|BH| = {p}$ ve $|HC| = {k}$ birim olduğuna göre $|AB|$ kaç birimdir?"
            cozum = ["Öklid bağıntısı: $|AB|^{2} = |BH| \\cdot |BC|$.", f"$|AB|^{{2}} = {p} \\cdot {p + k} = {ab2} \\Rightarrow |AB| = {ab}$."]
            cel = [h, v + 1, p + k, v - 1]
        return Soru(soru, v, cel, cozum, f"${v}$",
                    sekil=("cokgen", dict(koseler=koseler, kose_etiket=[(0, "B"), (1, "C"), (2, "A")], ekstra_cizgi=[((Hx, 3.0), (Hx, 0), "--", None)], nokta=[(Hx, -0.05, "H")],
                                          dik_aci=[2])), verilenler=f"$|BH| = {p}$, $|HC| = {k}$, $A$ açısı dik, $AH \\perp BC$.")
    if f == 4:
        a1, a2, a3 = r.randint(2, 8), r.randint(2, 8), r.randint(4, 12)
        x = F(a1 * a3, a2)
        kontrol(x.denominator == 1)
        ogeler = [("cizgi", (1, 0.5), (1, 5.5), "-"), ("cizgi", (8, 0.5), (8, 5.5), "-"), ("cizgi", (1.5, 5.2), (7.5, 4.2), "-"),
                  ("cizgi", (1.5, 3.1), (7.5, 2.1), "-"), ("cizgi", (1.5, 1.0), (7.5, 0.0), "-")]
        ogeler = [("cizgi", (0.5, 5), (9.5, 5), "-"), ("cizgi", (0.5, 3), (9.5, 3), "-"), ("cizgi", (0.5, 1), (9.5, 1), "-"),
                  ("cizgi", (2, 5.5), (4, 0.5), "-"), ("cizgi", (6, 5.5), (9, 0.5), "-"),
                  ("metin", 2.6, 4.0, str(a1)), ("metin", 3.4, 2.0, str(a2)), ("metin", 7.2, 4.0, "x"), ("metin", 8.1, 2.0, str(a3)),
                  ("metin", 10, 5, "d₁"), ("metin", 10, 3, "d₂"), ("metin", 10, 1, "d₃")]
        return Soru(f"Şekilde $d_1 \\parallel d_2 \\parallel d_3$ doğrularını iki doğru kesmektedir. Kesenler üzerindeki parçalar şekildeki gibi olduğuna göre $x$ kaçtır?",
                    x, [x + 1, F(a2 * a3, a1) if F(a2 * a3, a1) != x else x + 2, a1 + a3 - a2 if a1 + a3 - a2 > 0 and a1 + a3 - a2 != x else x + 3, x * 2],
                    ["Paralel doğrular kesenleri orantılı parçalara ayırır (Tales).", f"$\\frac{{{a1}}}{{{a2}}} = \\frac{{x}}{{{a3}}} \\Rightarrow x = {sayi(x)}$."], f"${sayi(x)}$",
                    sekil=("serbest", dict(ogeler=ogeler, xlim=(0, 10.5), ylim=(0, 6))), verilenler=f"Birinci kesende parçalar ${a1}$ ve ${a2}$, ikincide $x$ ve ${a3}$.")
    if f == 5:
        k = F(r.randint(1, 5), r.randint(2, 6))
        kontrol(k != 1 and k.denominator != 1 or k.numerator > 1)
        alan1 = r.randint(2, 20) * k.denominator ** 2
        alan2 = alan1 * k * k
        kontrol(alan2.denominator == 1)
        return Soru(f"Benzerlik oranı $\\frac{{{k.numerator}}}{{{k.denominator}}}$ olan iki benzer üçgenden büyük olanın alanı... ".replace("büyük olanın alanı... ", "") +
                    f"birincisinin alanı ${alan1}$ cm² olduğuna göre ikincisinin alanı kaç cm²'dir? (İkinci üçgenin kenarları birincininkilerin ${sayi(k)}$ katıdır.)".replace("cm²'dir", "cm² olur"),
                    alan2, [alan1 * k, alan2 + 1, alan1 * k * k * k if (alan1 * k * k * k).denominator == 1 else alan2 * 2, alan2 * 2],
                    ["Benzer üçgenlerde alanlar oranı benzerlik oranının karesidir.", f"${alan1} \\cdot \\left({sayi(k)}\\right)^{{2}} = {sayi(alan2)}$ cm²."], f"${sayi(alan2)}$ cm²",
                    bicim=lambda t: m(sayi(t)) + " cm²")
    if f == 6:
        c1 = r.randint(12, 40)
        k = r.choice([2, 3, F(3, 2), F(1, 2), F(2, 3)])
        kenar = r.randint(3, 15)
        y = kenar * k
        kontrol(F(y).denominator == 1)
        return Soru(f"İki benzer üçgenin çevreleri oranı ${sayi(F(k))}$'dir. Küçük üçgenin bir kenarı ${kenar}$ cm ise büyük üçgende buna karşılık gelen kenar kaç cm'dir?".replace(f"${sayi(F(k))}$'dir", f"${sayi(F(k))}$ olarak verilmiştir") if F(k) > 1 else
                    f"Büyük üçgenin çevresinin küçük üçgenin çevresine oranı ${sayi(1 / F(k))}$ olan iki benzer üçgende büyük üçgenin bir kenarı ${kenar}$ cm ise küçük üçgende buna karşılık gelen kenar kaç cm'dir?",
                    F(y), [kenar + F(k) if (kenar + F(k)).denominator == 1 else F(y) + 1, F(y) + 2, F(kenar) / F(k) if (F(kenar) / F(k)).denominator == 1 and F(kenar) / F(k) != F(y) else F(y) + 3, F(y) * 2],
                    ["Benzer üçgenlerde çevreler oranı, karşılıklı kenarlar oranına (benzerlik oranına) eşittir.", f"Kenar: ${kenar} \\cdot {sayi(F(k))} = {sayi(F(y))}$ cm."], f"${sayi(F(y))}$ cm",
                    bicim=lambda t: m(sayi(t)) + " cm")
    if f == 7:
        golge1, boy1 = r.randint(2, 6), r.choice([F(3, 2), F(2), F(17, 10), F(9, 5), F(8, 5)])
        golge2 = r.randint(8, 40)
        h = boy1 * golge2 / golge1
        kontrol(h.denominator <= 10 and F(h * 10).denominator == 1)
        return Soru(f"Güneşli bir günde boyu {sayi(boy1).replace('{,}', ',')} m olan bir öğrencinin gölgesi {golge1} m, aynı anda bir ağacın gölgesi {golge2} m'dir. Ağacın boyu kaç m'dir?".replace("\\frac{3}{2}", "1,5").replace("\\frac{17}{10}", "1,7").replace("\\frac{9}{5}", "1,8").replace("\\frac{8}{5}", "1,6"),
                    h, [h + 1, F(golge2, golge1), h * 2, golge2 * boy1], ["Güneş ışınları paralel olduğundan oluşan dik üçgenler benzerdir.", f"$\\frac{{h}}{{{golge2}}} = \\frac{{{sayi(float(boy1))}}}{{{golge1}}} \\Rightarrow h = {sayi(float(h))}$ m."],
                    f"${sayi(float(h))}$ m", bicim=lambda t: m(sayi(float(t))) + " m")
    if f == 8:
        a, b = r.randint(3, 12), r.randint(3, 12)
        kontrol(a != b)
        # iki benzer üçgen alanları a^2 : b^2 ; kenarlar a, b ; alan küçük verilmiş
        S1 = r.randint(1, 10) * a * a
        S2 = F(S1 * b * b, a * a)
        return Soru(f"Karşılıklı kenarları ${a}$ cm ve ${b}$ cm olan iki benzer üçgenden birincisinin alanı ${S1}$ cm² olduğuna göre ikincisinin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"),
                    S2, [F(S1 * b, a), S2 + b, S2 * 2, S1 + b * b], [f"Alanlar oranı benzerlik oranının karesi: $\\left(\\frac{{{b}}}{{{a}}}\\right)^{{2}} = {sayi(F(b * b, a * a))}$.", f"${S1} \\cdot {sayi(F(b * b, a * a))} = {sayi(S2)}$ cm²."],
                    f"${sayi(S2)}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²")
    raise Tekrar()


@K.aile(kod="MAT.9.4.1", sinif=9, unite=U9B, formlar=7, kazanim="Geometrik dönüşümlerle ilgili çıkarım yapabilme")
def donusum(r, f):
    x, y = r.choice([v for v in range(-8, 9) if v]), r.choice([v for v in range(-8, 9) if v])
    kontrol(abs(x) != abs(y))
    P = r.choice(["A", "B", "K", "P"])
    ad = {0: "$x$ eksenine göre yansıması", 1: "$y$ eksenine göre yansıması", 2: "orijine göre yansıması", 3: "$y = x$ doğrusuna göre yansıması",
          5: "orijin etrafında pozitif yönde $90°$ döndürülmesiyle elde edilen nokta", 6: "orijin etrafında $180°$ döndürülmesiyle elde edilen nokta"}
    if f == 4:
        a, b = r.randint(-5, 5), r.randint(-5, 5)
        kontrol(a or b)
        sonuc = (x + a, -(y + b))
        soru = f"${P}({x}, {y})$ noktası önce $({a}, {b})$ vektörü kadar ötelenip sonra $x$ eksenine göre yansıtılıyor. Elde edilen noktanın koordinatları nedir?"
        coz = [f"Öteleme: $({x} + {isaretli(a)}, {y} + {isaretli(b)}) = ({x + a}, {y + b})$.", f"$x$ eksenine göre yansıma $y$'nin işaretini değiştirir: $({sonuc[0]}, {sonuc[1]})$.".replace("$y$'nin", "ordinatın")]
    else:
        donus = {0: (x, -y), 1: (-x, y), 2: (-x, -y), 3: (y, x), 5: (-y, x), 6: (-x, -y)}
        sonuc = donus[f]
        soru = f"${P}({x}, {y})$ noktasının {ad[f]} aşağıdakilerden hangisidir?"
        kural = {0: "$(x, y) \\to (x, -y)$", 1: "$(x, y) \\to (-x, y)$", 2: "$(x, y) \\to (-x, -y)$", 3: "$(x, y) \\to (y, x)$", 5: "$(x, y) \\to (-y, x)$", 6: "$(x, y) \\to (-x, -y)$"}[f]
        coz = [f"Kural: {kural}.", f"Sonuç: $({sonuc[0]}, {sonuc[1]})$."]
    dogru = f"({sonuc[0]}, {sonuc[1]})"
    adaylar = {(sonuc[0], -sonuc[1]), (-sonuc[0], sonuc[1]), (-sonuc[0], -sonuc[1]), (sonuc[1], sonuc[0]), (-sonuc[1], -sonuc[0]), (x, y), (y, -x)}
    adaylar.discard(sonuc)
    yanlis = [f"({p}, {q})" for p, q in adaylar]
    kontrol(len(yanlis) >= 4)
    return Soru(soru, cozum=coz, sonuc=f"${dogru}$", **ifade_sec(dogru, r.sample(yanlis, 4)))


@K.aile(kod="MAT.10.1.1", sinif=10, unite=U10G, formlar=10, sekil=(0, 1), kazanim="Dik üçgende trigonometrik oranlar, özdeşlikler ve birim çember")
def trig(r, f):
    a, b, c = r.choice(UCLU)
    if f in (0, 2) and r.random() < 0.5:
        a, b = b, a
    if f == 0:
        oran = r.choice(["sin", "cos", "tan", "cot"])
        # B açısı: karşı = b, komşu = a, hip = c
        deg = {"sin": F(b, c), "cos": F(a, c), "tan": F(b, a), "cot": F(a, b)}[oran]
        kos = [(0, 0), (5.2, 0), (0, 5.2 * b / a if 5.2 * b / a < 4.5 else 4.2)]
        return Soru(f"Şekildeki $ABC$ dik üçgeninde $m(\\hat{{A}}) = 90°$, $|AB| = {a}$, $|AC| = {b}$ ve $|BC| = {c}$ birimdir. Buna göre $\\{oran}(\\hat{{B}})$ kaçtır?",
                    deg, secenekler=[deg] + [x for x in dict.fromkeys([F(b, c), F(a, c), F(b, a), F(a, b), F(c, a), F(c, b)]) if x != deg], cozum=
                    [f"$\\hat{{B}}$ için: karşı dik kenar $|AC| = {b}$, komşu dik kenar $|AB| = {a}$, hipotenüs ${c}$.",
                     {"sin": "sinüs = karşı / hipotenüs", "cos": "kosinüs = komşu / hipotenüs", "tan": "tanjant = karşı / komşu", "cot": "kotanjant = komşu / karşı"}[oran] + f": ${sayi(deg)}$."],
                    sonuc=f"${sayi(deg)}$", sirali=False,
                    sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, "A"), (1, "B"), (2, "C")], kenar_etiket=[(0, 1, str(a)), (0, 2, str(b)), (1, 2, str(c))], dik_aci=[0])),
                    verilenler=f"$|AB| = {a}$, $|AC| = {b}$, $|BC| = {c}$, $A$ dik.")
    if f == 1:
        k = r.randint(1, 4)
        kom = a * k
        kar = b * k
        kos = [(0, 0), (5.2, 0), (0, 3.6)]
        return Soru(f"Şekildeki $ABC$ dik üçgeninde $m(\\hat{{A}}) = 90°$, $\\tan(\\hat{{B}}) = \\frac{{{b}}}{{{a}}}$ ve $|AB| = {kom}$ birim olduğuna göre $|BC|$ kaç birimdir?",
                    c * k, [kar, c * k + 1, (a + b) * k, c * k - 1], [f"$\\tan B = \\frac{{|AC|}}{{|AB|}} = \\frac{{{b}}}{{{a}}} \\Rightarrow |AC| = {kar}$.", f"$|BC| = \\sqrt{{{kom}^{{2}} + {kar}^{{2}}}} = {c * k}$."],
                    f"${c * k}$", sekil=("cokgen", dict(koseler=kos, kose_etiket=[(0, "A"), (1, "B"), (2, "C")], kenar_etiket=[(0, 1, str(kom)), (1, 2, "x")], dik_aci=[0])),
                    verilenler=f"$\\tan B = \\frac{{{b}}}{{{a}}}$, $|AB| = {kom}$.")
    if f == 2:
        oran = r.choice(["sin", "cos"])
        ver = F(b, c) if oran == "sin" else F(a, c)
        hedef = r.choice(["tan", "cot", "cos" if oran == "sin" else "sin"])
        deg = {"tan": F(b, a), "cot": F(a, b), "cos": F(a, c), "sin": F(b, c)}[hedef]
        return Soru(f"$0° < x < 90°$ olmak üzere $\\{oran} x = {sayi(ver)}$ olduğuna göre $\\{hedef} x$ kaçtır?", deg,
                    secenekler=[deg] + [x for x in dict.fromkeys([F(b, c), F(a, c), F(b, a), F(a, b), F(c, a), F(c, b)]) if x != deg], cozum=
                    [f"Dik üçgen çiz: {'karşı' if oran == 'sin' else 'komşu'} kenar ${b if oran == 'sin' else a}$, hipotenüs ${c}$; diğer dik kenar $\\sqrt{{{c}^{{2}} - {(b if oran == 'sin' else a)}^{{2}}}} = {a if oran == 'sin' else b}$.",
                     f"$\\{hedef} x = {sayi(deg)}$."], sonuc=f"${sayi(deg)}$", sirali=False)
    if f == 3:
        kombi = r.choice([("\\sin 30° + \\cos 60°", F(1)), ("\\tan 45° + \\sin 30°", F(3, 2)), ("\\sin^{2} 45° + \\cos^{2} 60°", F(3, 4)), ("\\cos 60° \\cdot \\tan 45°", F(1, 2)),
                          ("2\\sin 30° - \\tan 45°", F(0)), ("\\sin^{2} 60° + \\cos^{2} 60°", F(1)), ("\\tan^{2} 60° - \\tan^{2} 45°", F(2)), ("4\\sin 30° \\cdot \\cos 60°", F(1)),
                          ("\\sin 90° + \\cos 0° - \\tan 45°", F(1)), ("\\cos^{2} 30° - \\sin^{2} 30°", F(1, 2)), ("\\tan 60° \\cdot \\cot 60°", F(1)), ("3\\tan^{2} 30° + 1", F(2))])
        ifd, v = kombi
        kat = r.choice([1, 1, 2, 3, 4, 6])
        if kat > 1:
            ifd, v = f"{kat}\\left({ifd}\\right)", v * kat
        return Soru(f"${ifd}$ işleminin sonucu kaçtır?", v, [v + 1, v - F(1, 2), v * 2 if v else F(1, 2), v + F(1, 2)],
                    ["Özel açı değerleri: $\\sin 30° = \\cos 60° = \\frac{1}{2}$, $\\sin 45° = \\cos 45° = \\frac{\\sqrt{2}}{2}$, $\\sin 60° = \\cos 30° = \\frac{\\sqrt{3}}{2}$, $\\tan 45° = 1$, $\\tan 60° = \\sqrt{3}$, $\\tan 30° = \\frac{\\sqrt{3}}{3}$.",
                     f"Yerine yazınca sonuç ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        aci = r.choice([120, 135, 150, 210, 225, 240, 300, 315, 330])
        fn = r.choice(["sin", "cos"])
        ref = {120: 60, 135: 45, 150: 30, 210: 30, 225: 45, 240: 60, 300: 60, 315: 45, 330: 30}[aci]
        val = math.sin(math.radians(aci)) if fn == "sin" else math.cos(math.radians(aci))
        tablo = {30: ("\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}"), 45: ("\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}"), 60: ("\\frac{\\sqrt{3}}{2}", "\\frac{1}{2}")}
        mutlak = tablo[ref][0 if fn == "sin" else 1]
        dogru = ("-" if val < 0 else "") + mutlak
        yanlis = [("" if val < 0 else "-") + mutlak, tablo[ref][1 if fn == "sin" else 0], "-" + tablo[ref][1 if fn == "sin" else 0], "1", "-1", "\\frac{1}{2}" if mutlak != "\\frac{1}{2}" else "\\frac{\\sqrt{3}}{2}"]
        return Soru(f"$\\{fn} {aci}°$ ifadesinin değeri aşağıdakilerden hangisidir?",
                    cozum=[f"${aci}°$ açısı {1 + aci // 90}. bölgededir; referans açı ${ref}°$.", f"Bu bölgede $\\{fn}$ işareti {'negatif' if val < 0 else 'pozitif'}: $\\{fn} {aci}° = {dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, list(dict.fromkeys(yanlis))))
    if f == 5:
        pay, payda = r.choice([(1, 6), (1, 4), (1, 3), (1, 2), (2, 3), (3, 4), (5, 6), (7, 6), (5, 4), (4, 3), (3, 2), (5, 3), (7, 4), (11, 6), (2, 1), (5, 12), (7, 12), (11, 12), (13, 12), (17, 12), (1, 9), (2, 9), (4, 9), (1, 10), (3, 10), (7, 10), (1, 5), (2, 5), (3, 5), (4, 5), (1, 12)])
        v = F(180 * pay, payda)
        return Soru(f"$\\frac{{{pay}\\pi}}{{{payda}}}$ radyanlık açı kaç derecedir?".replace("\\frac{1\\pi}", "\\frac{\\pi}").replace("{1}$ radyan", "{1}$ radyan"), v,
                    [v + 30, v - 30 if v > 30 else v + 60, v * 2, F(360 * pay, payda)], ["$\\pi$ radyan $= 180°$.", f"$\\frac{{{pay} \\cdot 180°}}{{{payda}}} = {sayi(v)}°$."], f"${sayi(v)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    if f == 6:
        k = F(r.randint(1, 7), r.choice([5, 6, 7, 8, 9, 10, 12, 15, 16, 18, 20, 24]))
        kontrol(k < F(1, 2))
        v = 1 + 2 * k
        return Soru(f"$\\sin x \\cdot \\cos x = {sayi(k)}$ olduğuna göre $(\\sin x + \\cos x)^{{2}}$ kaçtır?", v,
                    [1 - 2 * k, 2 * k, 1 + k, v + 1], ["$(\\sin x + \\cos x)^{2} = \\sin^{2} x + \\cos^{2} x + 2\\sin x \\cos x$ ve $\\sin^{2} x + \\cos^{2} x = 1$.", f"$1 + 2 \\cdot {sayi(k)} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 7:
        a2 = r.randint(15, 75)
        fn = r.choice(["sin", "cos", "tan"])
        es = {"sin": "cos", "cos": "sin", "tan": "cot"}[fn]
        return Soru(f"$\\{fn} {a2}° = \\{es} x°$ ve $0 < x < 90$ olduğuna göre $x$ kaçtır?", 90 - a2,
                    [a2, 180 - a2, 90 + a2, 90 - a2 + 10], [f"Tümler açıların {fn} ve {es} değerleri eşittir: $\\{fn} a = \\{es}(90° - a)$.", f"$x = 90 - {a2} = {90 - a2}$."], f"${90 - a2}$")
    if f == 8:
        derece = r.choice([30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 315, 330, 360, 20, 40, 72, 100])
        v = F(derece, 180)
        dogru = ("" if v.numerator == 1 else str(v.numerator)) + "\\pi" if v.denominator == 1 else f"\\frac{{{'' if v.numerator == 1 else v.numerator}\\pi}}{{{v.denominator}}}"
        yanlis = set()
        for dd in [derece + 30, derece - 15, derece * 2, derece + 60, 180 - derece, derece // 2]:
            w = F(dd, 180)
            if dd > 0 and w != v:
                yanlis.add(("" if w.numerator == 1 else str(w.numerator)) + "\\pi" if w.denominator == 1 else f"\\frac{{{'' if w.numerator == 1 else w.numerator}\\pi}}{{{w.denominator}}}")
        return Soru(f"${derece}°$ kaç radyandır?", cozum=["$180° = \\pi$ radyan.", f"${derece}° = \\frac{{{derece}}}{{180}}\\pi = {dogru}$ radyan."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, list(yanlis)))
    if f == 9:
        t = F(r.randint(1, 8), r.randint(1, 8))
        kontrol(t != 1)
        v = (t * t + 1) / (t * t)
        return Soru(f"$\\tan x = {sayi(t)}$ olduğuna göre $1 + \\cot^{{2}} x$ kaçtır?", v, [1 + t * t, 1 / t, v + 1, t * t],
                    ["$\\cot x = \\frac{1}{\\tan x}$.", f"$\\cot x = {sayi(1 / t)}$; $1 + \\cot^{{2}} x = 1 + {sayi(1 / (t * t))} = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()


@K.aile(kod="MAT.10.1.2", sinif=10, unite=U10G, formlar=6, sekil=(0, 1, 2), kazanim="Üçgende yardımcı elemanlar")
def yardimci(r, f):
    if f == 0:
        c, b = r.randint(3, 15), r.randint(3, 15)
        kontrol(c != b)
        a = r.randint(abs(b - c) + 1, b + c - 1)
        bd = F(a * c, b + c)
        kontrol(bd.denominator == 1)
        return Soru(f"Şekildeki $ABC$ üçgeninde $[AD]$, $A$ açısının iç açıortayıdır. $|AB| = {c}$, $|AC| = {b}$ ve $|BC| = {a}$ birim olduğuna göre $|BD|$ kaç birimdir?",
                    bd, [a - bd, F(a, 2) if F(a, 2) != bd else bd + 1, bd + 1, F(a * b, b + c) if F(a * b, b + c) != bd else bd - 1],
                    ["İç açıortay teoremi: $\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$.", f"$|BD| = {a} \\cdot \\frac{{{c}}}{{{c} + {b}}} = {sayi(bd)}$."], f"${sayi(bd)}$",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6.4, 0), (2.4, 3.8)], kose_etiket=[(0, "B"), (1, "C"), (2, "A")], kenar_etiket=[(0, 2, str(c)), (1, 2, str(b))],
                                          ekstra_cizgi=[((2.4, 3.8), (6.4 * c / (b + c), 0), "-", None)], nokta=[(6.4 * c / (b + c), -0.05, "D")])),
                    verilenler=f"$|AB| = {c}$, $|AC| = {b}$, $|BC| = {a}$; $AD$ açıortay.")
    if f == 1:
        ag = r.randint(2, 12) * 2
        v = ag * 3 // 2
        tur = r.choice(["AD", "GD"])
        vv = v if tur == "AD" else ag // 2
        return Soru(f"Şekildeki $ABC$ üçgeninde $[AD]$ kenarortay ve $G$ ağırlık merkezidir. $|AG| = {ag}$ birim olduğuna göre $|{tur}|$ kaç birimdir?",
                    vv, [ag, ag * 2, vv + 1, ag // 2 if tur == "AD" else v],
                    ["Ağırlık merkezi kenarortayı köşeden itibaren $2 : 1$ oranında böler.", f"$|GD| = \\frac{{{ag}}}{{2}} = {ag // 2}$" + (f", $|AD| = {ag} + {ag // 2} = {v}$." if tur == "AD" else ".")],
                    f"${vv}$", sekil=("cokgen", dict(koseler=[(0, 0), (6.4, 0), (2.0, 4.0)], kose_etiket=[(0, "B"), (1, "C"), (2, "A")],
                                                       ekstra_cizgi=[((2.0, 4.0), (3.2, 0), "-", None)], nokta=[(3.2, -0.05, "D"), (2.8, 1.333, "G")])),
                    verilenler=f"$|AG| = {ag}$; $G$ ağırlık merkezi.")
    if f == 2:
        a, b, c = r.choice(UCLU)
        k = r.choice([1, 2, 3, 4, 5, 6])
        if r.random() < 0.5:
            a, b = b, a
        hip = c * k
        kontrol(hip % 2 == 0)
        return Soru(f"Şekildeki $ABC$ dik üçgeninde $m(\\hat{{A}}) = 90°$ ve $[AD]$ hipotenüse ait kenarortaydır. Dik kenarlar ${a * k}$ ve ${b * k}$ birim olduğuna göre $|AD|$ kaç birimdir?",
                    hip // 2, [hip, hip // 2 + 1, (a + b) * k // 2, hip // 2 - 1], [f"Hipotenüs: $\\sqrt{{{a * k}^{{2}} + {b * k}^{{2}}}} = {hip}$.", f"Dik üçgende hipotenüse ait kenarortay hipotenüsün yarısıdır: ${hip // 2}$."],
                    f"${hip // 2}$", sekil=("cokgen", dict(koseler=[(0, 0), (5.6, 0), (0, 4.2)], kose_etiket=[(0, "A"), (1, "B"), (2, "C")], dik_aci=[0],
                                                             kenar_etiket=[(0, 1, str(a * k)), (0, 2, str(b * k))], ekstra_cizgi=[((0, 0), (2.8, 2.1), "-", None)], nokta=[(2.8, 2.1, "D")])),
                    verilenler=f"Dik kenarlar ${a * k}$ ve ${b * k}$.")
    if f == 3:
        P = [(r.randint(-6, 6), r.randint(-6, 6)) for _ in range(3)]
        sx, sy = sum(p[0] for p in P), sum(p[1] for p in P)
        kontrol(sx % 3 == 0 and sy % 3 == 0)
        G = (sx // 3, sy // 3)
        dogru = f"({G[0]}, {G[1]})"
        yanlis = [f"({G[1]}, {G[0]})", f"({sx}, {sy})", f"({G[0] + 1}, {G[1]})", f"({G[0]}, {G[1] - 1})", f"({-G[0]}, {G[1]})"]
        return Soru(f"Köşeleri $A({P[0][0]}, {P[0][1]})$, $B({P[1][0]}, {P[1][1]})$ ve $C({P[2][0]}, {P[2][1]})$ olan üçgenin ağırlık merkezinin koordinatları nedir?",
                    cozum=["Ağırlık merkezi: $G\\left(\\frac{x_1 + x_2 + x_3}{3}, \\frac{y_1 + y_2 + y_3}{3}\\right)$.", f"$G = \\left(\\frac{{{sx}}}{{3}}, \\frac{{{sy}}}{{3}}\\right) = {dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, list(dict.fromkeys(y for y in yanlis if y != dogru))))
    if f == 4:
        a = r.randint(20, 120)
        kontrol(a % 2 == 0)
        v = 90 + a // 2
        return Soru(f"$ABC$ üçgeninde $m(\\hat{{A}}) = {a}°$'dir. İç açıortayların kesim noktası $I$ olduğuna göre $m(\\widehat{{BIC}})$ kaç derecedir?".replace("\\widehat", "\\hat").replace(f"{a}°$'dir", f"{a}°$"),
                    v, [180 - a, 90 - a // 2, v + 10, a * 2 if a * 2 != v else v - 10], ["$m(\\hat{BIC}) = 90° + \\frac{m(\\hat{A})}{2}$.", f"$90° + {a // 2}° = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
    if f == 5:
        a = r.randrange(4, 80, 2)
        return Soru(f"$ABC$ üçgeninde $D$ ve $E$ sırasıyla $[AB]$ ve $[AC]$ kenarlarının orta noktalarıdır. $|BC| = {a}$ birim olduğuna göre $|DE|$ kaç birimdir?",
                    a // 2, [a, a // 2 + 1, a * 2, a // 2 - 1], ["Orta taban teoremi: iki kenarın orta noktalarını birleştiren doğru parçası üçüncü kenara paralel ve onun yarısıdır.", f"$|DE| = \\frac{{{a}}}{{2}} = {a // 2}$."], f"${a // 2}$")
    raise Tekrar()


@K.aile(kod="MAT.10.1.3", sinif=10, unite=U10G, formlar=7, sekil=(0, 1, 2, 3), kazanim="Üçgenin alanı")
def alan(r, f):
    if f == 0:
        taban, h = r.randint(3, 20), r.randint(2, 16)
        v = F(taban * h, 2)
        return Soru(f"Şekildeki $ABC$ üçgeninde $[AH] \\perp [BC]$, $|BC| = {taban}$ cm ve $|AH| = {h}$ cm olduğuna göre üçgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    v, [taban * h, v + h, F(taban + h, 2), v * 3 if v * 3 != taban * h else v + 2], ["Üçgenin alanı: $\\frac{\\text{taban} \\cdot \\text{yükseklik}}{2}$.".replace("\\text", "\\mathrm"), f"$\\frac{{{taban} \\cdot {h}}}{{2}} = {sayi(v)}$."],
                    f"${sayi(v)}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6.4, 0), (2.4, 3.6)], kose_etiket=[(0, "B"), (1, "C"), (2, "A")], ekstra_cizgi=[((2.4, 3.6), (2.4, 0), "--", str(h))],
                                          kenar_etiket=[(0, 1, str(taban))], nokta=[(2.4, -0.05, "H")])), verilenler=f"Taban ${taban}$ cm, yükseklik ${h}$ cm.")
    if f == 1:
        a, b = r.randint(2, 16), r.randint(2, 16)
        aci = r.choice([30, 150, 90])
        v = F(a * b, 2) * (F(1, 2) if aci in (30, 150) else 1)
        return Soru(f"Şekildeki üçgende iki kenar ${a}$ cm ve ${b}$ cm, bu kenarlar arasındaki açı ${aci}°$ olduğuna göre üçgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    v, [a * b, F(a * b, 2) if F(a * b, 2) != v else v * 2, v + a, F(a * b, 4) if F(a * b, 4) != v else v + 1],
                    ["Alan $= \\frac{1}{2} a b \\sin C$.", f"$\\frac{{1}}{{2}} \\cdot {a} \\cdot {b} \\cdot \\sin {aci}° = {sayi(v)}$ cm²."], f"${sayi(v)}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6.0, 0), (2.2 if aci != 150 else -1.5, 3.0 if aci != 90 else 3.6) if aci != 90 else (0, 3.6)], kenar_etiket=[(0, 1, str(a)), (0, 2, str(b))],
                                          aci_etiket=[(0, f"{aci}°")])), verilenler=f"Kenarlar ${a}$ ve ${b}$, aradaki açı ${aci}°$.")
    if f == 2:
        a, b, c = r.choice(UCLU)
        k = r.choice([1, 2, 3])
        h = F(a * b * k, c)
        return Soru(f"Şekildeki dik üçgende dik kenarlar ${a * k}$ ve ${b * k}$ birimdir. Hipotenüse ait yükseklik kaç birimdir?",
                    h, [F(c * k, 2), h + 1, F(a * b * k, 2), h * 2], [f"Hipotenüs: ${c * k}$.", "Alan iki yoldan: $\\frac{a \\cdot b}{2} = \\frac{c \\cdot h}{2}$.", f"$h = \\frac{{{a * k} \\cdot {b * k}}}{{{c * k}}} = {sayi(h)}$."],
                    f"${sayi(h)}$", sekil=("cokgen", dict(koseler=[(0, 0), (5.6, 0), (0, 4.2)], dik_aci=[0], kenar_etiket=[(0, 1, str(a * k)), (0, 2, str(b * k))],
                                                            ekstra_cizgi=[((0, 0), (5.6 * 4.2 ** 2 / (5.6 ** 2 + 4.2 ** 2), 4.2 * 5.6 ** 2 / (5.6 ** 2 + 4.2 ** 2)), "--", "h")])),
                    verilenler=f"Dik kenarlar ${a * k}$ ve ${b * k}$.")
    if f == 3:
        bd, dc = r.randint(2, 9), r.randint(2, 9)
        S = r.randint(2, 12) * (bd + dc)
        Sabd = F(S * bd, bd + dc)
        return Soru(f"Şekildeki $ABC$ üçgeninde $D$ noktası $[BC]$ üzerindedir. $|BD| = {bd}$, $|DC| = {dc}$ ve $A(ABC) = {S}$ birimkare olduğuna göre $A(ABD)$ kaç birimkaredir?",
                    Sabd, [S - Sabd, F(S, 2) if F(S, 2) != Sabd else Sabd + 1, Sabd + bd, S * bd // dc if S * bd % dc == 0 and S * bd // dc != Sabd else Sabd * 2],
                    ["Aynı yüksekliğe sahip üçgenlerin alanları tabanlarıyla orantılıdır.", f"$A(ABD) = {S} \\cdot \\frac{{{bd}}}{{{bd + dc}}} = {sayi(Sabd)}$."], f"${sayi(Sabd)}$",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6.4, 0), (2.4, 3.8)], kose_etiket=[(0, "B"), (1, "C"), (2, "A")], ekstra_cizgi=[((2.4, 3.8), (6.4 * bd / (bd + dc), 0), "-", None)],
                                          nokta=[(6.4 * bd / (bd + dc), -0.05, "D")])), verilenler=f"$|BD| = {bd}$, $|DC| = {dc}$, toplam alan ${S}$.")
    if f == 4:
        P = [(r.randint(-6, 6), r.randint(-6, 6)) for _ in range(3)]
        A2 = abs(P[0][0] * (P[1][1] - P[2][1]) + P[1][0] * (P[2][1] - P[0][1]) + P[2][0] * (P[0][1] - P[1][1]))
        kontrol(A2 > 0)
        v = F(A2, 2)
        return Soru(f"Köşeleri $A({P[0][0]}, {P[0][1]})$, $B({P[1][0]}, {P[1][1]})$, $C({P[2][0]}, {P[2][1]})$ olan üçgenin alanı kaç birimkaredir?", v,
                    [A2, v + 1, v + 2, F(A2, 4) if F(A2, 4) != v else v + 3], ["Koordinatları verilen üçgenin alanı: $\\frac{1}{2}|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)|$.", f"Hesaplanan değer: $\\frac{{{A2}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        a = r.choice([2, 4, 6, 8, 10, 12])
        dogru = kok_yaz(a * a // 4, 3)
        yanlis = [kok_yaz(a * a // 2, 3), kok_yaz(a * a // 4, 2), str(a * a // 2), kok_yaz(a, 3), str(a * a)]
        return Soru(f"Bir kenarı ${a}$ cm olan eşkenar üçgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    cozum=["Eşkenar üçgenin alanı $\\frac{a^{2}\\sqrt{3}}{4}$.", f"$\\frac{{{a}^{{2}}\\sqrt{{3}}}}{{4}} = {dogru}$ cm²."], sonuc=f"${dogru}$ cm²", **ifade_sec(dogru, yanlis))
    if f == 6:
        a, b, c = r.choice([(13, 14, 15), (5, 5, 6), (5, 5, 8), (10, 10, 12), (13, 13, 10), (17, 17, 16), (6, 8, 10), (9, 10, 17), (10, 17, 21), (25, 25, 14)])
        kk = r.choice([1, 2, 3])
        a, b, c = a * kk, b * kk, c * kk
        s = F(a + b + c, 2)
        v = math.isqrt(int(s * (s - a) * (s - b) * (s - c)))
        return Soru(f"Kenar uzunlukları ${a}$, ${b}$ ve ${c}$ birim olan üçgenin alanı kaç birimkaredir?", v,
                    [v + 6, v * 2, F(a * b, 2), v - 6 if v > 6 else v + 12], [f"Heron formülü: $u = \\frac{{{a} + {b} + {c}}}{{2}} = {sayi(s)}$.",
                                                                            f"$A = \\sqrt{{{sayi(s)} \\cdot {sayi(s - a)} \\cdot {sayi(s - b)} \\cdot {sayi(s - c)}}} = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.1.4", sinif=10, unite=U10G, formlar=5, sekil=(0, 1), kazanim="Sinüs ve kosinüs teoremleri")
def kosinus(r, f):
    if f in (0, 1):
        if f == 0:
            a, b, c = r.choice([(3, 8, 7), (5, 8, 7), (8, 15, 13), (7, 15, 13), (5, 21, 19), (16, 21, 19), (7, 40, 37), (33, 40, 37)])
            aci = 60
        else:
            a, b, c = r.choice([(3, 5, 7), (7, 8, 13), (5, 16, 19), (11, 24, 31), (7, 33, 37), (13, 35, 43), (16, 39, 49)])
            aci = 120
        if r.random() < 0.5:
            a, b = b, a
        kontrol(c * c == a * a + b * b + (a * b if aci == 120 else -a * b))
        k = r.choice([1, 2, 3])
        a, b, c = a * k, b * k, c * k
        return Soru(f"Şekildeki üçgende iki kenar ${a}$ ve ${b}$ birim, bu kenarlar arasındaki açı ${aci}°$ olduğuna göre üçüncü kenar $x$ kaç birimdir?", c,
                    [c + 1, c - 1, a + b - 1 if a + b - 1 != c else c + 2, int(math.isqrt(a * a + b * b))], ["Kosinüs teoremi: $x^{2} = a^{2} + b^{2} - 2ab\\cos C$.",
                                                                                                         f"$x^{{2}} = {a * a} + {b * b} - 2 \\cdot {a} \\cdot {b} \\cdot ({'\\frac{1}{2}' if aci == 60 else '-\\frac{1}{2}'}) = {c * c}$, $x = {c}$."],
                    f"${c}$", sekil=("cokgen", dict(koseler=[(0, 0), (6.0, 0), (1.6 if aci == 60 else -1.4, 2.8)], kenar_etiket=[(0, 1, str(b)), (0, 2, str(a)), (1, 2, "x")], aci_etiket=[(0, f"{aci}°")])),
                    verilenler=f"Kenarlar ${a}$, ${b}$; aradaki açı ${aci}°$.")
    if f == 2:
        a = r.randint(2, 15)
        aci = r.choice([30, 90, 150])
        R = F(a, 2) / (F(1, 2) if aci in (30, 150) else 1)
        return Soru(f"Bir $ABC$ üçgeninde $|BC| = {a}$ birim ve $m(\\hat{{A}}) = {aci}°$ olduğuna göre üçgenin çevrel çemberinin yarıçapı kaç birimdir?", R,
                    [R * 2, F(a, 2) if F(a, 2) != R else R + 1, R + 1, a * 2 if a * 2 != R else R * 3], ["Sinüs teoremi: $\\frac{a}{\\sin A} = 2R$.", f"$\\frac{{{a}}}{{\\sin {aci}°}} = 2R \\Rightarrow R = {sayi(R)}$."], f"${sayi(R)}$")
    if f == 3:
        b = r.randint(2, 12)
        # A=45, B=30 karşı kenarlar: a/sin45 = b/sin30 → a = b√2
        dogru = kok_yaz(b, 2)
        yanlis = [kok_yaz(b, 3), str(2 * b), kok_yaz(2 * b, 2), str(b), f"\\frac{{{b}\\sqrt{{2}}}}{{2}}"]
        return Soru(f"$ABC$ üçgeninde $m(\\hat{{A}}) = 45°$, $m(\\hat{{B}}) = 30°$ ve $|AC| = {b}$ birim olduğuna göre $|BC|$ kaç birimdir?",
                    cozum=["Sinüs teoremi: $\\frac{|BC|}{\\sin A} = \\frac{|AC|}{\\sin B}$.", f"$|BC| = \\frac{{{b} \\cdot \\frac{{\\sqrt{{2}}}}{{2}}}}{{\\frac{{1}}{{2}}}} = {dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 4:
        a, b, c = r.choice([(3, 5, 7), (5, 7, 8), (3, 7, 8), (7, 13, 15), (5, 19, 21), (13, 15, 7), (4, 5, 6), (2, 3, 4), (5, 6, 7), (6, 7, 8)])
        kk = r.choice([1, 2, 3])
        a, b, c = a * kk, b * kk, c * kk
        cosC = F(a * a + b * b - c * c, 2 * a * b)
        return Soru(f"Kenar uzunlukları $a = {a}$, $b = {b}$ ve $c = {c}$ olan bir üçgende $\\cos C$ kaçtır?", cosC,
                    [-cosC, F(c * c - a * a - b * b, a * b) if F(c * c - a * a - b * b, a * b) != cosC else cosC + 1, cosC + F(1, 2), F(a * a + b * b, c * c)],
                    ["Kosinüs teoremi: $c^{2} = a^{2} + b^{2} - 2ab\\cos C$.", f"$\\cos C = \\frac{{{a * a} + {b * b} - {c * c}}}{{2 \\cdot {a} \\cdot {b}}} = {sayi(cosC)}$."], f"${sayi(cosC)}$", sirali=False)
    raise Tekrar()


@K.aile(kod="MAT.10.1.Ek", sinif=10, unite=U10G, formlar=8, sekil=(0, 1, 2, 3, 4), kazanim="Çemberde açılar, yay ve kiriş")
def cember(r, f):
    if f == 0:
        merkez = r.choice(range(40, 161, 4))
        v = merkez // 2
        a1, a2 = 200, 200 + merkez
        cevre_aci = (a1 + a2) / 2 + 180
        return Soru(f"Şekildeki $O$ merkezli çemberde $m(\\widehat{{AOB}}) = {merkez}°$ olduğuna göre aynı yayı gören $m(\\widehat{{ACB}})$ çevre açısı kaç derecedir?".replace("\\widehat", "\\hat"),
                    v, [merkez, 180 - merkez, v + 10, 360 - merkez], ["Çevre açının ölçüsü, aynı yayı gören merkez açının yarısıdır.", f"$\\frac{{{merkez}°}}{{2}} = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"),
                    sekil=("cember", dict(noktalar=[("A", a1), ("B", a2), ("C", cevre_aci)], kirisler=[("A", "O"), ("O", "B"), ("A", "C"), ("C", "B")])),
                    verilenler=f"Merkez açı ${merkez}°$.")
    if f == 1:
        cevre = r.randint(20, 85)
        v = 2 * cevre
        a1 = 210
        a2 = 210 + v
        return Soru(f"Şekildeki $O$ merkezli çemberde $m(\\widehat{{ACB}}) = {cevre}°$ olduğuna göre $m(\\widehat{{AOB}})$ merkez açısı kaç derecedir?".replace("\\widehat", "\\hat"),
                    v, [cevre, 180 - cevre, v + 10, 360 - v], ["Merkez açı, aynı yayı gören çevre açının iki katıdır.", f"$2 \\cdot {cevre}° = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"),
                    sekil=("cember", dict(noktalar=[("A", a1), ("B", a2), ("C", (a1 + a2) / 2 + 180)], kirisler=[("A", "O"), ("O", "B"), ("A", "C"), ("C", "B")])),
                    verilenler=f"Çevre açı ${cevre}°$.")
    if f == 2:
        x = r.randint(15, 75)
        v = 90 - x
        return Soru(f"Şekildeki çemberde $[AB]$ çaptır ve $C$ çember üzerinde bir noktadır. $m(\\widehat{{CAB}}) = {x}°$ olduğuna göre $m(\\widehat{{CBA}})$ kaç derecedir?".replace("\\widehat", "\\hat"),
                    v, [x, 180 - x, 90 + x, v + 10], ["Çapı gören çevre açı $90°$'dir: $m(\\hat{ACB}) = 90°$.".replace("$90°$'dir", "dik açıdır"), f"$180° - 90° - {x}° = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"),
                    sekil=("cember", dict(noktalar=[("A", 180), ("B", 0), ("C", 180 - 2 * x)], kirisler=[("A", "B"), ("A", "C"), ("C", "B")])),
                    verilenler=f"$[AB]$ çap, $m(\\hat{{CAB}}) = {x}°$.")
    if f == 3:
        a, b, c = r.choice(UCLU)
        kk = r.choice([1, 2, 3])
        if r.random() < 0.5:
            a, b = b, a
        d, yari, R = a * kk, b * kk, c * kk
        return Soru(f"Şekildeki $O$ merkezli çemberin yarıçapı ${R}$ birimdir. Merkezin $[AB]$ kirişine uzaklığı ${d}$ birim olduğuna göre $|AB|$ kaç birimdir?",
                    2 * yari, [yari, 2 * yari + 2, R + d, 2 * R], ["Merkezden kirişe inilen dikme kirişi iki eş parçaya ayırır.", f"Yarım kiriş: $\\sqrt{{{R}^{{2}} - {d}^{{2}}}} = {yari}$; $|AB| = {2 * yari}$."], f"${2 * yari}$",
                    sekil=("cember", dict(r=2.0, noktalar=[("A", 270 - math.degrees(math.atan2(b, a))), ("B", 270 + math.degrees(math.atan2(b, a)))], kirisler=[("A", "B"), ("O", "A")],
                                          ek_cizgi=[((0, 0), (0, -2.0 * a / c))],
                                          etiket=[(0.28, -1.0 * a / c - 0.15, str(d)), (-1.0 * b / c - 0.25, -1.0 * a / c + 0.05, str(R))])), verilenler=f"Yarıçap ${R}$, merkez-kiriş uzaklığı ${d}$.")
    if f == 4:
        a, b, c = r.choice(UCLU)
        kk = r.choice([1, 2, 3])
        if r.random() < 0.5:
            a, b = b, a
        Rr, t, d = a * kk, b * kk, c * kk
        return Soru(f"Şekildeki $O$ merkezli ve ${Rr}$ birim yarıçaplı çembere, merkezden ${d}$ birim uzaklıktaki $P$ noktasından bir teğet çiziliyor. Teğet parçasının uzunluğu kaç birimdir?",
                    t, [d - Rr, t + 1, d + Rr, t - 1], ["Teğet, değme noktasındaki yarıçapa diktir.", f"$t = \\sqrt{{{d}^{{2}} - {Rr}^{{2}}}} = {t}$."], f"${t}$",
                    sekil=("serbest", dict(ogeler=[("daire", 3, 3, 1.6, "white"), ("cizgi", (3, 3), (3 + 1.6 * math.cos(math.radians(60)), 3 + 1.6 * math.sin(math.radians(60))), "-"),
                                                   ("cizgi", (3 + 1.6 * math.cos(math.radians(60)), 3 + 1.6 * math.sin(math.radians(60))), (3 + 1.6 / math.cos(math.radians(60)), 3), "-"),
                                                   ("cizgi", (3, 3), (3 + 1.6 / math.cos(math.radians(60)), 3), "--"), ("metin", 2.8, 2.7, "O"), ("metin", 6.4, 2.75, "P"),
                                                   ("metin", 3.2, 3.9, str(Rr)), ("metin", 4.7, 2.7, str(d))], xlim=(0.5, 7.5), ylim=(0.8, 5.2))),
                    verilenler=f"Yarıçap ${Rr}$, $|OP| = {d}$.")
    if f == 5:
        r_ = r.randint(2, 20)
        tur = r.choice(["çevresi", "alanı"])
        pi = 3
        v = 2 * pi * r_ if tur == "çevresi" else pi * r_ * r_
        return Soru(f"Yarıçapı {r_} cm olan bir dairenin {tur} kaç {'cm' if tur == 'çevresi' else 'cm²'}'dir? ($\\pi = 3$ alınız.)".replace("cm'dir", "cm olur").replace("cm²'dir", "cm² olur"),
                    v, [pi * r_ * r_ if tur == "çevresi" else 2 * pi * r_, v // 2 if v % 2 == 0 else v + 3, v * 2, v + pi],
                    [f"{'Çevre $= 2\\pi r$' if tur == 'çevresi' else 'Alan $= \\pi r^{2}$'}.", f"${'2 \\cdot 3 \\cdot ' + str(r_) if tur == 'çevresi' else '3 \\cdot ' + str(r_) + '^{2}'} = {v}$."], f"${v}$")
    if f == 6:
        r_ = r.choice([2, 3, 4, 6, 8, 10, 12])
        aci = r.choice([30, 45, 60, 90, 120, 150, 180, 240, 270])
        tur = r.choice(["yay uzunluğu", "daire diliminin alanı"])
        v = F(2 * 3 * r_ * aci, 360) if tur == "yay uzunluğu" else F(3 * r_ * r_ * aci, 360)
        kontrol(v.denominator == 1)
        return Soru(f"Yarıçapı {r_} cm olan bir çemberde merkez açısı ${aci}°$ olan {'yayın uzunluğu' if tur == 'yay uzunluğu' else 'daire diliminin alanı'} kaçtır? ($\\pi = 3$ alınız.)",
                    v, [v * 2, v + 3, F(2 * 3 * r_ * aci, 360) if tur != "yay uzunluğu" and F(2 * 3 * r_ * aci, 360) != v else v + 6, F(3 * r_ * r_ * aci, 360) if tur == "yay uzunluğu" and F(3 * r_ * r_ * aci, 360) != v else v - 3],
                    [f"{'Yay uzunluğu $= 2\\pi r \\cdot \\frac{\\alpha}{360}$' if tur == 'yay uzunluğu' else 'Dilim alanı $= \\pi r^{2} \\cdot \\frac{\\alpha}{360}$'}.", (f"$2 \\cdot 3 \\cdot {r_} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$." if tur == "yay uzunluğu" else f"$3 \\cdot {r_}^{{2}} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$.")], f"${sayi(v)}$")
    if f == 7:
        x = r.randint(20, 80)
        v = 180 - x
        return Soru(f"Bir kirişler dörtgeninde bir açı ${x}°$ olduğuna göre bu açının karşısındaki açı kaç derecedir?", v,
                    [x, 90 - x if x < 90 else x - 10, 360 - x, v + 10], ["Kirişler dörtgeninde karşılıklı açıların toplamı $180°$'dir.".replace("$180°$'dir", "$180°$ olur"), f"$180° - {x}° = {v}°$."],
                    f"${v}°$", bicim=lambda t: m(f"{t}°"))
    raise Tekrar()


@K.aile(kod="2.1", sinif=11, unite=U11D, formlar=9, sekil=(0, 1, 2, 3, 4), kazanim="Dörtgenler ve özel dörtgenlerin özellikleri")
def dortgen(r, f):
    if f == 0:
        a, b, h = r.randint(4, 16), r.randint(4, 16), r.randint(2, 10)
        kontrol(a != b)
        alt, ust = max(a, b), min(a, b)
        v = F((alt + ust) * h, 2)
        return Soru(f"Şekildeki yamukta paralel kenarlar ${ust}$ ve ${alt}$ cm, yükseklik ${h}$ cm'dir. Yamuğun alanı kaç cm²'dir?".replace(f"${h}$ cm'dir", f"${h}$ cm olarak verilmiştir").replace("cm²'dir", "cm²"),
                    v, [alt * h, ust * h, (alt + ust) * h, v + h], ["Yamuğun alanı $= \\frac{(a + c) \\cdot h}{2}$.", f"$\\frac{{({ust} + {alt}) \\cdot {h}}}{{2}} = {sayi(v)}$ cm²."], f"${sayi(v)}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6.4, 0), (4.6, 3.0), (1.4, 3.0)], kenar_etiket=[(0, 1, str(alt)), (2, 3, str(ust))], ekstra_cizgi=[((1.4, 3.0), (1.4, 0), "--", str(h))])),
                    verilenler=f"Tabanlar ${ust}$ ve ${alt}$, yükseklik ${h}$.")
    if f == 1:
        a, h = r.randint(4, 16), r.randint(2, 12)
        v = a * h
        return Soru(f"Şekildeki paralelkenarda bir kenar ${a}$ cm ve bu kenara ait yükseklik ${h}$ cm olduğuna göre alan kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    v, [F(a * h, 2), v + a, 2 * (a + h), v - h], ["Paralelkenarın alanı $=$ taban $\\cdot$ yükseklik.", f"${a} \\cdot {h} = {v}$ cm²."], f"${v}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²",
                    sekil=("cokgen", dict(koseler=[(0, 0), (5.0, 0), (6.4, 3.0), (1.4, 3.0)], kenar_etiket=[(0, 1, str(a))], ekstra_cizgi=[((1.4, 3.0), (1.4, 0), "--", str(h))])),
                    verilenler=f"Taban ${a}$, yükseklik ${h}$.")
    if f == 2:
        e, f_ = r.randint(2, 15) * 2, r.randint(2, 15) * 2
        v = e * f_ // 2
        return Soru(f"Şekildeki eşkenar dörtgenin köşegen uzunlukları ${e}$ cm ve ${f_}$ cm olduğuna göre alanı kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    v, [e * f_, v + e, (e + f_) * 2, v // 2 if v % 2 == 0 else v + 1], ["Eşkenar dörtgenin alanı köşegenler çarpımının yarısıdır.", f"$\\frac{{{e} \\cdot {f_}}}{{2}} = {v}$ cm²."], f"${v}$ cm²",
                    bicim=lambda t: m(sayi(t)) + " cm²", sekil=("cokgen", dict(koseler=[(0, 2), (3, 0), (6, 2), (3, 4)], ekstra_cizgi=[((0, 2), (6, 2), "--", None), ((3, 0), (3, 4), "--", None)],
                                                                                     nokta=[(4.2, 1.98, str(e), 0), (3.0, 2.75, str(f_), 0)])),
                    verilenler=f"Köşegenler ${e}$ ve ${f_}$.")
    if f == 3:
        a, b, c = r.choice(UCLU)
        kk = r.choice([1, 2, 3])
        a, b, c = a * kk, b * kk, c * kk
        e, f_ = 2 * a, 2 * b
        return Soru(f"Şekildeki eşkenar dörtgenin köşegenleri ${e}$ cm ve ${f_}$ cm olduğuna göre bir kenarının uzunluğu kaç cm'dir?".replace("cm'dir", "cm olur"),
                    c, [a + b, c + 1, 2 * c, c - 1], ["Eşkenar dörtgenin köşegenleri birbirini dik ortalar.", f"Kenar $= \\sqrt{{{a}^{{2}} + {b}^{{2}}}} = {c}$ cm."], f"${c}$ cm", bicim=lambda t: m(sayi(t)) + " cm",
                    sekil=("cokgen", dict(koseler=[(0, 2), (3, 0), (6, 2), (3, 4)], ekstra_cizgi=[((0, 2), (6, 2), "--", None), ((3, 0), (3, 4), "--", None)],
                                                                                     nokta=[(4.2, 1.98, str(e), 0), (3.0, 2.75, str(f_), 0)])),
                    verilenler=f"Köşegenler ${e}$ ve ${f_}$.")
    if f == 4:
        a, b = r.randint(3, 15), r.randint(3, 15)
        kontrol(a != b)
        x = r.randint(1, min(a, b) - 1)
        v = a * b - x * x
        return Soru(f"Şekilde kenarları ${a}$ cm ve ${b}$ cm olan dikdörtgenin bir köşesinden kenarı ${x}$ cm olan kare kesilip çıkarılmıştır. Kalan şeklin alanı kaç cm²'dir?".replace("cm²'dir", "cm²"),
                    v, [a * b, v + x, 2 * (a + b), a * b - 2 * x], [f"Dikdörtgen alanı ${a} \\cdot {b} = {a * b}$, kare alanı ${x}^{{2}} = {x * x}$.", f"Kalan: ${a * b} - {x * x} = {v}$ cm²."],
                    f"${v}$ cm²", bicim=lambda t: m(sayi(t)) + " cm²",
                    sekil=("cokgen", dict(koseler=[(0, 0), (6, 0), (6, 4 - 4 * x / b), (6 - 6 * x / a, 4 - 4 * x / b), (6 - 6 * x / a, 4), (0, 4)], kenar_etiket=[(0, 1, str(a)), (5, 0, str(b))])),
                    verilenler=f"Dikdörtgen ${a} \\times {b}$, kesilen kare ${x}$.")
    if f == 5:
        n = r.randint(5, 12)
        tur = r.choice(["iç açılar toplamı", "bir iç açısı", "köşegen sayısı"])
        if tur == "iç açılar toplamı":
            v = (n - 2) * 180
            soru = f"{n} kenarlı bir çokgenin iç açılarının ölçüleri toplamı kaç derecedir?"
            coz = ["İç açılar toplamı $(n - 2) \\cdot 180°$.", f"$({n} - 2) \\cdot 180° = {v}°$."]
            cel = [n * 180, (n - 1) * 180, v - 360, 360]
            return Soru(soru, v, cel, coz, f"${v}°$", bicim=lambda t: m(f"{t}°"))
        if tur == "bir iç açısı":
            kontrol(360 % n == 0)
            v = 180 - 360 // n
            soru = f"Düzgün {n} kenarlı bir çokgenin bir iç açısı kaç derecedir?"
            coz = [f"Bir dış açı $\\frac{{360°}}{{{n}}} = {360 // n}°$.", f"İç açı: $180° - {360 // n}° = {v}°$."]
            cel = [360 // n, v + 10, v - 10, (n - 2) * 180]
            return Soru(soru, v, cel, coz, f"${v}°$", bicim=lambda t: m(f"{t}°"))
        v = n * (n - 3) // 2
        return Soru(f"{n} kenarlı bir çokgenin köşegen sayısı kaçtır?", v, [n * (n - 1) // 2, n - 3, v + n, v - 1], ["Köşegen sayısı $\\frac{n(n - 3)}{2}$.", f"$\\frac{{{n} \\cdot {n - 3}}}{{2}} = {v}$."], f"${v}$")
    if f == 6:
        a = r.randint(2, 15)
        tur = r.choice(["hacmi", "yüzey alanı"])
        v = a ** 3 if tur == "hacmi" else 6 * a * a
        return Soru(f"Bir ayrıtı {a} cm olan küpün {tur} kaç {'cm³' if tur == 'hacmi' else 'cm²'}'dür?".replace("cm³'dür", "cm³").replace("cm²'dür", "cm²"),
                    v, [6 * a * a if tur == "hacmi" else a ** 3, 4 * a * a, v + a, 12 * a], [f"{'Küp hacmi $a^{3}$' if tur == 'hacmi' else 'Küpün yüzey alanı $6a^{2}$'}.", f"Sonuç: ${v}$."], f"${v}$")
    if f == 7:
        a, b, c = r.randint(2, 12), r.randint(2, 12), r.randint(2, 12)
        tur = r.choice(["hacmi", "yüzey alanı"])
        v = a * b * c if tur == "hacmi" else 2 * (a * b + a * c + b * c)
        return Soru(f"Ayrıtları {a} cm, {b} cm ve {c} cm olan dikdörtgenler prizmasının {tur} kaçtır?", v,
                    [2 * (a * b + a * c + b * c) if tur == "hacmi" else a * b * c, a * b + a * c + b * c, v + a, 4 * (a + b + c)],
                    [f"{'Hacim $= a \\cdot b \\cdot c$' if tur == 'hacmi' else 'Yüzey alanı $= 2(ab + ac + bc)$'}.", f"Sonuç: ${v}$."], f"${v}$")
    if f == 8:
        r_ = r.randint(1, 8)
        h = r.randint(2, 15)
        tur = r.choice(["silindir", "koni"])
        v = 3 * r_ * r_ * h if tur == "silindir" else r_ * r_ * h
        return Soru(f"Taban yarıçapı {r_} cm ve yüksekliği {h} cm olan {'dik dairesel silindirin' if tur == 'silindir' else 'dik dairesel koninin'} hacmi kaç cm³'tür? ($\\pi = 3$ alınız.)".replace("cm³'tür", "cm³"),
                    v, [3 * r_ * r_ * h if tur == "koni" else r_ * r_ * h, v * 2, 2 * 3 * r_ * h, v + 3],
                    [f"{'Silindir hacmi $\\pi r^{2} h$' if tur == 'silindir' else 'Koni hacmi $\\frac{1}{3}\\pi r^{2} h$'}.", f"Sonuç: ${v}$ cm³."], f"${v}$ cm³", bicim=lambda t: m(sayi(t)) + " cm³")
    raise Tekrar()


@K.aile(kod="MAT.10.6.2", sinif=10, unite=U10A, formlar=10, sekil=(0, 1, 2, 3),
        kazanim="Doğrunun eğim açısı, eğimi, denklemi ve iki doğrunun durumu")
def analitik(r, f):
    x1, y1 = r.randint(-5, 5), r.randint(-5, 5)
    x2, y2 = r.randint(-5, 5), r.randint(-5, 5)
    kontrol((x1, y1) != (x2, y2))
    pts = [(x1, y1, f"A({x1}, {y1})"), (x2, y2, f"B({x2}, {y2})")]
    sek = ("fonksiyon", dict(egriler=[], xlim=(-6, 6), ylim=(-6, 6), noktalar=pts, xtik=list(range(-6, 7)), ytik=list(range(-6, 7))))
    if f == 0:
        dx, dy = r.choice([(3, 4), (4, 3), (-3, 4), (4, -3), (6, 8), (-6, -8), (5, 0), (0, 5), (-4, -3)])
        x2, y2 = x1 + dx, y1 + dy
        kontrol(-6 < x2 < 6 and -6 < y2 < 6)
        v = int(math.hypot(dx, dy))
        return Soru("Şekilde analitik düzlemde $A$ ve $B$ noktaları verilmiştir. $|AB|$ kaç birimdir?", v, [abs(dx) + abs(dy), v + 1, v - 1, v * 2],
                    [f"$|AB| = \\sqrt{{({x2} - {isaretli(x1)})^{{2}} + ({y2} - {isaretli(y1)})^{{2}}}} = \\sqrt{{{dx * dx + dy * dy}}} = {v}$."], f"${v}$",
                    sekil=("fonksiyon", dict(egriler=[([x1, x2], [y1, y2], "--")], xlim=(-6, 6), ylim=(-6, 6), noktalar=[(x1, y1, f"A({x1}, {y1})"), (x2, y2, f"B({x2}, {y2})")], xtik=list(range(-6, 7)), ytik=list(range(-6, 7)))),
                    verilenler=f"$A({x1}, {y1})$, $B({x2}, {y2})$.")
    if f == 1:
        kontrol((x1 + x2) % 2 == 0 and (y1 + y2) % 2 == 0)
        M = ((x1 + x2) // 2, (y1 + y2) // 2)
        v = M[0] + M[1]
        return Soru("Şekilde verilen $[AB]$ doğru parçasının orta noktası $M(a, b)$ olduğuna göre $a + b$ kaçtır?", v,
                    [x1 + x2 + y1 + y2, v + 1, v - 1, M[0] - M[1] if M[0] - M[1] != v else v + 2], [f"$M = \\left(\\frac{{{x1} + {isaretli(x2)}}}{{2}}, \\frac{{{y1} + {isaretli(y2)}}}{{2}}\\right) = ({M[0]}, {M[1]})$.", f"$a + b = {v}$."],
                    f"${v}$", sekil=sek, verilenler=f"$A({x1}, {y1})$, $B({x2}, {y2})$.")
    if f == 2:
        kontrol(x1 != x2)
        v = F(y2 - y1, x2 - x1)
        return Soru("Şekilde verilen $A$ ve $B$ noktalarından geçen doğrunun eğimi kaçtır?", v, [-v if v else 1, 1 / v if v else 2, v + 1, F(x2 - x1, y2 - y1) if y2 != y1 and F(x2 - x1, y2 - y1) != v else v - 1],
                    [f"Eğim $m = \\frac{{y_2 - y_1}}{{x_2 - x_1}} = \\frac{{{y2} - {isaretli(y1)}}}{{{x2} - {isaretli(x1)}}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek,
                    verilenler=f"$A({x1}, {y1})$, $B({x2}, {y2})$.")
    if f == 3:
        # dikdörtgen/üçgen alanı: eksenlerle ve noktalarla
        a, b = r.randint(1, 5), r.randint(1, 5)
        c = r.randint(-5, -1)
        P = [(0, b), (a, 0), (c, 0)]
        v = F((a - c) * b, 2)
        return Soru(f"Şekilde köşeleri $A(0, {b})$, $B({a}, 0)$ ve $C({c}, 0)$ olan üçgen verilmiştir. Üçgenin alanı kaç birimkaredir?", v,
                    [(a - c) * b, v + 1, F((a + c) * b, 2) if (a + c) and F((a + c) * b, 2) != v and (a + c) * b > 0 else v + 2, v * 3 if v * 3 != (a - c) * b else v + 3],
                    [f"Taban $|BC| = {a} - ({c}) = {a - c}$, yükseklik ${b}$.", f"Alan: $\\frac{{{a - c} \\cdot {b}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$",
                    sekil=("fonksiyon", dict(egriler=[([0, a, c, 0], [b, 0, 0, b], "-")], xlim=(-6, 6), ylim=(-1, 6), noktalar=[(0, b, "A"), (a, 0, "B"), (c, 0, "C")], xtik=list(range(-6, 7)), ytik=list(range(0, 7)))),
                    verilenler=f"$A(0, {b})$, $B({a}, 0)$, $C({c}, 0)$.")
    if f == 4:
        kontrol(x1 != x2)
        mm = F(y2 - y1, x2 - x1)
        kontrol(mm.denominator == 1)
        n = y1 - mm * x1
        dogru = f"y = {sayi(mm) if mm not in (1, -1) else ('' if mm == 1 else '-')}x {'+' if n >= 0 else '-'} {sayi(abs(n))}".replace(" + 0", "").replace(" - 0", "").replace("y = 0x", "y =")
        yanlis = [f"y = {sayi(-mm)}x {'+' if n >= 0 else '-'} {sayi(abs(n))}", f"y = {sayi(mm)}x {'-' if n >= 0 else '+'} {sayi(abs(n))}", f"y = {sayi(mm + 1)}x {'+' if n >= 0 else '-'} {sayi(abs(n))}",
                  f"y = {sayi(mm)}x {'+' if n + 1 >= 0 else '-'} {sayi(abs(n + 1))}", f"y = {sayi(n)}x {'+' if mm >= 0 else '-'} {sayi(abs(mm))}"]
        return Soru(f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun denklemi aşağıdakilerden hangisidir?",
                    cozum=[f"Eğim: $m = {sayi(mm)}$.", f"$y - {isaretli(y1)} = {sayi(mm)}(x - {isaretli(x1)})$ düzenlenince ${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [y.replace("1x", "x") if y.startswith("y = 1x") else y for y in yanlis]))
    if f == 5:
        mm = r.choice([x for x in range(-4, 5) if x])
        n = r.randint(-6, 6)
        p, q = r.randint(-5, 5), r.randint(-6, 6)
        kesen = q - mm * p
        return Soru(f"$y = {mm if mm not in (1, -1) else ('' if mm == 1 else '-')}x {'+' if n >= 0 else '-'} {abs(n)}$ doğrusuna paralel olan ve $({p}, {q})$ noktasından geçen doğru $y$ eksenini hangi noktada keser? (ordinatı)".replace(" (ordinatı)", "").replace("hangi noktada keser?", "kestiği noktanın ordinatı kaçtır?"),
                    kesen, [n, kesen + mm, q + mm * p, kesen - 1], [f"Paralel doğruların eğimleri eşittir: $m = {mm}$.", f"$y - {isaretli(q)} = {mm}(x - {isaretli(p)})$; $x = 0$ için $y = {kesen}$."], f"${kesen}$")
    if f == 6:
        a = r.choice([x for x in range(-6, 7) if x])
        b = r.choice([x for x in range(-6, 7) if x])
        c = r.choice([x for x in range(-6, 7) if x])
        # ax + by + 3 = 0 ile kx + cy - 1 = 0 dik → a k + b c = 0 → k = -bc/a
        k = F(-b * c, a)
        kontrol(k.denominator == 1)
        return Soru(f"${a}x {'+' if b > 0 else '-'} {abs(b)}y + 3 = 0$ ve $kx {'+' if c > 0 else '-'} {abs(c)}y - 1 = 0$ doğruları birbirine dik olduğuna göre $k$ kaçtır?".replace(" 1y", " y").replace("$1x", "$x").replace("$-1x", "$-x"),
                    k, [-k if k else 1, F(b * c, a) if F(b * c, a) != k else k + 1, F(a, b * c) if F(a, b * c) != k else k + 2, k + 1],
                    ["İki doğru dik ise eğimler çarpımı $-1$; $a_1a_2 + b_1b_2 = 0$ koşulu kullanılabilir.", f"${a}k + {isaretli(b)} \\cdot {isaretli(c)} = 0 \\Rightarrow k = {sayi(k)}$."], f"$k = {sayi(k)}$")
    if f == 7:
        a, b, c0 = r.choice([(3, 4, 5), (4, 3, 5), (5, 12, 13), (12, 5, 13), (6, 8, 10), (8, 6, 10)])
        x0, y0 = r.randint(-4, 4), r.randint(-4, 4)
        d = r.randint(1, 5)
        cc = -(a * x0 + b * y0) + d * c0
        return Soru(f"$({x0}, {y0})$ noktasının ${a}x + {b}y {'+' if cc >= 0 else '-'} {abs(cc)} = 0$ doğrusuna uzaklığı kaç birimdir?", d,
                    [d + 1, d * 2, abs(cc), d + 2], ["Nokta-doğru uzaklığı: $\\frac{|ax_0 + by_0 + c|}{\\sqrt{a^{2} + b^{2}}}$.", f"$\\frac{{|{a}\\cdot{isaretli(x0)} + {b}\\cdot{isaretli(y0)} {'+' if cc >= 0 else '-'} {abs(cc)}|}}{{\\sqrt{{{a * a + b * b}}}}} = \\frac{{{d * c0}}}{{{c0}}} = {d}$."], f"${d}$")
    if f == 8:
        mm1 = r.choice([x for x in range(-3, 4) if x])
        n1, n2 = r.sample(range(-6, 7), 2)
        mm2 = r.choice([x for x in range(-3, 4) if x != mm1])
        x0 = F(n2 - n1, mm1 - mm2)
        kontrol(x0.denominator == 1)
        y0 = mm1 * x0 + n1
        v = x0 + y0
        return Soru(f"$y = {dogru_(mm1, n1)}$ ve $y = {dogru_(mm2, n2)}$ doğrularının kesim noktası $(a, b)$ olduğuna göre $a + b$ kaçtır?", v,
                    [x0 - y0, v + 1, -v if v else 2, y0], [f"Eşitle: ${dogru_(mm1, n1)} = {dogru_(mm2, n2)} \\Rightarrow x = {sayi(x0)}$.", f"$y = {sayi(y0)}$; $a + b = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 9:
        k = r.choice([2, 3])
        kontrol((k * x2 + x1) % (k + 1) == 0 and (k * y2 + y1) % (k + 1) == 0)
        C = ((x1 + k * x2) // (k + 1), (y1 + k * y2) // (k + 1))
        dogru = f"({C[0]}, {C[1]})"
        yanlis = [f"({(k * x1 + x2) // (k + 1)}, {(k * y1 + y2) // (k + 1)})", f"({(x1 + x2) // 2}, {(y1 + y2) // 2})", f"({C[0] + 1}, {C[1]})", f"({C[1]}, {C[0]})", f"({C[0]}, {C[1] - 1})"]
        return Soru(f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ olmak üzere $[AB]$ üzerindeki $C$ noktası için $\\frac{{|AC|}}{{|CB|}} = {k}$ olduğuna göre $C$ noktasının koordinatları nedir?",
                    cozum=[f"$C = \\left(\\frac{{x_A + {k}x_B}}{{{k + 1}}}, \\frac{{y_A + {k}y_B}}{{{k + 1}}}\\right)$.", f"$C = {dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, list(dict.fromkeys(y for y in yanlis if y != dogru))))
    raise Tekrar()


def dogru_(mm, n):
    return f"{'' if mm == 1 else ('-' if mm == -1 else mm)}x {'+' if n >= 0 else '-'} {abs(n)}".replace(" + 0", "").replace(" - 0", "")
