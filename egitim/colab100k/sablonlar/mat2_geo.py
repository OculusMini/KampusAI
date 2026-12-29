"""Matematik II — geometri: dörtgenler, çokgenler, çember ve daire, katı cisimler, çemberin analitiği,
analitik düzlemde dönüşümler."""
import math
from fractions import Fraction as F

from .mat2 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kontrol, kok_yaz, m, sayi

U11D = "2. Tema: Geometrik Şekiller — Dörtgenler"
U11C = "6. Tema (Ek): Çember, Daire ve Katı Cisimler"
U12C = "7. Ünite: Analitik Geometri — Çember"
U12D = "4. Ünite: Dönüşümler"
UCLU = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41)]


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in dict.fromkeys(digerleri) if d != dogru], bicim=lambda x: m(x), sirali=False)


def cm(t):
    return m(sayi(t)) + " cm"


def cm2(t):
    return m(sayi(t)) + " cm²"


def cm3(t):
    return m(sayi(t)) + " cm³"


@K.aile(kod="2.1", sinif=11, unite=U11D, formlar=24, sekil=tuple(range(12, 24)), kazanim="Dörtgenler ve özel dörtgenlerin özellikleri")
def dortgen2(r, f):
    a, b = r.randint(2, 20), r.randint(2, 20)
    if f == 0:
        k = r.randint(1, 6)
        p, q, c = r.choice(UCLU)
        v = c * k
        return Soru(f"Kenarları {p * k} cm ve {q * k} cm olan dikdörtgenin köşegeni kaç cm'dir?".replace("cm'dir", "cm olur"), v, [(p + q) * k, v + 1, v - 1, v * 2], [f"$\\sqrt{{{p * k}^{{2}} + {q * k}^{{2}}}} = {v}$."], f"${v}$ cm", bicim=cm)
    if f == 1:
        dogru = kok_yaz(a, 2)
        return Soru(f"Bir kenarı {a} cm olan karenin köşegen uzunluğu kaç cm'dir?".replace("cm'dir", "cm olur"), cozum=["Karenin köşegeni $a\\sqrt{2}$."], sonuc=f"${dogru}$ cm",
                    **ifade_sec(dogru, [kok_yaz(a, 3), str(2 * a), kok_yaz(2 * a, 2), str(a), kok_yaz(a + 1, 2)]))
    if f == 2:
        e = r.randint(2, 20)
        v = F(e * e, 2)
        return Soru(f"Köşegeni {e} cm olan karenin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"), v, [e * e, F(e * e, 4), v + e, 2 * e], ["Karenin alanı köşegenin karesinin yarısıdır.", f"$\\frac{{{e}^{{2}}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$ cm²", bicim=cm2)
    if f == 3:
        ust, alt = sorted(r.sample(range(2, 30), 2))
        v = F(ust + alt, 2)
        return Soru(f"Tabanları {ust} cm ve {alt} cm olan yamuğun orta tabanı kaç cm'dir?".replace("cm'dir", "cm olur"), v, [alt - ust, F(alt - ust, 2), v + 1, alt + ust], ["Orta taban, tabanların aritmetik ortalamasıdır.", f"$\\frac{{{ust} + {alt}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$ cm", bicim=cm)
    if f == 4:
        x = r.randint(30, 150)
        kontrol(x != 90)
        v = 180 - x
        return Soru(f"Bir paralelkenarın bir iç açısı {x}° olduğuna göre bu açıya komşu iç açı kaç derecedir?", v, [x, 360 - x, 90 - x if x < 90 else x - 90, v + 10], ["Paralelkenarda komşu açılar bütünlerdir."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
    if f == 5:
        e, f_ = r.randint(2, 20), r.randint(2, 20)
        v = F(e * f_, 2)
        return Soru(f"Köşegenleri {e} cm ve {f_} cm olan ve köşegenleri birbirine dik olan deltoidin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"), v, [e * f_, v + e, F(e + f_, 2), v * 3 if v * 3 != e * f_ else v + 1],
                    ["Köşegenleri dik dörtgenlerde alan $\\frac{e \\cdot f}{2}$.", f"$\\frac{{{e} \\cdot {f_}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$ cm²", bicim=cm2)
    if f == 6:
        x, y, z = r.randint(50, 130), r.randint(50, 130), r.randint(50, 130)
        w = 360 - x - y - z
        kontrol(20 < w < 180)
        return Soru(f"Bir dörtgenin üç iç açısı {x}°, {y}° ve {z}° olduğuna göre dördüncü açı kaç derecedir?", w, [180 - w if 180 - w != w else w + 10, w + 10, w - 10, 360 - x], ["Dörtgenin iç açıları toplamı $360°$.", f"$360 - {x} - {y} - {z} = {w}$."], f"${w}°$", bicim=lambda t: m(f"{t}°"))
    if f == 7:
        s = r.randint(1, 10)
        dogru = kok_yaz(3 * s * s // 2 if (3 * s * s) % 2 == 0 else 3 * s * s, 3) if False else None
        # düzgün altıgen alanı = 6 * s^2 √3 / 4 = (3 s^2 /2)√3
        v = F(3 * s * s, 2)
        dogru = (f"{sayi(v)}\\sqrt{{3}}" if v.denominator == 1 else f"\\frac{{{v.numerator}\\sqrt{{3}}}}{{{v.denominator}}}")
        return Soru(f"Bir kenarı {s} cm olan düzgün altıgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"), cozum=["Düzgün altıgen 6 eşkenar üçgene ayrılır: $6 \\cdot \\frac{s^{2}\\sqrt{3}}{4}$.", f"Sonuç: ${dogru}$."], sonuc=f"${dogru}$ cm²",
                    **ifade_sec(dogru, [f"{6 * s * s}\\sqrt{{3}}", f"{3 * s * s}\\sqrt{{3}}", f"{6 * s * s}", f"\\frac{{{s * s}\\sqrt{{3}}}}{{4}}", f"{s * s}\\sqrt{{3}}"]))
    if f == 8:
        a2 = r.randint(2, 20)
        v = F(a2 * a2, 2)
        return Soru(f"Kenarı {a2} cm olan bir karenin bir köşesi ile karşı kenarın orta noktası ve komşu köşe birleştirilerek oluşturulan üçgenin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur") if False else
                    f"Kenarı {a2} cm olan $ABCD$ karesinde $E$, $[CD]$ kenarı üzerinde bir noktadır. $ABE$ üçgeninin alanı kaç cm²'dir?".replace("cm²'dir", "cm² olur"), v,
                    [a2 * a2, F(a2 * a2, 4), v + a2, 2 * a2], ["Üçgenin tabanı $[AB]$, yüksekliği karenin kenarıdır (E nerede olursa olsun).", f"$\\frac{{{a2} \\cdot {a2}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$ cm²", bicim=cm2)
    if f == 9:
        a2, b2 = r.randint(2, 20), r.randint(2, 20)
        kontrol(a2 != b2)
        v = 2 * (a2 + b2)
        return Soru(f"Kenarları {a2} cm ve {b2} cm olan bir paralelkenarın çevresi kaç cm'dir?".replace("cm'dir", "cm olur"), v, [a2 * b2, a2 + b2, v + 2, 4 * max(a2, b2)], [f"Çevre $2(a + b) = 2({a2} + {b2}) = {v}$."], f"${v}$ cm", bicim=cm, zorluk=1)
    if f == 10:
        x = r.randint(20, 80)
        v = 90 - x
        return Soru(f"Bir eşkenar dörtgende bir köşegen, bir kenarla {x}° açı yapıyor. Diğer köşegenin aynı kenarla yaptığı açı kaç derecedir?", v, [x, 180 - x, 2 * x if 2 * x != v else v + 5, v + 10],
                    ["Eşkenar dörtgenin köşegenleri birbirine diktir; köşegenlerle kenar dik üçgen oluşturur.", f"$90 - {x} = {v}$."], f"${v}°$", bicim=lambda t: m(f"{t}°"))
    if f == 11:
        a2, b2 = r.randint(3, 20), r.randint(3, 20)
        h = r.randint(2, 12)
        v = a2 * h
        return Soru(f"Bir paralelkenarın alanı {v} cm² ve bir kenarı {a2} cm'dir. Bu kenara ait yükseklik kaç cm'dir?".replace(f"{a2} cm'dir", f"{a2} cm olarak verilmiştir").replace("cm'dir", "cm olur"), h,
                    [F(v, 2 * a2) if F(v, 2 * a2) != h else h + 1, h + 1, a2, h * 2], [f"Alan = taban × yükseklik: ${v} = {a2} \\cdot h$.", f"$h = {h}$."], f"${h}$ cm", bicim=cm)
    # şekilli
    if f in (12, 13):
        p, q, c = r.choice(UCLU[:4])
        k = r.randint(1, 3)
        p, q, c = p * k, q * k, c * k
        sek = ("cokgen", dict(koseler=[(0, 0), (6, 0), (6, 6 * q / p if q / p < 0.8 else 4.2), (0, 6 * q / p if q / p < 0.8 else 4.2)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")],
                              kenar_etiket=[(0, 1, str(p)), (1, 2, str(q))], ekstra_cizgi=[((0, 0), (6, 6 * q / p if q / p < 0.8 else 4.2), "--", None)]))
        if f == 12:
            return Soru("Şekildeki $ABCD$ dikdörtgeninde kenar uzunlukları verilmiştir. $|AC|$ köşegeni kaç birimdir?", c, [p + q, c + 1, c - 1, c * 2], [f"$|AC| = \\sqrt{{{p}^{{2}} + {q}^{{2}}}} = {c}$."], f"${c}$", sekil=sek, verilenler=f"$|AB| = {p}$, $|BC| = {q}$.")
        v = F(p * q, 2)
        return Soru("Şekildeki $ABCD$ dikdörtgeninde kenar uzunlukları verilmiştir. $ABC$ üçgeninin alanı kaç birimkaredir?", v, [p * q, v + p, F(p * q, 4), p + q], ["Köşegen dikdörtgeni iki eş üçgene ayırır.", f"$\\frac{{{p} \\cdot {q}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"$|AB| = {p}$, $|BC| = {q}$.")
    if f in (14, 15):
        ust, alt = sorted(r.sample(range(2, 16), 2))
        h = r.randint(2, 10)
        sek = ("cokgen", dict(koseler=[(0, 0), (6.4, 0), (4.6, 3.0), (1.6, 3.0)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")], kenar_etiket=[(0, 1, str(alt)), (2, 3, str(ust))],
                              ekstra_cizgi=[((1.6, 3.0), (1.6, 0), "--", str(h))]))
        if f == 14:
            v = F((ust + alt) * h, 2)
            return Soru("Şekildeki $ABCD$ yamuğunda $[DC] \\parallel [AB]$; taban uzunlukları ve yükseklik verilmiştir. Yamuğun alanı kaç birimkaredir?", v, [(ust + alt) * h, alt * h, v + h, ust * h],
                        ["Alan $= \\frac{(a + c)h}{2}$.", f"$\\frac{{({ust} + {alt}) \\cdot {h}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"Tabanlar ${ust}$ ve ${alt}$, yükseklik ${h}$.")
        v = F(ust + alt, 2)
        return Soru("Şekildeki $ABCD$ yamuğunda $[DC] \\parallel [AB]$. Yamuğun orta tabanı kaç birimdir?", v, [alt - ust, F(alt - ust, 2), v + 1, alt + ust], ["Orta taban $\\frac{a + c}{2}$.", f"${sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"Tabanlar ${ust}$ ve ${alt}$.")
    if f in (16, 17):
        e, f_ = r.randint(2, 12) * 2, r.randint(2, 12) * 2
        sek = ("cokgen", dict(koseler=[(0, 2), (3, 0), (6, 2), (3, 4)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")], ekstra_cizgi=[((0, 2), (6, 2), "--", str(e)), ((3, 0), (3, 4), "--", str(f_))]))
        if f == 16:
            v = e * f_ // 2
            return Soru("Şekildeki $ABCD$ eşkenar dörtgeninde köşegen uzunlukları verilmiştir. Alanı kaç birimkaredir?", v, [e * f_, v + e, e + f_, v // 2 if v % 2 == 0 else v + 1], [f"$\\frac{{{e} \\cdot {f_}}}{{2}} = {v}$."], f"${v}$", sekil=sek, verilenler=f"Köşegenler ${e}$ ve ${f_}$.")
        kenar2 = (e // 2) ** 2 + (f_ // 2) ** 2
        ks = math.isqrt(kenar2)
        kontrol(ks * ks == kenar2)
        return Soru("Şekildeki $ABCD$ eşkenar dörtgeninde köşegen uzunlukları verilmiştir. Çevresi kaç birimdir?", 4 * ks, [ks, 2 * ks, e + f_, 4 * ks + 4], [f"Kenar $\\sqrt{{{e // 2}^{{2}} + {f_ // 2}^{{2}}}} = {ks}$.", f"Çevre $4 \\cdot {ks} = {4 * ks}$."], f"${4 * ks}$", sekil=sek, verilenler=f"Köşegenler ${e}$ ve ${f_}$.")
    if f in (18, 19):
        x = r.randint(40, 140)
        kontrol(x != 90)
        sek = ("cokgen", dict(koseler=[(0, 0), (5, 0), (6.4, 3.0), (1.4, 3.0)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")], aci_etiket=[(0, f"{x}°" if x < 90 else ""), (1, f"{180 - x}°" if x < 90 else "")]))
        sek = ("cokgen", dict(koseler=[(0, 0), (5, 0), (6.4, 3.0), (1.4, 3.0)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")], aci_etiket=[(0, f"{x}°")]))
        if f == 18:
            v = 180 - x
            return Soru("Şekildeki $ABCD$ paralelkenarında $A$ açısının ölçüsü verilmiştir. $m(\\hat{B})$ kaç derecedir?", v, [x, 360 - 2 * x if 360 - 2 * x not in (x, v) else v + 10, 90, v + 10], ["Komşu açılar bütünlerdir."], f"${v}°$", bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"$m(\\hat{{A}}) = {x}°$.")
        v = x
        return Soru("Şekildeki $ABCD$ paralelkenarında $A$ açısının ölçüsü verilmiştir. $m(\\hat{C})$ kaç derecedir?", v, [180 - x, 90, v + 10, v - 10], ["Paralelkenarda karşılıklı açılar eşittir."], f"${v}°$", bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"$m(\\hat{{A}}) = {x}°$.")
    if f in (20, 21):
        a2 = r.randint(3, 14)
        b2 = r.randint(3, 14)
        x = r.randint(1, min(a2, b2) - 1)
        sek = ("cokgen", dict(koseler=[(0, 0), (6, 0), (6, 4), (0, 4)], kose_etiket=[(0, "A"), (1, "B"), (2, "C"), (3, "D")], kenar_etiket=[(2, 3, str(a2)), (1, 2, str(b2))],
                              ekstra_cizgi=[((0, 4), (6 * x / a2, 0), "-", None), ((6 * x / a2, 0), (6, 4), "-", None)], nokta=[(6 * x / a2, -0.05, "E")]))
        if f == 20:
            v = F(a2 * b2, 2)
            return Soru("Şekildeki $ABCD$ dikdörtgeninde $E$ noktası $[AB]$ üzerindedir. $DEC$ üçgeninin alanı kaç birimkaredir?", v, [a2 * b2, F(a2 * b2, 4), v + x, v - x], ["$DEC$ üçgeninin tabanı $|DC| = |AB|$, yüksekliği $|BC|$'dir.".replace("$|BC|$'dir", "$|BC|$ kadardır"), f"$\\frac{{{a2} \\cdot {b2}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"$|DC| = {a2}$, $|BC| = {b2}$.")
        v = F(a2 * b2, 2)
        return Soru("Şekildeki $ABCD$ dikdörtgeninde $E$ noktası $[AB]$ üzerindedir. $AED$ ve $EBC$ üçgenlerinin alanları toplamı kaç birimkaredir?", v, [a2 * b2, F(a2 * b2, 4), v + x, v - x if v > x else v + 2 * x],
                    ["İki üçgenin alanları toplamı, dikdörtgenden $DEC$ üçgeni çıkarılınca kalan kısımdır.", f"$A(DEC) = \\frac{{{a2 * b2}}}{{2}}$; kalan ${sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=f"$|DC| = {a2}$, $|BC| = {b2}$.")
    n = r.choice([5, 6, 8, 9, 10, 12])
    sek = ("cokgen", dict(koseler=[(math.cos(2 * math.pi * i / n + math.pi / 2) * 3, math.sin(2 * math.pi * i / n + math.pi / 2) * 3) for i in range(n)]))
    if f == 22:
        v = (n - 2) * 180 // n
        kontrol((n - 2) * 180 % n == 0)
        return Soru(f"Şekildeki düzgün çokgenin bir iç açısı kaç derecedir?", v, [360 // n, v + 10, v - 10, (n - 2) * 180], [f"Çokgen {n} kenarlıdır.", f"İç açı: $\\frac{{({n} - 2) \\cdot 180°}}{{{n}}} = {v}°$."], f"${v}°$", bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"{n} kenarlı düzgün çokgen.")
    v = n * (n - 3) // 2
    return Soru("Şekildeki düzgün çokgenin köşegen sayısı kaçtır?", v, [n * (n - 1) // 2, v + n, n, v - 1], [f"Çokgen {n} kenarlı: $\\frac{{{n}({n} - 3)}}{{2}} = {v}$."], f"${v}$", sekil=sek, verilenler=f"{n} kenarlı düzgün çokgen.")


@K.aile(kod="MAT.11.E1", sinif=11, unite=U11C, formlar=18, sekil=tuple(range(10, 18)), kazanim="Çemberde teğet, daire alanı, yay uzunluğu ve daire dilimi")
def cember2(r, f):
    rr = r.randint(1, 12)
    if f == 0:
        R1, R2 = sorted(r.sample(range(1, 12), 2))
        v = 3 * (R2 * R2 - R1 * R1)
        return Soru(f"Yarıçapları {R1} cm ve {R2} cm olan iç içe iki çemberin arasında kalan halkanın alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [3 * (R2 - R1) ** 2, 3 * R2 * R2, v + 3, 6 * (R2 - R1)],
                    ["Halka alanı $\\pi(R^{2} - r^{2})$.", f"$3({R2 * R2} - {R1 * R1}) = {v}$."], f"${v}$ cm²", bicim=cm2)
    if f == 1:
        d = r.randint(2, 20)
        v = d
        return Soru(f"Bir çembere dışındaki bir $P$ noktasından çizilen iki teğetten birinin uzunluğu {d} cm olduğuna göre diğer teğetin uzunluğu kaç cm'dir?".replace("cm'dir", "cm olur"), d, [2 * d, F(d, 2), d + 1, d - 1], ["Bir noktadan çembere çizilen teğet parçalarının uzunlukları eşittir."], f"${d}$ cm", bicim=cm, zorluk=1)
    if f == 2:
        aci = r.choice([30, 45, 60, 90, 120, 135, 150, 180, 240, 270])
        v = F(2 * 3 * rr * aci, 360)
        kontrol(v.denominator == 1)
        return Soru(f"Yarıçapı {rr} cm olan çemberde {aci}°'lik merkez açının gördüğü yayın uzunluğu kaç cm'dir? ($\\pi = 3$)".replace("cm'dir", "cm olur"), v, [F(3 * rr * rr * aci, 360) if F(3 * rr * rr * aci, 360) != v else v + 1, v * 2, v + 3, 6 * rr],
                    ["Yay uzunluğu $2\\pi r \\cdot \\frac{\\alpha}{360}$.", f"$2 \\cdot 3 \\cdot {rr} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$."], f"${sayi(v)}$ cm", bicim=cm)
    if f == 3:
        aci = r.choice([30, 45, 60, 90, 120, 150, 180, 240, 270])
        v = F(3 * rr * rr * aci, 360)
        kontrol(v.denominator == 1)
        return Soru(f"Yarıçapı {rr} cm olan dairede merkez açısı {aci}° olan daire diliminin alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [F(6 * rr * aci, 360) if F(6 * rr * aci, 360) != v else v + 1, v * 2, 3 * rr * rr, v + 3],
                    ["Dilim alanı $\\pi r^{2} \\cdot \\frac{\\alpha}{360}$.", f"$3 \\cdot {rr}^{{2}} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$."], f"${sayi(v)}$ cm²", bicim=cm2)
    if f == 4:
        C = r.randint(2, 30) * 6
        v = C // 6
        return Soru(f"Çevresi {C} cm olan bir çemberin yarıçapı kaç cm'dir? ($\\pi = 3$)".replace("cm'dir", "cm olur"), v, [C // 3, C // 2, v + 1, v * 2], [f"$2 \\cdot 3 \\cdot r = {C} \\Rightarrow r = {v}$."], f"${v}$ cm", bicim=cm)
    if f == 5:
        A = 3 * rr * rr
        return Soru(f"Alanı {A} cm² olan bir dairenin yarıçapı kaç cm'dir? ($\\pi = 3$)".replace("cm'dir", "cm olur"), rr, [rr * 2, rr + 1, A // 3, rr * rr], [f"$3r^{{2}} = {A} \\Rightarrow r^{{2}} = {rr * rr} \\Rightarrow r = {rr}$."], f"${rr}$ cm", bicim=cm)
    if f == 6:
        a2 = r.randint(1, 10) * 2
        v = F(3 * a2 * a2, 4)
        return Soru(f"Bir kenarı {a2} cm olan karenin içine teğet çizilen dairenin alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [3 * a2 * a2, F(3 * a2 * a2, 2), v + 3, a2 * a2], [f"Dairenin çapı karenin kenarına eşit: $r = {a2 // 2}$.", f"Alan $3 \\cdot {(a2 // 2) ** 2} = {sayi(v)}$."], f"${sayi(v)}$ cm²", bicim=cm2)
    if f == 7:
        x = r.randint(20, 160)
        v = F(x, 2)
        return Soru(f"Bir çemberde teğet ile kiriş arasındaki açının gördüğü yay {x}° olduğuna göre bu teğet-kiriş açısı kaç derecedir?", v, [x, 180 - x, 2 * x, v + 10], ["Teğet-kiriş açısı, gördüğü yayın yarısıdır."], f"${sayi(v)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    if f == 8:
        y1, y2 = r.randint(20, 160), r.randint(20, 160)
        v = F(y1 + y2, 2)
        return Soru(f"Çember içinde kesişen iki kirişin oluşturduğu açının gördüğü yaylar {y1}° ve {y2}° olduğuna göre bu iç açı kaç derecedir?", v, [y1 + y2, F(abs(y1 - y2), 2), v + 10, 180 - v],
                    ["Çemberin içindeki açı, gördüğü yayların toplamının yarısıdır.", f"$\\frac{{{y1} + {y2}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    if f == 9:
        y1, y2 = sorted(r.sample(range(20, 200), 2))
        kontrol(y1 + y2 < 350)           # iki yay bir çemberin parçalarıdır
        v = F(y2 - y1, 2)
        return Soru(f"Çemberin dışındaki bir noktadan çizilen iki kesenin oluşturduğu açı, uzak yay {y2}° ve yakın yay {y1}° olduğuna göre kaç derecedir?", v, [y2 - y1, F(y1 + y2, 2), v + 10, y1],
                    ["Dış açı, yayların farkının yarısıdır.", f"$\\frac{{{y2} - {y1}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}°$", bicim=lambda t: m(f"{sayi(t)}°"))
    # şekilli
    if f in (10, 11):
        merkez = r.choice(range(40, 161, 2))
        sek = ("cember", dict(noktalar=[("A", 210), ("B", 210 + merkez), ("C", 210 + merkez / 2 + 180)], kirisler=[("A", "O"), ("O", "B"), ("A", "C"), ("C", "B")]))
        if f == 10:
            return Soru(f"Şekildeki $O$ merkezli çemberde $m(\\hat{{AOB}}) = {merkez}°$ olduğuna göre $m(\\hat{{ACB}})$ kaç derecedir?", merkez // 2, [merkez, 180 - merkez, merkez // 2 + 10, 90], ["Çevre açı merkez açının yarısıdır."], f"${merkez // 2}°$",
                        bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"Merkez açı ${merkez}°$.")
        return Soru(f"Şekildeki $O$ merkezli çemberde $m(\\hat{{ACB}}) = {merkez // 2}°$ olduğuna göre $AB$ yayının ölçüsü kaç derecedir?", merkez, [merkez // 2, 360 - merkez, merkez + 10, 180 - merkez // 2], ["Yayın ölçüsü, onu gören merkez açıya eşittir; çevre açının iki katıdır."], f"${merkez}°$",
                    bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"Çevre açı ${merkez // 2}°$.")
    if f in (12, 13):
        p, q, c = r.choice(UCLU[:4])
        k = r.randint(1, 2)
        R, d_, t = p * k, c * k, q * k
        sek = ("serbest", dict(ogeler=[("daire", 3, 3, 1.6, "white"), ("cizgi", (3, 3), (3.8, 4.386), "-"), ("cizgi", (3.8, 4.386), (6.2, 3), "-"), ("cizgi", (3, 3), (6.2, 3), "--"),
                                       ("metin", 2.8, 2.7, "O"), ("metin", 6.5, 2.75, "P"), ("metin", 3.2, 3.9, str(R)), ("metin", 4.7, 2.7, str(d_) if f == 12 else "?"), ("metin", 5.2, 3.95, "?" if f == 12 else str(t))],
                               xlim=(0.5, 7.5), ylim=(0.8, 5.2)))
        if f == 12:
            return Soru(f"Şekilde $O$ merkezli çembere $P$ noktasından bir teğet çizilmiştir. Yarıçap ${R}$, $|OP| = {d_}$ olduğuna göre teğet parçasının uzunluğu kaçtır?", t, [d_ - R, t + 1, d_ + R, t - 1], ["Teğet yarıçapa diktir.", f"$\\sqrt{{{d_}^{{2}} - {R}^{{2}}}} = {t}$."], f"${t}$", sekil=sek, verilenler=f"Yarıçap ${R}$, $|OP| = {d_}$.")
        return Soru(f"Şekilde $O$ merkezli çembere $P$ noktasından bir teğet çizilmiştir. Yarıçap ${R}$, teğet uzunluğu ${t}$ olduğuna göre $|OP|$ kaçtır?", d_, [R + t, d_ + 1, d_ - 1, t], ["Teğet yarıçapa diktir.", f"$\\sqrt{{{R}^{{2}} + {t}^{{2}}}} = {d_}$."], f"${d_}$", sekil=sek, verilenler=f"Yarıçap ${R}$, teğet ${t}$.")
    if f in (14, 15):
        aci = r.choice([60, 90, 120, 180, 240, 270])
        rr = r.choice([2, 4, 6])
        sek = ("cember", dict(r=2.0, noktalar=[("A", 0), ("B", aci)], kirisler=[("O", "A"), ("O", "B")], dilim=(0, aci), etiket=[(0.6, 0.25, f"{aci}°")]))
        if f == 14:
            v = F(3 * rr * rr * aci, 360)
            return Soru(f"Şekildeki $O$ merkezli ve {rr} birim yarıçaplı dairede boyalı dilimin merkez açısı ${aci}°$ olduğuna göre boyalı alan kaç birimkaredir? ($\\pi = 3$)", v, [v * 2, 3 * rr * rr, v + 3, F(6 * rr * aci, 360)], [f"$3 \\cdot {rr * rr} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$."], f"${sayi(v)}$",
                        sekil=sek, verilenler=f"Yarıçap ${rr}$, merkez açı ${aci}°$.")
        v = F(6 * rr * aci, 360)
        return Soru(f"Şekildeki $O$ merkezli ve {rr} birim yarıçaplı dairede $AB$ yayının merkez açısı ${aci}°$ olduğuna göre $AB$ yayının uzunluğu kaçtır? ($\\pi = 3$)", v, [v * 2, 6 * rr, v + 3, F(3 * rr * rr * aci, 360) if F(3 * rr * rr * aci, 360) != v else v + 1], [f"$2 \\cdot 3 \\cdot {rr} \\cdot \\frac{{{aci}}}{{360}} = {sayi(v)}$."], f"${sayi(v)}$",
                    sekil=sek, verilenler=f"Yarıçap ${rr}$, merkez açı ${aci}°$.")
    x = r.randint(20, 70)
    sek = ("cember", dict(noktalar=[("A", 180), ("B", 0), ("C", 180 - 2 * x)], kirisler=[("A", "B"), ("A", "C"), ("C", "B")], etiket=[(-1.3, 0.25, f"{x}°")]))
    if f == 16:
        return Soru(f"Şekilde $[AB]$ çaptır ve $m(\\hat{{CAB}}) = {x}°$'dir. $m(\\hat{{CBA}})$ kaç derecedir?".replace(f"{x}°$'dir", f"{x}°$"), 90 - x, [x, 90 + x, 180 - x, 90 - x + 10], ["Çapı gören çevre açı diktir.", f"$180 - 90 - {x} = {90 - x}$."], f"${90 - x}°$",
                    bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler=f"$[AB]$ çap, $m(\\hat{{CAB}}) = {x}°$.")
    return Soru(f"Şekilde $[AB]$ çaptır. $m(\\hat{{ACB}})$ kaç derecedir?", 90, [x, 180 - x, 2 * x if 2 * x != 90 else 100, 45], ["Çapı gören çevre açı $90°$."], "$90°$", bicim=lambda t: m(f"{t}°"), sekil=sek, verilenler="$[AB]$ çap.",
                secenekler=[90, 45, 60, 120, 180], sirali=False)


@K.aile(kod="MAT.11.E2", sinif=11, unite=U11C, formlar=22, sekil=tuple(range(14, 22)), kazanim="Prizmalar, piramitler, silindir, koni ve küre")
def kati(r, f):
    a, b, c = r.randint(2, 12), r.randint(2, 12), r.randint(2, 12)
    rr, h = r.randint(1, 8), r.randint(2, 15)
    if f == 0:
        v = a ** 3
        return Soru(f"Bir ayrıtı {a} cm olan küpün hacmi kaç cm³'tür?".replace("cm³'tür", "cm³"), v, [6 * a * a, 3 * a, v + a, a * a], [f"$V = a^{{3}} = {v}$."], f"${v}$ cm³", bicim=cm3, zorluk=1)
    if f == 1:
        dogru = kok_yaz(a, 3)
        return Soru(f"Bir ayrıtı {a} cm olan küpün cisim köşegeni kaç cm'dir?".replace("cm'dir", "cm olur"), cozum=["Küpün cisim köşegeni $a\\sqrt{3}$."], sonuc=f"${dogru}$ cm",
                    **ifade_sec(dogru, [kok_yaz(a, 2), str(3 * a), kok_yaz(2 * a, 3), str(a), kok_yaz(a + 1, 3)]))
    if f == 2:
        d2 = a * a + b * b + c * c
        ks = math.isqrt(d2)
        kontrol(ks * ks == d2)
        return Soru(f"Ayrıtları {a}, {b} ve {c} cm olan dikdörtgenler prizmasının cisim köşegeni kaç cm'dir?".replace("cm'dir", "cm olur"), ks, [a + b + c, ks + 1, ks - 1, ks * 2], [f"$\\sqrt{{{a}^{{2}} + {b}^{{2}} + {c}^{{2}}}} = {ks}$."], f"${ks}$ cm", bicim=cm)
    if f == 3:
        v = a * a * h // 3 if (a * a * h) % 3 == 0 else None
        kontrol(v is not None)
        return Soru(f"Taban ayrıtı {a} cm olan kare dik piramidin yüksekliği {h} cm'dir. Hacmi kaç cm³'tür?".replace(f"{h} cm'dir", f"{h} cm olarak verilmiştir").replace("cm³'tür", "cm³"), v, [a * a * h, F(a * a * h, 2), v + a, a * h], ["Piramit hacmi $\\frac{1}{3}$ taban alanı × yükseklik.", f"$\\frac{{{a * a} \\cdot {h}}}{{3}} = {v}$."], f"${v}$ cm³", bicim=cm3)
    if f == 4:
        v = 2 * 3 * rr * rr + 2 * 3 * rr * h
        return Soru(f"Taban yarıçapı {rr} cm, yüksekliği {h} cm olan dik dairesel silindirin tüm yüzey alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [2 * 3 * rr * h, 3 * rr * rr * h, v + 6, 3 * rr * rr + 6 * rr * h],
                    ["Yüzey alanı $2\\pi r^{2} + 2\\pi r h$.", f"$6 \\cdot {rr * rr} + 6 \\cdot {rr} \\cdot {h} = {v}$."], f"${v}$ cm²", bicim=cm2)
    if f == 5:
        v = 4 * rr ** 3
        return Soru(f"Yarıçapı {rr} cm olan kürenin hacmi kaç cm³'tür? ($\\pi = 3$)".replace("cm³'tür", "cm³"), v, [3 * 4 * rr * rr, 3 * rr ** 3, v * 2, v + 4], ["Küre hacmi $\\frac{4}{3}\\pi r^{3}$.", f"$\\frac{{4}}{{3}} \\cdot 3 \\cdot {rr ** 3} = {v}$."], f"${v}$ cm³", bicim=cm3)
    if f == 6:
        v = 12 * rr * rr
        return Soru(f"Yarıçapı {rr} cm olan kürenin yüzey alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [4 * rr ** 3, 3 * rr * rr, v + 12, 6 * rr * rr], ["Küre yüzey alanı $4\\pi r^{2}$.", f"$4 \\cdot 3 \\cdot {rr * rr} = {v}$."], f"${v}$ cm²", bicim=cm2)
    if f == 7:
        p, q, cc = r.choice(UCLU[:4])
        k = r.randint(1, 3)
        R, H, L = p * k, q * k, cc * k
        v = 3 * R * L
        return Soru(f"Taban yarıçapı {R} cm, yüksekliği {H} cm olan dik dairesel koninin yanal alanı kaç cm²'dir? ($\\pi = 3$)".replace("cm²'dir", "cm²"), v, [3 * R * H, 3 * R * R * H // 3, v + 3 * R * R, 6 * R * L],
                    [f"Ana doğru $\\ell = \\sqrt{{{R}^{{2}} + {H}^{{2}}}} = {L}$.", f"Yanal alan $\\pi r \\ell = 3 \\cdot {R} \\cdot {L} = {v}$."], f"${v}$ cm²", bicim=cm2)
    if f == 8:
        V1 = a * a * a
        n = r.randint(2, 5)
        v = V1 * n ** 3
        return Soru(f"Bir küpün ayrıtları {n} katına çıkarılırsa hacmi kaç katına çıkar?", n ** 3, [n, n * n, 3 * n, n ** 3 + 1], ["Hacim ayrıtın küpüyle orantılıdır.", f"${n}^{{3}} = {n ** 3}$."], f"${n ** 3}$")
    if f == 9:
        rr2 = r.randint(1, 6)
        v = 3 * rr2 * rr2 * (2 * rr2) - 4 * rr2 ** 3
        return Soru(f"Yarıçapı {rr2} cm olan bir küre, tam içine sığdığı silindirin (taban yarıçapı {rr2} cm, yüksekliği {2 * rr2} cm) içine konuyor. Silindirde boş kalan hacim kaç cm³'tür? ($\\pi = 3$)".replace("cm³'tür", "cm³"), v,
                    [3 * rr2 * rr2 * 2 * rr2, 4 * rr2 ** 3, v + 3, 2 * rr2 ** 3 * 3], [f"Silindir hacmi $3 \\cdot {rr2 * rr2} \\cdot {2 * rr2} = {6 * rr2 ** 3}$, küre $4 \\cdot {rr2 ** 3} = {4 * rr2 ** 3}$.", f"Fark ${v}$."], f"${v}$ cm³", bicim=cm3)
    if f == 10:
        v = 3 * rr * rr * h
        su = r.randint(1, 5)
        return Soru(f"Taban yarıçapı {rr} cm olan silindir biçimindeki bir kaba {3 * rr * rr * su} cm³ su konuluyor. Su yüksekliği kaç cm olur? ($\\pi = 3$)", su, [su + 1, su * 2, rr, F(su, 2) if su % 2 == 0 else su + 2],
                    [f"$3 \\cdot {rr * rr} \\cdot h = {3 * rr * rr * su} \\Rightarrow h = {su}$."], f"${su}$ cm", bicim=cm)
    if f == 11:
        v = 2 * (a * b + a * c + b * c)
        return Soru(f"Ayrıtları {a}, {b} ve {c} cm olan dikdörtgenler prizmasının yüzey alanı kaç cm²'dir?".replace("cm²'dir", "cm²"), v, [a * b * c, a * b + a * c + b * c, v + 2, 4 * (a + b + c)], ["Yüzey alanı $2(ab + ac + bc)$.", f"$2({a} \\cdot {b} + {a} \\cdot {c} + {b} \\cdot {c}) = 2 \\cdot {a * b + a * c + b * c} = {v}$."], f"${v}$ cm²", bicim=cm2)
    if f == 12:
        V = a * b * c
        return Soru(f"Hacmi {V} cm³ olan dikdörtgenler prizmasının taban ayrıtları {a} cm ve {b} cm'dir. Yüksekliği kaç cm'dir?".replace(f"{b} cm'dir", f"{b} cm olarak verilmiştir").replace("cm'dir", "cm olur"), c, [c + 1, c * 2, V // a, a + b - c if a + b - c > 0 and a + b - c != c else c + 2],
                    [f"$V = a \\cdot b \\cdot h \\Rightarrow {V} = {a} \\cdot {b} \\cdot h$.", f"$h = {c}$."], f"${c}$ cm", bicim=cm)
    if f == 13:
        k = r.randint(2, 4)
        return Soru(f"Bir kürenin yarıçapı {k} katına çıkarılırsa yüzey alanı kaç katına çıkar?", k * k, [k, k ** 3, 2 * k, k * k + 1], ["Yüzey alanı yarıçapın karesiyle orantılıdır.", f"${k}^{{2}} = {k * k}$."], f"${k * k}$")
    # şekilli
    if f in (14, 15):
        sek = ("serbest", dict(ogeler=[("poligon", [(1, 1), (5, 1), (6.5, 2.2), (2.5, 2.2)], "#dfe7f3"), ("poligon", [(1, 1), (5, 1), (5, 4), (1, 4)], "#eef3fa"), ("poligon", [(5, 1), (6.5, 2.2), (6.5, 5.2), (5, 4)], "#c9d8ee"),
                                       ("poligon", [(1, 4), (5, 4), (6.5, 5.2), (2.5, 5.2)], "#dfe7f3"), ("metin", 3, 0.6, f"{a}"), ("metin", 6.1, 1.4, f"{b}"), ("metin", 0.6, 2.5, f"{c}")], xlim=(0, 7.5), ylim=(0, 6)))
        if f == 14:
            return Soru("Şekildeki dikdörtgenler prizmasının ayrıt uzunlukları verilmiştir. Prizmanın hacmi kaç birimküptür?", a * b * c, [2 * (a * b + a * c + b * c), a * b + c, a * b * c + a, a + b + c], [f"$V = {a} \\cdot {b} \\cdot {c} = {a * b * c}$."], f"${a * b * c}$",
                        sekil=sek, verilenler=f"Ayrıtlar ${a}$, ${b}$, ${c}$.")
        v = 2 * (a * b + a * c + b * c)
        return Soru("Şekildeki dikdörtgenler prizmasının ayrıt uzunlukları verilmiştir. Prizmanın yüzey alanı kaç birimkaredir?", v, [a * b * c, v // 2, v + 2, 4 * (a + b + c)], [f"$2({a} \\cdot {b} + {a} \\cdot {c} + {b} \\cdot {c}) = {v}$."], f"${v}$",
                    sekil=sek, verilenler=f"Ayrıtlar ${a}$, ${b}$, ${c}$.")
    if f in (16, 17):
        sek = ("serbest", dict(ogeler=[("elips", 3.5, 1, 3, 0.8, "#dfe7f3"), ("dolgu", 2, 1, 3, 3.6, "#dfe7f3"), ("cizgi", (2, 1), (2, 4.6), "-"), ("cizgi", (5, 1), (5, 4.6), "-"),
                                       ("elips", 3.5, 4.6, 3, 0.8, "#eef3fa"), ("cizgi", (3.5, 4.6), (5, 4.6), "--"),
                                       ("metin", 4.2, 5.3, f"r = {rr}"), ("metin", 5.7, 2.8, f"h = {h}")], xlim=(0, 7.5), ylim=(0, 6)))
        if f == 16:
            v = 3 * rr * rr * h
            return Soru("Şekilde taban yarıçapı ve yüksekliği verilen dik dairesel silindirin hacmi kaç birimküptür? ($\\pi = 3$)", v, [6 * rr * h, v + 3, 3 * rr * h, v * 2], [f"$\\pi r^{{2}} h = 3 \\cdot {rr * rr} \\cdot {h} = {v}$."], f"${v}$", sekil=sek, verilenler=f"$r = {rr}$, $h = {h}$.")
        v = 6 * rr * h
        return Soru("Şekilde taban yarıçapı ve yüksekliği verilen dik dairesel silindirin yanal alanı kaç birimkaredir? ($\\pi = 3$)", v, [3 * rr * rr * h, v + 6 * rr * rr, 3 * rr * h, v * 2], [f"$2\\pi r h = 2 \\cdot 3 \\cdot {rr} \\cdot {h} = {v}$."], f"${v}$", sekil=sek, verilenler=f"$r = {rr}$, $h = {h}$.")
    if f in (18, 19):
        sek = ("serbest", dict(ogeler=[("poligon", [(2, 1), (5, 1), (3.5, 5)], "#dfe7f3"), ("elips", 3.5, 1, 3, 0.7, "#dfe7f3"), ("cizgi", (3.5, 5), (3.5, 1), "--"), ("cizgi", (3.5, 1), (5, 1), "--"), ("metin", 4.25, 0.35, f"r = {rr}"), ("metin", 3.9, 3.0, f"h = {h}")], xlim=(0, 7), ylim=(0, 6)))
        if f == 18:
            v = rr * rr * h
            return Soru("Şekilde taban yarıçapı ve yüksekliği verilen dik dairesel koninin hacmi kaç birimküptür? ($\\pi = 3$)", v, [3 * rr * rr * h, v + 3, F(rr * rr * h, 3), v * 2], [f"$\\frac{{1}}{{3}} \\cdot 3 \\cdot {rr * rr} \\cdot {h} = {v}$."], f"${v}$", sekil=sek, verilenler=f"$r = {rr}$, $h = {h}$.")
        p, q, cc = r.choice(UCLU[:3])
        return Soru(f"Şekildeki dik dairesel koninin taban yarıçapı ${p}$ ve yüksekliği ${q}$ birimdir. Ana doğrusunun uzunluğu kaç birimdir?", cc, [p + q, cc + 1, cc - 1, q], [f"$\\sqrt{{{p}^{{2}} + {q}^{{2}}}} = {cc}$."], f"${cc}$", sekil=("serbest", dict(ogeler=[("poligon", [(2, 1), (5, 1), (3.5, 5)], "#dfe7f3"), ("elips", 3.5, 1, 3, 0.7, "#dfe7f3"), ("cizgi", (3.5, 5), (3.5, 1), "--"), ("cizgi", (3.5, 1), (5, 1), "--"), ("metin", 4.25, 0.35, f"r = {p}"), ("metin", 3.9, 3.0, f"h = {q}")], xlim=(0, 7), ylim=(0, 6))),
                    verilenler=f"$r = {p}$, $h = {q}$.")
    sek = ("serbest", dict(ogeler=[("daire", 3.5, 3, 2, "#dfe7f3"), ("cizgi", (3.5, 3), (5.5, 3), "-"), ("metin", 4.5, 3.3, f"r = {rr}")], xlim=(0, 7), ylim=(0.5, 5.5)))
    if f == 20:
        v = 4 * rr ** 3
        return Soru("Şekilde yarıçapı verilen kürenin hacmi kaç birimküptür? ($\\pi = 3$)", v, [12 * rr * rr, 3 * rr ** 3, v + 4, v * 2], [f"$\\frac{{4}}{{3}} \\cdot 3 \\cdot {rr}^{{3}} = {v}$."], f"${v}$", sekil=sek, verilenler=f"$r = {rr}$.")
    v = 12 * rr * rr
    return Soru("Şekilde yarıçapı verilen kürenin yüzey alanı kaç birimkaredir? ($\\pi = 3$)", v, [4 * rr ** 3, 3 * rr * rr, v + 12, 6 * rr * rr], [f"$4 \\cdot 3 \\cdot {rr}^{{2}} = {v}$."], f"${v}$", sekil=sek, verilenler=f"$r = {rr}$.")


@K.aile(kod="7.1", sinif=12, unite=U12C, formlar=20, sekil=tuple(range(14, 20)), kazanim="Çemberin analitik incelemesi")
def cember_analitik(r, f):
    a, b = r.randint(-6, 6), r.randint(-6, 6)
    rr = r.randint(1, 8)
    def denk(a, b, rr):
        return f"(x {'-' if a >= 0 else '+'} {abs(a)})^{{2}} + (y {'-' if b >= 0 else '+'} {abs(b)})^{{2}} = {rr * rr}".replace("(x - 0)", "x").replace("(y - 0)", "y")
    if f == 0:
        dogru = denk(a, b, rr)
        return Soru(f"Merkezi $M({a}, {b})$ ve yarıçapı {rr} birim olan çemberin denklemi aşağıdakilerden hangisidir?", cozum=["$(x - a)^{2} + (y - b)^{2} = r^{2}$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [denk(-a, -b, rr) if (a, b) != (0, 0) else denk(1, 1, rr), denk(a, b, rr).replace(f"= {rr * rr}", f"= {rr}"), denk(b, a, rr) if a != b else denk(a + 1, b, rr), denk(a, b, rr + 1), denk(a, -b, rr) if b else denk(a, 1, rr)]))
    if f == 1:
        D, E = -2 * a, -2 * b
        Fc = a * a + b * b - rr * rr
        v = a + b
        return Soru(f"$x^{{2}} + y^{{2}} {'+' if D >= 0 else '-'} {abs(D)}x {'+' if E >= 0 else '-'} {abs(E)}y {'+' if Fc >= 0 else '-'} {abs(Fc)} = 0$ çemberinin merkezi $M(p, q)$ olduğuna göre $p + q$ kaçtır?".replace(" + 0x", "").replace(" - 0x", "").replace(" + 0y", "").replace(" - 0y", "").replace(" + 0 =", " =").replace(" - 0 =", " ="),
                    v, [-v if v else 1, D + E, v + 1, a - b if a - b != v else v - 1], ["$x^{2} + y^{2} + Dx + Ey + F = 0$ çemberinin merkezi $\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$.", f"$M({a}, {b})$; $p + q = {v}$."], f"${v}$")
    if f == 2:
        D, E = -2 * a, -2 * b
        Fc = a * a + b * b - rr * rr
        return Soru(f"$x^{{2}} + y^{{2}} {'+' if D >= 0 else '-'} {abs(D)}x {'+' if E >= 0 else '-'} {abs(E)}y {'+' if Fc >= 0 else '-'} {abs(Fc)} = 0$ çemberinin yarıçapı kaç birimdir?".replace(" + 0x", "").replace(" - 0x", "").replace(" + 0y", "").replace(" - 0y", "").replace(" + 0 =", " =").replace(" - 0 =", " ="),
                    rr, [rr * rr, rr + 1, abs(Fc) if abs(Fc) not in (rr, 0) else rr + 2, 2 * rr], ["$r = \\frac{1}{2}\\sqrt{D^{2} + E^{2} - 4F}$.", f"$r = {rr}$."], f"${rr}$")
    if f == 3:
        x0, y0 = r.randint(-9, 9), r.randint(-9, 9)
        d2 = (x0 - a) ** 2 + (y0 - b) ** 2
        durum = "çemberin içindedir" if d2 < rr * rr else ("çemberin üzerindedir" if d2 == rr * rr else "çemberin dışındadır")
        return Soru(f"$P({x0}, {y0})$ noktasının ${denk(a, b, rr)}$ çemberine göre konumu aşağıdakilerden hangisidir?",
                    cozum=[f"Merkeze uzaklığın karesi: $({x0} - {isaretli(a)})^{{2}} + ({y0} - {isaretli(b)})^{{2}} = {d2}$.", f"$r^{{2}} = {rr * rr}$; nokta {durum}."], sonuc=f"Nokta {durum}.", dogru=f"Nokta {durum}.",
                    secenekler=[f"Nokta {d}." for d in ("çemberin içindedir", "çemberin üzerindedir", "çemberin dışındadır")] + ["Nokta çemberin merkezidir.", "Nokta $x$ ekseni üzerindedir."], bicim=lambda t: t, sirali=False)
    if f == 4:
        p, q, c = r.choice(UCLU[:4])
        k = r.randint(1, 2)
        A, B, C = p, q, None
        # doğru p x + q y + c = 0, merkez (a,b) uzaklık = rr → teğet; c = -(p a + q b) ± rr * hip
        rr2 = r.randint(1, 4)
        cc = -(p * a + q * b) + rr2 * c
        return Soru(f"$M({a}, {b})$ merkezli çember ${p}x + {q}y {'+' if cc >= 0 else '-'} {abs(cc)} = 0$ doğrusuna teğet olduğuna göre çemberin yarıçapı kaç birimdir?", rr2, [rr2 + 1, rr2 * c, abs(cc), rr2 * 2],
                    ["Teğet doğrunun merkeze uzaklığı yarıçapa eşittir.", f"$r = \\frac{{|{p} \\cdot {isaretli(a)} + {q} \\cdot {isaretli(b)} {'+' if cc >= 0 else '-'} {abs(cc)}|}}{{\\sqrt{{{p * p + q * q}}}}} = \\frac{{{rr2 * c}}}{{{c}}} = {rr2}$."], f"${rr2}$")
    if f == 5:
        kontrol(b != 0)
        v = abs(b)
        return Soru(f"Merkezi $M({a}, {b})$ olan ve $x$ eksenine teğet olan çemberin yarıçapı kaç birimdir?", v, [abs(a) if abs(a) != v else v + 1, v + 1, v * 2, abs(a) + abs(b)], ["$x$ eksenine teğet çemberin yarıçapı, merkezin ordinatının mutlak değeridir."], f"${v}$")
    if f == 6:
        p, q, c = r.choice(UCLU[:4])
        k = r.randint(1, 2)
        d = p * k
        R = c * k
        kir = 2 * q * k
        return Soru(f"Yarıçapı {R} birim olan bir çemberde merkeze uzaklığı {d} birim olan kirişin uzunluğu kaç birimdir?", kir, [q * k, kir + 2, R + d, 2 * R], [f"Yarım kiriş $\\sqrt{{{R}^{{2}} - {d}^{{2}}}} = {q * k}$.", f"Kiriş $= {kir}$."], f"${kir}$")
    if f == 7:
        a2, b2 = r.randint(-5, 5), r.randint(-5, 5)
        r1, r2 = r.randint(1, 6), r.randint(1, 6)
        d2 = (a - a2) ** 2 + (b - b2) ** 2
        d = math.sqrt(d2)
        if d > r1 + r2:
            durum = "Ayrıktır (dışta)"
        elif abs(d - (r1 + r2)) < 1e-9:
            durum = "Dıştan teğettir"
        elif abs(d - abs(r1 - r2)) < 1e-9 and d > 0:
            durum = "İçten teğettir"
        elif d < abs(r1 - r2):
            durum = "Biri diğerinin içindedir"
        else:
            durum = "İki noktada kesişir"
        kontrol(d2 > 0)
        return Soru(f"${denk(a, b, r1)}$ ve ${denk(a2, b2, r2)}$ çemberlerinin birbirine göre durumu aşağıdakilerden hangisidir?",
                    cozum=[f"Merkezler arası uzaklık $\\sqrt{{{d2}}}$; yarıçaplar ${r1}$ ve ${r2}$.", f"Karşılaştırmaya göre: {durum.lower()}."], sonuc=durum, dogru=durum,
                    secenekler=[durum] + [x for x in ["Ayrıktır (dışta)", "Dıştan teğettir", "İçten teğettir", "Biri diğerinin içindedir", "İki noktada kesişir"] if x != durum], bicim=lambda t: t, sirali=False)
    if f == 8:
        v = 3 * rr * rr
        return Soru(f"${denk(a, b, rr)}$ çemberinin sınırladığı dairenin alanı kaç birimkaredir? ($\\pi = 3$)", v, [6 * rr, v + 3, rr * rr, 3 * rr], [f"$r = {rr}$; alan $3 \\cdot {rr * rr} = {v}$."], f"${v}$")
    if f == 9:
        x0 = a + rr
        return Soru(f"${denk(a, b, rr)}$ çemberi üzerinde apsisi en büyük olan noktanın apsisi kaçtır?", x0, [a, a - rr, x0 + 1, b + rr if b + rr != x0 else x0 - 1], [f"Merkez $({a}, {b})$, yarıçap ${rr}$.", f"En sağdaki nokta $({x0}, {b})$."], f"${x0}$")
    if f == 10:
        x0 = r.randint(-8, 8)
        kontrol(abs(x0 - a) <= rr)
        kare = rr * rr - (x0 - a) ** 2
        ks = math.isqrt(kare)
        kontrol(ks * ks == kare and ks > 0)
        v = 2 * ks
        return Soru(f"${denk(a, b, rr)}$ çemberinin $x = {x0}$ doğrusu ile kesişme noktaları arasındaki uzaklık kaç birimdir?", v, [ks, v + 2, 2 * rr, v - 2 if v > 2 else v + 4],
                    [f"$x = {x0}$ yerine yaz: $(y - {isaretli(b)})^{{2}} = {kare}$.", f"$y = {b} \\pm {ks}$; uzaklık ${v}$."], f"${v}$")
    if f == 11:
        v = 2 * rr
        return Soru(f"${denk(a, b, rr)}$ çemberinin çapı kaç birimdir?", v, [rr, rr * rr, v + 1, 4 * rr], [f"$r^{{2}} = {rr * rr} \\Rightarrow r = {rr}$; çap ${v}$."], f"${v}$", zorluk=1)
    if f == 12:
        kontrol(a != 0 and b != 0 and abs(a) == abs(b))
        return Soru(f"Merkezi $M({a}, {b})$ olan ve her iki eksene de teğet olan çemberin yarıçapı kaç birimdir?", abs(a), [abs(a) * 2, abs(a) + 1, a * a, 1], ["Her iki eksene teğet çemberde $r = |a| = |b|$."], f"${abs(a)}$")
    if f == 13:
        p2 = r.randint(-5, 5)
        q2 = r.randint(-5, 5)
        d2 = (p2 - a) ** 2 + (q2 - b) ** 2
        ks = math.isqrt(d2)
        kontrol(ks * ks == d2 and ks > 0)
        return Soru(f"Merkezi $M({a}, {b})$ olan ve $P({p2}, {q2})$ noktasından geçen çemberin yarıçapı kaç birimdir?", ks, [d2, ks + 1, ks - 1 if ks > 1 else ks + 2, abs(p2 - a) + abs(q2 - b) if abs(p2 - a) + abs(q2 - b) != ks else ks + 3],
                    [f"$r = |MP| = \\sqrt{{{d2}}} = {ks}$."], f"${ks}$")
    # şekilli
    sek = ("fonksiyon", dict(egriler=[([a + rr * math.cos(t / 50 * math.pi) for t in range(101)], [b + rr * math.sin(t / 50 * math.pi) for t in range(101)], "-")],
                              xlim=(a - rr - 2, a + rr + 2), ylim=(b - rr - 2, b + rr + 2), noktalar=[(a, b, f"M({a}, {b})")], xtik=list(range(a - rr - 1, a + rr + 2)), ytik=list(range(b - rr - 1, b + rr + 2)), esit=True))
    kontrol(rr <= 6)
    ver = f"Merkez $({a}, {b})$, yarıçap ${rr}$ (grafikten)."
    if f in (14, 15):
        dogru = denk(a, b, rr)
        return Soru("Şekilde grafiği verilen çemberin denklemi aşağıdakilerden hangisidir?", cozum=[f"Grafikten merkez $({a}, {b})$, yarıçap ${rr}$.", f"${dogru}$."], sonuc=f"${dogru}$", sekil=sek, verilenler=ver,
                    **ifade_sec(dogru, [denk(-a, -b, rr) if (a, b) != (0, 0) else denk(1, 1, rr), denk(a, b, rr).replace(f"= {rr * rr}", f"= {rr}") if rr > 1 else denk(a, b, 2), denk(a, b, rr + 1), denk(a + 1, b, rr), denk(a, b - 1, rr)]))
    if f in (16, 17):
        v = 3 * rr * rr if f == 16 else 6 * rr
        return Soru(f"Şekilde verilen çemberin {'sınırladığı dairenin alanı' if f == 16 else 'çevresi'} kaçtır? ($\\pi = 3$)", v, [6 * rr if f == 16 else 3 * rr * rr, v + 3, rr * rr, v * 2], [f"Grafikten $r = {rr}$.", f"Alan $\\pi r^{{2}} = 3 \\cdot {rr}^{{2}} = {v}$." if f == 16 else f"Çevre $2\\pi r = 2 \\cdot 3 \\cdot {rr} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)
    v = a + b + rr
    return Soru("Şekilde merkezi $M(a, b)$ ve yarıçapı $r$ olan çember verilmiştir. $a + b + r$ kaçtır?", v, [a + b, v + 1, v - 1, a + b - rr if a + b - rr != v else v + 2], [f"Grafikten $a = {a}$, $b = {b}$, $r = {rr}$.", f"Toplam ${v}$."], f"${v}$", sekil=sek, verilenler=ver)


@K.aile(kod="4.1", sinif=12, unite=U12D, formlar=14, kazanim="Analitik düzlemde öteleme, yansıma, dönme ve ölçekleme")
def donusum12(r, f):
    x, y = r.choice([v for v in range(-7, 8) if v]), r.choice([v for v in range(-7, 8) if v])
    if f == 0:
        k = r.choice([2, 3, F(1, 2), -2])
        dogru = f"({sayi(F(x) * k)}, {sayi(F(y) * k)})"
        yanlis = [f"({sayi(F(x) * k)}, {y})", f"({x}, {sayi(F(y) * k)})", f"({sayi(F(x) + k)}, {sayi(F(y) + k)})", f"({sayi(F(y) * k)}, {sayi(F(x) * k)})", f"({x}, {y})"]
        return Soru(f"$A({x}, {y})$ noktası orijin merkezli ${sayi(F(k))}$ oranlı ölçekleme (homoteti) ile hangi noktaya dönüşür?", cozum=["Orijin merkezli $k$ oranlı ölçekleme: $(x, y) \\to (kx, ky)$.", f"Sonuç ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 1:
        a, b = r.randint(-5, 5), r.randint(-5, 5)
        mm, n = r.choice([x for x in range(-3, 4) if x]), r.randint(-5, 5)
        # y = m x + n doğrusu (a, b) ötelenince: y - b = m(x - a) + n → y = m x - m a + b + n
        yeni_n = -mm * a + b + n
        return Soru(f"$y = {mm if mm not in (1, -1) else ('' if mm == 1 else '-')}x {'+' if n >= 0 else '-'} {abs(n)}$ doğrusu $({a}, {b})$ vektörü kadar ötelenirse yeni doğrunun $y$ eksenini kestiği noktanın ordinatı kaç olur?".replace(" + 0$", "$").replace(" - 0$", "$"),
                    yeni_n, [n + b, n - a, yeni_n + 1, n + a + b if n + a + b != yeni_n else yeni_n - 1], [f"Öteleme: $x \\to x - {isaretli(a)}$, $y \\to y - {isaretli(b)}$.", f"Yeni doğru $y = {mm}(x - {isaretli(a)}) + {isaretli(n)} + {isaretli(b)}$; $x = 0$ için $y = {yeni_n}$."], f"${yeni_n}$")
    if f == 2:
        h, k = r.randint(-4, 4), r.randint(-4, 4)
        a, b = r.randint(-4, 4), r.randint(-4, 4)
        kontrol(a or b)
        v = (h + a) + (k + b)
        return Soru(f"Tepe noktası $T({h}, {k})$ olan bir parabol $({a}, {b})$ vektörü kadar ötelenirse yeni tepe noktasının koordinatları toplamı kaç olur?", v, [h + k, v + 1, v - 1, h + k - a - b if h + k - a - b != v else v + 2],
                    [f"Yeni tepe noktası $({h + a}, {k + b})$.", f"Toplam ${v}$."], f"${v}$")
    if f == 3:
        dogru = f"({-y}, {x})"
        return Soru(f"$A({x}, {y})$ noktası orijin etrafında pozitif yönde $90°$ döndürülürse hangi noktaya gelir?", cozum=["$90°$ dönme: $(x, y) \\to (-y, x)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({y}, {-x})", f"({-x}, {-y})", f"({y}, {x})", f"({-y}, {-x})", f"({x}, {-y})"]))
    if f == 4:
        dogru = f"({y}, {-x})"
        return Soru(f"$A({x}, {y})$ noktası orijin etrafında negatif yönde (saat yönünde) $90°$ döndürülürse hangi noktaya gelir?", cozum=["Saat yönünde $90°$: $(x, y) \\to (y, -x)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({-y}, {x})", f"({-x}, {-y})", f"({y}, {x})", f"({-y}, {-x})", f"({x}, {-y})"]))
    if f == 5:
        c = r.randint(-5, 5)
        dogru = f"({2 * c - x}, {y})"
        return Soru(f"$A({x}, {y})$ noktasının $x = {c}$ doğrusuna göre yansıması hangi noktadır?", cozum=[f"$x = c$ doğrusuna göre yansıma: $(x, y) \\to (2c - x, y)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({-x}, {y})", f"({x}, {2 * c - y})", f"({2 * c + x}, {y})", f"({c - x}, {y})", f"({2 * c - x}, {-y})"]))
    if f == 6:
        c = r.randint(-5, 5)
        dogru = f"({x}, {2 * c - y})"
        return Soru(f"$A({x}, {y})$ noktasının $y = {c}$ doğrusuna göre yansıması hangi noktadır?", cozum=[f"$y = c$ doğrusuna göre yansıma: $(x, y) \\to (x, 2c - y)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({x}, {-y})", f"({2 * c - x}, {y})", f"({x}, {2 * c + y})", f"({x}, {c - y})", f"({-x}, {2 * c - y})"]))
    if f == 7:
        a, b = r.randint(-5, 5), r.randint(-5, 5)
        dogru = f"({2 * a - x}, {2 * b - y})"
        return Soru(f"$A({x}, {y})$ noktasının $M({a}, {b})$ noktasına göre yansıması hangi noktadır?", cozum=["$M$ noktası, nokta ile görüntüsünün orta noktasıdır.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({-x}, {-y})", f"({a - x}, {b - y})", f"({2 * a + x}, {2 * b + y})", f"({x + a}, {y + b})", f"({2 * b - x}, {2 * a - y})"]))
    if f == 8:
        a, b = r.randint(-5, 5), r.randint(-5, 5)
        dogru = f"({-(x + a)}, {y + b})"
        return Soru(f"$A({x}, {y})$ noktası önce $({a}, {b})$ kadar ötelenip sonra $y$ eksenine göre yansıtılıyor. Elde edilen nokta hangisidir?", cozum=[f"Öteleme: $({x + a}, {y + b})$.", f"$y$ eksenine göre yansıma: ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, [f"({x + a}, {-(y + b)})", f"({-x + a}, {y + b})", f"({-(x + a)}, {-(y + b)})", f"({x - a}, {y - b})", f"({y + b}, {x + a})"]))
    if f == 9:
        dogru = f"({-y}, {-x})"
        return Soru(f"$A({x}, {y})$ noktasının $y = -x$ doğrusuna göre yansıması hangi noktadır?", cozum=["$y = -x$ doğrusuna göre yansıma: $(x, y) \\to (-y, -x)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({y}, {x})", f"({-x}, {-y})", f"({-y}, {x})", f"({y}, {-x})", f"({x}, {-y})"]))
    if f == 10:
        k = r.choice([2, 3])
        A = r.randint(2, 20)
        v = A * k * k
        return Soru(f"Alanı {A} birimkare olan bir üçgen, orijin merkezli {k} oranlı ölçeklemeyle dönüştürülürse görüntü üçgenin alanı kaç birimkare olur?", v, [A * k, A + k, v * k, A * 2 * k], ["Ölçeklemede uzunluklar $k$, alanlar $k^{2}$ katına çıkar.", f"${A} \\cdot {k * k} = {v}$."], f"${v}$")
    if f == 11:
        a, b = r.randint(-5, 5), r.randint(-5, 5)
        kontrol(a or b)
        v = abs(a) + abs(b)
        dogru = f"({a}, {b})"
        return Soru(f"$A({x}, {y})$ noktası bir öteleme ile $A'({x + a}, {y + b})$ noktasına taşınıyor. Öteleme vektörü hangisidir?", cozum=["Öteleme vektörü $A' - A$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({-a}, {-b})", f"({b}, {a})", f"({x + a}, {y + b})", f"({a}, {-b})", f"({-a}, {b})"]))
    if f == 12:
        dogru = f"({-x}, {-y})"
        return Soru(f"$A({x}, {y})$ noktası orijin etrafında $180°$ döndürülürse hangi noktaya gelir?", cozum=["$180°$ dönme: $(x, y) \\to (-x, -y)$.", f"${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, [f"({-y}, {x})", f"({y}, {-x})", f"({x}, {-y})", f"({-x}, {y})", f"({y}, {x})"]))
    if f == 13:
        k = r.randint(2, 4)
        L = r.randint(2, 15)
        v = k * L
        return Soru(f"Uzunluğu {L} birim olan bir doğru parçası {k} oranlı ölçeklemeyle dönüştürülüyor. Görüntünün uzunluğu kaç birimdir?", v, [L + k, k * k * L, L, v + 1], ["Ölçeklemede uzunluklar $k$ katına çıkar.", f"${k} \\cdot {L} = {v}$."], f"${v}$", zorluk=1)
    raise Tekrar()
