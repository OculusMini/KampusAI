"""Matematik Ünite 5–8 (Adım 2) hesaplanmış bilgi kategorileri — her değer kodla doğrulanır."""
import math
import random
from fractions import Fraction as F

from bilgi_mat import h, sec, kesir, ondalik


def pi_(x):
    x = F(x)
    return "\\pi" if x == 1 else f"{kesir(x)}\\pi"


def k2_ikilik(n_hedef):
    out = []
    for n in sorted(range(2, 600), key=lambda x: h(f"ik-{x}"))[:n_hedef]:
        b = bin(n)[2:]
        assert int(b, 2) == n
        terim = " + ".join(f"2^{{{len(b) - 1 - i}}}" for i, c in enumerate(b) if c == "1")
        out.append(dict(kod="MAT-M17", anahtar=f"{n} sayısının ikilik gösterimi", soru=f"{n} sayısı ikilik tabanda nasıl yazılır?",
                        bilgi=sec([f"$({n})_{{10}} = ({b})_2$ olur.", f"{n} sayısının ikilik gösterimi ${b}_2$ olur."], str(n)),
                        aciklama=f"${n} = {terim}$ olduğundan ilgili basamaklara 1, diğerlerine 0 yazılır."))
    return out


def k2_sabit():
    out = []
    for n in range(0, 13):
        out.append(dict(kod="MAT-M17", anahtar=f"{n} elemanlı kümenin alt küme sayısı", soru=f"{n} elemanlı bir kümenin kaç alt kümesi vardır?",
                        bilgi=f"{n} elemanlı bir kümenin ${2 ** n}$ alt kümesi vardır.", aciklama=f"Alt küme sayısı $2^{{{n}}} = {2 ** n}$ olur."))
    for n in range(3, 13):
        for rr in range(2, min(5, n) + 1):
            v = math.perm(n, rr)
            assert v == math.factorial(n) // math.factorial(n - rr)
            out.append(dict(kod="MAT-M18", anahtar=f"P({n}, {rr})", soru=f"$P({n}, {rr})$ kaçtır?", bilgi=f"$P({n}, {rr}) = {v}$ olur.",
                            aciklama=f"$P({n}, {rr}) = " + " \\cdot ".join(str(n - i) for i in range(rr)) + f" = {v}$ bulunur."))
    for n in range(3, 11):
        out.append(dict(kod="MAT-M18", anahtar=f"{n} kişinin yuvarlak masaya oturuşu", soru=f"{n} kişi yuvarlak bir masaya kaç farklı şekilde oturabilir?",
                        bilgi=f"{n} kişi yuvarlak bir masaya ${math.factorial(n - 1)}$ farklı şekilde oturabilir (dönmeler aynı sayıldığında).",
                        aciklama=f"Dairesel permütasyon: $({n} - 1)! = {math.factorial(n - 1)}$."))
    _gorulen_desen = set()
    for kel in ["ANKARA", "ADANA", "MATEMATİK", "ARABA", "TOKAT", "KELEBEK", "SAMSUN", "ÇANAKKALE", "TARLA", "KAPADOKYA", "ESKİŞEHİR",
                "KARAKAR", "KARABÜK", "BİLECİK", "MALATYA", "ERZİNCAN", "ANTALYA", "KASTAMONU", "AKSARAY", "KIRKLARELİ"]:
        say = {c: kel.count(c) for c in set(kel)}
        desen = (len(kel), tuple(sorted(say.values())))
        if desen in _gorulen_desen:      # aynı formül ve sonuç veren ikinci kelime yakın tekrar olur
            continue
        _gorulen_desen.add(desen)
        v = math.factorial(len(kel)) // math.prod(math.factorial(k) for k in say.values())
        tekrar = {c: k for c, k in say.items() if k > 1}
        payda = " \\cdot ".join(f"{k}!" for c, k in sorted(tekrar.items())) or "1"
        out.append(dict(kod="MAT-M18", anahtar=f"{kel} kelimesinin harfleriyle diziliş sayısı", soru=f"\"{kel}\" kelimesinin harfleriyle kaç farklı diziliş yapılabilir?",
                        bilgi=f"\"{kel}\" kelimesinin harfleriyle $\\frac{{{len(kel)}!}}{{{payda}}} = {v}$ farklı diziliş yapılabilir.",
                        aciklama=f"${len(kel)}$ harften tekrar edenler dikkate alınır: $\\frac{{{len(kel)}!}}{{{payda}}} = {v}$."))
    for n in range(1, 16):
        out.append(dict(kod="MAT-M19", anahtar=f"Pascal üçgeninin {n}. satırının toplamı", soru=f"En üstteki 1 sayısı 0. satır sayılırsa Pascal üçgeninin {n}. satırındaki sayıların toplamı kaçtır?",
                        bilgi=f"En üstteki 1 sayısı 0. satır sayıldığında Pascal üçgeninin {n}. satırındaki sayıların toplamı ${2 ** n}$ olur.", aciklama=f"$\\sum_{{r=0}}^{{{n}}} \\binom{{{n}}}{{r}} = 2^{{{n}}} = {2 ** n}$."))
    for p in range(5, 100, 5):
        aci = F(p * 360, 100)
        out.append(dict(kod="MAT-M20", anahtar=f"yüzde {p} payın daire grafiğindeki açısı", soru=f"Daire grafiğinde bütünün yüzde {p}'ini gösteren dilimin merkez açısı kaç derecedir?",
                        bilgi=f"Daire grafiğinde bütünün yüzde {p}'ini gösteren dilimin merkez açısı ${kesir(aci)}^\\circ$ olur.",
                        aciklama=f"$360^\\circ \\cdot \\frac{{{p}}}{{100}} = {kesir(aci)}^\\circ$."))
    r = random.Random("m21")
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M21"]) < 40:
        xs = tuple(sorted(r.sample(range(1, 40), r.choice([3, 4, 5]))))
        if xs in gor or sum(xs) % len(xs):
            continue
        gor.add(xs)
        med = F(xs[len(xs) // 2]) if len(xs) % 2 else F(xs[len(xs) // 2 - 1] + xs[len(xs) // 2], 2)
        out.append(dict(kod="MAT-M21", anahtar=f"{xs} verilerinin ortalaması ve medyanı", soru=f"{', '.join(map(str, xs))} verilerinin aritmetik ortalaması ve medyanı nedir?",
                        bilgi=f"{', '.join(map(str, xs))} verilerinin aritmetik ortalaması ${sum(xs) // len(xs)}$, medyanı ${kesir(med)}$ olur.",
                        aciklama=f"Ortalama $\\frac{{{sum(xs)}}}{{{len(xs)}}} = {sum(xs) // len(xs)}$; sıralı verilerin ortası ${kesir(med)}$."))
    for s in range(1, 21):
        out.append(dict(kod="MAT-M22", anahtar=f"standart sapması {s} olan verinin varyansı", soru=f"Standart sapması {s} olan bir veri grubunun varyansı kaçtır?",
                        bilgi=f"Standart sapması {s} olan bir veri grubunun varyansı ${s * s}$ olur.", aciklama=f"Varyans standart sapmanın karesidir: ${s}^2 = {s * s}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M22"]) < 50:
        xs = tuple(r.sample(range(5, 99), r.randint(4, 7)))
        if xs in gor:
            continue
        gor.add(xs)
        out.append(dict(kod="MAT-M22", anahtar=f"{xs} verilerinin açıklığı", soru=f"{', '.join(map(str, xs))} verilerinin açıklığı kaçtır?",
                        bilgi=f"{', '.join(map(str, xs))} verilerinin açıklığı ${max(xs) - min(xs)}$ olur.", aciklama=f"En büyük ${max(xs)}$, en küçük ${min(xs)}$: ${max(xs)} - {min(xs)} = {max(xs) - min(xs)}$."))
    for t in range(2, 13):
        u = sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == t)
        out.append(dict(kod="MAT-M24", anahtar=f"iki zarın toplamının {t} olma olasılığı", soru=f"İki zar atıldığında toplamın {t} olma olasılığı kaçtır?",
                        bilgi=f"İki zar atıldığında üst yüzlerdeki sayıların toplamının {t} olma olasılığı ${kesir(F(u, 36))}$ olur.",
                        aciklama=f"36 eşit olasılıklı sonucun ${u}$ tanesinde toplam {t} olur."))
    for n in range(2, 7):
        for k in range(0, n + 1):
            v = F(math.comb(n, k), 2 ** n)
            out.append(dict(kod="MAT-M24", anahtar=f"{n} para atışında tam {k} tura olasılığı", soru=f"Bir madeni para {n} kez atıldığında tam {k} tura gelme olasılığı kaçtır?",
                            bilgi=f"Bir madeni para {n} kez atıldığında tam {k} tura gelme olasılığı ${kesir(v)}$ olur.",
                            aciklama=f"$\\frac{{\\binom{{{n}}}{{{k}}}}}{{2^{{{n}}}}} = \\frac{{{math.comb(n, k)}}}{{{2 ** n}}} = {kesir(v)}$."))
    for n in (4, 6, 8, 10, 12, 20):
        e = F(n + 1, 2)
        out.append(dict(kod="MAT-M26", anahtar=f"{n} yüzlü zarın beklenen değeri", soru=f"Yüzleri 1'den {n}'e kadar numaralı hilesiz bir zarın beklenen değeri kaçtır?",
                        bilgi=f"Yüzleri 1'den {n}'e kadar numaralı hilesiz bir zarın beklenen değeri ${ondalik(e)}$ olur.",
                        aciklama=f"$E = \\frac{{1 + 2 + \\dots + {n}}}{{{n}}} = \\frac{{{n + 1}}}{{2}} = {ondalik(e)}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M27"]) < 40:
        x1, y1, x2, y2 = (r.randint(-9, 9) for _ in range(4))
        if (x1 + x2) % 2 or (y1 + y2) % 2 or (x1, y1, x2, y2) in gor or (x1, y1) == (x2, y2):
            continue
        gor.add((x1, y1, x2, y2))
        out.append(dict(kod="MAT-M27", anahtar=f"A({x1}, {y1}) ve B({x2}, {y2}) orta noktası", soru=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarının orta noktası nedir?",
                        bilgi=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarının orta noktası $M({(x1 + x2) // 2}, {(y1 + y2) // 2})$ olur.",
                        aciklama=f"$\\left(\\frac{{{x1} + {x2}}}{{2}}, \\frac{{{y1} + {y2}}}{{2}}\\right)$ hesaplanır."))
    for aci, eg in [(0, "0"), (30, "\\frac{\\sqrt{3}}{3}"), (45, "1"), (60, "\\sqrt{3}"), (120, "-\\sqrt{3}"), (135, "-1"), (150, "-\\frac{\\sqrt{3}}{3}")]:
        out.append(dict(kod="MAT-M27", anahtar=f"eğim açısı {aci}° olan doğrunun eğimi", soru=f"Eğim açısı ${aci}^\\circ$ olan doğrunun eğimi kaçtır?",
                        bilgi=f"Eğim açısı ${aci}^\\circ$ olan doğrunun eğimi ${eg}$ olur.", aciklama=f"$m = \\tan {aci}^\\circ = {eg}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M27"]) < 87:
        x1, y1, x2, y2 = (r.randint(-6, 6) for _ in range(4))
        if x1 == x2 or (x1, y1, x2, y2) in gor:
            continue
        gor.add((x1, y1, x2, y2))
        mm = F(y2 - y1, x2 - x1)
        n = y1 - mm * x1
        if mm == 0:
            continue
        denk = f"y = {kesir(mm)}x" + (f" + {kesir(n)}" if n > 0 else f" - {kesir(-n)}" if n < 0 else "")
        denk = denk.replace("y = 1x", "y = x").replace("y = -1x", "y = -x")
        out.append(dict(kod="MAT-M27", anahtar=f"A({x1}, {y1}) ve B({x2}, {y2}) noktalarından geçen doğru", soru=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun denklemi nedir?",
                        bilgi=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktalarından geçen doğrunun denklemi ${denk}$ olur.",
                        aciklama=f"Eğim $m = {kesir(mm)}$; $y - ({y1}) = {kesir(mm)}(x - ({x1}))$ düzenlenerek bulunur."))
    for rr in range(1, 26):
        out.append(dict(kod="MAT-M28", anahtar=f"yarıçapı {rr} olan çemberin çevresi ve dairenin alanı", soru=f"Yarıçapı {rr} birim olan çemberin çevresi ve dairenin alanı nedir?",
                        bilgi=f"Yarıçapı {rr} birim olan çemberin çevresi ${pi_(2 * rr)}$ birim, dairenin alanı ${pi_(rr * rr)}$ birimkare olur.",
                        aciklama=f"Çevre $2\\pi r = {pi_(2 * rr)}$, alan $\\pi r^2 = {pi_(rr * rr)}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M28"]) < 65:
        rr, aci = r.choice([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), r.choice([20, 30, 36, 40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270])
        if (rr, aci) in gor:
            continue
        gor.add((rr, aci))
        v = F(2 * rr * aci, 360)
        out.append(dict(kod="MAT-M28", anahtar=f"r = {rr}, {aci}° yay uzunluğu", soru=f"Yarıçapı {rr} birim olan çemberde ${aci}^\\circ$'lik merkez açının gördüğü yay kaç birimdir?",
                        bilgi=f"Yarıçapı {rr} birim olan çemberde ${aci}^\\circ$'lik merkez açının gördüğü yayın uzunluğu ${pi_(v)}$ birim olur.",
                        aciklama=f"$2\\pi \\cdot {rr} \\cdot \\frac{{{aci}}}{{360}} = {pi_(v)}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M28"]) < 95:
        a, b, rr = r.randint(-7, 7), r.randint(-7, 7), r.randint(1, 9)
        if (a, b, rr) in gor:
            continue
        gor.add((a, b, rr))
        D, E, Fc = -2 * a, -2 * b, a * a + b * b - rr * rr
        t = lambda k, v: (f" + {k}{v}" if k > 0 else f" - {-k}{v}") if k else ""
        out.append(dict(kod="MAT-M28", anahtar=f"x²+y²{D:+d}x{E:+d}y{Fc:+d}=0 çemberi", soru=f"$x^2 + y^2{t(D, 'x')}{t(E, 'y')}{t(Fc, '')} = 0$ çemberinin merkezi ve yarıçapı nedir?",
                        bilgi=f"$x^2 + y^2{t(D, 'x')}{t(E, 'y')}{t(Fc, '')} = 0$ çemberinin merkezi $M({a}, {b})$, yarıçapı ${rr}$ birimdir.",
                        aciklama=f"Merkez $\\left(-\\frac{{{D}}}{{2}}, -\\frac{{{E}}}{{2}}\\right)$; $r^2 = {f'({a})' if a < 0 else a}^2 + {f'({b})' if b < 0 else b}^2 - ({Fc}) = {rr * rr}$."))
    for a in range(1, 16):
        out.append(dict(kod="MAT-M29", anahtar=f"ayrıtı {a} olan küp", soru=f"Bir ayrıtı {a} birim olan küpün hacmi ve yüzey alanı nedir?",
                        bilgi=f"Bir ayrıtı {a} birim olan küpün hacmi ${a ** 3}$ birimküp, yüzey alanı ${6 * a * a}$ birimkare olur.", aciklama=f"$a^3 = {a ** 3}$ ve $6a^2 = {6 * a * a}$."))
    for rr in range(1, 13):
        out.append(dict(kod="MAT-M29", anahtar=f"yarıçapı {rr} olan küre", soru=f"Yarıçapı {rr} birim olan kürenin hacmi ve yüzey alanı nedir?",
                        bilgi=f"Yarıçapı {rr} birim olan kürenin hacmi ${pi_(F(4 * rr ** 3, 3))}$ birimküp, yüzey alanı ${pi_(4 * rr * rr)}$ birimkare olur.",
                        aciklama=f"$\\frac{{4}}{{3}}\\pi r^3 = {pi_(F(4 * rr ** 3, 3))}$ ve $4\\pi r^2 = {pi_(4 * rr * rr)}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M29"]) < 47:
        rr, hh = r.randint(1, 9), r.randint(2, 15)
        if (rr, hh) in gor:
            continue
        gor.add((rr, hh))
        out.append(dict(kod="MAT-M29", anahtar=f"r = {rr}, h = {hh} silindir", soru=f"Taban yarıçapı {rr}, yüksekliği {hh} birim olan silindirin hacmi nedir?",
                        bilgi=f"Taban yarıçapı {rr}, yüksekliği {hh} birim olan dik dairesel silindirin hacmi ${pi_(rr * rr * hh)}$ birimküp olur.",
                        aciklama=f"$\\pi r^2 h = \\pi \\cdot {rr * rr} \\cdot {hh} = {pi_(rr * rr * hh)}$."))
    for rr, hh, l in [(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13), (9, 12, 15), (12, 9, 15), (8, 15, 17), (15, 8, 17), (7, 24, 25), (24, 7, 25)]:
        out.append(dict(kod="MAT-M29", anahtar=f"r = {rr}, h = {hh} koni", soru=f"Taban yarıçapı {rr}, yüksekliği {hh} birim olan koninin ana doğrusu, yanal alanı ve hacmi nedir?",
                        bilgi=f"Taban yarıçapı {rr}, yüksekliği {hh} birim olan dik dairesel koninin ana doğrusu ${l}$, yanal alanı ${pi_(rr * l)}$ ve hacmi ${pi_(F(rr * rr * hh, 3))}$ olur.",
                        aciklama=f"$l = \\sqrt{{{rr}^2 + {hh}^2}} = {l}$; yanal alan $\\pi r l$; hacim $\\frac{{1}}{{3}}\\pi r^2 h$."))
    for a, b, c, d in [(1, 2, 2, 3), (2, 3, 6, 7), (1, 4, 8, 9), (4, 4, 7, 9), (2, 6, 9, 11), (6, 6, 7, 11), (3, 4, 12, 13), (2, 10, 11, 15), (2, 5, 14, 15), (2, 4, 4, 6), (4, 8, 8, 12), (3, 6, 6, 9)]:
        assert a * a + b * b + c * c == d * d
        out.append(dict(kod="MAT-M29", anahtar=f"{a}×{b}×{c} prizmasının cisim köşegeni", soru=f"Ayrıtları {a}, {b} ve {c} birim olan dikdörtgenler prizmasının cisim köşegeni kaç birimdir?",
                        bilgi=f"Ayrıtları {a}, {b} ve {c} birim olan dikdörtgenler prizmasının cisim köşegeni ${d}$ birimdir.",
                        aciklama=f"$\\sqrt{{{a * a} + {b * b} + {c * c}}} = \\sqrt{{{d * d}}} = {d}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M30"]) < 30:
        a, b, c, x0 = r.randint(1, 4), r.randint(-6, 6), r.randint(-9, 9), r.randint(-4, 4)
        if (a, b, c, x0) in gor:
            continue
        gor.add((a, b, c, x0))
        v = a * x0 * x0 + b * x0 + c
        ifade = f"{a if a > 1 else ''}x^2" + (f" + {b}x" if b > 0 else f" - {-b}x" if b < 0 else "") + (f" + {c}" if c > 0 else f" - {-c}" if c < 0 else "")
        ifade = ifade.replace(" + 1x", " + x").replace(" - 1x", " - x")
        out.append(dict(kod="MAT-M30", anahtar=f"lim x→{x0} ({ifade})", soru=f"$\\lim_{{x \\to {x0}}} ({ifade})$ kaçtır?", bilgi=f"$\\lim_{{x \\to {x0}}} ({ifade}) = {v}$ olur.",
                        aciklama=f"Polinom sürekli olduğundan $x = {x0}$ yazılır: ${v}$."))
    gor = set()
    while len([o for o in out if o["kod"] == "MAT-M30"]) < 60:
        a, n = r.randint(1, 9), r.randint(2, 7)
        if (a, n) in gor:
            continue
        gor.add((a, n))
        katsayi = F(a, n + 1)
        out.append(dict(kod="MAT-M30", anahtar=f"∫{a}x^{n} dx", soru=f"$\\int {a if a > 1 else ''}x^{{{n}}} \\, dx$ integrali nedir?",
                        bilgi=f"$\\int {a if a > 1 else ''}x^{{{n}}} \\, dx = {kesir(katsayi) if katsayi != 1 else ''}x^{{{n + 1}}} + c$ olur.",
                        aciklama=f"Kuvvet kuralı: $\\int x^{{{n}}} dx = \\frac{{x^{{{n + 1}}}}}{{{n + 1}}} + c$; katsayı ${a}$ ile çarpılır."))
    return out


def k2_komb():
    out = []
    for n in range(4, 26):
        for rr in range(2, n // 2 + 1):
            v = math.comb(n, rr)
            out.append(dict(kod="MAT-M19", anahtar=f"C({n}, {rr})", soru=f"$\\binom{{{n}}}{{{rr}}}$ kaçtır?", bilgi=f"$\\binom{{{n}}}{{{rr}}} = {v}$ olur.",
                            aciklama=f"$\\binom{{{n}}}{{{rr}}} = \\frac{{{n}!}}{{{rr}! \\cdot {n - rr}!}} = {v}$; ayrıca $\\binom{{{n}}}{{{n - rr}}} = {v}$ olur."))
    return out


def k2_uzaklik(n_hedef):
    r = random.Random("uzak")
    out, gor = [], set()
    uclu = [(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (12, 16, 20), (7, 24, 25), (0, 5, 5), (0, 7, 7)]
    while len(out) < n_hedef:
        a, b, c = r.choice(uclu)
        if r.random() < 0.5:
            a, b = b, a
        x1, y1 = r.randint(-9, 9), r.randint(-9, 9)
        x2, y2 = x1 + r.choice([1, -1]) * a, y1 + r.choice([1, -1]) * b
        if (x1, y1, x2, y2) in gor or (x2, y2, x1, y1) in gor:
            continue
        gor.add((x1, y1, x2, y2))
        assert (x2 - x1) ** 2 + (y2 - y1) ** 2 == c * c
        out.append(dict(kod="MAT-M27", anahtar=f"A({x1}, {y1}) ile B({x2}, {y2}) arası uzaklık", soru=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktaları arasındaki uzaklık kaç birimdir?",
                        bilgi=f"$A({x1}, {y1})$ ve $B({x2}, {y2})$ noktaları arasındaki uzaklık ${c}$ birimdir.",
                        aciklama=f"$\\sqrt{{({x2 - x1})^2 + ({y2 - y1})^2}} = \\sqrt{{{c * c}}} = {c}$."))
    return out


def k2_turev(n_hedef):
    r = random.Random("turev")
    out, gor = [], set()
    while len(out) < n_hedef:
        a, n, b, x0 = r.randint(1, 5), r.randint(2, 5), r.randint(-6, 6), r.randint(-3, 3)
        if (a, n, b, x0) in gor:
            continue
        gor.add((a, n, b, x0))
        v = a * n * x0 ** (n - 1) + b
        ifade = f"{a if a > 1 else ''}x^{{{n}}}" + (f" + {b}x" if b > 0 else f" - {-b}x" if b < 0 else "")
        ifade = ifade.replace(" + 1x", " + x").replace(" - 1x", " - x")
        out.append(dict(kod="MAT-M30", anahtar=f"f(x) = {ifade}, f'({x0})", soru=f"$f(x) = {ifade}$ için $f'({x0})$ kaçtır?",
                        bilgi=f"$f(x) = {ifade}$ için $f'({x0}) = {v}$ olur.",
                        aciklama=f"$f'(x) = {a * n}x^{{{n - 1}}}" + (f" + {b}" if b > 0 else f" - {-b}" if b < 0 else "") + f"$; $x = {x0}$ yazılarak ${v}$ bulunur."))
    return out


def k2_integral(n_hedef):
    r = random.Random("integral")
    out, gor = [], set()
    while len(out) < n_hedef:
        n, a, b = r.randint(0, 3), r.randint(-2, 2), r.randint(1, 4)
        c = r.randint(1, 6)
        if a >= b or (n, a, b, c) in gor:
            continue
        v = F(c, n + 1) * (F(b) ** (n + 1) - F(a) ** (n + 1))
        gor.add((n, a, b, c))
        ifade = f"{c if c > 1 else ''}x^{{{n}}}" if n > 1 else (f"{c if c > 1 else ''}x" if n == 1 else f"{c}")
        out.append(dict(kod="MAT-M30", anahtar=f"∫ {a}..{b} {ifade} dx", soru=f"$\\int_{{{a}}}^{{{b}}} {ifade} \\, dx$ kaçtır?",
                        bilgi=f"$\\int_{{{a}}}^{{{b}}} {ifade} \\, dx = {kesir(v)}$ olur.",
                        aciklama=f"Bir ilkel $F(x) = {kesir(F(c, n + 1)) if F(c, n + 1) != 1 else ''}x^{{{n + 1}}}$; $F({b}) - F({a}) = {kesir(v)}$."))
    return out
