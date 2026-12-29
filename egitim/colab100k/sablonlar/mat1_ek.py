"""Matematik I — ek: TYT temel işlemler (işlem önceliği, kesir ve ondalık işlemleri, üslü-köklü pratik)."""
import math
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kok_yaz, kontrol, m, sayi

U = "8. Tema (Ek): TYT Temel Kavramlar, Kümeler ve Problemler"


@K.aile(kod="MAT.9.E2", sinif=9, unite=U, formlar=8, kazanim="Basamak analizi, rasyonel ve ondalık sayılar")
def temel_islem(r, f):
    if f == 0:
        a, b, c, d = (r.randint(2, 15) for _ in range(4))
        v = a + b * c - d
        return Soru(f"${a} + {b} \\cdot {c} - {d}$ işleminin sonucu kaçtır?", v, [(a + b) * c - d, a + b * (c - d), v + 2, v - 2],
                    ["İşlem önceliği: önce çarpma, sonra toplama ve çıkarma (soldan sağa).", f"${b} \\cdot {c} = {b * c}$; ${a} + {b * c} - {d} = {v}$."], f"${v}$", zorluk=1)
    if f == 1:
        a, b, c = r.randint(10, 60), r.randint(2, 9), r.randint(2, 9)
        kontrol(a % b == 0)
        v = a // b * c
        return Soru(f"${a} \\div {b} \\cdot {c}$ işleminin sonucu kaçtır?", v, [F(a, b * c) if F(a, b * c) != v else v + 1, v + c, a // b + c, v - b],
                    ["Çarpma ve bölme aynı önceliktedir; soldan sağa yapılır.", f"${a} \\div {b} = {a // b}$; ${a // b} \\cdot {c} = {v}$."], f"${v}$", zorluk=1)
    if f == 2:
        a, b = F(r.randint(1, 9), r.randint(2, 9)), F(r.randint(1, 9), r.randint(2, 9))
        kontrol(a.denominator > 1 and b.denominator > 1 and a != b)
        isl = r.choice(["\\cdot", "\\div"])
        v = a * b if isl == "\\cdot" else a / b
        return Soru(f"${sayi(a)} {isl} {sayi(b)}$ işleminin sonucu kaçtır?", v,
                    [a / b if isl == "\\cdot" else a * b, a + b, v + 1, F(a.numerator * b.numerator, a.denominator + b.denominator)],
                    ["Kesirlerde çarpma: paylar ve paydalar çarpılır; bölmede ikinci kesir ters çevrilip çarpılır." if True else "", f"Sonuç: ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        a, b = r.randint(1, 99), r.randint(1, 99)
        x, y = F(a, 10), F(b, 100)
        islem = r.choice(["+", "-", "\\cdot"])
        v = x + y if islem == "+" else (x - y if islem == "-" else x * y)
        return Soru(f"${sayi(float(x), 3)} {islem} {sayi(float(y), 3)}$ işleminin sonucu kaçtır?", v,
                    [v * 10, v / 10, v + F(1, 10), v - F(1, 100)], ["Ondalık sayılarda virgüller hizalanarak toplanır/çıkarılır; çarpmada virgülden sonraki basamak sayıları toplanır.", f"Sonuç: ${sayi(float(v), 4)}$."],
                    f"${sayi(float(v), 4)}$", bicim=lambda t: m(sayi(float(t), 4)))
    if f == 4:
        a, b, c = r.randint(2, 9), r.randint(2, 9), r.randint(2, 9)
        v = F(1) + F(1, a) if False else F(a, b) + F(c, b)
        return Soru(f"$\\frac{{{a}}}{{{b}}} + \\frac{{{c}}}{{{b}}}$ işleminin sonucu kaçtır?", v, [F(a + c, 2 * b), F(a * c, b), v + 1, F(a + c, b * b)],
                    ["Paydalar eşit olduğunda paylar toplanır.", f"$\\frac{{{a} + {c}}}{{{b}}} = {sayi(v)}$."], f"${sayi(v)}$", zorluk=1)
    if f == 5:
        a = r.randint(2, 9)
        b = r.randint(2, 9)
        v = F(1, 1 + F(1, a + F(1, b)))
        return Soru(f"$\\frac{{1}}{{1 + \\frac{{1}}{{{a} + \\frac{{1}}{{{b}}}}}}}$ ifadesinin değeri kaçtır?", v,
                    [1 / v if 1 / v != v else v + 1, F(a * b, a * b + 1), v + F(1, 10), F(1, a + b)],
                    [f"En içten başla: ${a} + \\frac{{1}}{{{b}}} = {sayi(a + F(1, b))}$.", f"$1 + \\frac{{1}}{{{sayi(a + F(1, b))}}} = {sayi(1 + 1 / (a + F(1, b)))}$.", f"Sonuç: $\\frac{{1}}{{{sayi(1 + 1 / (a + F(1, b)))}}} = {sayi(v)}$."],
                    f"${sayi(v)}$")
    if f == 6:
        a, b = r.randint(2, 12), r.randint(2, 12)
        c = r.randint(-9, 9)
        v = -a * a + (b - a) * c
        return Soru(f"$-{a}^{{2}} + ({b} - {a}) \\cdot {isaretli(c)}$ işleminin sonucu kaçtır?", v,
                    [a * a + (b - a) * c, v + 2 * a * a if v + 2 * a * a != v else v + 1, -a * a + b - a * c, v - c],
                    [f"$-{a}^{{2}} = -{a * a}$ (üs yalnızca sayıya uygulanır).", f"$({b} - {a}) \\cdot {isaretli(c)} = {(b - a) * c}$; toplam ${v}$."], f"${v}$")
    if f == 7:
        a = r.randint(2, 30)
        p = r.choice([10, 100, 1000])
        v = F(a, p)
        return Soru(f"${a} \\div {p}$ işleminin sonucu aşağıdakilerden hangisidir?", v, [F(a * p), F(a, p * 10), F(a * 10, p), v + 1],
                    [f"${p}$ ile bölmek virgülü {len(str(p)) - 1} basamak sola kaydırır.", f"Sonuç: ${sayi(float(v), 4)}$."], f"${sayi(float(v), 4)}$", bicim=lambda t: m(sayi(float(t), 4)))
    raise Tekrar()


@K.aile(kod="MAT.10.3.Ek", sinif=10, unite="3. Tema: Sayılar", formlar=7, kazanim="Üslü ve köklü ifadeler")
def uslu_koklu_ek(r, f):
    if f == 0:
        n = r.randint(2, 6)
        a = r.choice([2, 3, 5, 10])
        v = a ** n
        return Soru(f"$\\sqrt{{{a}^{{{2 * n}}}}}$ ifadesinin değeri kaçtır?", v, [a ** (2 * n), a * n, v * a, v // a],
                    [f"$\\sqrt{{x^{{2k}}}} = x^{{k}}$.", f"${a}^{{{n}}} = {v}$."], f"${v}$")
    if f == 1:
        a = r.choice([8, 27, 64, 125, 216, 343, 1000])
        k = round(a ** (1 / 3))
        e = r.randint(1, 3)
        v = k ** e
        return Soru(f"$\\sqrt[3]{{{a}}}^{{{e}}}$ ifadesinin değeri kaçtır?".replace("\\sqrt[3]", "(\\sqrt[3]").replace("}^{", "})^{", 1) if False else f"$\\left(\\sqrt[3]{{{a}}}\\right)^{{{e}}}$ ifadesinin değeri kaçtır?",
                    v, [a ** e, k * e, v + k, v * 3], [f"$\\sqrt[3]{{{a}}} = {k}$.", f"${k}^{{{e}}} = {v}$."], f"${v}$")
    if f == 2:
        p, q = r.randint(2, 5), r.randint(2, 5)
        a = r.choice([2, 3])
        v = F(a) ** F(p, q) if False else None
        x = r.randint(2, 4)
        base = x ** q
        val = x ** p
        return Soru(f"${base}^{{\\frac{{{p}}}{{{q}}}}}$ ifadesinin değeri kaçtır?", val, [base ** p // q if base ** p % q == 0 and base ** p // q != val else val + 1, x * p, val * x, val + x],
                    [f"$a^{{\\frac{{p}}{{q}}}} = \\left(\\sqrt[q]{{a}}\\right)^{{p}}$.", f"$\\sqrt[{q}]{{{base}}} = {x}$; ${x}^{{{p}}} = {val}$."], f"${val}$")
    if f == 3:
        a = r.randint(2, 9)
        b = r.randint(2, 9)
        kontrol(a != b)
        v = a * a - b if a * a - b > 0 else None
        kontrol(v is not None)
        return Soru(f"$(\\sqrt{{{a * a}}} - \\sqrt{{{b}}})(\\sqrt{{{a * a}}} + \\sqrt{{{b}}})$ işleminin sonucu kaçtır?", v,
                    [a * a + b, a - b, v + 2 * a, (a - b) ** 2], ["İki kare farkı: $(x - y)(x + y) = x^{2} - y^{2}$.", f"${a * a} - {b} = {v}$."], f"${v}$")
    if f == 4:
        a = r.randint(2, 9)
        n = r.randint(2, 4)
        k = r.randint(1, 3)
        v = F(a) ** (n - k)
        return Soru(f"$\\frac{{{a}^{{{n}}} + {a}^{{{n}}} + \\cdots + {a}^{{{n}}}}}{{{a}^{{{k + 1}}}}}$ ifadesinde payda ${a}$ tane ${a}^{{{n}}}$ terimi olduğuna göre ifadenin değeri kaçtır?",
                    v, [F(a) ** (n - k - 1), F(a) ** (n + 1), v * a, v + 1], [f"${a}$ tane ${a}^{{{n}}}$ toplamı $= {a} \\cdot {a}^{{{n}}} = {a}^{{{n + 1}}}$.", f"$\\frac{{{a}^{{{n + 1}}}}}{{{a}^{{{k + 1}}}}} = {a}^{{{n - k}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        a = r.randint(2, 12)
        b = r.choice([2, 3, 5, 6, 7])
        dogru = kok_yaz(a, b)
        yanlis = [kok_yaz(a, b * 2) if a > 1 else "2", kok_yaz(a * a, b), kok_yaz(a + 1, b), f"\\sqrt{{{a * b}}}", kok_yaz(1, a * b) if a * b != a * a * b else "1"]
        return Soru(f"$\\sqrt{{{a * a * b}}}$ ifadesinin en sade biçimi aşağıdakilerden hangisidir?",
                    cozum=[f"${a * a * b} = {a * a} \\cdot {b}$.", f"$\\sqrt{{{a * a * b}}} = {dogru}$."], sonuc=f"${dogru}$",
                    dogru=dogru, secenekler=[dogru] + [y for y in dict.fromkeys(yanlis) if y != dogru], bicim=lambda x: m(x), sirali=False)
    if f == 6:
        a = r.randint(2, 6)
        e = r.randint(2, 5)
        v = F(1, a ** e)
        return Soru(f"$\\left(\\frac{{1}}{{{a}}}\\right)^{{{e}}}$ ifadesinin değeri kaçtır?", v, [F(a, e), F(1, a * e), F(a ** e), v * a],
                    ["Kesrin kuvvetinde pay ve payda ayrı ayrı kuvvete yükseltilir.", f"$\\frac{{1}}{{{a}^{{{e}}}}} = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()
