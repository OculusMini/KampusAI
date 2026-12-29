"""Matematik II — ek aileler 2: çember ve daire (M28), analitik (M27), algoritma (M17)."""
import math
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import kontrol, Tekrar

from .mat2y import KAYIT as K


def pi_(x):
    x = F(x)
    return "\\pi" if x == 1 else f"{sayi(x)}\\pi"


PIB = dict(bicim=lambda x: m(pi_(x)), pozitif=True)


@K.aile(kod="MAT-M28", sinif=10, unite="Geometrik Şekiller", formlar=8, kazanim="Çember ve daire (ek)")
def cember3(r, f):
    if f == 0:
        rr = r.randint(2, 20)
        sor = r.choice(["çevresi", "alanı"])
        v = 2 * rr if sor == "çevresi" else rr * rr
        return Soru(f"Yarıçapı {rr} cm olan bir dairenin {sor} kaç " + ("cm'dir?" if sor == "çevresi" else "cm²'dir?"), v,
                    [rr * rr if sor == "çevresi" else 2 * rr, 4 * rr, F(rr * rr, 2) if sor == "alanı" else rr],
                    [("Çemberin çevresi $2\\pi r$ olur." if sor == "çevresi" else "Dairenin alanı $\\pi r^2$ olur."),
                     (f"$2\\pi \\cdot {rr} = {pi_(v)}$." if sor == "çevresi" else f"$\\pi \\cdot {rr}^2 = {pi_(v)}$.")], f"${pi_(v)}$", **PIB)
    if f == 1:
        rr = r.choice([3, 4, 6, 8, 9, 10, 12, 15, 18])
        aci = r.choice([30, 40, 45, 60, 72, 90, 120, 135, 150, 240])
        v = F(2 * rr * aci, 360)
        return Soru(f"Yarıçapı {rr} cm olan bir çemberde ${aci}^\\circ$'lik merkez açının gördüğü yayın uzunluğu kaç cm'dir?", v,
                    [F(rr * rr * aci, 360), F(rr * aci, 360), 2 * rr], ["Yay uzunluğu $= 2\\pi r \\cdot \\frac{\\alpha}{360^\\circ}$.",
                                                                        f"$2\\pi \\cdot {rr} \\cdot \\frac{{{aci}}}{{360}} = {pi_(v)}$."], f"${pi_(v)}$", **PIB)
    if f == 2:
        rr = r.choice([3, 4, 6, 8, 9, 10, 12])
        aci = r.choice([30, 40, 45, 60, 72, 90, 120, 135, 150])
        v = F(rr * rr * aci, 360)
        return Soru(f"Yarıçapı {rr} cm olan bir dairede merkez açısı ${aci}^\\circ$ olan daire diliminin alanı kaç cm²'dir?", v,
                    [F(2 * rr * aci, 360), rr * rr, F(rr * rr * aci, 180)], ["Daire dilimi alanı $= \\pi r^2 \\cdot \\frac{\\alpha}{360^\\circ}$.",
                                                                             f"$\\pi \\cdot {rr}^2 \\cdot \\frac{{{aci}}}{{360}} = {pi_(v)}$."], f"${pi_(v)}$", **PIB)
    if f == 3:
        a, b, rr = r.randint(-8, 8), r.randint(-8, 8), r.randint(1, 9)
        sor = r.choice(["merkez", "yarıçap"])
        sa = f"(x - {a})^2" if a > 0 else (f"(x + {-a})^2" if a < 0 else "x^2")
        sb = f"(y - {b})^2" if b > 0 else (f"(y + {-b})^2" if b < 0 else "y^2")
        v = a + b if sor == "merkez" else rr
        return Soru(f"${sa} + {sb} = {rr * rr}$ çemberinin " + ("merkezi $M(a, b)$ ise $a + b$ kaçtır?" if sor == "merkez" else "yarıçapı kaç birimdir?"), v,
                    [-(a + b) if sor == "merkez" and a + b else rr * rr, rr * rr if sor == "merkez" else 2 * rr, v + 1],
                    ["$(x - a)^2 + (y - b)^2 = r^2$ çemberinin merkezi $(a, b)$, yarıçapı $r$ olur.", f"Merkez $({a}, {b})$, yarıçap $\\sqrt{{{rr * rr}}} = {rr}$.", f"İstenen: ${v}$."], f"${v}$")
    if f == 4:
        a, b, rr = r.randint(-6, 6), r.randint(-6, 6), r.randint(1, 8)
        D, E, Fc = -2 * a, -2 * b, a * a + b * b - rr * rr
        fs_ = lambda k, t: (f" + {k}{t}" if k > 0 else f" - {-k}{t}") if k else ""
        return Soru(f"$x^2 + y^2{fs_(D, 'x')}{fs_(E, 'y')}{fs_(Fc, '')} = 0$ çemberinin yarıçapı kaç birimdir?", rr,
                    [rr * rr, abs(Fc) if abs(Fc) != rr else rr + 1, rr + 2], ["$x^2 + y^2 + Dx + Ey + F = 0$ için merkez $\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$.",
                                                                             f"Merkez $({a}, {b})$; $r^2 = {f"({a})" if a < 0 else a}^2 + {f"({b})" if b < 0 else b}^2 - ({Fc}) = {rr * rr}$.", f"$r = {rr}$."], f"${rr}$", pozitif=True)
    if f == 5:
        a, b, rr = r.randint(-5, 5), r.randint(-5, 5), r.randint(2, 8)
        x, y = r.randint(-10, 10), r.randint(-10, 10)
        d2 = (x - a) ** 2 + (y - b) ** 2
        kontrol(d2 != rr * rr)
        dogru = "Çemberin içindedir" if d2 < rr * rr else "Çemberin dışındadır"
        sec = ["Çemberin içindedir", "Çemberin dışındadır", "Çemberin üzerindedir", "Çemberin merkezidir", "Konumu belirlenemez"]
        return Soru(f"Merkezi $M({a}, {b})$ ve yarıçapı {rr} birim olan çembere göre $P({x}, {y})$ noktasının konumu nedir?", cozum=[
            f"$|MP|^2 = ({x} - ({a}))^2 + ({y} - ({b}))^2 = {d2}$.", f"$r^2 = {rr * rr}$.", f"${d2} {'<' if d2 < rr * rr else '>'} {rr * rr}$ olduğundan nokta {dogru.lower()}."],
                    sonuc=dogru, dogru=dogru, secenekler=sec, bicim=lambda x: x, sirali=False)
    if f == 6:
        rr = r.randint(2, 20)
        return Soru(f"Çevresi ${pi_(2 * rr)}$ cm olan bir dairenin alanı kaç cm²'dir?", rr * rr,
                    [2 * rr, 4 * rr * rr, F(rr * rr, 2)], [f"$2\\pi r = {pi_(2 * rr)}$ ⟹ $r = {rr}$.", f"Alan: $\\pi r^2 = {pi_(rr * rr)}$."], f"${pi_(rr * rr)}$", **PIB)
    if f == 7:
        a, b, c = r.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15)])
        x1, y1 = r.randint(-5, 5), r.randint(-5, 5)
        x2, y2 = x1 + r.choice([1, -1]) * a, y1 + r.choice([1, -1]) * b
        r1 = r.randint(1, c - 1)
        r2 = c - r1
        return Soru(f"Merkezleri $({x1}, {y1})$ ve $({x2}, {y2})$ olan iki çember dıştan teğettir. Birinci çemberin yarıçapı {r1} birim olduğuna göre ikinci çemberin yarıçapı kaç birimdir?",
                    r2, [c + r1, c, abs(r2 - r1) if r2 != r1 else r2 + 1], [f"Merkezler arası uzaklık: $\\sqrt{{{a}^2 + {b}^2}} = {c}$.",
                                                                           "Dıştan teğet çemberlerde merkezler arası uzaklık yarıçapların toplamıdır.", f"$r_2 = {c} - {r1} = {r2}$."], f"${r2}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M27", sinif=10, unite="Analitik İnceleme", formlar=6, kazanim="Analitik inceleme (ek)")
def analitik3(r, f):
    if f == 0:
        aci, eg = r.choice([(45, "1"), (135, "-1"), (60, "\\sqrt{3}"), (120, "-\\sqrt{3}"), (30, "\\frac{\\sqrt{3}}{3}"), (150, "-\\frac{\\sqrt{3}}{3}"), (0, "0")])
        x0, y0 = r.randint(-6, 6), r.randint(-6, 6)
        sec = ["1", "-1", "\\sqrt{3}", "-\\sqrt{3}", "\\frac{\\sqrt{3}}{3}", "-\\frac{\\sqrt{3}}{3}", "0"]
        return Soru(f"$A({x0}, {y0})$ noktasından geçen ve $x$ ekseninin pozitif yönüyle ${aci}^\\circ$'lik açı yapan doğrunun eğimi kaçtır?", cozum=[
            "Bir doğrunun eğimi, eğim açısının tanjantıdır: $m = \\tan \\alpha$.", f"$m = \\tan {aci}^\\circ = {eg}$."], sonuc=f"${eg}$",
                    dogru=eg, secenekler=[eg] + [x for x in sec if x != eg], bicim=lambda x: m(x), sirali=False)
    if f == 1:
        x1, y1, x2, y2 = (r.randint(-8, 8) for _ in range(4))
        kontrol(x1 != x2)
        mm = F(y2 - y1, x2 - x1)
        n = y1 - mm * x1
        kontrol(mm != 0)
        return Soru(f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun $y$ eksenini kestiği noktanın ordinatı kaçtır?", n,
                    [mm, -n if n else 1, y1 + mm * x1], [f"Eğim: $m = \\frac{{{y2} - ({y1})}}{{{x2} - ({x1})}} = {sayi(mm)}$.",
                                                         f"$y - {y1} = {sayi(mm)}(x - ({x1}))$; $x = 0$ için $y = {sayi(n)}$."], f"${sayi(n)}$")
    if f == 2:
        a, b = r.choice([2, 3, -2, -1, 1, 4]), r.randint(-5, 5)
        x1, x2, x3 = r.sample(range(-6, 7), 3)
        y1, y2 = a * x1 + b, a * x2 + b
        k = a * x3 + b
        return Soru(f"$A({x1}, {y1})$, $B({x2}, {y2})$ ve $C({x3}, k)$ noktaları doğrusal olduğuna göre $k$ kaçtır?", k,
                    [k + a, -k if k else 1, y1 + y2], [f"$AB$ eğimi: $\\frac{{{y2} - ({y1})}}{{{x2} - ({x1})}} = {a}$.", f"$AC$ eğimi de ${a}$ olmalıdır: $\\frac{{k - ({y1})}}{{{x3} - ({x1})}} = {a}$.",
                                                       f"$k = {k}$."], f"${k}$")
    if f == 3:
        a, b = r.choice([1, 2, 3, 4, 5, -1, -2, -3]), r.choice([2, 4, 6, 8, 10, 12, -4, -6])
        kontrol(b % a == 0 or (F(-b, a)).denominator in (1, 2))
        x0 = F(-b, a)
        return Soru(f"$y = {a}x {'+' if b > 0 else '-'} {abs(b)}$ doğrusunun $x$ eksenini kestiği noktanın apsisi kaçtır?".replace("y = 1x", "y = x").replace("y = -1x", "y = -x"), x0,
                    [b, -x0 if x0 else 1, F(b, a)], ["$x$ eksenini kestiği noktada $y = 0$ olur.", f"${a}x {'+' if b > 0 else '-'} {abs(b)} = 0$ ⟹ $x = {sayi(x0)}$."], f"${sayi(x0)}$")
    if f == 4:
        a, b, c = r.choice([(3, 4, 5), (4, 3, 5), (5, 12, 13), (12, 5, 13), (6, 8, 10), (8, 6, 10)])
        d = r.randint(1, 5)
        c1 = r.randint(-20, 20)
        c2 = c1 + c * d * r.choice([1, -1])
        f1 = lambda k: (f" + {k}" if k > 0 else f" - {-k}") if k else ""
        return Soru(f"${a}x + {b}y{f1(c1)} = 0$ ve ${a}x + {b}y{f1(c2)} = 0$ paralel doğruları arasındaki uzaklık kaç birimdir?", d,
                    [c * d, abs(c1 - c2) // a if abs(c1 - c2) % a == 0 and abs(c1 - c2) // a != d else d + 1, d * 2], [
                        "Paralel doğrular arası uzaklık: $\\frac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$.", f"$\\frac{{|{c1} - ({c2})|}}{{\\sqrt{{{a * a} + {b * b}}}}} = \\frac{{{c * d}}}{{{c}}} = {d}$."],
                    f"${d}$", pozitif=True)
    if f == 5:
        x1, y1, mx, my = (r.randint(-8, 8) for _ in range(4))
        x2, y2 = 2 * mx - x1, 2 * my - y1
        kontrol((x1, y1) != (mx, my))
        v = x2 + y2
        return Soru(f"$[AB]$ doğru parçasının orta noktası $M({mx}, {my})$ ve $A({x1}, {y1})$ olduğuna göre $B(a, b)$ için $a + b$ kaçtır?", v,
                    [mx + my, x1 + y1, v + 2], ["Orta nokta formülü: $M = \\left(\\frac{x_1 + a}{2}, \\frac{y_1 + b}{2}\\right)$.",
                                                f"$a = 2 \\cdot {mx} - ({x1}) = {x2}$, $b = 2 \\cdot {my} - ({y1}) = {y2}$.", f"$a + b = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT-M17", sinif=9, unite="Sayma, Algoritma ve Bilişim", formlar=6, kazanim="Algoritma ve bilişim (ek)")
def algoritma3(r, f):
    if f == 0:
        a, b = r.randint(3, 31), r.randint(3, 31)
        t = a + b
        return Soru(f"${bin(a)[2:]}_2 + {bin(b)[2:]}_2$ toplamının onluk tabandaki değeri kaçtır?", t, [t + 1, abs(a - b) if a != b else t - 1, a * b if a * b != t else t + 2],
                    [f"${bin(a)[2:]}_2 = {a}$ ve ${bin(b)[2:]}_2 = {b}$.", f"Toplam: ${a} + {b} = {t}$ (ikilik tabanda ${bin(t)[2:]}_2$)."], f"${t}$", pozitif=True)
    if f == 1:
        n = r.randint(5, 40)
        return Soru(f"{n} sayılık bir listede en büyük sayıyı bulan bir algoritma, ilk sayıyı \"en büyük\" kabul edip diğer her sayıyı bu değerle bir kez karşılaştırıyor. Toplam kaç karşılaştırma yapılır?",
                    n - 1, [n, 2 * n, n * (n - 1) // 2], ["İlk sayı başlangıç değeri olarak alınır.", f"Kalan ${n - 1}$ sayının her biri bir kez karşılaştırılır.", f"Toplam: ${n - 1}$."],
                    f"${n - 1}$", pozitif=True)
    if f == 2:
        a, b = r.randint(20, 300), r.randint(20, 300)
        kontrol(a != b)
        x, y, adim = max(a, b), min(a, b), 0
        satirlar = []
        while y:
            satirlar.append(f"{x} = {x // y} \\cdot {y} + {x % y}")
            x, y = y, x % y
            adim += 1
        return Soru(f"Öklid algoritmasıyla EBOB({a}, {b}) hesaplanırken kaç bölme işlemi yapılır?", adim, [adim + 1, adim - 1 if adim > 1 else adim + 2, x],
                    ["Öklid algoritmasında büyük sayı küçüğe bölünür, ardından bölen ile kalan için işlem tekrar edilir; kalan 0 olunca durulur.",
                     "Bölmeler: " + "; ".join(f"${s}$" for s in satirlar) + ".", f"Bölme sayısı ${adim}$; EBOB ${x}$."], f"${adim}$", pozitif=True)
    if f == 3:
        E, A, B, AB = r.randint(30, 60), r.randint(8, 25), r.randint(8, 25), r.randint(2, 7)
        kontrol(A + B - AB <= E)
        v = E - (A + B - AB)
        return Soru(f"Evrensel küme {E} elemanlıdır. $s(A) = {A}$, $s(B) = {B}$ ve $s(A \\cap B) = {AB}$ olduğuna göre $s((A \\cup B)')$ kaçtır?", v,
                    [E - A - B, A + B - AB, v + AB], [f"$s(A \\cup B) = {A} + {B} - {AB} = {A + B - AB}$.", f"Tümleyen: ${E} - {A + B - AB} = {v}$."], f"${v}$", pozitif=True)
    if f == 4:
        kume = sorted(r.sample(range(-10, 15), r.randint(4, 7)))
        k = r.randint(-5, 10)
        uygun = [x for x in kume if x > k]
        v = len(uygun)
        return Soru(f"$A = \\{{{', '.join(map(str, kume))}\\}}$ kümesinde \"$x > {k}$\" açık önermesini doğru yapan kaç eleman vardır?", v,
                    [len(kume) - v if len(kume) - v != v else v + 1, sum(1 for x in kume if x >= k) if sum(1 for x in kume if x >= k) != v else v + 2, len(kume)],
                    [f"Elemanlar tek tek denetlenir: ${k}$'den büyük olanlar " + (", ".join(map(str, uygun)) or "yok") + ".", f"Sayı: ${v}$."], f"${v}$")
    if f == 5:
        n = r.randint(2, 7)
        v = 2 ** n
        return Soru(f"{n} adet ikili (0/1) bitle kaç farklı dizi oluşturulabilir?", v, [2 * n, n * n, 2 ** (n + 1)],
                    ["Her bit 0 veya 1 olmak üzere 2 değer alır.", f"Çarpma ilkesi: $2^{{{n}}} = {v}$."], f"${v}$", pozitif=True)
    raise Tekrar()
