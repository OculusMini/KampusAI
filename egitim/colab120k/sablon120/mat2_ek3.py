"""Matematik II — ek aileler 3: değişimin matematiği (M30), sayma (M18), olasılık (M24), istatistik (M21, M22)."""
import math
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import kontrol, Tekrar

from .mat2y import KAYIT as K


def poli(*terimler):
    """[(katsayı, üs)] → LaTeX polinom."""
    p = []
    for k, u in terimler:
        if k == 0:
            continue
        kk = abs(k)
        govde = (f"{'' if kk == 1 and u else kk}" + ("" if u == 0 else "x" if u == 1 else f"x^{{{u}}}"))
        p.append(("- " if k < 0 else "+ ") + govde)
    s = " ".join(p)
    return s[2:] if s.startswith("+ ") else "-" + s[2:]


@K.aile(kod="MAT-M30", sinif=12, unite="Değişimin Matematiği", formlar=8, kazanim="Türev ve uygulamaları (ek)")
def turev2(r, f):
    if f == 0:
        a, n, b, mm, x0 = r.randint(1, 4), r.randint(3, 5), r.randint(-5, 5), 2, r.randint(-3, 3)
        v = a * n * x0 ** (n - 1) + b * mm * x0
        return Soru(f"$f(x) = {poli((a, n), (b, 2), (r.randint(-9, 9), 0))}$ olduğuna göre $f'({x0})$ kaçtır?", v,
                    [a * x0 ** n + b * x0 ** 2, v + a, a * n * x0 ** n], [f"$f'(x) = {poli((a * n, n - 1), (2 * b, 1))}$ (sabitin türevi 0).", f"$f'({x0}) = {v}$."], f"${v}$")
    if f == 1:
        a, b, c, x0 = r.randint(1, 3), r.randint(-6, 6), r.randint(-9, 9), r.randint(-3, 3)
        y0 = a * x0 * x0 + b * x0 + c
        mm = 2 * a * x0 + b
        n = y0 - mm * x0
        return Soru(f"$y = {poli((a, 2), (b, 1), (c, 0))}$ eğrisine $x = {x0}$ apsisli noktasından çizilen teğetin $y$ eksenini kestiği noktanın ordinatı kaçtır?", n,
                    [y0, mm, n + mm], [f"Değme noktası: $({x0}, {y0})$.", f"Teğetin eğimi: $y' = {2 * a}x {'+' if b >= 0 else '-'} {abs(b)}$ ⟹ $m = {mm}$.",
                                       f"Teğet: $y - ({y0}) = {mm}(x - ({x0}))$; $x = 0$ için $y = {n}$."], f"${n}$")
    if f == 2:
        a, b, c = r.choice([1, 2, 3, -1, -2]), r.randint(-12, 12), r.randint(-9, 9)
        x0 = F(-b, 2 * a)
        kontrol(x0.denominator == 1)
        y0 = a * x0 * x0 + b * x0 + c
        tur = "minimum" if a > 0 else "maksimum"
        return Soru(f"$f(x) = {poli((a, 2), (b, 1), (c, 0))}$ fonksiyonunun {tur} değeri kaçtır?", y0, [x0, c, y0 + a],
                    [f"$f'(x) = {2 * a}x {'+' if b >= 0 else '-'} {abs(b)} = 0$ ⟹ $x = {x0}$.", f"Baş katsayı {'pozitif' if a > 0 else 'negatif'} olduğundan bu nokta {tur}dur.",
                     f"$f({x0}) = {y0}$."], f"${y0}$")
    if f == 3:
        a, b, x0 = r.randint(1, 5), r.randint(-6, 6), r.randint(-3, 3)
        v = (x0 + b) + (x0 + a)
        return Soru(f"$f(x) = (x {'+' if a >= 0 else '-'} {abs(a)})(x {'+' if b >= 0 else '-'} {abs(b)})$ olduğuna göre $f'({x0})$ kaçtır?", v,
                    [(x0 + a) * (x0 + b), 2 * x0, v + 1], ["Çarpım kuralı: $(uv)' = u'v + uv'$.", f"$f'(x) = (x {'+' if b >= 0 else '-'} {abs(b)}) + (x {'+' if a >= 0 else '-'} {abs(a)})$.",
                                                           f"$f'({x0}) = {x0 + b} + {x0 + a} = {v}$."], f"${v}$")
    if f == 4:
        a, b, n, x0 = r.randint(1, 3), r.randint(-4, 4), r.randint(2, 4), r.randint(-2, 2)
        v = n * a * (a * x0 + b) ** (n - 1)
        return Soru(f"$f(x) = ({a if a > 1 else ''}x {'+' if b >= 0 else '-'} {abs(b)})^{{{n}}}$ olduğuna göre $f'({x0})$ kaçtır?", v,
                    [n * (a * x0 + b) ** (n - 1), (a * x0 + b) ** n, v * a if a > 1 else v + n], ["Zincir kuralı: $(u^n)' = n u^{n-1} u'$.",
                                                                                                f"$f'(x) = {n} \\cdot {a} \\cdot ({a if a > 1 else ''}x {'+' if b >= 0 else '-'} {abs(b)})^{{{n - 1}}}$.",
                                                                                                f"$f'({x0}) = {n * a} \\cdot ({a * x0 + b})^{{{n - 1}}} = {v}$."], f"${v}$")
    if f == 5:
        a, b, t0 = r.randint(1, 6), r.randint(-10, 20), r.randint(1, 8)
        v = 2 * a * t0 + b
        return Soru(f"Bir hareketlinin konumu $s(t) = {poli((a, 2), (b, 1)).replace("x", "t")}$ metre ($t$ saniye) ile veriliyor. $t = {t0}$ anındaki hızı kaç m/s'dir?", v,
                    [a * t0 * t0 + b * t0, 2 * a * t0, v + a], ["Hız, konum fonksiyonunun türevidir: $v(t) = s'(t)$.", f"$s'(t) = {2 * a}t {'+' if b >= 0 else '-'} {abs(b)}$.",
                                                                f"$v({t0}) = {v}$ m/s."], f"${v}$")
    if f == 6:
        a, b = r.choice([1, 2, 3]), r.randint(-12, 12)
        kontrol(b % (2 * a) == 0)
        x0 = F(-b, 2 * a)
        return Soru(f"$f(x) = {poli((a, 2), (b, 1), (r.randint(-5, 5), 0))}$ fonksiyonu hangi $x$ değerinden itibaren artandır? (Sınır değerini bulunuz.)", x0,
                    [-x0 if x0 else 1, b, x0 + 1], ["$f'(x) > 0$ olan aralıkta fonksiyon artandır.", f"$f'(x) = {2 * a}x {'+' if b >= 0 else '-'} {abs(b)} > 0$ ⟹ $x > {x0}$.",
                                                    f"Sınır değeri ${x0}$."], f"${x0}$")
    if f == 7:
        a, b, c, d, x0 = r.randint(1, 3), r.randint(-4, 4), r.randint(-6, 6), r.randint(-9, 9), r.randint(-2, 2)
        v = 3 * a * x0 * x0 + 2 * b * x0 + c
        return Soru(f"$f(x) = {poli((a, 3), (b, 2), (c, 1), (d, 0))}$ eğrisine $x = {x0}$ apsisli noktada çizilen teğetin eğimi kaçtır?", v,
                    [a * x0 ** 3 + b * x0 ** 2 + c * x0 + d, v + c, 3 * a * x0 * x0], ["Teğetin eğimi, türevin o noktadaki değeridir.", f"$f'(x) = {poli((3 * a, 2), (2 * b, 1), (c, 0))}$.",
                                                                                       f"$f'({x0}) = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT-M30", sinif=12, unite="Değişimin Matematiği", formlar=6, kazanim="İntegral (ek)")
def integral2(r, f):
    if f == 0:
        a, b, k = r.randint(1, 6), r.randint(-5, 9), r.randint(1, 6)
        v = F(a * k * k, 2) + b * k
        return Soru(f"$\\int_0^{{{k}}} ({poli((a, 1), (b, 0))}) \\, dx$ kaçtır?", v, [a * k + b, F(a * k * k, 2), v + k],
                    [f"İlkel: $F(x) = {sayi(F(a, 2))}x^2 {'+' if b >= 0 else '-'} {abs(b)}x$.", f"$F({k}) - F(0) = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 1:
        k = r.randint(1, 6)
        v = F(k ** 3, 3)
        return Soru(f"$y = x^2$ eğrisi, $x$ ekseni ve $x = {k}$ doğrusu arasında kalan bölgenin alanı kaç birimkaredir?", v, [k * k, F(k ** 3, 2), F(k * k, 3)],
                    [f"Alan $= \\int_0^{{{k}}} x^2 \\, dx$.", f"$= \\left[\\frac{{x^3}}{{3}}\\right]_0^{{{k}}} = {sayi(v)}$."], f"${sayi(v)}$", pozitif=True)
    if f == 2:
        a, b, c0, k = r.randint(1, 4), r.randint(-5, 5), r.randint(-9, 9), r.randint(1, 5)
        v = a * k * k + b * k + c0
        return Soru(f"$F'(x) = {poli((2 * a, 1), (b, 0))}$ ve $F(0) = {c0}$ olduğuna göre $F({k})$ kaçtır?", v, [a * k * k + b * k, v + c0, 2 * a * k + b],
                    [f"$F(x) = {poli((a, 2), (b, 1))} + c$.", f"$F(0) = c = {c0}$.", f"$F({k}) = {a * k * k} {'+' if b >= 0 else '-'} {abs(b) * k} {'+' if c0 >= 0 else '-'} {abs(c0)} = {v}$."], f"${v}$")
    if f == 3:
        k = r.randint(1, 6)
        a = r.randint(1, 5)
        v = F(k ** 3, 3) + a * k
        return Soru(f"$\\int_0^{{{k}}} (x^2 + {a}) \\, dx$ kaçtır?", v, [F(k ** 3, 3), k * k + a, v + a], [f"İlkel: $\\frac{{x^3}}{{3}} + {a}x$.", f"$\\frac{{{k}^3}}{{3}} + {a} \\cdot {k} = {sayi(v)}$."],
                    f"${sayi(v)}$", pozitif=True)
    if f == 4:
        k = r.randint(1, 6)
        v = F(k ** 3, 6)
        return Soru(f"$y = {k}x$ doğrusu ile $y = x^2$ parabolü arasında kalan kapalı bölgenin alanı kaç birimkaredir?", v, [F(k ** 3, 3), F(k * k, 2), F(k ** 3, 2)],
                    [f"Kesişim: $x^2 = {k}x$ ⟹ $x = 0$ veya $x = {k}$.", f"Alan $= \\int_0^{{{k}}} ({k}x - x^2) \\, dx = \\frac{{{k}^3}}{{2}} - \\frac{{{k}^3}}{{3}}$.", f"$= {sayi(v)}$."],
                    f"${sayi(v)}$", pozitif=True)
    if f == 5:
        a, b = r.randint(1, 4), r.randint(2, 6)
        kontrol(a < b)
        n = r.randint(1, 3)
        v = F(b ** (n + 1) - a ** (n + 1), n + 1)
        return Soru(f"$\\int_{{{a}}}^{{{b}}} x^{{{n}}} \\, dx$ kaçtır?".replace("x^{1}", "x"), v, [F(b ** n - a ** n, n), b ** (n + 1) - a ** (n + 1), v + 1],
                    [f"İlkel: $\\frac{{x^{{{n + 1}}}}}{{{n + 1}}}$.", f"$\\frac{{{b}^{{{n + 1}}} - {a}^{{{n + 1}}}}}{{{n + 1}}} = {sayi(v)}$."], f"${sayi(v)}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M30", sinif=12, unite="Değişimin Matematiği", formlar=6, kazanim="Limit (ek)")
def limit2(r, f):
    if f == 0:
        a = r.choice([x for x in range(-15, 16) if x])
        v = 2 * a
        return Soru(f"$\\lim_{{x \\to {a}}} \\frac{{x^2 - {a * a}}}{{x {'-' if a > 0 else '+'} {abs(a)}}}$ kaçtır?", v, [a, a * a, 0],
                    ["$\\frac{0}{0}$ belirsizliği vardır; pay çarpanlarına ayrılır.", f"$\\frac{{(x - ({a}))(x + ({a}))}}{{x - ({a})}} = x + ({a})$.", f"Limit: ${a} + ({a}) = {v}$."], f"${v}$")
    if f == 1:
        p, q = r.sample([x for x in range(-6, 7) if x], 2)
        v = p - q
        return Soru(f"$\\lim_{{x \\to {p}}} \\frac{{{poli((1, 2), (-(p + q), 1), (p * q, 0))}}}{{x {'-' if p > 0 else '+'} {abs(p)}}}$ kaçtır?", v, [p + q, p * q, -v if v else 1],
                    ["Pay çarpanlarına ayrılır.", f"${poli((1, 2), (-(p + q), 1), (p * q, 0))} = (x - ({p}))(x - ({q}))$.", f"Sadeleşince $x - ({q})$; $x = {p}$ için ${v}$."], f"${v}$")
    if f == 2:
        a, b = r.randint(1, 9), r.randint(1, 9)
        v = F(a, b)
        return Soru(f"$\\lim_{{x \\to \\infty}} \\frac{{{poli((a, 2), (r.randint(-9, 9), 1), (r.randint(-9, 9), 0))}}}{{{poli((b, 2), (r.randint(-9, 9), 1), (r.randint(1, 9), 0))}}}$ kaçtır?",
                    v, [F(b, a) if a != b else 2, 0, a], ["Pay ve paydanın dereceleri eşittir.", "Sonsuzdaki limit baş katsayıların oranıdır.", f"$\\frac{{{a}}}{{{b}}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 3:
        a = r.choice([x for x in range(-9, 10) if x])
        v = 3 * a * a
        return Soru(f"$\\lim_{{x \\to {a}}} \\frac{{x^3 - ({a ** 3})}}{{x - ({a})}}$ kaçtır?", v, [a * a, a ** 3, 2 * a * a],
                    ["$x^3 - a^3 = (x - a)(x^2 + ax + a^2)$.", f"Sadeleşince $x^2 + ({a})x + {a * a}$.", f"$x = {a}$ için $3 \\cdot {a * a} = {v}$."], f"${v}$")
    if f == 4:
        c, a, b, k = r.randint(-3, 3), r.randint(1, 4), r.randint(-5, 5), r.randint(-5, 5)
        yon = r.choice(["sağdan", "soldan"])
        v = (a * c + b) if yon == "soldan" else (c * c + k)
        return Soru(f"$f(x) = \\begin{{cases}} {a if a > 1 else ''}x {'+' if b >= 0 else '-'} {abs(b)}, & x < {c} \\\\ x^2 {'+' if k >= 0 else '-'} {abs(k)}, & x \\ge {c} \\end{{cases}}$ fonksiyonunun $x = {c}$ noktasındaki {yon} limiti kaçtır?",
                    v, [(c * c + k) if yon == "soldan" else (a * c + b), v + 1, c], [f"{yon.capitalize()} limitte $x$, {c}'ye {'büyük' if yon == 'sağdan' else 'küçük'} değerlerle yaklaşır; ilgili parça kullanılır.",
                                                                                      f"Limit: ${v}$."], f"${v}$")
    if f == 5:
        a = r.choice([1, 4, 9, 16, 25])
        v = F(1, 2 * math.isqrt(a))
        return Soru(f"$\\lim_{{x \\to 0}} \\frac{{\\sqrt{{x + {a}}} - {math.isqrt(a)}}}{{x}}$ kaçtır?", v, [F(1, math.isqrt(a)), F(1, 2), 0],
                    ["Pay ve payda eşlenikle çarpılır: $\\frac{(x + " + str(a) + ") - " + str(a) + "}{x(\\sqrt{x + " + str(a) + "} + " + str(math.isqrt(a)) + ")}$.",
                     f"Sadeleşince $\\frac{{1}}{{\\sqrt{{x + {a}}} + {math.isqrt(a)}}}$; $x = 0$ için ${sayi(v)}$."], f"${sayi(v)}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M18", sinif=10, unite="Sayma, Algoritma ve Bilişim", formlar=4, kazanim="Sayma (ek 2)")
def sayma3(r, f):
    if f == 0:
        n, k = r.randint(5, 12), r.randint(2, 4)
        v = math.perm(n, k)
        return Soru(f"{n} farklı harften, harfleri tekrar etmeyen {k} harfli kaç farklı şifre oluşturulabilir?", v, [math.comb(n, k), n ** k, math.perm(n, k - 1)],
                    ["Sıra önemli ve tekrar yok: permütasyon.", f"$P({n}, {k}) = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        h, d = r.choice([(1, 3), (2, 3), (2, 2), (3, 2), (1, 4)])
        v = 23 ** h * 10 ** d
        return Soru(f"{h} harf (23 harfli bir alfabeden) ve ardından {d} rakamdan oluşan, tekrarın serbest olduğu kaç farklı plaka kodu yazılabilir?", v,
                    [math.perm(23, h) * math.perm(10, d), 23 * h + 10 * d, 23 ** h + 10 ** d], [f"Harfler: $23^{{{h}}}$; rakamlar: $10^{{{d}}}$.", f"Çarpma ilkesi: ${v}$."], f"${v}$", pozitif=True)
    if f == 2:
        n = r.randint(3, 7)
        v = math.factorial(n) * 2
        return Soru(f"{n} kız ve {n} erkek öğrenci, kızlar ve erkekler sırayla (birer atlayarak) dizilecek biçimde düz bir sıraya kaç farklı şekilde dizilebilir?",
                    math.factorial(n) ** 2 * 2, [math.factorial(n) ** 2, math.factorial(2 * n), v], ["Dizilim K E K E … ya da E K E K … biçiminde başlayabilir (2 durum).",
                                                                                                     f"Kızlar kendi aralarında ${n}!$, erkekler ${n}!$ şekilde sıralanır.",
                                                                                                     f"Toplam: $2 \\cdot {n}! \\cdot {n}! = {math.factorial(n) ** 2 * 2}$."], f"${math.factorial(n) ** 2 * 2}$", pozitif=True)
    if f == 3:
        n = r.randint(3, 8)
        a = r.randint(2, 5)
        v = a ** n
        return Soru(f"{n} soruluk bir testte her sorunun {a} seçeneği vardır. Bütün sorular yanıtlanırsa yanıt anahtarı kaç farklı şekilde doldurulabilir?", v,
                    [a * n, n ** a, math.perm(a, min(a, n))], ["Her soru bağımsız olarak seçeneklerden biriyle yanıtlanır.", f"$\\underbrace{{{a} \\cdot \\ldots \\cdot {a}}}_{{{n}}} = {a}^{{{n}}} = {v}$."],
                    f"${v}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M22", sinif=10, unite="İstatistiksel Araştırma Süreci", formlar=4, kazanim="İstatistik (ek 3)")
def istatistik3(r, f):
    if f == 0:
        for _ in range(300):
            d = r.sample(range(-6, 7), 2)
            d.append(-sum(d))
            if len(set(d)) == 3 and abs(d[2]) <= 9 and sum(x * x for x in d) % 2 == 0:
                break
        else:
            raise Tekrar()
        ort = r.randint(10, 50)
        xs = [ort + x for x in d]
        v = sum(x * x for x in d) // 2
        return Soru(f"{', '.join(map(str, xs))} verilerinin varyansı kaçtır? (Varyans hesaplanırken $n - 1$ kullanılacaktır.)", v, [sum(x * x for x in d), F(sum(x * x for x in d), 3), max(xs) - min(xs)],
                    [f"Ortalama: ${ort}$.", "Sapma kareleri: " + ", ".join(f"${x * x}$" for x in d) + f"; toplam ${sum(x * x for x in d)}$.", f"Varyans: $\\frac{{{sum(x * x for x in d)}}}{{2}} = {v}$."],
                    f"${v}$", pozitif=True)
    if f == 1:
        s, k = r.randint(2, 9), r.randint(2, 5)
        return Soru(f"Her verisi {k} ile çarpılan bir veri grubunun yeni standart sapması {s * k} olmuştur. İlk veri grubunun standart sapması kaçtır?", s, [s * k * k, s * k - k, s + k],
                    ["Verileri $k$ ile çarpmak standart sapmayı $k$ katına çıkarır.", f"İlk standart sapma: $\\frac{{{s * k}}}{{{k}}} = {s}$."], f"${s}$", pozitif=True)
    if f == 2:
        deg = sorted(r.sample(range(1, 20), 5))
        frek = r.sample(range(1, 10), 5)
        mod = deg[frek.index(max(frek))]
        return Soru("Bir veri grubunun frekans tablosu: " + "; ".join(f"{x}: {k} kez" for x, k in zip(deg, frek)) + ". Bu verinin modu ile açıklığının toplamı kaçtır?", mod + deg[-1] - deg[0],
                    [mod, deg[-1] - deg[0], max(frek) + deg[-1] - deg[0]], [f"Mod en yüksek frekanslı değer: ${mod}$.", f"Açıklık: ${deg[-1]} - {deg[0]} = {deg[-1] - deg[0]}$.",
                                                                            f"Toplam: ${mod} + {deg[-1] - deg[0]} = {mod + deg[-1] - deg[0]}$."], f"${mod + deg[-1] - deg[0]}$", pozitif=True)
    if f == 3:
        n = r.choice([10, 12, 14, 16])
        deg = sorted(r.sample(range(1, 30), 4))
        for _ in range(200):
            frek = [r.randint(1, 6) for _ in deg]
            if sum(frek) == n:
                break
        else:
            raise Tekrar()
        veri = sorted(x for x, k in zip(deg, frek) for _ in range(k))
        med = F(veri[n // 2 - 1] + veri[n // 2], 2)
        return Soru("Frekans tablosu: " + "; ".join(f"{x} → {k}" for x, k in zip(deg, frek)) + ". Bu veri grubunun medyanı kaçtır?", med, [F(sum(veri), n), deg[1], deg[2]],
                    [f"Toplam frekans ${n}$; medyan {n // 2}. ve {n // 2 + 1}. verilerin ortalaması.", "Birikimli frekanslar: " + ", ".join(f"{x} → {sum(frek[:i + 1])}" for i, x in enumerate(deg)) + ".",
                     f"Medyan: $\\frac{{{veri[n // 2 - 1]} + {veri[n // 2]}}}{{2}} = {sayi(med)}$."], f"${sayi(med)}$", pozitif=True)
    raise Tekrar()


@K.aile(kod="MAT-M24", sinif=9, unite="Veriden Olasılığa", formlar=4, kazanim="Olasılık (ek 2)")
def olasilik4(r, f):
    if f == 0:
        n, k = r.choice([20, 24, 30, 36, 40, 48, 50, 60]), r.choice([3, 4, 5, 6])
        uyg = n - n // k
        v = F(uyg, n)
        return Soru(f"1'den {n}'e kadar numaralı kartlardan çekilen bir kartın {k} ile tam bölünmeme olasılığı kaçtır?", v, [F(n // k, n), F(1, k), v + F(1, n)],
                    [f"{k} ile bölünenler: ${n // k}$ tane.", f"Bölünmeyenler: ${n} - {n // k} = {uyg}$.", f"$P = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1), pozitif=True)
    if f == 1:
        a, b, c = r.randint(1, 9), r.randint(1, 9), r.randint(1, 9)
        v = F(a + b, a + b + c)
        return Soru(f"Bir torbada {a} kırmızı, {b} mavi ve {c} yeşil bilye vardır. Rastgele çekilen bir bilyenin yeşil olmama olasılığı kaçtır?", v,
                    [F(c, a + b + c), F(a, a + b + c), v + F(1, a + b + c)], [f"Yeşil olmayan: ${a} + {b} = {a + b}$.", f"$P = \\frac{{{a + b}}}{{{a + b + c}}} = {sayi(v)}$."],
                    f"${sayi(v)}$", aralik=(0, 1), pozitif=True)
    if f == 2:
        kel = r.choice(["DEFTER", "KALEM", "OKUL", "TAHTA", "SINAV", "BİLGİ", "KİTAP", "MASA", "ÖDEV", "SILGI".replace("I", "İ")])
        sesli = set("AEIİOÖUÜ")
        k = sum(c in sesli for c in kel)
        v = F(k, len(kel))
        return Soru(f"\"{kel}\" kelimesinin harflerinden rastgele seçilen birinin sesli harf olma olasılığı kaçtır?", v, [F(len(kel) - k, len(kel)), F(1, 2) if v != F(1, 2) else F(1, 3), F(k, 8)],
                    [f"Kelimede ${len(kel)}$ harf, bunların ${k}$ tanesi sesli.", f"$P = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1), pozitif=True)
    if f == 3:
        n = r.randint(3, 8)
        v = F(1, n)
        return Soru(f"{n} kişilik bir gruptan kura ile bir sözcü seçilecektir. Belirli bir kişinin sözcü seçilmeme olasılığı kaçtır?", 1 - v, [v, F(n - 2, n), F(1, 2) if 1 - v != F(1, 2) else F(1, 3)],
                    [f"Seçilme olasılığı $\\frac{{1}}{{{n}}}$.", f"Seçilmeme: $1 - \\frac{{1}}{{{n}}} = {sayi(1 - v)}$."], f"${sayi(1 - v)}$", aralik=(0, 1), pozitif=True)
    raise Tekrar()
