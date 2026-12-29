"""Matematik II — Analitik İnceleme (M27) ve Geometrik Cisimler (M29)."""
import math
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import isim, kontrol, Tekrar

from .mat2y import KAYIT as K

UCLU = [(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (12, 16, 20), (7, 24, 25), (20, 21, 29)]
DORTLU = [(1, 2, 2, 3), (2, 3, 6, 7), (1, 4, 8, 9), (4, 4, 7, 9), (2, 6, 9, 11), (6, 6, 7, 11), (3, 4, 12, 13), (2, 10, 11, 15),
          (2, 5, 14, 15), (2, 4, 4, 6), (4, 8, 8, 12), (3, 6, 6, 9)]


def pi(x):
    """π katsayılı ifade metni: 12π, \\frac{9}{2}π."""
    x = F(x)
    if x == 1:
        return "\\pi"
    return f"{sayi(x)}\\pi"


@K.aile(kod="MAT-M27", sinif=10, unite="Analitik İnceleme", formlar=8, kazanim="Analitik düzlemde uzaklık, orta nokta, doğru")
def analitik2(r, f):
    if f == 0:
        a, b, c = r.choice(UCLU)
        x1, y1 = r.randint(-8, 8), r.randint(-8, 8)
        sx, sy = r.choice([1, -1]), r.choice([1, -1])
        if r.random() < 0.5:
            a, b = b, a
        x2, y2 = x1 + sx * a, y1 + sy * b
        return Soru(f"Analitik düzlemde $A({x1}, {y1})$ ve $B({x2}, {y2})$ noktaları arasındaki uzaklık kaç birimdir?", c,
                    [a + b, abs(a - b) + c // 2, c * c], ["$|AB| = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.",
                                                          f"$|AB| = \\sqrt{{({x2 - x1})^2 + ({y2 - y1})^2}} = \\sqrt{{{a * a} + {b * b}}}$.", f"$= \\sqrt{{{c * c}}} = {c}$."], f"${c}$", pozitif=True)
    if f == 1:
        x1, y1, x2, y2 = (r.randint(-10, 10) for _ in range(4))
        kontrol((x1 + x2) % 2 == 0 and (y1 + y2) % 2 == 0 and (x1, y1) != (x2, y2))
        mx, my = (x1 + x2) // 2, (y1 + y2) // 2
        v = mx + my
        return Soru(f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarını birleştiren doğru parçasının orta noktası $M(a, b)$ ise $a + b$ kaçtır?", v,
                    [x1 + x2 + y1 + y2, mx - my, v + 1], ["Orta nokta: $\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$.",
                                                         f"$a = \\frac{{{x1} + {x2}}}{{2}} = {mx}$, $b = \\frac{{{y1} + {y2}}}{{2}} = {my}$.", f"$a + b = {v}$."], f"${v}$")
    if f == 2:
        pts = [(r.randint(-9, 9), r.randint(-9, 9)) for _ in range(3)]
        sx, sy = sum(p[0] for p in pts), sum(p[1] for p in pts)
        kontrol(sx % 3 == 0 and sy % 3 == 0 and len(set(pts)) == 3)
        gx, gy = sx // 3, sy // 3
        v = gx + gy
        A, B, Cc = pts
        return Soru(f"Köşeleri $A({A[0]}, {A[1]})$, $B({B[0]}, {B[1]})$ ve $C({Cc[0]}, {Cc[1]})$ olan üçgenin ağırlık merkezi $G(a, b)$ ise $a + b$ kaçtır?", v,
                    [sx + sy, v * 3 if v else 3, gx - gy], ["Ağırlık merkezi köşe koordinatlarının ortalamasıdır.",
                                                           f"$a = \\frac{{{A[0]} + {B[0]} + {Cc[0]}}}{{3}} = {gx}$, $b = \\frac{{{A[1]} + {B[1]} + {Cc[1]}}}{{3}} = {gy}$.", f"$a + b = {v}$."], f"${v}$")
    if f == 3:
        a, b, c = r.choice([(3, 4, 5), (4, 3, 5), (5, 12, 13), (12, 5, 13), (6, 8, 10), (8, 6, 10)])
        x0, y0 = r.randint(-6, 6), r.randint(-6, 6)
        d = r.randint(1, 6)
        k = c * d - a * x0 - b * y0
        kontrol(abs(a * x0 + b * y0 + k) == c * d)
        sb = (f" + {k}" if k > 0 else f" - {-k}") if k else ""
        return Soru(f"$P({x0}, {y0})$ noktasının ${a}x + {b}y{sb} = 0$ doğrusuna uzaklığı kaç birimdir?", d,
                    [c * d, d + 1, abs(a * x0 + b * y0)], ["Noktanın doğruya uzaklığı: $\\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$.",
                                                           f"Pay: $|{a} \\cdot {x0} + {b} \\cdot {y0}{sb.replace(' ', '')}| = {c * d}$; payda: $\\sqrt{{{a * a} + {b * b}}} = {c}$.",
                                                           f"Uzaklık: $\\frac{{{c * d}}}{{{c}}} = {d}$."], f"${d}$", pozitif=True)
    if f == 4:
        m_ = r.choice([-3, -2, -1, 1, 2, 3, 4])
        n_ = r.randint(-8, 8)
        x0, y0 = r.randint(-6, 6), r.randint(-6, 6)
        kesen = y0 - m_ * x0
        sb = (f" + {n_}" if n_ > 0 else f" - {-n_}") if n_ else ""
        return Soru(f"$y = {m_}x{sb}$ doğrusuna paralel olan ve $A({x0}, {y0})$ noktasından geçen doğrunun $y$ eksenini kestiği noktanın ordinatı kaçtır?".replace("y = 1x", "y = x").replace("y = -1x", "y = -x"),
                    kesen, [n_, y0 + m_ * x0, -kesen if kesen else 1], ["Paralel doğruların eğimleri eşittir: $m = " + str(m_) + "$.",
                                                                       f"Doğru: $y - {y0} = {m_}(x - ({x0}))$.", f"$x = 0$ için $y = {y0} - {m_} \\cdot ({x0}) = {kesen}$."], f"${kesen}$")
    if f == 5:
        p, q = r.choice([(1, 2), (2, 1), (3, 1), (1, 3), (2, 3), (3, 2), (4, 1), (1, 4), (3, 4), (4, 3), (5, 2), (2, 5), (5, 1), (1, 5), (5, 3), (3, 5)])
        isaret = r.choice([1, -1])
        m1 = F(isaret * p, q)
        m2 = -1 / m1
        return Soru(f"Eğimi ${sayi(m1)}$ olan bir doğruya dik olan doğrunun eğimi kaçtır?", m2,
                    [m1, -m1, 1 / m1], ["Dik doğruların eğimleri çarpımı $-1$'dir: $m_1 \\cdot m_2 = -1$.", f"$m_2 = -\\frac{{1}}{{{sayi(m1)}}} = {sayi(m2)}$."], f"${sayi(m2)}$")
    if f == 6:
        a1, a2 = r.sample([-3, -2, -1, 1, 2, 3], 2)
        x, y = r.randint(-5, 5), r.randint(-5, 5)
        b1, b2 = y - a1 * x, y - a2 * x
        v = x + y
        f1 = f"{a1}x" + (f" + {b1}" if b1 > 0 else f" - {-b1}" if b1 < 0 else "")
        f2 = f"{a2}x" + (f" + {b2}" if b2 > 0 else f" - {-b2}" if b2 < 0 else "")
        return Soru(f"$y = {f1}$ ve $y = {f2}$ doğrularının kesim noktası $K(a, b)$ ise $a + b$ kaçtır?".replace("= 1x", "= x").replace("= -1x", "= -x"), v,
                    [x - y, v + 1, y], ["Kesim noktasında iki doğrunun $y$ değerleri eşittir.", f"${f1} = {f2}$ ⟹ $x = {x}$.", f"$y = {y}$; $a + b = {v}$."], f"${v}$")
    if f == 7:
        a, b = r.choice([2, 3, 4, 5, 6, -2, -3, -4]), r.choice([2, 3, 4, 6, 8, -3, -4, -6])
        alan = F(abs(a * b), 2)
        return Soru(f"$\\frac{{x}}{{{a}}} + \\frac{{y}}{{{b}}} = 1$ doğrusunun koordinat eksenleriyle oluşturduğu üçgenin alanı kaç birimkaredir?", alan,
                    [abs(a * b), abs(a) + abs(b), alan + 1], [f"Doğru $x$ eksenini $({a}, 0)$, $y$ eksenini $(0, {b})$ noktasında keser.",
                                                              f"Dik kenarlar ${abs(a)}$ ve ${abs(b)}$ birim.", f"Alan: $\\frac{{{abs(a)} \\cdot {abs(b)}}}{{2}} = {sayi(alan)}$."],
                    f"${sayi(alan)}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M29", sinif=12, unite="Geometrik Cisimler", formlar=11, kazanim="Geometrik cisimlerin alan ve hacimleri")
def cisim(r, f):
    if f == 0:
        a = r.randint(2, 15)
        sor = r.choice(["hacmi", "yüzey alanı"])
        v = a ** 3 if sor == "hacmi" else 6 * a * a
        return Soru(f"Bir ayrıtının uzunluğu {a} cm olan küpün {sor} kaç " + ("santimetreküptür?" if sor == "hacmi" else "santimetrekaredir?"), v,
                    [6 * a * a if sor == "hacmi" else a ** 3, 4 * a * a, a * a * 3], [("Küpün hacmi $a^3$ olur." if sor == "hacmi" else "Küpün 6 eş kare yüzü vardır; yüzey alanı $6a^2$ olur."),
                                                                                     (f"${a}^3 = {v}$." if sor == "hacmi" else f"$6 \\cdot {a}^2 = 6 \\cdot {a * a} = {v}$.")], f"${v}$", pozitif=True)
    if f == 1:
        a, b, c = r.randint(2, 12), r.randint(2, 12), r.randint(2, 12)
        sor = r.choice(["hacmi", "yüzey alanı"])
        v = a * b * c if sor == "hacmi" else 2 * (a * b + a * c + b * c)
        return Soru(f"Ayrıtları {a} cm, {b} cm ve {c} cm olan dikdörtgenler prizmasının {sor} kaç " + ("santimetreküptür?" if sor == "hacmi" else "santimetrekaredir?"), v,
                    [2 * (a * b + a * c + b * c) if sor == "hacmi" else a * b * c, a * b + a * c + b * c, v + a], [
                        ("Hacim $= a \\cdot b \\cdot c$." if sor == "hacmi" else "Yüzey alanı $= 2(ab + ac + bc)$."),
                        (f"${a} \\cdot {b} \\cdot {c} = {v}$." if sor == "hacmi" else f"$2({a * b} + {a * c} + {b * c}) = {v}$.")], f"${v}$", pozitif=True)
    if f == 2:
        rr, h = r.randint(1, 9), r.randint(2, 15)
        v = rr * rr * h
        return Soru(f"Taban yarıçapı {rr} cm ve yüksekliği {h} cm olan dik dairesel silindirin hacmi kaç santimetreküptür?", v,
                    [2 * rr * h, rr * h, 2 * rr * rr * h], ["Silindirin hacmi $\\pi r^2 h$ olur.", f"$\\pi \\cdot {rr}^2 \\cdot {h} = {pi(v)}$."], f"${pi(v)}$",
                    bicim=lambda x: m(pi(x)), pozitif=True)
    if f == 3:
        rr, h = r.randint(1, 9), r.randint(2, 15)
        v = 2 * rr * h
        return Soru(f"Taban yarıçapı {rr} cm ve yüksekliği {h} cm olan dik dairesel silindirin yanal alanı kaç santimetrekaredir?", v,
                    [rr * rr * h, rr * h, 2 * rr * h + 2 * rr * rr], ["Yanal yüzey açıldığında kenarları $2\\pi r$ ve $h$ olan bir dikdörtgen olur.",
                                                                     f"Yanal alan $= 2\\pi r h = 2\\pi \\cdot {rr} \\cdot {h} = {pi(v)}$."], f"${pi(v)}$", bicim=lambda x: m(pi(x)), pozitif=True)
    if f == 4:
        rr, h = r.randint(1, 9), r.choice([3, 6, 9, 12, 15])
        v = F(rr * rr * h, 3)
        return Soru(f"Taban yarıçapı {rr} cm ve yüksekliği {h} cm olan dik dairesel koninin hacmi kaç santimetreküptür?", v,
                    [rr * rr * h, F(rr * rr * h, 2), F(rr * h, 3)], ["Koninin hacmi $\\frac{1}{3} \\pi r^2 h$ olur.", f"$\\frac{{1}}{{3}} \\cdot \\pi \\cdot {rr}^2 \\cdot {h} = {pi(v)}$."],
                    f"${pi(v)}$", bicim=lambda x: m(pi(x)), pozitif=True)
    if f == 5:
        rr = r.randint(1, 15)
        sor = r.choice(["hacmi", "yüzey alanı"])
        v = F(4 * rr ** 3, 3) if sor == "hacmi" else 4 * rr * rr
        return Soru(f"Yarıçapı {rr} cm olan kürenin {sor} kaç " + ("santimetreküptür?" if sor == "hacmi" else "santimetrekaredir?"), v,
                    [4 * rr * rr if sor == "hacmi" else F(4 * rr ** 3, 3), 2 * rr * rr if sor == "yüzey alanı" else rr ** 3, F(v * 3, 4)], [
                        ("Kürenin hacmi $\\frac{4}{3} \\pi r^3$ olur." if sor == "hacmi" else "Kürenin yüzey alanı $4 \\pi r^2$ olur."),
                        (f"$\\frac{{4}}{{3}} \\pi \\cdot {rr}^3 = {pi(v)}$." if sor == "hacmi" else f"$4 \\pi \\cdot {rr}^2 = {pi(v)}$.")], f"${pi(v)}$", bicim=lambda x: m(pi(x)), pozitif=True)
    if f == 6:
        a, h = r.randint(2, 12), r.choice([3, 6, 9, 12])
        v = F(a * a * h, 3)
        return Soru(f"Tabanı bir kenarı {a} cm olan kare ve yüksekliği {h} cm olan kare dik piramidin hacmi kaç santimetreküptür?", v,
                    [a * a * h, F(a * a * h, 2), F(a * h, 3)], ["Piramidin hacmi $\\frac{1}{3} \\cdot$ taban alanı $\\cdot$ yükseklik olur.",
                                                                f"Taban alanı ${a}^2 = {a * a}$; hacim $\\frac{{1}}{{3}} \\cdot {a * a} \\cdot {h} = {sayi(v)}$."], f"${sayi(v)}$", pozitif=True)
    if f == 7:
        a, b = r.randint(5, 20), r.randint(5, 20)
        V = r.choice([300, 400, 500, 600, 720, 800, 900, 1200])
        h = F(V, a * b)
        kontrol(h.denominator in (1, 2, 4, 5) and h < 30)
        return Soru(f"Tabanının boyutları {a} cm ve {b} cm olan dikdörtgenler prizması biçimindeki boş bir akvaryuma {V} cm³ su dökülüyor. Suyun yüksekliği kaç cm olur?",
                    h, [F(V, a + b), F(V, 2 * a * b), h + 1], ["Suyun hacmi = taban alanı × su yüksekliği.", f"Taban alanı: ${a} \\cdot {b} = {a * b}$ cm².",
                                                              f"Yükseklik: $\\frac{{{V}}}{{{a * b}}} = {sayi(h)}$ cm."], f"${sayi(h)}$", pozitif=True)
    if f == 8:
        k = F(r.randint(2, 5), r.choice([1, 2, 3]))
        kontrol(k != 1)
        sor = r.choice(["hacimleri", "yüzey alanları"])
        v = k ** 3 if sor == "hacimleri" else k ** 2
        return Soru(f"Benzerlik oranı ${sayi(k)}$ olan iki küpün {sor} oranı kaçtır?", v, [k, k ** 2 if sor == "hacimleri" else k ** 3, 3 * k],
                    [f"Benzer cisimlerde uzunluklar oranı $k$ ise alanlar oranı $k^2$, hacimler oranı $k^3$ olur.", f"İstenen: $\\left({sayi(k)}\\right)^{{{3 if sor == 'hacimleri' else 2}}} = {sayi(v)}$."],
                    f"${sayi(v)}$", pozitif=True)
    if f == 9:
        b_ = r.randint(2, 4)
        k_ = r.randint(1, 3)
        B = b_ * k_ * r.randint(2, 3)
        kontrol(B % k_ == 0 and B > k_)
        v = (B // k_) ** 3
        return Soru(f"Bir ayrıtı {B} cm olan küp biçimindeki bir oyun hamuru, bir ayrıtı {k_} cm olan küçük küplere hiç artmayacak biçimde bölünüyor. Kaç küçük küp elde edilir?",
                    v, [B // k_, (B // k_) ** 2, B ** 3 // k_], [f"Büyük küpün hacmi: ${B}^3 = {B ** 3}$ cm³.", f"Küçük küpün hacmi: ${k_}^3 = {k_ ** 3}$ cm³.",
                                                                 f"Adet: $\\frac{{{B ** 3}}}{{{k_ ** 3}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 10:
        a, b, c, d = r.choice(DORTLU)
        abc = list((a, b, c))
        r.shuffle(abc)
        return Soru(f"Ayrıtları {abc[0]} cm, {abc[1]} cm ve {abc[2]} cm olan dikdörtgenler prizmasının cisim köşegeninin uzunluğu kaç cm'dir?", d,
                    [a + b + c, d + 1, d * d], ["Cisim köşegeni $\\sqrt{a^2 + b^2 + c^2}$ olur.", f"$\\sqrt{{{abc[0]}^2 + {abc[1]}^2 + {abc[2]}^2}} = \\sqrt{{{d * d}}} = {d}$."],
                    f"${d}$", pozitif=True)
    raise Tekrar()
