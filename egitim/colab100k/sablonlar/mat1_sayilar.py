"""Matematik I — sayılar: üslü/köklü, aralıklar, sayı kümeleri, işlemler, özdeşlikler, basamak, bölünebilme,
asal çarpanlar, EBOB-EKOK, modüler aritmetik, faktöriyel, ardışık sayılar, kesir ve sıralama."""
import math
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import (ek, ek_e, kume, HARF_CIFT, kalan_sec, Soru, Tekrar, asal_carpanlar, asal_mi, bolen_sayisi, carpan_yaz, isaretli, kok_sadelestir,
                    kok_yaz, kontrol, m, polinom, sayi, duz_sayi, dogrusal)

U9S = "1. Tema: Sayılar"
U9E = "8. Tema (Ek): TYT Temel Kavramlar, Kümeler ve Problemler"
U10S = "3. Tema: Sayılar"


def ifade_sec(dogru, digerleri):
    """İfade şıkları (LaTeX) — doğru + en az 4 farklı."""
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: m(x),
                sirali=False)


@K.aile(kod="MAT.9.1.1", sinif=9, unite=U9S, formlar=10,
        kazanim="Gerçek sayıların üslü ve köklü gösterimleriyle yapılan işlemlere dair muhakeme yapabilme")
def uslu(r, f):
    a = r.choice([2, 3, 5, 7])
    if f == 0:
        mm, n, k = r.randint(2, 9), r.randint(2, 9), r.randint(2, 12)
        e = mm + n - k
        kontrol(0 <= e <= (6 if a == 2 else 4 if a == 3 else 2))
        v = a ** e
        return Soru(f"${m_(a, mm)} \\cdot {m_(a, n)} \\div {m_(a, k)}$ işleminin sonucu kaçtır?", v,
                    [a ** (mm * n - k) if 0 <= mm * n - k < 9 else v * a, a ** (e + 1), a ** max(e - 1, 0) if e > 0 else a * a],
                    [f"Tabanlar aynı olduğundan üsler toplanıp çıkarılır: ${a}^{{{mm}+{n}-{k}}} = {a}^{{{e}}}$.",
                     f"${a}^{{{e}}} = {v}$."], f"${v}$", ipucu="Aynı tabanlı çarpmada üsler toplanır, bölmede çıkarılır.")
    if f == 1:
        mm, n, k = r.randint(2, 5), r.randint(2, 4), r.randint(1, 20)
        e = mm * n - k
        kontrol(-3 <= e <= 5 and e != 0)
        v = F(a) ** e
        return Soru(f"$\\left({a}^{{{mm}}}\\right)^{{{n}}} \\cdot {a}^{{-{k}}}$ ifadesinin değeri kaçtır?", v,
                    [F(a) ** (mm + n - k), F(a) ** (-e), F(a) ** (e + 1), F(a) ** (e - 1)],
                    [f"Üssün üssü alınırken üsler çarpılır: $\\left({a}^{{{mm}}}\\right)^{{{n}}} = {a}^{{{mm * n}}}$.",
                     f"${a}^{{{mm * n}}} \\cdot {a}^{{-{k}}} = {a}^{{{e}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 2:
        p = r.randint(-3, 4)
        q = r.randint(2, 7 if a == 2 else 5 if a == 3 else 3)
        x = q - p
        kontrol(x != 0 and p != 0)
        return Soru(f"${a}^{{x{'+' if p >= 0 else '-'}{abs(p)}}} = {a ** q}$ olduğuna göre $x$ kaçtır?", x,
                    [q + p, q, -x, x + 1],
                    [f"${a ** q} = {a}^{{{q}}}$ olarak yazılır.", f"Tabanlar eşit olduğundan üsler eşittir: $x{'+' if p >= 0 else '-'}{abs(p)} = {q}$.",
                     f"$x = {x}$."], f"$x = {x}$")
    if f == 3:
        c = r.choice([2, 3])
        s, t = r.sample([1, 2, 3, 4, 5], 2)
        p = r.randint(1, 4)
        kontrol((t * p) % (t - s) == 0)
        x = F(t * p, t - s)
        b1, b2 = c ** s, c ** t
        kontrol(b1 != b2 and b1 > 1 and b2 > 1)
        return Soru(f"${b1}^{{x}} = {b2}^{{x-{p}}}$ denklemini sağlayan $x$ değeri kaçtır?", x,
                    [F(p * s, t - s) if t != s else x + 1, F(t * p, t + s), x + 1, -x],
                    [f"İki tabanı da ${c}$ tabanında yaz: ${b1} = {c}^{{{s}}}$, ${b2} = {c}^{{{t}}}$.",
                     f"${c}^{{{s}x}} = {c}^{{{t}(x-{p})}}$ olduğundan ${s}x = {t}x - {t * p}$.",
                     (f"${t - s}x = {t * p} \\Rightarrow x = {sayi(x)}$." if t - s != 1 else f"$x = {t * p}$.")], f"$x = {sayi(x)}$")
    if f == 4:
        p, q = r.sample([2, 3, 4, 5, 7], 2)
        kontrol(math.gcd(p, q) == 1)
        n = r.randint(2, 3)
        v = F(q, p) ** n
        return Soru(f"$\\left(\\frac{{{p}}}{{{q}}}\\right)^{{-{n}}}$ ifadesinin değeri kaçtır?", v,
                    [F(p, q) ** n, -v, F(q, p) * n, F(q ** n, p)],
                    [f"Negatif üs, tabanı ters çevirir: $\\left(\\frac{{{p}}}{{{q}}}\\right)^{{-{n}}} = \\left(\\frac{{{q}}}{{{p}}}\\right)^{{{n}}}$.",
                     f"$\\frac{{{q}^{{{n}}}}}{{{p}^{{{n}}}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        x1, x2 = r.randint(2, 9), r.randint(2, 9)
        c = r.choice([d for d in range(2, 10) if (x1 * x2) % d == 0] or [1])
        kontrol(c > 1)
        d = x1 * x2 // c
        kontrol(1 <= d <= 9)
        mm, n, k = r.randint(-6, 8), r.randint(-6, 8), r.randint(-6, 8)
        e = mm + n - k
        dogru = f"{d} \\cdot 10^{{{e}}}"
        yanlis = [f"{d} \\cdot 10^{{{e + 1}}}", f"{d} \\cdot 10^{{{e - 1}}}", f"{d} \\cdot 10^{{{mm + n + k}}}",
                  f"{x1 * x2} \\cdot 10^{{{e}}}" if x1 * x2 != d else f"{d + 1} \\cdot 10^{{{e}}}",
                  f"{d} \\cdot 10^{{{-e}}}" if e != 0 else f"{d} \\cdot 10^{{2}}"]
        return Soru(f"$\\frac{{({x1} \\cdot 10^{{{mm}}}) \\cdot ({x2} \\cdot 10^{{{n}}})}}{{{c} \\cdot 10^{{{k}}}}}$ işleminin sonucu aşağıdakilerden hangisidir?",
                    cozum=[f"Katsayılar: $\\frac{{{x1} \\cdot {x2}}}{{{c}}} = {d}$.",
                           f"10'un kuvvetleri: $10^{{{mm}+({n})-({k})}} = 10^{{{e}}}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, yanlis))
    if f == 6:
        b = r.choice([2, 3])
        k1, k2, k3 = sorted(r.sample(range(0, 5), 3), reverse=True)
        t = r.randint(0, k3)
        katsayi = b ** (k1 - t) + b ** (k2 - t) + b ** (k3 - t)
        return Soru(f"$\\frac{{{b}^{{n+{k1}}} + {b}^{{n+{k2}}} + {b}^{{n+{k3}}}}}{{{b}^{{n+{t}}}}}$ ifadesinin değeri kaçtır?".replace("+0}", "}"),
                    katsayi, [katsayi * b, b ** (k1 + k2 + k3 - t), katsayi - 1, b ** (k1 - t)],
                    [f"Paydaki her terimi ${b}^{{n+{t}}}$ ile böl: ${b}^{{{k1 - t}}} + {b}^{{{k2 - t}}} + {b}^{{{k3 - t}}}$.".replace("+0}", "}"),
                     f"${b ** (k1 - t)} + {b ** (k2 - t)} + {b ** (k3 - t)} = {katsayi}$."], f"${katsayi}$")
    if f == 7:
        k = r.randint(5, 15)
        sec = r.sample([(2, 3), (3, 2), (2, 4), (4, 2), (3, 4), (2, 5)], 1)[0]
        tabanlar = r.sample([2, 3, 5, 6, 7], 3)
        usler = [r.choice([2, 3, 4]) for _ in range(3)]
        kontrol(len(set(t ** u for t, u in zip(tabanlar, usler))) == 3)
        degerler = {ad: t ** u for ad, t, u in zip("abc", tabanlar, usler)}
        ifade = ", ".join(f"${ad} = {t}^{{{u * k}}}$" for ad, t, u in zip("abc", tabanlar, usler))
        sira = sorted("abc", key=lambda x: degerler[x])
        dogru = " < ".join(sira)
        import itertools
        tum = [" < ".join(p) for p in itertools.permutations("abc")]
        return Soru(f"{ifade} olduğuna göre $a$, $b$, $c$ arasındaki sıralama aşağıdakilerden hangisidir?",
                    cozum=["Üsleri ortak bir sayıya göre yaz: " + ", ".join(
                        f"${ad} = ({t}^{{{u}}})^{{{k}}} = {t ** u}^{{{k}}}$" for ad, t, u in zip("abc", tabanlar, usler)),
                        f"Üsler eşit olduğundan tabanı büyük olan daha büyüktür: ${dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, tum))
    if f == 8:
        b = r.choice([2, 3, 5])
        n = r.randint(2, 6)
        k = r.randint(2, 5)
        v = k * b ** n
        return Soru(f"${' + '.join([f'{b}^{{{n}}}'] * k)}$ toplamı aşağıdakilerden hangisine eşittir?",
                    cozum=[f"Aynı terimden ${k}$ tane toplanıyor: ${k} \\cdot {b}^{{{n}}}$."], sonuc=f"${k} \\cdot {b}^{{{n}}}$",
                    **ifade_sec(f"{k} \\cdot {b}^{{{n}}}", [f"{b}^{{{n * k}}}", f"{b}^{{{n + k}}}", f"{k * b}^{{{n}}}",
                                                            f"{k}^{{{n}}}", f"{b}^{{{n}}} + {k}"]))
    if f == 9:
        a2 = r.choice([2, 3, 4, 5, 6])
        x = r.randint(-3, 3)
        kontrol(x != 0)
        k = r.randint(2, 5)
        v = F(a2) ** (x * k)
        kontrol(abs(v) < 5000 and (1 / v if v else 1) < 5000)
        return Soru(f"$a^{{x}} = {sayi(F(a2) ** x)}$ olduğuna göre $a^{{{k}x}}$ ifadesinin değeri kaçtır? ($a = {a2}$)",
                    v, [F(a2) ** (x + k), F(a2) ** x * k, F(a2) ** (x * (k - 1)), F(a2) ** (x * (k + 1))],
                    [f"$a^{{{k}x}} = (a^{{x}})^{{{k}}}$.", f"$({sayi(F(a2) ** x)})^{{{k}}} = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()


def m_(a, e):
    return f"{a}^{{{e}}}"


@K.aile(kod="MAT.9.1.1", sinif=9, unite=U9S, formlar=8,
        kazanim="Gerçek sayıların üslü ve köklü gösterimleriyle yapılan işlemlere dair muhakeme yapabilme")
def koklu(r, f):
    if f == 0:
        s = r.choice([2, 3, 5, 6, 7])
        k1, k2, k3 = r.sample(range(1, 7), 3)
        isa = r.choice([1, -1])
        sonuc = k1 + k2 + isa * k3
        kontrol(sonuc > 0)
        ifade = f"\\sqrt{{{k1 * k1 * s}}} + \\sqrt{{{k2 * k2 * s}}} {'+' if isa > 0 else '-'} \\sqrt{{{k3 * k3 * s}}}"
        dogru = kok_yaz(sonuc, s)
        return Soru(f"${ifade}$ işleminin sonucu aşağıdakilerden hangisidir?",
                    cozum=[f"Her kökü $a\\sqrt{{{s}}}$ biçiminde yaz: ${kok_yaz(k1, s)} + {kok_yaz(k2, s)} {'+' if isa > 0 else '-'} {kok_yaz(k3, s)}$.",
                           f"Benzer terimleri topla: $({k1} + {k2} {'+' if isa > 0 else '-'} {k3})\\sqrt{{{s}}} = {dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, [kok_yaz(sonuc + 1, s), kok_yaz(sonuc + 2, s) if sonuc > 2 else kok_yaz(sonuc + 3, s),
                                                           kok_yaz(k1 + k2 - isa * k3 if k1 + k2 - isa * k3 > 0 else sonuc + 4, s),
                                                           f"\\sqrt{{{(k1 * k1 + k2 * k2 + isa * k3 * k3) * s if (k1 * k1 + k2 * k2 + isa * k3 * k3) > 0 else 7}}}",
                                                           kok_yaz(sonuc, s + 1)]))
    if f == 1:
        s = r.choice([2, 3, 5])
        p, q = r.randint(1, 6), r.randint(1, 6)
        c = r.choice([2, 3, 4, 5, 6])
        num = p * q * s
        kontrol(num % c == 0)
        v = F(num, c)
        kontrol(v.denominator == 1)
        return Soru(f"$\\frac{{\\sqrt{{{p * p * s}}} \\cdot \\sqrt{{{q * q * s}}}}}{{{c}}}$ işleminin sonucu kaçtır?", v,
                    [v * 2, v + s, F(p * q, c), v - 1],
                    [f"$\\sqrt{{{p * p * s}}} \\cdot \\sqrt{{{q * q * s}}} = \\sqrt{{{p * p * q * q * s * s}}} = {p * q * s}$.",
                     f"${p * q * s} \\div {c} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 2:
        a, b = r.sample([2, 3, 5, 6, 7, 10, 11], 2)
        a, b = max(a, b), min(a, b)
        fark = a - b
        k = fark * r.randint(1, 4)
        c = k // fark
        dogru = f"{'' if c == 1 else c}(\\sqrt{{{a}}} + \\sqrt{{{b}}})"
        yanlis = [f"{'' if c == 1 else c}(\\sqrt{{{a}}} - \\sqrt{{{b}}})", f"{k}(\\sqrt{{{a}}} + \\sqrt{{{b}}})",
                  f"\\sqrt{{{a}}} + \\sqrt{{{b}}} + {c}", f"{c + 1}(\\sqrt{{{a}}} + \\sqrt{{{b}}})",
                  f"\\frac{{{k}}}{{{a + b}}}"]
        return Soru(f"$\\frac{{{k}}}{{\\sqrt{{{a}}} - \\sqrt{{{b}}}}}$ ifadesinin paydası rasyonel yapıldığında aşağıdakilerden hangisi elde edilir?",
                    cozum=[f"Pay ve paydayı eşleniği $\\sqrt{{{a}}} + \\sqrt{{{b}}}$ ile çarp.",
                           f"Payda: $(\\sqrt{{{a}}})^2 - (\\sqrt{{{b}}})^2 = {a} - {b} = {fark}$.",
                           f"$\\frac{{{k}(\\sqrt{{{a}}} + \\sqrt{{{b}}})}}{{{fark}}} = {dogru}$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, yanlis))
    if f == 3:
        s = r.choice([2, 3, 5, 6])
        p, q = r.sample(range(1, 6), 2)
        v = (p + q) ** 2 * s
        return Soru(f"$\\left(\\sqrt{{{p * p * s}}} + \\sqrt{{{q * q * s}}}\\right)^{{2}}$ ifadesinin değeri kaçtır?", v,
                    [(p * p + q * q) * s, v + s, (p + q) * s, v - 2 * s],
                    [f"$\\sqrt{{{p * p * s}}} = {kok_yaz(p, s)}$, $\\sqrt{{{q * q * s}}} = {kok_yaz(q, s)}$.",
                     f"Toplam: ${kok_yaz(p + q, s)}$.", f"Karesi: ${(p + q) ** 2} \\cdot {s} = {v}$."], f"${v}$")
    if f == 4:
        while True:
            n = r.randint(8, 300)
            a, b = kok_sadelestir(n)
            if a > 1 and b > 1:
                break
        return Soru(f"$\\sqrt{{{n}}} = a\\sqrt{{b}}$ olduğuna göre $a + b$ toplamı en çok kaçtır? ($a$ ve $b$ pozitif tam sayı)",
                    a + b, [a * b, n, a + b + 1, b], [f"$\\sqrt{{{n}}}$ ifadesinde $b$'nin en küçük olması için en büyük kare çarpanı dışarı çıkarırız.",
                                                      f"${n} = {a * a} \\cdot {b}$, $\\sqrt{{{n}}} = {kok_yaz(a, b)}$.",
                                                      f"Bu durumda $a = {a}$, $b = {b}$; ama $a+b$'nin en büyük değeri $a = 1$, $b = {n}$ için ${1 + n}$ olur."],
                    f"${1 + n}$") if False else Soru(
            f"$\\sqrt{{{n}}}$ sayısı $a\\sqrt{{b}}$ biçiminde en sade hâliyle yazıldığında $a + b$ toplamı kaçtır?",
            a + b, [a * b, a + b + 1, b * 2, a + b - 1],
            [f"${n}$ sayısını en büyük tam kare çarpanıyla yaz: ${n} = {a * a} \\cdot {b}$.",
             f"$\\sqrt{{{n}}} = {kok_yaz(a, b)}$, yani $a = {a}$, $b = {b}$.", f"$a + b = {a + b}$."], f"${a + b}$")
    if f == 5:
        a = r.randint(-8, 4)
        b = a + r.randint(3, 12)
        return Soru(f"${a} < x < {b}$ olduğuna göre $\\sqrt{{(x {'-' if a >= 0 else '+'} {abs(a)})^{{2}}}} + \\sqrt{{(x - {b})^{{2}}}}$ ifadesinin değeri kaçtır?".replace("x - 0", "x").replace("x + 0", "x"),
                    b - a, [a + b, b - a + 2, abs(a) + abs(b) if abs(a) + abs(b) != b - a else b - a + 1, 2 * b],
                    ["$\\sqrt{u^{2}} = |u|$ olduğundan ifade mutlak değerler toplamıdır.",
                     f"$x > {a}$ olduğundan $|x {'-' if a >= 0 else '+'} {abs(a)}| = x {'-' if a >= 0 else '+'} {abs(a)}$; $x < {b}$ olduğundan $|x - {b}| = {b} - x$.",
                     f"Toplam: $x {'-' if a >= 0 else '+'} {abs(a)} + {b} - x = {b - a}$."], f"${b - a}$")
    if f == 6:
        n = r.randint(5, 400)
        kontrol(int(math.isqrt(n)) ** 2 != n)
        a = math.isqrt(n)
        return Soru(f"$a < \\sqrt{{{n}}} < a + 1$ eşitsizliğini sağlayan $a$ tam sayısı kaçtır?", a,
                    [a + 1, a - 1, n // 2 if n // 2 not in (a, a + 1, a - 1) else a + 2, a + 3],
                    [f"${a}^{{2}} = {a * a}$ ve ${a + 1}^{{2}} = {(a + 1) ** 2}$.",
                     f"${a * a} < {n} < {(a + 1) ** 2}$ olduğundan ${a} < \\sqrt{{{n}}} < {a + 1}$."], f"$a = {a}$")
    if f == 7:
        p = r.randint(2, 6)
        q = r.choice([2, 3, 5])
        k = r.randint(2, 4)
        # (p√q)^k
        if k % 2 == 0:
            v = p ** k * q ** (k // 2)
            return Soru(f"$\\left({p}\\sqrt{{{q}}}\\right)^{{{k}}}$ ifadesinin değeri kaçtır?", v,
                        [p ** k * q, p * q ** (k // 2), v * q, (p * q) ** k // q if (p * q) ** k // q != v else v + 1],
                        [f"$\\left({p}\\sqrt{{{q}}}\\right)^{{{k}}} = {p}^{{{k}}} \\cdot (\\sqrt{{{q}}})^{{{k}}}$.",
                         f"$(\\sqrt{{{q}}})^{{{k}}} = {q if k == 2 else f'{q}^{{{k // 2}}}'}$; sonuç ${p ** k} \\cdot {q ** (k // 2)} = {v}$."], f"${v}$")
        raise Tekrar()
    raise Tekrar()


@K.aile(kod="MAT.9.1.2", sinif=9, unite=U9S, formlar=7, sekil=(4,),
        kazanim="Gerçek sayı aralıklarının gösteriminde ve aralıklarla ilgili işlemlerde küme sembol ve işlemlerinden yararlanabilme")
def aralik(r, f):
    def ar(a, b, ak, bk):
        return f"{'[' if ak else '('}{a}, {b}{']' if bk else ')'}"

    def tamsayilar(a, b, ak, bk):
        return [x for x in range(a, b + 1) if (x > a or ak) and (x < b or bk)]

    a, b = sorted(r.sample(range(-9, 10), 2))
    c, d = sorted(r.sample(range(-9, 10), 2))
    ak, bk, ck, dk = (r.random() < 0.5 for _ in range(4))
    A = set(tamsayilar(a, b, ak, bk))
    B = set(tamsayilar(c, d, ck, dk))
    if f in (0, 1, 2, 3):
        if f == 0:
            S, ad, isl = A & B, "A \\cap B", "kesişim"
        elif f == 1:
            S, ad, isl = A | B, "A \\cup B", "birleşim"
            kontrol(max(a, c) <= min(b, d))   # birleşim tek aralık olsun
        elif f == 2:
            S, ad, isl = A - B, "A \\setminus B", "fark"
        else:
            S, ad, isl = A & B, "A \\cap B", "kesişim"
        kontrol(len(S) >= 1)
        if f == 3:
            v = sum(S)
            soru = f"$A = {ar(a, b, ak, bk)}$ ve $B = {ar(c, d, ck, dk)}$ olduğuna göre ${ad}$ kümesindeki tam sayıların toplamı kaçtır?"
            cel = [sum(A), sum(B), v + max(S), v - min(S) if min(S) else v + 1]
        else:
            v = len(S)
            soru = f"$A = {ar(a, b, ak, bk)}$ ve $B = {ar(c, d, ck, dk)}$ olduğuna göre ${ad}$ kümesinde kaç tane tam sayı vardır?"
            cel = [v + 1, v - 1 if v > 1 else v + 2, len(A), len(B), v + 2]
        return Soru(soru, v, cel, [f"$A$'daki tam sayılar: ${kume(sorted(A))}$." if len(A) < 16 else
                                   f"$A$ aralığı ${ar(a, b, ak, bk)}$; köşeli parantez uç noktayı dahil eder.",
                                   f"$B$'deki tam sayılar: ${kume(sorted(B))}$." if len(B) < 16 else
                                   f"$B$ aralığı ${ar(c, d, ck, dk)}$.",
                                   f"${ad}$ ({isl}) kümesindeki tam sayılar: ${kume(sorted(S))}$."],
                     f"${v}$", ipucu="Önce her aralıktaki tam sayıları uç noktaların dahil olup olmadığına dikkat ederek yaz.")
    if f == 5 or f == 6:
        p = r.randint(2, 5)
        q = r.randint(-6, 6)
        s = r.randint(-8, 8)
        # p x + q > s  → x > (s-q)/p ; sistem: ikinci eşitsizlik
        lo = F(s - q, p)
        t = r.randint(2, 4)
        u = r.randint(-5, 5)
        w = r.randint(5, 30)
        hi = F(w - u, t)
        kontrol(hi - lo >= 2)
        S = [x for x in range(math.floor(lo) - 1, math.ceil(hi) + 2) if x > lo and x <= hi]
        kontrol(1 <= len(S) <= 15)
        if f == 5:
            v = len(S)
            soru = f"${dogrusal(p, q)} > {s}$ ve ${dogrusal(t, u)} \\le {w}$ eşitsizliklerini birlikte sağlayan kaç tane $x$ tam sayısı vardır?"
        else:
            v = sum(S)
            soru = f"${dogrusal(p, q)} > {s}$ ve ${dogrusal(t, u)} \\le {w}$ eşitsizliklerini birlikte sağlayan $x$ tam sayılarının toplamı kaçtır?"
        return Soru(soru, v, [v + 1, v - 1, v + S[-1] if f == 6 else v + 2, v - S[0] if f == 6 and S[0] else v + 3],
                    [f"Birinci eşitsizlik: ${p}x > {s - q} \\Rightarrow x > {sayi(lo)}$.",
                     f"İkinci eşitsizlik: ${t}x \\le {w - u} \\Rightarrow x \\le {sayi(hi)}$.",
                     f"Ortak çözüm: ${sayi(lo)} < x \\le {sayi(hi)}$; tam sayılar ${', '.join(map(str, S))}$."],
                    f"${v}$")
    if f == 4:
        kontrol(len(A & B) >= 1 and not (A <= B) and not (B <= A))
        S = A & B
        v = sum(S)
        lo, hi = min(a, c) - 1, max(b, d) + 1
        return Soru("Sayı doğrusunda gösterilen $A$ (mavi) ve $B$ (kırmızı) aralıklarının kesişimindeki tam sayıların toplamı kaçtır? (Dolu nokta uç noktanın dahil olduğunu, boş nokta dahil olmadığını gösterir.)",
                    v, [sum(A), sum(B), v + 1, v - 1, sum(A | B)],
                    [f"Mavi aralık $A = {ar(a, b, ak, bk)}$, kırmızı aralık $B = {ar(c, d, ck, dk)}$.",
                     f"Kesişim tam sayıları: ${', '.join(map(str, sorted(S)))}$.", f"Toplam: ${v}$."], f"${v}$",
                    sekil=("sayi_dogrusu", dict(xmin=lo, xmax=hi, araliklar=[(a, b, ak, bk, "#1f4e9a"), (c, d, ck, dk, "#c0392b")])),
                    verilenler=f"Mavi aralık ${ar(a, b, ak, bk)}$, kırmızı aralık ${ar(c, d, ck, dk)}$.")
    raise Tekrar()


@K.aile(kod="MAT.9.1.2", sinif=9, unite=U9S, formlar=1, sekil=(0,),
        kazanim="Gerçek sayı aralıklarının gösteriminde ve aralıklarla ilgili işlemlerde küme sembol ve işlemlerinden yararlanabilme")
def aralik_oku(r, f):
    a, b = sorted(r.sample(range(-7, 8), 2))
    kontrol(b - a >= 2)
    ak, bk = r.random() < 0.5, r.random() < 0.5
    sol = "\\le" if ak else "<"
    sag = "\\le" if bk else "<"
    dogru = f"{a} {sol} x {sag} {b}"
    ters = lambda o: "<" if o == "\\le" else "\\le"
    yanlis = [f"{a} {ters(sol)} x {sag} {b}", f"{a} {sol} x {ters(sag)} {b}", f"{a} {ters(sol)} x {ters(sag)} {b}",
              f"{a - 1} {sol} x {sag} {b}", f"{a} {sol} x {sag} {b + 1}"]
    return Soru("Sayı doğrusunda gösterilen aralık aşağıdaki eşitsizliklerden hangisiyle ifade edilir? (Dolu nokta dahil, boş nokta hariç)",
                cozum=[f"Sol uç ${a}$ {'dolu (dahil)' if ak else 'boş (hariç)'}, sağ uç ${b}$ {'dolu (dahil)' if bk else 'boş (hariç)'}.",
                       f"Aralık: ${dogru}$."], sonuc=f"${dogru}$", sekil=("sayi_dogrusu", dict(xmin=a - 2, xmax=b + 2, araliklar=[(a, b, ak, bk, "#1f4e9a")])),
                verilenler=f"Aralığın uçları ${a}$ ve ${b}$.", **ifade_sec(dogru, yanlis))


@K.aile(kod="MAT.9.1.3", sinif=9, unite=U9S, formlar=7,
        kazanim="Farklı sayı kümelerinin özellikleri hakkında muhakeme yapabilme")
def sayi_kumeleri(r, f):
    if f == 0:
        kareler = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144]
        irr = r.choice([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 18, 20])
        rasyoneller = [f"\\sqrt{{{k}}}" for k in r.sample(kareler, 2)] + [
            f"\\frac{{{r.randint(1, 9)}}}{{{r.randint(2, 9)}}}", f"0{{,}}{r.randint(1, 9)}\\overline{{{r.randint(1, 9)}}}",
            f"\\sqrt{{\\frac{{{r.choice([1, 4, 9])}}}{{{r.choice([16, 25, 36])}}}}}", f"-{r.randint(2, 30)}",
            f"\\frac{{\\sqrt{{{irr * 4}}}}}{{\\sqrt{{{irr}}}}}"]
        dogru = r.choice([f"\\sqrt{{{irr}}}", f"{r.randint(2, 5)} + \\sqrt{{{irr}}}", "\\pi", f"\\frac{{\\sqrt{{{irr}}}}}{{2}}"])
        sec = r.sample(rasyoneller, 4)
        return Soru("Aşağıdaki sayılardan hangisi irrasyoneldir?",
                    cozum=["Rasyonel sayılar $\\frac{a}{b}$ ($a, b$ tam sayı, $b \\ne 0$) biçiminde yazılabilir; tam kare sayıların karekökleri ve devirli ondalıklar rasyoneldir.",
                           f"${dogru}$ ise iki tam sayının oranı olarak yazılamaz; irrasyoneldir."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, sec))
    if f == 1:
        a = r.randint(1, 9)
        b = r.randint(0, 9)
        kontrol(a != b)
        # 0,a\overline{b} = (10a + b - a)/90
        v = F(10 * a + b - a, 90)
        return Soru(f"$0{{,}}{a}\\overline{{{b}}}$ devirli ondalık sayısının rasyonel sayı karşılığı aşağıdakilerden hangisidir?", v,
                    [F(10 * a + b, 90), F(10 * a + b, 99), F(10 * a + b - a, 99), F(a * 10 + b, 100)],
                    ["Devirli ondalık kuralı: pay = (virgülden sonraki tüm rakamların oluşturduğu sayı) − (devretmeyen kısım); payda = devreden basamak sayısı kadar 9 ve devretmeyen basamak sayısı kadar 0.",
                     f"$\\frac{{{10 * a + b} - {a}}}{{90}} = \\frac{{{10 * a + b - a}}}{{90}} = {sayi(v)}$."], f"${sayi(v)}$",
                    sirali=False)
    if f in (2, 5):
        n = r.choice([3, 4, 5, 6, 7])
        tek = f == 2
        bas = r.randrange(1 if tek else 2, 80, 2)
        terimler = [bas + 2 * i for i in range(n)]
        S = sum(terimler)
        hedef = r.choice(["en büyüğü", "en küçüğü"])
        v = terimler[-1] if hedef == "en büyüğü" else terimler[0]
        return Soru(f"Ardışık {n} {'tek' if tek else 'çift'} sayının toplamı ${S}$ olduğuna göre bu sayıların {hedef} kaçtır?", v,
                    [terimler[0] if v == terimler[-1] else terimler[-1], S // n, v + 2, v - 2],
                    [f"Ardışık {n} {'tek' if tek else 'çift'} sayının ortalaması ortadaki terimdir (terim sayısı çiftse ortadaki iki terimin ortalaması): ${S} \\div {n} = {sayi(F(S, n))}$.",
                     f"Sayılar: ${', '.join(map(str, terimler))}$."], f"${v}$")
    if f == 3:
        a_tek = r.random() < 0.5
        tek_ad, cift_ad = ("a", "b") if a_tek else ("b", "a")
        adaylar = [(f"{tek_ad} + {cift_ad}", True), (f"{tek_ad} \\cdot {cift_ad}", False), (f"{tek_ad}^{{2}} + {cift_ad}", True),
                   (f"{cift_ad}^{{2}} + {tek_ad}", True), (f"{tek_ad} \\cdot {cift_ad} + {cift_ad}", False),
                   (f"{tek_ad}^{{2}} + {tek_ad}", False), (f"2{tek_ad} + {cift_ad}", False), (f"{tek_ad} + 2{cift_ad} + 1", False),
                   (f"{cift_ad}^{{3}}", False), (f"3{tek_ad} + {cift_ad}", True)]
        tekler = [x for x, t in adaylar if t]
        ciftler = [x for x, t in adaylar if not t]
        dogru = r.choice(tekler)
        return Soru(f"${tek_ad}$ tek, ${cift_ad}$ çift tam sayı olduğuna göre aşağıdakilerden hangisi kesinlikle tek sayıdır?",
                    cozum=["Tek + çift = tek, tek · çift = çift, tek · tek = tek, çift + çift = çift kurallarını kullan.",
                           f"${dogru}$ ifadesi bu kurallara göre tektir; diğer şıklar çifttir."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, r.sample(ciftler, 4)))
    if f == 4:
        a = r.randint(1, 80)
        b = a + r.randint(10, 40)
        S = [x for x in range(a, b + 1) if asal_mi(x)]
        kontrol(len(S) >= 2)
        return Soru(f"${a}$ ile ${b}$ arasındaki ({a} ve {b} dahil) asal sayıların sayısı kaçtır?", len(S),
                    [len(S) + 1, len(S) - 1, len(S) + 2, len(S) + 3],
                    [f"Asal sayılar yalnızca 1'e ve kendisine bölünen, 1'den büyük doğal sayılardır.",
                     f"Aralıktaki asallar: ${', '.join(map(str, S))}$."], f"${len(S)}$")
    if f == 6:
        a, b = r.sample(range(2, 15), 2)
        c, d = r.sample(range(2, 15), 2)
        x, y = F(a, b), F(c, d)
        kontrol(x != y and x.denominator > 1 and y.denominator > 1)
        v = x + y
        return Soru(f"$\\frac{{{a}}}{{{b}}} + \\frac{{{c}}}{{{d}}}$ işleminin sonucu kaçtır?", v,
                    [F(a + c, b + d), x * y, v + 1, F(a * d + c, b * d)],
                    [f"Paydaları eşitle: ortak payda $\\mathrm{{EKOK}}({b}, {d}) = {math.lcm(b, d)}$.",
                     f"$\\frac{{{a}}}{{{b}}} + \\frac{{{c}}}{{{d}}} = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()


@K.aile(kod="MAT.9.1.4", sinif=9, unite=U9S, formlar=6,
        kazanim="Gerçek sayıların işlem özelliklerini cebirsel olarak ifade etmede analojik akıl yürütebilme")
def islem(r, f):
    p, q, s = r.randint(1, 4), r.randint(1, 4), r.choice([-1, 1])
    if f == 0:
        x, y, z = r.randint(-4, 6), r.randint(-4, 6), r.randint(-4, 6)
        op = lambda a, b: p * a + q * b + s * a * b
        t = op(x, y)
        v = op(t, z)
        tanim = f"a \\triangle b = {p if p > 1 else ''}a + {q if q > 1 else ''}b {'+' if s > 0 else '-'} ab"
        return Soru(f"Gerçek sayılar kümesinde $\\triangle$ işlemi ${tanim}$ biçiminde tanımlanıyor. Buna göre $({isaretli(x)} \\triangle {isaretli(y)}) \\triangle {isaretli(z)}$ işleminin sonucu kaçtır?",
                    v, [op(x, op(y, z)), t, v + 1, op(z, t)],
                    [f"Önce parantez: ${isaretli(x)} \\triangle {isaretli(y)} = {p}\\cdot{isaretli(x)} + {q}\\cdot{isaretli(y)} {'+' if s > 0 else '-'} {isaretli(x)}\\cdot{isaretli(y)} = {t}$.",
                     f"Sonra ${isaretli(t)} \\triangle {isaretli(z)} = {p}\\cdot{isaretli(t)} + {q}\\cdot{isaretli(z)} {'+' if s > 0 else '-'} {isaretli(t)}\\cdot{isaretli(z)} = {v}$."], f"${v}$")
    sem = r.choice(["*", "\\triangle", "\\odot", "\\square", "\\diamond", "\\oplus"])
    if f == 1:
        k = r.randint(-9, 9)
        kontrol(k != 0)
        return Soru(f"Gerçek sayılar kümesinde $a {sem} b = a + b {'-' if k > 0 else '+'} {abs(k)}$ işlemi tanımlanıyor. Bu işlemin birim (etkisiz) elemanı kaçtır?",
                    k, [-k, 0, 2 * k, k + 1],
                    [f"Birim eleman $e$ için her $a$'da $a {sem} e = a$ olmalı.", f"$a + e {'-' if k > 0 else '+'} {abs(k)} = a \\Rightarrow e = {k}$."], f"$e = {k}$")
    if f == 2:
        k = r.randint(-6, 6)
        t = r.randint(-9, 12)
        kontrol(k != 0)
        v = 2 * k - t
        return Soru(f"Gerçek sayılar kümesinde $a {sem} b = a + b {'-' if k > 0 else '+'} {abs(k)}$ işlemi tanımlanıyor. Buna göre ${t}$ sayısının bu işleme göre tersi kaçtır?",
                    v, [-t, k - t, v + 1, 2 * k + t],
                    [f"Birim eleman: $a + e {'-' if k > 0 else '+'} {abs(k)} = a \\Rightarrow e = {k}$.",
                     f"${t}$ sayısının tersi $x$ ise ${isaretli(t)} {sem} x = {k}$: ${t} + x {'-' if k > 0 else '+'} {abs(k)} = {k}$.",
                     f"$x = {v}$."], f"${v}$")
    if f == 3:
        c = r.randint(1, 6)
        b = r.randint(2, 12)
        v = b - c
        kontrol(v != 0)
        return Soru(f"$a {sem} b = (m + {c})a + {b}b {r.choice(['-', '+'])} ab$ işlemi değişme özelliğine sahip olduğuna göre $m$ kaçtır?",
                    v, [b, b + c, -v, c],
                    [f"Değişme özelliği için $a {sem} b = b {sem} a$ olmalı; $ab$ terimi simetrik olduğundan $a$ ve $b$'nin katsayıları eşit olmalı.",
                     f"$m + {c} = {b} \\Rightarrow m = {v}$."], f"$m = {v}$")
    if f == 4:
        c = r.randint(2, 5)
        d = r.randint(-5, 5)
        x = r.randint(-6, 9)
        tt = r.randint(2, 5)
        sonuc = c * x + d * tt
        return Soru(f"$x \\square y = {c}x {'+' if d >= 0 else '-'} {abs(d)}y$ işlemine göre $x \\square {tt} = {sonuc}$ olduğuna göre $x$ kaçtır?".replace("+ 0y", "").replace("- 0y", ""),
                    x, [x + 1, -x if x else 2, sonuc - d * tt, x - 2],
                    [f"$x \\square {tt} = {c}x {'+' if d >= 0 else '-'} {abs(d * tt)}$.", f"${c}x {'+' if d >= 0 else '-'} {abs(d * tt)} = {sonuc} \\Rightarrow x = {x}$."], f"$x = {x}$")
    if f == 5:
        # mod işlemi tablosu benzeri: a ⊕ b = a + b nin 5 ile bölümünden kalan
        mm = r.choice([4, 5, 6, 7])
        a, b, c = r.randint(1, 20), r.randint(1, 20), r.randint(1, 20)
        v = ((a + b) % mm + c) % mm
        return Soru(f"$a \\oplus b$ işlemi \"$a + b$ toplamının ${mm}$ ile bölümünden kalan\" olarak tanımlanıyor. Buna göre $({a} \\oplus {b}) \\oplus {c}$ kaçtır?",
                    v, [(a + b + c) % (mm + 1), (a + b) % mm, (v + 1) % mm, (a * b + c) % mm],
                    [f"${a} + {b} = {a + b}$, ${mm}$ ile bölümünden kalan ${(a + b) % mm}$.",
                     f"${(a + b) % mm} + {c} = {(a + b) % mm + c}$, ${mm}$ ile bölümünden kalan ${v}$."], f"${v}$", sirali=False)
    raise Tekrar()


@K.aile(kod="MAT.9.E6", sinif=9, unite=U9E, formlar=10, kazanim="Özdeşlikler ve çarpanlara ayırma")
def ozdeslik(r, f):
    if f == 0:
        a, b = r.randint(-6, 9), r.randint(-6, 9)
        s, p = a + b, a * b
        v = s * s - 2 * p
        return Soru(f"$a + b = {s}$ ve $a \\cdot b = {p}$ olduğuna göre $a^{{2}} + b^{{2}}$ kaçtır?", v,
                    [s * s + 2 * p, s * s - p, s * s, v + 2],
                    ["$(a+b)^{2} = a^{2} + 2ab + b^{2}$ özdeşliğinden $a^{2} + b^{2} = (a+b)^{2} - 2ab$.",
                     f"${isaretli(s)}^{{2}} - 2\\cdot{isaretli(p)} = {s * s} {'-' if p >= 0 else '+'} {abs(2 * p)} = {v}$."], f"${v}$")
    if f == 1:
        a, b = r.randint(-6, 9), r.randint(-6, 9)
        d, p = a - b, a * b
        v = d * d + 2 * p
        return Soru(f"$a - b = {d}$ ve $a \\cdot b = {p}$ olduğuna göre $a^{{2}} + b^{{2}}$ kaçtır?", v,
                    [d * d - 2 * p, d * d + p, d * d, v - 1],
                    ["$(a-b)^{2} = a^{2} - 2ab + b^{2}$ olduğundan $a^{2} + b^{2} = (a-b)^{2} + 2ab$.",
                     f"${isaretli(d)}^{{2}} + 2\\cdot{isaretli(p)} = {v}$."], f"${v}$")
    if f == 2:
        t = r.randint(2, 12) * r.choice([1, -1])
        d = r.choice(["x", "a", "y", "m"])
        if r.random() < 0.5:
            v = t * t - 2
            return Soru(f"${d} + \\frac{{1}}{{{d}}} = {t}$ olduğuna göre ${d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}}$ kaçtır?", v,
                        [t * t + 2, t * t, t * t - 1, 2 * t],
                        [f"Eşitliğin iki tarafının karesini al: $\\left({d} + \\frac{{1}}{{{d}}}\\right)^{{2}} = {d}^{{2}} + 2 + \\frac{{1}}{{{d}^{{2}}}}$.",
                         f"${t * t} = {d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}} + 2 \\Rightarrow {d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}} = {v}$."], f"${v}$")
        v = t * t + 2
        return Soru(f"${d} - \\frac{{1}}{{{d}}} = {t}$ olduğuna göre ${d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}}$ kaçtır?", v,
                    [t * t - 2, t * t, t * t + 1, 2 * t],
                    [f"Eşitliğin iki tarafının karesini al: $\\left({d} - \\frac{{1}}{{{d}}}\\right)^{{2}} = {d}^{{2}} - 2 + \\frac{{1}}{{{d}^{{2}}}}$.",
                     f"${t * t} = {d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}} - 2 \\Rightarrow {d}^{{2}} + \\frac{{1}}{{{d}^{{2}}}} = {v}$."], f"${v}$")
    if f == 3:
        a, b = r.randint(1, 15), r.randint(1, 15)
        kontrol(a != b and a + b != 0)
        fark, top = a * a - b * b, a + b
        v = a - b
        return Soru(f"$a^{{2}} - b^{{2}} = {fark}$ ve $a + b = {top}$ olduğuna göre $a - b$ kaçtır?", v,
                    [fark - top, -v, top - v if top - v != v else v + 3, v + 1],
                    ["İki kare farkı: $a^{2} - b^{2} = (a - b)(a + b)$.", f"${fark} = (a - b) \\cdot {top} \\Rightarrow a - b = {v}$."], f"${v}$")
    if f == 4:
        k = r.randint(1, 9)
        x = r.choice(["x", "a", "y", "t"])
        s_ = r.choice([1, -1])          # payda x^2 + s*k*x
        ortak, kalan = (f"{x} + {k}", f"{x} - {k}") if s_ > 0 else (f"{x} - {k}", f"{x} + {k}")
        dogru = f"\\frac{{{kalan}}}{{{x}}}"
        yanlis = [f"\\frac{{{ortak}}}{{{x}}}", kalan, f"\\frac{{{kalan}}}{{{ortak}}}", f"\\frac{{1}}{{{x}}}", f"\\frac{{{x}}}{{{kalan}}}"]
        return Soru(f"$\\frac{{{x}^{{2}} - {k * k}}}{{{x}^{{2}} {'+' if s_ > 0 else '-'} {k if k > 1 else ''}{x}}}$ ifadesinin sadeleştirilmiş biçimi aşağıdakilerden hangisidir?",
                    cozum=[f"Pay: ${x}^{{2}} - {k * k} = ({x} - {k})({x} + {k})$.", f"Payda: ${x}^{{2}} {'+' if s_ > 0 else '-'} {k if k > 1 else ''}{x} = {x}({ortak})$.",
                           f"Ortak çarpan $({ortak})$ sadeleşir: ${dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 5:
        p, q = r.sample([x for x in range(-9, 10) if x != 0], 2)
        b, c = -(p + q), p * q
        ifade = polinom([1, b, c])
        dogru = f"x {'-' if p > 0 else '+'} {abs(p)}"
        yanlis = [f"x {'+' if p > 0 else '-'} {abs(p)}", f"x {'+' if q > 0 else '-'} {abs(q)}", f"x {'-' if p + q > 0 else '+'} {abs(p + q) or 1}",
                  f"x {'+' if c > 0 else '-'} {abs(c)}", f"x - {abs(p) + abs(q)}"]
        kontrol(len({dogru, *yanlis}) == 6 and f"x {'-' if q > 0 else '+'} {abs(q)}" not in yanlis)
        return Soru(f"${ifade}$ ifadesinin çarpanlarından biri aşağıdakilerden hangisidir?",
                    cozum=[f"Çarpımı ${c}$, toplamı ${-b}$ olan iki sayı ${p}$ ve ${q}$'dur.",
                           f"${ifade} = (x {'-' if p > 0 else '+'} {abs(p)})(x {'-' if q > 0 else '+'} {abs(q)})$."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, yanlis))
    if f == 6:
        a = r.randint(20, 300)
        d = r.randint(1, 6)
        v = (a + d) ** 2 - (a - d) ** 2
        return Soru(f"${a + d}^{{2}} - {a - d}^{{2}}$ işleminin sonucu kaçtır?", v,
                    [v // 2, v + 4 * d, 2 * a * d, (2 * d) ** 2],
                    [f"İki kare farkı: $({a + d} - {a - d})({a + d} + {a - d})$.", f"$= {2 * d} \\cdot {2 * a} = {v}$."], f"${v}$")
    if f == 7:
        p = r.randint(1, 6)
        q = r.randint(1, 9) * r.choice([1, -1])
        v = q * q
        return Soru(f"${p * p}x^{{2}} {'-' if q > 0 else '+'} {abs(2 * p * q)}x + k$ ifadesi bir tam kare olduğuna göre $k$ kaçtır?".replace(" 1x", " x"),
                    v, [2 * v, abs(q), v + 1, p * p * v if p > 1 else v + 4],
                    [f"$(ax - b)^{{2}} = a^{{2}}x^{{2}} - 2abx + b^{{2}}$ biçimine benzet: $a = {p}$.",
                     f"$2 \\cdot {p} \\cdot b = {abs(2 * p * q)} \\Rightarrow b = {abs(q)}$.", f"$k = b^{{2}} = {v}$."], f"$k = {v}$")
    if f == 8:
        a, b = r.randint(-5, 8), r.randint(-5, 8)
        kontrol(a != b)
        s, p = a + b, a * b
        v = s ** 3 - 3 * p * s
        return Soru(f"$a + b = {s}$ ve $ab = {p}$ olduğuna göre $a^{{3}} + b^{{3}}$ kaçtır?", v,
                    [s ** 3, s ** 3 + 3 * p * s, s ** 3 - p * s, v + 1],
                    ["$a^{3} + b^{3} = (a + b)^{3} - 3ab(a + b)$.", f"${isaretli(s)}^{{3}} - 3\\cdot{isaretli(p)}\\cdot{isaretli(s)} = {s ** 3} {'-' if 3 * p * s >= 0 else '+'} {abs(3 * p * s)} = {v}$."], f"${v}$")
    if f == 9:
        x = r.randint(2, 9)
        y = r.randint(1, x - 1) if x > 1 else 1
        kontrol(x != y)
        v = F(x * x - y * y, x - y)
        return Soru(f"$\\frac{{{x * 1000 + y}^{{2}} - {y}^{{2}}}}{{{x * 1000 + y} + {y}}}$ işleminin sonucu kaçtır?".replace("^{2} - ", "^{2} - ") if False else
                    f"$x = {x}$ ve $y = {y}$ olduğuna göre $\\frac{{x^{{2}} - y^{{2}}}}{{x - y}}$ ifadesinin değeri kaçtır?",
                    v, [x - y, x * y, v + 1, x * x - y * y],
                    ["$\\frac{x^{2} - y^{2}}{x - y} = \\frac{(x - y)(x + y)}{x - y} = x + y$.", f"$x + y = {x} + {y} = {x + y}$."], f"${x + y}$")
    raise Tekrar()


@K.aile(kod="MAT.9.E2", sinif=9, unite=U9E, formlar=8, kazanim="Basamak analizi, rasyonel ve ondalık sayılar")
def basamak(r, f):
    X, Y = r.choice(HARF_CIFT)
    if f == 0:
        A, B = r.sample(range(1, 10), 2)
        s = 11 * (A + B)
        return Soru(f"${X}{Y}$ ve ${Y}{X}$ iki basamaklı doğal sayılardır. ${X}{Y} + {Y}{X} = {s}$ olduğuna göre ${X} + {Y}$ kaçtır?", A + B,
                    [s // 10, A + B + 1, A + B - 1, 2 * (A + B)],
                    [f"Çözümle: ${X}{Y} = 10{X} + {Y}$, ${Y}{X} = 10{Y} + {X}$.", f"Toplam $11({X} + {Y}) = {s} \\Rightarrow {X} + {Y} = {A + B}$."], f"${A + B}$")
    if f == 1:
        A, B = r.sample(range(1, 10), 2)
        A, B = max(A, B), min(A, B)
        d = 9 * (A - B)
        return Soru(f"${X}{Y}$ ve ${Y}{X}$ iki basamaklı doğal sayılardır. ${X}{Y} - {Y}{X} = {d}$ olduğuna göre ${X} - {Y}$ kaçtır?", A - B,
                    [d // 10 if d // 10 != A - B else A - B + 2, A - B + 1, A + B, 9],
                    [f"${X}{Y} - {Y}{X} = (10{X} + {Y}) - (10{Y} + {X}) = 9({X} - {Y})$.", f"$9({X} - {Y}) = {d} \\Rightarrow {X} - {Y} = {A - B}$."], f"${A - B}$")
    if f == 2:
        kosul = r.choice(["çift", "tek", "5 ile bölünebilen", "3 ile bölünebilen", "4 ile bölünebilen", "9 ile bölünebilen",
                          "6 ile bölünebilen", "11 ile bölünebilen"])
        tur = r.choice(["en büyük", "en küçük"])
        bas = r.choice([3, 3, 4])
        uc = [n for n in range(10 ** (bas - 1), 10 ** bas) if len(set(str(n))) == bas]
        bolen = int(kosul.split()[0]) if kosul[0].isdigit() else None
        sec = [n for n in uc if (kosul == "çift" and n % 2 == 0) or (kosul == "tek" and n % 2) or
               (bolen and n % bolen == 0)]
        v = max(sec) if tur == "en büyük" else min(sec)
        diger_tur = "en küçük" if tur == "en büyük" else "en büyük"
        return Soru(f"Rakamları birbirinden farklı {'üç' if bas == 3 else 'dört'} basamaklı {tur} {kosul} doğal sayı kaçtır?", v,
                    [max(uc) if tur == "en büyük" else min(uc), v - 2 if tur == "en büyük" else v + 2, v - 10 if tur == "en büyük" else v + 10,
                     v - 1 if v - 1 not in sec else v - 3],
                    [f"{tur.capitalize()} sayı için yüzler basamağından başlayarak {'en büyük' if tur == 'en büyük' else 'en küçük'} uygun rakamları seç; rakamlar farklı olmalı ve sayı {kosul} olmalı.",
                     f"Bu koşulları sağlayan {tur} sayı ${v}$'dir."], f"${v}$", zorluk=1) if kosul else None
    if f == 3:
        a, b, c = r.randint(1, 9), r.randint(1, 9), r.choice([1, 2, 4, 5])
        pay = F(a, 10) + F(b, 100)
        v = pay / F(c, 100)
        kontrol(v.denominator == 1)
        return Soru(f"$\\frac{{0{{,}}{a} + 0{{,}}0{b}}}{{0{{,}}0{c}}}$ işleminin sonucu kaçtır?", v,
                    [v / 10, v * 10, F(a + b, c), v + 1],
                    [f"Pay: $0{{,}}{a} + 0{{,}}0{b} = {sayi(float(pay))}$.", f"Pay ve paydayı 100 ile çarp: $\\frac{{{10 * a + b}}}{{{c}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        import itertools
        while True:
            kes = [F(r.randint(1, 12), r.randint(2, 13)) for _ in range(3)]
            if len(set(kes)) == 3 and all(0 < k < 1 for k in kes) and all(k.denominator > 1 for k in kes):
                break
        ad = dict(zip("abc", kes))
        sira = sorted("abc", key=lambda x: ad[x])
        dogru = " < ".join(sira)
        tum = [" < ".join(p) for p in itertools.permutations("abc")]
        return Soru(f"$a = {sayi(kes[0])}$, $b = {sayi(kes[1])}$, $c = {sayi(kes[2])}$ sayılarının doğru sıralanışı aşağıdakilerden hangisidir?",
                    cozum=["Kesirleri ondalık yaklaşık değerleriyle ya da ortak paydayla karşılaştır: " +
                           ", ".join(f"${k} \\approx {sayi(round(float(v), 3), 3)}$" for k, v in ad.items()), f"Sıralama: ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, tum))
    if f == 5:
        A = r.randint(2, 9)
        C = r.randint(1, A - 1) if A > 1 else 1
        d = 99 * (A - C)
        P, Q, R = r.choice([("A", "B", "C"), ("K", "L", "M"), ("a", "b", "c"), ("x", "y", "z"), ("D", "E", "F")])
        soru_t = r.choice(["fark", "toplam"])
        if soru_t == "fark":
            return Soru(f"${P}{Q}{R}$ ve ${R}{Q}{P}$ üç basamaklı doğal sayılardır. ${P}{Q}{R} - {R}{Q}{P} = {d}$ olduğuna göre ${P} - {R}$ kaçtır?", A - C,
                        [d // 100, A - C + 1, 9, A - C + 2 if A - C + 2 != d // 100 else A - C + 3],
                        [f"Çözümle: ${P}{Q}{R} - {R}{Q}{P} = (100{P} + 10{Q} + {R}) - (100{R} + 10{Q} + {P}) = 99({P} - {R})$.", f"$99({P} - {R}) = {d} \\Rightarrow {P} - {R} = {A - C}$."], f"${A - C}$")
        B = r.randint(0, 9)
        t = 101 * (A + C) + 20 * B
        return Soru(f"${P}{Q}{R}$ ve ${R}{Q}{P}$ üç basamaklı doğal sayılardır. ${Q} = {B}$ ve ${P} + {R} = {A + C}$ olduğuna göre ${P}{Q}{R} + {R}{Q}{P}$ toplamı kaçtır?", t,
                    [t - 20 * B if B else t + 10, 101 * (A + C), t + 101, t - 101],
                    [f"${P}{Q}{R} + {R}{Q}{P} = 101({P} + {R}) + 20{Q}$.", f"$101 \\cdot {A + C} + 20 \\cdot {B} = {t}$."], f"${t}$")
    if f == 6:
        p, q = r.randint(2, 7), r.randint(2, 7)
        k = r.randint(15, 60)
        ciftler = [(a, b) for a in range(10) for b in range(10) if p * a + q * b == k]
        kontrol(len(ciftler) >= 2)
        v = max(a + b for a, b in ciftler)
        mn = min(a + b for a, b in ciftler)
        kontrol(v != mn)
        return Soru(f"$a$ ve $b$ birer rakamdır. ${p}a + {q}b = {k}$ olduğuna göre $a + b$ toplamı en çok kaçtır?", v,
                    [mn, v + 1, v - 1 if v - 1 != mn else v + 2, 18],
                    [f"Eşitliği sağlayan rakam çiftleri $(a, b)$: " + ", ".join(f"$({a}, {b})$" for a, b in ciftler) + ".",
                     f"Bu çiftlerden en büyük toplam ${v}$."], f"${v}$")
    if f == 7:
        A, B, C = r.randint(1, 9), r.randint(0, 9), r.randint(0, 9)
        n = 100 * A + 10 * B + C
        k = r.choice([2, 3, 4, 5])
        v = n * k
        return Soru(f"Üç basamaklı $ABC$ sayısı için $A = {A}$, $B = {B}$, $C = {C}$ olduğuna göre $ABC \\cdot {k}$ çarpımı kaçtır?",
                    v, [v + k, v - k, (A + B + C) * k, v + 10 * k],
                    [f"$ABC = 100\\cdot{A} + 10\\cdot{B} + {C} = {n}$.", f"${n} \\cdot {k} = {v}$."], f"${v}$", zorluk=1)
    raise Tekrar()


@K.aile(kod="MAT.10.3.3", sinif=10, unite=U10S, formlar=8, kazanim="Bölünebilme kuralları")
def bolme(r, f):
    if f == 0:
        B = r.randint(6, 40)
        q = r.randint(3, 30)
        rr = r.randint(1, B - 1)
        A = B * q + rr
        C = r.choice([d for d in range(5, 15) if B % d == 0 and d < B] or [0])
        kontrol(C > 0)
        v = A % C
        return Soru(f"Bir $A$ doğal sayısı ${B}$ ile bölündüğünde bölüm ${q}$, kalan ${rr}$ oluyor. Buna göre $A$'nın ${C}$ ile bölümünden kalan kaçtır?",
                    v, cozum=[f"$A = {B} \\cdot {q} + {rr} = {A}$.",
                              f"${B}$, ${C}$'{ek(C)} katı olduğundan kalan ${rr}$'{ek(rr)} ${C}$ ile bölümünden kalanıdır: ${v}$."], sonuc=f"${v}$",
                    **kalan_sec(v, C, r))
    if f == 1:
        b = r.choice([10, 12, 14, 15, 18, 20, 21, 24, 28, 30, 36, 42])
        k = r.randint(1, b - 1)
        c = r.choice([d for d in range(5, b) if b % d == 0])
        v = k % c
        x = r.choice(["x", "n", "A", "m"])
        return Soru(f"Bir ${x}$ doğal sayısının ${b}$ ile bölümünden kalan ${k}$'dir. Buna göre ${x}$'{ek(x)} ${c}$ ile bölümünden kalan kaçtır?",
                    v, cozum=[f"${x} = {b}t + {k}$ biçimindedir.", f"${b}t$, ${c}$ ile tam bölünür; kalan ${k}$'{ek(k)} ${c}$ ile bölümünden kalandır: ${v}$."],
                    sonuc=f"${v}$", **kalan_sec(v, c, r))
    if f == 2:
        d = r.choice([45, 36, 15, 12, 18, 24])
        bas = r.randint(1, 9)
        orta = r.randint(0, 9)
        sablon = f"{bas}a{orta}b"
        cozumler = [(a, b) for a in range(10) for b in range(10) if int(f"{bas}{a}{orta}{b}") % d == 0]
        kontrol(len(cozumler) >= 1)
        v = sum(a for a, b in cozumler)
        return Soru(f"Dört basamaklı ${bas}a{orta}b$ sayısı ${d}$ ile tam bölünebildiğine göre $a$'nın alabileceği değerlerin toplamı kaçtır?",
                    v, [v + 1, v + 3, max(a for a, _ in cozumler), len(cozumler)],
                    [f"${d}$ ile bölünebilme için çarpanlarına göre koşulları birlikte uygula.",
                     "Koşulları sağlayan $(a, b)$ çiftleri: " + ", ".join(f"$({a}, {b})$" for a, b in cozumler) + ".",
                     f"$a$ değerlerinin toplamı: ${v}$."], f"${v}$")
    if f == 3:
        rak = [r.randint(1, 9), r.randint(0, 9), r.randint(0, 9)]
        konum = r.randint(1, 2)
        bolen = r.choice([9, 3])
        cozumler = []
        for a in range(10):
            dig = rak[:]
            dig.insert(konum, a)
            if int("".join(map(str, dig))) % bolen == 0:
                cozumler.append(a)
        gorunum = "".join(map(str, rak[:konum])) + "a" + "".join(map(str, rak[konum:]))
        if bolen == 9:
            kontrol(len(cozumler) == 1)
            v = cozumler[0]
            soru = f"Dört basamaklı ${gorunum}$ sayısı 9 ile tam bölünebildiğine göre $a$ kaçtır?"
            cel = [(v + 3) % 10, (v + 1) % 10, (v + 5) % 10, 9 - v if 9 - v != v else (v + 7) % 10]
        else:
            v = sum(cozumler)
            soru = f"Dört basamaklı ${gorunum}$ sayısı 3 ile tam bölünebildiğine göre $a$'nın alabileceği değerlerin toplamı kaçtır?"
            cel = [v + 3, v - 3, len(cozumler), v + 1]
        return Soru(soru, v, cel, [f"{bolen} ile bölünebilme: rakamlar toplamı {bolen}'{'un' if bolen == 9 else 'ün'} katı olmalı.",
                                   f"Bilinen rakamların toplamı ${sum(rak)}$; uygun $a$ değerleri: ${', '.join(map(str, cozumler))}$."], f"${v}$", sirali=False)
    if f == 4:
        n = r.choice([100, 120, 150, 200, 240, 300])
        a, b = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2)
        v = len([x for x in range(1, n + 1) if x % a == 0 and x % b != 0])
        return Soru(f"$1$'den ${n}$'{ek_e(n)} kadar (ikisi dahil) olan doğal sayılardan kaç tanesi ${a}$ ile tam bölünür fakat ${b}$ ile tam bölünmez?",
                    v, [n // a, v + n // math.lcm(a, b), n // a - n // b if n // a - n // b != v else v + 2, v - 1],
                    [f"${a}$ ile bölünenler: $\\lfloor {n}/{a} \\rfloor = {n // a}$.".replace("\\lfloor", "").replace("\\rfloor", ""),
                     f"Bunlardan ${b}$ ile de bölünenler $\\mathrm{{EKOK}}({a}, {b}) = {math.lcm(a, b)}$'in katlarıdır: ${n // math.lcm(a, b)}$ tane.",
                     f"${n // a} - {n // math.lcm(a, b)} = {v}$."], f"${v}$")
    if f == 5:
        a = r.choice([2, 3, 4, 7, 8, 9])
        mm = r.choice([5, 10])
        n = r.randint(20, 2030)
        dongu = []
        x = 1
        for _ in range(12):
            x = x * a % mm
            if x in dongu:
                break
            dongu.append(x)
        v = pow(a, n, mm)
        return Soru(f"${a}^{{{n}}}$ sayısının ${mm}$ ile bölümünden kalan kaçtır?" if mm == 5 else f"${a}^{{{n}}}$ sayısının birler basamağındaki rakam kaçtır?",
                    v, [(v + 1) % mm, (v + 2) % mm, a % mm if a % mm != v else (v + 3) % mm, (v + 4) % mm],
                    [f"${a}$'{ek(a)} kuvvetlerinin ${mm}$ ile bölümünden kalanlar döngüsel tekrar eder: ${', '.join(map(str, dongu))}$ (döngü uzunluğu ${len(dongu)}$).",
                     f"${n}$'{ek(n)} ${len(dongu)}$ ile bölümünden kalan ${n % len(dongu)}$" + (f"; bu yüzden kalan döngüdeki ${(n - 1) % len(dongu) + 1}.$ terim: ${v}$." if True else "")],
                    f"${v}$", sirali=False)
    if f == 6:
        bolen = r.choice([4, 8, 11, 6])
        a = r.randint(1, 9)
        rak = [r.randint(1, 9), r.randint(0, 9), r.randint(0, 9)]
        gorunum = f"{rak[0]}{rak[1]}{rak[2]}a"
        coz = [x for x in range(10) if int(f"{rak[0]}{rak[1]}{rak[2]}{x}") % bolen == 0]
        kontrol(len(coz) >= 1)
        v = sum(coz)
        kurallar = {4: "son iki basamağın oluşturduğu sayı 4'ün katı olmalı", 8: "son üç basamağın oluşturduğu sayı 8'in katı olmalı",
                    11: "sağdan başlayarak rakamlar sırayla +, -, +, - işaretleriyle toplandığında sonuç 11'in katı olmalı",
                    6: "sayı hem 2 hem 3 ile bölünmeli"}
        return Soru(f"Dört basamaklı ${gorunum}$ sayısı ${bolen}$ ile tam bölünebildiğine göre $a$'nın alabileceği değerlerin toplamı kaçtır?",
                    v, [v + 2, v + 4 if v + 4 != v + 2 else v + 5, len(coz), v - 1 if v > 0 else 9], [f"{bolen} ile bölünebilme kuralı: {kurallar[bolen]}.",
                                                                                                    f"Uygun $a$ değerleri: ${', '.join(map(str, coz))}$; toplam ${v}$."], f"${v}$")
    if f == 7:
        q = r.randint(2, 9)
        k = r.randint(1, q - 1)
        b = r.randint(q + 1, 30)
        A_min = b * k + k   # bölüm k, kalan k ... gerçekte: bölüm = kalan durumları
        # Bir sayı b ile bölündüğünde bölüm ile kalan eşit: A = b*x + x = (b+1)x, x < b ; en büyük A
        v = (b + 1) * (b - 1)
        return Soru(f"Bir $A$ doğal sayısı ${b}$ ile bölündüğünde bölüm ile kalan birbirine eşittir. Buna göre $A$'nın alabileceği en büyük değer kaçtır?",
                    v, [b * b, (b + 1) * b, b * (b - 1), v - b], [f"Bölüm ve kalan $x$ ise $A = {b}x + x = {b + 1}x$.",
                                                                    f"Kalan bölenden küçük olmalı: $x \\le {b - 1}$.", f"En büyük $A = {b + 1} \\cdot {b - 1} = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.3.1–2", sinif=10, unite=U10S, formlar=6, kazanim="Asal çarpanlar, pozitif bölen sayısı, EBOB ve EKOK")
def asal_carpan(r, f):
    if f == 0:
        c = {p: r.randint(0, 3) for p in r.sample([2, 3, 5, 7], 3)}
        c = {p: e for p, e in c.items() if e}
        kontrol(len(c) >= 2)
        n = math.prod(p ** e for p, e in c.items())
        kontrol(n <= 20000)
        v = math.prod(e + 1 for e in c.values())
        return Soru(f"${n}$ sayısının pozitif bölenlerinin sayısı kaçtır?", v,
                    [v * 2, math.prod(c.values()), v - 1, v + 2],
                    [f"Asal çarpanlara ayır: ${n} = {carpan_yaz(c)}$.", "Pozitif bölen sayısı, üslerin birer fazlasının çarpımıdır: $" +
                     " \\cdot ".join(f"({e}+1)" for e in c.values()) + f" = {v}$."], f"${v}$")
    if f == 1:
        while True:
            n = r.randint(30, 3000)
            c = asal_carpanlar(n)
            if len(c) >= 2:
                break
        v = sum(c)
        return Soru(f"${n}$ sayısının birbirinden farklı asal çarpanlarının toplamı kaçtır?", v,
                    [sum(p * e for p, e in c.items()), v + 2, max(c), v - 1],
                    [f"${n} = {carpan_yaz(c)}$.", f"Farklı asal çarpanlar: ${', '.join(map(str, sorted(c)))}$; toplam ${v}$."], f"${v}$")
    if f == 2:
        a, b = r.randint(1, 6), r.randint(1, 5)
        c5 = r.randint(0, 2)
        n = 2 ** a * 3 ** b * 5 ** c5
        tek = (b + 1) * (c5 + 1)
        cift = (a + 1) * (b + 1) * (c5 + 1) - tek
        hedef = r.choice(["tek", "çift"])
        v = tek if hedef == "tek" else cift
        return Soru(f"${n}$ sayısının {hedef} pozitif bölenlerinin sayısı kaçtır?", v,
                    [cift if hedef == "tek" else tek, tek + cift, v + 1, v * 2],
                    [f"${n} = {carpan_yaz({2: a, 3: b, 5: c5} if c5 else {2: a, 3: b})}$.",
                     f"Tek bölenler 2 çarpanı içermez: ${'(' + str(b) + '+1)' + (' \\cdot (' + str(c5) + '+1)' if c5 else '')} = {tek}$.",
                     f"Tüm bölenler ${(a + 1) * (b + 1) * (c5 + 1)}$; çift bölenler ${(a + 1) * (b + 1) * (c5 + 1)} - {tek} = {cift}$."], f"${v}$")
    if f == 3:
        n = r.randint(10, 120)
        v = sum(n // 5 ** i for i in range(1, 5))
        return Soru(f"${n}!$ sayısının sondan kaç basamağı sıfırdır?", v,
                    [n // 5, n // 10, v + 1, v - 1 if v > 1 else v + 2],
                    ["Sondaki her sıfır bir $2 \\cdot 5$ çarpımından gelir; 5 çarpanları daha az olduğundan onları sayarız.",
                     f"${n}$'i art arda 5'e bölüp bölümleri topla: " + ", ".join(
                         f"${n} \\div {5 ** i} \\to {n // 5 ** i}$" for i in range(1, 5) if n // 5 ** i) + ".",
                     "$" + " + ".join(str(n // 5 ** i) for i in range(1, 5) if n // 5 ** i) + f" = {v}$."], f"${v}$")
    if f == 4:
        c = {p: r.randint(1, 4) for p in r.sample([2, 3, 5, 7], 2)}
        n = math.prod(p ** e for p, e in c.items())
        k = math.prod(p for p, e in c.items() if e % 2)
        kontrol(k > 1 and n < 10000)
        return Soru(f"${n} \\cdot k$ çarpımı bir tam kare sayı olduğuna göre $k$'nin alabileceği en küçük pozitif tam sayı değeri kaçtır?",
                    k, [n, k * 2, k + 1, max(c)], [f"${n} = {carpan_yaz(c)}$.", "Tam kare için tüm asal çarpanların üsleri çift olmalı.",
                                                   f"Üssü tek olan asalların çarpımı: $k = {k}$."], f"$k = {k}$")
    if f == 5:
        p = r.choice([2, 3, 5])
        a = r.randint(2, 6)
        b = r.randint(1, 4)
        q = r.choice([x for x in [2, 3, 5, 7] if x != p])
        n = p ** a * q ** b
        v = sum(d for d in range(1, n + 1) if n % d == 0) if n < 5000 else None
        kontrol(v is not None)
        return Soru(f"${n}$ sayısının pozitif bölenlerinin toplamı kaçtır?", v,
                    [v - n, v + 1, (a + 1) * (b + 1), v - 1],
                    [f"${n} = {carpan_yaz({p: a, q: b})}$.",
                     f"Bölenler toplamı $\\frac{{{p}^{{{a + 1}}} - 1}}{{{p} - 1}} \\cdot \\frac{{{q}^{{{b + 1}}} - 1}}{{{q} - 1}} = {(p ** (a + 1) - 1) // (p - 1)} \\cdot {(q ** (b + 1) - 1) // (q - 1)} = {v}$."],
                    f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.3.1–2", sinif=10, unite=U10S, formlar=6, kazanim="Asal çarpanlar, pozitif bölen sayısı, EBOB ve EKOK")
def ebob_ekok(r, f):
    if f == 0:
        g = r.randint(2, 12)
        a, b = g * r.randint(2, 9), g * r.randint(2, 9)
        kontrol(a != b)
        E, K_ = math.gcd(a, b), math.lcm(a, b)
        v = E + K_
        return Soru(f"$\\mathrm{{EBOB}}({a}, {b}) + \\mathrm{{EKOK}}({a}, {b})$ toplamı kaçtır?", v,
                    [a * b, K_, E * K_ // 2 if E * K_ // 2 != v else v + 1, v + E],
                    [f"$\\mathrm{{EBOB}}({a}, {b}) = {E}$, $\\mathrm{{EKOK}}({a}, {b}) = {K_}$.", f"Toplam: ${v}$."], f"${v}$")
    if f == 1:
        g = r.randint(3, 20)
        a, b = g * r.randint(2, 8), g * r.randint(2, 8)
        kontrol(a != b and math.gcd(a, b) == g)
        v = (a // g) * (b // g)
        return Soru(f"Kenar uzunlukları ${a}$ m ve ${b}$ m olan dikdörtgen biçimindeki bir arsa, hiç artmayacak şekilde eş kare parsellere ayrılacaktır. En az kaç parsel elde edilir?",
                    v, [a * b // (g * g * 2) if a * b // (g * g * 2) != v else v + 1, (a + b) // g, v * 4, a * b // math.lcm(a, b)],
                    [f"Parsel sayısının en az olması için karenin kenarı en büyük olmalı: $\\mathrm{{EBOB}}({a}, {b}) = {g}$ m.",
                     f"Parsel sayısı: $\\frac{{{a}}}{{{g}}} \\cdot \\frac{{{b}}}{{{g}}} = {a // g} \\cdot {b // g} = {v}$."], f"${v}$")
    if f == 2:
        a, b, c = r.sample([6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 40, 45], 3)
        L = math.lcm(a, b, c)
        kontrol(L <= 360)
        bas = r.randint(7, 11)
        dak = r.choice([0, 15, 30, 45])
        top = bas * 60 + dak + L
        v_saat = f"{top // 60:02d}.{top % 60:02d}"
        seceneklerden = [L, L // 2 if L % 2 == 0 else L + 10, a * b * c // 10 if a * b * c // 10 != L else L + 30, L + 30, L * 2]
        return Soru(f"Üç alarm sırasıyla ${a}$, ${b}$ ve ${c}$ dakikada bir çalmaktadır. Üçü birlikte saat ${bas:02d}.{dak:02d}$'te çaldığına göre, ilk kez yeniden birlikte en erken kaç dakika sonra çalarlar?",
                    L, [x for x in seceneklerden if x != L],
                    [f"Birlikte çalma aralığı süreler EKOK'udur: $\\mathrm{{EKOK}}({a}, {b}, {c}) = {L}$ dakika.",
                     f"Yani saat ${v_saat}$'te yeniden birlikte çalarlar."], f"${L}$ dakika", bicim=lambda x: f"{x}")
    if f == 3:
        g = r.randint(2, 15)
        x, y = r.sample([k for k in range(1, 15)], 2)
        kontrol(math.gcd(x, y) == 1)
        a, b = g * x, g * y
        L = g * x * y
        return Soru(f"İki doğal sayının EBOB'u ${g}$, EKOK'u ${L}$'dir. Sayılardan biri ${a}$ olduğuna göre diğeri kaçtır?", b,
                    [L // g, L - a, b + g, g * L // a + g], ["İki sayının çarpımı EBOB ile EKOK'un çarpımına eşittir: $a \\cdot b = \\mathrm{EBOB} \\cdot \\mathrm{EKOK}$.",
                                                             f"${a} \\cdot b = {g} \\cdot {L} \\Rightarrow b = {b}$."], f"${b}$")
    if f == 4:
        sayilar = r.sample([3, 4, 5, 6, 8, 9, 10, 12, 15], 3)
        k = r.randint(1, min(sayilar) - 1)
        L = math.lcm(*sayilar)
        v = next(n for n in range(100, 2000) if n % L == k)
        kontrol(L < 400)
        return Soru(f"${sayilar[0]}$, ${sayilar[1]}$ ve ${sayilar[2]}$ ile bölündüğünde her seferinde ${k}$ kalanını veren üç basamaklı en küçük doğal sayı kaçtır?",
                    v, [v + L, L + k if L + k != v else v - 1, v - k, v + 1],
                    [f"Sayı $\\mathrm{{EKOK}}({sayilar[0]}, {sayilar[1]}, {sayilar[2]}) \\cdot t + {k} = {L}t + {k}$ biçimindedir.",
                     f"Üç basamaklı en küçük değer için $t = {(v - k) // L}$: ${v}$."], f"${v}$")
    if f == 5:
        a, b = r.randint(40, 200), r.randint(40, 200)
        g = math.gcd(a, b)
        kontrol(g >= 4 and a != b)
        v = a // g + b // g
        return Soru(f"${a}$ litre zeytinyağı ve ${b}$ litre ayçiçek yağı, birbirine karıştırılmadan eşit hacimli şişelere hiç artmayacak şekilde doldurulacaktır. En az kaç şişe gerekir?",
                    v, [g, v + 2, (a + b) // 2 if (a + b) // 2 != v else v + 1, a * b // math.lcm(a, b) + 1],
                    [f"Şişe sayısının en az olması için şişe hacmi en büyük ortak bölen olmalı: $\\mathrm{{EBOB}}({a}, {b}) = {g}$ litre.",
                     f"Şişe sayısı: $\\frac{{{a}}}{{{g}}} + \\frac{{{b}}}{{{g}}} = {a // g} + {b // g} = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.3.3", sinif=10, unite=U10S, formlar=5, kazanim="Modüler aritmetik")
def moduler(r, f):
    gunler = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
    if f == 0:
        g = r.randrange(7)
        n = r.randint(20, 500)
        v = gunler[(g + n) % 7]
        return Soru(f"Bugün günlerden {gunler[g]} olduğuna göre ${n}$ gün sonra hangi gün olur?",
                    cozum=[f"Hafta 7 günlük döngüdür; ${n}$'{ek(n)} 7 ile bölümünden kalan ${n % 7}$.",
                           f"{gunler[g]} gününden ${n % 7}$ gün ileri gidilir: {v}."], sonuc=v, dogru=v,
                    secenekler=[v] + [x for x in gunler if x != v], bicim=lambda x: x, sirali=False)
    if f == 1:
        mm = r.choice([5, 6, 7, 8, 9, 11, 12])
        a, b, c = r.randint(20, 300), r.randint(20, 300), r.randint(5, 99)
        v = (a * b + c) % mm
        return Soru(f"$({a} \\cdot {b} + {c})$ sayısının ${mm}$ ile bölümünden kalan kaçtır?", v,
                    [(v + 1) % mm, (a + b + c) % mm if (a + b + c) % mm != v else (v + 2) % mm, (v + 3) % mm, (a * b) % mm if (a * b) % mm != v else (v + 4) % mm],
                    [f"${mm}$ ile bölümden kalanlar: ${a} \\to {a % mm}$, ${b} \\to {b % mm}$, ${c} \\to {c % mm}$.",
                     f"${a % mm} \\cdot {b % mm} + {c % mm} = {(a % mm) * (b % mm) + c % mm}$; ${mm}$ ile bölümünden kalan ${v}$."], f"${v}$", sirali=False)
    if f == 2:
        m1, m2 = r.sample([3, 4, 5, 7], 2)
        r1, r2 = r.randrange(m1), r.randrange(m2)
        v = next(x for x in range(1, m1 * m2 + 1) if x % m1 == r1 and x % m2 == r2)
        return Soru(f"${m1}$ ile bölümünden kalan ${r1}$, ${m2}$ ile bölümünden kalan ${r2}$ olan en küçük pozitif tam sayı kaçtır?", v,
                    [v + m1 * m2, v + m1, v + m2 if v + m2 != v + m1 else v + 1, m1 * m2],
                    [f"${m1}$ ile bölümünden kalanı ${r1}$ olan sayılar: ${', '.join(str(x) for x in range(1, m1 * m2 + 1) if x % m1 == r1)}$.",
                     f"Bunlardan ${m2}$ ile bölümünden kalanı ${r2}$ olan en küçüğü ${v}$."], f"${v}$")
    if f == 3:
        mm = r.choice([4, 5, 6, 7, 9])
        x = r.randint(2, 40)
        k = r.randint(2, 4)
        v = pow(x, k, mm)
        return Soru(f"$x \\equiv {x % mm} \\ (\\mathrm{{mod}}\\ {mm})$ olduğuna göre $x^{{{k}}} + {mm - 1}$ ifadesinin ${mm}$ ile bölümünden kalan kaçtır?",
                    (v + mm - 1) % mm, [v, (v + 1) % mm, (x * k) % mm, (v + mm - 2) % mm],
                    [f"$x^{{{k}}} \\equiv {x % mm}^{{{k}}} = {(x % mm) ** k} \\equiv {v}$.", f"${v} + {mm - 1} = {v + mm - 1} \\equiv {(v + mm - 1) % mm}$."],
                    f"${(v + mm - 1) % mm}$", sirali=False)
    if f == 4:
        saat = r.randint(0, 23)
        n = r.randint(30, 400)
        v = (saat + n) % 24
        yanlis = [x for x in {(saat + n) % 12, (v + 1) % 24, (v + 12) % 24, (v + 23) % 24, (v + 2) % 24, (saat + n % 12) % 24} if x != v]
        return Soru(f"Saat ${saat:02d}.00$'dan tam ${n}$ saat sonra saat kaç olur? (24 saatlik gösterim)", v,
                    cozum=[f"${n}$'{ek(n)} 24 ile bölümünden kalan ${n % 24}$.", f"${saat} + {n % 24} = {saat + n % 24}$; 24'e göre kalan ${v}$, yani saat {v:02d}.00."],
                    sonuc=f"{v:02d}.00", bicim=lambda x: f"{x:02d}.00", sirali=False, secenekler=[v] + yanlis[:4])
    raise Tekrar()


@K.aile(kod="MAT.9.E2", sinif=9, unite=U9E, formlar=6, kazanim="Basamak analizi, rasyonel ve ondalık sayılar")
def faktoriyel_ardisik(r, f):
    if f == 0:
        n = r.randint(4, 12)
        k = r.randint(1, 3)
        v = math.factorial(n) // math.factorial(n - k)
        return Soru(f"$\\frac{{{n}!}}{{{n - k}!}}$ işleminin sonucu kaçtır?", v,
                    [math.factorial(k), n * k, v // n if v // n != v else v + 1, v * (n - k)],
                    [f"${n}! = {' \\cdot '.join(str(n - i) for i in range(k))} \\cdot {n - k}!$.", f"Sadeleşince: ${' \\cdot '.join(str(n - i) for i in range(k))} = {v}$."], f"${v}$")
    if f == 1:
        n = r.randint(10, 80)
        v = n * (n + 1) // 2
        return Soru(f"$1 + 2 + 3 + \\cdots + {n}$ toplamı kaçtır?", v, [n * n // 2, v + n, n * (n - 1) // 2, v - 1],
                    ["Ardışık sayılar toplamı: $\\frac{n(n+1)}{2}$.", f"$\\frac{{{n} \\cdot {n + 1}}}{{2}} = {v}$."], f"${v}$")
    if f == 2:
        a = r.randint(1, 30)
        d = r.choice([2, 3, 4, 5])
        n = r.randint(8, 30)
        son = a + (n - 1) * d
        v = (a + son) * n // 2
        kontrol((a + son) * n % 2 == 0)
        return Soru(f"${a} + {a + d} + {a + 2 * d} + \\cdots + {son}$ toplamı kaçtır?", v,
                    [v + son, (a + son) * (n - 1) // 2, v - a, (son - a) * n // 2],
                    [f"Terim sayısı: $\\frac{{{son} - {a}}}{{{d}}} + 1 = {n}$.", f"Toplam: $\\frac{{({a} + {son}) \\cdot {n}}}{{2}} = {v}$."], f"${v}$")
    if f == 3:
        a = r.randint(1, 50)
        d = r.choice([2, 3, 4, 5, 6, 7])
        son = a + d * r.randint(10, 40)
        v = (son - a) // d + 1
        return Soru(f"${a}, {a + d}, {a + 2 * d}, \\ldots, {son}$ dizisinde kaç terim vardır?", v,
                    [v - 1, v + 1, (son - a) // d + 2, son // d],
                    [f"Terim sayısı = $\\frac{{\\text{{son}} - \\text{{ilk}}}}{{\\text{{artış}}}} + 1$.".replace("\\text", "\\mathrm"),
                     f"$\\frac{{{son} - {a}}}{{{d}}} + 1 = {v}$."], f"${v}$")
    if f == 4:
        n = r.randint(5, 40)
        v = n * n
        return Soru(f"İlk ${n}$ pozitif tek sayının toplamı kaçtır?", v, [n * (n + 1), v + n, n * (n + 1) // 2, (2 * n - 1) * n // 2 + n],
                    ["İlk $n$ tek sayının toplamı $n^{2}$'dir: $1 + 3 + \\cdots + (2n - 1) = n^{2}$.", f"${n}^{{2}} = {v}$."], f"${v}$")
    if f == 5:
        n = r.randint(5, 14)
        isa = r.choice([1, -1])
        v = (math.factorial(n) + isa * math.factorial(n - 1)) // math.factorial(n - 2)
        return Soru(f"$\\frac{{{n}! {'+' if isa > 0 else '-'} {n - 1}!}}{{{n - 2}!}}$ işleminin sonucu kaçtır?", v,
                    [n * (n - 1), v + n, (n + 1) * n if isa > 0 else (n - 1) * n, v - 1],
                    [f"Payı ${n - 1}!$ parantezine al: ${n - 1}!({n} {'+' if isa > 0 else '-'} 1)$.",
                     f"$\\frac{{{n - 1}! \\cdot {n + isa}}}{{{n - 2}!}} = {n - 1} \\cdot {n + isa} = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.9.1.3", sinif=9, unite=U9S, formlar=6, kazanim="Farklı sayı kümelerinin özellikleri hakkında muhakeme yapabilme")
def isaret_siralama(r, f):
    if f == 0:
        import itertools
        q = r.randint(3, 12)
        a = F(r.randint(1, q - 1), q) * -1
        ifadeler = {"a": a, "a^{2}": a * a, "a^{3}": a ** 3, "\\frac{1}{a}": 1 / a, "-a": -a}
        ad = list(ifadeler)
        sira = sorted(ad, key=lambda k: ifadeler[k])
        kontrol(len({ifadeler[k] for k in ad}) == 5)
        hangisi = r.choice(["en büyüktür", "en küçüktür"])
        dogru_k = sira[-1] if hangisi == "en büyüktür" else sira[0]
        return Soru(f"$a = {sayi(a)}$ olduğuna göre aşağıdakilerden hangisinin değeri {hangisi}?",
                    cozum=["Değerleri hesapla: " + ", ".join(f"${k} = {sayi(v)}$" for k, v in ifadeler.items()) + ".",
                           f"{hangisi.replace('tür', '').capitalize()} değer ${dogru_k}$ ifadesine aittir."], sonuc=f"${dogru_k}$",
                    **ifade_sec(dogru_k, [k for k in ad]))
    if f == 1:
        ifadeler = ["a \\cdot b", "a + b", "a - b", "b - a", "\\frac{a}{b}", "a^{2} \\cdot b", "a \\cdot b^{2}"]
        p, q = r.choice([("a", "b"), ("x", "y"), ("m", "n"), ("k", "t")])
        a_neg = r.random() < 0.5
        sa, sb = (-1, 1) if a_neg else (1, -1)
        isaretler = {f"{p} \\cdot {q}": sa * sb, f"{p} - {q}": sa, f"{q} - {p}": sb, f"\\frac{{{p}}}{{{q}}}": sa * sb,
                     f"{p}^{{2}} \\cdot {q}": sb, f"{p} \\cdot {q}^{{2}}": sa, f"{p}^{{3}}": sa, f"{q}^{{3}}": sb,
                     f"-{p}": -sa, f"-{q}": -sb, f"{p}^{{2}} + {q}^{{2}}": 1, f"-({p}^{{2}})": -1}
        hedef = r.choice(["pozitif", "negatif"])
        dogrular = [k for k, v in isaretler.items() if (v > 0) == (hedef == "pozitif")]
        yanlislar = [k for k, v in isaretler.items() if (v > 0) != (hedef == "pozitif")]
        dogru = r.choice(dogrular)
        return Soru(f"${p} {'<' if a_neg else '>'} 0 {'<' if a_neg else '>'} {q}$ olduğuna göre aşağıdakilerden hangisi kesinlikle {hedef}tir?",
                    cozum=[f"${p}$ {'negatif' if a_neg else 'pozitif'}, ${q}$ {'pozitif' if a_neg else 'negatif'}.",
                           f"${dogru}$ işaret kurallarına göre {hedef}tir; diğer şıklar {('negatif' if hedef == 'pozitif' else 'pozitif')}tir."], sonuc=f"${dogru}$",
                    **ifade_sec(dogru, r.sample(yanlislar, 4)))
    if f == 2:
        x = r.randint(-9, -2)
        y = r.randint(2, 9)
        v = abs(x - y) - abs(x) + abs(y)
        return Soru(f"$x = {x}$ ve $y = {y}$ olduğuna göre $|x - y| - |x| + |y|$ ifadesinin değeri kaçtır?", v,
                    [abs(x + y) - abs(x) + abs(y), v + 2, x - y, 2 * y + 1],
                    [f"$|x - y| = |{x} - {y}| = {abs(x - y)}$, $|x| = {abs(x)}$, $|y| = {y}$.", f"${abs(x - y)} - {abs(x)} + {y} = {v}$."], f"${v}$")
    if f == 3:
        a, b = r.sample(range(-9, 10), 2)
        c = r.randint(-9, 9)
        v = max(a, b, c) - min(a, b, c)
        return Soru(f"${a}$, ${b}$ ve ${c}$ sayılarından en büyüğü ile en küçüğünün farkı kaçtır?", v,
                    [abs(a - b), max(a, b, c) + min(a, b, c), v + 1, abs(a) + abs(b) + abs(c)],
                    [f"En büyük ${max(a, b, c)}$, en küçük ${min(a, b, c)}$.", f"${max(a, b, c)} - ({min(a, b, c)}) = {v}$."], f"${v}$", zorluk=1)
    if f == 4:
        x = F(r.randint(1, 9), r.randint(10, 19))
        ifadeler = {"x": x, "x^{2}": x * x, "\\sqrt{x}": None, "\\frac{1}{x}": 1 / x, "2x": 2 * x}
        sira_k = ["x^{2}", "x", "2x", "\\frac{1}{x}"]
        kontrol(2 * x < 1)
        dogru = "x^{2} < x < 2x < \\frac{1}{x}"
        yanlis = ["x < x^{2} < 2x < \\frac{1}{x}", "x^{2} < 2x < x < \\frac{1}{x}", "\\frac{1}{x} < x^{2} < x < 2x",
                  "x < 2x < x^{2} < \\frac{1}{x}", "x^{2} < x < \\frac{1}{x} < 2x"]
        return Soru(f"$x = {sayi(x)}$ olduğuna göre $x$, $x^{{2}}$, $2x$ ve $\\frac{{1}}{{x}}$ sayılarının sıralanışı aşağıdakilerden hangisidir?",
                    cozum=[f"$0 < x < \\frac{{1}}{{2}}$ olduğundan $x^{{2}} < x$, $2x < 1$ ve $\\frac{{1}}{{x}} > 2$.",
                           f"Değerler: $x^{{2}} = {sayi(x * x)}$, $x = {sayi(x)}$, $2x = {sayi(2 * x)}$, $\\frac{{1}}{{x}} = {sayi(1 / x)}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 5:
        a = r.randint(2, 9)
        b = r.randint(2, 9)
        c = r.randint(2, 9)
        v = -a - (-b) * c
        return Soru(f"$-{a} - (-{b}) \\cdot {c}$ işleminin sonucu kaçtır?", v,
                    [-a - b * c, (-a + b) * c, a + b * c, v + 2],
                    [f"Önce çarpma: $(-{b}) \\cdot {c} = -{b * c}$.", f"$-{a} - (-{b * c}) = -{a} + {b * c} = {v}$."], f"${v}$", zorluk=1)
    raise Tekrar()
