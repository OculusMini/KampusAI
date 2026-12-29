"""Matematik II — ek aileler: doğrunun analitiği, üçgende hesaplamalar, ikinci derece fonksiyon yorumu,
ek logaritma/dizi/türev/integral, trigonometrik denklemler ve temel matematik."""
import math
from fractions import Fraction as F

from .mat2 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kontrol, m, polinom, sayi, dogrusal, kok_yaz

UCLU = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41)]


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in dict.fromkeys(digerleri) if d != dogru], bicim=lambda x: m(x), sirali=False)


def dg(mm, n):
    s = ("" if mm == 1 else ("-" if mm == -1 else sayi(F(mm)))) + "x"
    if n:
        s += f" {'+' if n > 0 else '-'} {sayi(F(abs(n)))}"
    return s if mm else sayi(F(n))


@K.aile(kod="1.4", sinif=11, unite="1. Tema: Nicelikler ve Değişimler", formlar=18, sekil=tuple(range(12, 18)), kazanim="Doğrunun analitik incelemesi")
def dogru11(r, f):
    mm = r.choice([x for x in range(-4, 5) if x])
    n = r.randint(-6, 6)
    x0 = r.randint(-5, 5)
    if f == 0:
        v = mm * x0 + n
        return Soru(f"$y = {dg(mm, n)}$ doğrusu üzerindeki apsisi ${x0}$ olan noktanın ordinatı kaçtır?", v, [v + 1, v - 1, mm + n, -v if v else 2], [f"$y = {mm}\\cdot{isaretli(x0)} {'+' if n >= 0 else '-'} {abs(n)} = {v}$."], f"${v}$")
    if f == 1:
        kontrol(n != 0 and F(-n, mm).denominator == 1)
        v = F(-n, mm)
        return Soru(f"$y = {dg(mm, n)}$ doğrusunun $x$ eksenini kestiği noktanın apsisi kaçtır?", v, [F(n, mm), n, -v + 1, v + 1], ["$y = 0$ yazılır.", f"$x = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 2:
        a, b = r.choice([x for x in range(-6, 7) if x]), r.choice([x for x in range(-6, 7) if x])
        c = r.randint(-9, 9)
        v = F(-a, b)
        return Soru(f"${a}x {'+' if b > 0 else '-'} {abs(b)}y {'+' if c >= 0 else '-'} {abs(c)} = 0$ doğrusunun eğimi kaçtır?".replace(" 1y", " y").replace("$1x", "$x").replace("$-1x", "$-x"), v, [F(a, b), F(-b, a), F(b, a), v + 1],
                    ["$ax + by + c = 0$ doğrusunun eğimi $-\\frac{a}{b}$.", f"$-\\frac{{{a}}}{{{b}}} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False)
    if f == 3:
        m2 = r.choice([x for x in range(-4, 5) if x])
        kontrol(m2 != mm)
        n2 = r.randint(-6, 6)
        xk = F(n2 - n, mm - m2)
        kontrol(xk.denominator == 1)
        yk = mm * xk + n
        return Soru(f"$y = {dg(mm, n)}$ ve $y = {dg(m2, n2)}$ doğrularının kesim noktasının ordinatı kaçtır?", yk, [xk, yk + 1, -yk if yk else 1, n + n2], [f"Eşitle: $x = {sayi(xk)}$.", f"$y = {sayi(yk)}$."], f"${sayi(yk)}$")
    if f == 4:
        a = r.choice([x for x in range(-5, 6) if x])
        b = r.choice([x for x in range(-5, 6) if x])
        v = F(-1, mm)
        return Soru(f"$y = {dg(mm, n)}$ doğrusuna dik olan bir doğrunun eğimi kaçtır?", v, [F(mm), F(-mm), F(1, mm), v + 1], ["Dik doğruların eğimleri çarpımı $-1$.", f"$m = -\\frac{{1}}{{{mm}}} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False,
                    secenekler=[v] + [x for x in dict.fromkeys([F(mm), F(-mm), F(1, mm), v + 1, v - 1]) if x != v], bicim=lambda t: m(sayi(t)))
    if f == 5:
        a, b = r.randint(1, 9), r.randint(1, 9)
        v = F(a * b, 2)
        return Soru(f"$\\frac{{x}}{{{a}}} + \\frac{{y}}{{{b}}} = 1$ doğrusunun koordinat eksenleriyle oluşturduğu üçgenin alanı kaç birimkaredir?", v, [a * b, a + b, v + 1, F(a + b, 2)], [f"Eksenleri $({a}, 0)$ ve $(0, {b})$ noktalarında keser.", f"Alan $\\frac{{{a} \\cdot {b}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 6:
        a, b = r.randint(1, 9), r.randint(1, 9)
        dogru = f"\\frac{{x}}{{{a}}} + \\frac{{y}}{{{b}}} = 1"
        return Soru(f"Eksenleri $({a}, 0)$ ve $(0, {b})$ noktalarında kesen doğrunun denklemi aşağıdakilerden hangisidir?", cozum=["Eksen kesimleri $a$ ve $b$ olan doğru: $\\frac{x}{a} + \\frac{y}{b} = 1$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"\\frac{{x}}{{{b}}} + \\frac{{y}}{{{a}}} = 1", f"{a}x + {b}y = 1", f"\\frac{{x}}{{{a}}} - \\frac{{y}}{{{b}}} = 1", f"{b}x + {a}y = 1", f"x + y = {a + b}"]))
    if f == 7:
        aci, eg = r.choice([(45, "1"), (135, "-1"), (60, "\\sqrt{3}"), (120, "-\\sqrt{3}"), (30, "\\frac{\\sqrt{3}}{3}"), (150, "-\\frac{\\sqrt{3}}{3}")])
        return Soru(f"Eğim açısı ${aci}°$ olan doğrunun eğimi aşağıdakilerden hangisidir?", cozum=["Eğim $m = \\tan \\alpha$.", f"$\\tan {aci}° = {eg}$."], sonuc=f"${eg}$",
                    **ifade_sec(eg, ["1", "-1", "\\sqrt{3}", "-\\sqrt{3}", "\\frac{\\sqrt{3}}{3}", "-\\frac{\\sqrt{3}}{3}", "0"]))
    if f == 8:
        x1, y1 = r.randint(-5, 5), r.randint(-5, 5)
        k = r.randint(-6, 6)
        kontrol(k != x1)
        # (x1,y1) ve (k, y2) doğrusunun eğimi mm → y2
        y2 = y1 + mm * (k - x1)
        return Soru(f"$A({x1}, {y1})$ ve $B({k}, t)$ noktalarından geçen doğrunun eğimi ${mm}$ olduğuna göre $t$ kaçtır?", y2, [y2 + mm, y1 + mm, y2 - 1, -y2 if y2 else 1], [f"$\\frac{{t - {isaretli(y1)}}}{{{k} - {isaretli(x1)}}} = {mm}$.", f"$t = {y2}$."], f"${y2}$")
    if f == 9:
        a1, b1, c1 = r.randint(1, 5), r.randint(1, 5), r.randint(-6, 6)
        k = r.randint(2, 4)
        c2 = r.randint(-6, 6)
        kontrol(c2 != k * c1)
        # a1 x + b1 y + c1 = 0 ve (k a1) x + t y + c2 = 0 paralel → t = k b1
        return Soru(f"${a1}x + {b1}y {'+' if c1 >= 0 else '-'} {abs(c1)} = 0$ ve ${k * a1}x + ty {'+' if c2 >= 0 else '-'} {abs(c2)} = 0$ doğruları paralel olduğuna göre $t$ kaçtır?".replace("$1x", "$x").replace(" 1y", " y"), k * b1, [b1, k * b1 + 1, -k * b1, k * a1], ["Paralel doğrularda $\\frac{a_1}{a_2} = \\frac{b_1}{b_2}$.", f"$\\frac{{{a1}}}{{{k * a1}}} = \\frac{{{b1}}}{{t}} \\Rightarrow t = {k * b1}$."], f"${k * b1}$")
    if f == 10:
        p, q, c = r.choice(UCLU[:3])
        n1 = r.randint(-9, 9)
        d = r.randint(1, 4)
        n2 = n1 + d * c
        return Soru(f"${p}x + {q}y {'+' if n1 >= 0 else '-'} {abs(n1)} = 0$ ve ${p}x + {q}y {'+' if n2 >= 0 else '-'} {abs(n2)} = 0$ paralel doğruları arasındaki uzaklık kaç birimdir?", d, [d * c, d + 1, abs(n2 - n1), F(d, 2) if d % 2 == 0 else d + 2],
                    ["Paralel doğrular arası uzaklık $\\frac{|c_1 - c_2|}{\\sqrt{a^{2} + b^{2}}}$.", f"$\\frac{{{abs(n2 - n1)}}}{{{c}}} = {d}$."], f"${d}$")
    if f == 11:
        x1, y1 = r.randint(-5, 5), r.randint(-5, 5)
        v = y1 - mm * x1
        return Soru(f"Eğimi ${mm}$ olan ve $({x1}, {y1})$ noktasından geçen doğrunun $y$ eksenini kestiği noktanın ordinatı kaçtır?", v, [y1, v + mm, y1 + mm * x1 if y1 + mm * x1 != v else v + 1, -v if v else 2], [f"$y - {isaretli(y1)} = {mm}(x - {isaretli(x1)})$; $x = 0$: $y = {v}$."], f"${v}$")
    # şekilli
    x1, y1 = r.randint(-5, 0), r.randint(-4, 4)
    x2 = r.randint(1, 5)
    y2 = r.randint(-4, 4)
    kontrol(y2 != y1)
    mm = F(y2 - y1, x2 - x1)
    n = y1 - mm * x1
    sek = ("fonksiyon", dict(egriler=[(f"{float(mm)}*x+({float(n)})", "-", None)], xlim=(-6, 6), ylim=(-6, 6), noktalar=[(x1, y1, f"({x1}, {y1})"), (x2, y2, f"({x2}, {y2})")], xtik=list(range(-6, 7)), ytik=list(range(-6, 7))))
    ver = f"Doğru $({x1}, {y1})$ ve $({x2}, {y2})$ noktalarından geçiyor."
    if f in (12, 13):
        return Soru("Şekilde verilen doğrunun eğimi kaçtır?", mm, [-mm, 1 / mm, mm + 1, F(x2 - x1, y2 - y1) * -1], [f"$m = \\frac{{{y2} - {isaretli(y1)}}}{{{x2} - {isaretli(x1)}}} = {sayi(mm)}$."], f"${sayi(mm)}$", sirali=False, sekil=sek, verilenler=ver)
    if f in (14, 15):
        return Soru("Şekilde verilen doğrunun $y$ eksenini kestiği noktanın ordinatı kaçtır?", n, [n + 1, -n if n else 1, mm, n - 1], [f"Eğim ${sayi(mm)}$; $y - {isaretli(y1)} = {sayi(mm)}(x - {isaretli(x1)})$.", f"$x = 0$ için $y = {sayi(n)}$."], f"${sayi(n)}$", sekil=sek, verilenler=ver)
    xq = r.choice([x for x in range(-6, 7) if x not in (x1, x2)])
    v = mm * xq + n
    return Soru(f"Şekilde verilen doğru üzerindeki apsisi ${xq}$ olan noktanın ordinatı kaçtır?", v, [v + 1, v - 1, -v if v else 2, mm * xq], [f"Doğru: $y = {sayi(mm)}x {'+' if n >= 0 else '-'} {sayi(abs(n))}$.", f"$y = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=ver)


@K.aile(kod="3.1", sinif=11, unite="3. Tema: Üçgenler ve Benzerlik", formlar=18, sekil=tuple(range(10, 18)), kazanim="Üçgen eşitsizliği, açı–kenar ilişkisi, benzerlik ve alan oranları")
def ucgen11(r, f):
    if f == 0:
        a, b = r.randint(2, 20), r.randint(2, 20)
        kontrol(a != b)
        en = a + b - 1
        return Soru(f"İki kenarı {a} cm ve {b} cm olan bir üçgenin üçüncü kenarının alabileceği en büyük tam sayı değeri kaçtır?", en, [a + b, en - 1, abs(a - b) + 1, max(a, b)], [f"$|{a} - {b}| < x < {a + b}$.", f"En büyük tam sayı ${en}$."], f"${en}$")
    if f == 1:
        a, b = r.randint(2, 20), r.randint(2, 20)
        kontrol(a != b)
        v = abs(a - b) + 1
        return Soru(f"İki kenarı {a} cm ve {b} cm olan bir üçgenin üçüncü kenarının alabileceği en küçük tam sayı değeri kaçtır?", v, [abs(a - b), v + 1, a + b - 1, min(a, b)], [f"$x > |{a} - {b}| = {abs(a - b)}$.", f"En küçük tam sayı ${v}$."], f"${v}$")
    if f == 2:
        a, b, c = r.randint(3, 15), r.randint(3, 15), r.randint(3, 15)
        kontrol(a + b > c and a + c > b and b + c > a)
        k = r.choice([2, 3, F(1, 2), F(3, 2)])
        v = (a + b + c) * k
        kontrol(F(v).denominator == 1)
        return Soru(f"Kenarları {a}, {b} ve {c} cm olan bir üçgene benzer ve benzerlik oranı ${sayi(F(k))}$ olan üçgenin çevresi kaç cm'dir?".replace("cm'dir", "cm olur"), F(v), [a + b + c, F(v) + 1, F(v) * 2, F(a + b + c) * F(k) ** 2],
                    ["Çevreler oranı benzerlik oranına eşittir.", f"${a + b + c} \\cdot {sayi(F(k))} = {sayi(F(v))}$."], f"${sayi(F(v))}$")
    if f == 3:
        a = r.randint(2, 20)
        dogru = kok_yaz(a * a, 3) if False else None
        A = F(a * a, 4)
        dogru = (f"{sayi(A)}\\sqrt{{3}}" if A.denominator == 1 else f"\\frac{{{A.numerator}\\sqrt{{3}}}}{{{A.denominator}}}")
        return Soru(f"Kenarı {a} cm olan eşkenar üçgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"), cozum=["Alan $\\frac{a^{2}\\sqrt{3}}{4}$.", f"${dogru}$."], sonuc=f"${dogru}$ cm²",
                    **ifade_sec(dogru, [f"{a * a}\\sqrt{{3}}", f"\\frac{{{a * a}\\sqrt{{3}}}}{{2}}", f"{a * a}", f"\\frac{{{a * a}}}{{4}}", f"{a}\\sqrt{{3}}"]))
    if f == 4:
        a, b, c = r.randint(5, 15), r.randint(5, 15), r.randint(5, 15)
        kontrol(a + b > c and a + c > b and b + c > a and a != b)
        # kenarortay uzunluğu karesi: ma^2 = (2b^2 + 2c^2 - a^2)/4
        v = F(2 * b * b + 2 * c * c - a * a, 4)
        return Soru(f"Kenarları $a = {a}$, $b = {b}$, $c = {c}$ olan üçgende $a$ kenarına ait kenarortayın uzunluğunun karesi kaçtır?", v, [F(b * b + c * c - a * a, 2), v + 1, F(2 * b * b + 2 * c * c - a * a, 2), F(a * a, 4)],
                    ["Kenarortay bağıntısı: $V_a^{2} = \\frac{2b^{2} + 2c^{2} - a^{2}}{4}$.", f"$\\frac{{{2 * b * b} + {2 * c * c} - {a * a}}}{{4}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        b, c = r.randint(3, 15), r.randint(3, 15)
        kontrol(b != c)
        S = r.randint(2, 20) * (b + c)
        v = F(S * b, b + c)
        return Soru(f"$ABC$ üçgeninde $[AD]$ açıortaydır, $|AB| = {b}$ ve $|AC| = {c}$'dir. $A(ABC) = {S}$ ise $A(ABD)$ kaçtır?".replace(f"{c}$'dir", f"{c}$"), v, [S - v, F(S, 2), v + 1, F(S * c, b + c) if F(S * c, b + c) != v else v + 2],
                    ["Açıortay, alanları komşu kenarlarla orantılı böler: $\\frac{A(ABD)}{A(ADC)} = \\frac{|AB|}{|AC|}$.", f"$A(ABD) = {S} \\cdot \\frac{{{b}}}{{{b + c}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 6:
        S = r.randint(3, 20) * 6
        v = F(S, 6)
        return Soru(f"Alanı {S} birimkare olan bir üçgende kenarortaylar çizildiğinde oluşan 6 küçük üçgenden birinin alanı kaç birimkaredir?", v, [F(S, 3), F(S, 2), v + 1, F(S, 4)], ["Kenarortaylar üçgeni alanları eşit 6 üçgene ayırır.", f"$\\frac{{{S}}}{{6}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 7:
        S = r.randint(3, 20) * 3
        v = F(S, 3)
        return Soru(f"Alanı {S} birimkare olan $ABC$ üçgeninin ağırlık merkezi $G$ olduğuna göre $A(GBC)$ kaçtır?", v, [F(S, 6), F(S, 2), v + 1, F(2 * S, 3)], ["Ağırlık merkezi ile bir kenarın oluşturduğu üçgenin alanı tümün üçte biridir.", f"$\\frac{{{S}}}{{3}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 8:
        a1, a2 = r.randint(20, 80), r.randint(20, 80)
        a3 = 180 - a1 - a2
        kontrol(a3 > 10 and len({a1, a2, a3}) == 3)
        en = max(a1, a2, a3)
        tur = "dar açılı" if en < 90 else ("dik" if en == 90 else "geniş açılı")
        return Soru(f"İki açısı ${a1}°$ ve ${a2}°$ olan bir üçgen açılarına göre hangi türdendir?", cozum=[f"Üçüncü açı ${a3}°$.", f"En büyük açı ${en}°$: üçgen {tur}dır.".replace("dikdır", "diktir")], sonuc=tur.capitalize(), dogru=tur.capitalize(),
                    secenekler=["Dar açılı", "Dik", "Geniş açılı", "Eşkenar", "İkizkenar dik"], bicim=lambda t: t, sirali=False)
    if f == 9:
        k = r.choice([2, 3, 4])
        S = r.randint(2, 20)
        v = S * k * k
        return Soru(f"Benzerlik oranı {k} olan iki üçgenden küçüğünün alanı {S} birimkare ise büyüğünün alanı kaç birimkaredir?", v, [S * k, S + k, v + 1, S * k ** 3], ["Alanlar oranı benzerlik oranının karesi.", f"${S} \\cdot {k * k} = {v}$."], f"${v}$")
    # şekilli
    kos = [(0, 0), (6.4, 0), (r.uniform(1.5, 4.5), r.uniform(2.8, 4.0))]
    if f in (10, 11):
        bd, dc = r.randint(1, 9), r.randint(1, 9)
        S = (bd + dc) * r.randint(1, 8)
        D = (6.4 * bd / (bd + dc), 0)
        sek = ("cokgen", dict(koseler=kos, kose_etiket=[(0, "B"), (1, "C"), (2, "A")], ekstra_cizgi=[(kos[2], D, "-", None)], nokta=[(D[0], -0.05, "D")]))
        v = F(S * (bd if f == 10 else dc), bd + dc)
        return Soru(f"Şekildeki $ABC$ üçgeninde $|BD| = {bd}$, $|DC| = {dc}$ ve $A(ABC) = {S}$ birimkaredir. $A({'ABD' if f == 10 else 'ADC'})$ kaçtır?", v, [S - v, F(S, 2) if F(S, 2) != v else v + 1, v + 1, v * 2],
                    ["Yükseklikleri ortak üçgenlerin alanları tabanlarıyla orantılıdır.", f"Sonuç ${sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"$|BD| = {bd}$, $|DC| = {dc}$, alan ${S}$.")
    if f in (12, 13):
        a1, a2 = r.randint(30, 80), r.randint(30, 80)
        a3 = 180 - a1 - a2
        kontrol(a3 > 15 and len({a1, a2, a3}) == 3)
        sek = ("cokgen", dict(koseler=kos, kose_etiket=[(0, "B"), (1, "C"), (2, "A")], aci_etiket=[(0, f"{a2}°"), (1, f"{a3}°"), (2, f"{a1}°")]))
        ad = {"BC": a1, "AC": a2, "AB": a3}
        if f == 12:
            en = max(ad, key=ad.get)
            return Soru("Şekildeki $ABC$ üçgeninde açı ölçüleri verilmiştir. En uzun kenar hangisidir?", cozum=["En büyük açının karşısındaki kenar en uzundur.", f"En büyük açı ${max(ad.values())}°$; karşısı $[{en}]$."], sonuc=f"$[{en}]$", dogru=f"[{en}]",
                        secenekler=[f"[{en}]"] + [f"[{k}]" for k in ad if k != en] + ["Hepsi eşit", "Belirlenemez"], bicim=lambda t: m(t) if t.startswith("[") else t, sirali=False, sekil=sek, verilenler=f"Açılar: $A = {a1}°$, $B = {a2}°$, $C = {a3}°$.")
        en = min(ad, key=ad.get)
        return Soru("Şekildeki $ABC$ üçgeninde açı ölçüleri verilmiştir. En kısa kenar hangisidir?", cozum=["En küçük açının karşısındaki kenar en kısadır.", f"En küçük açı ${min(ad.values())}°$; karşısı $[{en}]$."], sonuc=f"$[{en}]$", dogru=f"[{en}]",
                    secenekler=[f"[{en}]"] + [f"[{k}]" for k in ad if k != en] + ["Hepsi eşit", "Belirlenemez"], bicim=lambda t: m(t) if t.startswith("[") else t, sirali=False, sekil=sek, verilenler=f"Açılar: $A = {a1}°$, $B = {a2}°$, $C = {a3}°$.")
    if f in (14, 15):
        ad_, db = r.randint(1, 8), r.randint(1, 8)
        de = r.randint(2, 10)
        bc = F(de * (ad_ + db), ad_)
        t = ad_ / (ad_ + db)
        A, B, C = kos[2], kos[0], kos[1]
        D = (A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t)
        E = (A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t)
        sek = ("cokgen", dict(koseler=[A, B, C], kose_etiket=[(0, "A"), (1, "B"), (2, "C")], ekstra_cizgi=[(D, E, "-", None)], nokta=[(D[0] - 0.45, D[1], "D"), (E[0] + 0.1, E[1], "E")]))
        if f == 14:
            return Soru(f"Şekildeki $ABC$ üçgeninde $[DE] \\parallel [BC]$, $|AD| = {ad_}$, $|DB| = {db}$, $|DE| = {de}$'dir. $|BC|$ kaçtır?".replace(f"{de}$'dir", f"{de}$"), bc, [de + db, bc + 1, F(de * db, ad_), bc * 2], [f"$\\frac{{{ad_}}}{{{ad_ + db}}} = \\frac{{{de}}}{{|BC|}}$.", f"$|BC| = {sayi(bc)}$."], f"${sayi(bc)}$",
                        sekil=sek, verilenler=f"$|AD| = {ad_}$, $|DB| = {db}$, $|DE| = {de}$.")
        oran = F(ad_ * ad_, (ad_ + db) ** 2)
        return Soru(f"Şekildeki $ABC$ üçgeninde $[DE] \\parallel [BC]$, $|AD| = {ad_}$ ve $|DB| = {db}$'dir. $\\frac{{A(ADE)}}{{A(ABC)}}$ oranı kaçtır?".replace(f"{db}$'dir", f"{db}$"), oran, [F(ad_, ad_ + db), F(ad_, db), oran * 2, F(ad_ * ad_, db * db)],
                    ["Alanlar oranı benzerlik oranının karesi.", f"$\\left(\\frac{{{ad_}}}{{{ad_ + db}}}\\right)^{{2}} = {sayi(oran)}$."], f"${sayi(oran)}$", sirali=False, sekil=sek, verilenler=f"$|AD| = {ad_}$, $|DB| = {db}$.")
    taban, h = r.randint(2, 16), r.randint(2, 14)
    sek = ("cokgen", dict(koseler=kos, kose_etiket=[(0, "B"), (1, "C"), (2, "A")], kenar_etiket=[(0, 1, str(taban))], ekstra_cizgi=[(kos[2], (kos[2][0], 0), "--", str(h))]))
    v = F(taban * h, 2)
    return Soru("Şekildeki $ABC$ üçgeninde taban ve yükseklik verilmiştir. Üçgenin alanı kaçtır?", v, [taban * h, v + h, F(taban + h, 2), v * 3 if v * 3 != taban * h else v + 1], [f"$\\frac{{{taban} \\cdot {h}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"Taban ${taban}$, yükseklik ${h}$.")


@K.aile(kod="5.1", sinif=11, unite="5. Tema: Fonksiyonlar ve Grafikler", formlar=16, sekil=tuple(range(10, 16)), kazanim="Fonksiyon kavramı, ikinci dereceden fonksiyonlar ve grafik yorumu")
def ikinci_fonk(r, f):
    a = r.choice([1, -1, 2, -2])
    h, k = r.randint(-4, 4), r.randint(-6, 6)
    b, c = -2 * a * h, a * h * h + k
    if f == 0:
        tur = "en küçük" if a > 0 else "en büyük"
        return Soru(f"$f(x) = {polinom([a, b, c])}$ fonksiyonunun {tur} değeri kaçtır?", k, [h, c, k + a, -k if k else 1], [f"Tepe noktası $({h}, {k})$.", f"{tur.capitalize()} değer ${k}$."], f"${k}$")
    if f == 1:
        dogru = f"[{k}, \\infty)" if a > 0 else f"(-\\infty, {k}]"
        return Soru(f"$f(x) = {polinom([a, b, c])}$ fonksiyonunun görüntü kümesi aşağıdakilerden hangisidir?", cozum=[f"Tepe noktası $({h}, {k})$; kollar {'yukarı' if a > 0 else 'aşağı'}."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"[{h}, \\infty)", f"(-\\infty, {k}]" if a > 0 else f"[{k}, \\infty)", f"[{c}, \\infty)", "\\mathbb{R}", f"({k}, \\infty)"]))
    if f == 2:
        x0 = r.randint(-5, 5)
        v = a * x0 * x0 + b * x0 + c
        return Soru(f"$f(x) = {polinom([a, b, c])}$ olduğuna göre $f({x0}) - f(0)$ kaçtır?", v - c, [v, v + c, v - c + 1, c], [f"$f({x0}) = {v}$, $f(0) = {c}$.", f"Fark ${v - c}$."], f"${v - c}$")
    if f == 3:
        D = b * b - 4 * a * c
        say = 2 if D > 0 else (1 if D == 0 else 0)
        return Soru(f"$f(x) = {polinom([a, b, c])}$ parabolü $x$ eksenini kaç noktada keser?", say, [], [f"$\\Delta = {D}$."], f"${say}$", secenekler=[say] + [x for x in [0, 1, 2, 3, 4] if x != say][:4], bicim=lambda t: m(str(t)), sirali=False)
    if f == 4:
        x1, x2 = sorted(r.sample(range(-6, 7), 2))
        v = (x1 + x2)
        return Soru(f"$f(x) = (x {'-' if x1 >= 0 else '+'} {abs(x1)})(x {'-' if x2 >= 0 else '+'} {abs(x2)})$ parabolünün simetri ekseni $x = t$ ise $2t$ kaçtır?".replace("(x - 0)", "x").replace("(x + 0)", "x"), v, [x1 * x2, -v if v else 1, v + 1, x2 - x1],
                    ["Simetri ekseni köklerin orta noktasından geçer.", f"$t = \\frac{{{x1} + {isaretli(x2)}}}{{2}}$; $2t = {v}$."], f"${v}$")
    if f == 5:
        x0 = r.randint(-4, 4)
        v = 2 * a * x0 + b
        return Soru(f"$f(x) = {polinom([a, b, c])}$ için $f({x0} + 1) - f({x0})$ kaçtır?", a * (2 * x0 + 1) + b, [v, a + b, a * (2 * x0 + 1) + b + 1, b], [f"$f({x0 + 1}) = {a * (x0 + 1) ** 2 + b * (x0 + 1) + c}$, $f({x0}) = {a * x0 * x0 + b * x0 + c}$.", f"Fark ${a * (2 * x0 + 1) + b}$."], f"${a * (2 * x0 + 1) + b}$")
    if f == 6:
        dogru = "Yukarı" if a > 0 else "Aşağı"
        return Soru(f"$f(x) = {polinom([a, b, c])}$ parabolünün kolları hangi yöne açılır?", cozum=[f"Baş katsayı ${a}$ {'pozitif' if a > 0 else 'negatif'}."], sonuc=dogru, dogru=dogru,
                    secenekler=["Yukarı", "Aşağı", "Sağa", "Sola", "Belirlenemez"], bicim=lambda t: t, sirali=False)
    if f == 7:
        for _ in range(200):     # 23.12: doğru parabolü gerçekten iki noktada kessin (diskriminant > 0)
            mm = r.randint(-4, 4)
            n = r.randint(-6, 6)
            if (b - mm) ** 2 - 4 * a * (c - n) > 0:
                break
        else:
            raise ValueError("kesişim yok")
        # parabol ile doğru kesişim apsisleri toplamı
        bb = b - mm
        v = F(-bb, a)
        return Soru(f"$y = {polinom([a, b, c])}$ parabolü ile $y = {dg(mm, n) if mm else n}$ doğrusunun kesim noktalarının apsisleri toplamı kaçtır?", v, [F(bb, a), F(-b, a) if F(-b, a) != v else v + 1, v + 1, F(c - n, a)],
                    [f"${polinom([a, b, c])} = {dg(mm, n) if mm else n}$ → ${polinom([a, bb, c - n])} = 0$.", f"Kökler toplamı ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 8:
        v = h + k
        return Soru(f"$f(x) = {a if a not in (1, -1) else ('' if a == 1 else '-')}(x {'-' if h >= 0 else '+'} {abs(h)})^{{2}} {'+' if k >= 0 else '-'} {abs(k)}$ parabolünün tepe noktası $T(p, q)$ ise $p + q$ kaçtır?".replace("(x - 0)", "x").replace("(x + 0)", "x"), v, [h - k, -h + k, v + 1, -v if v else 2],
                    [f"Tepe noktası $({h}, {k})$.", f"$p + q = {v}$."], f"${v}$")
    if f == 9:
        x0 = r.randint(-5, 5)
        v = a * x0 * x0 + b * x0 + c
        return Soru(f"$f(x) = {polinom([a, b, c])}$ parabolü $(x_0, y_0)$ noktasından geçiyor ve $x_0 = {x0}$ ise $y_0$ kaçtır?", v, [v + 1, v - 1, -v if v else 3, c], [f"$y_0 = f({x0}) = {v}$."], f"${v}$")
    # şekilli
    sek = ("fonksiyon", dict(egriler=[f"{a}*(x-({h}))**2+({k})"], xlim=(-7, 7), ylim=(-9, 9), noktalar=[(h, k, f"T({h}, {k})"), (h + 1, a + k, f"({h + 1}, {a + k})")], xtik=list(range(-7, 8)), ytik=list(range(-9, 10))))
    ver = f"Tepe noktası $({h}, {k})$, grafik $({h + 1}, {a + k})$ noktasından geçiyor."
    if f in (10, 11):
        return Soru("Şekilde grafiği verilen $f(x) = a(x - r)^{2} + k$ parabolü için $a$ kaçtır?", a, [-a, 2 * a, a + 1, k], [f"$f({h + 1}) = a \\cdot 1 + {isaretli(k)} = {a + k} \\Rightarrow a = {a}$."], f"${a}$", sekil=sek, verilenler=ver, sirali=False,
                    secenekler=[a] + [x for x in [-a, 2 * a, a + 1, -2 * a, 3] if x != a][:4], bicim=lambda t: m(str(t)))
    if f in (12, 13):
        x0 = h + r.choice([2, -2, 3, -3])
        v = a * (x0 - h) ** 2 + k
        return Soru(f"Şekilde grafiği verilen parabol için $f({x0})$ kaçtır?", v, [v + 1, v - a, -v if v else 2, k], [f"$a = {a}$ (grafikteki noktadan).", f"$f({x0}) = {a} \\cdot {(x0 - h) ** 2} + {isaretli(k)} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)
    return Soru("Şekilde grafiği verilen parabolün tepe noktasının koordinatları toplamı kaçtır?", h + k, [h - k, k, h, h + k + 1], [f"Tepe $({h}, {k})$; toplam ${h + k}$."], f"${h + k}$", sekil=sek, verilenler=ver)


@K.aile(kod="3.2", sinif=12, unite="3. Ünite: Trigonometri", formlar=14, kazanim="Trigonometrik denklemler")
def trig_denklem(r, f):
    tablo = [(30, "\\frac{1}{2}", "sin"), (60, "\\frac{\\sqrt{3}}{2}", "sin"), (45, "\\frac{\\sqrt{2}}{2}", "sin"), (60, "\\frac{1}{2}", "cos"), (30, "\\frac{\\sqrt{3}}{2}", "cos"), (45, "\\frac{\\sqrt{2}}{2}", "cos"), (45, "1", "tan"), (60, "\\sqrt{3}", "tan"), (30, "\\frac{\\sqrt{3}}{3}", "tan")]
    aci, deg, fn = r.choice(tablo)
    if f in (0, 1, 2):
        if fn == "sin":
            koks = [aci, 180 - aci]
        elif fn == "cos":
            koks = [aci, 360 - aci]
        else:
            koks = [aci, aci + 180]
        if f == 0:
            v = sum(koks)
            return Soru(f"$[0°, 360°)$ aralığında $\\{fn} x = {deg}$ denkleminin köklerinin toplamı kaç derecedir?", v, [koks[0], v + 90, 360 - v if 360 - v != v else v + 30, 2 * koks[0]], [f"Kökler ${koks[0]}°$ ve ${koks[1]}°$.", f"Toplam ${v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
        if f == 1:
            v = min(koks)
            return Soru(f"$\\{fn} x = {deg}$ denkleminin en küçük pozitif kökü kaç derecedir?", v, [max(koks), 90 - v if 90 - v != v else v + 15, v + 30, 180 - v if 180 - v not in koks else v + 45], [f"Esas değer ${v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
        v = max(koks)
        return Soru(f"$[0°, 360°)$ aralığında $\\{fn} x = {deg}$ denkleminin en büyük kökü kaç derecedir?", v, [min(koks), v + 30 if v + 30 < 360 else v - 60, 360 - min(koks) if 360 - min(koks) not in koks else v - 30, 180 + min(koks) if 180 + min(koks) not in koks else v - 15],
                    [f"Kökler ${koks[0]}°$ ve ${koks[1]}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
    if f == 3:
        k = r.randint(2, 4)
        v = 2 * k if fn != "tan" else 2 * k
        return Soru(f"$[0°, 360°)$ aralığında $\\{fn}({k}x) = {deg}$ denkleminin kaç kökü vardır?", 2 * k, [2, k, 2 * k + 1, 4 * k], [f"$u = {k}x$, $u \\in [0°, {360 * k}°)$; her turda 2 kök.", f"${2 * k}$ kök."], f"${2 * k}$")
    if f == 4:
        c = r.randint(2, 5)
        return Soru(f"$\\sin x = {c}$ denkleminin kaç reel çözümü vardır?", 0, [1, 2, c, 4], ["$-1 \\le \\sin x \\le 1$; ${}$ bu aralıkta değil.".format(c)], "$0$", secenekler=[0, 1, 2, c, 4] if c != 4 else [0, 1, 2, 3, 4], bicim=lambda t: m(str(t)), sirali=False)
    if f == 5:
        a2 = r.randint(2, 5)
        b2 = r.randint(1, a2 - 1)
        v = F(b2, a2)
        return Soru(f"${a2}\\sin x - {b2} = 0$ denkleminde $\\sin x$ kaçtır?", v, [F(a2, b2), F(-b2, a2), v + 1, F(b2 + 1, a2)], [f"$\\sin x = \\frac{{{b2}}}{{{a2}}}$."], f"${sayi(v)}$", sirali=False)
    if f == 6:
        dogru = "x = k\\pi"
        return Soru("$\\sin x = 0$ denkleminin genel çözümü aşağıdakilerden hangisidir? ($k \\in \\mathbb{Z}$)", cozum=["Sinüs, $0$, $\\pi$, $2\\pi$, ... noktalarında sıfırdır."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, ["x = 2k\\pi", "x = \\frac{\\pi}{2} + k\\pi", "x = \\frac{k\\pi}{2}", "x = \\frac{\\pi}{2} + 2k\\pi", "x = k\\pi + \\frac{\\pi}{4}"]))
    if f == 7:
        dogru = "x = \\frac{\\pi}{2} + k\\pi"
        return Soru("$\\cos x = 0$ denkleminin genel çözümü aşağıdakilerden hangisidir? ($k \\in \\mathbb{Z}$)", cozum=["Kosinüs $\\frac{\\pi}{2}$, $\\frac{3\\pi}{2}$, ... noktalarında sıfırdır."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, ["x = k\\pi", "x = 2k\\pi", "x = \\frac{k\\pi}{2}", "x = \\frac{\\pi}{2} + 2k\\pi", "x = k\\pi + \\frac{\\pi}{4}"]))
    if f == 8:
        k = r.randint(2, 6)
        v = F(1, k)
        return Soru(f"$\\tan({k}x)$ fonksiyonunun periyodu $T\\pi$ ise $T$ kaçtır?", v, [F(2, k), F(k), F(1, 2 * k), F(k, 2)], [f"$\\frac{{\\pi}}{{{k}}}$."], f"${sayi(v)}$", sirali=False)
    if f == 9:
        aci2 = r.choice([10, 20, 25, 35, 40, 50, 70, 80])
        return Soru(f"$\\sin x = \\cos {aci2}°$ ve $0° < x < 90°$ ise $x$ kaç derecedir?", 90 - aci2, [aci2, 180 - aci2, 90 + aci2, 90 - aci2 + 10], ["$\\sin x = \\cos(90° - x)$."], f"${90 - aci2}°$", bicim=lambda t: m(f"{t}°"))
    if f == 10:
        k = r.randint(1, 3)
        return Soru(f"$2\\sin^{{2}} x = 1$ denkleminin $[0°, {360 * k}°)$ aralığında kaç kökü vardır?", 4 * k, [2 * k, 4 * k + 1, k, 8 * k], ["$\\sin x = \\pm\\frac{\\sqrt{2}}{2}$; her turda 4 kök.", f"${4 * k}$."], f"${4 * k}$")
    if f == 11:
        aci2 = r.choice([20, 30, 40, 50, 70])
        return Soru(f"$\\cos x = \\cos {aci2}°$ ve $270° < x < 360°$ ise $x$ kaç derecedir?", 360 - aci2, [aci2, 180 - aci2, 180 + aci2, 360 - aci2 + 10], ["$\\cos x = \\cos \\alpha \\Rightarrow x = \\pm\\alpha + 360°k$."], f"${360 - aci2}°$", bicim=lambda t: m(f"{t}°"))
    if f == 12:
        a2 = r.randint(1, 4)
        return Soru(f"$\\sin^{{2}} x + \\cos^{{2}} x = {a2}$ denkleminin çözüm kümesi için aşağıdakilerden hangisi doğrudur?", cozum=["$\\sin^{2} x + \\cos^{2} x = 1$ her zaman."], sonuc="Tüm reel sayılar" if a2 == 1 else "Boş küme",
                    dogru="Tüm reel sayılar" if a2 == 1 else "Boş küme", secenekler=["Tüm reel sayılar", "Boş küme", "Yalnız $x = 0$", "Yalnız $x = \\frac{\\pi}{2}$", "Sonlu sayıda çözüm"], bicim=lambda t: t, sirali=False)
    aci2 = r.choice([15, 20, 25, 35, 40])
    return Soru(f"$\\tan x = \\cot {aci2}°$ ve $0° < x < 90°$ ise $x$ kaç derecedir?", 90 - aci2, [aci2, 180 - aci2, 90 + aci2, 2 * aci2], ["$\\tan x = \\cot(90° - x)$."], f"${90 - aci2}°$", bicim=lambda t: m(f"{t}°"))


@K.aile(kod="1.3", sinif=12, unite="1. Ünite: Üstel ve Logaritmik Fonksiyonlar", formlar=16, kazanim="Üstel ve logaritmik denklem ve eşitsizlikler")
def log_ek(r, f):
    b = r.choice([2, 3, 5])
    if f == 0:
        x = r.randint(2, 30)
        return Soru(f"$\\log_{{{b}}} x = \\log_{{{b}}} {x}$ ise $x$ kaçtır?", x, [b * x, x + 1, b, x * x], ["Logaritma birebirdir."], f"${x}$", zorluk=1)
    if f == 1:
        e = r.randint(1, 4)
        k = r.randint(1, 5)
        x = F(b ** e + k, 2)
        kontrol(x.denominator == 1)
        return Soru(f"$\\log_{{{b}}} (2x - {k}) = {e}$ denkleminin çözümü kaçtır?", x, [b ** e, x + 1, F(b ** e, 2), x - k], [f"$2x - {k} = {b ** e}$.", f"$x = {sayi(x)}$."], f"${sayi(x)}$")
    if f == 2:
        e1, e2 = r.randint(1, 4), r.randint(1, 4)
        v = b ** (e1 + e2)
        return Soru(f"$\\log_{{{b}}} x = {e1} + \\log_{{{b}}} {b ** e2}$ ise $x$ kaçtır?", v, [b ** e1 + b ** e2, b ** (e1 * e2), v * b, e1 + e2], [f"$\\log_{{{b}}} x = {e1 + e2}$.", f"$x = {v}$."], f"${v}$")
    if f == 3:
        x = r.randint(2, 9)
        e = r.randint(2, 3)
        return Soru(f"$\\log_{{x}} {x ** e} = k$ ise $k$ kaçtır? ($x = {x}$)", e, [x, e + 1, x ** e, 1], [f"${x}^{{k}} = {x ** e}$."], f"${e}$")
    if f == 4:
        a = r.randint(2, 6)
        S = [t for t in range(-20, 50) if t > 0 and t < b ** a]
        v = len(S)
        return Soru(f"$\\log_{{{b}}} x < {a}$ eşitsizliğini sağlayan kaç pozitif tam sayı vardır?", v, [b ** a, v + 1, a, v - 1], [f"$0 < x < {b ** a}$.", f"${v}$ tam sayı."], f"${v}$") if b ** a < 60 else Soru(f"$\\log_{{{b}}} x = {a}$ ise $x$ kaçtır?", b ** a, [a * b, a ** b, b ** a + 1, b ** (a - 1)], [f"$x = {b}^{{{a}}}$."], f"${b ** a}$")
    if f == 5:
        x = r.randint(2, 6)
        y = r.randint(2, 6)
        v = F(x, y)
        return Soru(f"$\\log_{{{b}}} {b ** x} \\div \\log_{{{b}}} {b ** y}$ işleminin sonucu kaçtır?", v, [F(y, x), x - y, x * y, v + 1], [f"$\\frac{{{x}}}{{{y}}}$."], f"${sayi(v)}$")
    if f == 6:
        p = r.randint(2, 5)
        return Soru(f"$\\log_{{{b ** p}}} {b}$ ifadesinin değeri kaçtır?", F(1, p), [F(p), F(-1, p), F(1, p + 1), F(2, p)], [f"${b ** p} = {b}^{{{p}}}$; $\\log_{{{b}^{{{p}}}}} {b} = \\frac{{1}}{{{p}}}$."], f"${sayi(F(1, p))}$")
    if f == 7:
        k = r.randint(2, 9)
        return Soru(f"$e^{{\\ln {k}}}$ ifadesinin değeri kaçtır?", k, [1, F(1, k), k * k, k + 1], ["$e^{\\ln a} = a$."], f"${k}$", zorluk=1)
    if f == 8:
        a = r.randint(2, 4)
        x = r.randint(1, 4)
        return Soru(f"${b}^{{{a}x}} = {b ** (a * x)}$ ise $x$ kaçtır?", x, [a * x, x + 1, b ** x, a], [f"${a}x = {a * x}$."], f"${x}$")
    if f == 9:
        k = r.randint(2, 5)
        x = r.randint(2, 5)
        v = k * x
        return Soru(f"$\\log a = {x}$ olduğuna göre $\\log a^{{{k}}}$ kaçtır?", v, [x ** k, x + k, k, v + 1], [f"${k} \\cdot {x} = {v}$."], f"${v}$")
    if f == 10:
        x = r.randint(2, 5)
        return Soru(f"$\\log a = {x}$ olduğuna göre $\\log \\frac{{1}}{{a}}$ kaçtır?", -x, [x, F(1, x), -F(1, x), 0], ["$\\log \\frac{1}{a} = -\\log a$."], f"${-x}$", sirali=False, secenekler=[-x, x, F(1, x), -F(1, x), 0], bicim=lambda t: m(sayi(t)))
    if f == 11:
        x, y = r.randint(1, 5), r.randint(1, 5)
        v = x - y
        return Soru(f"$\\log a = {x}$ ve $\\log b = {y}$ ise $\\log \\frac{{a}}{{b}}$ kaçtır?", v, [x + y, F(x, y), x * y, -v if v else 1], [f"${x} - {y} = {v}$."], f"${v}$")
    if f == 12:
        n = r.randint(2, 6)
        return Soru(f"$\\log 10^{{{n}}} + \\log 0{{,}}1$ işleminin sonucu kaçtır?", n - 1, [n + 1, n, -1, 10 * n], [f"${n} + (-1) = {n - 1}$."], f"${n - 1}$")
    if f == 13:
        k = r.randint(2, 5)
        return Soru(f"$\\log_{{{b}}} {b}^{{{k}}} + \\log_{{{b}}} 1$ işleminin sonucu kaçtır?", k, [k + 1, 0, b ** k, k * b], [f"${k} + 0 = {k}$."], f"${k}$", zorluk=1)
    if f == 14:
        x = r.randint(2, 6)
        S = [t for t in range(0, 50) if t > x and t < x + b ** 2]
        return Soru(f"$\\log_{{{b}}} (x - {x}) < 2$ eşitsizliğini sağlayan kaç tam sayı vardır?", len(S), [len(S) + 1, b ** 2, len(S) - 1, x], [f"${x} < x < {x + b * b}$.", f"${len(S)}$ tam sayı."], f"${len(S)}$")
    k = r.randint(1, 3)
    return Soru(f"$\\ln e^{{{k}}} + \\ln 1$ işleminin sonucu kaçtır?", k, [k + 1, 0, F(1, k), 2 * k], [f"${k} + 0$."], f"${k}$", zorluk=1)


@K.aile(kod="5.2", sinif=12, unite="5. Ünite: Türev", formlar=16, kazanim="Türev kuralları ve uygulamaları (ek)")
def turev_ek(r, f):
    c = r.randint(2, 9)
    n = r.randint(2, 6)
    x0 = r.randint(1, 3)
    if f == 0:
        v = c * n * x0 ** (n - 1)
        return Soru(f"$f(x) = {c}x^{{{n}}}$ olduğuna göre $f'({x0})$ kaçtır?", v, [c * x0 ** n, n * x0 ** (n - 1), v + c, c * n], [f"$f'(x) = {c * n}x^{{{n - 1}}}$.", f"$f'({x0}) = {v}$."], f"${v}$")
    if f == 1:
        return Soru(f"$f(x) = {c}$ sabit fonksiyonunun türevi kaçtır?", 0, [c, 1, -c, c - 1], ["Sabitin türevi sıfırdır."], "$0$", zorluk=1)
    if f == 2:
        a, b = r.randint(1, 6), r.randint(1, 6)
        v = a * c + b
        return Soru(f"$f(x) = {a}x^{{2}} + {b}x$ olduğuna göre $f'(\\frac{{{c}}}{{2}})$ kaçtır?", v, [a * c + 2 * b, v + a, a + b, 2 * a * c + b], [f"$f'(x) = {2 * a}x + {b}$.", f"$f'(\\frac{{{c}}}{{2}}) = {a * c} + {b} = {v}$."], f"${v}$")
    if f == 3:
        k = r.randint(2, 5)
        return Soru(f"$f(x) = e^{{{k}x}} + {c}$ olduğuna göre $f'(0)$ kaçtır?", k, [k + c, 1, c, 0], [f"$f'(x) = {k}e^{{{k}x}}$.", f"$f'(0) = {k}$."], f"${k}$")
    if f == 4:
        k = r.randint(2, 6)
        return Soru(f"$f(x) = \\ln(x^{{{k}}})$ olduğuna göre $f'(1)$ kaçtır?", k, [1, F(1, k), 0, k + 1], [f"$f(x) = {k}\\ln x$, $f'(x) = \\frac{{{k}}}{{x}}$."], f"${k}$")
    if f == 5:
        a = r.randint(1, 5)
        v = 2 * a * x0
        return Soru(f"$f(x) = {a}x^{{2}}$ eğrisinin $x = {x0}$ noktasındaki teğetinin eğimi kaçtır?", v, [a * x0 * x0, a * x0, v + 1, 2 * a], [f"$f'(x) = {2 * a}x$; $f'({x0}) = {v}$."], f"${v}$")
    if f == 6:
        a = r.randint(1, 6)
        b = r.randint(1, 9)
        t = r.randint(1, 5)
        v = 2 * a
        return Soru(f"Konum fonksiyonu $s(t) = {a}t^{{2}} + {b}t$ olan hareketlinin ivmesi kaçtır?", v, [a, 2 * a * t + b, b, v + b], ["İvme, konumun ikinci türevidir.", f"$s''(t) = {v}$."], f"${v}$")
    if f == 7:
        a = r.randint(1, 4)
        b = r.randint(-6, 6)
        v = F(-b, 2 * a)
        return Soru(f"$f(x) = {a}x^{{2}} {'+' if b >= 0 else '-'} {abs(b)}x + {c}$ fonksiyonunun türevinin sıfır olduğu nokta kaçtır?".replace(" + 0x", "").replace(" - 0x", ""), v, [F(b, 2 * a), F(-b, a), v + 1, F(c, a)], [f"$f'(x) = {2 * a}x {'+' if b >= 0 else '-'} {abs(b)} = 0$."], f"${sayi(v)}$")
    if f == 8:
        a = r.randint(1, 5)
        return Soru(f"$f(x) = {a}\\sin x$ olduğuna göre $f'(0)$ kaçtır?", a, [0, -a, 1, F(1, a)], [f"$f'(x) = {a}\\cos x$; $f'(0) = {a}$."], f"${a}$")
    if f == 9:
        a = r.randint(1, 5)
        return Soru(f"$f(x) = {a}\\cos x$ olduğuna göre $f'(0)$ kaçtır?", 0, [a, -a, 1, -1], [f"$f'(x) = -{a}\\sin x$; $f'(0) = 0$."], "$0$", sirali=False, secenekler=[0, a, -a, 1, -1] if a != 1 else [0, 1, -1, 2, -2], bicim=lambda t: m(str(t)))
    if f == 10:
        p = r.randint(1, 5)
        q = r.randint(1, 5)
        v = p + q
        return Soru(f"$f(x) = {p}x + {q}x^{{2}}$ için $f'(1) - f''(1)$ kaçtır?", p + 2 * q - 2 * q, [p + 2 * q, 2 * q, p + q, p - 1], [f"$f'(1) = {p + 2 * q}$, $f''(1) = {2 * q}$."], f"${p}$")
    if f == 11:
        a = r.randint(2, 5)
        b = r.randint(1, 9)
        return Soru(f"$f(x) = ({a}x + {b})^{{2}}$ olduğuna göre $f'(0)$ kaçtır?", 2 * a * b, [a * b, 2 * b, b * b, 2 * a * b + 1], [f"$f'(x) = 2({a}x + {b}) \\cdot {a}$; $f'(0) = {2 * a * b}$."], f"${2 * a * b}$")
    if f == 12:
        k = r.randint(2, 6)
        return Soru(f"$f(x) = \\sqrt{{{k * k}x}}$ olduğuna göre $f'(1)$ kaçtır?", F(k, 2), [F(k), F(1, 2 * k), F(k * k, 2), F(k, 4)], [f"$f(x) = {k}\\sqrt{{x}}$; $f'(x) = \\frac{{{k}}}{{2\\sqrt{{x}}}}$."], f"${sayi(F(k, 2))}$")
    if f == 13:
        a = r.randint(1, 5)
        b = r.randint(1, 9)
        y0 = a * x0 * x0 + b
        egim = 2 * a * x0
        n = y0 - egim * x0
        return Soru(f"$f(x) = {a}x^{{2}} + {b}$ eğrisine $x = {x0}$ noktasında çizilen teğetin $y$ eksenini kestiği noktanın ordinatı kaçtır?", n, [y0, egim, n + 1, b], [f"Nokta $({x0}, {y0})$, eğim ${egim}$.", f"$y = {egim}x {'+' if n >= 0 else '-'} {abs(n)}$; $y$-kesen ${n}$."], f"${n}$")
    if f == 14:
        a = r.randint(1, 4)
        x1 = r.randint(1, 5)
        return Soru(f"$f(x) = x^{{3}} - {3 * x1 * x1}x + {c}$ fonksiyonunun yerel minimum noktasının apsisi kaçtır?", x1, [-x1, 0, x1 * x1, 3 * x1], [f"$f'(x) = 3x^{{2}} - {3 * x1 * x1} = 0 \\Rightarrow x = \\pm{x1}$.", f"$f'' > 0$ olan nokta $x = {x1}$."], f"${x1}$")
    a = r.randint(1, 5)
    return Soru(f"$f(x) = {a}x^{{3}}$ olduğuna göre $f''(1)$ kaçtır?", 6 * a, [3 * a, a, 6 * a + 1, 2 * a], [f"$f''(x) = {6 * a}x$."], f"${6 * a}$")


@K.aile(kod="6.2", sinif=12, unite="6. Ünite: İntegral", formlar=14, kazanim="Belirli integral ve alan (ek)")
def integral_ek(r, f):
    a = r.randint(1, 5)
    b = r.randint(1, 5)
    if f == 0:
        v = a * b
        return Soru(f"$\\int_{{0}}^{{{b}}} {a}\\,dx$ integralinin değeri kaçtır?", v, [a + b, F(a * b, 2), v + 1, b], [f"${a} \\cdot {b} = {v}$."], f"${v}$", zorluk=1)
    if f == 1:
        v = F(b ** 3, 3) * a
        return Soru(f"$\\int_{{0}}^{{{b}}} {a if a > 1 else ''}x^{{2}}\\,dx$ integralinin değeri kaçtır?", v, [a * b * b, v * 3, v + 1, F(a * b * b, 2)], [f"$\\frac{{{a}x^{{3}}}}{{3}}$ ifadesinde $x = {b}$."], f"${sayi(v)}$")
    if f == 2:
        c = r.randint(1, 4)
        v = a * c + F(b * c * c, 2)
        return Soru(f"$\\int_{{0}}^{{{c}}} ({b}x + {a})\\,dx$ integralinin değeri kaçtır?", v, [b * c + a, v + 1, F(b * c * c, 2), a * c], [f"$\\left[\\frac{{{b}x^{{2}}}}{{2}} + {a}x\\right]_{{0}}^{{{c}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        v = F(a * b * b, 2)
        return Soru(f"$y = {a if a > 1 else ''}x$ doğrusu, $x$ ekseni ve $x = {b}$ doğrusu arasında kalan alan kaç birimkaredir?", v, [a * b * b, a * b, v + 1, F(a * b, 2)], [f"$\\int_{{0}}^{{{b}}} {a}x\\,dx = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        c = r.randint(1, 6)
        return Soru(f"$\\int_{{{c}}}^{{{c}}} f(x)\\,dx$ ifadesinin değeri kaçtır?", 0, [c, 1, 2 * c, -c], ["Alt ve üst sınır eşitse integral sıfırdır."], "$0$", secenekler=[0, c, 1, 2 * c, -c] if c != 1 else [0, 1, 2, -1, 3], bicim=lambda t: m(str(t)), sirali=False)
    if f == 5:
        k = r.randint(1, 4)
        return Soru(f"$\\int_{{0}}^{{{k}}} e^{{0}}\\,dx$ integralinin değeri kaçtır?", k, [1, 0, k + 1, k * k], [f"$e^{{0}} = 1$; integral ${k}$."], f"${k}$", zorluk=1)
    if f == 6:
        v = F(b ** 4, 4) * a
        return Soru(f"$\\int_{{0}}^{{{b}}} {a if a > 1 else ''}x^{{3}}\\,dx$ integralinin değeri kaçtır?", v, [a * b ** 3, v * 4, v + 1, F(a * b ** 3, 3)], [f"$\\frac{{{a}x^{{4}}}}{{4}}$; sonuç ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 7:
        A1 = r.randint(-9, 9)
        k = r.randint(2, 5)
        return Soru(f"$\\int_{{0}}^{{{b}}} f(x)\\,dx = {A1}$ ise $\\int_{{0}}^{{{b}}} {k}f(x)\\,dx$ kaçtır?", k * A1, [A1, A1 + k, k * A1 + 1, -k * A1 if A1 else 1], [f"Sabit çarpan dışarı çıkar: ${k} \\cdot {isaretli(A1)} = {k * A1}$."], f"${k * A1}$")
    if f == 8:
        A1, A2 = r.randint(-9, 9), r.randint(-9, 9)
        return Soru(f"$\\int_{{0}}^{{{b}}} f(x)\\,dx = {A1}$ ve $\\int_{{0}}^{{{b}}} g(x)\\,dx = {A2}$ ise $\\int_{{0}}^{{{b}}} [f(x) + g(x)]\\,dx$ kaçtır?", A1 + A2, [A1 - A2, A1 * A2 if A1 * A2 != A1 + A2 else A1 + A2 + 1, A1 + A2 + 1, A2 - A1 if A2 - A1 != A1 + A2 else A1 + A2 - 1], [f"${A1} + {isaretli(A2)} = {A1 + A2}$."], f"${A1 + A2}$")
    if f == 9:
        k = r.randint(1, 4)
        v = F(2 * k ** 3, 3) if False else F(k ** 3, 6)
        return Soru(f"$y = x^{{2}}$ ve $y = {k if k > 1 else ''}x$ eğrileri arasında kalan alan kaç birimkaredir?", v, [F(k ** 3, 3), F(k ** 2, 2), v + 1, F(k ** 3, 2)], [f"Kesişim $0$ ve ${k}$; $\\int_{{0}}^{{{k}}} ({k}x - x^{{2}})\\,dx = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 10:
        c = r.randint(1, 3)
        return Soru(f"$\\int_{{1}}^{{e^{{{c}}}}} \\frac{{{a}}}{{x}}\\,dx$ integralinin değeri kaçtır?".replace("e^{1}", "e"), a * c, [c, a, a * c + 1, F(a, c)], [f"${a}\\ln x$; $x = e^{{{c}}}$ için ${a * c}$."], f"${a * c}$")
    if f == 11:
        c = r.randint(1, 5)
        return Soru(f"$\\int_{{0}}^{{\\pi}} {c if c > 1 else ''}\\sin x\\,dx$ integralinin değeri kaçtır?", 2 * c, [c, 0, -2 * c, 4 * c], [f"$[-{c}\\cos x]_{{0}}^{{\\pi}} = {2 * c}$."], f"${2 * c}$")
    if f == 12:
        hiz = r.randint(2, 20)
        t = r.randint(2, 10)
        return Soru(f"Sabit {hiz} m/s hızla giden bir aracın ilk {t} saniyede aldığı yol, $\\int_{{0}}^{{{t}}} {hiz}\\,dt$ ile hesaplanır. Kaç metredir?", hiz * t, [hiz + t, F(hiz * t, 2), hiz * t + hiz, hiz], [f"${hiz} \\cdot {t} = {hiz * t}$."], f"${hiz * t}$", zorluk=1)
    k = r.randint(2, 6)
    v = F(2 * k ** 3, 3)
    return Soru(f"$y = {k * k} - x^{{2}}$ parabolü ile $x$ ekseni arasında kalan alan kaç birimkaredir?", F(4 * k ** 3, 3), [v, F(2 * k ** 3, 1), F(4 * k ** 3, 3) + 1, k ** 3], [f"Kökler $\\pm {k}$; $\\int_{{-{k}}}^{{{k}}} ({k * k} - x^{{2}})\\,dx = {sayi(F(4 * k ** 3, 3))}$."], f"${sayi(F(4 * k ** 3, 3))}$")


@K.aile(kod="2.2", sinif=12, unite="2. Ünite: Diziler", formlar=14, kazanim="Toplam sembolü, seriler ve dizilerin uygulamaları (ek)")
def dizi_ek(r, f):
    a1 = r.randint(1, 20)
    d = r.randint(1, 6)
    n = r.randint(5, 20)
    if f == 0:
        an = a1 + (n - 1) * d
        return Soru(f"Bir aritmetik dizide $a_1 = {a1}$ ve $a_{{{n}}} = {an}$ ise ortak fark kaçtır?", d, [d + 1, F(an, n), an - a1, d * 2], [f"$\\frac{{{an} - {a1}}}{{{n - 1}}} = {d}$."], f"${d}$")
    if f == 1:
        an = a1 + (n - 1) * d
        return Soru(f"İlk terimi ${a1}$, son terimi ${an}$ olan {n} terimli aritmetik dizinin terimleri toplamı kaçtır?", n * (a1 + an) // 2 if n * (a1 + an) % 2 == 0 else F(n * (a1 + an), 2),
                    [a1 + an, n * an, F(n * (a1 + an), 2) + 1, n * a1], [f"$\\frac{{{n}({a1} + {an})}}{{2}}$."], f"${sayi(F(n * (a1 + an), 2))}$")
    if f == 2:
        q = r.choice([2, 3])
        k = r.randint(3, 7)
        return Soru(f"İlk terimi ${a1}$ ve ortak çarpanı ${q}$ olan geometrik dizide $\\frac{{a_{{{k + 1}}}}}{{a_{{{k}}}}}$ oranı kaçtır?", q, [a1, q * a1, k, q + 1], ["Ardışık terimlerin oranı ortak çarpandır."], f"${q}$", zorluk=1)
    if f == 3:
        q = r.choice([2, 3])
        k = r.randint(2, 6)
        return Soru(f"Geometrik bir dizide $a_{{{k}}} = {a1 * q ** (k - 1)}$ ve ortak çarpan ${q}$ ise $a_1$ kaçtır?", a1, [a1 * q, a1 + 1, a1 * q ** k, q], [f"$a_1 = \\frac{{{a1 * q ** (k - 1)}}}{{{q}^{{{k - 1}}}}} = {a1}$."], f"${a1}$")
    if f == 4:
        v = sum(range(1, n + 1)) * d
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} {d}k$ toplamı kaçtır?", v, [v + d, n * d, v // 2 if v % 2 == 0 else v + 1, v - d], [f"${d} \\cdot \\frac{{{n} \\cdot {n + 1}}}{{2}} = {v}$."], f"${v}$")
    if f == 5:
        v = n * (n + 1) // 2 - (a1 - 1) * a1 // 2 if a1 <= n else None
        kontrol(v is not None and a1 < n)
        return Soru(f"$\\sum_{{k={a1}}}^{{{n}}} k$ toplamı kaçtır?", v, [n * (n + 1) // 2, v + a1, v - n, v + 1], [f"$\\sum_{{1}}^{{{n}}} - \\sum_{{1}}^{{{a1 - 1}}} = {n * (n + 1) // 2} - {(a1 - 1) * a1 // 2} = {v}$."], f"${v}$")
    if f == 6:
        k = r.randint(2, 6)
        v = (n - 1) * k + 1 if False else n
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} (k + 1) - \\sum_{{k=1}}^{{{n}}} k$ farkı kaçtır?", n, [n + 1, 1, 2 * n, n - 1], ["Terim terim fark 1; toplam $n$."], f"${n}$")
    if f == 7:
        q = r.choice([2, 3, 4])
        k = r.randint(3, 8)
        return Soru(f"$1, {q}, {q * q}, \\ldots$ geometrik dizisinin {k}. terimi kaçtır?", q ** (k - 1), [q ** k, q * k, q ** (k - 1) + 1, k ** q], [f"$a_{{{k}}} = {q}^{{{k - 1}}}$."], f"${q ** (k - 1)}$")
    if f == 8:
        maas = r.randint(10, 40) * 1000
        art = r.randint(1, 5) * 500
        yil = r.randint(3, 10)
        v = maas + (yil - 1) * art
        return Soru(f"İlk yıl {maas} TL maaş alan bir çalışanın maaşı her yıl {art} TL artıyor. {yil}. yıldaki maaşı kaç TL'dir?".replace("TL'dir", "TL olur"), v, [maas + yil * art, v - art, maas * yil, v + art], [f"$a_{{{yil}}} = {maas} + {yil - 1} \\cdot {art} = {v}$."], f"${v}$ TL", bicim=lambda t: m(sayi(t)) + " TL")
    if f == 9:
        h = r.randint(2, 8) * 10
        oran = r.choice([F(1, 2), F(3, 4), F(2, 3)])
        k = r.randint(2, 4)
        v = h * oran ** k
        kontrol(v.denominator == 1)
        return Soru(f"{h} m yükseklikten bırakılan bir top her sekişte bir önceki yüksekliğin ${sayi(oran)}$ katı kadar yükseliyor. {k}. sekişte kaç m yükselir?", v, [h * oran, v * 2, h * oran * k, v + 1], [f"${h} \\cdot \\left({sayi(oran)}\\right)^{{{k}}} = {sayi(v)}$."], f"${sayi(v)}$ m", bicim=lambda t: m(sayi(t)) + " m")
    if f == 10:
        kontrol(n % 2 == 1)
        orta = a1 + (n // 2) * d
        return Soru(f"{n} terimli bir aritmetik dizinin ortanca terimi ${orta}$ ise terimleri toplamı kaçtır?", n * orta, [orta * (n - 1), n + orta, n * orta + 1, 2 * orta], ["Tek sayıda terimde toplam = terim sayısı × ortanca terim.", f"${n} \\cdot {orta} = {n * orta}$."], f"${n * orta}$")
    if f == 11:
        S1 = r.randint(1, 30)
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} a_k = {S1}$ ise $\\sum_{{k=1}}^{{{n}}} 3a_k$ kaçtır?", 3 * S1, [S1 + 3, S1, 3 * S1 + n, S1 * n], [f"$3 \\cdot {S1} = {3 * S1}$."], f"${3 * S1}$")
    if f == 12:
        q = F(1, r.choice([2, 3, 4, 5]))
        a = r.randint(1, 12)
        v = a / (1 - q)
        return Soru(f"$\\sum_{{n=0}}^{{\\infty}} {a} \\cdot \\left({sayi(q)}\\right)^{{n}}$ toplamı kaçtır?", v, [a / (1 + q), v + 1, a * q, v * 2], [f"$\\frac{{{a}}}{{1 - {sayi(q)}}} = {sayi(v)}$."], f"${sayi(v)}$")
    v = n * n
    return Soru(f"$\\sum_{{k=1}}^{{{n}}} (2k - 1)$ toplamı kaçtır?", v, [n * (n + 1), v + n, 2 * n - 1, v - 1], ["İlk $n$ tek sayının toplamı $n^{2}$.", f"${n}^{{2}} = {v}$."], f"${v}$")


@K.aile(kod="Temel", sinif=12, unite="Temel Matematik · Sayılar, veri ve geometri", formlar=14, kazanim="Üslü-köklü ifadelerde koşullar; yüzdeler; ölçü, alan, hacim ve ölçek")
def temel12(r, f):
    if f == 0:
        p = r.choice([10, 20, 25, 40, 50])
        son = r.randint(4, 40) * 10
        ilk = F(son * 100, 100 + p)
        kontrol(ilk.denominator == 1)
        return Soru(f"%{p} arttırıldığında {son} olan sayının ilk değeri kaçtır?", ilk, [son - son * p // 100, ilk + 10, F(son * (100 - p), 100), son], [f"$\\frac{{{100 + p}}}{{100}} x = {son}$.", f"$x = {sayi(ilk)}$."], f"${sayi(ilk)}$")
    if f == 1:
        p = r.choice([10, 20, 25, 40, 50])
        son = r.randint(4, 40) * 10
        ilk = F(son * 100, 100 - p)
        kontrol(ilk.denominator == 1)
        return Soru(f"%{p} azaltıldığında {son} olan sayının ilk değeri kaçtır?", ilk, [son + son * p // 100, ilk + 10, F(son * (100 + p), 100), son], [f"$\\frac{{{100 - p}}}{{100}} x = {son}$.", f"$x = {sayi(ilk)}$."], f"${sayi(ilk)}$")
    if f == 2:
        olcek = r.choice([50, 100, 200, 500])
        a, b = r.randint(2, 20), r.randint(2, 20)
        v = F(a * b * olcek * olcek, 10000)
        return Soru(f"$1 : {olcek}$ ölçekli bir planda {a} cm × {b} cm olarak gösterilen dikdörtgen biçimli odanın gerçek alanı kaç m²'dir?".replace("m²'dir", "m² olur"), v, [F(a * b * olcek, 10000), v * 10, F(a * b * olcek, 100), v + 1],
                    [f"Gerçek kenarlar: ${sayi(F(a * olcek, 100))}$ m ve ${sayi(F(b * olcek, 100))}$ m.", f"Alan ${sayi(v)}$ m²."], f"${sayi(v)}$ m²", bicim=lambda t: m(sayi(t)) + " m²")
    if f == 3:
        rr = r.randint(1, 6)
        h = r.randint(2, 12)
        v = 3 * rr * rr * h
        return Soru(f"Taban yarıçapı {rr} m, yüksekliği {h} m olan silindir biçimli bir su deposu kaç m³ su alır? ($\\pi = 3$)", v, [6 * rr * h, v + 3, rr * rr * h, 2 * v], [f"$3 \\cdot {rr * rr} \\cdot {h} = {v}$."], f"${v}$ m³", bicim=lambda t: m(sayi(t)) + " m³")
    if f == 4:
        x = r.randint(-9, 9)
        kontrol(x != 0)
        dogru = "x \\ge 0" if True else ""
        return Soru("$\\sqrt{x}$ ifadesinin bir gerçek sayı belirtmesi için $x$ hangi koşulu sağlamalıdır?", cozum=["Karekökün içi negatif olamaz."], sonuc="$x \\ge 0$", **ifade_sec("x \\ge 0", ["x > 0", "x \\le 0", "x \\ne 0", "x \\in \\mathbb{R}", "x < 0"]))
    if f == 5:
        a = r.randint(2, 9)
        n = r.choice([2, 4, 6])
        return Soru(f"$\\sqrt[{n}]{{x - {a}}}$ ifadesinin tanımlı olması için $x$'in alabileceği en küçük tam sayı değeri kaçtır?".replace("$x$'in", "$x$ için"), a, [a + 1, a - 1, 0, n], [f"Çift dereceli kökte $x - {a} \\ge 0$."], f"${a}$")
    if f == 6:
        ilk = r.randint(2, 20) * 100
        p1, p2 = r.choice([10, 20, 50]), r.choice([10, 20, 25])
        son = F(ilk * (100 + p1) * (100 - p2), 10000)
        kontrol(son.denominator == 1)
        return Soru(f"Bir ürünün fiyatı önce %{p1} artırılıp sonra %{p2} indirildiğinde {sayi(son)} TL oluyor. İlk fiyat kaç TL'dir?".replace("TL'dir", "TL olur"), ilk, [son, ilk + 100, F(son * 100, 100 + p1 - p2) if F(son * 100, 100 + p1 - p2).denominator == 1 and F(son * 100, 100 + p1 - p2) != ilk else ilk - 100, ilk * 2],
                    [f"$x \\cdot \\frac{{{100 + p1}}}{{100}} \\cdot \\frac{{{100 - p2}}}{{100}} = {sayi(son)}$.", f"$x = {ilk}$."], f"${ilk}$ TL", bicim=lambda t: m(sayi(t)) + " TL")
    if f == 7:
        a = r.randint(2, 12)
        return Soru(f"Bir kenarı {a} m olan küp biçimindeki bir havuz kaç litre su alır? (1 m³ = 1000 L)", a ** 3 * 1000, [a ** 3, a ** 2 * 1000, 6 * a * a * 1000, a ** 3 * 100], [f"${a}^{{3}} = {a ** 3}$ m³ $= {a ** 3 * 1000}$ L."], f"${a ** 3 * 1000}$")
    if f == 8:
        km = r.randint(2, 50)
        olcek = r.choice([100000, 200000, 500000])
        v = F(km * 100000, olcek)
        return Soru(f"$1 : {olcek}$ ölçekli bir haritada gerçekte {km} km olan bir yol kaç cm ile gösterilir?", v, [v * 10, F(km * 1000, olcek), v + 1, km], [f"${km}$ km $= {km * 100000}$ cm; $\\frac{{{km * 100000}}}{{{olcek}}} = {sayi(v)}$ cm."], f"${sayi(v)}$ cm", bicim=lambda t: m(sayi(t)) + " cm")
    if f == 9:
        a = r.randint(2, 9)
        b = r.randint(2, 4)
        return Soru(f"$(-{a})^{{{b}}}$ ifadesinin değeri kaçtır?", (-a) ** b, [-(a ** b) if b % 2 == 0 else a ** b, a * b, -(a * b), a ** (b - 1)], [f"Negatif tabanın {'çift' if b % 2 == 0 else 'tek'} kuvveti {'pozitif' if b % 2 == 0 else 'negatif'}tir.", f"${(-a) ** b}$."], f"${(-a) ** b}$")
    if f == 10:
        top = r.randint(20, 60)
        p = r.choice([20, 25, 40, 50, 60, 75])
        v = top * p // 100
        kontrol(top * p % 100 == 0)
        return Soru(f"{top} kişilik bir sınıfta öğrencilerin %{p} kadarı gözlüklüdür. Kaç öğrenci gözlüklüdür?", v, [top - v, p, v + 1, v * 2], [f"${top} \\cdot \\frac{{{p}}}{{100}} = {v}$."], f"${v}$", zorluk=1)
    if f == 11:
        rr = r.randint(1, 6)
        return Soru(f"Çapı {2 * rr} cm olan bir dairenin çevresi kaç cm'dir? ($\\pi = 3$)".replace("cm'dir", "cm olur"), 6 * rr, [3 * rr, 3 * rr * rr, 12 * rr, 6 * rr + 3], [f"$2 \\cdot 3 \\cdot {rr} = {6 * rr}$."], f"${6 * rr}$ cm", bicim=lambda t: m(sayi(t)) + " cm")
    if f == 12:
        a = r.randint(2, 9)
        return Soru(f"$\\frac{{{a}^{{-2}} \\cdot {a}^{{5}}}}{{{a}^{{2}}}}$ ifadesinin değeri kaçtır?", a, [a * a, 1, a ** 3, F(1, a)], [f"Üsler: $-2 + 5 - 2 = 1$."], f"${a}$")
    v_ = r.randint(2, 6)
    return Soru(f"$\\sqrt{{{v_ * v_ * 4}}} - \\sqrt{{{v_ * v_}}}$ işleminin sonucu kaçtır?", v_, [2 * v_, 3 * v_, v_ * v_, v_ + 1], [f"${2 * v_} - {v_} = {v_}$."], f"${v_}$", zorluk=1)
