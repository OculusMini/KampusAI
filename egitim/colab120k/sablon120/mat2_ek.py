"""Matematik II — ek Maarif aileleri (Ünite 5–8 kapsam dengesi için)."""
import itertools
import math
import statistics
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.mat1_veri import _basamak_adimlari
from sablonlar.ortak import isim, kontrol, Tekrar

from .mat2y import KAYIT as K


def liste(xs):
    return ", ".join(str(x) for x in xs)


def fs(x):
    return f"${sayi(x)}$"


OL = dict(aralik=(0, 1), pozitif=True)


def metin_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: x, sirali=False)


# ------------------------------------------------------------------ M22
@K.aile(kod="MAT-M22", sinif=10, unite="İstatistiksel Araştırma Süreci", formlar=8, kazanim="Yayılım ölçüleri (ek)")
def yayilim2(r, f):
    if f == 0:
        sa, sb = r.sample(range(2, 15), 2)
        v = abs(sa * sa - sb * sb)
        return Soru(f"A veri grubunun standart sapması {sa}, B veri grubunun standart sapması {sb}'dir. İki grubun varyansları arasındaki fark kaçtır?", v,
                    [abs(sa - sb), (sa - sb) ** 2, sa * sa + sb * sb], ["Varyans, standart sapmanın karesidir.", f"$s_A^2 = {sa * sa}$, $s_B^2 = {sb * sb}$.",
                                                                       f"Fark: $|{sa * sa} - {sb * sb}| = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        en_k, R = r.randint(5, 60), r.randint(8, 50)
        return Soru(f"Bir veri grubunun açıklığı {R} ve en küçük verisi {en_k} olduğuna göre en büyük verisi kaçtır?", en_k + R,
                    [R - en_k if R > en_k else R + 1, R, en_k + R + 1], ["Açıklık = en büyük veri − en küçük veri.", f"En büyük veri $= {en_k} + {R} = {en_k + R}$."],
                    f"${en_k + R}$", pozitif=True)
    if f == 2:
        xs = r.sample(range(20, 80), 6)
        yeni = r.choice([min(xs) - r.randint(3, 15), max(xs) + r.randint(3, 15)])
        R1, R2 = max(xs) - min(xs), max(xs + [yeni]) - min(xs + [yeni])
        return Soru(f"{liste(xs)} veri grubuna {yeni} sayısı eklenirse açıklık kaç artar?", R2 - R1, [R2, R1, abs(yeni - statistics.mean(xs))],
                    [f"Eski açıklık: ${max(xs)} - {min(xs)} = {R1}$.", f"Yeni en büyük/en küçük: ${max(xs + [yeni])}$ ve ${min(xs + [yeni])}$; yeni açıklık ${R2}$.",
                     f"Artış: ${R2} - {R1} = {R2 - R1}$."], f"${R2 - R1}$", pozitif=True)
    if f == 3:
        s = sorted(r.sample(range(10, 90), 7))
        q1, q3 = s[1], s[5]
        xs = s[:]
        r.shuffle(xs)
        return Soru(f"{liste(xs)} veri grubunun çeyrekler açıklığı kaçtır? (Medyan alt ve üst yarılara katılmaz.)", q3 - q1, [s[-1] - s[0], q3 - s[3], s[3] - q1],
                    [f"Sıralı: {liste(s)}; medyan ${s[3]}$.", f"Alt yarı {liste(s[:3])} → $Q_1 = {q1}$; üst yarı {liste(s[4:])} → $Q_3 = {q3}$.",
                     f"$Q_3 - Q_1 = {q3 - q1}$."], f"${q3 - q1}$", pozitif=True)
    if f == 4:
        for _ in range(300):
            s = sorted(r.sample(range(10, 99), 12))
            if (s[2] + s[3]) % 2 == 0 and (s[8] + s[9]) % 2 == 0:
                break
        else:
            raise Tekrar()
        q1, q3 = (s[2] + s[3]) // 2, (s[8] + s[9]) // 2
        return Soru(f"Sıralı veri grubu {liste(s)} için çeyrekler açıklığı kaçtır?", q3 - q1, [s[-1] - s[0], s[9] - s[2], q3 - s[5]],
                    [f"Alt yarı ilk 6 veri: $Q_1 = \\frac{{{s[2]} + {s[3]}}}{{2}} = {q1}$.", f"Üst yarı son 6 veri: $Q_3 = \\frac{{{s[8]} + {s[9]}}}{{2}} = {q3}$.",
                     f"$Q_3 - Q_1 = {q3 - q1}$."], f"${q3 - q1}$", pozitif=True)
    if f == 5:
        R, k, c = r.randint(5, 40), r.randint(2, 5), r.randint(1, 20)
        return Soru(f"Açıklığı {R} olan bir veri grubundaki her veri {k} ile çarpılıp {c} azaltılırsa yeni açıklık kaç olur?", k * R, [k * R - c, R, R - c],
                    ["Her veriyi $k$ ile çarpmak açıklığı $k$ katına çıkarır.", "Her veriden aynı sayıyı çıkarmak açıklığı değiştirmez.", f"Yeni açıklık: ${k} \\cdot {R} = {k * R}$."],
                    f"${k * R}$", pozitif=True)
    if f == 6:
        deg = sorted(r.sample(range(1, 15), 6))
        frek = [r.randint(0, 6) for _ in deg]
        kontrol(sum(1 for k in frek if k) >= 3)
        dolu = [x for x, k in zip(deg, frek) if k]
        v = max(dolu) - min(dolu)
        kontrol(v != deg[-1] - deg[0] or 0 not in frek)
        return Soru("Bir veri grubunun frekans tablosu şöyledir: " + "; ".join(f"{x} → {k} kez" for x, k in zip(deg, frek)) + ". Bu verinin açıklığı kaçtır?", v,
                    [deg[-1] - deg[0] if deg[-1] - deg[0] != v else v + 1, max(frek) - min(frek), len(dolu)], ["Frekansı 0 olan değerler veride bulunmaz.",
                                                                                                             f"En küçük veri ${min(dolu)}$, en büyük veri ${max(dolu)}$.", f"Açıklık: ${v}$."], f"${v}$", pozitif=True)
    if f == 7:
        n = r.randint(5, 8)
        for _ in range(200):
            xs = [r.randint(10, 60) for _ in range(n)]
            if sum(xs) % n == 0:
                break
        else:
            raise Tekrar()
        ort = sum(xs) // n
        i = r.randrange(n)
        v = xs[i] - ort
        return Soru(f"{liste(xs)} veri grubunda {i + 1}. sıradaki verinin ortalamadan sapması ($x - \\bar{{x}}$) kaçtır?", v, [-v if v else 1, xs[i], ort],
                    [f"Ortalama: $\\frac{{{sum(xs)}}}{{{n}}} = {ort}$.", f"Sapma: ${xs[i]} - {ort} = {v}$."], f"${v}$")
    raise Tekrar()


# ------------------------------------------------------------------ M23
@K.aile(kod="MAT-M23", sinif=11, unite="Hazır Veriler Üzerinde Çalışma", formlar=8, kazanim="İki değişkenli veri ve hazır veriler (ek)")
def iki_degiskenli2(r, f):
    sut = r.choice([("Evet", "Hayır"), ("Spor yapan", "Spor yapmayan"), ("Kitap okuyan", "Kitap okumayan")])
    t = [[r.randint(5, 40), r.randint(5, 40)], [r.randint(5, 40), r.randint(5, 40)]]
    sat = ["9. sınıf", "10. sınıf"]
    top = sum(map(sum, t))
    tablo = f"{sat[0]}: {sut[0]} {t[0][0]}, {sut[1]} {t[0][1]}; {sat[1]}: {sut[0]} {t[1][0]}, {sut[1]} {t[1][1]}"
    if f == 0:
        i, j = r.randrange(2), r.randrange(2)
        v = F(t[i][j] * 100, top)
        kontrol(v.denominator in (1, 2, 4, 5))
        return Soru(f"İki yönlü tabloda öğrencilerin dağılımı şöyledir — {tablo}. \"{sat[i]} ve {sut[j]}\" grubundaki öğrenciler tüm öğrencilerin yüzde kaçıdır?", v,
                    [F(t[i][j] * 100, sum(t[i])), F(t[i][j] * 100, t[0][j] + t[1][j]), v + 5], [f"Toplam öğrenci: ${top}$.", f"İstenen grup: ${t[i][j]}$.",
                                                                                              f"Yüzde: $\\frac{{{t[i][j]}}}{{{top}}} \\cdot 100 = {sayi(v)}$."], f"Yüzde ${sayi(v)}$", pozitif=True)
    if f == 1:
        i, j = r.randrange(2), r.randrange(2)
        satir_top = sum(t[i])
        return Soru(f"İki yönlü bir tabloda {sat[i]} öğrencilerinin toplamı {satir_top} olup bunların {t[i][1 - j]} tanesi \"{sut[1 - j]}\" yanıtını vermiştir. {sat[i]} öğrencilerinden kaçı \"{sut[j]}\" yanıtını vermiştir?",
                    t[i][j], [satir_top + t[i][1 - j], t[i][1 - j], abs(t[i][j] - t[i][1 - j]) if t[i][j] != t[i][1 - j] else t[i][j] + 1],
                    [f"Satır toplamı iki hücrenin toplamıdır: ${satir_top} = x + {t[i][1 - j]}$.", f"$x = {satir_top} - {t[i][1 - j]} = {t[i][j]}$."], f"${t[i][j]}$", pozitif=True)
    if f == 2:
        a = r.choice([2, 3, 4, 5, -2, -3])
        x0, y0 = r.randint(1, 10), r.randint(20, 80)
        x1 = r.choice([x for x in range(1, 20) if x != x0])
        v = y0 + a * (x1 - x0)
        return Soru(f"Eğilim doğrusunun eğimi {a} ve doğru $({x0}, {y0})$ noktasından geçmektedir. Bu doğruya göre $x = {x1}$ için tahmin edilen değer kaçtır?", v,
                    [y0 + a * x1, y0 - a * (x1 - x0), a * x1], ["Nokta-eğim biçimi: $y - y_0 = m(x - x_0)$.", f"$y = {y0} + {a} \\cdot ({x1} - {x0})$.", f"$y = {v}$."], f"${v}$")
    if f == 3:
        yillar = list(range(r.randint(2016, 2019), 2025))[:5]
        a = [r.randrange(10, 60) for _ in yillar]
        b = [r.randrange(10, 60) for _ in yillar]
        toplam = [x + y for x, y in zip(a, b)]
        kontrol(toplam.count(max(toplam)) == 1)
        v = yillar[toplam.index(max(toplam))]
        return Soru("Bir şirketin iki ürününün yıllık satışları (bin adet) şöyledir: " + "; ".join(f"{y}: A {x}, B {z}" for y, x, z in zip(yillar, a, b)) +
                    ". İki ürünün toplam satışının en fazla olduğu yıl hangisidir?", v, [y for y in yillar if y != v][:3],
                    ["Her yıl için toplam: " + ", ".join(f"{y}: {s}" for y, s in zip(yillar, toplam)) + ".", f"En büyük toplam ${max(toplam)}$ ile {v} yılındadır."], f"${v}$",
                    sirali=False, secenekler=[v] + [y for y in yillar if y != v], bicim=lambda x: m(str(x)))
    if f == 4:
        a, b = r.choice([2, 3, 4, 5, 6, -2, -3, -4]), r.randint(10, 60)
        xs = sorted(r.sample(range(0, 12), 4))
        return Soru("Doğrusal bir ilişkiye ait veri tablosu şöyledir: " + "; ".join(f"$x = {x}$ için $y = {a * x + b}$" for x in xs) + ". $x$ bir birim arttığında $y$ kaç birim değişir?",
                    a, [-a, b, a * 2], [f"$\\frac{{{a * xs[1] + b} - ({a * xs[0] + b})}}{{{xs[1]} - {xs[0]}}} = {a}$.", f"Eğim (birim değişim) ${a}$ olur."], f"${a}$")
    if f == 5:
        a, b = r.choice([2, 3, 4, 5]), r.randint(5, 40)
        x = r.randint(3, 30)
        y = a * x + b
        return Soru(f"Bir modelde tahmin edilen değer $y = {a}x + {b}$ ile hesaplanmaktadır. Tahmin edilen değerin {y} olması için $x$ kaç olmalıdır?", x,
                    [F(y, a), y - b, x + 1], [f"${a}x + {b} = {y}$.", f"${a}x = {y - b}$ ⟹ $x = {x}$."], f"${x}$", pozitif=True)
    if f == 6:
        a, b = r.randint(20, 90), r.randint(20, 90)
        kontrol(a != b)
        v = F(a, b)
        return Soru(f"Bir tabloda A şehrinin yıllık yağış miktarı {a} mm, B şehrininki {b} mm olarak verilmiştir. A'nın yağışının B'nin yağışına oranı kaçtır?", v,
                    [F(b, a), F(a, a + b), F(a - b, b) if a != 2 * b else v + 1], ["Oran: A ÷ B.", f"$\\frac{{{a}}}{{{b}}} = {sayi(v)}$."], fs(v), pozitif=True)
    if f == 7:
        n0, d, t_ = r.randrange(1000, 9000, 100), r.randrange(50, 500, 10), r.randint(2, 10)
        v = n0 + d * t_
        return Soru(f"Bir kasabanın nüfusu bugün {n0} olup her yıl sabit olarak {d} kişi artmaktadır. Bu eğilim sürerse {t_} yıl sonra nüfus kaç olur?", v,
                    [n0 * t_, n0 + d, v + d], ["Doğrusal model: $N(t) = N_0 + d \\cdot t$.", f"$N({t_}) = {n0} + {d} \\cdot {t_} = {v}$."], f"${v}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M26
@K.aile(kod="MAT-M26", sinif=10, unite="Veriden Olasılığa", formlar=8, kazanim="Olasılık modelleri (ek)")
def olasilik_model2(r, f):
    if f == 0:
        olay = r.choice([("çift", 3), ("asal", 3), ("4'ten büyük", 2), ("6", 1), ("3'ün katı", 2), ("tek", 3), ("2'den büyük", 4),
                         ("5'ten küçük", 4), ("1", 1), ("3'ten küçük", 2), ("4'ün katı", 1), ("6'nın böleni", 4), ("2'den küçük", 1)])
        para = r.choice(["tura", "yazı"])
        v = F(olay[1], 6) * F(1, 2)
        return Soru(f"Bir zar ve bir madeni para birlikte atılıyor. Zarda {olay[0]}{'' if olay[0].isdigit() else ' bir sayı'}, parada {para} gelme olasılığı kaçtır?", v,
                    [F(olay[1], 6) + F(1, 2) - v, F(olay[1], 6), F(olay[1] + 1, 12)], ["Zar ve para birbirinden bağımsızdır; olasılıklar çarpılır.",
                                                                                      f"$P(\\text{{zar}}) = \\frac{{{olay[1]}}}{{6}}$, $P(\\text{{para}}) = \\frac{{1}}{{2}}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 1:
        p, q, s = F(r.choice([1, 2, 5]), 100), F(r.choice([90, 95, 98]), 100), F(r.choice([2, 5, 10]), 100)
        v = p * q + (1 - p) * s
        return Soru(f"Bir hastalık toplumda yüzde {p * 100} oranında görülmektedir. Bir test, hastalığı olanların yüzde {q * 100}'ünde, olmayanların ise yüzde {s * 100}'unda pozitif sonuç vermektedir. Rastgele seçilen bir kişinin testinin pozitif çıkma olasılığı kaçtır?",
                    v, [p * q, q, p + s], ["Olasılık ağacında iki dal vardır: hasta ve pozitif, hasta değil ve pozitif.", f"Hasta ve pozitif: ${sayi(p)} \\cdot {sayi(q)} = {sayi(p * q)}$.",
                                          f"Hasta değil ve pozitif: ${sayi(1 - p)} \\cdot {sayi(s)} = {sayi((1 - p) * s)}$.", f"Toplam: ${sayi(v)}$."], fs(v), **OL)
    if f == 2:
        p = F(r.randint(1, 4), 10)
        kaybet = r.choice([10, 20, 30, 40, 50])
        x = (1 - p) * kaybet / p
        kontrol(x.denominator == 1)
        return Soru(f"Bir oyunda kazanma olasılığı ${sayi(p)}$'dir. Kaybedildiğinde {kaybet} puan kaybediliyor. Oyunun adil olması (beklenen kazancın 0 olması) için kazanıldığında kaç puan verilmelidir?",
                    x, [kaybet, x + kaybet, kaybet * p], ["Adil oyunda beklenen değer 0 olur.", f"${sayi(p)} \\cdot x - {sayi(1 - p)} \\cdot {kaybet} = 0$.", f"$x = {x}$."], f"${x}$", pozitif=True)
    if f == 3:
        a, b = r.choice([(4, 6), (6, 8), (4, 8), (6, 6), (4, 4), (8, 8)])
        t = r.randint(3, a + b - 1)
        uyg = sum(1 for x in range(1, a + 1) for y in range(1, b + 1) if x + y == t)
        kontrol(uyg)
        v = F(uyg, a * b)
        return Soru(f"Yüzleri 1'den {a}'e kadar numaralı bir zar ile yüzleri 1'den {b}'e kadar numaralı bir zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının {t} olma olasılığı kaçtır?",
                    v, [F(uyg, 36) if F(uyg, 36) != v else v + F(1, a * b), F(1, a + b), F(uyg + 1, a * b)], [f"Tüm durumlar: ${a} \\cdot {b} = {a * b}$.",
                                                                                                         f"Toplamı {t} olan durumlar: ${uyg}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 4:
        n = r.choice([3, 4, 5])
        tur = r.choice(["en az iki ardışık tura", "hiç ardışık iki tura olmaması", "tam iki tura"])
        tum = list(itertools.product("TY", repeat=n))
        test = {"en az iki ardışık tura": lambda u: "TT" in "".join(u), "hiç ardışık iki tura olmaması": lambda u: "TT" not in "".join(u),
                "tam iki tura": lambda u: u.count("T") == 2}[tur]
        uyg = sum(1 for u in tum if test(u))
        v = F(uyg, 2 ** n)
        return Soru(f"Bir madeni para art arda {n} kez atılıyor. Sonuçlarda {tur} gelme olasılığı kaçtır?".replace("olmaması gelme", "olmaması"), v,
                    [1 - v if 1 - v != v else F(1, 2 ** n), F(uyg + 1, 2 ** n), F(1, 2)], [f"Tüm diziler: $2^{{{n}}} = {2 ** n}$.",
                                                                                          f"Koşulu sağlayan diziler sayılır: ${uyg}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 5:
        a, b, c = r.randint(2, 6), r.randint(2, 6), r.randint(2, 6)
        n = a + b + c
        v = F(a * b * c, math.comb(n, 3))
        return Soru(f"Bir torbada {a} kırmızı, {b} mavi ve {c} yeşil bilye vardır. Torbadan rastgele 3 bilye birlikte çekiliyor. Her renkten birer bilye çekilmiş olma olasılığı kaçtır?",
                    v, [F(a * b * c, n ** 3), F(1, 3), F(6 * a * b * c, n ** 3)], [f"Tüm seçimler: $\\binom{{{n}}}{{3}} = {math.comb(n, 3)}$.",
                                                                                  f"Uygun seçimler: ${a} \\cdot {b} \\cdot {c} = {a * b * c}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 6:
        n = r.choice([60, 100, 120, 150, 200, 300])
        teo = F(1, 6)
        k = r.randint(n // 10, n // 4)
        v = F(k, n) - teo
        return Soru(f"Bir zar {n} kez atılmış ve 6 sayısı {k} kez gelmiştir. 6 gelmesinin deneysel olasılığı ile teorik olasılığı arasındaki fark (deneysel − teorik) kaçtır?",
                    v, [-v if v else F(1, n), F(k, n), teo], [f"Deneysel olasılık: $\\frac{{{k}}}{{{n}}}$.", "Teorik olasılık: $\\frac{1}{6}$.",
                                                             f"Fark: $\\frac{{{k}}}{{{n}}} - \\frac{{1}}{{6}} = {sayi(v)}$."], fs(v))
    if f == 7:
        c = r.randint(1, 6)
        e = F(2 + 4 + 6, 6) - F(3 * c, 6)
        return Soru(f"Bir zar atılıyor. Çift sayı gelirse gelen sayı kadar TL kazanılıyor, tek sayı gelirse {c} TL kaybediliyor. Beklenen kazanç kaç TL'dir?", e,
                    [F(12, 6), F(2 + 4 + 6 - 3 * c, 3), e + 1], ["Çift sonuçlar 2, 4, 6 (her biri $\\frac{1}{6}$); tek sonuçların toplam olasılığı $\\frac{1}{2}$.",
                                                                 f"$E = \\frac{{2 + 4 + 6}}{{6}} - \\frac{{1}}{{2}} \\cdot {c}$.", f"$E = {sayi(e)}$ TL."], f"${sayi(e)}$ TL")
    raise Tekrar()


# ------------------------------------------------------------------ M25
@K.aile(kod="MAT-M25", sinif=10, unite="Veriden Olasılığa", formlar=6, kazanim="Koşullu olasılık (ek)")
def kosullu3(r, f):
    if f == 0:
        pb = F(r.randint(3, 9), 10)
        pab = F(r.randint(1, 9), 20)
        kontrol(pab < pb)
        v = pab / pb
        return Soru(f"$P(B) = {sayi(pb)}$ ve $P(A \\cap B) = {sayi(pab)}$ olduğuna göre $P(A \\mid B)$ kaçtır?", v, [pab * pb, pb - pab, pab],
                    ["$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$.", f"$\\frac{{{sayi(pab)}}}{{{sayi(pb)}}} = {sayi(v)}$."], fs(v), **OL)
    if f == 1:
        pa, pb = F(r.randint(1, 9), 10), F(r.randint(1, 9), 10)
        pab = F(r.randint(1, 9), 20)
        kontrol(pab <= min(pa, pb) and pa + pb - pab <= 1)
        v = pa + pb - pab
        return Soru(f"$P(A) = {sayi(pa)}$, $P(B) = {sayi(pb)}$ ve $P(A \\cap B) = {sayi(pab)}$ olduğuna göre $P(A \\cup B)$ kaçtır?", v, [pa + pb, pa * pb, v - pab],
                    ["$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.", f"$= {sayi(pa)} + {sayi(pb)} - {sayi(pab)} = {sayi(v)}$."], fs(v), **OL)
    if f == 2:
        e_s, e_d, k_s, k_d = (r.randint(5, 30) for _ in range(4))
        v = F(e_s, e_s + k_s)
        return Soru(f"Bir okulda spor yapan {e_s} erkek ve {k_s} kız, spor yapmayan {e_d} erkek ve {k_d} kız öğrenci vardır. Rastgele seçilen bir öğrencinin spor yaptığı bilindiğine göre erkek olma olasılığı kaçtır?",
                    v, [F(e_s, e_s + e_d), F(e_s, e_s + e_d + k_s + k_d), 1 - v if 1 - v != v else F(1, 3)], [f"Spor yapanlar: ${e_s} + {k_s} = {e_s + k_s}$.",
                                                                                                         f"Bunlardan erkek olan: ${e_s}$.", f"$P = \\frac{{{e_s}}}{{{e_s + k_s}}} = {sayi(v)}$."], fs(v), **OL)
    if f == 3:
        n = r.choice([12, 15, 18, 20, 24, 30])
        a, b = r.choice([("çift", "3'ün katı"), ("tek", "5'in katı"), ("3'ün katı", "çift"), ("çift", "4'ün katı"), ("tek", "asal")])
        test = {"çift": lambda x: x % 2 == 0, "tek": lambda x: x % 2 == 1, "3'ün katı": lambda x: x % 3 == 0, "5'in katı": lambda x: x % 5 == 0,
                "4'ün katı": lambda x: x % 4 == 0, "asal": lambda x: x > 1 and all(x % p for p in range(2, int(x ** 0.5) + 1))}
        kos = [x for x in range(1, n + 1) if test[a](x)]
        uyg = [x for x in kos if test[b](x)]
        kontrol(uyg)
        v = F(len(uyg), len(kos))
        return Soru(f"1'den {n}'e kadar numaralı kartlardan rastgele biri çekiliyor. Çekilen kartın {a} olduğu bilindiğine göre {b} olma olasılığı kaçtır?", v,
                    [F(len(uyg), n), F(len(kos), n), F(len(uyg) + 1, len(kos))], [f"Koşul ({a}): {liste(kos)} — ${len(kos)}$ kart.",
                                                                                 f"Bunlardan {b} olanlar: {liste(uyg)} — ${len(uyg)}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 4:
        ilk = r.randint(1, 6)
        t = r.randint(ilk + 1, ilk + 6)
        uyg = [x for x in range(1, 7) if ilk + x > t]
        kontrol(0 < len(uyg) < 6)
        v = F(len(uyg), 6)
        return Soru(f"Bir zar iki kez atılıyor. İlk atışta {ilk} geldiği bilindiğine göre iki atışın toplamının {t}'den büyük olma olasılığı kaçtır?", v,
                    [F(len(uyg), 36), 1 - v, F(len(uyg) + 1, 6)], [f"İlk atış ${ilk}$; ikinci atış $x$ için ${ilk} + x > {t}$ ⟹ $x > {t - ilk}$.",
                                                                  f"Uygun $x$ değerleri: {liste(uyg)} — ${len(uyg)}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 5:
        pa, pb = F(r.randint(1, 9), 10), F(r.randint(1, 9), 10)
        v = pa + pb - pa * pb
        return Soru(f"$A$ ve $B$ bağımsız olaylardır. $P(A) = {sayi(pa)}$ ve $P(B) = {sayi(pb)}$ olduğuna göre $P(A \\cup B)$ kaçtır?", v,
                    [pa + pb if pa + pb <= 1 else pa * pb + F(1, 10), pa * pb, 1 - pa * pb], ["Bağımsız olaylarda $P(A \\cap B) = P(A) P(B)$.",
                                                                                              f"$P(A \\cup B) = {sayi(pa)} + {sayi(pb)} - {sayi(pa * pb)} = {sayi(v)}$."], fs(v), **OL)
    raise Tekrar()


# ------------------------------------------------------------------ M19
@K.aile(kod="MAT-M19", sinif=10, unite="Sayma, Algoritma ve Bilişim", formlar=6, kazanim="Kombinasyon (ek)")
def kombinasyon3(r, f):
    if f == 0:
        n = r.randint(5, 40)
        v = math.comb(n, 2) - n
        return Soru(f"{n} kenarlı bir çokgenin köşegen sayısı kaçtır?", v, [math.comb(n, 2), n * (n - 3), v + n // 2], [
            f"Köşelerden ikisini birleştiren doğru parçası sayısı $\\binom{{{n}}}{{2}} = {math.comb(n, 2)}$.", f"Bunların ${n}$ tanesi kenardır.",
            f"Köşegen sayısı: ${math.comb(n, 2)} - {n} = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        n, k = r.randint(6, 12), r.randint(3, 5)
        a, b = isim(r, 2)
        v = math.comb(n, k) - math.comb(n - 2, k - 2)
        return Soru(f"Aralarında {a} ve {b} adlı iki kişinin de bulunduğu {n} kişiden {k} kişilik bir grup seçilecektir. {a} ile {b} aynı grupta bulunmayacağına göre kaç farklı grup oluşturulabilir?", v,
                    [math.comb(n, k), math.comb(n - 2, k), math.comb(n - 2, k - 2)], [f"Tüm gruplar: $\\binom{{{n}}}{{{k}}} = {math.comb(n, k)}$.",
                                                                                     f"İkisinin birlikte bulunduğu gruplar: $\\binom{{{n - 2}}}{{{k - 2}}} = {math.comb(n - 2, k - 2)}$.",
                                                                                     f"İstenen: ${v}$."], f"${v}$", pozitif=True)
    if f == 2:
        a, b = r.randint(3, 7), r.randint(3, 7)
        v = math.comb(a, 2) * b + math.comb(a, 3)
        return Soru(f"Bir kutuda {a} mavi ve {b} kırmızı kalem vardır. Kutudan seçilen 3 kalemden en az 2'sinin mavi olduğu kaç farklı seçim yapılabilir?", v,
                    [math.comb(a + b, 3), math.comb(a, 2) * b, math.comb(a, 3)], [f"Tam 2 mavi: $\\binom{{{a}}}{{2}} \\cdot {b} = {math.comb(a, 2) * b}$.",
                                                                                 f"3 mavi: $\\binom{{{a}}}{{3}} = {math.comb(a, 3)}$.", f"Toplam: ${v}$."], f"${v}$", pozitif=True)
    if f == 3:
        c, n = r.choice([2, 3, 4, 5]), r.randint(3, 9)
        v = (1 + c) ** n
        return Soru(f"$(x + {c})^{{{n}}}$ ifadesinin açılımındaki katsayıların toplamı kaçtır?", v, [2 ** n, c ** n, (1 + c) * n],
                    ["Katsayılar toplamı, ifadede $x = 1$ yazılarak bulunur.", f"$(1 + {c})^{{{n}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 4:
        n = r.choice([2, 4, 6, 8, 10])
        a = r.choice([1, 2, 3, 4, 5])
        v = math.comb(n, n // 2) * a ** (n // 2)
        ifade = "\\frac{1}{x}" if a == 1 else f"\\frac{{{a}}}{{x}}"
        return Soru(f"$\\left(x + {ifade}\\right)^{{{n}}}$ ifadesinin açılımındaki sabit terim kaçtır?", v, [math.comb(n, n // 2), a ** n, v * 2],
                    [f"Genel terim: $\\binom{{{n}}}{{r}} x^{{{n} - r}} \\left({ifade}\\right)^{{r}} = \\binom{{{n}}}{{r}} {a}^{{r}} x^{{{n} - 2r}}$.",
                     f"Sabit terim için ${n} - 2r = 0$ ⟹ $r = {n // 2}$.", f"$\\binom{{{n}}}{{{n // 2}}} \\cdot {a}^{{{n // 2}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 5:
        n, k = r.randint(7, 15), r.randint(3, 5)
        v = math.comb(n, 3) - math.comb(k, 3)
        return Soru(f"Düzlemdeki {n} noktanın yalnızca {k} tanesi aynı doğru üzerindedir (başka üçlü doğrusal nokta yoktur). Köşeleri bu noktalar olan kaç üçgen çizilebilir?", v,
                    [math.comb(n, 3), math.comb(n - k, 3), v - 1], [f"Tüm üçlü seçimler: $\\binom{{{n}}}{{3}} = {math.comb(n, 3)}$.",
                                                                    f"Aynı doğrudaki noktalardan seçilen üçlüler üçgen oluşturmaz: $\\binom{{{k}}}{{3}} = {math.comb(k, 3)}$.", f"Üçgen sayısı: ${v}$."],
                    f"${v}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M18
@K.aile(kod="MAT-M18", sinif=10, unite="Sayma, Algoritma ve Bilişim", formlar=6, kazanim="Sayma (ek)")
def sayma2(r, f):
    if f == 0:
        rakam = sorted(r.sample(range(0, 10), r.randint(5, 7)))
        kontrol(0 in rakam or 5 in rakam)
        v = sum(1 for p in itertools.permutations(rakam, 3) if p[0] != 0 and p[2] in (0, 5))
        kontrol(v > 0)
        return Soru(f"{{{liste(rakam)}}} kümesinin elemanları kullanılarak rakamları farklı üç basamaklı kaç sayı 5 ile tam bölünür?", v,
                    [math.perm(len(rakam), 3) // 5, v + len(rakam), math.perm(len(rakam) - 1, 2)], ["5 ile bölünmesi için birler basamağı 0 ya da 5 olmalıdır."] + _basamak_adimlari(rakam, 3, [x for x in rakam if x in (0, 5)], v)[1:], f"${v}$", pozitif=True)
    if f == 1:
        n, k = r.randint(5, 12), r.randint(2, 4)
        kontrol(k < n)
        v = math.factorial(k) * math.factorial(n - k + 1)
        return Soru(f"Farklı {n} kitap bir rafa dizilecektir. Belirli {k} kitap yan yana olmak koşuluyla kaç farklı diziliş yapılabilir?", v,
                    [math.factorial(n), math.factorial(n - k + 1), math.factorial(k) * math.factorial(n - k)], [f"Belirli {k} kitap tek blok sayılır: ${n - k + 1}$ birim, $({n - k + 1})!$ diziliş.",
                                                                                                               f"Blok içinde ${k}!$ diziliş.", f"Toplam: ${k}! \\cdot {n - k + 1}! = {v}$."],
                    f"${v}$", pozitif=True)
    if f == 2:
        kel = r.choice(["KALEM", "KİTAP", "OKUL", "SINAV", "DENİZ", "BURSA", "RİZE", "KAYIT", "ÖDEV", "MERT", "ORMAN", "LİMON", "SUNAK", "KUZEN"])
        kontrol(len(set(kel)) == len(kel))
        sesli = set("AEIİOÖUÜ")
        v = sum(1 for p in itertools.permutations(kel) if "".join("S" if c in sesli else "x" for c in p).find("S" * sum(c in sesli for c in kel)) >= 0)
        ns = sum(c in sesli for c in kel)
        kontrol(ns >= 2)
        return Soru(f"\"{kel}\" kelimesinin harfleriyle yazılabilen kelimelerden kaçında sesli harflerin hepsi yan yana bulunur?", v,
                    [math.factorial(len(kel)), math.factorial(len(kel) - ns + 1), math.factorial(ns) * math.factorial(len(kel) - ns)], [
                        f"Sesli harfler ({ns} tane) tek blok sayılır: ${len(kel) - ns + 1}$ birim, $({len(kel) - ns + 1})!$ diziliş.", f"Blok içinde ${ns}!$ diziliş.",
                        f"Toplam: ${v}$."], f"${v}$", pozitif=True)
    if f == 3:
        a, b = r.randint(2, 7), r.randint(2, 7)
        v = math.comb(a + b, a)
        return Soru(f"Kareli bir düzlemde yalnızca sağa ve yukarı birer birim hareket edilerek $(0, 0)$ noktasından $({a}, {b})$ noktasına kaç farklı en kısa yoldan gidilebilir?", v,
                    [a * b, 2 ** (a + b), math.factorial(a + b)], [f"Her en kısa yol ${a}$ sağ ve ${b}$ yukarı adımdan oluşur.",
                                                                    f"Bu ${a + b}$ adımın dizilişleri: $\\frac{{{a + b}!}}{{{a}! \\cdot {b}!}} = {v}$."], f"${v}$", pozitif=True)
    if f == 4:
        n = r.randint(3, 6)
        v = 9 * math.perm(9, n - 1)
        return Soru(f"Rakamları birbirinden farklı ve ilk rakamı 0 olmayan {n} basamaklı kaç doğal sayı vardır?", v, [math.perm(10, n), 9 * 10 ** (n - 1), math.perm(9, n)],
                    ["İlk basamak 0 hariç 9 rakamdan biri olabilir.", f"Kalan ${n - 1}$ basamak kalan 9 rakamdan sırayla: $P(9, {n - 1}) = {math.perm(9, n - 1)}$.",
                     f"Toplam: $9 \\cdot {math.perm(9, n - 1)} = {v}$."], f"${v}$", pozitif=True)
    if f == 5:
        n, k = r.randint(5, 9), r.randint(2, 4)
        v = math.perm(n, k)
        return Soru(f"Farklı renkte {n} bayraktan {k} tanesi bir direğe alt alta dizilerek işaret oluşturulacaktır. Kaç farklı işaret oluşturulabilir?", v,
                    [math.comb(n, k), n ** k, math.perm(n, k - 1)], ["Bayrakların sırası işareti değiştirdiği için permütasyon kullanılır.", f"$P({n}, {k}) = {v}$."],
                    f"${v}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M24
@K.aile(kod="MAT-M24", sinif=9, unite="Veriden Olasılığa", formlar=6, kazanim="Olasılık (ek)")
def olasilik3(r, f):
    if f == 0:
        k = r.choice([3, 4, 5, 6])
        uyg = sum(1 for a in range(1, 7) for b in range(1, 7) if (a * b) % k == 0)
        v = F(uyg, 36)
        return Soru(f"İki zar birlikte atıldığında üst yüzlerdeki sayıların çarpımının {k} ile tam bölünme olasılığı kaçtır?", v,
                    [F(1, k), F(uyg, 36) + F(1, 36), 1 - v], ["Tüm durumlar: $36$.", f"Çarpımı {k}'nin katı olan durumlar: ${uyg}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 1:
        k = r.randint(2, 6)
        v = F(1, 4) * F(k - 1, 6)
        return Soru(f"İki madeni para ve bir zar birlikte atılıyor. Paraların ikisinin de yazı, zarın ise {k}'den küçük gelme olasılığı kaçtır?", v,
                    [F(1, 4) + F(k - 1, 6) - v, F(k - 1, 6), F(1, 2) * F(k - 1, 6)], ["İki yazı: $\\frac{1}{4}$.", f"Zarın {k}'den küçük gelmesi: $\\frac{{{k - 1}}}{{6}}$.",
                                                                                     f"Bağımsız olaylar: $P = {sayi(v)}$."], fs(v), **OL)
    if f == 2:
        k, mavi = r.randint(2, 10), r.randint(1, 8)
        p = r.choice([F(1, 2), F(1, 3), F(2, 3), F(3, 4), F(1, 4), F(3, 5), F(2, 5)])
        x = (p * (k + mavi) - mavi) / (1 - p)
        kontrol(x.denominator == 1 and x > 0)
        return Soru(f"Bir torbada {k} kırmızı ve {mavi} mavi bilye vardır. Torbaya kaç mavi bilye eklenirse rastgele çekilen bir bilyenin mavi olma olasılığı ${sayi(p)}$ olur?",
                    x, [x + 1, x * 2, k - mavi if k - mavi > 0 and k - mavi != x else x + 2], [f"$x$ mavi eklenirse: $\\frac{{{mavi} + x}}{{{k + mavi} + x}} = {sayi(p)}$.",
                                                                                               f"Denklem çözülürse $x = {x}$."], f"${x}$", pozitif=True)
    if f == 3:
        n = r.choice([120, 180, 240, 300, 360, 600])
        k = r.randint(n // 10, n // 4)
        v = abs(F(k, n) - F(1, 6))
        kontrol(v != 0)
        return Soru(f"Bir zar {n} kez atılmış ve 3 sayısı {k} kez gelmiştir. Deneysel olasılık ile teorik olasılık arasındaki farkın mutlak değeri kaçtır?", v,
                    [F(k, n), F(1, 6), v + F(1, n)], [f"Deneysel: $\\frac{{{k}}}{{{n}}}$; teorik: $\\frac{{1}}{{6}} = \\frac{{{n // 6}}}{{{n}}}$.",
                                                     f"Fark: $\\left|\\frac{{{k} - {n // 6}}}{{{n}}}\\right| = {sayi(v)}$."], fs(v), **OL)
    if f == 4:
        a, b = r.randint(3, 15), r.randint(3, 15)
        v = F(math.comb(a, 2), math.comb(a + b, 2))
        return Soru(f"{a} kız ve {b} erkek öğrencinin bulunduğu bir sınıftan rastgele 2 öğrenci seçiliyor. Seçilenlerin ikisinin de kız olma olasılığı kaçtır?", v,
                    [F(a, a + b) ** 2, F(a, a + b), F(math.comb(a, 2), math.comb(a + b, 2)) + F(1, math.comb(a + b, 2))], [
                        f"Tüm seçimler: $\\binom{{{a + b}}}{{2}} = {math.comb(a + b, 2)}$.", f"İki kız: $\\binom{{{a}}}{{2}} = {math.comb(a, 2)}$.", f"$P = {sayi(v)}$."], fs(v), **OL)
    if f == 5:
        k = r.randint(1, 5)
        v = 1 - F(k, 6) ** 2
        return Soru(f"İki zar birlikte atıldığında zarlardan en az birinin {k}'den büyük gelme olasılığı kaçtır?", v, [F(6 - k, 6) ** 2, F(6 - k, 6), 1 - F(6 - k, 6) ** 2],
                    ["Tümleyen: iki zarın da $\\le " + str(k) + "$ gelmesi.", f"$P(\\text{{ikisi de}} \\le {k}) = \\left(\\frac{{{k}}}{{6}}\\right)^2$.", f"$P = 1 - {sayi(F(k, 6) ** 2)} = {sayi(v)}$."],
                    fs(v), **OL)
    raise Tekrar()


# ------------------------------------------------------------------ M29
def pi_(x):
    x = F(x)
    return "\\pi" if x == 1 else f"{sayi(x)}\\pi"


@K.aile(kod="MAT-M29", sinif=12, unite="Geometrik Cisimler", formlar=6, kazanim="Geometrik cisimler (ek)")
def cisim2(r, f):
    if f == 0:
        h, su = r.randint(10, 40), None
        su = r.randint(2, h - 1)
        v = F(su * 100, h)
        kontrol(v.denominator in (1, 2, 4, 5))
        return Soru(f"Yüksekliği {h} cm olan dik dairesel silindir biçimindeki bir kapta {su} cm yüksekliğinde su vardır. Kabın hacminin yüzde kaçı doludur?", v,
                    [su, F(su * 100, h + su), 100 - v], ["Taban aynı olduğundan hacimler oranı yükseklikler oranına eşittir.", f"$\\frac{{{su}}}{{{h}}} \\cdot 100 = {sayi(v)}$."],
                    f"Yüzde ${sayi(v)}$", pozitif=True)
    if f == 1:
        a = r.randint(2, 12)
        return Soru(f"Yüzey alanı {6 * a * a} cm² olan bir küpün hacmi kaç cm³'tür?", a ** 3, [6 * a * a, a * a, a ** 3 * 2],
                    [f"$6a^2 = {6 * a * a}$ ⟹ $a^2 = {a * a}$ ⟹ $a = {a}$.", f"Hacim: ${a}^3 = {a ** 3}$."], f"${a ** 3}$", pozitif=True)
    if f == 2:
        a, b, c = r.randint(2, 12), r.randint(2, 12), r.randint(2, 12)
        return Soru(f"Hacmi {a * b * c} cm³ olan dikdörtgenler prizmasının iki ayrıtı {a} cm ve {b} cm olduğuna göre üçüncü ayrıtı kaç cm'dir?", c,
                    [a * b, F(a * b * c, a + b), c + 1], [f"$V = a \\cdot b \\cdot c$ ⟹ ${a * b * c} = {a} \\cdot {b} \\cdot c$.", f"$c = \\frac{{{a * b * c}}}{{{a * b}}} = {c}$."],
                    f"${c}$", pozitif=True)
    if f == 3:
        rr, h, l = r.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (9, 12, 15), (8, 15, 17), (4, 3, 5), (12, 5, 13), (8, 6, 10)])
        v = rr * l
        return Soru(f"Taban yarıçapı {rr} cm ve yüksekliği {h} cm olan dik dairesel koninin yanal alanı kaç cm²'dir?", v, [rr * h, rr * rr, rr * l + rr * rr],
                    [f"Ana doğru: $l = \\sqrt{{{rr}^2 + {h}^2}} = {l}$.", f"Yanal alan $\\pi r l = \\pi \\cdot {rr} \\cdot {l} = {pi_(v)}$."], f"${pi_(v)}$",
                    bicim=lambda x: m(pi_(x)), pozitif=True)
    if f == 4:
        rr = r.randint(1, 9)
        V = F(4 * rr ** 3, 3)
        return Soru(f"Hacmi ${pi_(V)}$ cm³ olan bir kürenin yüzey alanı kaç cm²'dir?", 4 * rr * rr, [rr * rr, 2 * rr * rr, F(4 * rr ** 3, 3)],
                    [f"$\\frac{{4}}{{3}} \\pi r^3 = {pi_(V)}$ ⟹ $r^3 = {rr ** 3}$ ⟹ $r = {rr}$.", f"Yüzey alanı $4 \\pi r^2 = {pi_(4 * rr * rr)}$."], f"${pi_(4 * rr * rr)}$",
                    bicim=lambda x: m(pi_(x)), pozitif=True)
    if f == 5:
        a = r.choice([2, 4, 6, 8, 10, 12])
        v = F(a ** 3, 6)
        return Soru(f"Bir ayrıtı {a} cm olan küpün içine yüzlerine teğet olacak biçimde yerleştirilen kürenin hacmi kaç cm³'tür?", v, [F(a ** 3, 3), F(4 * a ** 3, 3), a ** 3],
                    [f"Kürenin çapı küpün ayrıtına eşittir: $r = {a // 2}$.", f"Hacim: $\\frac{{4}}{{3}} \\pi \\cdot {a // 2}^3 = {pi_(v)}$."], f"${pi_(v)}$", bicim=lambda x: m(pi_(x)), pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M21
@K.aile(kod="MAT-M21", sinif=9, unite="İstatistiksel Araştırma Süreci", formlar=6, kazanim="Merkezî eğilim (ek)")
def merkezi2(r, f):
    if f == 0:
        n = 5
        for _ in range(200):
            xs = sorted(r.sample(range(10, 70), n))
            if sum(xs) % n == 0 and sum(xs) // n != xs[2]:
                break
        else:
            raise Tekrar()
        ort, med = sum(xs) // n, xs[2]
        v = ort - med
        return Soru(f"{liste(xs)} veri grubunun aritmetik ortalaması ile medyanı arasındaki fark (ortalama − medyan) kaçtır?", v, [-v, ort, med],
                    [f"Ortalama: $\\frac{{{sum(xs)}}}{{5}} = {ort}$.", f"Medyan (sıralı ortadaki): ${med}$.", f"Fark: ${ort} - {med} = {v}$."], f"${v}$")
    if f == 1:
        a, b = r.sample(range(1, 20), 2)
        dig = r.sample([x for x in range(1, 25) if x not in (a, b)], 4)
        xs = [a, a, a, b, b, b] + dig
        r.shuffle(xs)
        v = a + b
        return Soru(f"{liste(xs)} veri grubu iki modludur. Modların toplamı kaçtır?", v, [max(a, b), v + dig[0], a * b if a * b != v else v + 1],
                    ["En çok tekrar eden değerler moddur.", f"${a}$ ve ${b}$ üçer kez tekrar eder.", f"Modlar toplamı: ${a} + {b} = {v}$."], f"${v}$", pozitif=True)
    if f == 2:
        n = r.randint(5, 12)
        ort = r.randint(30, 70)
        yanlis, dogru = r.sample(range(10, 99), 2)
        yeni = F(ort * n - yanlis + dogru, n)
        kontrol(yeni.denominator == 1)
        return Soru(f"{n} verinin ortalaması {ort} bulunmuştur. Daha sonra bir verinin {dogru} yerine yanlışlıkla {yanlis} yazıldığı anlaşılmıştır. Doğru ortalama kaçtır?", yeni,
                    [ort, F(ort * n + yanlis - dogru, n), F(ort + dogru, 2)], [f"Yanlış toplam: ${ort} \\cdot {n} = {ort * n}$.",
                                                                              f"Doğru toplam: ${ort * n} - {yanlis} + {dogru} = {ort * n - yanlis + dogru}$.", f"Doğru ortalama: ${yeni}$."], f"${yeni}$", pozitif=True)
    if f == 3:
        y, s = r.choice([(70, 30), (60, 40), (80, 20), (75, 25)])
        a, b = r.randint(40, 100), r.randint(40, 100)
        v = F(a * y + b * s, 100)
        kontrol(v.denominator in (1, 2, 5, 10))
        return Soru(f"Bir derste yazılı sınav notunun yüzde {y}'ı, sözlü notun yüzde {s}'ı alınarak dönem notu hesaplanıyor. Yazılı notu {a}, sözlü notu {b} olan öğrencinin dönem notu kaçtır?",
                    v, [F(a + b, 2), F(a * s + b * y, 100), v + 5], ["Ağırlıklı ortalama kullanılır.", f"${a} \\cdot {sayi(F(y, 100))} + {b} \\cdot {sayi(F(s, 100))} = {sayi(v)}$."],
                    fs(v), pozitif=True)
    if f == 4:
        xs = sorted(r.sample(range(10, 80), 5))
        a, b = r.sample([x for x in range(5, 90) if x not in xs], 2)
        yeni = sorted(xs + [a, b])
        v = yeni[3]
        return Soru(f"{liste(xs)} veri grubuna {a} ve {b} sayıları eklenirse yeni veri grubunun medyanı kaç olur?", v, [xs[2], F(sum(yeni), 7), yeni[2] if yeni[2] != v else yeni[4]],
                    [f"Yeni sıralı veri: {liste(yeni)} (7 veri).", f"Medyan 4. veridir: ${v}$."], f"${v}$", pozitif=True)
    if f == 5:
        n = r.randint(5, 12)
        m1 = r.randint(20, 60)
        m2 = r.randint(20, 60)
        x = n * m1 - (n - 1) * m2
        kontrol(0 < x < 150 and m1 != m2)
        return Soru(f"Ortalaması {m1} olan {n} sayıdan biri çıkarılınca kalan sayıların ortalaması {m2} oluyor. Çıkarılan sayı kaçtır?", x,
                    [abs(m1 - m2), n * m1 - n * m2 if n * (m1 - m2) > 0 else x + 1, m1], [f"İlk toplam: ${n} \\cdot {m1} = {n * m1}$.",
                                                                                         f"Kalan toplam: ${n - 1} \\cdot {m2} = {(n - 1) * m2}$.", f"Çıkarılan: ${n * m1} - {(n - 1) * m2} = {x}$."],
                    f"${x}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M20
ORNEKLEM = [("öğrencilerin haftalık spor yapma alışkanlıklarını", "Okuldaki bütün sınıflardan rastgele seçilen öğrenciler",
             ["Yalnızca okulun basketbol takımındaki öğrenciler", "Yalnızca spor salonunda karşılaşılan öğrenciler", "Yalnızca beden eğitimi öğretmeninin önerdiği öğrenciler", "Yalnızca 12. sınıf öğrencileri"]),
            ("lise öğrencilerinin kitap okuma sürelerini", "Farklı okul ve sınıflardan rastgele seçilen öğrenciler",
             ["Yalnızca kütüphanede ders çalışan öğrenciler", "Yalnızca edebiyat kulübü üyeleri", "Yalnızca bir kitap fuarındaki ziyaretçiler", "Yalnızca araştırmacının arkadaşları"]),
            ("öğrencilerin uyku sürelerini", "Okul listesinden rastgele seçilen öğrenciler",
             ["Yalnızca sabah ilk derse geç kalan öğrenciler", "Yalnızca yatılı öğrenciler", "Yalnızca bir sınıfın öğrencileri", "Yalnızca ankete gönüllü katılan ilk 10 öğrenci"]),
            ("şehirdeki hanelerin internet kullanımını", "Şehrin bütün mahallelerinden rastgele seçilen haneler",
             ["Yalnızca bir teknoloji mağazasının müşterileri", "Yalnızca bir mahalledeki haneler", "Yalnızca internet üzerinden ankete katılanlar", "Yalnızca üniversite öğrencileri"]),
            ("ilçedeki halkın toplu taşıma memnuniyetini", "İlçenin farklı bölgelerinden rastgele seçilen kişiler",
             ["Yalnızca otobüs durağında bekleyenler", "Yalnızca belediye çalışanları", "Yalnızca özel aracı olanlar", "Yalnızca sabah saatlerinde metrodakiler"]),
            ("öğrencilerin kantin tercihlerini", "Okuldaki öğrenci listesinden kura ile seçilen öğrenciler",
             ["Yalnızca öğle arasında kantinde sırada bekleyenler", "Yalnızca evden yemek getiren öğrenciler", "Yalnızca öğrenci meclisi üyeleri", "Yalnızca bir sınıfın öğrencileri"]),
            ("gençlerin müzik dinleme alışkanlıklarını", "Farklı yaş ve bölgelerden rastgele seçilen gençler",
             ["Yalnızca bir konserin izleyicileri", "Yalnızca müzik okulundaki öğrenciler", "Yalnızca bir müzik uygulamasının aboneleri", "Yalnızca bir arkadaş grubundaki gençler"]),
            ("öğrencilerin okula ulaşım yollarını", "Okulun bütün sınıflarından rastgele seçilen öğrenciler",
             ["Yalnızca okul servisini kullanan öğrenciler", "Yalnızca okula bisikletle gelen öğrenciler", "Yalnızca okula en yakın mahallede oturan öğrenciler", "Yalnızca sabah kapıda karşılaşılan ilk öğrenciler"])]


@K.aile(kod="MAT-M20", sinif=9, unite="İstatistiksel Araştırma Süreci", formlar=6, kazanim="Veri araştırma süreci (ek)")
def veri_surec2(r, f):
    kat = r.choice([("futbol", "basketbol", "voleybol", "yüzme", "tenis"), ("elma", "muz", "portakal", "çilek", "kiraz"), ("roman", "öykü", "şiir", "deneme", "masal")])
    if f == 0:
        fr = r.sample(range(4, 40), 5)
        v = max(fr) - min(fr)
        return Soru("Bir ankette tercihler şöyle dağılmıştır: " + ", ".join(f"{a} {b}" for a, b in zip(kat, fr)) + ". En çok ve en az tercih edilen seçenekler arasında kaç kişilik fark vardır?",
                    v, [max(fr), sum(fr) - max(fr), v + 1], [f"En çok: {kat[fr.index(max(fr))]} (${max(fr)}$); en az: {kat[fr.index(min(fr))]} (${min(fr)}$).", f"Fark: ${v}$."], f"${v}$", pozitif=True)
    if f == 1:
        yz = r.choice([(40, 25, 20, 15), (35, 30, 20, 15), (45, 30, 15, 10), (30, 25, 25, 20), (50, 20, 20, 10)])
        N = r.choice([200, 300, 400, 500, 600, 800, 1000])
        i, j = r.sample(range(4), 2)
        v = N * (yz[i] - yz[j]) // 100
        kontrol(N * (yz[i] - yz[j]) % 100 == 0 and yz[i] != yz[j])
        return Soru(f"{N} kişinin katıldığı bir ankette tercihlerin yüzdeleri şöyledir: " + ", ".join(f"{a} %{b}" for a, b in zip(kat, yz)) +
                    f". \"{kat[i]}\" tercih edenlerin sayısı, \"{kat[j]}\" tercih edenlerin sayısından kaç fazladır? (Az ise negatif yazılır.)", v,
                    [yz[i] - yz[j], N * yz[i] // 100, -v], [f"Yüzde farkı: ${yz[i]} - {yz[j]} = {yz[i] - yz[j]}$.", f"Kişi farkı: ${N} \\cdot \\frac{{{yz[i] - yz[j]}}}{{100}} = {v}$."], f"${v}$")
    if f == 2:
        deg = list(range(0, 6))
        fr = [r.randint(1, 12) for _ in deg]
        k = r.randint(1, 4)
        v = sum(b for a, b in zip(deg, fr) if a > k)
        return Soru("Bir sınıftaki öğrencilerin evcil hayvan sayıları için frekans tablosu: " + "; ".join(f"{a} hayvan: {b} öğrenci" for a, b in zip(deg, fr)) +
                    f". {k}'den fazla evcil hayvanı olan kaç öğrenci vardır?", v, [sum(b for a, b in zip(deg, fr) if a >= k), sum(fr) - v, v + fr[k]],
                    [f"{k}'den fazla: " + ", ".join(f"{a} hayvan ({b})" for a, b in zip(deg, fr) if a > k) + ".", f"Toplam: ${v}$."], f"${v}$", pozitif=True)
    if f == 3:
        konu, dogru, yanlis = r.choice(ORNEKLEM)
        kalip = r.choice(["Bir araştırmacı {k} incelemek istiyor. Aşağıdaki örneklemlerden hangisi evreni en iyi temsil eder?",
                          "{K} araştırmak için seçilecek örneklemde yanlılıktan kaçınılmalıdır. Hangi örneklem uygundur?",
                          "{K} belirlemeye yönelik bir ankette hangi örneklem seçilirse sonuçlar daha güvenilir olur?"])
        return Soru(kalip.format(k=konu, K=konu[0].upper() + konu[1:]), cozum=[
            "Örneklem, evrenin bütün kesimlerini temsil etmelidir; belirli bir özelliğe göre seçilen gruplar yanlı sonuç verir.",
            "Rastgele seçim her bireye seçilme şansı tanıdığı için yanlılığı azaltır.", f"Uygun örneklem: {dogru.lower()}."], sonuc=dogru, **metin_sec(dogru, yanlis))
    if f == 4:
        xs = [r.randint(10, 59) for _ in range(r.randint(12, 16))]
        alt = r.choice([10, 20, 30, 40, 50])
        v = sum(1 for x in xs if alt <= x <= alt + 9)
        return Soru(f"Bir sınavdan alınan puanlar: {liste(xs)}. Puanlar 10'luk gruplara ayrılırsa {alt}–{alt + 9} grubunda kaç öğrenci bulunur?", v,
                    [v + 1, len(xs) - v, sum(1 for x in xs if alt <= x <= alt + 10)], [f"{alt} ile {alt + 9} arasındaki puanlar: " + (liste(sorted(x for x in xs if alt <= x <= alt + 9)) or "yok") + ".",
                                                                                      f"Sayı: ${v}$."], f"${v}$")
    if f == 5:
        aylar = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"]
        d = [r.randrange(10, 90, 5) for _ in aylar]
        art = [d[i + 1] - d[i] for i in range(5)]
        kontrol(art.count(max(art)) == 1 and max(art) > 0)
        v = max(art)
        i = art.index(v)
        return Soru("Bir ürünün aylara göre satışları: " + ", ".join(f"{a} {b}" for a, b in zip(aylar, d)) + ". Ardışık iki ay arasındaki en büyük artış kaç adettir?", v,
                    [max(d) - min(d), art[(i + 1) % 5] if art[(i + 1) % 5] != v else v + 5, d[i + 1]], ["Ardışık aylar arasındaki değişimler: " + ", ".join(map(str, art)) + ".",
                                                                                                         f"En büyük artış ${v}$ ({aylar[i]}–{aylar[i + 1]})."], f"${v}$", pozitif=True)
    raise Tekrar()
