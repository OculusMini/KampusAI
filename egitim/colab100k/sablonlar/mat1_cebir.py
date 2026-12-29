"""Matematik I — cebir: doğrusal/mutlak değer fonksiyonları, denklem-eşitsizlik, fonksiyonlar, parabol,
ikinci derece denklemler, tanım kümesi, mantık, algoritma ve kümeler."""
import itertools
import math
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import (Soru, Tekrar, ek, isaretli, kontrol, kume, m, polinom, sayi, dogrusal)

U9N = "2. Tema: Nicelikler ve Değişimler"
U10N = "4. Tema: Nicelikler ve Değişimler"
U9A = "5. Tema: Algoritma ve Bilişim"


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: m(x), sirali=False)


def nokta(x, y):
    return f"({sayi(x)}, {sayi(y)})"


@K.aile(kod="MAT.9.2.1", sinif=9, unite=U9N, formlar=10, sekil=(5, 6, 7, 8),
        kazanim="Doğrusal referans fonksiyon ve türetilen doğrusal fonksiyonların nitel özelliklerine ilişkin matematiksel muhakeme yapabilme")
def dogrusal_f(r, f):
    a = r.choice([x for x in range(-6, 7) if x != 0])
    b = r.randint(-9, 9)
    fn = r.choice(["f", "g", "h"])
    if f == 0:
        p, q = r.sample(range(-6, 7), 2)
        v = a * p + b + a * q + b
        return Soru(f"${fn}(x) = {dogrusal(a, b)}$ olduğuna göre ${fn}({p}) + {fn}({q})$ kaçtır?", v,
                    [a * (p + q) + b, v + a, v - b if b else v + 2, a * p * q + b],
                    [f"${fn}({p}) = {a}\\cdot{isaretli(p)} {'+' if b >= 0 else '-'} {abs(b)} = {a * p + b}$.", f"${fn}({q}) = {a * q + b}$.",
                     f"Toplam: ${a * p + b} + {isaretli(a * q + b)} = {v}$."], f"${v}$")
    if f == 1:
        p, s_ = r.sample(range(-5, 6), 2)
        u = r.randint(-8, 8)
        kontrol(u not in (p, s_))
        q, t = a * p + b, a * s_ + b
        v = a * u + b
        return Soru(f"${fn}$ doğrusal bir fonksiyondur. ${fn}({p}) = {q}$ ve ${fn}({s_}) = {t}$ olduğuna göre ${fn}({u})$ kaçtır?", v,
                    [v + a, v - a, q + t, -v if v else 3],
                    [f"${fn}(x) = ax + b$ olsun. Eğim: $a = \\frac{{{t} - {isaretli(q)}}}{{{s_} - {isaretli(p)}}} = {a}$.",
                     f"${fn}({p}) = {q} \\Rightarrow {a}\\cdot{isaretli(p)} + b = {q} \\Rightarrow b = {b}$.", f"${fn}({u}) = {a}\\cdot{isaretli(u)} {'+' if b >= 0 else '-'} {abs(b)} = {v}$."], f"${v}$")
    if f == 2:
        k = r.choice([x for x in range(-6, 16) if x not in (0, 1)])
        v = a * k + b
        return Soru(f"${fn}$ doğrusal bir fonksiyon ve her $x$ için ${fn}(x + 1) - {fn}(x) = {a}$ eşitliği sağlanıyor. ${fn}(0) = {b}$ olduğuna göre ${fn}({k})$ kaçtır?", v,
                    [v + a, a + b + k, b * k + a, v - a],
                    [f"$x$ bir arttığında fonksiyon ${a}$ değiştiğinden eğim ${a}$'dır: ${fn}(x) = {dogrusal(a, b)}$.".replace(f"${a}$'dır", f"${a}$ olur"),
                     f"${fn}({k}) = {a}\\cdot{isaretli(k)} {'+' if b >= 0 else '-'} {abs(b)} = {v}$."], f"${v}$")
    if f == 3:
        c = r.randint(-5, 5)
        mm = c
        kat = r.randint(-5, 5)
        sabit = r.choice([x for x in range(-9, 10) if x])
        kontrol(kat + mm != 0)
        x0 = r.randint(-4, 5)
        v = (kat + mm) * x0 + sabit
        return Soru(f"${fn}(x) = (m {'-' if c >= 0 else '+'} {abs(c)})x^{{2}} + (m {'+' if kat >= 0 else '-'} {abs(kat)})x {'+' if sabit >= 0 else '-'} {abs(sabit)}$ fonksiyonu doğrusal bir fonksiyon olduğuna göre ${fn}({x0})$ kaçtır?".replace("m - 0", "m").replace("m + 0", "m"),
                    v, [v + kat, sabit, v - x0 if x0 else v + 1, (kat - mm) * x0 + sabit],
                    [f"Doğrusal olması için $x^{{2}}$'nin katsayısı sıfır olmalı: $m = {mm}$.", f"${fn}(x) = {dogrusal(kat + mm, sabit)}$.",
                     f"${fn}({x0}) = {v}$."], f"${v}$")
    if f == 4:
        x1 = F(-b, a)
        kontrol(x1.denominator == 1 and b != 0)
        v = F(abs(b) * abs(x1), 2)
        return Soru(f"$y = {dogrusal(a, b)}$ doğrusunun koordinat eksenleriyle oluşturduğu üçgenin alanı kaç birimkaredir?", v,
                    [abs(b) * abs(x1), v + 1, F(abs(b) + abs(x1), 2), v * 4 if v * 4 != abs(b) * abs(x1) else v + 2],
                    [f"$y$ eksenini kestiği nokta: $(0, {b})$.", f"$x$ eksenini kestiği nokta: $y = 0 \\Rightarrow x = {sayi(x1)}$.",
                     f"Alan: $\\frac{{{abs(b)} \\cdot {abs(x1)}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f in (5, 6, 7, 8):
        # grafik: iki tam sayı noktasından geçen doğru
        a = r.choice([F(1), F(2), F(-1), F(-2), F(1, 2), F(-1, 2), F(3), F(-3), F(2, 3), F(-2, 3), F(3, 2)])
        b = r.randint(-4, 4)
        pts = [(x, a * x + b) for x in range(-5, 6) if (a * x + b).denominator == 1 and -6 <= a * x + b <= 6]
        kontrol(len(pts) >= 2)
        p1, p2 = pts[0], pts[-1]
        kontrol(p1 != p2)
        if f == 5:
            k = r.randint(-8, 10)
            v = a * k + b
            kontrol(v.denominator == 1 and k not in (p1[0], p2[0]))
            soru = f"Şekilde grafiği verilen $y = {fn}(x)$ doğrusal fonksiyonu için ${fn}({k})$ kaçtır?"
            cozum = [f"Grafik $({p1[0]}, {sayi(p1[1])})$ ve $({p2[0]}, {sayi(p2[1])})$ noktalarından geçiyor; eğim $\\frac{{{sayi(p2[1])} - {isaretli(p1[1])}}}{{{p2[0]} - {isaretli(p1[0])}}} = {sayi(a)}$.",
                     f"$y$ eksenini ${b}$'de keser: ${fn}(x) = {sayi(a)}x {'+' if b >= 0 else '-'} {abs(b)}$.".replace(f"${b}$'de", f"$y = {b}$ noktasında"),
                     f"${fn}({k}) = {sayi(v)}$."]
            cel = [v + 1, v - 1, -v if v else 2, a * k]
        elif f == 6:
            x0 = F(-b) / a
            kontrol(b != 0 and x0 != 0)
            v = abs(F(b) * x0) / 2
            soru = "Şekilde grafiği verilen doğrunun koordinat eksenleriyle sınırladığı üçgenin alanı kaç birimkaredir?"
            cozum = [f"Grafikten doğru $y$ eksenini $(0, {b})$, $x$ eksenini $({sayi(x0)}, 0)$ noktasında keser.", f"Alan: $\\frac{{{abs(b)} \\cdot {sayi(abs(x0))}}}{{2}} = {sayi(v)}$."]
            cel = [v * 2, v + 1, v + F(1, 2), abs(b) + abs(x0)]
        elif f == 7:
            soru = "Şekilde grafiği verilen doğrunun eğimi kaçtır?"
            v = a
            cozum = [f"Grafikteki iki nokta: $({p1[0]}, {sayi(p1[1])})$ ve $({p2[0]}, {sayi(p2[1])})$.",
                     f"Eğim $= \\frac{{\\Delta y}}{{\\Delta x}} = \\frac{{{sayi(p2[1] - p1[1])}}}{{{p2[0] - p1[0]}}} = {sayi(a)}$."]
            cel = [-a, 1 / a, a + 1, -1 / a]
            return Soru(soru, v, cel, cozum, f"${sayi(v)}$", sirali=False,
                        sekil=("fonksiyon", dict(egriler=[(f"{float(a)}*x+{b}", "-", None)], xlim=(-7, 7), ylim=(-7, 7), noktalar=[(p1[0], float(p1[1]), f"({p1[0]}, {sayi(p1[1])})".replace("{,}", ",").replace("\\frac", "")), (p2[0], float(p2[1]), f"({p2[0]}, {sayi(p2[1])})")],
                                                  xtik=list(range(-6, 7)), ytik=list(range(-6, 7)))),
                        verilenler=f"Doğru $({p1[0]}, {sayi(p1[1])})$ ve $({p2[0]}, {sayi(p2[1])})$ noktalarından geçiyor.")
        else:
            soru = f"Şekilde grafiği verilen $y = {fn}(x)$ fonksiyonu için ${fn}(x) = ax + b$ olduğuna göre $a + b$ kaçtır?"
            v = a + b
            cozum = [f"Eğim: $a = {sayi(a)}$ (noktalar $({p1[0]}, {sayi(p1[1])})$ ve $({p2[0]}, {sayi(p2[1])})$).", f"$y$ eksenini kestiği nokta $b = {b}$.",
                     f"$a + b = {sayi(v)}$."]
            cel = [a - b, b - a, v + 1, a * b]
        return Soru(soru, v, cel, cozum, f"${sayi(v)}$",
                    sekil=("fonksiyon", dict(egriler=[(f"{float(a)}*x+{b}", "-", None)], xlim=(-7, 7), ylim=(-7, 7),
                                              noktalar=[(p1[0], float(p1[1]), None), (p2[0], float(p2[1]), None)], xtik=list(range(-6, 7)), ytik=list(range(-6, 7)))),
                    verilenler=f"Doğru $({p1[0]}, {sayi(p1[1])})$ ve $({p2[0]}, {sayi(p2[1])})$ noktalarından geçiyor.")
    if f == 9:
        sabit = r.randint(50, 400)
        birim = r.choice([2, 3, 5, 8, 10, 12, 15, 20, 25])
        n = r.randint(5, 40)
        T = sabit + birim * n
        hizmet = r.choice([("Bir taksi", "açılış ücreti", "km başına", "km"), ("Bir internet şirketi", "aylık sabit ücret", "GB başına", "GB"),
                           ("Bir spor salonu", "üyelik ücreti", "her ders için", "ders")])
        return Soru(f"{hizmet[0]} {sabit} TL {hizmet[1]} ve {hizmet[2]} {birim} TL ücret alıyor. Toplam {T} TL ödeyen bir müşteri kaç {hizmet[3]} hizmet almıştır?", n,
                    [n + 1, n - 1, T // birim, n + 2], [f"Toplam ücret: $U(x) = {sabit} + {birim}x$.", f"${sabit} + {birim}x = {T} \\Rightarrow x = {n}$."], f"${n}$")
    raise Tekrar()


@K.aile(kod="MAT.9.2.2", sinif=9, unite=U9N, formlar=7, sekil=(4, 5, 6),
        kazanim="Mutlak değer fonksiyonlarının nitel özelliklerini incelemek için doğrusal fonksiyonlara bağlı analojik akıl yürütebilme")
def mutlak(r, f):
    a = r.randint(-6, 6)
    b = r.randint(1, 9)
    if f == 0:
        k = r.choice([1, 2, 3])
        v = F(2 * a, k) if k > 1 else 2 * a
        kontrol(F(a * k, 1) or True)
        ic = f"{k if k > 1 else ''}x {'-' if a >= 0 else '+'} {abs(a * k)}".replace(" - 0", "").replace(" + 0", "")
        kokler = [F(a * k + b, k), F(a * k - b, k)]
        v = sum(kokler)
        return Soru(f"$|{ic}| = {b}$ denkleminin köklerinin toplamı kaçtır?", v,
                    [v + b, kokler[0], 2 * b, -v if v else 1],
                    [f"$|{ic}| = {b}$ ise ${ic} = {b}$ veya ${ic} = -{b}$.", f"Kökler: ${sayi(kokler[0])}$ ve ${sayi(kokler[1])}$.", f"Toplam: ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 1:
        esit = r.random() < 0.5
        v = 2 * b + 1 if esit else 2 * b - 1
        return Soru(f"$|x {'-' if a >= 0 else '+'} {abs(a)}| {'\\le' if esit else '<'} {b}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?".replace("x - 0", "x").replace("x + 0", "x"),
                    v, [2 * b, v + 2, b, v - 2 if v > 2 else v + 4],
                    [f"$-{b} {'\\le' if esit else '<'} x {'-' if a >= 0 else '+'} {abs(a)} {'\\le' if esit else '<'} {b} \\Rightarrow {a - b} {'\\le' if esit else '<'} x {'\\le' if esit else '<'} {a + b}$.",
                     f"Bu aralıktaki tam sayı sayısı ${v}$."], f"${v}$")
    if f == 2:
        k, mm = r.randint(1, 6), r.randint(1, 6)
        dogru = f"-2x {'-' if k - mm >= 0 else '+'} {abs(k - mm)}".replace(" + 0", "").replace(" - 0", "")
        yanlis = [f"2x + {k + mm}", f"-2x + {k + mm}", f"{k + mm}", f"2x {'-' if k - mm >= 0 else '+'} {abs(k - mm)}", f"-{k + mm}"]
        return Soru(f"$x < -{max(k, mm) + 1}$ olduğuna göre $|x + {k}| + |x - {mm}|$ ifadesinin eşiti aşağıdakilerden hangisidir?",
                    cozum=[f"$x < -{max(k, mm) + 1}$ iken $x + {k} < 0$ ve $x - {mm} < 0$.", f"$|x + {k}| = -x - {k}$, $|x - {mm}| = -x + {mm}$.",
                           f"Toplam: ${dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 3:
        c = r.randint(-8, 8)
        return Soru(f"$f(x) = |x {'-' if a >= 0 else '+'} {abs(a)}| {'+' if c >= 0 else '-'} {abs(c)}$ fonksiyonunun alabileceği en küçük değer kaçtır?".replace("x - 0", "x").replace("x + 0", "x").replace(" + 0$", "$").replace(" - 0$", "$"),
                    c, [a, a + c, c - 1, -c if c else 2],
                    [f"Mutlak değer en küçük $0$ olur; bu $x = {a}$ iken gerçekleşir.", f"En küçük değer: $0 {'+' if c >= 0 else '-'} {abs(c)} = {c}$."], f"${c}$")
    # şekilli: y = |x - a| + c grafiği
    a = r.randint(-3, 3)
    c = r.randint(-3, 2)
    k = r.choice([1, 1, 2])
    tepe = (a, c)
    if f == 4:
        x0 = r.randint(-8, 8)
        kontrol(abs(x0 - a) >= 3)
        v = k * abs(x0 - a) + c
        soru = f"Şekilde $f(x) = {k if k > 1 else ''}|x - a| + b$ fonksiyonunun grafiği verilmiştir. Buna göre $f({x0})$ kaçtır?"
        cozum = [f"Grafiğin tepe noktası $({a}, {c})$: $a = {a}$, $b = {c}$.", f"$f({x0}) = {k if k > 1 else ''}|{x0} - {isaretli(a)}| {'+' if c >= 0 else '-'} {abs(c)} = {v}$."]
        cel = [v + 1, v - 1, abs(x0 + a) * k + c if abs(x0 + a) * k + c != v else v + 3, k * abs(x0 - a) - c if c else v + 2]
    elif f == 5:
        h = r.randint(c + 2, 6)
        kontrol((h - c) % k == 0)
        d = (h - c) // k
        v = 2 * a
        soru = f"Şekilde $y = f(x)$ fonksiyonunun grafiği ile $y = {h}$ doğrusu verilmiştir. Doğru ile grafiğin kesim noktalarının apsisleri toplamı kaçtır?"
        cozum = [f"Grafik $x = {a}$ doğrusuna göre simetriktir (tepe noktası $({a}, {c})$).", f"Kesim noktaları $x = {a - d}$ ve $x = {a + d}$; toplam ${v}$."]
        cel = [v + 2, v - 2, 2 * d, h]
    else:
        soru = f"Şekilde $f(x) = {k if k > 1 else ''}|x - a| + b$ fonksiyonunun grafiği verilmiştir. Buna göre $a + b$ kaçtır?"
        v = a + c
        cozum = [f"Mutlak değer grafiğinin tepe noktası $(a, b)$'dir; grafikten $({a}, {c})$.", f"$a + b = {a} + {isaretli(c)} = {v}$."]
        cel = [a - c, c - a, v + 1, v - 1]
    egri = f"{k}*abs(x-({a}))+({c})"
    return Soru(soru, v, cel, cozum, f"${v}$",
                sekil=("fonksiyon", dict(egriler=[(egri, "-", None)] + ([(f"0*x+{h}", "--", None)] if f == 5 else []), xlim=(-8, 8), ylim=(-5, 8),
                                          noktalar=[(a, c, f"({a}, {c})" if f != 6 else None)], xtik=list(range(-7, 8)), ytik=list(range(-4, 8)))),
                verilenler=f"Tepe noktası $({a}, {c})$" + (f", eğim {k}" if k > 1 else "") + ".")


@K.aile(kod="MAT.9.2.3", sinif=9, unite=U9N, formlar=7,
        kazanim="Doğrusal fonksiyonlarla ifade edilebilen denklem ve eşitsizlik içeren problemleri çözebilme")
def denklem(r, f):
    if f == 0:
        p, q = r.sample([2, 3, 4, 5, 6], 2)
        x = r.randint(-10, 15)
        a, b = r.randint(-9, 9), r.randint(-9, 9)
        sol = F(x - a, p) + F(x + b, q)
        kontrol(sol.denominator == 1)
        return Soru(f"$\\frac{{x {'-' if a >= 0 else '+'} {abs(a)}}}{{{p}}} + \\frac{{x {'+' if b >= 0 else '-'} {abs(b)}}}{{{q}}} = {sayi(sol)}$ denklemini sağlayan $x$ değeri kaçtır?",
                    x, [x + 1, x - 1, -x if x else 3, x + p], [f"Paydaları eşitlemek için her iki tarafı ${p * q // math.gcd(p, q)}$ ile çarp.",
                                                             f"Düzenleyince $x = {x}$ bulunur."], f"$x = {x}$")
    if f == 1:
        a = r.randint(2, 7)
        c = r.randint(-9, 9)
        b = r.randint(-9, 9)
        # (a x - c)/3 < x + b  → ax - c < 3x + 3b → (a-3)x < 3b + c
        kontrol(a != 3)
        sinir = F(3 * b + c, a - 3)
        if a > 3:
            v = math.ceil(sinir) - 1
            tur = "en büyük"
        else:
            v = math.floor(sinir) + 1
            tur = "en küçük"
        return Soru(f"$\\frac{{{a}x {'-' if c >= 0 else '+'} {abs(c)}}}{{3}} < x {'+' if b >= 0 else '-'} {abs(b)}$ eşitsizliğini sağlayan {tur} $x$ tam sayısı kaçtır?",
                    v, [v + 1, v - 1, math.floor(sinir) if math.floor(sinir) != v else v + 2, -v if v else 4],
                    [f"İki tarafı 3 ile çarp: ${a}x {'-' if c >= 0 else '+'} {abs(c)} < 3x {'+' if 3 * b >= 0 else '-'} {abs(3 * b)}$.",
                     f"${a - 3}x < {3 * b + c}$" + (f" $\\Rightarrow x < {sayi(sinir)}$." if a > 3 else f"; negatif sayıya bölünce yön değişir: $x > {sayi(sinir)}$."),
                     f"{tur.capitalize()} tam sayı: ${v}$."], f"${v}$")
    if f == 2:
        a = r.randint(1, 9)
        b = r.randint(1, 15)
        aralik_ = [x for x in range(-30, 30) if -a <= 2 * x + 1 < b]
        kontrol(len(aralik_) >= 2)
        v = len(aralik_)
        return Soru(f"$-{a} \\le 2x + 1 < {b}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?", v,
                    [v + 1, v - 1, sum(aralik_) if sum(aralik_) != v else v + 2, a + b],
                    [f"Her taraftan 1 çıkar: $-{a + 1} \\le 2x < {b - 1}$.", f"2'ye böl: ${sayi(F(-a - 1, 2))} \\le x < {sayi(F(b - 1, 2))}$.",
                     f"Tam sayılar: ${', '.join(map(str, aralik_))}$; ${v}$ tane."], f"${v}$")
    if f == 3:
        a, c = r.sample(range(-9, 10), 2)
        x = r.randint(-12, 12)
        b = r.randint(-20, 20)
        kontrol(a != c and a != 0)
        d = a * x + b - c * x
        return Soru(f"${dogrusal(a, b)} = {dogrusal(c, d)}$ denkleminin çözümü kaçtır?", x,
                    [x + 1, -x if x else 2, F(d - b, a + c) if a + c and F(d - b, a + c) != x else x - 1, x + 2],
                    [f"$x$'li terimleri bir tarafa topla: ${a - c}x = {d - b}$.".replace("$x$'li", "$x$ içeren"), f"$x = {x}$."], f"$x = {x}$")
    if f == 4:
        a1, b1 = r.randint(50, 200), r.randint(2, 10)
        a2, b2 = r.randint(0, 100), r.randint(b1 + 1, 20)
        kontrol(a1 > a2)
        sinir = F(a1 - a2, b2 - b1)
        v = math.floor(sinir) + 1
        return Soru(f"A şirketi {a1} TL sabit ve dakika başına {b1} TL, B şirketi {a2} TL sabit ve dakika başına {b2} TL ücret alıyor. Kaç dakikadan fazla konuşmada A şirketi daha ucuz olur? (En az kaç tam dakika)".replace(" (En az kaç tam dakika)", ""),
                    v, [v - 1, v + 1, math.ceil(F(a1, b2)), a1 - a2],
                    [f"A'nın ücreti $A = {a1} + {b1}x$, B'nin ücreti $B = {a2} + {b2}x$.", f"$A < B \\Rightarrow {a1 - a2} < {b2 - b1}x \\Rightarrow x > {sayi(sinir)}$.",
                     f"En az ${v}$ dakika."], f"${v}$")
    if f == 5:
        a, b = r.sample([2, 3, 4, 5], 2)
        x = r.randint(1, 20)
        y = r.randint(1, 20)
        s1, s2 = a * x + y, x + b * y
        return Soru(f"${a}x + y = {s1}$ ve $x + {b}y = {s2}$ denklem sistemini sağlayan $x$ ve $y$ için $x + y$ kaçtır?", x + y,
                    [x, y, x + y + 1, x * y if x * y != x + y else x + y + 2],
                    ["İkinci denklemden $x = " + f"{s2} - {b}y$; birinciye yaz: ${a}({s2} - {b}y) + y = {s1}$.",
                     f"$y = {y}$, $x = {x}$.", f"$x + y = {x + y}$."], f"${x + y}$")
    if f == 6:
        x = r.randint(-9, 9)
        k = r.randint(2, 6)
        c = r.randint(-9, 9)
        d = k * (x - c) + r.randint(-5, 5)
        kontrol(x != c)
        sag = d
        a_ = F(sag, x - c) if x != c else None
        kontrol(a_ is not None and a_.denominator == 1)
        return Soru(f"$a(x {'-' if c >= 0 else '+'} {abs(c)}) = {sag}$ denkleminin kökü $x = {x}$ olduğuna göre $a$ kaçtır?".replace("x - 0", "x").replace("x + 0", "x"), a_,
                    [a_ + 1, -a_ if a_ else 2, F(sag, x + c) if x + c and F(sag, x + c) != a_ else a_ - 1, sag],
                    [f"$x = {x}$ yerine yaz: $a({x} {'-' if c >= 0 else '+'} {abs(c)}) = {sag}$.", f"$a \\cdot {x - c} = {sag} \\Rightarrow a = {sayi(a_)}$."], f"$a = {sayi(a_)}$")
    raise Tekrar()


@K.aile(kod="MAT.10.4.5", sinif=10, unite=U10N, formlar=9, kazanim="Bileşke ve ters fonksiyon")
def fonksiyon(r, f):
    a, b = r.choice([x for x in range(-5, 6) if x]), r.choice([x for x in range(-8, 9) if x])
    c, d = r.choice([x for x in range(-5, 6) if x]), r.randint(-8, 8)
    k = r.randint(-5, 5)
    if f == 0:
        g_k = c * k + d
        v = a * g_k + b
        return Soru(f"$f(x) = {dogrusal(a, b)}$ ve $g(x) = {dogrusal(c, d)}$ olduğuna göre $(f \\circ g)({k})$ kaçtır?", v,
                    [c * (a * k + b) + d, v + a, a * k + b, v - 1],
                    [f"Önce $g({k}) = {g_k}$.", f"Sonra $f({g_k}) = {a}\\cdot{isaretli(g_k)} {'+' if b >= 0 else '-'} {abs(b)} = {v}$."], f"${v}$")
    if f == 1:
        p = r.choice([2, 3, -2, 3])
        q = r.randint(-5, 5)
        # f(px + q) = a x + b  → f(t) = a (t - q)/p + b
        t = r.randint(-10, 15)
        v = F(a * (t - q), p) + b
        kontrol(v.denominator == 1)
        x0 = F(t - q, p)
        return Soru(f"$f({p}x {'+' if q >= 0 else '-'} {abs(q)}) = {dogrusal(a, b)}$ olduğuna göre $f({t})$ kaçtır?".replace(" + 0)", ")").replace(" - 0)", ")"), v,
                    [a * t + b, v + a, v - 1, F(a * (t + q), p) + b if F(a * (t + q), p) + b != v else v + 2],
                    [f"${p}x {'+' if q >= 0 else '-'} {abs(q)} = {t}$ olacak $x$'i bul: $x = {sayi(x0)}$.".replace(" + 0 =", " =").replace(" - 0 =", " ="),
                     f"$f({t}) = {a}\\cdot{isaretli(x0) if x0.denominator == 1 else '(' + sayi(x0) + ')'} {'+' if b >= 0 else '-'} {abs(b)} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 2:
        # f(x) = (ax+b)/(cx+d), f^{-1}(k)
        kontrol(a * d - b * c != 0)
        x0 = r.randint(-6, 6)
        kontrol(c * x0 + d != 0)
        kk = F(a * x0 + b, c * x0 + d)
        return Soru(f"$f(x) = \\frac{{{dogrusal(a, b)}}}{{{dogrusal(c, d)}}}$ olduğuna göre $f^{{-1}}({sayi(kk)})$ kaçtır?", x0,
                    [x0 + 1, -x0 if x0 else 2, F(a * kk + b, c * kk + d) if c * kk + d and F(a * kk + b, c * kk + d) != x0 else x0 - 1, x0 + 2],
                    [f"$f^{{-1}}({sayi(kk)}) = x$ ise $f(x) = {sayi(kk)}$ olmalı.", f"$\\frac{{{dogrusal(a, b)}}}{{{dogrusal(c, d)}}} = {sayi(kk)}$ denkleminden $x = {x0}$."], f"${x0}$")
    if f == 3:
        dogru = f"\\frac{{x {'-' if b >= 0 else '+'} {abs(b)}}}{{{a}}}".replace("x - 0", "x").replace("x + 0", "x") if a != 1 else f"x {'-' if b >= 0 else '+'} {abs(b)}"
        kontrol(a not in (1, -1))
        yanlis = [f"\\frac{{x {'+' if b >= 0 else '-'} {abs(b)}}}{{{a}}}", f"{a}x {'-' if b >= 0 else '+'} {abs(b)}", f"\\frac{{{a}}}{{x {'-' if b >= 0 else '+'} {abs(b)}}}",
                  f"\\frac{{x}}{{{a}}} {'-' if b >= 0 else '+'} {abs(b)}", f"\\frac{{x {'-' if b >= 0 else '+'} {abs(b)}}}{{{-a}}}"]
        return Soru(f"$f(x) = {dogrusal(a, b)}$ fonksiyonunun tersi $f^{{-1}}(x)$ aşağıdakilerden hangisidir?",
                    cozum=[f"$y = {dogrusal(a, b)}$ eşitliğinde $x$'i yalnız bırak: $x = \\frac{{y {'-' if b >= 0 else '+'} {abs(b)}}}{{{a}}}$.",
                           f"Değişkenleri değiştir: $f^{{-1}}(x) = {dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 4:
        # (f∘g)(x) = ..., f(x) = ax + b → g(k)
        gk = r.randint(-8, 8)
        fg = a * gk + b
        return Soru(f"$f(x) = {dogrusal(a, b)}$ ve $(f \\circ g)({k}) = {fg}$ olduğuna göre $g({k})$ kaçtır?", gk,
                    [gk + 1, fg, -gk if gk else 3, F(fg + b, a) if F(fg + b, a) != gk else gk - 1],
                    [f"$(f \\circ g)({k}) = f(g({k})) = {a} \\cdot g({k}) {'+' if b >= 0 else '-'} {abs(b)} = {fg}$.", f"$g({k}) = \\frac{{{fg} - {isaretli(b)}}}{{{a}}} = {gk}$."], f"${gk}$")
    if f == 5:
        T = sorted(r.sample(range(-3, 5), 4))
        p2, p1, p0 = r.choice([1, -1]), r.randint(-4, 4), r.randint(-5, 5)
        goruntu = {p2 * x * x + p1 * x + p0 for x in T}
        v = sum(goruntu)
        return Soru(f"$f: A \\to \\mathbb{{R}}$, $f(x) = {polinom([p2, p1, p0])}$ ve $A = {kume(T)}$ olduğuna göre $f(A)$ görüntü kümesinin elemanlarının toplamı kaçtır?",
                    v, [sum(p2 * x * x + p1 * x + p0 for x in T) + (1 if len(goruntu) == 4 else 0) if len(goruntu) < 4 else v + 1, v - 1, sum(T), v + 2],
                    ["Görüntüler: " + ", ".join(f"$f({x}) = {p2 * x * x + p1 * x + p0}$" for x in T) + ".",
                     f"Görüntü kümesi (tekrar edenler bir kez yazılır): ${kume(sorted(goruntu))}$; toplam ${v}$."], f"${v}$")
    if f == 6:
        artis = r.randint(-5, 6)
        f1 = r.randint(-8, 8)
        n = r.randint(4, 15)
        kontrol(artis != 0)
        v = f1 + (n - 1) * artis
        return Soru(f"Her $x$ gerçek sayısı için $f(x + 1) = f(x) {'+' if artis > 0 else '-'} {abs(artis)}$ ve $f(1) = {f1}$ olduğuna göre $f({n})$ kaçtır?", v,
                    [f1 + n * artis, v + artis, f1 * n, v - 1], [f"$x$ her 1 arttığında $f$ değeri ${artis}$ değişir.", f"$f({n}) = f(1) + {n - 1} \\cdot {isaretli(artis)} = {v}$."], f"${v}$")
    if f == 7:
        x0 = r.randint(-4, 4)
        v = a * (a * x0 + b) + b
        return Soru(f"$f(x) = {dogrusal(a, b)}$ olduğuna göre $(f \\circ f)({x0})$ kaçtır?", v,
                    [a * x0 + b, v + 1, (a * x0 + b) ** 2 if (a * x0 + b) ** 2 != v else v + 2, 2 * (a * x0 + b)],
                    [f"$f({x0}) = {a * x0 + b}$.", f"$f({a * x0 + b}) = {a}\\cdot{isaretli(a * x0 + b)} {'+' if b >= 0 else '-'} {abs(b)} = {v}$."], f"${v}$")
    if f == 8:
        kontrol(a not in (1, -1))
        kk = r.randint(-10, 10)
        v = kk + a
        return Soru(f"$f(x) = {dogrusal(a, b)}$ olduğuna göre $f\\left(f^{{-1}}({kk}) + 1\\right)$ kaçtır?", v,
                    [kk + 1, kk, kk + b, v + a], [f"$f^{{-1}}({kk}) = t$ olsun; $f(t) = {kk}$.", f"$f(t + 1) = {a}(t + 1) {'+' if b >= 0 else '-'} {abs(b)} = f(t) + {a} = {kk} + {isaretli(a)} = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.4.2", sinif=10, unite=U10N, formlar=9, sekil=(5, 6, 7, 8), kazanim="Karesel fonksiyon ve parabol")
def parabol(r, f):
    a = r.choice([1, -1, 2, -2, 1, 1])
    r1, r2 = sorted(r.sample(range(-5, 6), 2))
    b, c = -a * (r1 + r2), a * r1 * r2
    if f == 0:
        h, k = r.randint(-5, 5), r.randint(-9, 9)
        bb, cc = -2 * a * h, a * h * h + k
        v = h + k
        return Soru(f"$f(x) = {polinom([a, bb, cc])}$ parabolünün tepe noktası $T(r, k)$ olduğuna göre $r + k$ kaçtır?", v,
                    [h - k, -h + k, v + a, cc], [f"Tepe noktasının apsisi: $r = -\\frac{{b}}{{2a}} = -\\frac{{{bb}}}{{{2 * a}}} = {h}$.",
                                                 f"Ordinatı: $k = f({h}) = {k}$.", f"$r + k = {v}$."], f"${v}$")
    if f == 1:
        h = r.randint(-5, 5)
        mm = h
        sabit = r.randint(-9, 9)
        return Soru(f"$f(x) = x^{{2}} - 2mx + {sabit}$ parabolünün simetri ekseni $x = {h}$ doğrusu olduğuna göre $m$ kaçtır?".replace("+ -", "- "), mm,
                    [2 * h, -h if h else 1, F(h, 2), h + 1], [f"Simetri ekseni $x = -\\frac{{b}}{{2a}} = -\\frac{{-2m}}{{2}} = m$.", f"$m = {h}$."], f"$m = {h}$")
    if f == 2:
        v = r2 - r1
        return Soru(f"$f(x) = {polinom([a, b, c])}$ parabolünün $x$ eksenini kestiği noktalar arasındaki uzaklık kaç birimdir?", v,
                    [r1 + r2 if r1 + r2 > 0 and r1 + r2 != v else v + 2, abs(r1 * r2) if abs(r1 * r2) != v else v + 1, v + 1, 2 * v],
                    [f"$f(x) = 0$: ${polinom([a, b, c])} = 0 \\Rightarrow {'' if a == 1 else str(a) if a != -1 else '-'}(x {'-' if r1 >= 0 else '+'} {abs(r1)})(x {'-' if r2 >= 0 else '+'} {abs(r2)}) = 0$.".replace("x - 0", "x").replace("x + 0", "x"),
                     f"Kökler ${r1}$ ve ${r2}$; uzaklık ${r2} - ({r1}) = {v}$."], f"${v}$")
    if f == 3:
        v = c
        return Soru(f"$f(x) = {polinom([a, b, c])}$ parabolünün $y$ eksenini kestiği noktanın ordinatı kaçtır?", v,
                    [b, a, -c if c else 3, a + b + c if a + b + c != c else c + 2], ["$y$ eksenini kestiği noktada $x = 0$.", f"$f(0) = {c}$."], f"${c}$", zorluk=1)
    if f == 4:
        n = r.randint(-9, 9)
        # x^2 - 4x + n en küçük değeri
        p = r.choice([2, 4, 6, -2, -4, -6])
        h = p // 2
        v = n - h * h
        return Soru(f"$f(x) = x^{{2}} {'-' if p > 0 else '+'} {abs(p)}x {'+' if n >= 0 else '-'} {abs(n)}$ fonksiyonunun alabileceği en küçük değer kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"),
                    v, [n, n + h * h, v - 1, -v if v else 2], [f"Tepe noktasının apsisi $x = {h}$.", f"$f({h}) = {h * h} {'-' if p * h > 0 else '+'} {abs(p * h)} {'+' if n >= 0 else '-'} {abs(n)} = {v}$."], f"${v}$")
    # şekilli
    if f == 5:
        x0 = r.choice([x for x in range(-6, 7) if x not in (r1, r2, 0)])
        v = a * (x0 - r1) * (x0 - r2)
        kontrol(abs(c) <= 9)
        soru = f"Şekilde $y = f(x)$ ikinci dereceden fonksiyonunun grafiği verilmiştir. Grafik $x$ eksenini ${r1}$ ve ${r2}$ noktalarında, $y$ eksenini $(0, {c})$ noktasında kesmektedir. Buna göre $f({x0})$ kaçtır?"
        cozum = [f"$f(x) = a(x {'-' if r1 >= 0 else '+'} {abs(r1)})(x {'-' if r2 >= 0 else '+'} {abs(r2)})$ biçimindedir.".replace("x - 0", "x").replace("x + 0", "x"),
                 f"$f(0) = a \\cdot {isaretli(-r1)} \\cdot {isaretli(-r2)} = {c} \\Rightarrow a = {a}$." if r1 * r2 != 0 else f"Grafikteki bir noktadan $a = {a}$ bulunur.",
                 f"$f({x0}) = {a} \\cdot {isaretli(x0 - r1)} \\cdot {isaretli(x0 - r2)} = {v}$."]
        kontrol(r1 * r2 != 0)
        cel = [v + a, -v if v else 2, v + 1, (x0 - r1) * (x0 - r2) if a != 1 else v * 2]
        noktalar = [(r1, 0, str(r1)), (r2, 0, str(r2)), (0, c, f"(0, {c})")]
    elif f == 6:
        h, k = r.randint(-3, 3), r.randint(-4, 4)
        a = r.choice([1, -1])
        x1 = h + r.choice([1, 2, -1, -2])
        y1 = a * (x1 - h) ** 2 + k
        x0 = h + r.choice([3, -3, 4, -4])
        v = a * (x0 - h) ** 2 + k
        soru = f"Şekilde tepe noktası $T({h}, {k})$ olan ve $({x1}, {y1})$ noktasından geçen parabol verilmiştir. Buna göre $f({x0})$ kaçtır?"
        cozum = [f"$f(x) = a(x {'-' if h >= 0 else '+'} {abs(h)})^{{2}} {'+' if k >= 0 else '-'} {abs(k)}$.".replace("(x - 0)", "x").replace("(x + 0)", "x"),
                 f"$({x1}, {y1})$: ${y1} = a \\cdot {(x1 - h) ** 2} {'+' if k >= 0 else '-'} {abs(k)} \\Rightarrow a = {a}$.",
                 f"$f({x0}) = {a} \\cdot {(x0 - h) ** 2} {'+' if k >= 0 else '-'} {abs(k)} = {v}$."]
        cel = [v + 1, -v if v else 3, (x0 - h) ** 2, v - 2]
        noktalar = [(h, k, f"T({h}, {k})"), (x1, y1, f"({x1}, {y1})")]
        b, c = -2 * a * h, a * h * h + k
    elif f == 7:
        v = a + b + c
        soru = "Şekilde $f(x) = ax^{2} + bx + c$ fonksiyonunun grafiği verilmiştir. Buna göre $a + b + c$ kaçtır?"
        kontrol(1 not in (r1, r2) and r1 * r2 != 0)
        cozum = [f"Grafik $x$ eksenini ${r1}$ ve ${r2}$'de, $y$ eksenini ${c}$'de keser: $f(x) = {a}(x {'-' if r1 >= 0 else '+'} {abs(r1)})(x {'-' if r2 >= 0 else '+'} {abs(r2)})$.".replace(f"${r2}$'de", f"${r2}$ noktasında").replace(f"${c}$'de", f"${c}$ noktasında"),
                 f"$a + b + c = f(1) = {a} \\cdot {isaretli(1 - r1)} \\cdot {isaretli(1 - r2)} = {v}$."]
        cel = [c, v + 1, -v if v else 2, a - b + c if a - b + c != v else v - 1]
        noktalar = [(r1, 0, str(r1)), (r2, 0, str(r2)), (0, c, f"(0, {c})")]
    else:
        soru = "Şekilde $f(x) = x^{2} + bx + c$ parabolünün grafiği verilmiştir. Buna göre $b \\cdot c$ çarpımı kaçtır?"
        a = 1
        b, c = -(r1 + r2), r1 * r2
        kontrol(r1 * r2 != 0)
        v = b * c
        cozum = [f"Kökler ${r1}$ ve ${r2}$: $f(x) = (x {'-' if r1 >= 0 else '+'} {abs(r1)})(x {'-' if r2 >= 0 else '+'} {abs(r2)}) = {polinom([1, b, c])}$.",
                 f"$b = {b}$, $c = {c}$; $b \\cdot c = {v}$."]
        cel = [b + c, -v if v else 1, v + 1, c]
        noktalar = [(r1, 0, str(r1)), (r2, 0, str(r2))]
    kontrol(abs(c) <= 12)
    ys = [a * x * x + b * x + c for x in range(-6, 7)]
    lo, hi = max(min(ys + [0]) - 2, -14), min(max(ys + [0]) + 2, 14)
    return Soru(soru, v, cel, cozum, f"${v}$",
                sekil=("fonksiyon", dict(egriler=[(f"{a}*x**2+({b})*x+({c})", "-", None)], xlim=(-7, 7), ylim=(lo, hi), noktalar=noktalar, xtik=list(range(-6, 7)))),
                verilenler="Grafikte işaretli noktalar: " + ", ".join(f"$({x}, {y})$" for x, y, _ in noktalar) + ".")


@K.aile(kod="MAT.10.4.6", sinif=10, unite=U10N, formlar=8, kazanim="İkinci dereceden denklemler ve kök–katsayı ilişkileri")
def ikinci_derece(r, f):
    a = r.choice([1, 1, 2, 3, -1])
    x1, x2 = r.sample([x for x in range(-7, 8) if x], 2)
    b, c = -a * (x1 + x2), a * x1 * x2
    den = polinom([a, b, c])
    S, P = F(-b, a), F(c, a)
    if f == 0:
        v = S * S - 2 * P
        return Soru(f"${den} = 0$ denkleminin kökleri $x_{{1}}$ ve $x_{{2}}$ olduğuna göre $x_{{1}}^{{2}} + x_{{2}}^{{2}}$ kaçtır?", v,
                    [S * S + 2 * P, S * S, v + 1, S * S - P], [f"Kökler toplamı $x_1 + x_2 = -\\frac{{b}}{{a}} = {sayi(S)}$, çarpımı $x_1 x_2 = \\frac{{c}}{{a}} = {sayi(P)}$.",
                                                               f"$x_1^{{2}} + x_2^{{2}} = (x_1 + x_2)^{{2}} - 2x_1x_2 = {sayi(S * S)} - {isaretli(2 * P) if (2 * P).denominator == 1 else sayi(2 * P)} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 1:
        v = S / P
        return Soru(f"${den} = 0$ denkleminin kökleri $x_{{1}}$ ve $x_{{2}}$ olduğuna göre $\\frac{{1}}{{x_{{1}}}} + \\frac{{1}}{{x_{{2}}}}$ kaçtır?", v,
                    [P / S if S else v + 1, -v if v else 1, S * P, v + 1],
                    [f"$\\frac{{1}}{{x_1}} + \\frac{{1}}{{x_2}} = \\frac{{x_1 + x_2}}{{x_1 x_2}}$.", f"$= \\frac{{{sayi(S)}}}{{{sayi(P)}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 2:
        dogru = polinom([1, -(x1 + x2), x1 * x2]) + " = 0"
        yanlis = [polinom([1, x1 + x2, x1 * x2]) + " = 0", polinom([1, -(x1 + x2), -x1 * x2]) + " = 0", polinom([1, x1 * x2, x1 + x2]) + " = 0",
                  polinom([1, x1 + x2, -x1 * x2]) + " = 0", polinom([1, -(x1 * x2), x1 + x2]) + " = 0"]
        return Soru(f"Kökleri ${x1}$ ve ${x2}$ olan ikinci dereceden denklem aşağıdakilerden hangisidir?",
                    cozum=[f"Kökleri $x_1, x_2$ olan denklem: $x^{{2}} - (x_1 + x_2)x + x_1x_2 = 0$.", f"Toplam ${x1 + x2}$, çarpım ${x1 * x2}$: ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 3:
        a2 = r.choice([1, 2, 3, 4])
        p = r.choice([x for x in range(-16, 17, 2) if x and (x * x) % (4 * a2) == 0])
        mm = p * p // (4 * a2)
        L = r.choice(["m", "k", "n"])
        return Soru(f"${'' if a2 == 1 else a2}x^{{2}} {'+' if p > 0 else '-'} {abs(p)}x + {L} = 0$ denkleminin birbirine eşit iki kökü (çakışık kökü) olduğuna göre ${L}$ kaçtır?", mm,
                    [p * p, mm + 1, -mm, abs(p)], ["Çakışık kök için diskriminant sıfır olmalı: $\\Delta = b^{2} - 4ac = 0$.", f"${p * p} - {4 * a2}{L} = 0 \\Rightarrow {L} = {mm}$."], f"${L} = {mm}$")
    if f == 4:
        return Soru(f"${polinom([1, -(x1 + x2), 'm'])}".replace("m", "m") + "$" if False else
                    f"$x^{{2}} {'-' if x1 + x2 >= 0 else '+'} {abs(x1 + x2)}x + m = 0$ denkleminin bir kökü ${x1}$ olduğuna göre diğer kökü kaçtır?".replace(" - 0x", "").replace(" + 0x", ""),
                    x2, [x1 * x2, -x2, x2 + 1, x1 + x2 if x1 + x2 != x2 else x2 - 1],
                    [f"Kökler toplamı $= {x1 + x2}$.", f"Diğer kök: ${x1 + x2} - ({x1}) = {x2}$."], f"${x2}$")
    if f == 5:
        v = x1 + x2
        return Soru(f"${den} = 0$ denkleminin çözüm kümesinin elemanlarının toplamı kaçtır?", v,
                    [x1 * x2, -v if v else 1, v + 1, F(c, a) if F(c, a) != v else v - 1],
                    [f"Çarpanlarına ayır: ${'' if a == 1 else (str(a) if a != -1 else '-')}(x {'-' if x1 > 0 else '+'} {abs(x1)})(x {'-' if x2 > 0 else '+'} {abs(x2)}) = 0$.",
                     f"Kökler ${x1}$ ve ${x2}$; toplam ${v}$."], f"${v}$")
    if f == 6:
        v = abs(x1 - x2)
        return Soru(f"${den} = 0$ denkleminin kökleri arasındaki farkın mutlak değeri kaçtır?", v,
                    [abs(x1 + x2) if abs(x1 + x2) != v else v + 2, v + 1, abs(x1 * x2) if abs(x1 * x2) != v else v + 3, v * 2],
                    [f"Kökler ${x1}$ ve ${x2}$.", f"$|{x1} - {isaretli(x2)}| = {v}$."], f"${v}$")
    if f == 7:
        a2 = r.choice([1, 2, 3])
        p = r.randint(1, 12)
        sinir = F(p * p, 4 * a2)
        tur = r.choice(["yok", "iki"])
        if tur == "yok":
            v = math.floor(sinir) + 1
            soru = f"${'' if a2 == 1 else a2}x^{{2}} + {p if p > 1 else ''}x + m = 0$ denkleminin reel kökü olmadığına göre $m$ için alabileceği en küçük tam sayı değeri kaçtır?"
            coz = [f"Reel kök olmaması için $\\Delta < 0$: ${p * p} - {4 * a2}m < 0$.", f"$m > {sayi(sinir)}$; en küçük tam sayı ${v}$."]
        else:
            v = math.ceil(sinir) - 1
            soru = f"${'' if a2 == 1 else a2}x^{{2}} + {p if p > 1 else ''}x + m = 0$ denkleminin birbirinden farklı iki reel kökü olduğuna göre $m$ için alabileceği en büyük tam sayı değeri kaçtır?"
            coz = [f"Farklı iki reel kök için $\\Delta > 0$: ${p * p} - {4 * a2}m > 0$.", f"$m < {sayi(sinir)}$; en büyük tam sayı ${v}$."]
        return Soru(soru, v, [v + 1, v - 1, p * p, v + 2], coz, f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.4.3–4", sinif=10, unite=U10N, formlar=5, kazanim="Karekök ve rasyonel referans fonksiyonlar")
def tanim_kumesi(r, f):
    if f == 0:
        a, b = r.randint(1, 9), r.randint(1, 9)
        v = a + b + 1
        return Soru(f"$f(x) = \\sqrt{{{a} - x}} + \\sqrt{{x + {b}}}$ fonksiyonunun en geniş tanım kümesinde kaç tane tam sayı vardır?", v,
                    [a + b, v + 1, a * b if a * b != v else v + 2, max(a, b)],
                    [f"Kök içleri negatif olamaz: ${a} - x \\ge 0 \\Rightarrow x \\le {a}$ ve $x + {b} \\ge 0 \\Rightarrow x \\ge -{b}$.", f"$-{b} \\le x \\le {a}$: ${v}$ tam sayı."], f"${v}$")
    if f == 1:
        k = r.randint(1, 9)
        a = r.randint(-9, 9)
        kontrol(a not in (k, -k))
        tur = r.choice(["toplamı", "çarpımı"])
        v = 0 if tur == "toplamı" else -k * k
        return Soru(f"$f(x) = \\frac{{x {'+' if a >= 0 else '-'} {abs(a)}}}{{x^{{2}} - {k * k}}}$ fonksiyonunu tanımsız yapan $x$ değerlerinin {tur} kaçtır?".replace("x + 0}", "x}").replace("x - 0}", "x}"),
                    v, [k * k, 2 * k, -2 * k if -2 * k != v else 1, k, -a if -a != v else a + 1][:4] if tur == "çarpımı" else [2 * k, k, -k * k, k * k],
                    [f"Payda sıfır olunca tanımsız: $x^{{2}} - {k * k} = 0 \\Rightarrow x = {k}$ veya $x = -{k}$.", f"Bu değerlerin {tur}: ${v}$."], f"${v}$", sirali=True)
    if f == 2:
        a, b = r.randint(1, 6), r.randint(-9, 9)
        c = r.randint(-8, 8)
        kontrol(c != 0)
        return Soru(f"$f(x) = \\frac{{{dogrusal(a, b)}}}{{x {'-' if c > 0 else '+'} {abs(c)}}}$ fonksiyonu $x$'in hangi değeri için tanımsızdır?".replace("$x$'in", "$x$ değişkeninin").replace("değişkeninin hangi değeri", "hangi değeri"), c,
                    [-c, F(-b, a) if F(-b, a) != c else c + 1, c + 1, 0 if c != 0 else 1], [f"Payda sıfır olamaz: $x {'-' if c > 0 else '+'} {abs(c)} = 0 \\Rightarrow x = {c}$."], f"$x = {c}$", sirali=False)
    if f == 3:
        a = r.randint(-9, 9)
        b = r.randint(-9, 9)
        return Soru(f"$f(x) = \\sqrt{{x {'-' if a >= 0 else '+'} {abs(a)}}} {'+' if b >= 0 else '-'} {abs(b)}$ fonksiyonunun alabileceği en küçük değer kaçtır?".replace("x - 0}", "x}").replace("x + 0}", "x}"), b,
                    [a, a + b, -b if b else 1, b + 1], ["Karekök ifadesi en küçük $0$ değerini alır.", f"En küçük değer $0 {'+' if b >= 0 else '-'} {abs(b)} = {b}$."], f"${b}$")
    if f == 4:
        a = r.randint(1, 8)
        b = r.randint(a + 2, a + 12)
        S = [x for x in range(-20, 30) if (x - a) * (b - x) >= 0]
        v = len(S)
        return Soru(f"$f(x) = \\sqrt{{(x - {a})({b} - x)}}$ fonksiyonunun tanım kümesinde kaç tam sayı vardır?", v,
                    [v - 1, v + 1, b - a - 1, v + 2], [f"$(x - {a})({b} - x) \\ge 0$ için $x$, kökler arasında olmalı: ${a} \\le x \\le {b}$.", f"${b} - {a} + 1 = {v}$ tam sayı."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.9.5.2", sinif=9, unite=U9A, formlar=6,
        kazanim="Algoritmik yapılar içerisindeki mantık bağlaçları ve niceleyicileri çözümleyebilme")
def mantik(r, f):
    p, q, rr = (r.choice([0, 1]) for _ in range(3))
    deg = {"p": p, "q": q, "r": rr}

    def ifadeler():
        ops = [("\\wedge", lambda x, y: x and y), ("\\vee", lambda x, y: x or y), ("\\Rightarrow", lambda x, y: (not x) or y),
               ("\\Leftrightarrow", lambda x, y: x == y)]
        sonuc = {}
        for a1, a2 in itertools.permutations("pqr", 2):
            for n1 in ("", "'"):
                for sym, fn in ops:
                    s = f"{a1}{n1} {sym} {a2}"
                    v1 = deg[a1] if not n1 else 1 - deg[a1]
                    sonuc[s] = int(bool(fn(v1, deg[a2])))
        return sonuc
    if f in (0, 1):
        ifs = ifadeler()
        hedef = 0 if f == 0 else 1
        dogrular = [k for k, v in ifs.items() if v == hedef]
        yanlislar = [k for k, v in ifs.items() if v != hedef]
        kontrol(len(dogrular) >= 1 and len(yanlislar) >= 4)
        d = r.choice(dogrular)
        return Soru(f"$p \\equiv {p}$, $q \\equiv {q}$ ve $r \\equiv {rr}$ olduğuna göre aşağıdaki önermelerden hangisinin doğruluk değeri {hedef}'{'dır' if hedef == 0 else 'dir'}?",
                    cozum=["Doğruluk değerlerini yerine koy: $\\wedge$ yalnız iki taraf 1 iken 1; $\\vee$ en az biri 1 iken 1; $\\Rightarrow$ yalnız $1 \\Rightarrow 0$ durumunda 0; $\\Leftrightarrow$ iki taraf aynı iken 1.",
                           f"${d}$ ifadesinin değeri ${hedef}$; diğer şıklardaki önermelerin değeri ${1 - hedef}$."], sonuc=f"${d}$",
                    **ifade_sec(d, r.sample(yanlislar, 4)))
    if f == 2:
        onermeler = [("\\forall x \\in \\mathbb{R}, \\ x^{2} \\ge 0", "\\exists x \\in \\mathbb{R}, \\ x^{2} < 0"),
                     ("\\exists x \\in \\mathbb{N}, \\ x + 2 = 5", "\\forall x \\in \\mathbb{N}, \\ x + 2 \\ne 5"),
                     ("\\forall x \\in \\mathbb{Z}, \\ 2x > x", "\\exists x \\in \\mathbb{Z}, \\ 2x \\le x"),
                     ("\\exists x \\in \\mathbb{R}, \\ x^{2} = 4", "\\forall x \\in \\mathbb{R}, \\ x^{2} \\ne 4"),
                     ("\\forall x \\in \\mathbb{N}, \\ x \\ge 0", "\\exists x \\in \\mathbb{N}, \\ x < 0"),
                     ("\\exists x \\in \\mathbb{Z}, \\ x < -3", "\\forall x \\in \\mathbb{Z}, \\ x \\ge -3"),
                     ("\\forall x \\in \\mathbb{R}, \\ x + 1 > x", "\\exists x \\in \\mathbb{R}, \\ x + 1 \\le x")]
        o, d = r.choice(onermeler)
        yanlis = [d.replace("\\exists", "\\forall") if "\\exists" in d else d.replace("\\forall", "\\exists"), o,
                  o.replace("\\forall", "\\exists") if "\\forall" in o else o.replace("\\exists", "\\forall"),
                  d.replace("<", ">").replace("\\le", "\\ge").replace("\\ne", "=") if d != d.replace("<", ">").replace("\\le", "\\ge").replace("\\ne", "=") else d + " \\ ",
                  d.replace("\\in", "\\notin")]
        return Soru(f"$\\left({o}\\right)$ önermesinin değili aşağıdakilerden hangisidir?",
                    cozum=["Değil alınırken $\\forall$ yerine $\\exists$, $\\exists$ yerine $\\forall$ yazılır ve önermenin kendisinin değili alınır.", f"Sonuç: ${d}$."],
                    sonuc=f"${d}$", **ifade_sec(d, yanlis))
    if f == 3:
        dogru = "q' \\Rightarrow p'"
        yanlis = ["q \\Rightarrow p", "p' \\Rightarrow q'", "p \\Rightarrow q'", "q' \\Rightarrow p", "p' \\vee q'"]
        a1, a2 = r.sample(["p", "q", "r", "s"], 2)
        dogru_ = dogru.replace("q", "Y").replace("p", "X").replace("X", a1).replace("Y", a2)
        yanlis_ = [y.replace("q", "Y").replace("p", "X").replace("X", a1).replace("Y", a2) for y in yanlis]
        return Soru(f"${a1} \\Rightarrow {a2}$ koşullu önermesine denk olan önerme aşağıdakilerden hangisidir?",
                    cozum=["Koşullu önerme karşıt tersine denktir: $p \\Rightarrow q \\equiv q' \\Rightarrow p'$.", f"Buna göre ${a1} \\Rightarrow {a2} \\equiv {dogru_}$."],
                    sonuc=f"${dogru_}$", **ifade_sec(dogru_, yanlis_))
    if f == 4:
        a1, a2 = r.sample(["p", "q", "r", "s"], 2)
        bag = r.choice(["\\wedge", "\\vee"])
        ters = "\\vee" if bag == "\\wedge" else "\\wedge"
        dogru = f"{a1}' {ters} {a2}'"
        yanlis = [f"{a1}' {bag} {a2}'", f"{a1} {ters} {a2}", f"{a1}' {ters} {a2}", f"{a1} {bag} {a2}'", f"{a1} {ters} {a2}'"]
        return Soru(f"$({a1} {bag} {a2})'$ önermesinin denki aşağıdakilerden hangisidir?",
                    cozum=["De Morgan kuralı: $(p \\wedge q)' \\equiv p' \\vee q'$ ve $(p \\vee q)' \\equiv p' \\wedge q'$.", f"$({a1} {bag} {a2})' \\equiv {dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 5:
        # (p => q) ≡ 0 ise p=1, q=0; (p ∨ r) ⇒ q ≡ ... r'nin değeri
        d1 = r.choice(["(p \\Rightarrow q) \\equiv 0", "(p' \\vee q) \\equiv 0"])
        # p=1,q=0
        hedef = r.choice([(f"(r \\Rightarrow q) \\equiv 1", 0), (f"(q \\vee r) \\equiv 1", 1), (f"(p \\wedge r) \\equiv 0", 0), (f"(r \\Leftrightarrow p) \\equiv 1", 1)])
        ifade, rv = hedef
        dogru = f"p \\equiv 1, \\ q \\equiv 0, \\ r \\equiv {rv}"
        yanlis = [f"p \\equiv 0, \\ q \\equiv 1, \\ r \\equiv {rv}", f"p \\equiv 1, \\ q \\equiv 0, \\ r \\equiv {1 - rv}", f"p \\equiv 1, \\ q \\equiv 1, \\ r \\equiv {rv}",
                  f"p \\equiv 0, \\ q \\equiv 0, \\ r \\equiv {1 - rv}", f"p \\equiv 0, \\ q \\equiv 1, \\ r \\equiv {1 - rv}"]
        return Soru(f"${d1}$ ve ${ifade}$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri aşağıdakilerden hangisidir?",
                    cozum=[f"${d1.split(' \\equiv')[0]}$ ifadesinin 0 olması için $p \\equiv 1$ ve $q \\equiv 0$ olmalıdır.", f"Bu değerlerle ${ifade}$ koşulu $r \\equiv {rv}$ iken sağlanır."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 6:
        n = r.randint(3, 5)
        v = 2 ** n
        return Soru(f"{n} farklı önerme içeren bir bileşik önermenin doğruluk tablosunda kaç satır bulunur?", v,
                    [2 * n, n * n, v * 2, v - 1], [f"Her önerme 0 ya da 1 değerini alır: $2^{{{n}}} = {v}$ satır."], f"${v}$", zorluk=1)
    raise Tekrar()


@K.aile(kod="MAT.9.5.1", sinif=9, unite=U9A, formlar=6, sekil=(0, 1, 2), kazanim="Algoritma temelli yaklaşımlarla problem çözebilme")
def algoritma(r, f):
    if f == 0:
        bas = r.randint(1, 5)
        adim = r.randint(1, 4)
        n = r.randint(8, 30)
        S = sum(range(bas, n + 1, adim))
        akis = [("bas", "Başla"), ("islem", f"S = 0, i = {bas}"), ("islem", "S = S + i"), ("islem", f"i = i + {adim}"), ("karar", f"i ≤ {n} mi?"),
                ("yaz", "S değerini yaz"), ("son", "Bitir")]
        return Soru("Şekildeki akış şeması çalıştırıldığında ekrana yazılan $S$ değeri kaçtır?",
                    S, [S + n, S - bas, sum(range(bas, n, adim)) if sum(range(bas, n, adim)) != S else S + adim, S + adim],
                    [f"$i$ değerleri: ${bas}, {bas + adim}, {bas + 2 * adim}, \\ldots$ ve ${n}$'i aşmayan son değer ${list(range(bas, n + 1, adim))[-1]}$.".replace(f"${n}$'i", f"${n}$ sayısını"),
                     f"Toplam: $S = {S}$."], f"${S}$", sekil=("akis", dict(adimlar=akis, geri=(4, 2, "Evet", "Hayır"))),
                    verilenler=f"Başlangıç S = 0, i = {bas}; koşul i ≤ {n}; i her adımda {adim} artıyor.")
    if f == 1:
        x0 = r.randint(3, 40)
        n = r.randint(3, 7)
        x = x0
        izler = [x]
        for _ in range(n):
            x = x // 2 if x % 2 == 0 else 3 * x + 1
            izler.append(x)
        akis = [("bas", "Başla"), ("islem", f"x = {x0}, k = 0"), ("karar", "x çift mi?"), ("islem", "x çiftse x = x/2, tekse x = 3x + 1"), ("islem", "k = k + 1"),
                ("karar", f"k = {n} mi?"), ("yaz", "x değerini yaz"), ("son", "Bitir")]
        return Soru(f"Şekildeki algoritma {n} kez tekrarlandığında yazdırılan $x$ değeri kaçtır?", x,
                    [izler[-2], x + 1, izler[-3] if len(izler) > 2 and izler[-3] != x else x + 2, x * 2],
                    [f"Adım adım $x$ değerleri: ${' \\to '.join(map(str, izler))}$.", f"{n} adım sonunda $x = {x}$."], f"${x}$",
                    sekil=("akis", dict(adimlar=[x_ for x_ in akis if x_[1] != "x çift mi?"], geri=(4, 2, "Hayır", "Evet"))), verilenler=f"Başlangıç x = {x0}, {n} kez tekrar; çiftse yarısı, tekse 3x + 1.")
    if f == 2:
        n = r.randint(100, 99999)
        x = n
        adim_ = []
        while x >= 10:
            x = sum(map(int, str(x)))
            adim_.append(x)
        akis = [("bas", "Başla"), ("islem", f"n = {n}"), ("islem", "n = n'nin rakamları toplamı"), ("karar", "n ≥ 10 mu?"), ("yaz", "n değerini yaz"), ("son", "Bitir")]
        return Soru("Şekildeki algoritmada yazdırılan $n$ değeri kaçtır?", x,
                    [sum(map(int, str(n))) if sum(map(int, str(n))) != x else x + 1, (x + 1) % 10 or 9, (x + 3) % 10 or 7, n % 10 if n % 10 != x else (x + 5) % 10 or 5],
                    [f"Rakamlar toplamı tekrar tekrar alınır: ${n} \\to {' \\to '.join(map(str, adim_))}$.", f"Tek basamaklı olunca durur: ${x}$."], f"${x}$", sirali=False,
                    sekil=("akis", dict(adimlar=akis, geri=(3, 2, "Evet", "Hayır"))), verilenler=f"Başlangıç n = {n}; n ≥ 10 oldukça rakamlar toplamı alınır.")
    if f == 3:
        a, b = r.randint(2, 9), r.randint(2, 9)
        c = r.randint(1, 5)
        x = a * b - c
        y = x + a
        z = y * c - b
        return Soru(f"Bir algoritmanın adımları şöyledir:\n1. $a = {a}$, $b = {b}$ al.\n2. $x = a \\cdot b - {c}$ hesapla.\n3. $y = x + a$ hesapla.\n4. $z = y \\cdot {c} - b$ hesapla.\n5. $z$'yi yazdır.\nYazdırılan değer kaçtır?".replace("$z$'yi", "$z$ değerini"),
                    z, [y, x * c, z + b, z - c], [f"$x = {a} \\cdot {b} - {c} = {x}$.", f"$y = {x} + {a} = {y}$.", f"$z = {y} \\cdot {c} - {b} = {z}$."], f"${z}$")
    if f == 4:
        n = r.randint(50, 500)
        k = r.choice([3, 4, 6, 7, 8, 9, 11, 12])
        v = n // k
        return Soru(f"1'den {n}'e kadar olan sayıları tek tek kontrol edip ${k}$ ile tam bölünenleri sayan bir algoritma çalıştırılıyor. Algoritmanın sonunda sayaç kaç olur?".replace(f"{n}'e", f"{n} sayısına"),
                    v, [v + 1, v - 1, n // (k - 1) if n // (k - 1) != v else v + 2, n - v],
                    [f"${k}$ ile bölünen sayılar ${k}, {2 * k}, \\ldots$; ${n} \\div {k}$ işleminin bölümü ${v}$."], f"${v}$")
    if f == 5:
        a, b = r.sample(range(12, 200), 2)
        x, y = a, b
        adim_ = []
        while y:
            x, y = y, x % y
            adim_.append((x, y))
        return Soru(f"Öklid algoritmasında iki sayıdan büyüğü küçüğe bölünür, bölen ile kalan ile işleme devam edilir; kalan 0 olunca son bölen yazdırılır. ${a}$ ve ${b}$ için yazdırılan sayı kaçtır?",
                    x, [x * 2, a * b // x // x if a * b // x // x != x else x + 1, x + 1, min(a, b) if min(a, b) != x else x + 3],
                    ["Adımlar: " + ", ".join(f"$({p}, {q})$" for p, q in adim_) + ".", f"Kalan 0 olduğunda bölen ${x}$; bu, $\\mathrm{{EBOB}}({a}, {b})$ değeridir."], f"${x}$")
    raise Tekrar()


@K.aile(kod="MAT.9.E1", sinif=9, unite="8. Tema (Ek): TYT Temel Kavramlar, Kümeler ve Problemler", formlar=9, sekil=(5, 6, 7, 8),
        kazanim="Kümeler: gösterim, alt küme ve işlemler")
def kumeler(r, f):
    if f == 0:
        a, b = r.randint(5, 30), r.randint(5, 30)
        c = r.randint(1, min(a, b) - 1)
        v = a + b - c
        return Soru(f"$s(A) = {a}$, $s(B) = {b}$ ve $s(A \\cap B) = {c}$ olduğuna göre $s(A \\cup B)$ kaçtır?", v,
                    [a + b, v - c, v + 1, a + b + c], ["$s(A \\cup B) = s(A) + s(B) - s(A \\cap B)$.", f"${a} + {b} - {c} = {v}$."], f"${v}$")
    if f == 1:
        n = r.randint(3, 10)
        tur = r.choice(["alt", "öz alt"])
        v = 2 ** n if tur == "alt" else 2 ** n - 1
        if r.random() < 0.5:
            return Soru(f"{n} elemanlı bir kümenin kaç tane {tur} kümesi vardır?", v,
                        [2 ** n - 1 if tur == "alt" else 2 ** n, 2 * n, n * n, 2 ** (n + 1)],
                        [f"$n$ elemanlı kümenin alt küme sayısı $2^{{n}}$, öz alt küme sayısı $2^{{n}} - 1$.", f"${v}$."], f"${v}$")
        return Soru(f"{tur.capitalize()} küme sayısı ${v}$ olan bir küme kaç elemanlıdır?", n,
                    [n + 1, n - 1, v // 2 if v // 2 != n else n + 2, n * 2],
                    [f"$n$ elemanlı kümenin {tur} küme sayısı ${'2^{n}' if tur == 'alt' else '2^{n} - 1'}$.", f"${'2^{n}' if tur == 'alt' else '2^{n} - 1'} = {v} \\Rightarrow n = {n}$."], f"${n}$")
    if f == 2:
        n = r.randint(4, 9)
        k = r.randint(2, n - 2)
        v = math.comb(n, k)
        return Soru(f"{n} elemanlı bir kümenin {k} elemanlı alt kümelerinin sayısı kaçtır?", v,
                    [math.perm(n, k), 2 ** k, v + n, math.comb(n, k + 1) if math.comb(n, k + 1) != v else v - 1],
                    [f"$k$ elemanlı alt küme sayısı $C(n, k)$.", f"$C({n}, {k}) = {v}$."], f"${v}$")
    if f == 3:
        n = r.randint(4, 8)
        T = list(range(1, n + 1))
        a = r.choice(T)
        v = 2 ** (n - 1)
        return Soru(f"$A = {kume(T)}$ kümesinin alt kümelerinden kaç tanesinde ${a}$ elemanı bulunur?", v,
                    [2 ** n, 2 ** (n - 2), v + 1, n], [f"${a}$ sabit alınır; kalan ${n - 1}$ eleman serbestçe seçilir: $2^{{{n - 1}}} = {v}$."], f"${v}$")
    if f == 4:
        x, y, z, w = (r.randint(2, 20) for _ in range(4))
        dil1, dil2 = r.sample(["İngilizce", "Almanca", "Fransızca", "İspanyolca", "Rusça"], 2)
        v = x + y + z + w
        return Soru(f"Bir sınıfta {dil1} bilen {x + z}, {dil2} bilen {y + z} öğrenci vardır. Her iki dili bilen {z} ve hiçbirini bilmeyen {w} öğrenci olduğuna göre sınıf mevcudu kaçtır?",
                    v, [x + y + 2 * z + w, v - w, v + z, x + y + z], [f"En az bir dil bilen: ${x + z} + {y + z} - {z} = {x + y + z}$.", f"Sınıf: ${x + y + z} + {w} = {v}$."], f"${v}$")
    adlar = r.choice([("A", "B"), ("K", "L"), ("M", "N")])
    if f in (5, 6):
        x, y, z, dis = (r.randint(1, 15) for _ in range(4))
        if f == 5:
            toplam = x + y + z
            soru = f"Şekildeki Venn şemasında $s({adlar[0]} \\cup {adlar[1]}) = {toplam}$ olduğuna göre $x$ kaçtır?"
            bolge = {"A": x, "AB": y, "B": "x", "dis": None}
            v = z
            bolge = {"A": x, "AB": y, "B": "x"}
            cozum = [f"Şemadaki bölgeler: yalnız {adlar[0]}: ${x}$, ortak: ${y}$, yalnız {adlar[1]}: $x$.", f"${x} + {y} + x = {toplam} \\Rightarrow x = {z}$."]
        else:
            soru = f"Şekildeki Venn şemasına göre $s({adlar[0]} \\setminus {adlar[1]}) + s({adlar[1]} \\setminus {adlar[0]})$ kaçtır?"
            bolge = {"A": x, "AB": y, "B": z, "dis": dis}
            v = x + z
            cozum = [f"Yalnız {adlar[0]}: ${x}$, yalnız {adlar[1]}: ${z}$.", f"Toplam: ${v}$."]
        return Soru(soru, v, [v + y, y, v + 1, x + y + z if x + y + z != v else v + 2], cozum, f"${v}$",
                    sekil=("venn", dict(kume_adlari=adlar, bolgeler=bolge, ikili=True, evrensel="E")),
                    verilenler="Şemadaki değerler: " + ", ".join(f"{k}: {v_}" for k, v_ in bolge.items() if v_ is not None) + ".")
    if f in (7, 8):
        adl = ("A", "B", "C")
        vals = {k: r.randint(1, 9) for k in ["A", "B", "C", "AB", "AC", "BC", "ABC"]}
        if f == 7:
            v = vals["AB"] + vals["ABC"]
            soru = "Şekildeki Venn şemasına göre $s(A \\cap B)$ kaçtır?"
            cozum = [f"$A \\cap B$ bölgesi, yalnız $A$ ve $B$'nin ortak kısmı ile üçünün ortak kısmından oluşur: ${vals['AB']} + {vals['ABC']} = {v}$."]
            cel = [vals["AB"], v + vals["AC"], v + 1, vals["ABC"] + vals["BC"] if vals["ABC"] + vals["BC"] != v else v + 2]
        else:
            v = vals["A"] + vals["B"] + vals["AB"]
            soru = "Şekildeki Venn şemasına göre $s((A \\cup B) \\setminus C)$ kaçtır?"
            cozum = [f"$C$'de olmayan, $A$ veya $B$'deki bölgeler: yalnız $A$ (${vals['A']}$), yalnız $B$ (${vals['B']}$), yalnız $A \\cap B$ (${vals['AB']}$).", f"Toplam: ${vals['A']} + {vals['B']} + {vals['AB']} = {v}$."]
            cel = [v + vals["ABC"], v + vals["AC"], v - vals["AB"], v + 1]
        return Soru(soru, v, cel, cozum, f"${v}$", sekil=("venn", dict(kume_adlari=adl, bolgeler=vals, ikili=False)),
                    verilenler="Bölgeler: " + ", ".join(f"{k}: {x}" for k, x in vals.items()) + ".")
    raise Tekrar()
