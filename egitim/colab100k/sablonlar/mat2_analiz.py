"""Matematik II — analiz: limit, süreklilik, türev, türev uygulamaları, integral."""
import math
from fractions import Fraction as F

from .mat2 import KAYIT as K
from .ortak import Soru, Tekrar, isaretli, kontrol, m, polinom, sayi, dogrusal

U = "5. Ünite: Türev"
UI = "6. Ünite: İntegral"


def P(k, x):
    v = 0
    for c in k:
        v = v * x + c
    return v


def turev(k):
    n = len(k) - 1
    return [c * (n - i) for i, c in enumerate(k[:-1])]


def integ(k):
    n = len(k) - 1
    return [F(c, n - i + 1) for i, c in enumerate(k)] + [0]


def rkats(r, der, bas=None):
    return [bas if bas is not None else r.choice([1, 2, 3, -1, -2])] + [r.randint(-6, 6) for _ in range(der)]


@K.aile(kod="5.1", sinif=12, unite=U, formlar=22, sekil=(18, 19, 20, 21), kazanim="Limit ve süreklilik")
def limit(r, f):
    k = rkats(r, r.randint(1, 3))
    a = r.randint(-4, 4)
    if f == 0:
        v = P(k, a)
        return Soru(f"$\\lim_{{x \\to {a}}} ({polinom(k)})$ değeri kaçtır?", v, [P(k, -a), v + 1, v - 1, k[-1]], ["Polinomlarda limit, değeri yerine yazarak bulunur.", f"Sonuç: ${v}$."], f"${v}$")
    if f == 1:
        b = r.choice([x for x in range(-6, 7) if x])
        c = r.randint(-6, 6)
        # (x-b)(x-c)/(x-b) → b - c
        v = b - c
        return Soru(f"$\\lim_{{x \\to {b}}} \\frac{{{polinom([1, -(b + c), b * c])}}}{{x {'-' if b > 0 else '+'} {abs(b)}}}$ değeri kaçtır?", v, [b + c, -v if v else 1, v + 1, b * c if b * c != v else v - 1],
                    ["$0/0$ belirsizliği; payı çarpanlarına ayır.", f"${polinom([1, -(b + c), b * c])} = (x {'-' if b > 0 else '+'} {abs(b)})(x {'-' if c > 0 else '+'} {abs(c)})$.".replace("x - 0)", "x)").replace("x + 0)", "x)"),
                     f"Sadeleşince $\\lim (x {'-' if c > 0 else '+'} {abs(c)}) = {v}$.".replace("x - 0)", "x)").replace("x + 0)", "x)")], f"${v}$")
    if f == 2:
        p1, p2 = r.randint(1, 6), r.randint(1, 6)
        d1 = r.randint(1, 3)
        d2 = r.choice([d1, d1, d1 + 1, d1 - 1 if d1 > 1 else d1 + 1])
        pay = f"{p1}x^{{{d1}}} + {r.randint(1, 9)}x" if d1 > 1 else f"{p1}x + {r.randint(1, 9)}"
        payda = f"{p2}x^{{{d2}}} - {r.randint(1, 9)}" if d2 > 1 else f"{p2}x - {r.randint(1, 9)}"
        if d1 == d2:
            v = F(p1, p2)
            acik = "Dereceler eşit: baş katsayılar oranı."
        elif d1 < d2:
            v = F(0)
            acik = "Paydanın derecesi büyük: limit 0."
        else:
            raise Tekrar()
        return Soru(f"$\\lim_{{x \\to \\infty}} \\frac{{{pay}}}{{{payda}}}$ değeri kaçtır?", v, [F(p2, p1) if F(p2, p1) != v else v + 1, v + 1, F(p1, p2 + 1), F(1) if v != 1 else F(2)],
                    [acik, f"Sonuç: ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        b = r.randint(1, 9)
        c = r.randint(-5, 5)
        L = r.randint(-5, 8)
        # parçalı: x<b: x + p ; x>=b: 2x + q ; sürekli → p = b + q
        q = r.randint(-9, 9)
        p_ = b + q
        return Soru(f"$f(x) = \\begin{{cases}} x + a, & x < {b} \\\\ 2x {'+' if q >= 0 else '-'} {abs(q)}, & x \\ge {b} \\end{{cases}}$ fonksiyonu $x = {b}$ noktasında sürekli olduğuna göre $a$ kaçtır?".replace(" + 0,", ",").replace(" - 0,", ","),
                    p_, [b + q + 1, q - b, p_ - 1, 2 * b + q], [f"Süreklilik için soldan ve sağdan limitler eşit olmalı: ${b} + a = 2 \\cdot {b} {'+' if q >= 0 else '-'} {abs(q)}$.", f"$a = {p_}$."], f"$a = {p_}$")
    if f == 4:
        b = r.randint(1, 9)
        c = r.randint(1, 9)
        v = F(1, 2 * int(math.isqrt(c * c))) if False else None
        kk = r.choice([1, 4, 9, 16, 25])
        s_ = int(math.isqrt(kk))
        # lim (sqrt(x + kk) - s)/x , x→0 = 1/(2s)
        v = F(1, 2 * s_)
        return Soru(f"$\\lim_{{x \\to 0}} \\frac{{\\sqrt{{x + {kk}}} - {s_}}}{{x}}$ değeri kaçtır?", v, [F(1, s_), F(s_, 2), v * 2 if v * 2 != F(1, s_) else v + 1, 0],
                    ["Eşlenikle çarp: $\\frac{(\\sqrt{x + a} - \\sqrt{a})(\\sqrt{x + a} + \\sqrt{a})}{x(\\sqrt{x + a} + \\sqrt{a})} = \\frac{1}{\\sqrt{x + a} + \\sqrt{a}}$.", f"$x \\to 0$: $\\frac{{1}}{{2 \\cdot {s_}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 5:
        kk = r.randint(1, 9)
        p_ = r.randint(1, 9)
        v = F(kk, p_)
        return Soru(f"$\\lim_{{x \\to 0}} \\frac{{\\sin {kk}x}}{{{p_}x}}$ değeri kaçtır?".replace("\\sin 1x", "\\sin x").replace("{1x}", "{x}"), v, [F(p_, kk), 1, v + 1, F(kk), 0][:4] if v != 1 else [F(p_ + 1, kk), 2, F(1, 2), 0],
                    ["$\\lim_{x \\to 0} \\frac{\\sin ax}{bx} = \\frac{a}{b}$.", f"Sonuç: ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 6:
        b = r.choice([x for x in range(-5, 6) if x])
        v = 2 * b
        return Soru(f"$\\lim_{{x \\to {b}}} \\frac{{x^{{2}} - {b * b}}}{{x {'-' if b > 0 else '+'} {abs(b)}}}$ değeri kaçtır?", v, [b, 0, b * b, -v], ["İki kare farkı: $x^{2} - a^{2} = (x - a)(x + a)$.", f"Sadeleşince $\\lim (x {'+' if b > 0 else '-'} {abs(b)}) = {v}$."], f"${v}$")
    if f == 7:
        b = r.randint(-4, 4)
        sol, sag = r.randint(-6, 6), r.randint(-6, 6)
        kontrol(sol != sag)
        dogru = "Limit yoktur"
        return Soru(f"$f(x) = \\begin{{cases}} {dogrusal(1, sol - b)}, & x < {b} \\\\ {dogrusal(1, sag - b)}, & x \\ge {b} \\end{{cases}}$ için $\\lim_{{x \\to {b}}} f(x)$ hakkında aşağıdakilerden hangisi doğrudur?".replace("x + 0,", "x,").replace("x - 0,", "x,"),
                    cozum=[f"Soldan limit ${sol}$, sağdan limit ${sag}$.", "Sağdan ve soldan limitler farklı olduğundan limit yoktur."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru, f"Limit ${sol}$'dir".replace(f"${sol}$'dir", f"${sol}$ olur"), f"Limit ${sag}$ olur", "Limit $0$ olur", "Limit sonsuzdur"], bicim=lambda t: t, sirali=False)
    if f == 8:
        b = r.choice([x for x in range(-5, 6) if x])
        c = r.randint(1, 9)
        v = "+\\infty" if True else ""
        return Soru(f"$\\lim_{{x \\to {b}^{{+}}}} \\frac{{{c}}}{{x {'-' if b > 0 else '+'} {abs(b)}}}$ ifadesinin sonucu aşağıdakilerden hangisidir?",
                    cozum=[f"$x \\to {b}^{{+}}$ iken payda sağdan sıfıra yaklaşır (pozitif küçük sayı).", f"Pay pozitif ${c}$; sonuç $+\\infty$."], sonuc="$+\\infty$",
                    dogru="+\\infty", secenekler=["+\\infty", "-\\infty", "0", str(c), "Tanımsız ama sonlu"], bicim=lambda t: m(t) if t != "Tanımsız ama sonlu" else t, sirali=False)
    if f == 9:
        a2, b2 = r.randint(1, 5), r.randint(1, 5)
        v = F(a2, 1)
        n = r.randint(1, 4)
        return Soru(f"$\\lim_{{x \\to \\infty}} \\left(\\sqrt{{x^{{2}} + {2 * a2}x}} - x\\right)$ değeri kaçtır?", a2, [2 * a2, 0, a2 + 1, F(a2, 2)],
                    ["Eşlenikle çarp: $\\frac{2ax}{\\sqrt{x^{2} + 2ax} + x}$.", f"Baskın terimler: $\\frac{{{2 * a2}x}}{{2x}} = {a2}$."], f"${a2}$")
    if f == 10:
        k2 = rkats(r, 2, 1)
        b = r.randint(-3, 3)
        v = P(k2, b)
        c = r.randint(2, 6)
        return Soru(f"$\\lim_{{x \\to {b}}} \\left[{c} \\cdot f(x)\\right]$ değeri, $f(x) = {polinom(k2)}$ için kaçtır?", c * v, [v, c * v + c, c + v, -c * v if v else 1],
                    [f"$\\lim f(x) = f({b}) = {v}$.", f"Sabitle çarpım: ${c} \\cdot {v} = {c * v}$."], f"${c * v}$")
    if f == 11:
        b = r.randint(1, 6)
        v = F(1, 2 * b) if False else None
        p_ = r.randint(2, 6)
        q_ = r.randint(2, 6)
        v = F(p_, q_)
        return Soru(f"$\\lim_{{x \\to 0}} \\frac{{\\tan {p_}x}}{{\\sin {q_}x}}$ değeri kaçtır?", v, [F(q_, p_), 1, v + 1, F(p_ * q_)], ["$x \\to 0$ için $\\tan ax \\approx ax$, $\\sin bx \\approx bx$.", f"Sonuç: $\\frac{{{p_}}}{{{q_}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 12:
        b = r.randint(-5, 5)
        c = r.randint(1, 9)
        mm = r.randint(-9, 9)
        # f sürekli: f(x) = (x^2 - b^2)/(x-b) x≠b, m x=b → m = 2b
        v = 2 * b
        kontrol(b != 0)
        return Soru(f"$f(x) = \\begin{{cases}} \\frac{{x^{{2}} - {b * b}}}{{x {'-' if b > 0 else '+'} {abs(b)}}}, & x \\ne {b} \\\\ k, & x = {b} \\end{{cases}}$ fonksiyonu $x = {b}$ noktasında sürekli olduğuna göre $k$ kaçtır?", v,
                    [b, b * b, 0, -v], [f"$\\lim_{{x \\to {b}}} f(x) = {v}$.", f"Süreklilik için $k = {v}$."], f"$k = {v}$")
    if f == 13:
        a2 = r.randint(1, 6)
        b2 = r.randint(1, 6)
        v = F(a2 * a2, 1)
        n = r.choice([2, 3])
        return Soru(f"$\\lim_{{x \\to {a2}}} \\frac{{x^{{{n}}} - {a2 ** n}}}{{x - {a2}}}$ değeri kaçtır?", n * a2 ** (n - 1), [a2 ** n, n * a2, a2 ** (n - 1), 0],
                    [f"$\\frac{{x^{{n}} - a^{{n}}}}{{x - a}}$ ifadesinin $x \\to a$ limiti $n a^{{n-1}}$ (türev tanımı).", f"${n} \\cdot {a2}^{{{n - 1}}} = {n * a2 ** (n - 1)}$."], f"${n * a2 ** (n - 1)}$")
    if f == 14:
        k3 = rkats(r, 2)
        v = k3[0]
        return Soru(f"$\\lim_{{x \\to \\infty}} \\frac{{{polinom(k3)}}}{{x^{{2}}}}$ değeri kaçtır?", v, [k3[1] if k3[1] != v else v + 1, 0, k3[-1] if k3[-1] != v else v - 1, v + 1], ["Pay ve payda 2. dereceden; baş katsayılar oranı.", f"Sonuç: ${v}$."], f"${v}$")
    if f == 15:
        b = r.randint(-4, 4)
        c = r.randint(1, 6)
        v = c
        return Soru(f"$\\lim_{{x \\to {b}}} {c}$ değeri kaçtır?", v, [0, b, c * b if c * b != c else c + 1, c + b if c + b != c else c - 1], ["Sabit fonksiyonun limiti kendisidir."], f"${c}$", zorluk=1)
    if f == 16:
        x0 = r.randint(1, 5)
        v = abs(x0)
        b = r.randint(-5, 5)
        return Soru(f"$\\lim_{{x \\to {b}}} |x {'-' if x0 > 0 else '+'} {abs(x0)}|$ değeri kaçtır?", abs(b - x0), [b - x0 if b - x0 != abs(b - x0) else abs(b - x0) + 1, abs(b + x0) if abs(b + x0) != abs(b - x0) else abs(b - x0) + 2, 0 if abs(b - x0) else 1, abs(b - x0) + 3],
                    ["Mutlak değer fonksiyonu süreklidir; değer yerine yazılır.", f"$|{b} - {x0}| = {abs(b - x0)}$."], f"${abs(b - x0)}$")
    if f == 17:
        a2 = r.randint(2, 9)
        v = F(1, a2)
        return Soru(f"$\\lim_{{x \\to \\infty}} \\frac{{x}}{{{a2}x + \\sqrt{{x}}}}$ değeri kaçtır?", v, [a2, 0, 1, F(1, a2 + 1)], ["Baskın terimler $x$ ve ${}x$.".format(a2), f"$\\frac{{1}}{{{a2}}}$."], f"${sayi(v)}$")
    # şekilli: grafikten limit
    b = r.randint(-2, 2)
    sol, sag = r.randint(-3, 4), r.randint(-3, 4)
    deger = r.randint(-3, 4)
    sek = ("fonksiyon", dict(egriler=[([-5, b], [sol - (b + 5) * 0.5, sol], "-"), ([b, 5], [sag, sag + 2.5], "-")], xlim=(-5, 5), ylim=(-6, 8),
                              noktalar=[(b, sol, None, False), (b, sag, None, sag == deger), (b, deger, f"({b}, {deger})", True)] if sag != deger else [(b, sol, None, False), (b, sag, f"({b}, {sag})", True)],
                              xtik=list(range(-5, 6)), ytik=list(range(-6, 9))))
    ver = f"$x = {b}$ noktasında soldan gelen parça ${sol}$ değerine, sağdan gelen parça ${sag}$ değerine yaklaşıyor; $f({b}) = {deger if sag != deger else sag}$."
    if f == 18:
        v = sol
        return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\lim_{{x \\to {b}^{{-}}}} f(x)$ kaçtır?", v, [sag if sag != sol else sol + 1, deger if deger not in (sol, sag) else sol + 2, sol - 1, sol + 3],
                    [f"Soldan yaklaşırken grafik ${sol}$ değerine gider."], f"${sol}$", sekil=sek, verilenler=ver, sirali=False)
    if f == 19:
        v = sag
        return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\lim_{{x \\to {b}^{{+}}}} f(x)$ kaçtır?", v, [sol if sol != sag else sag + 1, sag - 1, sag + 2, sag + 3],
                    [f"Sağdan yaklaşırken grafik ${sag}$ değerine gider."], f"${sag}$", sekil=sek, verilenler=ver, sirali=False)
    if f == 20:
        kontrol(sol != sag)
        dogru = "Limit yoktur"
        return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\lim_{{x \\to {b}}} f(x)$ hakkında aşağıdakilerden hangisi doğrudur?",
                    cozum=[f"Soldan limit ${sol}$, sağdan limit ${sag}$.", "Farklı oldukları için limit yoktur."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru, f"Limit ${sol}$ olur", f"Limit ${sag}$ olur", "Limit $0$ olur", "Limit sonsuzdur"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    v = sol + sag
    return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\lim_{{x \\to {b}^{{-}}}} f(x) + \\lim_{{x \\to {b}^{{+}}}} f(x)$ toplamı kaçtır?", v, [2 * sol, 2 * sag if 2 * sag != v else v + 1, v + 1, v - 1],
                [f"Grafikte soldan limit ${sol}$, sağdan limit ${sag}$ okunur.", f"Toplam: ${sol} + {f'({sag})' if sag < 0 else sag} = {v}$."], f"${v}$", sekil=sek, verilenler=ver)


@K.aile(kod="5.2", sinif=12, unite=U, formlar=22, kazanim="Anlık değişim oranı, türev tanımı ve türev kuralları")
def turev_(r, f):
    k = rkats(r, r.randint(2, 4))
    a = r.randint(-3, 3)
    dk = turev(k)
    if f == 0:
        v = P(dk, a)
        return Soru(f"$f(x) = {polinom(k)}$ olduğuna göre $f'({a})$ kaçtır?", v, [P(k, a), v + 1, v - 1, P(dk, -a) if P(dk, -a) != v else v + 2],
                    [f"$f'(x) = {polinom(dk)}$.", f"$f'({a}) = {v}$."], f"${v}$")
    if f == 1:
        p_, q_ = rkats(r, 1, 1), rkats(r, 1, 1)
        # (p*q)' at a
        fp, fq = P(p_, a), P(q_, a)
        v = p_[0] * fq + fp * q_[0]
        return Soru(f"$f(x) = ({polinom(p_)})({polinom(q_)})$ olduğuna göre $f'({a})$ kaçtır?", v, [p_[0] * q_[0], fp * fq, v + 1, v - 1],
                    ["Çarpım kuralı: $(uv)' = u'v + uv'$.", f"$f'({a}) = {p_[0]} \\cdot {fq} + {fp} \\cdot {q_[0]} = {v}$."], f"${v}$")
    if f == 2:
        p_, q_ = rkats(r, 1, r.randint(1, 4)), rkats(r, 1, 1)
        fq = P(q_, a)
        kontrol(fq != 0)
        v = F(p_[0] * fq - P(p_, a) * q_[0], fq * fq)
        return Soru(f"$f(x) = \\frac{{{polinom(p_)}}}{{{polinom(q_)}}}$ olduğuna göre $f'({a})$ kaçtır?", v, [F(p_[0], q_[0]), -v if v else 1, v + 1, F(P(p_, a), fq) if F(P(p_, a), fq) != v else v - 1],
                    ["Bölüm kuralı: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}$.", f"$f'({a}) = \\frac{{{p_[0]} \\cdot {isaretli(fq)} - {isaretli(P(p_, a))} \\cdot {isaretli(q_[0])}}}{{{isaretli(fq)}^{{2}}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        ic = rkats(r, 1, r.randint(1, 3))
        n = r.randint(2, 5)
        v = n * P(ic, a) ** (n - 1) * ic[0]
        return Soru(f"$f(x) = ({polinom(ic)})^{{{n}}}$ olduğuna göre $f'({a})$ kaçtır?", v, [n * P(ic, a) ** (n - 1), P(ic, a) ** n, v + 1, v * 2 if v else 3],
                    ["Zincir kuralı: $[u^{n}]' = n u^{n-1} u'$.", f"$f'({a}) = {n} \\cdot ({P(ic, a)})^{{{n - 1}}} \\cdot {ic[0]} = {v}$."], f"${v}$")
    if f == 4:
        v = P(dk, a)
        return Soru(f"$f(x) = {polinom(k)}$ eğrisinin $x = {a}$ apsisli noktasındaki teğetinin eğimi kaçtır?", v, [P(k, a), v + 1, -v if v else 2, v - 2],
                    ["Teğetin eğimi $f'(a)$'dır.".replace("$f'(a)$'dır", "$f'(a)$ değeridir"), f"$f'(x) = {polinom(dk)}$, $f'({a}) = {v}$."], f"${v}$")
    if f == 5:
        mm = P(dk, a)
        y0 = P(k, a)
        n = y0 - mm * a
        return Soru(f"$f(x) = {polinom(k)}$ eğrisine $x = {a}$ noktasında çizilen teğet doğrusunun $y$ eksenini kestiği noktanın ordinatı kaçtır?", n,
                    [y0, mm, n + 1, n - mm if mm else n + 2], [f"Teğet noktası $({a}, {y0})$, eğim $f'({a}) = {mm}$.", f"Teğet: $y - {isaretli(y0)} = {mm}(x - {isaretli(a)})$; $x = 0$ için $y = {n}$."], f"${n}$")
    if f == 6:
        k2 = rkats(r, 2)
        t = r.randint(1, 6)
        v = P(turev(k2), t)
        return Soru(f"Bir hareketlinin konumu $s(t) = {polinom(k2, 't')}$ metre ($t$ saniye) olduğuna göre $t = {t}$ anındaki hızı kaç m/s'dir?".replace("m/s'dir", "m/s olur"), v,
                    [P(k2, t), v + 1, F(P(k2, t), t) if t and F(P(k2, t), t) != v else v + 2, v - 1], ["Hız, konumun türevidir: $v(t) = s'(t)$.", f"$s'(t) = {polinom(turev(k2), 't')}$; $s'({t}) = {v}$."], f"${v}$")
    if f == 7:
        k2 = rkats(r, 2)
        t = r.randint(1, 5)
        v = P(turev(turev(k2)), t)
        return Soru(f"$f(x) = {polinom(k2)}$ olduğuna göre $f''({t})$ kaçtır?", v, [P(turev(k2), t), v + 1, v * 2 if v else 3, -v if v else 2],
                    [f"$f'(x) = {polinom(turev(k2))}$, $f''(x) = {polinom(turev(turev(k2)))}$.", f"$f''({t}) = {v}$."], f"${v}$")
    if f == 8:
        c = r.randint(2, 9)
        e = r.randint(2, 6)
        v = c * e
        return Soru(f"$f(x) = {c}x^{{{e}}}$ olduğuna göre $f'(1)$ kaçtır?", v, [c, e, c + e, c ** e], [f"$f'(x) = {c * e}x^{{{e - 1}}}$.", f"$f'(1) = {v}$."], f"${v}$", zorluk=1)
    if f == 9:
        x0 = r.randint(1, 4)
        n = r.choice([2, 3])
        v = F(1, 2 * x0) if n == 2 else None
        aa = x0 * x0
        v = F(1, 2 * x0)
        return Soru(f"$f(x) = \\sqrt{{x}}$ olduğuna göre $f'({aa})$ kaçtır?", v, [F(1, x0), F(x0, 2), 2 * x0, F(1, aa)], ["$(\\sqrt{x})' = \\frac{1}{2\\sqrt{x}}$.", f"$f'({aa}) = \\frac{{1}}{{2 \\cdot {x0}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 10:
        tur, val = r.choice([("\\sin x", "\\cos x"), ("\\cos x", "-\\sin x"), ("e^{x}", "e^{x}"), ("\\ln x", "\\frac{1}{x}")])
        c = r.randint(2, 7)
        dogru = f"{c}{val}" if not val.startswith("-") else f"-{c}{val[1:]}"
        dogru = dogru.replace(f"{c}\\frac{{1}}{{x}}", f"\\frac{{{c}}}{{x}}")
        yanlis = [f"{c}{tur}", f"-{dogru}" if not dogru.startswith("-") else dogru[1:], f"{val}", f"{c + 1}{val}".replace(f"{c + 1}\\frac{{1}}{{x}}", f"\\frac{{{c + 1}}}{{x}}"), f"{c}x{val}"]
        return Soru(f"$f(x) = {c}{tur}$ fonksiyonunun türevi aşağıdakilerden hangisidir?", cozum=[f"$({tur})' = {val}$.", f"Sabit katsayı korunur: $f'(x) = {dogru}$."], sonuc=f"${dogru}$",
                    dogru=dogru, secenekler=[dogru] + [y for y in dict.fromkeys(yanlis) if y != dogru], bicim=lambda t: m(t), sirali=False)
    if f == 11:
        h = rkats(r, 1, 1)
        g = rkats(r, 2, 1)
        # (g∘h)'(a) = g'(h(a)) h'(a)
        v = P(turev(g), P(h, a)) * h[0]
        return Soru(f"$g(x) = {polinom(g)}$ ve $h(x) = {polinom(h)}$ olduğuna göre $(g \\circ h)'({a})$ kaçtır?", v, [P(turev(g), a) * h[0], P(turev(g), P(h, a)), v + 1, -v if v else 2],
                    ["Zincir kuralı: $(g \\circ h)'(a) = g'(h(a)) \\cdot h'(a)$.", f"$h({a}) = {P(h, a)}$, $g'({P(h, a)}) = {P(turev(g), P(h, a))}$, $h' = {h[0]}$; sonuç ${v}$."], f"${v}$")
    if f == 12:
        k2 = rkats(r, 3, 1)
        kokler = []
        v = -F(2 * k2[1], 3 * k2[0])
        return Soru(f"$f(x) = {polinom(k2)}$ olduğuna göre $f'(x) = 0$ denkleminin köklerinin toplamı kaçtır?", v, [F(k2[1], k2[0]), -v if v else 1, F(k2[2], 3), v + 1],
                    [f"$f'(x) = {polinom(turev(k2))}$.", f"Kökler toplamı $-\\frac{{b}}{{a}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 13:
        k2 = rkats(r, 2)
        h_ = r.randint(1, 4)
        v = P(turev(k2), a)
        return Soru(f"$f(x) = {polinom(k2)}$ olduğuna göre $\\lim_{{h \\to 0}} \\frac{{f({a} + h) - f({a})}}{{h}}$ değeri kaçtır?", v, [P(k2, a), v + 1, 0, v - 1],
                    ["Bu limit $f'(a)$'nın tanımıdır.".replace("$f'(a)$'nın", "$f'(a)$ değerinin"), f"$f'({a}) = {v}$."], f"${v}$")
    if f == 14:
        k2 = rkats(r, 2)
        h_ = r.randint(2, 4)
        v = h_ * P(turev(k2), a)
        return Soru(f"$f(x) = {polinom(k2)}$ olduğuna göre $\\lim_{{h \\to 0}} \\frac{{f({a} + {h_}h) - f({a})}}{{h}}$ değeri kaçtır?", v, [P(turev(k2), a), v + h_, F(P(turev(k2), a), h_) if F(P(turev(k2), a), h_) != v else v + 1, 0],
                    [f"$\\lim \\frac{{f(a + ch) - f(a)}}{{h}} = c \\cdot f'(a)$.", f"${h_} \\cdot f'({a}) = {h_} \\cdot {P(turev(k2), a)} = {v}$."], f"${v}$")
    if f == 15:
        c1, c2 = r.randint(1, 5), r.randint(1, 5)
        x0 = r.choice([0])
        v = c1 + c2
        return Soru(f"$f(x) = {c1}e^{{x}} + {c2}x^{{2}} + {c2}x$ olduğuna göre $f'(0)$ kaçtır?", c1 + c2, [c1, c2, c1 + 2 * c2, c1 * c2 if c1 * c2 != c1 + c2 else c1 + c2 + 1],
                    [f"$f'(x) = {c1}e^{{x}} + {2 * c2}x + {c2}$.", f"$f'(0) = {c1} + {c2} = {c1 + c2}$."], f"${c1 + c2}$")
    if f == 16:
        c = r.randint(1, 6)
        v = c
        return Soru(f"$f(x) = \\ln({c}x)$ olduğuna göre $f'(1)$ kaçtır?", 1, [c, F(1, c), 0, c + 1], [f"$f'(x) = \\frac{{{c}}}{{{c}x}} = \\frac{{1}}{{x}}$.", "$f'(1) = 1$."], "$1$")
    if f == 17:
        c = r.randint(2, 6)
        v = c
        return Soru(f"$f(x) = \\sin({c}x)$ olduğuna göre $f'(0)$ kaçtır?", c, [1, 0, -c, F(1, c)], [f"$f'(x) = {c}\\cos({c}x)$.", f"$f'(0) = {c} \\cos 0 = {c}$."], f"${c}$")
    if f == 18:
        c = r.randint(2, 6)
        return Soru(f"$f(x) = e^{{{c}x}}$ olduğuna göre $f'(0)$ kaçtır?", c, [1, 0, c + 1, F(1, c)], [f"$f'(x) = {c}e^{{{c}x}}$.", f"$f'(0) = {c}$."], f"${c}$")
    if f == 19:
        k2 = rkats(r, 2, 1)
        p0 = r.randint(-5, 5)
        # f'(x) = 0 olan nokta (tepe)
        v = F(-k2[1], 2 * k2[0])
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun türevinin sıfır olduğu $x$ değeri kaçtır?", v, [F(k2[1], 2 * k2[0]), F(-k2[1], k2[0]), v + 1, F(k2[2], 1)],
                    [f"$f'(x) = {polinom(turev(k2))} = 0$.", f"$x = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 20:
        k2 = rkats(r, 2)
        x1, x2 = sorted(r.sample(range(-3, 5), 2))
        v = F(P(k2, x2) - P(k2, x1), x2 - x1)
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun $[{x1}, {x2}]$ aralığındaki ortalama değişim hızı kaçtır?", v, [P(turev(k2), x1), v + 1, P(k2, x2) - P(k2, x1), -v if v else 1],
                    ["Ortalama değişim hızı $\\frac{f(b) - f(a)}{b - a}$.", f"$\\frac{{{P(k2, x2)} - {isaretli(P(k2, x1))}}}{{{x2 - x1}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 21:
        c = r.randint(2, 6)
        n = r.randint(2, 5)
        v = F(-n * c, 1)
        return Soru(f"$f(x) = \\frac{{{c}}}{{x^{{{n}}}}}$ olduğuna göre $f'(1)$ kaçtır?", v, [F(n * c), F(-c), F(c, n), F(-n)], [f"$f(x) = {c}x^{{-{n}}}$, $f'(x) = -{n * c}x^{{-{n + 1}}}$.", f"$f'(1) = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()


@K.aile(kod="5.3", sinif=12, unite=U, formlar=22, sekil=(17, 18, 19, 20, 21), kazanim="Türevin uygulamaları: artan–azalan, ekstremum, optimizasyon")
def turev_uyg(r, f):
    x1, x2 = sorted(r.sample(range(-4, 5), 2))
    kontrol(x2 - x1 >= 1)
    # f'(x) = 3(x - x1)(x - x2) → f(x) = x^3 - 1.5(x1+x2)x^2 + 3x1x2 x + c
    c = r.randint(-5, 5)
    if f in (0, 1, 2, 3):
        kontrol((x1 + x2) % 2 == 0)
        k = [1, -3 * (x1 + x2) // 2, 3 * x1 * x2, c]
        if f == 0:
            v = P(k, x1)
            return Soru(f"$f(x) = {polinom(k)}$ fonksiyonunun yerel maksimum değeri kaçtır?", v, [P(k, x2), x1, v + 1, v - 1],
                        [f"$f'(x) = {polinom(turev(k))} = 3(x {'-' if x1 >= 0 else '+'} {abs(x1)})(x {'-' if x2 >= 0 else '+'} {abs(x2)})$.",
                         f"İşaret: $+, -, +$; yerel maksimum $x = {x1}$'de: $f({x1}) = {v}$.".replace(f"$x = {x1}$'de", f"$x = {x1}$ noktasında")], f"${v}$")
        if f == 1:
            v = P(k, x2)
            return Soru(f"$f(x) = {polinom(k)}$ fonksiyonunun yerel minimum değeri kaçtır?", v, [P(k, x1), x2, v + 1, v - 1],
                        [f"$f'(x) = {polinom(turev(k))}$; kökler ${x1}$ ve ${x2}$.", f"Yerel minimum $x = {x2}$ noktasında: $f({x2}) = {v}$."], f"${v}$")
        if f == 2:
            v = x2 - x1
            S = [x for x in range(x1, x2 + 1)]
            return Soru(f"$f(x) = {polinom(k)}$ fonksiyonunun azalan olduğu aralıkta kaç tam sayı vardır? (Uç noktalar dahil)", len(S), [len(S) - 1, len(S) + 1, x2 - x1 + 2, len(S) + 2],
                        [f"$f'(x) = 3(x - {isaretli(x1)})(x - {isaretli(x2)}) \\le 0$ iken $f$ azalandır: $[{x1}, {x2}]$.", f"Bu aralıkta ${len(S)}$ tam sayı."], f"${len(S)}$")
        v = x1 + x2
        return Soru(f"$f(x) = {polinom(k)}$ fonksiyonunun yerel ekstremum noktalarının apsisleri toplamı kaçtır?", v, [x1 * x2 if x1 * x2 != v else v + 1, -v if v else 2, v + 1, x2 - x1 if x2 - x1 != v else v - 1],
                    [f"$f'(x) = 0$: $x = {x1}$ ve $x = {x2}$.", f"Toplam: ${v}$."], f"${v}$")
    if f == 4:
        P_ = r.randint(10, 60) * 2
        x = F(P_, 4)
        v = x * x
        return Soru(f"Çevresi {P_} m olan dikdörtgen biçimindeki bir bahçenin alanı en çok kaç m² olabilir?", v, [v - 1, F(P_ * P_, 8), F(P_, 2) ** 2, v + 1],
                    [f"Kenarlar $x$ ve $\\frac{{{P_}}}{{2}} - x$; alan $A(x) = x({sayi(F(P_, 2))} - x)$.", f"$A'(x) = 0 \\Rightarrow x = {sayi(x)}$ (kare); alan ${sayi(v)}$ m²."], f"${sayi(v)}$ m²", bicim=lambda t: m(sayi(t)) + " m²")
    if f == 5:
        S = r.randint(10, 60)
        v = F(S * S, 4)
        return Soru(f"Toplamları {S} olan iki pozitif sayının çarpımı en çok kaç olabilir?", v, [F(S, 2), v - 1, S * S, v + S],
                    [f"Sayılar $x$ ve ${S} - x$; $f(x) = x({S} - x)$.", f"$f'(x) = {S} - 2x = 0 \\Rightarrow x = {sayi(F(S, 2))}$; en büyük çarpım ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 6:
        k2 = [r.choice([1, -1]), r.randint(-6, 6), r.randint(-9, 9)]
        a, b = sorted(r.sample(range(-4, 6), 2))
        degerler = [P(k2, a), P(k2, b)]
        tepe = F(-k2[1], 2 * k2[0])
        if a <= tepe <= b:
            degerler.append(P([F(x) for x in k2], tepe))
        tur = r.choice(["en büyük", "en küçük"])
        v = max(degerler) if tur == "en büyük" else min(degerler)
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun $[{a}, {b}]$ aralığındaki {tur} değeri kaçtır?", v,
                    [min(degerler) if tur == "en büyük" else max(degerler), P(k2, a) if P(k2, a) != v else v + 1, v + 2, v - 2],
                    [f"Kapalı aralıkta mutlak ekstremumlar uç noktalarda ya da $f'(x) = 0$ olan noktalarda bulunur.", f"Adaylar: " + ", ".join(f"${sayi(d)}$" for d in degerler) + f"; {tur} ${sayi(v)}$."], f"${sayi(v)}$")
    if f == 7:
        k2 = rkats(r, 3, 1)
        v = F(-k2[1], 3 * k2[0])
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun büküm noktasının apsisi kaçtır?", v, [F(k2[1], 3 * k2[0]), F(-k2[1], k2[0]), v + 1, F(-k2[2], 2)],
                    [f"$f''(x) = {polinom(turev(turev(k2)))} = 0$.", f"$x = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 8:
        a2, b2 = r.randint(1, 6), r.randint(-6, 6)
        c2 = r.choice([x for x in range(-6, 7) if x])
        tur = r.choice(["düşey", "yatay"])
        v = c2 if tur == "düşey" else a2
        return Soru(f"$f(x) = \\frac{{{dogrusal(a2, b2)}}}{{x {'-' if c2 > 0 else '+'} {abs(c2)}}}$ fonksiyonunun {tur} asimptotunun denklemi aşağıdakilerden hangisidir?",
                    cozum=[f"{'Düşey asimptot paydanın kökü' if tur == 'düşey' else 'Yatay asimptot, dereceler eşit olduğundan baş katsayılar oranı'}.", f"Sonuç: ${'x' if tur == 'düşey' else 'y'} = {v}$."],
                    sonuc=f"${'x' if tur == 'düşey' else 'y'} = {v}$", dogru=f"{'x' if tur == 'düşey' else 'y'} = {v}",
                    secenekler=[f"{'x' if tur == 'düşey' else 'y'} = {v}", f"{'x' if tur == 'düşey' else 'y'} = {-v}", f"{'y' if tur == 'düşey' else 'x'} = {v}", f"{'x' if tur == 'düşey' else 'y'} = {v + 1}", f"{'x' if tur == 'düşey' else 'y'} = 0" if v != 0 else "x = 1"],
                    bicim=lambda t: m(t), sirali=False)
    if f == 9:
        a2 = r.randint(1, 5)
        # f(x) = x^3 - 3a^2 x artan değil arası
        v = 2 * a2 + 1
        return Soru(f"$f(x) = x^{{3}} - {3 * a2 * a2}x$ fonksiyonunun azalan olduğu aralıkta kaç tam sayı vardır? (Uç noktalar dahil)", v, [v - 1, v + 1, 2 * a2, a2],
                    [f"$f'(x) = 3x^{{2}} - {3 * a2 * a2} \\le 0 \\Rightarrow -{a2} \\le x \\le {a2}$.", f"${v}$ tam sayı."], f"${v}$")
    if f == 10:
        mm = r.randint(1, 9)
        # f(x) = x^3 + m x her yerde artan için m ≥ 0; soru: x^3 - 3x^2 + mx artan → Δ ≤ 0: 36 - 12 m ≤ 0 → m ≥ 3
        a2 = r.randint(1, 4)
        sinir = F(3 * a2 * a2, 1)
        return Soru(f"$f(x) = x^{{3}} - {3 * a2}x^{{2}} + mx$ fonksiyonu her $x$ için artan olduğuna göre $m$ için alabileceği en küçük tam sayı değeri kaçtır?", sinir,
                    [sinir - 1, sinir + 1, 3 * a2, a2 * a2], [f"$f'(x) = 3x^{{2}} - {6 * a2}x + m \\ge 0$ her $x$ için: $\\Delta \\le 0$.", f"${36 * a2 * a2} - 12m \\le 0 \\Rightarrow m \\ge {sayi(sinir)}$."], f"${sayi(sinir)}$")
    if f == 11:
        L = r.randint(4, 20) * 2
        x = F(L, 6)
        kontrol(x.denominator == 1)
        V = (L - 2 * x) ** 2 * x
        return Soru(f"Kenarı {L} cm olan kare biçimindeki bir kartonun köşelerinden eşit kareler kesilip kenarlar katlanarak üstü açık bir kutu yapılıyor. Kutunun hacmi en çok olduğunda kesilen karenin bir kenarı kaç cm olur?", x,
                    [F(L, 4), F(L, 3), x + 1, F(L, 8) if F(L, 8) != x else x - 1], [f"Hacim $V(x) = x({L} - 2x)^{{2}}$.", f"$V'(x) = 0 \\Rightarrow x = \\frac{{{L}}}{{6}} = {sayi(x)}$ cm."], f"${sayi(x)}$ cm", bicim=lambda t: m(sayi(t)) + " cm")
    if f == 12:
        k2 = rkats(r, 2, r.choice([1, -1]))
        t0 = F(-k2[1], 2 * k2[0])
        v = P([F(x) for x in k2], t0)
        tur = "en küçük" if k2[0] > 0 else "en büyük"
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun alabileceği {tur} değer kaçtır?", v, [P(k2, 0), t0, v + 1, v - 1],
                    [f"$f'(x) = 0 \\Rightarrow x = {sayi(t0)}$.", f"$f({sayi(t0)}) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 13:
        a2 = r.randint(1, 5)
        b2 = r.randint(1, 5)
        dogru = f"x = {a2}"
        return Soru(f"$f(x) = \\frac{{x^{{2}} + {b2}}}{{x - {a2}}}$ fonksiyonunun düşey asimptotu aşağıdakilerden hangisidir?",
                    cozum=[f"Payda sıfır: $x = {a2}$ (pay sıfır değil)."], sonuc=f"${dogru}$", dogru=dogru, secenekler=[dogru, f"x = {-a2}", f"y = {a2}", f"x = {b2}" if b2 != a2 else f"x = {a2 + 1}", "y = 1"], bicim=lambda t: m(t), sirali=False)
    if f == 14:
        k2 = rkats(r, 2, 1)
        v = 0
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun kaç tane yerel ekstremum noktası vardır?", 1, [0, 2, 3, 4], ["İkinci dereceden fonksiyonun türevi birinci derecedir ve tek kökü vardır; işaret değiştirir.", "Bir yerel ekstremum (tepe noktası)."], "$1$", sirali=False,
                    secenekler=[1, 0, 2, 3, 4], bicim=lambda t: m(str(t)))
    if f == 15:
        h = r.randint(1, 5)
        hiz = r.randint(2, 10)
        # balon yarıçapı r = 2t → V = 4/3 π r^3 → dV/dt at t
        t = r.randint(1, 4)
        v = 4 * (hiz * t) ** 2 * hiz
        return Soru(f"Yarıçapı $r(t) = {hiz}t$ cm olarak büyüyen küre şeklindeki bir balonun hacmi $V = \\frac{{4}}{{3}}\\pi r^{{3}}$ ile verilir. $t = {t}$ saniyede hacmin değişim hızı kaç $\\pi$ cm³/s'dir?".replace("cm³/s'dir", "cm³/s olur"),
                    v, [4 * (hiz * t) ** 2, v // hiz, v + hiz, 4 * hiz * t], [f"$\\frac{{dV}}{{dt}} = 4\\pi r^{{2}} \\cdot \\frac{{dr}}{{dt}}$.", f"$r = {hiz * t}$, $\\frac{{dr}}{{dt}} = {hiz}$: $4\\pi \\cdot {(hiz * t) ** 2} \\cdot {hiz} = {v}\\pi$."], f"${v}\\pi$", bicim=lambda t: m(f"{t}\\pi"))
    if f == 16:
        a2 = r.randint(1, 4)
        k2 = [1, 0, -3 * a2 * a2, r.randint(-9, 9)]
        v = P(k2, -a2) - P(k2, a2)
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun yerel maksimum değeri ile yerel minimum değeri arasındaki fark kaçtır?", v, [v // 2, 2 * a2, v + 1, 4 * a2 ** 3 + 1],
                    [f"$f'(x) = 3x^{{2}} - {3 * a2 * a2} = 0 \\Rightarrow x = \\pm {a2}$.", f"$f(-{a2}) - f({a2}) = {v}$."], f"${v}$")
    # şekilli: türev grafiği (doğru/parabol) → f hakkında
    r1, r2 = sorted(r.sample(range(-4, 5), 2))
    kontrol(r2 - r1 >= 2)
    sek = ("fonksiyon", dict(egriler=[f"(x-({r1}))*(x-({r2}))"], xlim=(-6, 6), ylim=(-6, 8), noktalar=[(r1, 0, str(r1)), (r2, 0, str(r2))], xtik=list(range(-6, 7)), ytik=list(range(-6, 9))))
    ver = f"$f'$ grafiği $x$ eksenini ${r1}$ ve ${r2}$ noktalarında kesiyor; aralarında negatif, dışında pozitif."
    if f == 17:
        v = r1
        return Soru("Şekilde $y = f'(x)$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun yerel maksimum noktasının apsisi kaçtır?", v, [r2, 0, r1 + r2 if r1 + r2 != r1 else r1 - 1, r1 - 1],
                    [f"$f'$ işareti ${r1}$ noktasında $+$'dan $-$'ye geçer; burada $f$ yerel maksimumdur."], f"${r1}$", sekil=sek, verilenler=ver)
    if f == 18:
        v = r2
        return Soru("Şekilde $y = f'(x)$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun yerel minimum noktasının apsisi kaçtır?", v, [r1, 0, r1 + r2 if r1 + r2 != r2 else r2 + 1, r2 + 1],
                    [f"$f'$ işareti ${r2}$ noktasında $-$'den $+$'ya geçer; burada $f$ yerel minimumdur."], f"${r2}$", sekil=sek, verilenler=ver)
    if f == 19:
        S = [x for x in range(r1 + 1, r2)]
        v = len(S)
        return Soru("Şekilde $y = f'(x)$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun azalan olduğu açık aralıkta kaç tam sayı vardır?", v, [v + 1, v + 2, r2 - r1 + 1, v - 1 if v > 1 else v + 3],
                    [f"$f' < 0$ olan aralık $({r1}, {r2})$; $f$ burada azalan.", f"Tam sayılar: ${', '.join(map(str, S)) or 'yok'}$."], f"${v}$", sekil=sek, verilenler=ver)
    if f == 20:
        v = 2
        return Soru("Şekilde $y = f'(x)$ türev fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun kaç tane yerel ekstremum noktası vardır?", 2, [1, 0, 3, 4],
                    ["$f'$ iki noktada işaret değiştiriyor.", "İki yerel ekstremum."], "$2$", sirali=False, secenekler=[2, 1, 0, 3, 4], bicim=lambda t: m(str(t)), sekil=sek, verilenler=ver)
    x0 = r.choice([x for x in range(-5, 6) if x not in (r1, r2)])
    v = (x0 - r1) * (x0 - r2)
    return Soru(f"Şekilde $y = f'(x)$ türev fonksiyonunun grafiği verilmiştir ($f'(x) = (x - a)(x - b)$ biçiminde). $f$ eğrisinin $x = {x0}$ noktasındaki teğetinin eğimi kaçtır?", v,
                [v + 1, -v if v else 1, v - 1, x0], [f"Grafikten $f'(x) = (x - {isaretli(r1)})(x - {isaretli(r2)})$.", f"Eğim $f'({x0}) = {v}$."], f"${v}$", sekil=sek, verilenler=ver)


@K.aile(kod="6.1", sinif=12, unite=UI, formlar=24, sekil=(19, 20, 21, 22, 23), kazanim="Belirsiz ve belirli integral, alan")
def integral(r, f):
    k = rkats(r, r.randint(1, 3))
    a, b = sorted(r.sample(range(-3, 5), 2))
    Fk = integ(k)
    if f == 0:
        v = P(Fk, b) - P(Fk, a)
        return Soru(f"$\\int_{{{a}}}^{{{b}}} ({polinom(k)})\\,dx$ integralinin değeri kaçtır?", v, [P(k, b) - P(k, a), v + 1, -v if v else 2, v * 2 if v else 3],
                    [f"Bir ilkel: $F(x) = {polinom(Fk)}$.", f"$F({b}) - F({a}) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 1:
        c = r.randint(2, 6)
        e = r.randint(1, 5)
        dogru = f"\\frac{{{c}x^{{{e + 1}}}}}{{{e + 1}}} + C" if c % (e + 1) else f"{c // (e + 1) if c // (e + 1) != 1 else ''}x^{{{e + 1}}} + C"
        yanlis = [f"{c * e}x^{{{e - 1}}} + C" if e > 1 else f"{c} + C", f"{c}x^{{{e + 1}}} + C", f"\\frac{{{c}x^{{{e}}}}}{{{e}}} + C", f"{c}x^{{{e}}} + C", f"\\frac{{x^{{{e + 1}}}}}{{{e + 1}}} + C"]
        return Soru(f"$\\int {c}x^{{{e}}}\\,dx$ aşağıdakilerden hangisine eşittir?", cozum=["$\\int x^{n}\\,dx = \\frac{x^{n+1}}{n+1} + C$.", f"Sonuç: ${dogru}$."], sonuc=f"${dogru}$",
                    dogru=dogru, secenekler=[dogru] + [y for y in dict.fromkeys(yanlis) if y != dogru], bicim=lambda t: m(t), sirali=False)
    if f == 2:
        F0 = r.randint(-5, 5)
        x0 = r.randint(1, 3)
        # F'(x) = k, F(0) = F0 → F(x0)
        v = P(Fk, x0) + F0
        return Soru(f"$F'(x) = {polinom(k)}$ ve $F(0) = {F0}$ olduğuna göre $F({x0})$ kaçtır?", v, [P(Fk, x0), v + 1, P(k, x0) + F0, v - F0 if F0 else v + 2],
                    [f"$F(x) = {polinom(Fk)} + C$; $F(0) = C = {F0}$.", f"$F({x0}) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        r1, r2 = sorted(r.sample(range(-4, 5), 2))
        # alan y = -(x-r1)(x-r2) ile x ekseni
        v = F((r2 - r1) ** 3, 6)
        return Soru(f"$y = -(x {'-' if r1 >= 0 else '+'} {abs(r1)})(x {'-' if r2 >= 0 else '+'} {abs(r2)})$ parabolü ile $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?".replace("(x - 0)", "x").replace("(x + 0)", "x"), v,
                    [F((r2 - r1) ** 3, 3), F((r2 - r1) ** 2, 2), v + 1, F((r2 - r1) ** 3, 12)], [f"Kökler ${r1}$ ve ${r2}$; bu aralıkta parabol $x$ ekseninin üstünde.", f"Alan $= \\frac{{(b - a)^{{3}}}}{{6}} = \\frac{{{(r2 - r1) ** 3}}}{{6}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 4:
        c = r.randint(-5, 5)
        A1 = r.randint(-9, 9)
        A2 = r.randint(-9, 9)
        v = A1 + A2
        aa, bb, cc = sorted(r.sample(range(-5, 8), 3))
        return Soru(f"$\\int_{{{aa}}}^{{{bb}}} f(x)\\,dx = {A1}$ ve $\\int_{{{bb}}}^{{{cc}}} f(x)\\,dx = {A2}$ olduğuna göre $\\int_{{{aa}}}^{{{cc}}} f(x)\\,dx$ kaçtır?", v, [A1 - A2, A2 - A1 if A2 - A1 != A1 - A2 else v + 1, A1 * A2 if A1 * A2 != v else v - 1, v + 1],
                    ["Aralık birleştirme: $\\int_{a}^{b} + \\int_{b}^{c} = \\int_{a}^{c}$.", f"${A1} + {isaretli(A2)} = {v}$."], f"${v}$")
    if f == 5:
        A1 = r.randint(-9, 9)
        aa, bb = sorted(r.sample(range(-5, 8), 2))
        v = -A1
        return Soru(f"$\\int_{{{aa}}}^{{{bb}}} f(x)\\,dx = {A1}$ olduğuna göre $\\int_{{{bb}}}^{{{aa}}} f(x)\\,dx$ kaçtır?", v, [A1 if A1 != v else 1, 0, 2 * A1 if 2 * A1 != v else v + 2, v + 1],
                    ["Sınırlar yer değiştirince işaret değişir."], f"${v}$")
    if f == 6:
        A1 = r.randint(-9, 9)
        c = r.randint(2, 5)
        d = r.randint(-5, 5)
        aa, bb = sorted(r.sample(range(-3, 6), 2))
        v = c * A1 + d * (bb - aa)
        return Soru(f"$\\int_{{{aa}}}^{{{bb}}} f(x)\\,dx = {A1}$ olduğuna göre $\\int_{{{aa}}}^{{{bb}}} [{c}f(x) {'+' if d >= 0 else '-'} {abs(d)}]\\,dx$ kaçtır?".replace(" + 0]", "]").replace(" - 0]", "]"), v,
                    [c * A1 + d, c * A1, v + 1, A1 + d * (bb - aa)], [f"$\\int [cf + d]\\,dx = c\\int f\\,dx + d(b - a)$.", f"${c} \\cdot {isaretli(A1)} + {isaretli(d)} \\cdot {bb - aa} = {v}$."], f"${v}$")
    if f == 7:
        c = r.randint(2, 6)
        ic = rkats(r, 1, 1)
        n = r.randint(1, 3)
        # ∫ c (ic)^n * ic' dx dönüşüm → c (ic)^(n+1)/(n+1)
        aa, bb = 0, 1
        u0, u1 = P(ic, 0), P(ic, 1)
        v = F(c * (u1 ** (n + 1) - u0 ** (n + 1)), n + 1)
        return Soru(f"$\\int_{{0}}^{{1}} {c}({polinom(ic)})^{{{n}}}\\,dx$ integralinin değeri kaçtır?", v, [v + 1, F(c * (u1 ** n - u0 ** n), n), v * 2, -v if v else 1],
                    [f"$u = {polinom(ic)}$, $du = dx$.", f"$\\left[{c}\\frac{{u^{{{n + 1}}}}}{{{n + 1}}}\\right]_{{{u0}}}^{{{u1}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 8:
        c = r.randint(1, 6)
        dogru = f"{c}e^{{x}} + C" if c > 1 else "e^{x} + C"
        tur, sonuc_, yanlislar = r.choice([("e^{x}", f"{'' if c == 1 else c}e^{{x}} + C", [f"{c}xe^{{x}} + C", f"\\frac{{e^{{x}}}}{{{c}}} + C", f"{c}e^{{x+1}} + C", f"{c}\\ln x + C", f"e^{{{c}x}} + C"]),
                                          ("\\cos x", f"{'' if c == 1 else c}\\sin x + C", [f"-{c}\\sin x + C", f"{c}\\cos x + C", f"-{c}\\cos x + C", f"\\frac{{\\sin x}}{{{c}}} + C", f"{c}x\\sin x + C"]),
                                          ("\\sin x", f"-{'' if c == 1 else c}\\cos x + C", [f"{c}\\cos x + C", f"{c}\\sin x + C", f"-{c}\\sin x + C", f"\\frac{{\\cos x}}{{{c}}} + C", f"{c}x\\cos x + C"]),
                                          ("\\frac{1}{x}", f"{'' if c == 1 else c}\\ln|x| + C", [f"-\\frac{{{c}}}{{x^{{2}}}} + C", f"{c}x + C", f"\\frac{{{c}}}{{x}} + C", f"{c}e^{{x}} + C", f"\\ln({c}x) \\cdot x + C"])])
        return Soru(f"$\\int {'' if c == 1 else c}{tur}\\,dx$ aşağıdakilerden hangisine eşittir?".replace("\\int \\frac{1}{x}", "\\int \\frac{1}{x}").replace(f"\\int {c}\\frac{{1}}{{x}}", f"\\int \\frac{{{c}}}{{x}}"),
                    cozum=[f"Temel integral kuralı uygulanır.", f"Sonuç: ${sonuc_}$."], sonuc=f"${sonuc_}$", dogru=sonuc_, secenekler=[sonuc_] + [y for y in dict.fromkeys(yanlislar) if y != sonuc_],
                    bicim=lambda t: m(t), sirali=False)
    if f == 9:
        c = r.randint(1, 4)
        bb = r.randint(1, 4)
        v = F(c * bb * bb, 2)
        return Soru(f"$\\int_{{0}}^{{{bb}}} {c}x\\,dx$ integralinin değeri kaçtır?".replace("{1}x", "{}x"), v, [c * bb, c * bb * bb, v + 1, F(c * bb, 2)],
                    [f"$\\int {c}x\\,dx = \\frac{{{c}x^{{2}}}}{{2}}$.", f"$\\frac{{{c} \\cdot {bb * bb}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", zorluk=1)
    if f == 10:
        mm = r.randint(1, 4)
        # y = x^2 ve y = m x arasındaki alan = m^3/6
        v = F(mm ** 3, 6)
        return Soru(f"$y = x^{{2}}$ eğrisi ile $y = {mm if mm > 1 else ''}x$ doğrusu arasında kalan bölgenin alanı kaç birimkaredir?", v, [F(mm ** 3, 3), F(mm ** 2, 2), v + 1, F(mm ** 3, 2)],
                    [f"Kesişim: $x = 0$ ve $x = {mm}$.", f"Alan $= \\int_{{0}}^{{{mm}}} ({mm if mm > 1 else ''}x - x^{{2}})\\,dx = \\frac{{{mm ** 3}}}{{2}} - \\frac{{{mm ** 3}}}{{3}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 11:
        c = r.randint(1, 5)
        n = r.randint(2, 6)
        dx = F(c, n)
        # sol uç Riemann toplamı f(x)=x, [0,c], n parça
        v = sum(dx * (i * dx) for i in range(n))
        return Soru(f"$f(x) = x$ fonksiyonunun $[0, {c}]$ aralığındaki integrali, aralık {n} eş parçaya bölünüp sol uç noktalar kullanılarak Riemann toplamıyla yaklaşık hesaplanıyor. Bu toplam kaçtır?", v,
                    [F(c * c, 2), v + dx, sum(dx * ((i + 1) * dx) for i in range(n)), v * 2], [f"Parça genişliği $\\Delta x = {sayi(dx)}$; sol uçlar $0, {sayi(dx)}, \\ldots$.", f"Toplam $= \\Delta x \\cdot (0 + {sayi(dx)} + \\cdots) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 12:
        c = r.randint(1, 5)
        v = c
        return Soru(f"$\\int_{{0}}^{{\\pi/2}} {c if c > 1 else ''}\\cos x\\,dx$ integralinin değeri kaçtır?", c, [0, -c, c * 2, F(c, 2)], [f"$\\int \\cos x\\,dx = \\sin x$.", f"${c}(\\sin \\frac{{\\pi}}{{2}} - \\sin 0) = {c}$."], f"${c}$")
    if f == 13:
        e_ = r.randint(1, 3)
        v = F(1)
        return Soru(f"$\\int_{{1}}^{{e^{{{e_}}}}} \\frac{{1}}{{x}}\\,dx$ integralinin değeri kaçtır?".replace("e^{1}", "e"), e_, [e_ + 1, 1 if e_ != 1 else 2, F(1, e_) if e_ != 1 else 0, e_ * 2],
                    ["$\\int \\frac{1}{x}\\,dx = \\ln|x|$.", f"$\\ln e^{{{e_}}} - \\ln 1 = {e_}$."], f"${e_}$")
    if f == 14:
        k2 = rkats(r, 1)
        aa, bb = sorted(r.sample(range(-3, 5), 2))
        v = P(integ(k2), bb) - P(integ(k2), aa)
        ort = F(v, bb - aa)
        return Soru(f"$f(x) = {polinom(k2)}$ fonksiyonunun $[{aa}, {bb}]$ aralığındaki ortalama değeri kaçtır?", ort, [v, ort + 1, F(P(k2, aa) + P(k2, bb), 1), -ort if ort else 1],
                    ["Ortalama değer $\\frac{1}{b - a}\\int_{a}^{b} f(x)\\,dx$.", f"$\\frac{{{sayi(v)}}}{{{bb - aa}}} = {sayi(ort)}$."], f"${sayi(ort)}$")
    if f == 15:
        c = r.randint(2, 5)
        aa = r.randint(1, 4)
        v = F(2 * aa ** 3 * c, 3)
        return Soru(f"$\\int_{{-{aa}}}^{{{aa}}} {c}x^{{2}}\\,dx$ integralinin değeri kaçtır?", v, [0, v / 2, F(c * aa ** 3, 3) * 4, v + 1], [f"Çift fonksiyon: $2\\int_{{0}}^{{{aa}}} {c}x^{{2}}\\,dx$.", f"$2 \\cdot \\frac{{{c} \\cdot {aa ** 3}}}{{3}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 16:
        c = r.randint(2, 6)
        aa = r.randint(1, 5)
        return Soru(f"$\\int_{{-{aa}}}^{{{aa}}} {c}x^{{3}}\\,dx$ integralinin değeri kaçtır?", 0, [c * aa ** 4, F(c * aa ** 4, 2), 1, -c], ["Tek fonksiyonun simetrik aralıktaki integrali $0$'dır.".replace("$0$'dır", "sıfırdır")], "$0$")
    if f == 17:
        hiz = rkats(r, 1, r.randint(1, 4))
        kontrol(hiz[1] >= 0)
        t = r.randint(2, 6)
        v = P(integ(hiz), t)
        return Soru(f"Hızı $v(t) = {polinom(hiz, 't')}$ m/s olan bir hareketlinin ilk {t} saniyede aldığı yol kaç metredir?", v, [P(hiz, t) * t, P(hiz, t), v + 1, v * 2],
                    ["Yol, hızın zamana göre integralidir.", f"$\\int_{{0}}^{{{t}}} ({polinom(hiz, 't')})\\,dt = {sayi(v)}$ m."], f"${sayi(v)}$ m", bicim=lambda x: m(sayi(x)) + " m")
    if f == 18:
        c = r.randint(1, 5)
        n = r.randint(2, 4)
        v = F(c, n + 1)
        return Soru(f"$\\int_{{0}}^{{1}} {c if c > 1 else ''}x^{{{n}}}\\,dx$ integralinin değeri kaçtır?", v, [F(c, n), F(c * n), v + 1, F(1, n + 1) if F(1, n + 1) != v else v * 2],
                    [f"$\\int x^{{{n}}}\\,dx = \\frac{{x^{{{n + 1}}}}}{{{n + 1}}}$.", f"${c} \\cdot \\frac{{1}}{{{n + 1}}} = {sayi(v)}$."], f"${sayi(v)}$")
    # şekilli: parçalı doğrusal grafik altında alan / hız-zaman
    xs = [0, r.randint(1, 3)]
    xs.append(xs[-1] + r.randint(1, 3))
    xs.append(xs[-1] + r.randint(1, 3))
    ys = [r.randint(0, 4), r.randint(1, 6), r.randint(1, 6), r.randint(0, 4)]
    alan = sum(F((ys[i] + ys[i + 1]) * (xs[i + 1] - xs[i]), 2) for i in range(3))
    sek = ("fonksiyon", dict(egriler=[(xs, ys, "-o")], xlim=(0, xs[-1] + 1), ylim=(0, max(ys) + 2), xtik=list(range(0, xs[-1] + 2)), ytik=list(range(0, max(ys) + 3))))
    ver = "Kırık çizgi noktaları: " + ", ".join(f"$({x}, {y})$" for x, y in zip(xs, ys)) + "."
    if f in (19, 20):
        return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\int_{{0}}^{{{xs[-1]}}} f(x)\\,dx$ kaçtır?", alan, [alan + 1, alan * 2, alan - 1, sum(ys)],
                    ["Belirli integral, grafik ile $x$ ekseni arasındaki alana eşittir (grafik eksenin üstünde).", "Bölgeyi yamuklara ayır: " + " + ".join(f"$\\frac{{({ys[i]} + {ys[i + 1]}) \\cdot {xs[i + 1] - xs[i]}}}{{2}}$" for i in range(3)) + f" $= {sayi(alan)}$."],
                    f"${sayi(alan)}$", sekil=sek, verilenler=ver)
    if f in (21, 22):
        sek2 = ("fonksiyon", dict(egriler=[(xs, ys, "-o")], xlim=(0, xs[-1] + 1), ylim=(0, max(ys) + 2), xtik=list(range(0, xs[-1] + 2)), ytik=list(range(0, max(ys) + 3)), xlabel="t (s)", ylabel="v (m/s)"))
        return Soru(f"Şekilde bir hareketlinin hız-zaman grafiği verilmiştir. Hareketli $0$ ile ${xs[-1]}$. saniyeler arasında kaç metre yol almıştır?", alan, [alan + 2, alan * 2, max(ys) * xs[-1], alan - 1],
                    ["Hız-zaman grafiğinin altındaki alan yer değiştirmeyi (yolu) verir.", f"Alan: ${sayi(alan)}$ m."], f"${sayi(alan)}$ m", bicim=lambda x: m(sayi(x)) + " m", sekil=sek2, verilenler=ver)
    i = r.randrange(3)
    v = F((ys[i] + ys[i + 1]) * (xs[i + 1] - xs[i]), 2)
    return Soru(f"Şekilde grafiği verilen $y = f(x)$ fonksiyonu için $\\int_{{{xs[i]}}}^{{{xs[i + 1]}}} f(x)\\,dx$ kaçtır?", v, [v + 1, v * 2, alan, v - 1 if v > 1 else v + 2],
                [f"$[{xs[i]}, {xs[i + 1]}]$ aralığındaki bölge bir yamuktur.", f"$\\frac{{({ys[i]} + {ys[i + 1]}) \\cdot {xs[i + 1] - xs[i]}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$", sekil=sek, verilenler=ver)
