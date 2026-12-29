"""Matematik II — cebir: polinomlar, ikinci derece eşitsizlikler, grafik dönüşümleri, orantı ve rasyonel fonksiyon,
üstel ve logaritmik fonksiyonlar, diziler, trigonometri."""
import math
from fractions import Fraction as F

from .mat2 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kontrol, kume, m, polinom, sayi, dogrusal, kok_yaz

U11N = "1. Tema: Nicelikler ve Değişimler"
U11F = "5. Tema: Fonksiyonlar ve Grafikler"
U11T = "Ders kitabı · Trigonometrik fonksiyonlar"
U12L = "1. Ünite: Üstel ve Logaritmik Fonksiyonlar"
U12D = "2. Ünite: Diziler"
U12T = "3. Ünite: Trigonometri"


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in dict.fromkeys(digerleri) if d != dogru], bicim=lambda x: m(x), sirali=False)


def P(kats, x):
    v = 0
    for k in kats:
        v = v * x + k
    return v


def polbol(kats, a):
    """kats / (x - a) → (bölüm, kalan)"""
    b, acc = [], 0
    for k in kats:
        acc = acc * a + k
        b.append(acc)
    return b[:-1], b[-1]


@K.aile(kod="5.2", sinif=11, unite=U11F, formlar=18, kazanim="Polinomlar: işlemler ve bölme")
def polinom_(r, f):
    n = r.randint(2, 4)
    kats = [r.choice([1, 2, 3, -1, -2])] + [r.randint(-6, 6) for _ in range(n)]
    Px = polinom(kats)
    a = r.choice([x for x in range(-4, 5) if x])
    if f == 0:
        v = P(kats, a)
        return Soru(f"$P(x) = {Px}$ olduğuna göre $P({a})$ kaçtır?", v, [P(kats, -a), v + 1, v - kats[-1] if kats[-1] else v + 2, P(kats, a + 1)],
                    [f"$x = {a}$ yerine yazılır.", f"$P({a}) = {v}$."], f"${v}$")
    if f == 1:
        v = sum(kats)
        return Soru(f"$P(x) = {Px}$ polinomunun katsayılar toplamı kaçtır?", v, [v - kats[-1] if kats[-1] else v + 1, P(kats, -1), v + 1, kats[0]],
                    ["Katsayılar toplamı $P(1)$'dir.".replace("$P(1)$'dir", "$P(1)$ değeridir"), f"$P(1) = {v}$."], f"${v}$")
    if f == 2:
        b = r.choice([x for x in range(-3, 4) if x])
        v = P(kats, 1 + b)
        return Soru(f"$P(x) = {Px}$ olduğuna göre $P(x {'+' if b > 0 else '-'} {abs(b)})$ polinomunun katsayılar toplamı kaçtır?", v,
                    [sum(kats), P(kats, 1 - b), v + 1, P(kats, b)], [f"$P(x {'+' if b > 0 else '-'} {abs(b)})$ polinomunun katsayılar toplamı, $x = 1$ yazılarak bulunur: $P({1 + b})$.", f"$P({1 + b}) = {v}$."], f"${v}$")
    if f == 3:
        _, kalan = polbol(kats, a)
        return Soru(f"$P(x) = {Px}$ polinomunun $x {'-' if a > 0 else '+'} {abs(a)}$ ile bölümünden kalan kaçtır?", kalan,
                    [P(kats, -a), kalan + 1, kats[-1], kalan - a],
                    [f"Kalan teoremi: $P(x)$'in $x - a$ ile bölümünden kalan $P(a)$'dır.".replace("$P(x)$'in", "$P(x)$ polinomunun").replace("$P(a)$'dır", "$P(a)$ değeridir"), f"$P({a}) = {kalan}$."], f"${kalan}$")
    if f == 4:
        b0 = r.randint(-9, 9)
        k_ = r.choice([x for x in range(-4, 5) if x])
        # P(x) = x^2 + mx + b0, (x - k_) çarpan → m
        mm = F(-(k_ * k_ + b0), k_)
        kontrol(mm.denominator == 1)
        return Soru(f"$P(x) = x^{{2}} + mx {'+' if b0 >= 0 else '-'} {abs(b0)}$ polinomu $x {'-' if k_ > 0 else '+'} {abs(k_)}$ ile tam bölünebildiğine göre $m$ kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"),
                    mm, [-mm if mm else 1, mm + 1, mm - 1, F(k_ * k_ + b0, k_) if F(k_ * k_ + b0, k_) != mm else mm + 2],
                    [f"Tam bölünme için $P({k_}) = 0$.", f"${k_ * k_} + {isaretli(k_)}m {'+' if b0 >= 0 else '-'} {abs(b0)} = 0 \\Rightarrow m = {sayi(mm)}$."], f"$m = {sayi(mm)}$")
    if f == 5:
        v = kats[-1]
        return Soru(f"$P(x) = {Px}$ polinomunun sabit terimi kaçtır?", v, [sum(kats), kats[0], v + 1, -v if v else 2],
                    ["Sabit terim $P(0)$'dır.".replace("$P(0)$'dır", "$P(0)$ değeridir"), f"$P(0) = {v}$."], f"${v}$", zorluk=1)
    if f == 6:
        d1, d2 = r.randint(2, 5), r.randint(2, 5)
        tur = r.choice(["çarpımının", "toplamının"])
        v = d1 + d2 if tur == "çarpımının" else max(d1, d2)
        kontrol(not (tur == "toplamının" and d1 == d2))
        return Soru(f"$\\mathrm{{der}}[P(x)] = {d1}$ ve $\\mathrm{{der}}[Q(x)] = {d2}$ olduğuna göre $P(x)$ ile $Q(x)$ polinomlarının {tur} derecesi kaçtır?", v,
                    [d1 * d2, d1 + d2 + 1 if tur == "çarpımının" else d1 + d2, abs(d1 - d2) if abs(d1 - d2) != v else v + 1, v + 2],
                    [f"{'Çarpımın derecesi dereceler toplamıdır' if tur == 'çarpımının' else 'Toplamın derecesi büyük olan derecedir (dereceler farklıysa)'}.", f"Sonuç: ${v}$."], f"${v}$")
    if f == 7:
        der = r.randint(2, 6)
        k = r.randint(2, 4)
        v = der * k
        return Soru(f"$\\mathrm{{der}}[P(x)] = {der}$ olduğuna göre $P(x^{{{k}}})$ polinomunun derecesi kaçtır?", v, [der + k, der ** k, v + 1, der], [f"$x$ yerine $x^{{{k}}}$ yazılınca derece ${k}$ katına çıkar: ${der} \\cdot {k} = {v}$."], f"${v}$")
    if f == 8:
        p, q = r.randint(-5, 5), r.randint(-5, 5)
        # (x^2 + px + q)(x - a) çarpımında x^2'nin katsayısı = p - a
        v = p - a
        return Soru(f"$(x^{{2}} {'+' if p >= 0 else '-'} {abs(p)}x {'+' if q >= 0 else '-'} {abs(q)})(x {'-' if a > 0 else '+'} {abs(a)})$ çarpımında $x^{{2}}$'li terimin katsayısı kaçtır?".replace("x^{{2}}'li", "x^{2}").replace(" + 0x", "").replace(" - 0x", ""),
                    v, [p + a, p * a if p * a != v else v + 1, q - a * p if q - a * p != v else v + 2, -v if v else 3],
                    [f"$x^{{2}}$ terimi iki yoldan gelir: $x^{{2}} \\cdot ({-a}) + {p}x \\cdot x$.", f"Katsayı: ${-a} + {isaretli(p)} = {v}$."], f"${v}$")
    if f == 9:
        a2, b2 = r.sample([x for x in range(-4, 5) if x], 2)
        # P(x) = (x-a2)(x-b2)Q(x) + mx + n, P(a2)=r1, P(b2)=r2 → kalan mx+n
        r1, r2 = r.randint(-9, 9), r.randint(-9, 9)
        mm = F(r1 - r2, a2 - b2)
        nn = r1 - mm * a2
        kontrol(mm.denominator == 1 and nn.denominator == 1)
        dogru = dogrusal(int(mm), int(nn)) if mm else str(int(nn))
        yanlis = [dogrusal(int(mm), -int(nn)) if mm else str(-int(nn) or 1), dogrusal(-int(mm) or 1, int(nn)), dogrusal(int(nn) or 1, int(mm)), dogrusal(int(mm) + 1, int(nn)), dogrusal(int(mm), int(nn) + 1)]
        return Soru(f"Bir $P(x)$ polinomunun $x {'-' if a2 > 0 else '+'} {abs(a2)}$ ile bölümünden kalan ${r1}$, $x {'-' if b2 > 0 else '+'} {abs(b2)}$ ile bölümünden kalan ${r2}$'dir. $P(x)$'in $(x {'-' if a2 > 0 else '+'} {abs(a2)})(x {'-' if b2 > 0 else '+'} {abs(b2)})$ ile bölümünden kalan aşağıdakilerden hangisidir?".replace(f"${r2}$'dir", f"${r2}$ olarak verilmiştir").replace("$P(x)$'in", "$P(x)$ polinomunun"),
                    cozum=["Kalan en fazla birinci dereceden: $K(x) = mx + n$.", f"$K({a2}) = {r1}$ ve $K({b2}) = {r2}$ denklemlerinden $m = {sayi(mm)}$, $n = {sayi(nn)}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 10:
        kats2 = [1, r.randint(-5, 5), r.randint(-9, 9)]
        bol, kalan = polbol(kats2, a)
        dogru = dogrusal(bol[0], bol[1])
        yanlis = [dogrusal(bol[0], -bol[1]) if bol[1] else "x + 1", dogrusal(bol[0], bol[1] + a), dogrusal(bol[0], bol[1] + 1), dogrusal(bol[0], kalan) if kalan != bol[1] else "x - 1", dogrusal(-1, bol[1])]
        return Soru(f"$P(x) = {polinom(kats2)}$ polinomunun $x {'-' if a > 0 else '+'} {abs(a)}$ ile bölümünden elde edilen bölüm aşağıdakilerden hangisidir?",
                    cozum=["Bölme (ya da Horner yöntemi) yapılır.", f"Bölüm ${dogru}$, kalan ${kalan}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 11:
        k_ = r.randint(2, 6)
        a2 = r.randint(2, 5)
        v = (a2 - 1) ** k_ + (-1) ** k_
        return Soru(f"$P(x) = ({a2}x - 1)^{{{k_}}}$ polinomunun katsayılar toplamı ile sabit teriminin toplamı kaçtır?", v,
                    [(a2 - 1) ** k_, (-1) ** k_ + a2 ** k_, v + 1, v - 2], [f"Katsayılar toplamı $P(1) = {a2 - 1}^{{{k_}}} = {(a2 - 1) ** k_}$.", f"Sabit terim $P(0) = (-1)^{{{k_}}} = {(-1) ** k_}$; toplam ${v}$."], f"${v}$")
    if f == 12:
        v = P(kats, 1) + P(kats, -1)
        return Soru(f"$P(x) = {Px}$ polinomunun çift dereceli terimlerinin katsayılar toplamı kaçtır?", F(v, 2),
                    [F(P(kats, 1) - P(kats, -1), 2), sum(kats), F(v, 2) + 1, v],
                    ["Çift dereceli terimlerin katsayılar toplamı $\\frac{P(1) + P(-1)}{2}$.", f"$P(1) = {P(kats, 1)}$, $P(-1) = {P(kats, -1)}$; sonuç ${sayi(F(v, 2))}$."], f"${sayi(F(v, 2))}$")
    if f == 13:
        a2, b2 = r.randint(-6, 6), r.randint(-6, 6)
        c2 = r.randint(-6, 6)
        # (a+1)x^2 + (b-2)x + c+3 = 4x^2 + ... eşitliği
        A, B, Cc = r.randint(-5, 5), r.randint(-5, 5), r.randint(-5, 5)
        a_ = A - 1
        b_ = B + 2
        c_ = Cc - 3
        v = a_ + b_ + c_
        return Soru(f"$(a + 1)x^{{2}} + (b - 2)x + c + 3 = {polinom([A, B, Cc])}$ eşitliği her $x$ için doğru olduğuna göre $a + b + c$ kaçtır?", v,
                    [A + B + Cc, v + 2, v - 2, v + 6], ["Polinom eşitliğinde aynı dereceli terimlerin katsayıları eşittir.", f"$a = {a_}$, $b = {b_}$, $c = {c_}$; toplam ${v}$."], f"${v}$")
    if f == 14:
        k_ = r.randint(1, 5)
        v = P(kats, k_) - P(kats, 0)
        return Soru(f"$P(x) = {Px}$ olduğuna göre $P({k_}) - P(0)$ kaçtır?", v, [P(kats, k_), v + 1, -v if v else 2, P(kats, -k_) - P(kats, 0)],
                    [f"$P({k_}) = {P(kats, k_)}$, $P(0) = {P(kats, 0)}$.", f"Fark: ${v}$."], f"${v}$")
    if f == 15:
        x1, x2, x3 = r.sample(range(-4, 5), 3)
        s = x1 + x2 + x3
        return Soru(f"$P(x) = (x {'-' if x1 >= 0 else '+'} {abs(x1)})(x {'-' if x2 >= 0 else '+'} {abs(x2)})(x {'-' if x3 >= 0 else '+'} {abs(x3)})$ polinomunun köklerinin toplamı kaçtır?".replace("x - 0)", "x)").replace("x + 0)", "x)"), s,
                    [-s if s else 1, x1 * x2 * x3 if x1 * x2 * x3 != s else s + 1, s + 1, s - 1], [f"Kökler ${x1}, {x2}, {x3}$.", f"Toplam: ${s}$."], f"${s}$", zorluk=1)
    if f == 16:
        k_ = r.randint(2, 5)
        b0 = r.randint(1, 9)
        v = P([1, 0, b0], k_)
        return Soru(f"$P(x - {k_}) = x^{{2}} - {2 * k_}x + {k_ * k_ + b0}$ olduğuna göre $P(x)$ aşağıdakilerden hangisidir?",
                    cozum=[f"$x - {k_} = t$ dersek $x = t + {k_}$.", f"$P(t) = (t + {k_})^{{2}} - {2 * k_}(t + {k_}) + {k_ * k_ + b0} = t^{{2}} + {b0}$."], sonuc=f"$x^{{2}} + {b0}$",
                    **ifade_sec(f"x^{{2}} + {b0}", [f"x^{{2}} - {b0}", f"x^{{2}} + {k_}x + {b0}", f"x^{{2}} + {b0 + k_}", f"(x + {k_})^{{2}}", f"x^{{2}} - {2 * k_}x"]))
    if f == 17:
        kats3 = [1, r.randint(-6, 6), r.randint(-9, 9), r.randint(-9, 9)]
        v = kats3[1] * -1
        return Soru(f"$P(x) = {polinom(kats3)}$ polinomunun kökler toplamı kaçtır? (Kökler karmaşık da olabilir.)", -kats3[1],
                    [kats3[1] if kats3[1] else 1, -kats3[3] if -kats3[3] != -kats3[1] else 5, kats3[2] if kats3[2] != -kats3[1] else 6, -kats3[1] + 1],
                    ["Üçüncü dereceden $x^{3} + bx^{2} + cx + d$ polinomunda kökler toplamı $-b$.", f"Sonuç: ${-kats3[1]}$."], f"${-kats3[1]}$")
    raise Tekrar()


@K.aile(kod="5.4", sinif=11, unite=U11F, formlar=14, kazanim="İkinci dereceden eşitsizlikler ve parabol–doğru ilişkisi")
def esitsizlik2(r, f):
    x1, x2 = sorted(r.sample(range(-7, 9), 2))
    kontrol(x2 - x1 >= 2)
    a = r.choice([1, 1, -1])
    if f in (0, 1, 2, 3):
        isa = r.choice(["<", "\\le", ">", "\\ge"]) if f < 2 else ("<" if f == 2 else "\\le")
        def sag(x):
            v = a * (x - x1) * (x - x2)
            return {"<": v < 0, "\\le": v <= 0, ">": v > 0, "\\ge": v >= 0}[isa]
        S = [x for x in range(x1 - 10, x2 + 11) if sag(x)]
        sinirli = len(S) < 15 and S
        kontrol(sinirli)
        ifd = f"{'-' if a < 0 else ''}(x {'-' if x1 >= 0 else '+'} {abs(x1)})(x {'-' if x2 >= 0 else '+'} {abs(x2)})".replace("x - 0)", "x)").replace("x + 0)", "x)")
        if f in (0, 2):
            v = len(S)
            soru = f"${ifd} {isa} 0$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?"
        elif f == 1:
            v = sum(S)
            soru = f"${ifd} {isa} 0$ eşitsizliğini sağlayan $x$ tam sayılarının toplamı kaçtır?"
        else:
            v = max(S) if r.random() < 0.5 else min(S)
            soru = f"${ifd} {isa} 0$ eşitsizliğini sağlayan en {'büyük' if v == max(S) else 'küçük'} $x$ tam sayısı kaçtır?"
        return Soru(soru, v, [v + 1, v - 1, v + 2, -v if v else 3], [f"Kökler ${x1}$ ve ${x2}$; baş katsayı {'pozitif' if a > 0 else 'negatif'}.",
                                                                  f"İşaret tablosundan çözüm: " + (f"${x1} {'<' if isa in ('<', '>') else '\\le'} x {'<' if isa in ('<', '>') else '\\le'} {x2}$" if (a > 0) == (isa in ('<', '\\le')) else "kökler arasının dışı") + ".",
                                                                  f"Uygun tam sayılar: ${', '.join(map(str, S))}$."], f"${v}$")
    if f == 4:
        p = r.randint(1, 8)
        # x^2 + px + m > 0 her x için → Δ<0 → m > p^2/4
        sinir = F(p * p, 4)
        v = math.floor(sinir) + 1
        return Soru(f"Her $x$ gerçek sayısı için $x^{{2}} + {p}x + m > 0$ eşitsizliği sağlandığına göre $m$'nin alabileceği en küçük tam sayı değeri kaçtır?".replace("+ 1x", "+ x").replace("$m$'nin", "$m$ için"), v,
                    [math.floor(sinir), v + 1, p * p, p], ["Her $x$ için pozitif olması için baş katsayı pozitif ve $\\Delta < 0$ olmalı.", f"${p * p} - 4m < 0 \\Rightarrow m > {sayi(sinir)}$; en küçük tam sayı ${v}$."], f"${v}$")
    if f == 5:
        # y = x^2 + bx + c parabolü ile y = mx + n doğrusu teğet → parametre
        b, c = r.randint(-4, 4), r.randint(-4, 6)
        mm = r.randint(-4, 4)
        # x^2 + (b-m)x + (c - n) = 0, Δ = 0 → n = c - (b-m)^2/4
        n = F(4 * c - (b - mm) ** 2, 4)
        kontrol(n.denominator == 1)
        return Soru(f"$y = {polinom([1, b, c])}$ parabolü ile $y = {dogrusal(mm, 0) if mm else ''} + n$ doğrusu birbirine teğet olduğuna göre $n$ kaçtır?".replace("y =  + n", "y = n"), n,
                    [n + 1, -n if n else 2, c, n - 2], [f"Ortak noktalar: $x^{{2}} + ({b - mm})x + {c} - n = 0$.", f"Teğetlik için $\\Delta = 0$: $({b - mm})^{{2}} - 4({c} - n) = 0 \\Rightarrow n = {sayi(n)}$."], f"$n = {sayi(n)}$")
    if f == 6:
        b, c = r.randint(-5, 5), r.randint(-6, 6)
        mm, n = r.randint(-4, 4), r.randint(-6, 6)
        D = (b - mm) ** 2 - 4 * (c - n)
        v = 2 if D > 0 else (1 if D == 0 else 0)
        dogru = {2: "İki noktada keser", 1: "Teğettir (bir ortak nokta)", 0: "Kesişmez"}[v]
        return Soru(f"$y = {polinom([1, b, c])}$ parabolü ile $y = {dogrusal(mm, n) if mm else n}$ doğrusunun durumu aşağıdakilerden hangisidir?",
                    cozum=[f"Ortak çözüm: $x^{{2}} + ({b - mm})x + ({c - n}) = 0$.", f"$\\Delta = {D}$; {dogru.lower()}."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru] + [x for x in ["İki noktada keser", "Teğettir (bir ortak nokta)", "Kesişmez", "Üç noktada keser", "Çakışıktır"] if x != dogru], bicim=lambda t: t, sirali=False)
    if f == 7:
        a2 = r.randint(1, 6)
        b2 = r.randint(a2 + 1, a2 + 8)
        S = [x for x in range(-20, 30) if x != b2 and (x - a2) * (x - b2) <= 0 and x < b2]
        v = len(S)
        return Soru(f"$\\frac{{x - {a2}}}{{x - {b2}}} \\le 0$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?", v,
                    [v + 1, v - 1, b2 - a2 + 1, b2 - a2 - 1 if b2 - a2 - 1 != v else v + 2], [f"Pay sıfırı ${a2}$, payda sıfırı ${b2}$ (payda sıfır olamaz).", f"Çözüm: ${a2} \\le x < {b2}$; ${v}$ tam sayı."], f"${v}$")
    if f == 8:
        p, q = r.randint(1, 6), r.randint(1, 6)
        S1 = {x for x in range(-20, 20) if x * x - p * p < 0}
        S2 = {x for x in range(-20, 20) if x - q > -2 * q}
        S = S1 & S2
        v = len(S)
        kontrol(v > 0)
        return Soru(f"$x^{{2}} < {p * p}$ ve $x + {q} > 0$ eşitsizliklerini birlikte sağlayan kaç tane $x$ tam sayısı vardır?", v,
                    [len(S1), v + 1, v - 1 if v > 1 else v + 2, p + q], [f"$x^{{2}} < {p * p} \\Rightarrow -{p} < x < {p}$.", f"$x > -{q}$.", f"Ortak tam sayılar: ${', '.join(map(str, sorted(S)))}$."], f"${v}$")
    if f == 9:
        k = r.randint(1, 9)
        S = [x for x in range(-30, 30) if x * x - k * x <= 0]
        v = len(S)
        return Soru(f"$x^{{2}} \\le {k}x$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?".replace("\\le 1x", "\\le x"), v, [v - 1, v + 1, k, k - 1 if k - 1 != v else v + 2],
                    [f"$x^{{2}} - {k}x \\le 0 \\Rightarrow x(x - {k}) \\le 0$.", f"$0 \\le x \\le {k}$; ${v}$ tam sayı."], f"${v}$")
    if f == 10:
        b, c = r.randint(-6, 6), r.randint(-9, 9)
        x0 = r.randint(-5, 5)
        y0 = x0 * x0 + b * x0 + c
        k = r.randint(-5, 5)
        durum = "üzerinde" if k == 0 else ("içinde (parabolün üstünde)" if k > 0 else "dışında (parabolün altında)")
        kontrol(k != 0)
        return Soru(f"$({x0}, {y0 + k})$ noktası $y = {polinom([1, b, c])}$ parabolüne göre nerededir?",
                    cozum=[f"$x = {x0}$ için parabol üzerindeki nokta $y = {y0}$.", f"Verilen noktanın ordinatı ${y0 + k}$ {'büyük' if k > 0 else 'küçük'}; nokta parabolün {'üstünde' if k > 0 else 'altında'} kalır."],
                    sonuc=f"Parabolün {'üst' if k > 0 else 'alt'} tarafındadır.", dogru=f"Parabolün {'üst' if k > 0 else 'alt'} tarafındadır.",
                    secenekler=[f"Parabolün {'üst' if k > 0 else 'alt'} tarafındadır.", f"Parabolün {'alt' if k > 0 else 'üst'} tarafındadır.", "Parabolün üzerindedir.", "Parabolün tepe noktasıdır.", "$x$ ekseni üzerindedir."],
                    bicim=lambda t: t, sirali=False)
    if f == 11:
        a2 = r.choice([1, 2, 3])
        b2 = r.randint(-8, 8)
        # a x^2 + b x + m = 0 iki pozitif kök: Δ>0, toplam>0, çarpım>0
        kontrol(b2 < 0)
        sinir = F(b2 * b2, 4 * a2)
        S = [mm for mm in range(-50, 50) if mm > 0 and b2 * b2 - 4 * a2 * mm > 0]
        kontrol(len(S) >= 1)
        v = len(S)
        return Soru(f"${'' if a2 == 1 else a2}x^{{2}} - {abs(b2)}x + m = 0$ denkleminin birbirinden farklı iki pozitif reel kökü olduğuna göre $m$'nin alabileceği kaç tam sayı değeri vardır?".replace("$m$'nin", "$m$ için").replace(" - 1x", " - x"), v,
                    [v + 1, v - 1 if v > 1 else v + 2, math.floor(sinir), v + 2], ["Farklı iki reel kök: $\\Delta > 0$; ikisi de pozitif: kökler toplamı ve çarpımı pozitif.", f"$\\Delta > 0 \\Rightarrow m < {sayi(sinir)}$; çarpım $> 0 \\Rightarrow m > 0$.", f"Tam sayılar: ${', '.join(map(str, S))}$."], f"${v}$")
    if f == 12:
        c = r.randint(1, 9)
        S = [x for x in range(-30, 30) if x * x + c > 0]
        dogru = "\\mathbb{R}"
        return Soru(f"$x^{{2}} + {c} > 0$ eşitsizliğinin çözüm kümesi aşağıdakilerden hangisidir?",
                    cozum=[f"$x^{{2}} \\ge 0$ olduğundan $x^{{2}} + {c} \\ge {c} > 0$ her zaman doğrudur.", "Çözüm kümesi tüm gerçek sayılardır."], sonuc="$\\mathbb{R}$",
                    **ifade_sec(dogru, ["\\emptyset", f"(-{c}, {c})", f"(-\\sqrt{{{c}}}, \\sqrt{{{c}}})", f"\\mathbb{{R}} \\setminus \\{{0\\}}", f"({c}, \\infty)"]))
    if f == 13:
        x0 = r.randint(1, 6)
        a2 = r.choice([1, -1])
        v = x0
        return Soru(f"$f(x) = {'-' if a2 < 0 else ''}x^{{2}} {'+' if a2 < 0 else '-'} {2 * x0}x + 5$ fonksiyonunun {'artan' if a2 > 0 else 'azalan'} olduğu en geniş aralığın başlangıç noktası (tepe noktasının apsisi) kaçtır?",
                    v, [-v, 2 * v, v + 1, 5], [f"Tepe noktasının apsisi $x = -\\frac{{b}}{{2a}} = {x0}$.", f"Parabol bu noktadan sonra {'artar' if a2 > 0 else 'azalır'}."], f"${v}$")
    raise Tekrar()


@K.aile(kod="5.3", sinif=11, unite=U11F, formlar=12, sekil=(6, 7, 8, 9, 10, 11), kazanim="Fonksiyon grafiklerinde dönüşümler")
def grafik_donusum(r, f):
    a, b = r.randint(-5, 5), r.randint(-5, 5)
    x0, y0 = r.randint(-5, 5), r.randint(-5, 5)
    if f in (0, 1, 2, 3, 4, 5):
        donus = {0: (f"f(x - {a})" if a > 0 else f"f(x + {-a})", (x0 + a, y0), f"grafik ${abs(a)}$ birim {'sağa' if a > 0 else 'sola'} ötelenir"),
                 1: (f"f(x) {'+' if b > 0 else '-'} {abs(b)}", (x0, y0 + b), f"grafik ${abs(b)}$ birim {'yukarı' if b > 0 else 'aşağı'} ötelenir"),
                 2: ("-f(x)", (x0, -y0), "grafik $x$ eksenine göre yansır"),
                 3: ("f(-x)", (-x0, y0), "grafik $y$ eksenine göre yansır"),
                 4: (f"f(x - {a}) {'+' if b > 0 else '-'} {abs(b)}" if a > 0 else f"f(x + {-a}) {'+' if b > 0 else '-'} {abs(b)}", (x0 + a, y0 + b), "yatay ve düşey öteleme birlikte uygulanır"),
                 5: ("2f(x)", (x0, 2 * y0), "ordinatlar 2 katına çıkar")}[f]
        kontrol(a != 0 and b != 0)
        ifd, (px, py), aciklama = donus
        dogru = f"({px}, {py})"
        yanlis = [f"({px}, {-py})", f"({-px}, {py})", f"({x0}, {y0})", f"({py}, {px})", f"({px + 1}, {py})", f"({x0 - a}, {y0 - b})"]
        return Soru(f"$y = f(x)$ fonksiyonunun grafiği $({x0}, {y0})$ noktasından geçmektedir. Buna göre $y = {ifd}$ fonksiyonunun grafiği aşağıdaki noktalardan hangisinden kesinlikle geçer?",
                    cozum=[f"$y = {ifd}$ dönüşümünde {aciklama}.", f"$({x0}, {y0})$ noktası ${dogru}$ noktasına gider."], sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    # şekilli: parabol veya mutlak değer grafiği verilip dönüşüm sonrası tepe sorulur
    h, k = r.randint(-3, 3), r.randint(-3, 3)
    tur = r.choice(["parabol", "mutlak"])
    egri = f"(x-({h}))**2+({k})" if tur == "parabol" else f"abs(x-({h}))+({k})"
    sek = ("fonksiyon", dict(egriler=[egri], xlim=(-7, 7), ylim=(-6, 8), noktalar=[(h, k, f"({h}, {k})")], xtik=list(range(-6, 7)), ytik=list(range(-5, 8))))
    ver = f"Grafiğin tepe noktası $({h}, {k})$."
    if f in (6, 7, 8, 9):
        da, db = r.choice([x for x in range(-4, 5) if x]), r.choice([x for x in range(-4, 5) if x])
        ifd = {6: (f"f(x {'-' if da > 0 else '+'} {abs(da)})", (h + da, k)), 7: (f"f(x) {'+' if db > 0 else '-'} {abs(db)}", (h, k + db)),
               8: (f"f(x {'-' if da > 0 else '+'} {abs(da)}) {'+' if db > 0 else '-'} {abs(db)}", (h + da, k + db)), 9: ("f(-x)", (-h, k))}[f]
        kontrol(not (f == 9 and h == 0))
        (px, py) = ifd[1]
        v = px + py
        return Soru(f"Şekilde $y = f(x)$ fonksiyonunun grafiği verilmiştir. $y = {ifd[0]}$ fonksiyonunun grafiğinin tepe noktası $(a, b)$ olduğuna göre $a + b$ kaçtır?",
                    v, [h + k, v + 2, v - 2, px - py if px - py != v else v + 1], [f"Grafikten tepe noktası $({h}, {k})$.", f"Dönüşüm sonrası tepe noktası $({px}, {py})$; $a + b = {v}$."], f"${v}$", sekil=sek, verilenler=ver)
    if f == 10:
        x1 = r.randint(-4, 4)
        y1 = (x1 - h) ** 2 + k if tur == "parabol" else abs(x1 - h) + k
        c = r.randint(-3, 3)
        v = y1 + c
        return Soru(f"Şekilde $y = f(x)$ fonksiyonunun grafiği verilmiştir. Buna göre $g(x) = f(x) {'+' if c >= 0 else '-'} {abs(c)}$ için $g({x1})$ kaçtır?".replace(" + 0 ", " ").replace(" - 0 ", " "), v,
                    [y1, v + 1, v - 1, y1 - c if c else v + 2], [f"Grafikten $f({x1}) = {y1}$.", f"$g({x1}) = {y1} {'+' if c >= 0 else '-'} {abs(c)} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)
    if f == 11:
        v = h
        return Soru("Şekilde grafiği verilen $y = f(x)$ fonksiyonunun simetri ekseninin denklemi $x = c$ ise $c$ kaçtır?", v,
                    [k, -h if h else 1, h + 1, h - 1], [f"Grafik tepe noktasından geçen düşey doğruya göre simetriktir: $x = {h}$."], f"${v}$", sekil=sek, verilenler=ver)
    raise Tekrar()


@K.aile(kod="1.2", sinif=11, unite=U11N, formlar=12, sekil=(9, 10, 11), kazanim="Ters orantılı değişimler ve rasyonel fonksiyonlar")
def oranti_rasyonel(r, f):
    if f == 0:
        k = r.randint(2, 30)
        x1 = r.randint(1, 10)
        x2 = r.randint(1, 20)
        kontrol((k * x1) % x2 == 0 and x1 != x2)
        y1 = k
        y2 = F(k * x1, x2)
        return Soru(f"$y$, $x$ ile ters orantılıdır. $x = {x1}$ iken $y = {y1}$ olduğuna göre $x = {x2}$ iken $y$ kaçtır?", y2,
                    [F(y1 * x2, x1), y2 + 1, y2 * 2, y1], ["Ters orantıda $x \\cdot y$ sabittir.", f"${x1} \\cdot {y1} = {x2} \\cdot y \\Rightarrow y = {sayi(y2)}$."], f"${sayi(y2)}$")
    if f == 1:
        a, b = r.randint(1, 6), r.randint(-6, 6)
        c = r.choice([x for x in range(-6, 7) if x])
        kontrol(a * c != 0)
        return Soru(f"$f(x) = \\frac{{{dogrusal(a, b)}}}{{x {'-' if c > 0 else '+'} {abs(c)}}}$ fonksiyonunun grafiğinin düşey asimptotunun denklemi $x = k$ ise $k$ kaçtır?", c,
                    [-c, a, F(-b, a) if F(-b, a) != c else c + 1, c + 1], ["Düşey asimptot paydayı sıfır yapan $x$ değerindedir (pay sıfır olmamak koşuluyla).", f"$x = {c}$."], f"${c}$", sirali=False)
    if f == 2:
        a, b = r.randint(1, 6), r.randint(-6, 6)
        c, d = r.randint(1, 4), r.randint(-6, 6)
        v = F(a, c)
        return Soru(f"$f(x) = \\frac{{{dogrusal(a, b)}}}{{{dogrusal(c, d)}}}$ fonksiyonunun yatay asimptotu $y = k$ ise $k$ kaçtır?", v,
                    [F(b, d) if d and F(b, d) != v else v + 1, F(c, a) if F(c, a) != v else v + 2, v + 1, F(-d, c) if F(-d, c) != v else v - 1], ["Pay ve paydanın dereceleri eşitse yatay asimptot baş katsayıların oranıdır.", f"$y = \\frac{{{a}}}{{{c}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        c = r.randint(1, 6)
        k = r.randint(1, 9)
        x = r.randint(-9, 12)
        kontrol(x != c and x + c != 0)
        sag = F(k, x - c)
        return Soru(f"$\\frac{{{k}}}{{x - {c}}} = {sayi(sag)}$ denkleminin çözümü kaçtır?", x, [x + 1, -x if x else 2, c, x - 1],
                    [f"$x - {c} = \\frac{{{k}}}{{{sayi(sag)}}} = {sayi(x - c)}$.", f"$x = {x}$."], f"$x = {x}$")
    if f == 4:
        hiz = r.randint(4, 12) * 10
        yol = hiz * r.randint(2, 6)
        hiz2 = r.choice([h for h in range(40, 130, 10) if yol % h == 0 and h != hiz] or [0])
        kontrol(hiz2 > 0)
        v = yol // hiz2
        return Soru(f"Belirli bir yolu saatte {hiz} km hızla giden bir araç {yol // hiz} saatte tamamlıyor. Aynı yolu saatte {hiz2} km hızla giderse kaç saatte tamamlar?", v,
                    [F(hiz2 * (yol // hiz), hiz) if F(hiz2 * (yol // hiz), hiz) != v else v + 1, v + 1, v - 1 if v > 1 else v + 2, yol // hiz], ["Sabit yolda hız ile süre ters orantılıdır.", f"Yol $= {hiz} \\cdot {yol // hiz} = {yol}$ km; süre $\\frac{{{yol}}}{{{hiz2}}} = {v}$ saat."], f"{v} saat", bicim=lambda t: m(sayi(t)) + " saat")
    if f == 5:
        k = r.choice([12, 18, 24, 36, 48, 60, 72])
        dogrular = [(d, k // d) for d in range(1, k + 1) if k % d == 0]
        v = len(dogrular)
        return Soru(f"$x$ ve $y$ pozitif tam sayılar olmak üzere $x \\cdot y = {k}$ eşitliğini sağlayan kaç $(x, y)$ sıralı ikilisi vardır?", v,
                    [v // 2, v + 2, v - 1, k // 2], [f"${k}$ sayısının her pozitif böleni $x$ için bir $y$ belirlenir.", f"Pozitif bölen sayısı ${v}$."], f"${v}$")
    if f == 6:
        k = r.randint(2, 12)
        x = r.randint(1, 10)
        v = F(k, x)
        return Soru(f"$f(x) = \\frac{{{k}}}{{x}}$ fonksiyonunda $x$ değeri ${x}$'den ${2 * x}$'e çıkarılırsa $f(x)$ değeri kaç azalır?".replace(f"${x}$'den", f"${x}$ değerinden").replace(f"${2 * x}$'e", f"${2 * x}$ değerine"),
                    F(k, 2 * x), [v, F(k, 4 * x), F(k, x) * 2, F(k, 2 * x) + 1], [f"$f({x}) = {sayi(v)}$, $f({2 * x}) = {sayi(F(k, 2 * x))}$.", f"Azalma: ${sayi(v - F(k, 2 * x))}$."], f"${sayi(F(k, 2 * x))}$")
    if f == 7:
        a, b = r.randint(-5, 5), r.randint(1, 9)
        c = r.randint(1, 6)
        x = r.randint(-8, 8)
        kontrol(x + c != 0)
        sol = F(a * x + b, x + c)
        return Soru(f"$f(x) = \\frac{{{dogrusal(a, b) if a else b}}}{{x + {c}}}$ olduğuna göre $f({x})$ kaçtır?", sol,
                    [F(a * x - b, x + c) if x + c and F(a * x - b, x + c) != sol else sol + 1, sol + 1, -sol if sol else 2, F(a * x + b, x - c) if x != c and F(a * x + b, x - c) != sol else sol - 1],
                    [f"$f({x}) = \\frac{{{a * x + b}}}{{{x + c}}} = {sayi(sol)}$."], f"${sayi(sol)}$")
    if f == 8:
        isci = r.randint(4, 12)
        gun = r.randint(6, 30)
        kontrol((isci * gun) % (isci + r.randint(1, 1)) == 0 or True)
        yeni = r.choice([d for d in range(2, 30) if (isci * gun) % d == 0 and d != isci] or [0])
        kontrol(yeni > 0)
        v = isci * gun // yeni
        return Soru(f"$y$ (gün sayısı), $x$ (işçi sayısı) ile ters orantılıdır ve $y = \\frac{{k}}{{x}}$ modeliyle ifade edilir. {isci} işçi işi {gun} günde bitirdiğine göre {yeni} işçi kaç günde bitirir?", v,
                    [F(yeni * gun, isci) if F(yeni * gun, isci).denominator == 1 and F(yeni * gun, isci) != v else v + 2, v + 1, v - 1, gun], [f"$k = {isci} \\cdot {gun} = {isci * gun}$.", f"$y = \\frac{{{isci * gun}}}{{{yeni}}} = {v}$."], f"${v}$")
    if f in (9, 10, 11):
        k = r.choice([1, 2, 3, 4, 6, -2, -4, 8])
        a = r.randint(-2, 2)
        b = r.randint(-2, 2)
        egri = f"{k}/(x-({a}))+({b})"
        x1 = r.choice([x for x in range(-6, 7) if x != a and abs(F(k, x - a)) <= 6 and F(k, x - a).denominator == 1])
        y1 = F(k, x1 - a) + b
        sek = ("fonksiyon", dict(egriler=[egri, (f"0*x+({b})", "--", None)], xlim=(-7, 7), ylim=(-7, 7), noktalar=[(x1, float(y1), f"({x1}, {sayi(y1)})")],
                                  xtik=list(range(-6, 7)), ytik=list(range(-6, 7))))
        ver = f"Asimptotlar $x = {a}$, $y = {b}$; grafik $({x1}, {sayi(y1)})$ noktasından geçiyor."
        if f == 9:
            v = a + b
            return Soru(f"Şekilde $f(x) = \\frac{{k}}{{x - a}} + b$ fonksiyonunun grafiği ve asimptotları verilmiştir (düşey asimptot $x = {a}$). Buna göre $a + b$ kaçtır?", v,
                        [a - b, b - a, v + 1, k], [f"Düşey asimptot $x = {a}$ → $a = {a}$; yatay asimptot $y = {b}$ → $b = {b}$.", f"$a + b = {v}$."], f"${v}$", sekil=sek, verilenler=ver)
        if f == 10:
            v = k
            return Soru(f"Şekilde $f(x) = \\frac{{k}}{{x - a}} + b$ fonksiyonunun grafiği verilmiştir. Asimptotlar $x = {a}$ ve $y = {b}$ olduğuna göre $k$ kaçtır?", v,
                        [-k, k + 1, k * 2, a + b if a + b != k else k - 1], [f"İşaretli nokta: $f({x1}) = {sayi(y1)}$.", f"$\\frac{{k}}{{{x1} - {isaretli(a)}}} + {isaretli(b)} = {sayi(y1)} \\Rightarrow k = {k}$."], f"${k}$", sekil=sek, verilenler=ver)
        x2 = r.choice([x for x in range(-8, 9) if x != a and x != x1 and F(k, x - a).denominator <= 4])
        v = F(k, x2 - a) + b
        return Soru(f"Şekilde $f(x) = \\frac{{k}}{{x - a}} + b$ fonksiyonunun grafiği verilmiştir. Asimptotlar $x = {a}$ ve $y = {b}$ olduğuna göre $f({x2})$ kaçtır?", v,
                    [v + 1, v - 1, -v if v else 2, F(k, x2 + a) + b if x2 + a and F(k, x2 + a) + b != v else v + 2], [f"Noktadan $k = {k}$ bulunur.", f"$f({x2}) = \\frac{{{k}}}{{{x2 - a}}} + {isaretli(b)} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=ver)
    raise Tekrar()


@K.aile(kod="1.1", sinif=12, unite=U12L, formlar=13, sekil=(10, 11, 12), kazanim="Üstel fonksiyon")
def ustel(r, f):
    a = r.choice([2, 3, 4, 5])
    if f == 0:
        x = r.randint(-3, 4)
        b = r.randint(-5, 5)
        v = F(a) ** x + b
        return Soru(f"$f(x) = {a}^{{x}} {'+' if b >= 0 else '-'} {abs(b)}$ olduğuna göre $f({x})$ kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"), v,
                    [F(a) ** (x + 1) + b, v + 1, a * x + b, F(a) ** -x + b if F(a) ** -x + b != v else v - 1], [f"${a}^{{{x}}} = {sayi(F(a) ** x)}$.", f"$f({x}) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 1:
        N0 = r.choice([100, 200, 500, 1000, 2000, 5000])
        t = r.randint(2, 6)
        T = r.choice([1, 2, 3, 4, 5])
        v = N0 * 2 ** t
        return Soru(f"Bir bakteri popülasyonu her {T} saatte bir ikiye katlanmaktadır. Başlangıçta {N0} bakteri varsa {t * T} saat sonra kaç bakteri olur?", v,
                    [N0 * 2 * t, v // 2, v * 2, N0 * t * T], [f"$N(t) = {N0} \\cdot 2^{{t/{T}}}$.", f"$t = {t * T}$ için $2^{{{t}}} = {2 ** t}$; $N = {v}$."], f"${v}$")
    if f == 2:
        b = r.choice([2, 3])
        x = r.randint(1, 5)
        k1 = r.randint(1, 3)
        v_ = b ** (x + k1) + b ** x
        return Soru(f"${b}^{{x + {k1}}} + {b}^{{x}} = {v_}$ olduğuna göre $x$ kaçtır?", x, [x + 1, x - 1, x + k1, 2 * x],
                    [f"${b}^{{x}}$ parantezine al: ${b}^{{x}}({b ** k1} + 1) = {v_}$.", f"${b}^{{x}} = {b ** x} \\Rightarrow x = {x}$."], f"$x = {x}$")
    if f == 3:
        x = r.randint(1, 6)
        b = r.choice([2, 3])
        v = F(b) ** (2 * x) - 2 * F(b) ** x
        return Soru(f"${b}^{{x}} = {b ** x}$ olduğuna göre ${b}^{{2x}} - 2 \\cdot {b}^{{x}}$ kaçtır?", v, [F(b ** x) ** 2, v + 2 * b ** x, b ** (2 * x), v + 1],
                    [f"${b}^{{2x}} = ({b}^{{x}})^{{2}} = {b ** (2 * x)}$.", f"${b ** (2 * x)} - {2 * b ** x} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        para = r.choice([1000, 2000, 5000, 10000])
        oran = r.choice([10, 20, 50])
        yil = r.randint(2, 3)
        v = F(para) * F(100 + oran, 100) ** yil
        kontrol(v.denominator == 1)
        return Soru(f"{para} TL, yıllık %{oran} bileşik faizle {yil} yıl bankada tutuluyor. Yıl sonunda hesapta kaç TL olur?", v,
                    [para + para * oran * yil // 100, v - 100, v + 100, para * (100 + oran * yil) // 100 + 1], [f"Bileşik faiz: $A = {para} \\cdot (1 + \\frac{{{oran}}}{{100}})^{{{yil}}}$.", f"$A = {sayi(v)}$ TL."], f"{sayi(v)} TL",
                    bicim=lambda t: m(sayi(t)) + " TL")
    if f == 5:
        b = r.choice([2, 3, 5])
        p, q = r.randint(1, 4), r.randint(1, 4)
        x = F(q, p)
        return Soru(f"${b}^{{{p}x}} = {b}^{{{q}}}$ olduğuna göre $x$ kaçtır?", x, [F(p, q), x + 1, F(q), F(p)], [f"Tabanlar eşit: ${p}x = {q}$.", f"$x = {sayi(x)}$."], f"$x = {sayi(x)}$")
    if f == 6:
        p_, q_ = r.sample(range(1, 10), 2)
        b = F(p_, q_)
        artan = b > 1
        dogru = "Artandır" if artan else "Azalandır"
        return Soru(f"$f(x) = \\left({sayi(F(b))}\\right)^{{x}}$ fonksiyonu için aşağıdakilerden hangisi doğrudur?",
                    cozum=[f"Taban ${sayi(F(b))}$, {'1’den büyük' if artan else '0 ile 1 arasında'}.", f"Üstel fonksiyon {'artan' if artan else 'azalan'}dır."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru, "Azalandır" if artan else "Artandır", "Sabit fonksiyondur", "Grafiği $(0, 0)$ noktasından geçer", "Negatif değerler alabilir"], bicim=lambda t: t, sirali=False)
    if f == 7:
        yari = r.randint(2, 10)
        n = r.randint(2, 5)
        m0 = r.choice([80, 160, 320, 640, 1280])
        v = F(m0, 2 ** n)
        return Soru(f"Yarı ömrü {yari} yıl olan radyoaktif bir maddeden {m0} gram vardır. {n * yari} yıl sonra kaç gram madde kalır?", v,
                    [F(m0, 2 * n), v * 2, F(v, 2), m0 - n * yari], [f"{n * yari} yıl $= {n}$ yarı ömür.", f"Kalan: ${m0} \\cdot \\left(\\frac{{1}}{{2}}\\right)^{{{n}}} = {sayi(v)}$ g."], f"${sayi(v)}$ g", bicim=lambda t: m(sayi(t)) + " g")
    if f == 8:
        b = r.choice([2, 3])
        x = r.randint(1, 4)
        S = [t for t in range(-10, 20) if b ** t > b ** x and b ** t <= b ** (x + 4)]
        v = len(S)
        return Soru(f"${b ** x} < {b}^{{t}} \\le {b ** (x + 4)}$ eşitsizliğini sağlayan kaç $t$ tam sayısı vardır?", v, [v + 1, v - 1, 4 * b, x + 4],
                    [f"${b}^{{{x}}} < {b}^{{t}} \\le {b}^{{{x + 4}}}$; taban 1'den büyük olduğundan ${x} < t \\le {x + 4}$.", f"Tam sayılar: ${', '.join(map(str, S))}$."], f"${v}$")
    if f == 9:
        b = r.choice([2, 3, 4])
        x = r.randint(-3, 3)
        v = F(b) ** x * F(b) ** (-2 * x)
        return Soru(f"$f(x) = {b}^{{x}}$ olduğuna göre $\\frac{{f({x})}}{{f({2 * x})}}$ kaçtır?", v, [F(b) ** x, F(b) ** (-x) * b, v * b, 1 / v if v != 1 else 2],
                    [f"$\\frac{{{b}^{{{x}}}}}{{{b}^{{{2 * x}}}}} = {b}^{{{-x}}} = {sayi(v)}$."], f"${sayi(v)}$")
    # şekilli: üstel grafik
    b = r.choice([2, 3])
    c = r.randint(-2, 2)
    sek = ("fonksiyon", dict(egriler=[f"{b}**x+({c})"], xlim=(-4, 3), ylim=(-3, 10), noktalar=[(0, 1 + c, f"(0, {1 + c})"), (1, b + c, f"(1, {b + c})")], xtik=list(range(-4, 4)), ytik=list(range(-3, 11))))
    ver = f"Grafik $(0, {1 + c})$ ve $(1, {b + c})$ noktalarından geçiyor."
    if f == 10:
        v = c
        return Soru("Şekilde $f(x) = a^{x} + c$ fonksiyonunun grafiği verilmiştir. Buna göre $c$ kaçtır?", v, [c + 1, -c if c else 2, b, 1 + c if 1 + c != c else c - 1],
                    [f"$f(0) = a^{{0}} + c = 1 + c = {1 + c}$.", f"$c = {c}$."], f"${c}$", sekil=sek, verilenler=ver)
    if f == 11:
        v = b
        return Soru("Şekilde $f(x) = a^{x} + c$ fonksiyonunun grafiği verilmiştir. Buna göre $a$ kaçtır?", v, [b + 1, b - 1, b + c if b + c != b else b + 2, 2 * b],
                    [f"$f(0) = 1 + c = {1 + c} \\Rightarrow c = {c}$.", f"$f(1) = a + {isaretli(c)} = {b + c} \\Rightarrow a = {b}$."], f"${b}$", sekil=sek, verilenler=ver)
    x0 = 2
    v = b ** x0 + c
    return Soru(f"Şekilde $f(x) = a^{{x}} + c$ fonksiyonunun grafiği verilmiştir. Buna göre $f({x0})$ kaçtır?", v, [v + 1, v - b, b * x0 + c, v + b],
                [f"Grafikteki noktalardan $c = {c}$ ve $a = {b}$.", f"$f({x0}) = {b}^{{{x0}}} {'+' if c >= 0 else '-'} {abs(c)} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)


@K.aile(kod="1.2", sinif=12, unite=U12L, formlar=20, sekil=(18, 19), kazanim="Logaritma fonksiyonu ve özellikleri")
def logaritma(r, f):
    b = r.choice([2, 3, 5, 10])
    if f == 0:
        e = r.randint(-2, 5)
        x = F(b) ** e
        return Soru(f"$\\log_{{{b}}} {sayi(x)}$ ifadesinin değeri kaçtır?".replace("\\log_{10}", "\\log"), e, [e + 1, e - 1, -e if e else 2, e * 2 if e * 2 != e else e + 2],
                    [f"${b}^{{{e}}} = {sayi(x)}$ olduğundan $\\log_{{{b}}} {sayi(x)} = {e}$."], f"${e}$")
    if f == 1:
        a, c = r.randint(2, 30), r.randint(2, 30)
        kontrol(math.log(a * c, b).is_integer() and a * c > 1)
        v = int(round(math.log(a * c, b)))
        return Soru(f"$\\log_{{{b}}} {a} + \\log_{{{b}}} {c}$ işleminin sonucu kaçtır?".replace("\\log_{10}", "\\log"), v, [v + 1, v - 1, a + c, v * 2],
                    [f"$\\log_{{a}} x + \\log_{{a}} y = \\log_{{a}} (xy)$.", f"$\\log_{{{b}}} {a * c} = {v}$."], f"${v}$")
    if f == 2:
        e1 = r.randint(2, 5)
        a = b ** e1 * r.randint(2, 5)
        c = a // b ** e1
        kontrol(a % c == 0)
        v = e1
        return Soru(f"$\\log_{{{b}}} {a} - \\log_{{{b}}} {c}$ işleminin sonucu kaçtır?".replace("\\log_{10}", "\\log"), v, [v + 1, v - 1, a - c, F(a, c)],
                    [f"$\\log_{{a}} x - \\log_{{a}} y = \\log_{{a}} \\frac{{x}}{{y}}$.", f"$\\log_{{{b}}} {a // c} = {v}$."], f"${v}$")
    if f == 3:
        e = r.randint(2, 6)
        k = r.randint(2, 5)
        v = e * k
        return Soru(f"$\\log_{{{b}}} \\left({b}^{{{e}}}\\right)^{{{k}}}$ ifadesinin değeri kaçtır?".replace("\\log_{10}", "\\log"), v, [e + k, e, k, v + 1],
                    ["$\\log_{a} a^{n} = n$ ve kuvvet kuralı.", f"$({b}^{{{e}}})^{{{k}}} = {b}^{{{v}}}$; değer ${v}$."], f"${v}$")
    if f == 4:
        p, q = r.choice([(2, 8), (2, 16), (3, 9), (3, 27), (4, 64), (5, 25), (9, 27), (4, 8), (8, 4), (27, 9), (25, 125), (16, 8), (8, 32)])
        v = F(round(math.log(q, 2 if p in (2, 4, 8, 16) else (3 if p in (3, 9, 27) else 5))), round(math.log(p, 2 if p in (2, 4, 8, 16) else (3 if p in (3, 9, 27) else 5))))
        return Soru(f"$\\log_{{{p}}} {q}$ ifadesinin değeri kaçtır?", v, [1 / v, v + 1, F(q, p), v - F(1, 2)],
                    ["Ortak tabana çevir: $\\log_{a^{m}} b^{n} = \\frac{n}{m}\\log_{a} b$.", f"Sonuç: ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        x = r.randint(2, 20)
        k = r.randint(1, 3)
        sag = x - k
        kontrol(sag > 0 and math.log(sag, b).is_integer() if False else True)
        e = r.randint(1, 3)
        x = b ** e + k
        return Soru(f"$\\log_{{{b}}} (x - {k}) = {e}$ denkleminin çözümü kaçtır?".replace("\\log_{10}", "\\log"), x, [b ** e, x + 1, b * e + k, x - 2 * k],
                    [f"$x - {k} = {b}^{{{e}}} = {b ** e}$.", f"$x = {x}$."], f"$x = {x}$")
    if f == 6:
        e = r.randint(1, 3)
        k = r.randint(1, 6)
        S = [x for x in range(-50, 2000) if x - k > 0 and (x - k) < b ** e]
        v = len(S)
        kontrol(v < 200)
        return Soru(f"$\\log_{{{b}}} (x - {k}) < {e}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?".replace("\\log_{10}", "\\log"), v,
                    [v + 1, v - 1, b ** e, b ** e + k], [f"Tanım için $x - {k} > 0$; taban 1'den büyük olduğundan $x - {k} < {b ** e}$.", f"${k} < x < {b ** e + k}$; ${v}$ tam sayı."], f"${v}$")
    if f == 7:
        L2 = F(301, 1000)
        n = r.randint(10, 80)
        v = math.floor(n * 0.30103) + 1
        return Soru(f"$\\log 2 \\approx 0{{,}}301$ olduğuna göre $2^{{{n}}}$ sayısı kaç basamaklıdır?", v, [v - 1, v + 1, n, n // 3],
                    [f"$\\log 2^{{{n}}} = {n} \\cdot 0{{,}}301 \\approx {sayi(round(n * 0.301, 3), 3)}$.", f"Basamak sayısı $= \\lfloor \\log x \\rfloor + 1 = {v}$.".replace("\\lfloor", "").replace("\\rfloor", "")],
                    f"${v}$")
    if f == 8:
        a2 = r.choice([x for x in range(1, 9)])
        c2 = r.randint(1, 9)
        S = [x for x in range(-30, 30) if a2 - x > 0 and x + c2 > 0]
        v = len(S)
        return Soru(f"$f(x) = \\log (({a2} - x)(x + {c2}))$ fonksiyonunun en geniş tanım kümesinde kaç tam sayı vardır?".replace("((", "(").replace("))", ")") if False else
                    f"$f(x) = \\log ({a2} - x) + \\log (x + {c2})$ fonksiyonunun en geniş tanım kümesinde kaç tam sayı vardır?", v,
                    [v + 1, v - 1, a2 + c2 + 1, a2 + c2], ["Logaritmanın içi pozitif olmalı.", f"$-{c2} < x < {a2}$; ${v}$ tam sayı."], f"${v}$")
    if f == 9:
        e = r.randint(1, 4)
        v = b ** e
        return Soru(f"$\\log_{{{b}}} x = {e}$ olduğuna göre $x$ kaçtır?".replace("\\log_{10}", "\\log"), v, [b * e, e ** b, v + 1, v * b], ["$\\log_{a} x = n \\Leftrightarrow x = a^{n}$.", f"$x = {b}^{{{e}}} = {v}$."], f"${v}$", zorluk=1)
    if f == 10:
        k = r.randint(2, 9)
        v = k
        return Soru(f"${b}^{{\\log_{{{b}}} {k}}}$ ifadesinin değeri kaçtır?".replace("\\log_{10}", "\\log"), v, [b, k * b, b ** k, 1], ["$a^{\\log_{a} x} = x$.", f"Değer: ${k}$."], f"${v}$")
    if f == 11:
        x = r.randint(2, 6)
        y = r.randint(2, 6)
        p, q = r.randint(1, 3), r.randint(1, 3)
        # log a = x, log b = y → log(a^p b^q) = px + qy
        v = p * x + q * y
        return Soru(f"$\\log a = {x}$ ve $\\log b = {y}$ olduğuna göre $\\log (a^{{{p}}} b^{{{q}}})$ kaçtır?", v, [x * y, p + q, v + 1, (x + y) * (p + q) if (x + y) * (p + q) != v else v - 1],
                    [f"$\\log (a^{{{p}}} b^{{{q}}}) = {p}\\log a + {q}\\log b$.", f"$= {p} \\cdot {x} + {q} \\cdot {y} = {v}$."], f"${v}$")
    if f == 12:
        x = r.randint(2, 9)
        v = F(1, 1)
        a2, c2 = r.sample([2, 3, 5, 7], 2)
        return Soru(f"$\\log_{{{a2}}} {c2} \\cdot \\log_{{{c2}}} {a2}$ çarpımı kaçtır?", 1, [0, 2, a2 * c2, F(a2, c2)], ["$\\log_{a} b \\cdot \\log_{b} a = 1$.", "Sonuç: $1$."], "$1$")
    if f == 13:
        e1, e2 = r.randint(1, 4), r.randint(1, 4)
        x = b ** e1
        y = b ** e2
        v = e1 * e2
        return Soru(f"$\\log_{{{b}}} {x} \\cdot \\log_{{{b}}} {y}$ çarpımı kaçtır?".replace("\\log_{10}", "\\log"), v, [e1 + e2, v + 1, x * y, e1 * e2 * b if e1 * e2 * b != v else v + 2],
                    [f"$\\log_{{{b}}} {x} = {e1}$, $\\log_{{{b}}} {y} = {e2}$.", f"Çarpım ${v}$."], f"${v}$")
    if f == 14:
        x = r.randint(2, 9)
        n_ = r.randint(2, 5)
        v = n_ * x
        return Soru(f"$\\ln x = {x}$ olduğuna göre $\\ln x^{{{n_}}}$ kaçtır?", v, [x ** n_, x + n_, x, v + 1], [f"$\\ln x^{{{n_}}} = {n_} \\ln x$.", f"${n_} \\cdot {x} = {v}$."], f"${v}$")
    if f == 15:
        x1 = r.randint(1, 4)
        x2 = r.randint(1, 4)
        # log_b(x) + log_b(x+k) = e  → x(x+k) = b^e
        bb = r.choice([2, 3])
        x = r.randint(1, 8)
        k = r.randint(1, 8)
        val = x * (x + k)
        kontrol(math.log(val, bb).is_integer())
        e = round(math.log(val, bb))
        return Soru(f"$\\log_{{{bb}}} x + \\log_{{{bb}}} (x + {k}) = {e}$ denkleminin çözümü kaçtır?", x, [x + k, x + 1, -x - k, bb ** e],
                    [f"$\\log_{{{bb}}} [x(x + {k})] = {e} \\Rightarrow x^{{2}} + {k}x = {val}$.", f"Kökler ${x}$ ve ${-x - k}$; tanım gereği $x > 0$: $x = {x}$."], f"$x = {x}$")
    if f == 16:
        v = r.randint(2, 6)
        tab = r.choice([2, 3])
        return Soru(f"$f(x) = {tab}^{{x}}$ fonksiyonunun ters fonksiyonu için $f^{{-1}}({tab ** v})$ kaçtır?", v, [tab ** v, v + 1, tab * v, v - 1],
                    [f"$f^{{-1}}(x) = \\log_{{{tab}}} x$.", f"$\\log_{{{tab}}} {tab ** v} = {v}$."], f"${v}$")
    if f == 17:
        a2 = r.choice([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15, 20])
        lo = math.floor(math.log(a2, 2))
        kontrol(2 ** lo != a2)
        return Soru(f"$n < \\log_{{2}} {a2} < n + 1$ olduğuna göre $n$ tam sayısı kaçtır?", lo, [lo + 1, lo - 1, a2 // 2, lo + 2],
                    [f"$2^{{{lo}}} = {2 ** lo} < {a2} < {2 ** (lo + 1)} = 2^{{{lo + 1}}}$.", f"Bu yüzden ${lo} < \\log_{{2}} {a2} < {lo + 1}$."], f"${lo}$")
    # şekilli
    k = r.randint(-2, 2)
    tab = r.choice([2, 3])
    sek = ("fonksiyon", dict(egriler=[f"np.log(x)/np.log({tab})+({k})"], xlim=(-1, 10), ylim=(-4, 4), noktalar=[(1, k, f"(1, {k})"), (tab, k + 1, f"({tab}, {k + 1})")],
                              xtik=list(range(0, 11)), ytik=list(range(-4, 5))))
    ver = f"Grafik $(1, {k})$ ve $({tab}, {k + 1})$ noktalarından geçiyor."
    if f == 18:
        v = k
        return Soru("Şekilde $f(x) = \\log_{a} x + c$ fonksiyonunun grafiği verilmiştir. Buna göre $c$ kaçtır?", v, [k + 1, -k if k else 2, tab, k - 1],
                    [f"$f(1) = \\log_{{a}} 1 + c = c = {k}$."], f"${k}$", sekil=sek, verilenler=ver)
    x0 = tab ** 2
    v = 2 + k
    return Soru(f"Şekilde $f(x) = \\log_{{a}} x + c$ fonksiyonunun grafiği verilmiştir. Buna göre $f({x0})$ kaçtır?", v, [v + 1, v - 1, x0 + k, 2 * k if 2 * k != v else v + 2],
                [f"$c = {k}$ ve $a = {tab}$ (grafikteki noktalardan).", f"$f({x0}) = \\log_{{{tab}}} {x0} + {isaretli(k)} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)


@K.aile(kod="2.1", sinif=12, unite=U12D, formlar=20, kazanim="Gerçek sayı dizileri: aritmetik ve geometrik diziler")
def diziler(r, f):
    a1 = r.randint(-10, 20)
    d = r.choice([x for x in range(-6, 8) if x])
    if f == 0:
        n = r.randint(5, 40)
        v = a1 + (n - 1) * d
        return Soru(f"İlk terimi ${a1}$, ortak farkı ${d}$ olan aritmetik dizinin {n}. terimi kaçtır?", v, [a1 + n * d, v - d * 2, a1 * n, v + 1],
                    ["$a_n = a_1 + (n - 1)d$.", f"$a_{{{n}}} = {a1} + {n - 1} \\cdot {isaretli(d)} = {v}$."], f"${v}$")
    if f == 1:
        p, q = sorted(r.sample(range(2, 15), 2))
        n = r.randint(q + 1, 30)
        ap, aq = a1 + (p - 1) * d, a1 + (q - 1) * d
        v = a1 + (n - 1) * d
        return Soru(f"Bir aritmetik dizide $a_{{{p}}} = {ap}$ ve $a_{{{q}}} = {aq}$ olduğuna göre $a_{{{n}}}$ kaçtır?", v, [v + d, v - d, ap + aq, v + 1],
                    [f"Ortak fark: $d = \\frac{{{aq} - {isaretli(ap)}}}{{{q - p}}} = {d}$.", f"$a_{{{n}}} = a_{{{q}}} + {n - q}d = {v}$."], f"${v}$")
    if f == 2:
        n = r.randint(5, 30)
        an = a1 + (n - 1) * d
        v = (a1 + an) * n // 2
        kontrol((a1 + an) * n % 2 == 0)
        return Soru(f"İlk terimi ${a1}$, ortak farkı ${d}$ olan aritmetik dizinin ilk {n} teriminin toplamı kaçtır?", v, [v + an, (a1 + an) * (n - 1) // 2, v - a1 if a1 else v + 1, an * n],
                    [f"$a_{{{n}}} = {an}$.", f"$S_{{{n}}} = \\frac{{n(a_1 + a_n)}}{{2}} = \\frac{{{n}({a1} + {isaretli(an)})}}{{2}} = {v}$."], f"${v}$")
    q = r.choice([2, 3, -2, F(1, 2), -3])
    g1 = r.choice([1, 2, 3, 4, 5, 8, 16])
    if f == 3:
        n = r.randint(3, 8)
        v = g1 * F(q) ** (n - 1)
        return Soru(f"İlk terimi ${g1}$, ortak çarpanı ${sayi(F(q))}$ olan geometrik dizinin {n}. terimi kaçtır?", v, [g1 * F(q) ** n, v * 2, g1 * F(q) * (n - 1), -v if v else 1],
                    ["$a_n = a_1 \\cdot r^{n-1}$.", f"$a_{{{n}}} = {g1} \\cdot ({sayi(F(q))})^{{{n - 1}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        qq = r.choice([2, 3])
        n = r.randint(3, 8)
        v = g1 * (qq ** n - 1) // (qq - 1)
        return Soru(f"İlk terimi ${g1}$, ortak çarpanı ${qq}$ olan geometrik dizinin ilk {n} teriminin toplamı kaçtır?", v, [g1 * qq ** (n - 1), v + g1, g1 * qq ** n, v - 1],
                    ["$S_n = a_1 \\cdot \\frac{r^{n} - 1}{r - 1}$.", f"$S_{{{n}}} = {g1} \\cdot \\frac{{{qq}^{{{n}}} - 1}}{{{qq - 1}}} = {v}$."], f"${v}$")
    if f == 5:
        qq = r.choice([F(1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(-1, 2)])
        v = g1 / (1 - qq)
        return Soru(f"İlk terimi ${g1}$ ve ortak çarpanı ${sayi(qq)}$ olan sonsuz geometrik serinin toplamı kaçtır?", v, [g1 / (1 + qq), v * 2, v + 1, g1 * qq],
                    ["$|r| < 1$ için $S = \\frac{a_1}{1 - r}$.", f"$\\frac{{{g1}}}{{1 - ({sayi(qq)})}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 6:
        n = r.randint(3, 10)
        k_ = r.randint(1, 4)
        c = r.randint(-3, 5)
        v = sum(k_ * i + c for i in range(1, n + 1))
        return Soru(f"$\\sum_{{i=1}}^{{{n}}} ({k_ if k_ > 1 else ''}i {'+' if c >= 0 else '-'} {abs(c)})$ toplamının değeri kaçtır?".replace(" + 0)", ")").replace(" - 0)", ")"), v,
                    [v + n, v - c * n if c else v + 1, k_ * n + c, v + k_], [f"$\\sum (ai + b) = a\\sum i + nb$.", f"${k_} \\cdot \\frac{{{n} \\cdot {n + 1}}}{{2}} {'+' if c >= 0 else '-'} {n} \\cdot {abs(c)} = {v}$."], f"${v}$")
    if f == 7:
        x, y = r.randint(-10, 30), r.randint(-10, 30)
        kontrol((x + y) % 2 == 0 and x != y)
        v = (x + y) // 2
        return Soru(f"${x}, a, {y}$ sayıları bu sırayla bir aritmetik dizinin ardışık üç terimidir. Buna göre $a$ kaçtır?", v, [x + y, v + 1, abs(y - x) // 2 if abs(y - x) // 2 != v else v + 2, v - 1],
                    ["Aritmetik dizide ortadaki terim, komşu terimlerin aritmetik ortalamasıdır.", f"$a = \\frac{{{x} + {isaretli(y)}}}{{2}} = {v}$."], f"${v}$")
    if f == 8:
        x = r.choice([1, 2, 3, 4])
        k_ = r.choice([2, 3, 4])
        y = x * k_ * k_
        v = x * k_
        return Soru(f"${x}, a, {y}$ sayıları bu sırayla pozitif terimli bir geometrik dizinin ardışık üç terimidir. Buna göre $a$ kaçtır?", v, [F(x + y, 2), v + 1, v * 2, y // 2 if y // 2 != v else v - 1],
                    ["Geometrik dizide ortadaki terimin karesi, komşu terimlerin çarpımına eşittir.", f"$a^{{2}} = {x} \\cdot {y} = {x * y} \\Rightarrow a = {v}$."], f"${v}$")
    if f == 9:
        p, s, c = r.randint(1, 3), r.randint(-3, 3), r.randint(-5, 5)
        n = r.randint(2, 9)
        v = p * n * n + s * n + c
        return Soru(f"Genel terimi $a_n = {polinom([p, s, c], 'n')}$ olan dizinin {n}. terimi kaçtır?", v, [v + p, p * n + s + c, v - n, v + 1],
                    [f"$a_{{{n}}} = {p} \\cdot {n * n} + {isaretli(s)} \\cdot {n} + {isaretli(c)} = {v}$."], f"${v}$", zorluk=1)
    if f == 10:
        a0 = r.randint(1, 5)
        k_ = r.randint(2, 3)
        c = r.randint(-3, 3)
        seq = [a0]
        for _ in range(4):
            seq.append(k_ * seq[-1] + c)
        return Soru(f"$a_1 = {a0}$ ve $a_{{n+1}} = {k_}a_n {'+' if c >= 0 else '-'} {abs(c)}$ biçiminde tanımlanan dizinin 5. terimi kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"), seq[4],
                    [seq[3], seq[4] + c if c else seq[4] + 1, k_ * seq[4] + c, seq[4] - 1], [f"Terimler: ${', '.join(map(str, seq[:5]))}$."], f"${seq[4]}$")
    if f == 11:
        ilk = r.randint(5, 30)
        art = r.randint(2, 10)
        gun = r.randint(5, 20)
        top = gun * (2 * ilk + (gun - 1) * art) // 2
        kontrol((gun * (2 * ilk + (gun - 1) * art)) % 2 == 0)
        return Soru(f"Bir öğrenci ilk gün {ilk} soru çözüyor ve her gün bir önceki günden {art} fazla soru çözüyor. {gun} günde toplam kaç soru çözer?", top,
                    [ilk + (gun - 1) * art, top + art, gun * ilk, top - ilk], [f"Aritmetik dizi: $a_1 = {ilk}$, $d = {art}$, $n = {gun}$.", f"$S = \\frac{{{gun}}}{{2}}(2 \\cdot {ilk} + {gun - 1} \\cdot {art}) = {top}$."], f"${top}$")
    if f == 12:
        n = r.randint(4, 20)
        v = n * (n + 1) * (2 * n + 1) // 6
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} k^{{2}}$ toplamı kaçtır?", v, [n * (n + 1) // 2, v + n * n, (n * (n + 1) // 2) ** 2, v - n],
                    ["$\\sum_{k=1}^{n} k^{2} = \\frac{n(n+1)(2n+1)}{6}$.", f"$\\frac{{{n} \\cdot {n + 1} \\cdot {2 * n + 1}}}{{6}} = {v}$."], f"${v}$")
    if f == 13:
        a = r.randint(2, 9)
        S1 = r.randint(10, 40)
        n = r.randint(5, 15)
        v = S1 + n * a
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} a_k = {S1}$ olduğuna göre $\\sum_{{k=1}}^{{{n}}} (a_k + {a})$ kaçtır?", v, [S1 + a, S1 * a, v + a, v - n],
                    ["$\\sum (a_k + c) = \\sum a_k + nc$.", f"${S1} + {n} \\cdot {a} = {v}$."], f"${v}$")
    if f == 14:
        q_ = r.randint(2, 9)
        p_ = r.randint(1, q_ - 1)
        x = F(p_, q_)
        v = x / (1 - x)
        return Soru(f"$\\sum_{{n=1}}^{{\\infty}} \\left({sayi(x)}\\right)^{{n}}$ serisinin toplamı kaçtır?", v, [1 / (1 - x), x, v + 1, 2 * v],
                    [f"İlk terim ${sayi(x)}$, ortak çarpan ${sayi(x)}$.", f"$S = \\frac{{{sayi(x)}}}{{1 - {sayi(x)}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 15:
        g = r.randint(2, 4)
        k_ = r.randint(2, 6)
        v = F(g) ** k_
        return Soru(f"Pozitif terimli bir geometrik dizide $a_{{{k_ + 2}}} = {g ** (k_ + 1)}$ ve $a_2 = {g}$ olduğuna göre ortak çarpan kaçtır?", g, [g + 1, g * 2, F(g, 2), k_],
                    [f"$\\frac{{a_{{{k_ + 2}}}}}{{a_2}} = r^{{{k_}}} = {g ** k_}$.", f"$r = {g}$."], f"${g}$")
    if f == 16:
        n = r.randint(3, 8)
        a = r.randint(1, 5)
        dd = r.randint(1, 4)
        terim = [a + i * dd for i in range(n)]
        v = sum(terim) / n
        return Soru(f"Bir aritmetik dizinin ilk {n} teriminin aritmetik ortalaması, ilk ve son terimin ortalamasına eşittir. İlk terim ${a}$, son terim ${terim[-1]}$ ise ilk {n} terimin toplamı kaçtır?", sum(terim),
                    [sum(terim) + dd, a * n, terim[-1] * n, sum(terim) - a], [f"Toplam = terim sayısı × (ilk + son)/2.", f"${n} \\cdot \\frac{{{a} + {terim[-1]}}}{{2}} = {sum(terim)}$."], f"${sum(terim)}$")
    if f == 17:
        a = r.randint(2, 6)
        n = r.randint(4, 12)
        v = F(a) ** n
        kontrol(v < 10 ** 7)
        return Soru(f"Her terimi bir öncekinin ${a}$ katı olan bir geometrik dizide $a_1 = 1$'dir. $a_{{{n + 1}}}$ kaçtır?".replace("$a_1 = 1$'dir", "$a_1 = 1$ verilmiştir"), v, [a * n, v / a, v * a, n ** a],
                    [f"Geometrik dizi: $a_{{{n + 1}}} = 1 \\cdot {a}^{{{n}}}$.", f"${a}^{{{n}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 18:
        p = r.randint(1, 5)
        n = r.randint(3, 15)
        v = F(1) - F(1, n + 1)
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} \\frac{{1}}{{k(k+1)}}$ toplamı kaçtır?", v, [F(1, n + 1), F(n + 1, n), v + F(1, n), F(n, n + 2)],
                    ["$\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$ (teleskopik toplam).", f"Toplam $1 - \\frac{{1}}{{{n + 1}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 19:
        a = r.randint(1, 9)
        n = r.randint(4, 15)
        v = n * a
        return Soru(f"$\\sum_{{k=1}}^{{{n}}} {a}$ toplamı kaçtır?", v, [a, n + a, v + a, n], [f"Sabit terim ${n}$ kez toplanır: ${n} \\cdot {a} = {v}$."], f"${v}$", zorluk=1)
    raise Tekrar()


TRIG = {0: (0, 1), 30: (F(1, 2), None), 45: (None, None), 60: (None, F(1, 2)), 90: (1, 0)}


@K.aile(kod="3.1", sinif=12, unite=U12T, formlar=18, sekil=(15, 16, 17), kazanim="Toplam–fark, iki kat açı ve dönüşüm formülleri")
def trig12(r, f):
    if f == 0:
        a, b, c = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41), (12, 35, 37), (11, 60, 61), (28, 45, 53)])
        if r.random() < 0.5:
            a, b = b, a
        sinx, cosx = F(a, c), F(b, c)
        v = 2 * sinx * cosx
        return Soru(f"$0 < x < \\frac{{\\pi}}{{2}}$ ve $\\sin x = {sayi(sinx)}$ olduğuna göre $\\sin 2x$ kaçtır?", v, [2 * sinx, sinx * cosx, cosx * cosx - sinx * sinx, v + F(1, c)],
                    [f"$\\cos x = {sayi(cosx)}$ (dik üçgenden).", f"$\\sin 2x = 2\\sin x \\cos x = 2 \\cdot {sayi(sinx)} \\cdot {sayi(cosx)} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False, aralik=(-1, 1))
    if f == 1:
        a, b, c = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41), (12, 35, 37), (11, 60, 61), (28, 45, 53)])
        if r.random() < 0.5:
            a, b = b, a
        cosx = F(b, c)
        v = 2 * cosx * cosx - 1
        return Soru(f"$0 < x < \\frac{{\\pi}}{{2}}$ ve $\\cos x = {sayi(cosx)}$ olduğuna göre $\\cos 2x$ kaçtır?", v, [2 * cosx, 1 - 2 * cosx * cosx, cosx * cosx, v + F(1, c * c)],
                    ["$\\cos 2x = 2\\cos^{2} x - 1$.", f"$2 \\cdot {sayi(cosx * cosx)} - 1 = {sayi(v)}$."], f"${sayi(v)}$", sirali=False, aralik=(-1, 1))
    if f == 2:
        ifd, deger, yanlis = r.choice([
            ("\\sin 75°", "\\frac{\\sqrt{6} + \\sqrt{2}}{4}", ["\\frac{\\sqrt{6} - \\sqrt{2}}{4}", "\\frac{\\sqrt{3} + 1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{1}{2}", "\\frac{\\sqrt{6}}{4}"]),
            ("\\cos 75°", "\\frac{\\sqrt{6} - \\sqrt{2}}{4}", ["\\frac{\\sqrt{6} + \\sqrt{2}}{4}", "\\frac{\\sqrt{3} - 1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{4}"]),
            ("\\sin 15°", "\\frac{\\sqrt{6} - \\sqrt{2}}{4}", ["\\frac{\\sqrt{6} + \\sqrt{2}}{4}", "\\frac{\\sqrt{3} - 1}{2}", "\\frac{1}{4}", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{4}"]),
            ("\\cos 15°", "\\frac{\\sqrt{6} + \\sqrt{2}}{4}", ["\\frac{\\sqrt{6} - \\sqrt{2}}{4}", "\\frac{\\sqrt{3} + 1}{4}", "\\frac{\\sqrt{3}}{2}", "\\frac{1}{2}", "\\frac{\\sqrt{6}}{4}"]),
            ("\\tan 15°", "2 - \\sqrt{3}", ["2 + \\sqrt{3}", "\\sqrt{3} - 1", "\\frac{\\sqrt{3}}{3}", "1", "\\frac{1}{2}"]),
            ("\\tan 75°", "2 + \\sqrt{3}", ["2 - \\sqrt{3}", "\\sqrt{3} + 1", "\\sqrt{3}", "1", "3"])])
        kat = r.choice([1, 1, 2, 4])
        if kat > 1:
            ifd2, deger2 = f"{kat}{ifd}", None
        return Soru(f"${ifd}$ ifadesinin değeri aşağıdakilerden hangisidir?" + (f" (İpucu: {kat} ile çarpılmış hâli değil, kendisi sorulmaktadır.)" if False else ""),
                    cozum=[f"Açıyı özel açıların toplamı ya da farkı olarak yaz ({'45° + 30°' if '75' in ifd else '45° - 30°'}).", f"Toplam-fark formülüyle ${ifd} = {deger}$."], sonuc=f"${deger}$", **ifade_sec(deger, yanlis))
    if f == 3:
        t1, t2 = F(r.randint(1, 5), r.randint(1, 5)), F(r.randint(1, 5), r.randint(1, 5))
        kontrol(t1 * t2 != 1)
        v = (t1 + t2) / (1 - t1 * t2)
        return Soru(f"$\\tan a = {sayi(t1)}$ ve $\\tan b = {sayi(t2)}$ olduğuna göre $\\tan(a + b)$ kaçtır?", v, [t1 + t2, (t1 - t2) / (1 + t1 * t2), v + 1, -v],
                    ["$\\tan(a + b) = \\frac{\\tan a + \\tan b}{1 - \\tan a \\tan b}$.", f"$\\frac{{{sayi(t1 + t2)}}}{{1 - {sayi(t1 * t2)}}} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False)
    if f == 4:
        k = r.randint(2, 6)
        tur = r.choice(["sin", "cos", "tan"])
        per = F(2, k) if tur != "tan" else F(1, k)
        dogru = f"\\frac{{{'2' if per.numerator == 2 else ''}\\pi}}{{{per.denominator}}}" if per.denominator > 1 else ("2\\pi" if per == 2 else "\\pi")
        dogru = (("" if per.numerator == 1 else str(per.numerator)) + "\\pi") if per.denominator == 1 else f"\\frac{{{'' if per.numerator == 1 else per.numerator}\\pi}}{{{per.denominator}}}"
        yanlis = [f"{k}\\pi", f"\\frac{{\\pi}}{{{2 * k}}}", "2\\pi", "\\pi", f"\\frac{{4\\pi}}{{{k}}}", f"\\frac{{\\pi}}{{{k}}}"]
        return Soru(f"$f(x) = \\{tur}({k}x)$ fonksiyonunun esas periyodu aşağıdakilerden hangisidir?",
                    cozum=[f"$\\{tur}$ fonksiyonunun periyodu ${'2\\pi' if tur != 'tan' else '\\pi'}$; $x$ katsayısı ${k}$ olduğundan periyot ${k}$'ya bölünür.".replace(f"${k}$'ya", f"${k}$ sayısına"), f"Periyot: ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, yanlis))
    if f == 5:
        A = r.randint(1, 6)
        c = r.randint(-5, 5)
        tur = r.choice(["en büyük", "en küçük"])
        v = c + A if tur == "en büyük" else c - A
        return Soru(f"$f(x) = {A if A > 1 else ''}\\sin x {'+' if c >= 0 else '-'} {abs(c)}$ fonksiyonunun alabileceği {tur} değer kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"), v,
                    [c - A if tur == "en büyük" else c + A, A, c, v + 1], ["$-1 \\le \\sin x \\le 1$.", f"{tur.capitalize()} değer: ${c} {'+' if tur == 'en büyük' else '-'} {A} = {v}$."], f"${v}$")
    if f == 6:
        ac = r.choice([("\\arcsin \\frac{1}{2}", 30), ("\\arccos \\frac{1}{2}", 60), ("\\arctan 1", 45), ("\\arcsin 1", 90), ("\\arccos 0", 90), ("\\arcsin \\frac{\\sqrt{3}}{2}", 60),
                       ("\\arccos \\frac{\\sqrt{2}}{2}", 45), ("\\arctan \\sqrt{3}", 60), ("\\arccos (-\\frac{1}{2})", 120), ("\\arcsin (-\\frac{1}{2})", -30)])
        ifd, d = ac
        v = F(d, 180)
        dogru = ("-" if v < 0 else "") + (f"\\frac{{{'' if abs(v.numerator) == 1 else abs(v.numerator)}\\pi}}{{{v.denominator}}}" if v.denominator > 1 else "\\pi")
        yanlis = []
        for dd in (30, 45, 60, 90, 120, 150, -30):
            w = F(dd, 180)
            t = ("-" if w < 0 else "") + (f"\\frac{{{'' if abs(w.numerator) == 1 else abs(w.numerator)}\\pi}}{{{w.denominator}}}" if w.denominator > 1 else "\\pi")
            if t != dogru:
                yanlis.append(t)
        return Soru(f"${ifd}$ ifadesinin değeri aşağıdakilerden hangisidir?", cozum=[f"Esas değer aralığında hangi açının ilgili oranı bu değerdir? Cevap ${d}°$.", f"Radyan: ${dogru}$."],
                    sonuc=f"${dogru}$", **ifade_sec(dogru, r.sample(yanlis, min(5, len(yanlis)))))
    if f == 7:
        aci = r.choice([30, 60, 45])
        k = r.choice([1, 2, 3])
        # sin x = 1/2 çözümleri [0, 2π) → 2 çözüm; k: sin(kx)
        cozumler = [x for x in range(0, 360 * k) if abs(math.sin(math.radians(x)) - math.sin(math.radians(aci))) < 1e-9]
        v = len([x for x in range(0, 360) if abs(math.sin(math.radians(k * x)) - math.sin(math.radians(aci))) < 1e-9])
        deger = {30: "\\frac{1}{2}", 60: "\\frac{\\sqrt{3}}{2}", 45: "\\frac{\\sqrt{2}}{2}"}[aci]
        return Soru(f"$[0, 2\\pi)$ aralığında $\\sin {k if k > 1 else ''}x = {deger}$ denkleminin kaç çözümü vardır?", v, [v + 1, v - 1 if v > 1 else v + 2, 2, 2 * v],
                    [f"$\\sin u = {deger}$ denkleminin bir tam turda 2 çözümü vardır.", f"$u = {k if k > 1 else ''}x$, $x \\in [0, 2\\pi)$ iken $u$ {k} tur atar: ${v}$ çözüm."], f"${v}$")
    if f == 8:
        a, b, c = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (4, 3, 5)])
        sa, ca = F(a, c), F(b, c)
        a2, b2, c2 = r.choice([(3, 4, 5), (5, 12, 13), (4, 3, 5)])
        sb, cb = F(a2, c2), F(b2, c2)
        tur = r.choice(["\\sin(a + b)", "\\cos(a + b)", "\\sin(a - b)", "\\cos(a - b)"])
        v = {"\\sin(a + b)": sa * cb + ca * sb, "\\cos(a + b)": ca * cb - sa * sb, "\\sin(a - b)": sa * cb - ca * sb, "\\cos(a - b)": ca * cb + sa * sb}[tur]
        return Soru(f"$a$ ve $b$ dar açılar, $\\sin a = {sayi(sa)}$ ve $\\sin b = {sayi(sb)}$ olduğuna göre ${tur}$ kaçtır?", v,
                    [sa * cb, ca * cb + sa * sb if tur != "\\cos(a - b)" else ca * cb - sa * sb, -v if v else F(1, 2), sa + sb if sa + sb <= 1 else v + F(1, 65)],
                    [f"$\\cos a = {sayi(ca)}$, $\\cos b = {sayi(cb)}$.", f"Formülle ${tur} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False, aralik=(-1, 1))
    if f == 9:
        v = 1
        x = r.choice([10, 20, 25, 35, 40, 50, 70, 80])
        return Soru(f"$\\sin^{{2}} {x}° + \\sin^{{2}} {90 - x}°$ ifadesinin değeri kaçtır?", 1, [0, 2, F(1, 2), -1],
                    [f"$\\sin {90 - x}° = \\cos {x}°$.", f"$\\sin^{{2}} {x}° + \\cos^{{2}} {x}° = 1$."], "$1$", sirali=False, secenekler=[1, 0, 2, F(1, 2), -1], bicim=lambda t: m(sayi(t)))
    if f == 10:
        x = r.choice([15, 22.5, 30, 45, 60, 75])
        ifd, deg, ac = r.choice([("2\\sin x \\cos x", "\\sin 2x", 2), ("\\cos^{2} x - \\sin^{2} x", "\\cos 2x", 2)])
        y = int(2 * x) if (2 * x).is_integer() else 2 * x
        tab = {30: ("\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}"), 45: ("\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}"), 60: ("\\frac{\\sqrt{3}}{2}", "\\frac{1}{2}"),
               90: ("1", "0"), 120: ("\\frac{\\sqrt{3}}{2}", "-\\frac{1}{2}"), 150: ("\\frac{1}{2}", "-\\frac{\\sqrt{3}}{2}")}
        kontrol(y in tab)
        dogru = tab[y][0] if "sin" in deg else tab[y][1]
        yanlis = ["\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", "\\frac{\\sqrt{2}}{2}", "1", "0", "-\\frac{1}{2}", "-\\frac{\\sqrt{3}}{2}"]
        return Soru(f"$x = {x if isinstance(x, int) else str(x).replace('.', '{,}')}°$ için ${ifd.replace('x', 'x')}$ ifadesinin değeri aşağıdakilerden hangisidir?",
                    cozum=[f"${ifd} = {deg}$ (iki kat açı formülü).", f"${deg.replace('2x', str(y) + '°')} = {dogru}$."], sonuc=f"${dogru}$", **ifade_sec(dogru, r.sample([y_ for y_ in yanlis if y_ != dogru], 5)))
    if f == 11:
        k = r.randint(2, 5)
        A = r.randint(1, 5)
        c = r.randint(-3, 3)
        v = 2 * A
        return Soru(f"$f(x) = {A if A > 1 else ''}\\cos({k}x) {'+' if c >= 0 else '-'} {abs(c)}$ fonksiyonunun en büyük ve en küçük değerleri arasındaki fark kaçtır?".replace(" + 0$", "$").replace(" - 0$", "$"), v,
                    [A, v + c if c else v + 1, 2 * A + 2 * abs(c) if c else v * 2, k], [f"En büyük ${A + c}$, en küçük ${-A + c}$.", f"Fark: ${v}$."], f"${v}$")
    if f == 12:
        x = r.choice([30, 45, 60, 120, 135, 150, 210, 240, 300])
        tur = r.choice(["\\sin", "\\cos"])
        v_ = math.sin(math.radians(x)) if tur == "\\sin" else math.cos(math.radians(x))
        bolge = 1 + x // 90
        isaret = "pozitif" if v_ > 0 else "negatif"
        return Soru(f"${tur} {x}°$ değerinin işareti ve bulunduğu bölge için aşağıdakilerden hangisi doğrudur?",
                    cozum=[f"${x}°$ açısı {bolge}. bölgededir.", f"Bu bölgede ${tur}$ {isaret}tir."], sonuc=f"{bolge}. bölge, {isaret}",
                    dogru=f"{bolge}. bölge, {isaret}", secenekler=[f"{bolge}. bölge, {isaret}", f"{bolge}. bölge, {'negatif' if isaret == 'pozitif' else 'pozitif'}"] +
                    [f"{b}. bölge, {i}" for b in (1, 2, 3, 4) for i in ("pozitif", "negatif") if b != bolge][:3], bicim=lambda t: t, sirali=False)
    if f == 13:
        t = F(r.randint(1, 4), r.randint(1, 4))
        kontrol(t != 1)
        v = 2 * t / (1 - t * t)
        return Soru(f"$\\tan x = {sayi(t)}$ olduğuna göre $\\tan 2x$ kaçtır?", v, [2 * t, 2 * t / (1 + t * t), v + 1, -v], ["$\\tan 2x = \\frac{2\\tan x}{1 - \\tan^{2} x}$.", f"$\\frac{{{sayi(2 * t)}}}{{1 - {sayi(t * t)}}} = {sayi(v)}$."], f"${sayi(v)}$", sirali=False)
    if f == 14:
        n = r.randint(1, 4)
        denk, sayi_tur = r.choice([("\\cos x = 0", 2), ("\\sin x = 0", 2), ("\\sin x = 1", 1), ("\\cos x = -1", 1), ("\\tan x = 1", 2), ("\\sin x = -1", 1), ("\\cos x = 1", 1)])
        v = sayi_tur * n
        return Soru(f"$[0, {2 * n if n > 1 else ''}{'2' if n == 1 else ''}\\pi)$ aralığında ${denk}$ denkleminin kaç çözümü vardır?".replace("[0, 2\\pi)", "[0, 2\\pi)"), v, [v + 1, v - 1 if v > 1 else v + 2, 2 * v, n],
                    [f"Her $2\\pi$ uzunluğundaki aralıkta ${denk}$ denkleminin {sayi_tur} çözümü vardır.", f"${n}$ tam turda ${v}$ çözüm."], f"${v}$")
    # şekilli: sinüs grafiği → genlik, periyot
    A = r.randint(1, 4)
    k = r.choice([1, 2])
    c = r.randint(-2, 2)
    sek = ("fonksiyon", dict(egriler=[f"{A}*np.sin({k}*x)+({c})"], xlim=(-0.2, 6.6), ylim=(-6, 6), xtik=[0, 1.5708, 3.1416, 4.7124, 6.2832], ytik=list(range(-6, 7))))
    ver = f"Grafikte en büyük değer ${A + c}$, en küçük değer ${-A + c}$; grafik {k} tam dalga içeriyor ($[0, 2\\pi]$ aralığında)."
    if f == 15:
        v = A
        return Soru("Şekilde $f(x) = a\\sin(bx) + c$ fonksiyonunun $[0, 2\\pi]$ aralığındaki grafiği verilmiştir ($a > 0$). Buna göre $a$ kaçtır?", v, [A + c if A + c != A else A + 1, 2 * A, A + 1, k],
                    [f"En büyük ${A + c}$, en küçük ${-A + c}$.", f"Genlik $a = \\frac{{{A + c} - ({-A + c})}}{{2}} = {A}$."], f"${A}$", sekil=sek, verilenler=ver)
    if f == 16:
        v = c
        return Soru("Şekilde $f(x) = a\\sin(bx) + c$ fonksiyonunun $[0, 2\\pi]$ aralığındaki grafiği verilmiştir. Buna göre $c$ kaçtır?", v, [c + 1, -c if c else 2, A, c - 1],
                    [f"$c$, en büyük ve en küçük değerlerin ortalamasıdır: $\\frac{{{A + c} + ({-A + c})}}{{2}} = {c}$."], f"${c}$", sekil=sek, verilenler=ver)
    v = k
    return Soru("Şekilde $f(x) = a\\sin(bx) + c$ fonksiyonunun $[0, 2\\pi]$ aralığındaki grafiği verilmiştir ($b > 0$). Buna göre $b$ kaçtır?", v, [k + 1, 2 * k, A, 4],
                [f"$[0, 2\\pi]$ aralığında {k} tam dalga var; periyot $\\frac{{2\\pi}}{{{k}}}$.", f"$\\frac{{2\\pi}}{{b}} = \\frac{{2\\pi}}{{{k}}} \\Rightarrow b = {k}$."], f"${k}$", sekil=sek, verilenler=ver)
