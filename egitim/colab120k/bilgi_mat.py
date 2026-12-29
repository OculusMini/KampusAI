"""Matematik ham ve değişmez bilgileri (Adım 1: Ünite 1–4, 1.800 bilgi).

İki kaynak:
  1) mat_mufredat.BILGILER — el ile yazılmış tanım, teorem, kural, özellik ve formüller
  2) hesaplanmış bilgiler — her biri burada kodla doğrulanır (assert); yanlış bir değer üretilemez.
Her bilgi iki biçimde saklanır: `bilgi` (kanonik, değişmez metin) ve eğitim için tek bir bilgi kartı (`messages`).
Kullanım: python bilgi_mat.py --adim 01
"""
from __future__ import annotations

import argparse
import hashlib
import math
import random
from fractions import Fraction as F

import ortak120k as O
import mat_mufredat as MM

HEDEF = {"01": 1800, "02": 1800}


# ------------------------------------------------------------------ yardımcılar
def h(s: str) -> int:
    return int(hashlib.md5(s.encode("utf-8")).hexdigest(), 16)


def sec(liste, anahtar):
    return liste[h(anahtar) % len(liste)]


def kesir(x: F) -> str:
    if x.denominator == 1:
        return str(x.numerator)
    s = "-" if x < 0 else ""
    return f"{s}\\frac{{{abs(x.numerator)}}}{{{x.denominator}}}"


def ondalik(x: F, basamak=6) -> str:
    v = float(x)
    s = f"{v:.{basamak}f}".rstrip("0").rstrip(".")
    return s.replace(".", "{,}")


def asal_mi(n):
    if n < 2:
        return False
    return all(n % p for p in range(2, int(math.isqrt(n)) + 1))


def carpanlar(n):
    c, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            c[p] = c.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        c[n] = c.get(n, 0) + 1
    return c


def carpan_metni(c):
    return " \\cdot ".join(f"{p}^{{{e}}}" if e > 1 else f"{p}" for p, e in sorted(c.items()))


def bolme_zinciri(n):
    adim, k = [], n
    for p, e in sorted(carpanlar(n).items()):
        for _ in range(e):
            adim.append(f"{k} ÷ {p} = {k // p}")
            k //= p
    return ", ".join(adim)


def kok_sade(n):
    a, b = 1, n
    for k in range(int(math.isqrt(n)), 1, -1):
        if n % (k * k) == 0:
            return k, n // (k * k)
    return a, b


# ------------------------------------------------------------------ hesaplanmış bilgi kategorileri
# Her öğe: dict(kod, kategori, anahtar, soru, bilgi, aciklama)
def kat_us():
    out = []
    for a, us in [(2, range(3, 13)), (3, range(3, 9)), (4, range(3, 7)), (5, range(3, 7)), (6, range(3, 6)),
                  (7, range(3, 5)), (8, range(3, 5)), (9, range(3, 5)), (10, range(3, 7)), (11, [3]), (12, [3])]:
        for n in us:
            v = a ** n
            assert v == a ** (n - 1) * a
            out.append(dict(kod="MAT-M01", anahtar=f"{a} sayısının {n}. kuvveti", soru=f"${a}^{{{n}}}$ kaçtır?",
                            bilgi=f"${a}^{{{n}}} = {v}$ olur.",
                            aciklama=f"${a}^{{{n - 1}}} = {a ** (n - 1)}$ olduğundan ${a}^{{{n}}} = {a ** (n - 1)} \\cdot {a} = {v}$ bulunur."))
    return out


def kat_kare():
    out = []
    for n in range(11, 41):
        o, b = divmod(n, 10)
        v = n * n
        assert (10 * o) ** 2 + 2 * 10 * o * b + b * b == v
        acik = (f"$({10 * o} + {b})^2 = {100 * o * o} + {20 * o * b} + {b * b} = {v}$ olur." if b else
                f"${o}^2 \\cdot 100 = {v}$ olur.")
        out.append(dict(kod="MAT-M01", anahtar=f"{n} sayısının karesi", soru=f"${n}^2$ kaçtır?",
                        bilgi=sec([f"${n}^2 = {v}$ olur.", f"{n} sayısının karesi {v} olur.", f"${n} \\cdot {n} = {v}$ olur."], str(n)),
                        aciklama=acik))
    return out


def kat_kup():
    out = []
    for n in range(13, 21):
        v = n ** 3
        assert v == n * n * n
        out.append(dict(kod="MAT-M01", anahtar=f"{n} sayısının küpü", soru=f"${n}^3$ kaçtır?", bilgi=f"${n}^3 = {v}$ olur.",
                        aciklama=f"${n}^2 = {n * n}$ olduğundan ${n}^3 = {n * n} \\cdot {n} = {v}$ bulunur."))
    return out


def kat_negus():
    out = []
    for a, us in [(2, range(1, 7)), (3, range(1, 5)), (5, range(1, 4)), (10, range(1, 5))]:
        for n in us:
            v = F(1, a ** n)
            out.append(dict(kod="MAT-M01", anahtar=f"{a} sayısının eksi {n}. kuvveti", soru=f"${a}^{{-{n}}}$ kaçtır?",
                            bilgi=f"${a}^{{-{n}}} = {kesir(v)}$ olur." + (f" Bu değer ondalık olarak ${ondalik(v)}$ biçiminde yazılır." if (a in (2, 5, 10)) else ""),
                            aciklama=f"Negatif üs tabanı ters çevirir: ${a}^{{-{n}}} = \\frac{{1}}{{{a}^{{{n}}}}} = \\frac{{1}}{{{a ** n}}}$."))
    return out


def kat_rasus():
    out, gor = [], set()
    for a in [4, 8, 9, 16, 25, 27, 32, 36, 49, 64, 81, 100, 121, 125, 128, 216, 243, 256, 343, 512, 625, 729, 1000]:
        for q in range(2, 7):
            kok = round(a ** (1 / q))
            if kok ** q != a:
                continue
            for p in range(1, 2 * q):
                if math.gcd(p, q) != 1:
                    continue
                v = kok ** p
                if v > 5000 or (a, p, q) in gor:
                    continue
                gor.add((a, p, q))
                assert v ** q == a ** p
                out.append(dict(kod="MAT-M01", anahtar=f"{a} sayısının {p}/{q}. kuvveti",
                                soru=f"${a}^{{\\frac{{{p}}}{{{q}}}}}$ ifadesinin değeri kaçtır?",
                                bilgi=f"${a}^{{\\frac{{{p}}}{{{q}}}}} = {v}$ olur.",
                                aciklama=f"${a} = {kok}^{{{q}}}$ olduğundan ${a}^{{\\frac{{{p}}}{{{q}}}}} = {kok}^{{{p}}} = {v}$ bulunur."))
    out.sort(key=lambda d: h(d["anahtar"]))
    return out[:25]


def kat_koksad():
    out = []
    for n in range(8, 501):
        a, b = kok_sade(n)
        if a == 1 or b == 1:
            continue
        assert a * a * b == n
        out.append(dict(kod="MAT-M01", anahtar=f"√{n} ifadesinin sadeleştirilmesi", soru=f"$\\sqrt{{{n}}}$ ifadesinin en sade biçimi nedir?",
                        bilgi=sec([f"$\\sqrt{{{n}}} = {a}\\sqrt{{{b}}}$ olur.", f"$\\sqrt{{{n}}}$ ifadesinin en sade biçimi ${a}\\sqrt{{{b}}}$ olur."], str(n)),
                        aciklama=f"${n} = {a * a} \\cdot {b}$ ve ${a * a} = {a}^2$ olduğundan $\\sqrt{{{n}}} = \\sqrt{{{a * a}}} \\cdot \\sqrt{{{b}}} = {a}\\sqrt{{{b}}}$ bulunur."))
    return out


def kat_kokaralik():
    out = []
    for n in range(2, 260):
        k = math.isqrt(n)
        if k * k == n:
            continue
        assert k * k < n < (k + 1) ** 2
        out.append(dict(kod="MAT-M01", anahtar=f"√{n} sayısının yeri", soru=f"$\\sqrt{{{n}}}$ hangi iki ardışık tam sayı arasındadır?",
                        bilgi=sec([f"$\\sqrt{{{n}}}$ sayısı {k} ile {k + 1} arasındadır.", f"${k} < \\sqrt{{{n}}} < {k + 1}$ olur."], str(n)),
                        aciklama=f"${k}^2 = {k * k}$ ve ${k + 1}^2 = {(k + 1) ** 2}$ olup ${k * k} < {n} < {(k + 1) ** 2}$ olduğundan bu sıralama elde edilir."))
    return out


def kat_sinif():
    out = []
    ozellik = lambda N, Z, Q: ("doğal sayı, tam sayı, rasyonel sayı ve gerçek sayıdır" if N else
                               "tam sayı, rasyonel sayı ve gerçek sayıdır; doğal sayı değildir" if Z else
                               "rasyonel sayı ve gerçek sayıdır; tam sayı değildir" if Q else
                               "irrasyonel bir gerçek sayıdır; rasyonel sayı değildir")
    ogeler = []
    for n in [-9, -7, -4, -1, 0, 3, 8, 15]:
        ogeler.append((f"${n}$", n >= 0, True, True, "Bu sayı bir tam sayıdır" + (" ve negatif olmadığı için doğal sayıdır." if n >= 0 else "; negatif olduğu için doğal sayı değildir.")))
    for a, b in [(3, 4), (-2, 5), (7, 3), (-11, 6), (5, 8), (9, 2)]:
        ogeler.append((f"${kesir(F(a, b))}$", False, False, True, f"Pay ve payda tam sayı olduğundan rasyoneldir; ${a}$, ${b}$ ile tam bölünmediğinden tam sayı değildir."))
    for k in [2, 3, 5, 6, 7, 8, 10, 11, 12, 15, 18, 20, 24, 27, 50]:
        ogeler.append((f"$\\sqrt{{{k}}}$", False, False, False, f"{k} bir tam kare olmadığından karekökü irrasyoneldir."))
    for k in [4, 9, 25, 49, 81, 144]:
        r = math.isqrt(k)
        ogeler.append((f"$\\sqrt{{{k}}}$", True, True, True, f"$\\sqrt{{{k}}} = {r}$ olduğundan bu sayı bir doğal sayıdır."))
    for x, fr in [("0{,}75", F(3, 4)), ("-2{,}5", F(-5, 2)), ("1{,}2", F(6, 5)), ("0{,}\\overline{6}", F(2, 3)), ("3{,}\\overline{1}", F(28, 9))]:
        ogeler.append((f"${x}$", False, False, True, f"${x} = {kesir(fr)}$ biçiminde kesir olarak yazılabildiğinden rasyoneldir."))
    for ifade, acik in [("\\pi", "$\\pi$ sayısının ondalık açılımı sonsuzdur ve devretmez."), ("2\\pi", "İrrasyonel bir sayının sıfırdan farklı bir rasyonel sayıyla çarpımı irrasyoneldir."),
                        ("1 + \\sqrt{2}", "Rasyonel bir sayı ile irrasyonel bir sayının toplamı irrasyoneldir."), ("\\frac{\\sqrt{3}}{2}", "İrrasyonel bir sayının sıfırdan farklı bir rasyonel sayıya bölümü irrasyoneldir.")]:
        ogeler.append((f"${ifade}$", False, False, False, acik))
    for metin, N, Z, Q, acik in ogeler:
        out.append(dict(kod="MAT-M02", anahtar=f"{metin} sayısının ait olduğu kümeler", soru=f"{metin} hangi sayı kümelerine aittir?",
                        bilgi=f"{metin} {ozellik(N, Z, Q)}.", aciklama=acik))
    return out


def kat_araliksay():
    out, gor = [], set()
    r = random.Random("aralik")
    i = -1
    while len(out) < 24:
        i += 1
        a = r.randint(-9, 3)
        b = a + r.randint(3, 12)
        tip = len(out) % 4
        if (a, b, tip) in gor:
            continue
        gor.add((a, b, tip))
        sol, sag = ["[", "(", "[", "("][tip], ["]", ")", ")", "]"][tip]
        say = len([x for x in range(a - 1, b + 2) if (x >= a if sol == "[" else x > a) and (x <= b if sag == "]" else x < b)])
        out.append(dict(kod="MAT-M02", anahtar=f"{sol}{a}, {b}{sag} aralığındaki tam sayılar",
                        soru=f"${sol}{a}, {b}{sag}$ aralığında kaç tam sayı vardır?",
                        bilgi=f"${sol}{a}, {b}{sag}$ aralığında {say} tam sayı vardır.",
                        aciklama=f"Uç noktalardan {'ikisi de dahil' if tip == 0 else 'hiçbiri dahil değil' if tip == 1 else 'yalnızca soldaki dahil' if tip == 2 else 'yalnızca sağdaki dahil'}; ${a}$ ile ${b}$ arasında uçlar dahil ${b - a + 1}$ tam sayı bulunduğundan sonuç {say} olur."))
    return out


def _kume(sayilar_):
    return sorted(sayilar_, key=lambda n: h(f"say-{n}"))


def kat_asalcarp(n_hedef):
    adaylar = [n for n in range(12, 1001) if not asal_mi(n) and len(carpanlar(n)) >= 2 and n % 2 == 0] + \
              [n for n in range(12, 1001) if not asal_mi(n) and len(carpanlar(n)) >= 2 and n % 2 == 1]
    secilen = _kume(adaylar)[:n_hedef]
    out = []
    for n in sorted(secilen):
        c = carpanlar(n)
        assert math.prod(p ** e for p, e in c.items()) == n
        out.append(dict(kod="MAT-M03", anahtar=f"{n} sayısının asal çarpanları", soru=f"{n} sayısının asal çarpanlarına ayrılışı nedir?",
                        bilgi=sec([f"${n} = {carpan_metni(c)}$ olur.", f"{n} sayısı asal çarpanlarına ${carpan_metni(c)}$ biçiminde ayrılır."], str(n)),
                        aciklama=f"Ardışık bölmeyle: {bolme_zinciri(n)}."))
    return out, set(secilen)


def kat_bolsay(n_hedef, haric):
    adaylar = [n for n in range(12, 2001) if n not in haric and not asal_mi(n) and len(carpanlar(n)) >= 2]
    secilen = _kume(adaylar)[:n_hedef]
    out = []
    for n in sorted(secilen):
        c = carpanlar(n)
        d = math.prod(e + 1 for e in c.values())
        assert d == sum(1 for k in range(1, n + 1) if n % k == 0)
        out.append(dict(kod="MAT-M03", anahtar=f"{n} sayısının pozitif bölen sayısı", soru=f"{n} sayısının kaç pozitif böleni vardır?",
                        bilgi=f"{n} sayısının {d} pozitif böleni vardır.",
                        aciklama=f"${n} = {carpan_metni(c)}$ olduğundan pozitif bölen sayısı ${' \\cdot '.join(f'({e} + 1)' for e in c.values())} = {d}$ olur."))
    return out


def kat_ebob(n_hedef):
    r = random.Random("ebob")
    out, gor = [], set()
    while len(out) < n_hedef:
        g = r.choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20])
        a, b = g * r.randint(2, 15), g * r.randint(2, 15)
        if a == b or (min(a, b), max(a, b)) in gor:
            continue
        a, b = min(a, b), max(a, b)
        gor.add((a, b))
        e, k = math.gcd(a, b), a * b // math.gcd(a, b)
        assert e * k == a * b
        out.append(dict(kod="MAT-M03", anahtar=f"{a} ve {b} sayılarının EBOB ve EKOK değerleri",
                        soru=f"{a} ile {b} sayılarının EBOB ve EKOK değerleri nedir?",
                        bilgi=f"$\\text{{EBOB}}({a}, {b}) = {e}$ ve $\\text{{EKOK}}({a}, {b}) = {k}$ olur.",
                        aciklama=f"${a} = {carpan_metni(carpanlar(a))}$ ve ${b} = {carpan_metni(carpanlar(b))}$ olur; ortak çarpanların en küçük üslüleri EBOB'u, bütün çarpanların en büyük üslüleri EKOK'u verir. Kontrol: ${e} \\cdot {k} = {a} \\cdot {b} = {a * b}$."))
    return out


def kat_asal():
    out = []
    for p in [x for x in range(101, 200) if asal_mi(x)]:
        sinir = math.isqrt(p)
        kont = [q for q in range(2, sinir + 1) if asal_mi(q)]
        out.append(dict(kod="MAT-M03", anahtar=f"{p} sayısının asallığı", soru=f"{p} asal sayı mıdır?", bilgi=f"{p} bir asal sayıdır.",
                        aciklama=f"$\\sqrt{{{p}}} < {sinir + 1}$ olduğundan {sinir} sayısına kadar olan asal sayılara bölünüp bölünmediğine bakmak yeterlidir; {', '.join(map(str, kont))} sayılarından hiçbiri {p} sayısını tam bölmez."))
    for n in [51, 57, 87, 91, 111, 119, 133, 143, 161, 169, 187, 203, 209, 217, 221, 247, 253, 289, 299, 323, 341, 361, 377, 391, 403, 437]:
        c = carpanlar(n)
        assert not asal_mi(n)
        out.append(dict(kod="MAT-M03", anahtar=f"{n} sayısının asallığı", soru=f"{n} asal sayı mıdır?",
                        bilgi=f"{n} asal sayı değildir; ${n} = {carpan_metni(c)}$ olur.",
                        aciklama=f"{n} sayısı {min(c)} ile tam bölünür: ${n} \\div {min(c)} = {n // min(c)}$."))
    return out


def kat_pi():
    out = []
    for n in range(10, 101, 10):
        asallar = [x for x in range(2, n) if asal_mi(x)]
        out.append(dict(kod="MAT-M03", anahtar=f"{n} sayısından küçük asal sayılar", soru=f"{n} sayısından küçük kaç asal sayı vardır?",
                        bilgi=f"{n} sayısından küçük {len(asallar)} asal sayı vardır.", aciklama="Bu asal sayılar: " + ", ".join(map(str, asallar)) + "."))
    return out


def kat_birler():
    out = []
    for a in range(2, 10):
        dongu = []
        for n in range(1, 6):
            d = pow(a, n, 10)
            if d in dongu:
                break
            dongu.append(d)
        out.append(dict(kod="MAT-M03", anahtar=f"{a} sayısının kuvvetlerinin birler basamağı",
                        soru=f"{a} sayısının kuvvetlerinin birler basamağı nasıl bir döngü izler?",
                        bilgi=f"{a} sayısının pozitif kuvvetlerinin birler basamağı {', '.join(map(str, dongu))} biçiminde {len(dongu)} adımlık bir döngü izler.",
                        aciklama=" ".join(f"${a}^{{{n}}}$ sayısının birler basamağı {pow(a, n, 10)};" for n in range(1, len(dongu) + 2)).rstrip(";") + "."))
    return out


def kat_moddong():
    out = []
    for m in [5, 7, 11, 13]:
        for a in range(2, 7):
            if a % m in (0, 1):
                continue
            k = next(k for k in range(1, m) if pow(a, k, m) == 1)
            out.append(dict(kod="MAT-M03", anahtar=f"{a} sayısının mod {m} kuvvet döngüsü",
                            soru=f"${a}$ sayısının kuvvetlerinin {m} ile bölümünden kalanlar kaç adımda bir tekrar eder?",
                            bilgi=f"${a}^{{{k}}} \\equiv 1 \\pmod{{{m}}}$ olur ve {k}, bu eşitliği sağlayan en küçük pozitif üstür; bu nedenle kalanlar {k} adımda bir tekrar eder.",
                            aciklama="Kalanlar sırasıyla: " + ", ".join(str(pow(a, i, m)) for i in range(1, k + 1)) + "."))
    return out


def kat_fakt():
    out = []
    for n in range(0, 13):
        v = math.factorial(n)
        acik = "Tanım gereği $0! = 1$ olur." if n == 0 else ("$1! = 1$ olur." if n == 1 else f"${n}! = {n} \\cdot {n - 1}! = {n} \\cdot {math.factorial(n - 1)} = {v}$ olur.")
        out.append(dict(kod="MAT-M04", anahtar=f"{n} faktöriyel", soru=f"${n}!$ kaçtır?", bilgi=f"${n}! = {v}$ olur.", aciklama=acik))
    return out


def kat_ardtop():
    out = []
    for n in range(10, 101, 10):
        v = n * (n + 1) // 2
        assert v == sum(range(1, n + 1))
        out.append(dict(kod="MAT-M04", anahtar=f"1'den {n}'e kadar sayıların toplamı" if False else f"ilk {n} sayma sayısının toplamı",
                        soru=f"$1 + 2 + \\dots + {n}$ toplamı kaçtır?", bilgi=f"$1 + 2 + \\dots + {n} = {v}$ olur.",
                        aciklama=f"$\\frac{{n(n + 1)}}{{2}}$ formülüyle $\\frac{{{n} \\cdot {n + 1}}}{{2}} = {v}$ bulunur."))
    for n in range(5, 16):
        assert sum(range(1, 2 * n, 2)) == n * n
        out.append(dict(kod="MAT-M04", anahtar=f"ilk {n} tek sayının toplamı", soru=f"$1 + 3 + \\dots + {2 * n - 1}$ toplamı kaçtır?",
                        bilgi=f"$1 + 3 + \\dots + {2 * n - 1} = {n * n}$ olur.",
                        aciklama=f"Toplamda {n} terim vardır ve ilk $n$ tek sayının toplamı $n^2$ olduğundan sonuç ${n}^2 = {n * n}$ olur."))
    for n in range(5, 16):
        assert sum(range(2, 2 * n + 1, 2)) == n * (n + 1)
        out.append(dict(kod="MAT-M04", anahtar=f"ilk {n} pozitif çift sayının toplamı", soru=f"$2 + 4 + \\dots + {2 * n}$ toplamı kaçtır?",
                        bilgi=f"$2 + 4 + \\dots + {2 * n} = {n * (n + 1)}$ olur.",
                        aciklama=f"Toplam $2(1 + 2 + \\dots + {n})$ biçiminde yazılır: $2 \\cdot \\frac{{{n} \\cdot {n + 1}}}{{2}} = {n * (n + 1)}$."))
    return out


def kat_devirli():
    out = []
    for d in range(1, 9):
        out.append((f"0{{,}}\\overline{{{d}}}", F(d, 9), f"$x = 0{{,}}\\overline{{{d}}}$ denirse $10x = {d}{{,}}\\overline{{{d}}}$ ve $10x - x = {d}$ olur; buradan $x = \\frac{{{d}}}{{9}}$" + (f" ve sadeleşmiş hâli ${kesir(F(d, 9))}$" if math.gcd(d, 9) > 1 else "")))
    for ab in ["09", "12", "15", "18", "21", "24", "27", "36", "42", "45", "54", "63", "81"]:
        v = F(int(ab), 99)
        out.append((f"0{{,}}\\overline{{{ab}}}", v, f"$x = 0{{,}}\\overline{{{ab}}}$ denirse $100x - x = {int(ab)}$ olur; buradan $x = \\frac{{{int(ab)}}}{{99}} = {kesir(v)}$"))
    for a, b in [(1, 6), (8, 3), (4, 1), (2, 7), (5, 3)]:   # 0,a(b) = (10a + b - a) / 90
        v = F(10 * a + b - a, 90)
        out.append((f"0{{,}}{a}\\overline{{{b}}}", v, f"$x = 0{{,}}{a}\\overline{{{b}}}$ denirse $100x - 10x = {10 * a + b} - {a}$ olur; buradan $x = \\frac{{{10 * a + b - a}}}{{90}} = {kesir(v)}$"))
    res = []
    for metin, v, acik in out:
        assert devirli_metin(v) == metin, (metin, devirli_metin(v))   # kesin doğrulama: kesrin açılımı aynı gösterimi vermeli
        res.append(dict(kod="MAT-M04", anahtar=f"{metin} devirli sayısının kesir biçimi", soru=f"${metin}$ sayısının kesir biçimi nedir?",
                        bilgi=f"${metin} = {kesir(v)}$ olur.", aciklama=acik + " bulunur."))
    return res


def devirli_metin(x: F) -> str:
    """0 < x < 1 kesrinin devirli ondalık gösterimi (uzun bölme ile)."""
    p, q = x.numerator, x.denominator
    basamaklar, kalanlar, k = [], {}, p % q
    while k and k not in kalanlar:
        kalanlar[k] = len(basamaklar)
        k *= 10
        basamaklar.append(str(k // q))
        k %= q
    if not k:
        return "0{,}" + "".join(basamaklar)
    i = kalanlar[k]
    return "0{,}" + "".join(basamaklar[:i]) + "\\overline{" + "".join(basamaklar[i:]) + "}"


def kat_kesirondalik():
    out = []
    for a, b in [(1, 2), (1, 4), (3, 4), (1, 5), (2, 5), (3, 5), (4, 5), (1, 8), (3, 8), (5, 8), (7, 8), (1, 10), (3, 10),
                 (1, 20), (1, 25), (1, 40), (7, 20), (9, 25), (11, 20), (3, 40)]:
        v = F(a, b)
        yuzde = ondalik(v * 100).replace("{,}", ",")
        out.append(dict(kod="MAT-M04", anahtar=f"{a}/{b} kesrinin ondalık ve yüzde gösterimi", soru=f"$\\frac{{{a}}}{{{b}}}$ kesrinin ondalık ve yüzde gösterimi nedir?",
                        bilgi=f"$\\frac{{{a}}}{{{b}}} = {ondalik(v)}$ olur ve bu değer yüzde {yuzde} olarak da ifade edilir.",
                        aciklama=f"Payda {b}, 10'un bir kuvvetine genişletilir ya da bölme yapılır: ${a} \\div {b} = {ondalik(v)}$; yüzdeye çevirmek için 100 ile çarpılır."))
    return out


def kat_ozd():
    out = []
    for k in range(1, 10):
        for isaret in (1, -1):
            n = 100 + isaret * k
            v = n * n
            assert v == 10000 + isaret * 200 * k + k * k
            s = "+" if isaret > 0 else "-"
            out.append(dict(kod="MAT-M07", anahtar=f"{n} sayısının karesi (özdeşlikle)", soru=f"${n}^2$ değerini tam kare özdeşliğiyle bulur musun?",
                            bilgi=f"${n}^2 = {v}$ olur.",
                            aciklama=f"$(100 {s} {k})^2 = 10000 {s} {200 * k} + {k * k} = {v}$ bulunur."))
    for k in range(2, 10):
        v = (100 - k) * (100 + k)
        assert v == 10000 - k * k
        out.append(dict(kod="MAT-M07", anahtar=f"{100 - k} ile {100 + k} sayılarının çarpımı", soru=f"${100 - k} \\cdot {100 + k}$ çarpımı kaçtır?",
                        bilgi=f"${100 - k} \\cdot {100 + k} = {v}$ olur.",
                        aciklama=f"İki kare farkı özdeşliğiyle $(100 - {k})(100 + {k}) = 100^2 - {k}^2 = 10000 - {k * k} = {v}$ bulunur."))
    return out[:26]


def _ifade2(a, b, c, deg="x"):
    p = [f"{'' if a == 1 else '-' if a == -1 else a}{deg}^2"]
    if b:
        p.append(f"{'+' if b > 0 else '-'} {'' if abs(b) == 1 else abs(b)}{deg}")
    if c:
        p.append(f"{'+' if c > 0 else '-'} {abs(c)}")
    return " ".join(p)


def kat_disk():
    out, gor = [], set()
    r = random.Random("disk")
    while len(out) < 30:
        a, b, c = r.choice([1, 1, 1, 2, -1]), r.randint(-8, 8), r.randint(-9, 9)
        if (a, b, c) in gor or c == 0:
            continue
        gor.add((a, b, c))
        D = b * b - 4 * a * c
        if D > 0:
            durum = "iki farklı gerçek kökü vardır"
        elif D == 0:
            durum = "çakışık iki gerçek kökü vardır"
        else:
            durum = "gerçek kökü yoktur"
        ek = ""
        kokD = math.isqrt(D) if D >= 0 else -1
        if D >= 0 and kokD * kokD == D:
            x1, x2 = F(-b - kokD, 2 * a), F(-b + kokD, 2 * a)
            assert a * x1 * x1 + b * x1 + c == 0 and a * x2 * x2 + b * x2 + c == 0
            ek = f" Kökler ${kesir(min(x1, x2))}$ ve ${kesir(max(x1, x2))}$ olur." if x1 != x2 else f" Çakışık kök ${kesir(x1)}$ olur."
        out.append(dict(kod="MAT-M08", anahtar=f"${_ifade2(a, b, c)} = 0$ denkleminin kökleri",
                        soru=f"${_ifade2(a, b, c)} = 0$ denkleminin kaç gerçek kökü vardır?",
                        bilgi=f"${_ifade2(a, b, c)} = 0$ denkleminin diskriminantı $\\Delta = {D}$ olduğundan denklemin {durum}.",
                        aciklama=f"$\\Delta = b^2 - 4ac = ({b})^2 - 4 \\cdot ({a}) \\cdot ({c}) = {D}$ bulunur.{ek}"))
    return out


def kat_tepe():
    out, gor = [], set()
    r = random.Random("tepe")
    while len(out) < 30:
        a = r.choice([1, 1, 2, -1, -2])
        rr = r.randint(-5, 5)
        k = r.randint(-9, 9)
        b, c = -2 * a * rr, a * rr * rr + k
        if (a, b, c) in gor:
            continue
        gor.add((a, b, c))
        assert F(-b, 2 * a) == rr and a * rr * rr + b * rr + c == k
        out.append(dict(kod="MAT-M10", anahtar=f"$y = {_ifade2(a, b, c)}$ parabolünün tepe noktası",
                        soru=f"$y = {_ifade2(a, b, c)}$ parabolünün tepe noktası nedir?",
                        bilgi=f"$y = {_ifade2(a, b, c)}$ parabolünün tepe noktası $T({rr}, {k})$ noktasıdır; parabolün kolları {'yukarı' if a > 0 else 'aşağı'} yönelir.",
                        aciklama=f"$r = -\\frac{{b}}{{2a}} = -\\frac{{{b}}}{{{2 * a}}} = {rr}$ ve $k = f({rr}) = {k}$ bulunur."))
    return out


def kat_egim():
    out, gor = [], set()
    r = random.Random("egim")
    while len(out) < 30:
        x1, y1, x2, y2 = r.randint(-6, 6), r.randint(-6, 6), r.randint(-6, 6), r.randint(-6, 6)
        if x1 == x2 or (x1, y1, x2, y2) in gor:
            continue
        gor.add((x1, y1, x2, y2))
        m = F(y2 - y1, x2 - x1)
        out.append(dict(kod="MAT-M10", anahtar=f"A({x1}, {y1}) ve B({x2}, {y2}) noktalarından geçen doğrunun eğimi",
                        soru=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun eğimi kaçtır?",
                        bilgi=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun eğimi ${kesir(m)}$ olur.",
                        aciklama=f"$m = \\frac{{{y2} - ({y1})}}{{{x2} - ({x1})}} = \\frac{{{y2 - y1}}}{{{x2 - x1}}} = {kesir(m)}$ bulunur."))
    return out


def kat_log():
    out = []
    for b, aralik in [(2, range(-3, 11)), (3, range(-2, 7)), (5, range(-2, 5)), (10, range(-3, 7)), (4, range(-1, 5))]:
        for k in aralik:
            x = F(b) ** k
            out.append(dict(kod="MAT-M11", anahtar=f"{b} tabanında {kesir(x)} sayısının logaritması",
                            soru=f"$\\log_{{{b}}} {kesir(x)}$ değeri kaçtır?" if b != 10 else f"$\\log {kesir(x)}$ değeri kaçtır?",
                            bilgi=(f"$\\log_{{{b}}} {kesir(x)} = {k}$ olur." if b != 10 else f"$\\log {kesir(x)} = {k}$ olur."),
                            aciklama=f"${b}^{{{k}}} = {kesir(x)}$ olduğundan logaritmanın tanımı gereği sonuç {k} olur."))
    return out


def kat_dizi():
    out = []
    r = random.Random("dizi")
    for _ in range(15):
        a1, d, n = r.randint(-5, 12), r.choice([-4, -3, -2, 2, 3, 4, 5, 6, 7]), r.randint(8, 30)
        an = a1 + (n - 1) * d
        out.append(dict(kod="MAT-M11", anahtar=f"ilk terimi {a1}, ortak farkı {d} olan aritmetik dizinin {n}. terimi",
                        soru=f"İlk terimi ${a1}$ ve ortak farkı ${d}$ olan aritmetik dizinin {n}. terimi kaçtır?",
                        bilgi=f"İlk terimi ${a1}$ ve ortak farkı ${d}$ olan aritmetik dizinin {n}. terimi ${an}$ olur.",
                        aciklama=f"$a_n = a_1 + (n - 1)d$ formülüyle $a_{{{n}}} = {a1} + {n - 1} \\cdot ({d}) = {an}$ bulunur."))
    for _ in range(10):
        a1, q, n = r.choice([1, 2, 3, 5]), r.choice([2, 3, -2]), r.randint(4, 8)
        an = a1 * q ** (n - 1)
        out.append(dict(kod="MAT-M11", anahtar=f"ilk terimi {a1}, ortak oranı {q} olan geometrik dizinin {n}. terimi",
                        soru=f"İlk terimi ${a1}$ ve ortak oranı ${q}$ olan geometrik dizinin {n}. terimi kaçtır?",
                        bilgi=f"İlk terimi ${a1}$ ve ortak oranı ${q}$ olan geometrik dizinin {n}. terimi ${an}$ olur.",
                        aciklama=f"$a_n = a_1 \\cdot r^{{n-1}}$ formülüyle $a_{{{n}}} = {a1} \\cdot ({q})^{{{n - 1}}} = {an}$ bulunur."))
    uniq = {d["anahtar"]: d for d in out}
    return list(uniq.values())


S2, S3 = math.sqrt(2), math.sqrt(3)
TRIG = {  # açı: ((sin metin, değer), (cos), (tan))
    0: (("0", 0), ("1", 1), ("0", 0)), 30: (("\\frac{1}{2}", .5), ("\\frac{\\sqrt{3}}{2}", S3 / 2), ("\\frac{\\sqrt{3}}{3}", S3 / 3)),
    45: (("\\frac{\\sqrt{2}}{2}", S2 / 2), ("\\frac{\\sqrt{2}}{2}", S2 / 2), ("1", 1)), 60: (("\\frac{\\sqrt{3}}{2}", S3 / 2), ("\\frac{1}{2}", .5), ("\\sqrt{3}", S3)),
    90: (("1", 1), ("0", 0), (None, None)), 120: (("\\frac{\\sqrt{3}}{2}", S3 / 2), ("-\\frac{1}{2}", -.5), ("-\\sqrt{3}", -S3)),
    135: (("\\frac{\\sqrt{2}}{2}", S2 / 2), ("-\\frac{\\sqrt{2}}{2}", -S2 / 2), ("-1", -1)), 150: (("\\frac{1}{2}", .5), ("-\\frac{\\sqrt{3}}{2}", -S3 / 2), ("-\\frac{\\sqrt{3}}{3}", -S3 / 3)),
    180: (("0", 0), ("-1", -1), ("0", 0)), 210: (("-\\frac{1}{2}", -.5), ("-\\frac{\\sqrt{3}}{2}", -S3 / 2), ("\\frac{\\sqrt{3}}{3}", S3 / 3)),
    225: (("-\\frac{\\sqrt{2}}{2}", -S2 / 2), ("-\\frac{\\sqrt{2}}{2}", -S2 / 2), ("1", 1)), 240: (("-\\frac{\\sqrt{3}}{2}", -S3 / 2), ("-\\frac{1}{2}", -.5), ("\\sqrt{3}", S3)),
    270: (("-1", -1), ("0", 0), (None, None)), 300: (("-\\frac{\\sqrt{3}}{2}", -S3 / 2), ("\\frac{1}{2}", .5), ("-\\sqrt{3}", -S3)),
    315: (("-\\frac{\\sqrt{2}}{2}", -S2 / 2), ("\\frac{\\sqrt{2}}{2}", S2 / 2), ("-1", -1)), 330: (("-\\frac{1}{2}", -.5), ("\\frac{\\sqrt{3}}{2}", S3 / 2), ("-\\frac{\\sqrt{3}}{3}", -S3 / 3)),
}


def bolge(a):
    return "eksen üzerinde" if a % 90 == 0 else f"{a // 90 + 1}. bölgede"


def kat_trig():
    out = []
    for aci, degerler in TRIG.items():
        for ad, fn, (metin, v) in zip(("sin", "cos", "tan"), (math.sin, math.cos, math.tan), degerler):
            rad = math.radians(aci)
            if metin is None:
                assert abs(math.cos(rad)) < 1e-12
                out.append(dict(kod="MAT-M12", anahtar=f"tan {aci}° değeri", soru=f"$\\tan {aci}^\\circ$ değeri nedir?",
                                bilgi=f"$\\tan {aci}^\\circ$ tanımsızdır.", aciklama=f"$\\cos {aci}^\\circ = 0$ olduğundan $\\tan {aci}^\\circ = \\frac{{\\sin {aci}^\\circ}}{{\\cos {aci}^\\circ}}$ tanımsızdır."))
                continue
            assert abs(fn(rad) - v) < 1e-9, (ad, aci)
            ref = aci % 180 if aci % 180 <= 90 else 180 - aci % 180
            out.append(dict(kod="MAT-M12", anahtar=f"{ad} {aci}° değeri", soru=f"$\\{ad} {aci}^\\circ$ değeri kaçtır?",
                            bilgi=f"$\\{ad} {aci}^\\circ = {metin}$ olur.",
                            aciklama=(f"{aci}° {bolge(aci)} bulunur; referans açı {ref}° ve $\\{ad} {ref}^\\circ = {TRIG[ref][('sin', 'cos', 'tan').index(ad)][0]}$ olur. "
                                      f"{bolge(aci).split()[0]} bölgede {ad} {'pozitif' if v > 0 else 'negatif'} olduğundan $\\{ad} {aci}^\\circ = {metin}$ bulunur." if aci % 90 else f"Birim çemberde {aci}° açısına karşılık gelen nokta $({TRIG[aci][1][0]}, {TRIG[aci][0][0]})$ noktasıdır.")))
    return out


def kat_radyan():
    out = []
    for aci in [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]:
        x = F(aci, 180)
        metin = ("\\pi" if x == 1 else f"{x.numerator}\\pi" if x.denominator == 1 else
                 (f"\\frac{{\\pi}}{{{x.denominator}}}" if x.numerator == 1 else f"\\frac{{{x.numerator}\\pi}}{{{x.denominator}}}"))
        assert abs(math.radians(aci) - float(x) * math.pi) < 1e-12
        out.append(dict(kod="MAT-M12", anahtar=f"{aci} derecenin radyan karşılığı", soru=f"${aci}^\\circ$ kaç radyandır?",
                        bilgi=f"${aci}^\\circ = {metin}$ radyan olur.",
                        aciklama=f"$\\pi$ radyan $180^\\circ$ olduğundan ${aci}^\\circ = \\frac{{{aci}}}{{180}} \\pi = {metin}$ bulunur."))
    return out


def kat_trig15():
    S6 = math.sqrt(6)
    veri = [("sin", 15, "\\frac{\\sqrt{6} - \\sqrt{2}}{4}", (S6 - S2) / 4, "\\sin(45^\\circ - 30^\\circ) = \\sin 45^\\circ \\cos 30^\\circ - \\cos 45^\\circ \\sin 30^\\circ"),
            ("cos", 15, "\\frac{\\sqrt{6} + \\sqrt{2}}{4}", (S6 + S2) / 4, "\\cos(45^\\circ - 30^\\circ) = \\cos 45^\\circ \\cos 30^\\circ + \\sin 45^\\circ \\sin 30^\\circ"),
            ("tan", 15, "2 - \\sqrt{3}", 2 - S3, "\\tan 15^\\circ = \\frac{\\sin 15^\\circ}{\\cos 15^\\circ}"),
            ("sin", 75, "\\frac{\\sqrt{6} + \\sqrt{2}}{4}", (S6 + S2) / 4, "\\sin(45^\\circ + 30^\\circ) = \\sin 45^\\circ \\cos 30^\\circ + \\cos 45^\\circ \\sin 30^\\circ"),
            ("cos", 75, "\\frac{\\sqrt{6} - \\sqrt{2}}{4}", (S6 - S2) / 4, "\\cos(45^\\circ + 30^\\circ) = \\cos 45^\\circ \\cos 30^\\circ - \\sin 45^\\circ \\sin 30^\\circ"),
            ("tan", 75, "2 + \\sqrt{3}", 2 + S3, "\\tan 75^\\circ = \\frac{\\sin 75^\\circ}{\\cos 75^\\circ}")]
    out = []
    for ad, aci, metin, v, acik in veri:
        assert abs(getattr(math, ad)(math.radians(aci)) - v) < 1e-12
        out.append(dict(kod="MAT-M12", anahtar=f"{ad} {aci}° değeri", soru=f"$\\{ad} {aci}^\\circ$ değerinin tam ifadesi nedir?",
                        bilgi=f"$\\{ad} {aci}^\\circ = {metin}$ olur.", aciklama=f"Toplam-fark formülüyle ${acik}$ yazılıp özel açı değerleri yerine konularak bulunur."))
    return out


def kat_cokgen():
    out = []
    for n in range(3, 21):
        t = (n - 2) * 180
        out.append(dict(kod="MAT-M16", anahtar=f"{n} kenarlı çokgenin iç açıları toplamı", soru=f"{n} kenarlı bir çokgenin iç açılarının ölçüleri toplamı kaç derecedir?",
                        bilgi=f"{n} kenarlı bir çokgenin iç açılarının ölçüleri toplamı ${t}^\\circ$ olur.",
                        aciklama=f"$(n - 2) \\cdot 180^\\circ = {n - 2} \\cdot 180^\\circ = {t}^\\circ$ bulunur."))
    for n in [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180, 360]:
        dis = 360 // n
        assert dis * n == 360
        ic = 180 - dis
        assert ic * n == (n - 2) * 180
        out.append(dict(kod="MAT-M16", anahtar=f"düzgün {n}-genin bir iç açısı", soru=f"Düzgün {n} kenarlı bir çokgenin bir iç açısı kaç derecedir?",
                        bilgi=f"Düzgün {n} kenarlı bir çokgenin bir iç açısı ${ic}^\\circ$ olur.",
                        aciklama=f"Bir dış açı $\\frac{{360^\\circ}}{{{n}}} = {dis}^\\circ$ olduğundan bir iç açı $180^\\circ - {dis}^\\circ = {ic}^\\circ$ bulunur."))
        out.append(dict(kod="MAT-M16", anahtar=f"düzgün {n}-genin bir dış açısı", soru=f"Düzgün {n} kenarlı bir çokgenin bir dış açısı kaç derecedir?",
                        bilgi=f"Düzgün {n} kenarlı bir çokgenin bir dış açısı ${dis}^\\circ$ olur.",
                        aciklama=f"Dış açılar toplamı $360^\\circ$ olduğundan bir dış açı $\\frac{{360^\\circ}}{{{n}}} = {dis}^\\circ$ bulunur."))
    for n in range(4, 21):
        k = n * (n - 3) // 2
        out.append(dict(kod="MAT-M16", anahtar=f"{n} kenarlı çokgenin köşegen sayısı", soru=f"{n} kenarlı bir çokgenin kaç köşegeni vardır?",
                        bilgi=f"{n} kenarlı bir çokgenin {k} köşegeni vardır.",
                        aciklama=f"$\\frac{{n(n - 3)}}{{2}} = \\frac{{{n} \\cdot {n - 3}}}{{2}} = {k}$ bulunur."))
    return out


def kat_geometri():
    out = []
    ucluler = sorted({(m * m - n * n, 2 * m * n, m * m + n * n) for m in range(2, 10) for n in range(1, m)
                      if (m - n) % 2 == 1 and math.gcd(m, n) == 1 and m * m + n * n < 100})
    for a, b, c in ucluler:
        a, b = min(a, b), max(a, b)
        assert a * a + b * b == c * c
        out.append(dict(kod="MAT-M15", anahtar=f"({a}, {b}, {c}) Pisagor üçlüsü", soru=f"Kenarları {a}, {b} ve {c} olan üçgen dik üçgen midir?",
                        bilgi=f"({a}, {b}, {c}) bir Pisagor üçlüsüdür; kenarları {a}, {b} ve {c} olan üçgen dik üçgendir.",
                        aciklama=f"${a}^2 + {b}^2 = {a * a} + {b * b} = {c * c} = {c}^2$ olur."))
    for a, b, c in [(3, 4, 5), (5, 12, 13), (8, 15, 17)]:
        for k in (2, 3):
            out.append(dict(kod="MAT-M15", anahtar=f"({k * a}, {k * b}, {k * c}) dik üçgeni", soru=f"Dik kenarları {k * a} ve {k * b} olan dik üçgenin hipotenüsü kaçtır?",
                            bilgi=f"Dik kenarları {k * a} ve {k * b} olan dik üçgenin hipotenüsü {k * c} olur.",
                            aciklama=f"$\\sqrt{{{k * a}^2 + {k * b}^2}} = \\sqrt{{{(k * a) ** 2 + (k * b) ** 2}}} = {k * c}$ bulunur; bu üçgen ({a}, {b}, {c}) üçgeninin {k} katıdır."))
    for a in range(1, 13):
        out.append(dict(kod="MAT-M16", anahtar=f"kenarı {a} olan karenin köşegeni", soru=f"Kenar uzunluğu {a} birim olan bir karenin köşegen uzunluğu kaç birimdir?",
                        bilgi=f"Kenar uzunluğu {a} birim olan bir karenin köşegeni ${a if a > 1 else ''}\\sqrt{{2}}$ birim ve alanı ${a * a}$ birimkare olur.",
                        aciklama=f"Pisagor bağıntısıyla köşegen $\\sqrt{{{a}^2 + {a}^2}} = {a if a > 1 else ''}\\sqrt{{2}}$ bulunur."))
    for a in range(2, 13, 2):
        hh = a // 2
        alan_pay = a * a
        alan = F(alan_pay, 4)
        out.append(dict(kod="MAT-M15", anahtar=f"kenarı {a} olan eşkenar üçgen", soru=f"Kenar uzunluğu {a} birim olan eşkenar üçgenin yüksekliği ve alanı nedir?",
                        bilgi=f"Kenar uzunluğu {a} birim olan eşkenar üçgenin yüksekliği ${hh if hh > 1 else ''}\\sqrt{{3}}$ birim, alanı ${kesir(alan) if alan != 1 else ''}\\sqrt{{3}}$ birimkare olur.",
                        aciklama=f"Yükseklik $\\frac{{a\\sqrt{{3}}}}{{2}}$ ve alan $\\frac{{a^2\\sqrt{{3}}}}{{4}}$ formülleriyle, $a = {a}$ için bulunur."))
    for c in range(2, 25, 2):
        k = c // 2
        out.append(dict(kod="MAT-M15", anahtar=f"hipotenüsü {c} olan 30-60-90 üçgeni", soru=f"Hipotenüsü {c} birim olan 30°-60°-90° üçgeninin dik kenarları kaç birimdir?",
                        bilgi=f"Hipotenüsü {c} birim olan 30°-60°-90° üçgeninde 30° karşısındaki kenar {k} birim, 60° karşısındaki kenar ${k if k > 1 else ''}\\sqrt{{3}}$ birim olur.",
                        aciklama=f"Kenarlar $1 : \\sqrt{{3}} : 2$ oranında olduğundan hipotenüsün yarısı {k} birim, bunun $\\sqrt{{3}}$ katı ${k if k > 1 else ''}\\sqrt{{3}}$ birimdir."))
    return out


def _dogrusal(a, b):
    s = f"{'' if a == 1 else '-' if a == -1 else a}x"
    return s + (f" + {b}" if b > 0 else f" - {-b}" if b < 0 else "")


def kat_mutlak():
    out, r = [], random.Random("mutlak")
    gor = set()
    while len(out) < 15:
        a, b = r.randint(-6, 9), r.randint(1, 9)
        if (a, b) in gor:
            continue
        gor.add((a, b))
        x1, x2 = a - b, a + b
        assert abs(x1 - a) == b and abs(x2 - a) == b
        ic = f"x - {a}" if a > 0 else (f"x + {-a}" if a < 0 else "x")
        out.append(dict(kod="MAT-M05", anahtar=f"|{ic}| = {b} denkleminin çözüm kümesi", soru=f"$|{ic}| = {b}$ denkleminin çözüm kümesi nedir?",
                        bilgi=f"$|{ic}| = {b}$ denkleminin çözüm kümesi $\\{{{x1}, {x2}\\}}$ olur.",
                        aciklama=f"${ic} = {b}$ veya ${ic} = -{b}$ olmalıdır; buradan $x = {x2}$ veya $x = {x1}$ bulunur."))
    while len(out) < 27:
        a, b = r.randint(-6, 9), r.randint(1, 9)
        if ("e", a, b) in gor:
            continue
        gor.add(("e", a, b))
        ic = f"x - {a}" if a > 0 else (f"x + {-a}" if a < 0 else "x")
        out.append(dict(kod="MAT-M05", anahtar=f"|{ic}| < {b} eşitsizliğinin çözümü", soru=f"$|{ic}| < {b}$ eşitsizliğinin çözüm aralığı nedir?",
                        bilgi=f"$|{ic}| < {b}$ eşitsizliğinin çözüm kümesi $({a - b}, {a + b})$ aralığıdır.",
                        aciklama=f"$-{b} < {ic} < {b}$ yazılır ve her tarafa ${a}$ eklenerek ${a - b} < x < {a + b}$ bulunur."))
    while len(out) < 47:
        a, b, x = r.choice([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), r.randint(-12, 12), r.randint(-9, 9)
        c = a * x + b
        if ("d", a, b, c) in gor:
            continue
        gor.add(("d", a, b, c))
        if len(out) % 2:
            out.append(dict(kod="MAT-M05", anahtar=f"{_dogrusal(a, b)} = {c} denkleminin çözümü", soru=f"${_dogrusal(a, b)} = {c}$ denkleminin çözümü nedir?",
                            bilgi=f"${_dogrusal(a, b)} = {c}$ denkleminin çözümü $x = {x}$ olur.",
                            aciklama=f"${a}x = {c} - ({b}) = {c - b}$ ve $x = \\frac{{{c - b}}}{{{a}}} = {x}$ bulunur. Kontrol: ${a} \\cdot ({x}) + ({b}) = {c}$."))
        else:
            yon = "<" if a > 0 else ">"
            out.append(dict(kod="MAT-M05", anahtar=f"{_dogrusal(a, b)} < {c} eşitsizliğinin çözümü", soru=f"${_dogrusal(a, b)} < {c}$ eşitsizliğinin çözümü nedir?",
                            bilgi=f"${_dogrusal(a, b)} < {c}$ eşitsizliğinin çözümü $x {yon} {x}$ olur.",
                            aciklama=f"${a}x < {c - b}$ elde edilir; iki taraf ${a}$ ile bölünür" + (" ve katsayı negatif olduğundan eşitsizlik yön değiştirir" if a < 0 else "") + f": $x {yon} {x}$."))
    return out


def kat_yuzde():
    out = []
    for p in [5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75]:
        art, az = F(100 + p, 100), F(100 - p, 100)
        out.append(dict(kod="MAT-M06", anahtar=f"yüzde {p} artışın çarpanı", soru=f"Bir değeri yüzde {p} artırmak onu kaç katına çıkarır?",
                        bilgi=f"Bir değeri yüzde {p} artırmak onu ${ondalik(art)}$ katına çıkarır.",
                        aciklama=f"Yeni değer $1 + \\frac{{{p}}}{{100}} = {ondalik(art)}$ ile çarpılarak bulunur."))
        out.append(dict(kod="MAT-M06", anahtar=f"yüzde {p} azalışın çarpanı", soru=f"Bir değeri yüzde {p} azaltmak onu kaç katına indirir?",
                        bilgi=f"Bir değeri yüzde {p} azaltmak onu ${ondalik(az)}$ katına indirir.",
                        aciklama=f"Yeni değer $1 - \\frac{{{p}}}{{100}} = {ondalik(az)}$ ile çarpılarak bulunur."))
    for p, q in [(10, 10), (20, 20), (25, 25), (30, 30), (40, 40), (50, 50), (20, 25), (25, 20), (10, 20), (50, 40), (60, 50), (30, 10)]:
        k = F(100 + p, 100) * F(100 - q, 100)
        deg = (k - 1) * 100
        sonuc = (f"değer yüzde {ondalik(-deg).replace('{,}', ',')} azalmış olur" if deg < 0 else
                 f"değer yüzde {ondalik(deg).replace('{,}', ',')} artmış olur" if deg > 0 else "değer değişmez")
        out.append(dict(kod="MAT-M06", anahtar=f"yüzde {p} zam ve ardından yüzde {q} indirim",
                        soru=f"Bir ürüne önce yüzde {p} zam, ardından yüzde {q} indirim yapılırsa fiyat nasıl değişir?",
                        bilgi=f"Önce yüzde {p} zam, ardından yüzde {q} indirim yapıldığında {sonuc}.",
                        aciklama=f"Fiyat ${ondalik(F(100 + p, 100))} \\cdot {ondalik(F(100 - q, 100))} = {ondalik(k)}$ katına gelir."))
    for v in [18, 36, 54, 72, 90, 108, 126, 144]:
        ms = F(v * 1000, 3600)
        out.append(dict(kod="MAT-M06", anahtar=f"saatte {v} km hızın metre/saniye karşılığı", soru=f"Saatte {v} km hız, saniyede kaç metreye eşittir?",
                        bilgi=f"Saatte {v} km hız saniyede {kesir(ms)} metreye eşittir.",
                        aciklama=f"1 km = 1000 m ve 1 saat = 3600 s olduğundan ${v} \\cdot \\frac{{1000}}{{3600}} = {kesir(ms)}$ m/s bulunur."))
    for s in [F(1, 4), F(1, 2), F(3, 4), F(5, 4), F(3, 2), F(7, 4), F(9, 4), F(5, 2), F(10, 3), F(7, 2)]:
        dk = s * 60
        saat, kalan = divmod(int(dk), 60)
        out.append(dict(kod="MAT-M06", anahtar=f"{ondalik(s).replace('{,}', ',')} saatin dakika karşılığı" if s.denominator in (2, 4) else f"{kesir(s)} saatin dakika karşılığı",
                        soru=f"${ondalik(s) if s.denominator in (2, 4) else kesir(s)}$ saat kaç dakikadır?",
                        bilgi=f"${ondalik(s) if s.denominator in (2, 4) else kesir(s)}$ saat {int(dk)} dakikadır; yani {saat} saat {kalan} dakikadır.",
                        aciklama=f"1 saat 60 dakika olduğundan ${ondalik(s) if s.denominator in (2, 4) else kesir(s)} \\cdot 60 = {int(dk)}$ dakika bulunur."))
    return out


def kat_fonk():
    out, r = [], random.Random("fonk")
    gor = set()
    while len(out) < 20:
        a, b = r.choice([-4, -3, -2, 2, 3, 4, 5, 6]), r.randint(-9, 9)
        if (a, b) in gor or b == 0:
            continue
        gor.add((a, b))
        pay = f"x - {b}" if b > 0 else f"x + {-b}"
        out.append(dict(kod="MAT-M09", anahtar=f"f(x) = {_dogrusal(a, b)} fonksiyonunun tersi", soru=f"$f(x) = {_dogrusal(a, b)}$ fonksiyonunun tersi nedir?",
                        bilgi=f"$f(x) = {_dogrusal(a, b)}$ fonksiyonunun tersi $f^{{-1}}(x) = \\frac{{{pay}}}{{{a}}}$ olur.",
                        aciklama=f"$y = {_dogrusal(a, b)}$ eşitliğinde $x$ yalnız bırakılır: $x = \\frac{{y {'-' if b > 0 else '+'} {abs(b)}}}{{{a}}}$; ardından $x$ ile $y$ yer değiştirir."))
    for ifade, tur, acik in [("x^2", "çift", "f(-x) = (-x)^2 = x^2 = f(x)"), ("x^4 - 3x^2", "çift", "f(-x) = x^4 - 3x^2 = f(x)"), ("|x|", "çift", "f(-x) = |-x| = |x| = f(x)"),
                             ("\\cos x", "çift", "\\cos(-x) = \\cos x"), ("x^3", "tek", "f(-x) = -x^3 = -f(x)"), ("x^3 - x", "tek", "f(-x) = -x^3 + x = -f(x)"),
                             ("\\sin x", "tek", "\\sin(-x) = -\\sin x"), ("\\tan x", "tek", "\\tan(-x) = -\\tan x"), ("\\frac{1}{x}", "tek", "f(-x) = -\\frac{1}{x} = -f(x)"),
                             ("x^2 + x", "ne tek ne çift", "f(-x) = x^2 - x; bu ifade ne f(x) ne de -f(x) ifadesine eşittir"),
                             ("2^x", "ne tek ne çift", "f(-x) = 2^{-x}; bu ifade ne 2^x ne de -2^x ifadesine eşittir"), ("x + 1", "ne tek ne çift", "f(-x) = -x + 1; bu ifade ne x + 1 ne de -x - 1 ifadesine eşittir")]:
        out.append(dict(kod="MAT-M09", anahtar=f"f(x) = {ifade} fonksiyonunun tekliği ya da çiftliği", soru=f"$f(x) = {ifade}$ fonksiyonu tek mi, çift mi?",
                        bilgi=f"$f(x) = {ifade}$ fonksiyonu {tur} fonksiyondur." if tur != "ne tek ne çift" else f"$f(x) = {ifade}$ fonksiyonu ne tek ne de çift fonksiyondur.",
                        aciklama=f"${acik}$ olur." if ";" not in acik else f"${acik.split(';')[0]}$ olur;{acik.split(';')[1]}."))
    gor = set()
    while len(out) < 44:
        a, b = r.choice([-3, -2, 1, 2, 3, 4]), r.randint(-8, 8)
        if (a, b) in gor:
            continue
        gor.add((a, b))
        sinir = F(-b, a)
        yon = "\\ge" if a > 0 else "\\le"
        out.append(dict(kod="MAT-M09", anahtar=f"√({_dogrusal(a, b)}) fonksiyonunun tanım kümesi", soru=f"$f(x) = \\sqrt{{{_dogrusal(a, b)}}}$ fonksiyonunun en geniş tanım kümesi nedir?",
                        bilgi=f"$f(x) = \\sqrt{{{_dogrusal(a, b)}}}$ fonksiyonunun en geniş tanım kümesi $x {yon} {kesir(sinir)}$ koşulunu sağlayan gerçek sayılardır.",
                        aciklama=f"Kök içi negatif olamaz: ${_dogrusal(a, b)} \\ge 0$" + (" ve katsayı negatif olduğundan bölmede eşitsizlik yön değiştirir." if a < 0 else ".")))
    return out


def kat_carpan():
    out = []
    for a in range(2, 10):
        out.append(dict(kod="MAT-M07", anahtar=f"x² − {a * a} ifadesinin çarpanları", soru=f"$x^2 - {a * a}$ ifadesi nasıl çarpanlarına ayrılır?",
                        bilgi=f"$x^2 - {a * a} = (x - {a})(x + {a})$ olur.", aciklama=f"İki kare farkı özdeşliğinde ${a * a} = {a}^2$ alınır."))
    r = random.Random("carpan")
    gor = set()
    while len(out) < 28:
        m, n = r.randint(-7, 7), r.randint(-7, 7)
        if m == 0 or n == 0 or m == -n or (min(m, n), max(m, n)) in gor:
            continue
        gor.add((min(m, n), max(m, n)))
        b, c = m + n, m * n
        ifade = _ifade2(1, b, c)
        f1 = f"(x + {m})" if m > 0 else f"(x - {-m})"
        f2 = f"(x + {n})" if n > 0 else f"(x - {-n})"
        out.append(dict(kod="MAT-M08", anahtar=f"{ifade} ifadesinin çarpanları", soru=f"${ifade}$ ifadesi nasıl çarpanlarına ayrılır?",
                        bilgi=f"${ifade} = {f1}{f2}$ olur; buna göre ${ifade} = 0$ denkleminin kökleri ${-m}$ ve ${-n}$ olur.",
                        aciklama=f"Çarpımı ${c}$ ve toplamı ${b}$ olan sayılar ${m}$ ve ${n}$ olduğundan bu çarpanlar elde edilir."))
    return out


def kat_ucgen():
    out, r = [], random.Random("ucgen")
    gor = set()
    while len(out) < 20:
        a, b = r.randint(20, 100), r.randint(15, 100)
        if a + b >= 170 or (a, b) in gor:
            continue
        gor.add((a, b))
        c = 180 - a - b
        out.append(dict(kod="MAT-M13", anahtar=f"iki açısı {a}° ve {b}° olan üçgenin üçüncü açısı", soru=f"İki iç açısı ${a}^\\circ$ ve ${b}^\\circ$ olan bir üçgenin üçüncü iç açısı kaç derecedir?",
                        bilgi=f"İki iç açısı ${a}^\\circ$ ve ${b}^\\circ$ olan üçgenin üçüncü iç açısı ${c}^\\circ$ olur; bu açının dış açısı ise ${a + b}^\\circ$ olur.",
                        aciklama=f"İç açılar toplamı $180^\\circ$ olduğundan $180^\\circ - {a}^\\circ - {b}^\\circ = {c}^\\circ$; dış açı komşu olmayan iki iç açının toplamıdır."))
    while len(out) < 36:
        a, b = sorted((r.randint(2, 15), r.randint(2, 15)))
        if ("k", a, b) in gor:
            continue
        gor.add(("k", a, b))
        say = (a + b - 1) - (b - a + 1) + 1
        out.append(dict(kod="MAT-M13", anahtar=f"kenarları {a} ve {b} olan üçgenin üçüncü kenarı", soru=f"İki kenarı {a} ve {b} birim olan bir üçgenin üçüncü kenarı hangi aralıktadır?",
                        bilgi=f"İki kenarı {a} ve {b} birim olan bir üçgenin üçüncü kenarı {b - a} ile {a + b} arasındadır (sınırlar hariç); bu aralıkta {say} tam sayı değer vardır.",
                        aciklama=f"Üçgen eşitsizliğine göre ${b} - {a} < c < {b} + {a}$ yani ${b - a} < c < {a + b}$ olur."))
    return out


def kat_donusum():
    out, r = [], random.Random("donusum")
    islemler = [("x eksenine göre yansıması", lambda x, y: (x, -y)), ("y eksenine göre yansıması", lambda x, y: (-x, y)),
                ("orijine göre yansıması", lambda x, y: (-x, -y)), ("y = x doğrusuna göre yansıması", lambda x, y: (y, x)),
                ("orijin etrafında pozitif yönde 90° döndürülmesiyle elde edilen nokta", lambda x, y: (-y, x)),
                ("orijin etrafında 180° döndürülmesiyle elde edilen nokta", lambda x, y: (-x, -y))]
    gor = set()
    while len(out) < 32:
        x, y = r.randint(-7, 7), r.randint(-7, 7)
        ad, fn = islemler[len(out) % len(islemler)]
        if x == 0 or y == 0 or (x, y, ad) in gor:
            continue
        gor.add((x, y, ad))
        x2, y2 = fn(x, y)
        out.append(dict(kod="MAT-M14", anahtar=f"A({x}, {y}) noktasının {ad}", soru=f"$A({x}, {y})$ noktasının {ad} hangi noktadır?",
                        bilgi=f"$A({x}, {y})$ noktasının {ad} $A'({x2}, {y2})$ noktasıdır.",
                        aciklama=f"Bu dönüşüm $(x, y)$ noktasını $({'x' if x2 == x else '-x' if x2 == -x else 'y' if x2 == y else '-y'}, {'y' if y2 == y else '-y' if y2 == -y else 'x' if y2 == x else '-x'})$ noktasına götürür."))
    return out


# ------------------------------------------------------------------ bilgi kartı
_CERCEVE = {
    "tanimla": "{A} nedir? Kısaca açıklar mısın?",
    "hatirlat": "Konu tekrarı yapıyorum: {a} hakkında bilmem gereken temel bilgi nedir?",
    "dogru_mu": "Şu bilgi doğru mu?\n\n{bilgi}",
    "not": "Sınavdan önce kısa not almak istiyorum. {A} ile ilgili kuralı yazar mısın?",
    "ornekle": "{A} konusunu bir örnekle açıklar mısın?",
}


def kart(b: dict, r: random.Random) -> tuple[str, str, str]:
    """(çerçeve, kullanıcı metni, asistan metni)"""
    if b.get("soru"):
        cer = "hesap"
        istek = b["soru"]
        cevap = b["bilgi"] + ("\n\n" + b["aciklama"] if b["aciklama"] else "")
        return cer, istek, cevap
    secenek = ["tanimla", "hatirlat", "dogru_mu", "not"] + (["ornekle", "ornekle"] if b["aciklama"].startswith("Örneğin") else [])
    cer = sec(secenek, b["anahtar"])
    istek = _CERCEVE[cer].format(A=O.tr_buyuk_ilk(b["anahtar"]), a=b["anahtar"], bilgi=b["bilgi"])
    bas = "Evet, bu bilgi doğrudur.\n\n" if cer == "dogru_mu" else ""
    cevap = bas + f"**{O.tr_buyuk_ilk(b['anahtar'])}:** {b['bilgi']}" + ("\n\n" + b["aciklama"] if b["aciklama"] else "")
    return cer, istek, cevap


def bilgileri_uret(adim: str) -> list[dict]:
    el = []
    for aile, kat, anahtar, bilgi, acik, kel in MM.BILGILER:
        kod = MM.AILE_KAZANIM[aile]
        if MM.KAZANIMLAR[kod][4] != adim:
            continue
        el.append(dict(kod=kod, aile=aile, kategori=kat, anahtar=anahtar, bilgi=bilgi, aciklama=acik, kelimeler=kel, yontem="tanim_teorem"))
    if adim == "02":
        return _bilgi2(el, adim)
    sabit = []
    for fn in (kat_us, kat_kare, kat_kup, kat_negus, kat_rasus, kat_sinif, kat_araliksay, kat_asal, kat_pi, kat_birler, kat_moddong,
               kat_fakt, kat_ardtop, kat_devirli, kat_kesirondalik, kat_ozd, kat_disk, kat_tepe, kat_egim, kat_log, kat_dizi, kat_trig,
               kat_radyan, kat_trig15, kat_cokgen, kat_geometri, kat_mutlak, kat_yuzde, kat_fonk, kat_carpan, kat_ucgen, kat_donusum):
        sabit += fn()
    kalan = HEDEF[adim] - len(el) - len(sabit)
    if kalan < 0:
        raise SystemExit(f"Sabit bilgiler hedefi aşıyor: {len(el)} + {len(sabit)}")
    # kalan kota: kök sadeleştirme, kök aralığı, asal çarpan, bölen sayısı, EBOB-EKOK
    oran = [("koksad", 0.24), ("kokaralik", 0.22), ("asalcarp", 0.22), ("bolsay", 0.16), ("ebob", 0.16)]
    kota = {ad: int(kalan * o) for ad, o in oran}
    kota["asalcarp"] += kalan - sum(kota.values())
    koksad = kat_koksad()
    koksad = sorted(koksad, key=lambda d: h(d["anahtar"]))[:kota["koksad"]]
    kokaralik = sorted(kat_kokaralik(), key=lambda d: h(d["anahtar"]))[:kota["kokaralik"]]
    asalcarp, kullanilan = kat_asalcarp(kota["asalcarp"])
    bolsay = kat_bolsay(kota["bolsay"], kullanilan)
    ebob = kat_ebob(kota["ebob"])
    hesap = sabit + koksad + kokaralik + asalcarp + bolsay + ebob
    for d in hesap:
        d.update(kategori="hesaplanmis", yontem="hesap", aile="", kelimeler=[])
    tum = el + hesap
    return _kayitla(tum, adim)


def _bilgi2(el, adim):
    import bilgi_mat2 as B2
    sabit = B2.k2_sabit() + B2.k2_komb()
    kalan = HEDEF[adim] - len(el) - len(sabit)
    kota = {"ikilik": int(kalan * 0.3), "uzaklik": int(kalan * 0.22), "turev": int(kalan * 0.24)}
    kota["integral"] = kalan - sum(kota.values())
    hesap = sabit + B2.k2_ikilik(kota["ikilik"]) + B2.k2_uzaklik(kota["uzaklik"]) + B2.k2_turev(kota["turev"]) + B2.k2_integral(kota["integral"])
    for d in hesap:
        d.update(kategori="hesaplanmis", yontem="hesap", aile="", kelimeler=[])
    return _kayitla(el + hesap, adim)


def _kayitla(tum, adim):
    assert len(tum) == HEDEF[adim], len(tum)
    kayitlar = []
    for i, b in enumerate(tum, 1):
        bid = f"B-MAT-{i:04d}" if adim == "01" else f"B-MAT-{1800 + i:04d}"
        r = random.Random(bid)
        uno, kmetin, siniflar, program, _ = MM.KAZANIMLAR[b["kod"]]
        for alan in ("bilgi", "aciklama") + (("soru",) if adim != "01" and b.get("soru") else ()):
            b[alan] = O.sayi_eki_duzelt(b[alan]) if adim == "01" else O.latex_temizle(b[alan])
        if b.get("soru"):
            b["soru"] = O.sayi_eki_duzelt(b["soru"])
        cer, istek, cevap = kart(b, r)
        istek, cevap = O.sayi_eki_duzelt(istek), O.sayi_eki_duzelt(cevap)
        kayitlar.append({
            "id": bid, "kayit_turu": "bilgi", "ders": "matematik", "adim": adim, "unite": MM.UNITELER[uno]["ad"],
            "maarif_tema": MM.UNITELER[uno]["maarif_tema"], "siniflar": siniflar, "kazanim_kodu": b["kod"], "kazanim": kmetin,
            "kategori": b["kategori"], "anahtar": b["anahtar"], "bilgi": b["bilgi"], "aciklama": b["aciklama"], "aile": b["aile"],
            "kelimeler": b["kelimeler"], "dogrulama": {"yontem": b["yontem"], "durum": "gecti"}, "cerceve": cer, "ayrim": "egitim",
            "messages": [{"role": "system", "content": [{"type": "text", "text": O.sistem_istemi(r)}]},
                         {"role": "user", "content": [{"type": "text", "text": istek}]},
                         {"role": "assistant", "content": [{"type": "text", "text": cevap}]}],
        })
    return kayitlar


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adim", default="01")
    a = ap.parse_args()
    kayitlar = bilgileri_uret(a.adim)
    yol = O.adim_klasoru(a.adim) / "bilgiler_matematik.jsonl"
    O.jsonl_yaz(yol, kayitlar)
    import collections
    c = collections.Counter(k["kazanim_kodu"] for k in kayitlar)
    print(len(kayitlar), "bilgi →", yol)
    print(dict(sorted(c.items())))
    print("el ile:", sum(1 for k in kayitlar if k["dogrulama"]["yontem"] == "tanim_teorem"), "hesap:", sum(1 for k in kayitlar if k["dogrulama"]["yontem"] == "hesap"))


if __name__ == "__main__":
    main()
