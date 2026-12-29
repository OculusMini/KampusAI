"""Matematik II — Veriden Olasılığa (Maarif): olasılık (M24), koşullu olasılık (M25), olasılık modelleri ve karar (M26)."""
import itertools
import math
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import isim, kontrol, Tekrar

from .mat2y import KAYIT as K

U7 = "Veriden Olasılığa"
RENK = ["kırmızı", "mavi", "yeşil", "sarı", "beyaz", "siyah", "mor", "turuncu"]


def asal(n):
    return n > 1 and all(n % p for p in range(2, int(math.isqrt(n)) + 1))


def ol(v):
    return dict(aralik=(0, 1), pozitif=True)


def fs(x):
    return f"${sayi(x)}$"


# ------------------------------------------------------------------ M24 olasılık
@K.aile(kod="MAT-M24", sinif=9, unite=U7, formlar=8, kazanim="Deneysel ve teorik olasılık")
def olasilik2(r, f):
    if f == 0:
        n = r.choice([20, 24, 25, 30, 36, 40, 50])
        tur = r.choice(["asal", "tam kare", "4'ün katı", "rakamları toplamı 5 olan"])
        test = {"asal": asal, "tam kare": lambda x: math.isqrt(x) ** 2 == x, "4'ün katı": lambda x: x % 4 == 0,
                "rakamları toplamı 5 olan": lambda x: sum(map(int, str(x))) == 5}[tur]
        uyg = [x for x in range(1, n + 1) if test(x)]
        v = F(len(uyg), n)
        kontrol(len(uyg) >= 2)
        return Soru(f"1'den {n}'e kadar numaralandırılmış kartlardan rastgele çekilen bir kartın {tur} bir sayı olma olasılığı kaçtır?".replace("olan bir sayı", "olan bir sayı"),
                    v, [F(len(uyg) + 1, n), F(len(uyg), n - 1), 1 - v], [f"Tüm durumlar: ${n}$.", f"Uygun durumlar: {', '.join(map(str, uyg))} — ${len(uyg)}$ tane.",
                                                                       f"Olasılık: $\\frac{{{len(uyg)}}}{{{n}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 1:
        a, b = r.randint(2, 9), r.randint(2, 9)
        c1, c2 = r.sample(RENK, 2)
        v = F(2 * a * b, (a + b) * (a + b - 1))
        return Soru(f"Bir torbada {a} {c1} ve {b} {c2} bilye vardır. Torbadan geri konmadan art arda iki bilye çekiliyor. Çekilen bilyelerin farklı renkte olma olasılığı kaçtır?",
                    v, [F(2 * a * b, (a + b) ** 2), F(a * b, (a + b) * (a + b - 1)), 1 - v], [
                        f"Önce {c1} sonra {c2}: $\\frac{{{a}}}{{{a + b}}} \\cdot \\frac{{{b}}}{{{a + b - 1}}}$.",
                        f"Önce {c2} sonra {c1}: $\\frac{{{b}}}{{{a + b}}} \\cdot \\frac{{{a}}}{{{a + b - 1}}}$.",
                        f"Toplam: $2 \\cdot \\frac{{{a * b}}}{{{(a + b) * (a + b - 1)}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 2:
        kel = r.choice(["KALEM", "DEFTER", "SİLGİ", "KİTAP", "OKUL", "MASA", "TAHTA", "BİLGİ", "SINAV", "ÖDEV"])
        harf = r.choice(sorted(set(kel)))
        v = F(kel.count(harf), len(kel))
        return Soru(f"\"{kel}\" kelimesinin harfleri birer karta yazılıp kartlar karıştırılarak yan yana diziliyor. Dizilişin ilk harfinin \"{harf}\" olma olasılığı kaçtır?",
                    v, [F(1, math.factorial(len(kel))) if len(kel) < 6 else F(1, 120), F(1, len(set(kel))), 1 - v], [
                        f"Kelimede ${len(kel)}$ harf var; ilk sıraya her kartın gelme olasılığı eşittir.", f"\"{harf}\" harfi ${kel.count(harf)}$ kartta yazılıdır.",
                        f"Olasılık: $\\frac{{{kel.count(harf)}}}{{{len(kel)}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 3:
        k = r.choice([3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17])
        tur = r.choice(["bölünebilme", "bölünememe"])
        uyg = [x for x in range(10, 100) if (x % k == 0) == (tur == "bölünebilme")]
        v = F(len(uyg), 90)
        return Soru(f"Rastgele seçilen iki basamaklı bir doğal sayının {k} ile tam {tur} olasılığı kaçtır?", v,
                    [F(len(uyg), 100), F(1, k), F(len(uyg) + 1, 90)], ["İki basamaklı doğal sayılar 10'dan 99'a kadar ${90}$ tanedir.",
                                                                    (f"{k}'nin iki basamaklı katları: ${uyg[0]}, {uyg[1]}, \\dots, {uyg[-1]}$ — ${len(uyg)}$ tane." if tur == "bölünebilme" else
                                                                     f"{k}'nin iki basamaklı katları ${90 - len(uyg)}$ tanedir; bölünemeyenler $90 - {90 - len(uyg)} = {len(uyg)}$ tanedir."),
                                                                    f"Olasılık: $\\frac{{{len(uyg)}}}{{90}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 4:
        a, b = r.sample(["asal", "çift", "tek", "3'ten büyük", "5'ten küçük", "3'ün katı"], 2)
        test = {"asal": asal, "çift": lambda x: x % 2 == 0, "tek": lambda x: x % 2 == 1, "3'ten büyük": lambda x: x > 3,
                "5'ten küçük": lambda x: x < 5, "3'ün katı": lambda x: x % 3 == 0}
        uyg = [x for x in range(1, 7) if test[a](x) or test[b](x)]
        v = F(len(uyg), 6)
        kontrol(0 < len(uyg) < 6)
        return Soru(f"Hilesiz bir zar atıldığında üst yüze gelen sayının {a} veya {b} olma olasılığı kaçtır?", v,
                    [F(sum(test[a](x) for x in range(1, 7)) + sum(test[b](x) for x in range(1, 7)), 12), 1 - v if 1 - v != v else F(1, 6), F(len(uyg) - 1, 6) if len(uyg) > 1 else F(5, 6)],
                    [f"{a.capitalize()} olanlar: {[x for x in range(1, 7) if test[a](x)]}; {b} olanlar: {[x for x in range(1, 7) if test[b](x)]}.",
                     f"\"veya\" en az birini sağlayanları ister: {uyg} — ${len(uyg)}$ durum.", f"Olasılık: $\\frac{{{len(uyg)}}}{{6}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 5:
        n = r.choice([50, 80, 100, 120, 150, 200, 250])
        k = r.randint(n // 10, n // 2)
        N = r.choice([300, 500, 600, 1000, 1200])
        v = F(k * N, n)
        kontrol(v.denominator == 1)
        olay = r.choice(["raptiyenin sivri ucu yukarı gelecek biçimde düşmesi", "bir okçunun hedefin merkezini vurması", "bir makinenin kusurlu ürün üretmesi"])
        return Soru(f"Bir deneyde {n} denemenin {k} tanesinde \"{olay}\" olayı gözlenmiştir. Deneysel olasılık aynı kalırsa {N} denemede bu olayın kaç kez gözlenmesi beklenir?",
                    v, [k * N // n + 10, k, N - v], [f"Deneysel olasılık: $\\frac{{{k}}}{{{n}}}$.", f"Beklenen sayı: ${N} \\cdot \\frac{{{k}}}{{{n}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 6:
        a, b, c = r.randint(1, 5), r.randint(1, 5), r.randint(1, 5)
        top = a + b + c
        v = F(c, top)
        return Soru(f"Bir torbadaki bilyelerden rastgele birinin kırmızı olma olasılığı $\\frac{{{a}}}{{{top}}}$, mavi olma olasılığı $\\frac{{{b}}}{{{top}}}$ olup torbada yalnızca kırmızı, mavi ve yeşil bilyeler vardır. Çekilen bilyenin yeşil olma olasılığı kaçtır?",
                    v, [F(a + b, top), F(1, 3), F(c, top + 1)], ["Bir deneydeki tüm ayrık sonuçların olasılıkları toplamı 1'dir.",
                                                                 f"$P(\\text{{yeşil}}) = 1 - \\frac{{{a}}}{{{top}}} - \\frac{{{b}}}{{{top}}}$.", f"$= \\frac{{{c}}}{{{top}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 7:
        satir = [r.randint(3, 15) for _ in range(4)]
        kiz_gozluk, kiz_gozluksuz, erk_gozluk, erk_gozluksuz = satir
        top = sum(satir)
        sor = r.choice([("gözlüklü bir kız", kiz_gozluk), ("gözlüksüz bir erkek", erk_gozluksuz), ("gözlüklü", kiz_gozluk + erk_gozluk), ("kız", kiz_gozluk + kiz_gozluksuz)])
        v = F(sor[1], top)
        return Soru(f"Bir sınıfta {kiz_gozluk} gözlüklü kız, {kiz_gozluksuz} gözlüksüz kız, {erk_gozluk} gözlüklü erkek ve {erk_gozluksuz} gözlüksüz erkek öğrenci vardır. Rastgele seçilen bir öğrencinin {sor[0]} olma olasılığı kaçtır?",
                    v, [F(sor[1], top - sor[1]) if top != 2 * sor[1] else v + F(1, top), F(1, 4), 1 - v if 1 - v != v else F(1, top)],
                    [f"Toplam öğrenci: ${top}$.", f"İstenen gruptaki öğrenci: ${sor[1]}$.", f"Olasılık: $\\frac{{{sor[1]}}}{{{top}}} = {sayi(v)}$."], fs(v), **ol(v))
    raise Tekrar()


# ------------------------------------------------------------------ M25 koşullu olasılık
@K.aile(kod="MAT-M25", sinif=10, unite=U7, formlar=8, kazanim="Koşullu olasılık, bağımlı ve bağımsız olaylar")
def kosullu2(r, f):
    if f == 0:
        sut = r.choice([("Matematik", "Fen"), ("Kitap", "Film"), ("Sabah", "Akşam")])
        t = [[r.randint(5, 30), r.randint(5, 30)], [r.randint(5, 30), r.randint(5, 30)]]
        i, j = r.randrange(2), r.randrange(2)
        sat = ["kız", "erkek"]
        v = F(t[i][j], t[0][j] + t[1][j])
        return Soru(f"Bir sınıftaki öğrencilerin tercihleri şöyledir: kızlardan {t[0][0]} kişi {sut[0]}, {t[0][1]} kişi {sut[1]}; erkeklerden {t[1][0]} kişi {sut[0]}, {t[1][1]} kişi {sut[1]} tercih etmiştir. Rastgele seçilen bir öğrencinin {sut[j]} tercih ettiği bilindiğine göre {sat[i]} olma olasılığı kaçtır?",
                    v, [F(t[i][j], sum(map(sum, t))), F(t[i][j], sum(t[i])), 1 - v if 1 - v != v else F(1, 3)], [
                        f"Koşul: {sut[j]} tercih edenler — ${t[0][j]} + {t[1][j]} = {t[0][j] + t[1][j]}$ kişi (örnek uzay daralır).",
                        f"Bunlardan {sat[i]} olanlar: ${t[i][j]}$.", f"$P = \\frac{{{t[i][j]}}}{{{t[0][j] + t[1][j]}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 1:
        pa = F(r.randint(1, 9), 10)
        pba = F(r.randint(1, 9), 10)
        v = pa * pba
        return Soru(f"$P(A) = {sayi(pa)}$ ve $P(B \\mid A) = {sayi(pba)}$ olduğuna göre $P(A \\cap B)$ kaçtır?", v,
                    [pa + pba - 1 if pa + pba > 1 else pa * pba + F(1, 10), pba, pa], ["Koşullu olasılık tanımı: $P(B \\mid A) = \\frac{P(A \\cap B)}{P(A)}$.",
                                                                                  f"$P(A \\cap B) = P(A) \\cdot P(B \\mid A) = {sayi(pa)} \\cdot {sayi(pba)} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 2:
        pa = F(r.choice([1, 2, 3, 4, 5]), r.choice([5, 6, 8, 10]))
        pb = F(r.choice([1, 2, 3, 4, 5]), r.choice([5, 6, 8, 10]))
        kontrol(0 < pa < 1 and 0 < pb < 1)
        pab = pa * pb
        return Soru(f"$A$ ve $B$ bağımsız iki olaydır. $P(A) = {sayi(pa)}$ ve $P(A \\cap B) = {sayi(pab)}$ olduğuna göre $P(B)$ kaçtır?", pb,
                    [pab, pa, 1 - pb if 1 - pb != pb else pab * 2], ["Bağımsız olaylarda $P(A \\cap B) = P(A) \\cdot P(B)$ olur.",
                                                                    f"$P(B) = \\frac{{P(A \\cap B)}}{{P(A)}} = \\frac{{{sayi(pab)}}}{{{sayi(pa)}}} = {sayi(pb)}$."], fs(pb), **ol(pb))
    if f == 3:
        k, m_ = r.randint(3, 8), r.randint(3, 8)
        c1, c2 = r.sample(RENK, 2)
        hedef = r.choice([c1, c2])
        ilk = r.choice([c1, c2])
        kalan_h = (k if hedef == c1 else m_) - (1 if ilk == hedef else 0)
        v = F(kalan_h, k + m_ - 1)
        return Soru(f"Bir torbada {k} {c1} ve {m_} {c2} bilye vardır. Geri konmadan iki bilye çekiliyor. İlk bilyenin {ilk} olduğu bilindiğine göre ikinci bilyenin {hedef} olma olasılığı kaçtır?",
                    v, [F(k if hedef == c1 else m_, k + m_), F(kalan_h, k + m_), F(kalan_h + 1, k + m_ - 1)], [
                        f"İlk çekilişten sonra torbada ${k + m_ - 1}$ bilye kalır.", f"Kalan {hedef} bilye sayısı: ${kalan_h}$.",
                        f"$P = \\frac{{{kalan_h}}}{{{k + m_ - 1}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 4:
        t = r.randint(4, 10)
        cift = [(a, b) for a in range(1, 7) for b in range(1, 7) if a + b == t]
        x = r.randint(1, 6)
        uyg = [c for c in cift if x in c]
        kontrol(uyg)
        v = F(len(uyg), len(cift))
        return Soru(f"İki zar birlikte atılıyor. Üst yüzlerdeki sayıların toplamının {t} olduğu bilindiğine göre zarlardan en az birinin {x} olma olasılığı kaçtır?", v,
                    [F(len(uyg), 36), F(1, 6), F(len(uyg) + 1, len(cift)) if len(uyg) < len(cift) else F(1, 2)], [
                        f"Toplamı {t} olan durumlar: {', '.join(f'({a}, {b})' for a, b in cift)} — ${len(cift)}$ durum.",
                        f"Bunlardan en az birinde {x} olanlar: ${len(uyg)}$ durum.", f"$P = \\frac{{{len(uyg)}}}{{{len(cift)}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 5:
        n = r.choice([2, 3])
        kosul = r.choice(["en az biri kız", "ilki kız"])
        uzay = list(itertools.product("KE", repeat=n))
        kos = [u for u in uzay if ("K" in u if kosul == "en az biri kız" else u[0] == "K")]
        hedef = r.choice(["hepsi kız", "en az ikisi kız" if n == 3 else "ikisi de kız"])
        uyg = [u for u in kos if (all(c == "K" for c in u) if hedef in ("hepsi kız", "ikisi de kız") else u.count("K") >= 2)]
        v = F(len(uyg), len(kos))
        return Soru(f"{n} çocuklu bir ailede her çocuğun kız ya da erkek olma olasılığı eşittir. Çocuklardan {kosul} olduğu bilindiğine göre {hedef} olma olasılığı kaçtır?",
                    v, [F(len(uyg), len(uzay)), F(1, 2), F(len(uyg) + 1, len(kos)) if len(uyg) < len(kos) else F(1, 3)], [
                        f"Tüm durumlar: ${2 ** n}$; koşulu sağlayanlar ({kosul}): ${len(kos)}$ durum.", f"Bunlardan {hedef} olanlar: ${len(uyg)}$ durum.",
                        f"$P = \\frac{{{len(uyg)}}}{{{len(kos)}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 6:
        pk = r.choice([40, 45, 50, 55, 60, 65, 70])
        pg = r.choice([20, 25, 30, 40, 50])
        v = F(pk * pg, 10000)
        return Soru(f"Bir okuldaki öğrencilerin yüzde {pk}'ı kızdır ve kız öğrencilerin yüzde {pg}'si gözlük takmaktadır. Rastgele seçilen bir öğrencinin gözlüklü bir kız olma olasılığı kaçtır?",
                    v, [F(pg, 100), F(pk, 100), F(pk + pg, 200)], ["$P(K \\cap G) = P(K) \\cdot P(G \\mid K)$.", f"$= \\frac{{{pk}}}{{100}} \\cdot \\frac{{{pg}}}{{100}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 7:
        pa, pb = F(r.randint(1, 4), 5), F(r.randint(1, 4), 5)
        v = 1 - (1 - pa) * (1 - pb)
        a, b = isim(r, 2)
        return Soru(f"{a} bir atışta hedefi $\\frac{{{pa.numerator}}}{{{pa.denominator}}}$, {b} $\\frac{{{pb.numerator}}}{{{pb.denominator}}}$ olasılıkla vurmaktadır. İkisi birbirinden bağımsız birer atış yaparsa hedefin vurulma olasılığı kaçtır?",
                    v, [pa * pb, pa + pb - 1 if pa + pb > 1 else pa + pb, (1 - pa) * (1 - pb)], [
                        "Hedefin vurulmaması için ikisinin de ıskalaması gerekir.", f"$P(\\text{{ikisi de ıskalar}}) = {sayi(1 - pa)} \\cdot {sayi(1 - pb)} = {sayi((1 - pa) * (1 - pb))}$.",
                        f"$P(\\text{{vurulur}}) = 1 - {sayi((1 - pa) * (1 - pb))} = {sayi(v)}$."], fs(v), **ol(v))
    raise Tekrar()


# ------------------------------------------------------------------ M26 olasılık modelleri ve karar
@K.aile(kod="MAT-M26", sinif=10, unite=U7, formlar=12, sekil=(9, 10), kazanim="Olasılık ağaçları ve olasılık modelleriyle karar")
def olasilik_model(r, f):
    if f == 0:
        a, b, c, d = (r.randint(1, 8) for _ in range(4))
        v = F(1, 2) * F(a, a + b) + F(1, 2) * F(c, c + d)
        return Soru(f"I. torbada {a} kırmızı, {b} mavi; II. torbada {c} kırmızı, {d} mavi bilye vardır. Hilesiz bir para atılıp yazı gelirse I. torbadan, tura gelirse II. torbadan bir bilye çekiliyor. Çekilen bilyenin kırmızı olma olasılığı kaçtır?",
                    v, [F(a + c, a + b + c + d), F(a, a + b) * F(c, c + d), F(1, 2) * F(a, a + b)], [
                        "Olasılık ağacının iki dalı vardır: yazı → I. torba, tura → II. torba (her biri $\\frac{1}{2}$).",
                        f"I. dal: $\\frac{{1}}{{2}} \\cdot \\frac{{{a}}}{{{a + b}}}$; II. dal: $\\frac{{1}}{{2}} \\cdot \\frac{{{c}}}{{{c + d}}}$.",
                        f"Toplam: ${sayi(F(1, 2) * F(a, a + b))} + {sayi(F(1, 2) * F(c, c + d))} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 1:
        k, m_ = r.randint(2, 8), r.randint(2, 8)
        renk = r.choice(["kırmızı", "mavi"])
        x = k if renk == "kırmızı" else m_
        v = F(x * (x - 1), (k + m_) * (k + m_ - 1))
        return Soru(f"Bir torbada {k} kırmızı ve {m_} mavi bilye vardır. Geri konmadan art arda iki bilye çekiliyor. İkisinin de {renk} olma olasılığı kaçtır?",
                    v, [F(x * x, (k + m_) ** 2), F(x, k + m_), F(x * (x - 1), (k + m_) ** 2)], [
                        f"İlk çekilişte {renk}: $\\frac{{{x}}}{{{k + m_}}}$.", f"İkinci çekilişte yine {renk} (biri eksildi): $\\frac{{{x - 1}}}{{{k + m_ - 1}}}$.",
                        f"$P = \\frac{{{x}}}{{{k + m_}}} \\cdot \\frac{{{x - 1}}}{{{k + m_ - 1}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 2:
        k, m_ = r.randint(2, 8), r.randint(2, 8)
        v = F(2 * k * m_, (k + m_) ** 2)
        return Soru(f"Bir torbada {k} kırmızı ve {m_} mavi bilye vardır. Çekilen bilye torbaya geri konarak iki kez çekiliş yapılıyor. Çekilen bilyelerin farklı renkte olma olasılığı kaçtır?",
                    v, [F(2 * k * m_, (k + m_) * (k + m_ - 1)), F(k * m_, (k + m_) ** 2), 1 - v], [
                        "Geri koymalı çekilişlerde iki çekiliş birbirinden bağımsızdır.", f"KM ya da MK: $2 \\cdot \\frac{{{k}}}{{{k + m_}}} \\cdot \\frac{{{m_}}}{{{k + m_}}}$.",
                        f"$P = \\frac{{{2 * k * m_}}}{{{(k + m_) ** 2}}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 3:
        kaz = sorted(r.sample([0, 5, 10, 20, 30, 50, 100], 3))
        oran = r.choice([(1, 2, 7), (1, 3, 6), (2, 3, 5), (1, 4, 5), (1, 1, 8)])
        p = [F(x, 10) for x in oran][::-1]
        e = sum(k * pp for k, pp in zip(kaz, p))
        return Soru(f"Bir oyunda {kaz[0]} TL, {kaz[1]} TL ve {kaz[2]} TL kazanma olasılıkları sırasıyla ${sayi(p[0])}$, ${sayi(p[1])}$ ve ${sayi(p[2])}$'dir. Bu oyunda bir oyun başına beklenen kazanç kaç TL'dir?",
                    e, [F(sum(kaz), 3), max(kaz) * p[2], e + 5], ["Beklenen değer, her sonucun değeri ile olasılığının çarpımlarının toplamıdır.",
                                                                  f"$E = {kaz[0]} \\cdot {sayi(p[0])} + {kaz[1]} \\cdot {sayi(p[1])} + {kaz[2]} \\cdot {sayi(p[2])}$.",
                                                                  f"$E = {sayi(e)}$ TL."], f"${sayi(e)}$ TL")
    if f == 4:
        p = F(r.randint(1, 5), 6)
        n = r.choice([2, 3])
        v = 1 - (1 - p) ** n
        olay = r.choice(["bir basketbolcunun serbest atışı sayıya çevirmesi", "bir tohumun çimlenmesi", "bir lambanın ilk denemede yanması"])
        return Soru(f"\"{olay}\" olasılığı ${sayi(p)}$'dir. Bu olay birbirinden bağımsız {n} kez denenirse en az bir kez gerçekleşme olasılığı kaçtır?",
                    v, [p * n if p * n <= 1 else 1 - p, (1 - p) ** n, p ** n], ["\"En az bir kez\" olayının tümleyeni \"hiç gerçekleşmemesi\"dir.",
                                                                                f"$P(\\text{{hiç}}) = \\left({sayi(1 - p)}\\right)^{n} = {sayi((1 - p) ** n)}$.",
                                                                                f"$P(\\text{{en az bir}}) = 1 - {sayi((1 - p) ** n)} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 5:
        k = r.randint(4, 11)
        tur = r.choice(["en az", "en çok"])
        uyg = [(a, b) for a in range(1, 7) for b in range(1, 7) if (a + b >= k if tur == "en az" else a + b <= k)]
        v = F(len(uyg), 36)
        return Soru(f"İki zar birlikte atıldığında üst yüzlerdeki sayıların toplamının {tur} {k} olma olasılığı kaçtır?", v,
                    [F(len([1 for a in range(1, 7) for b in range(1, 7) if a + b == k]), 36), F(len(uyg), 36) + F(1, 36), 1 - v], [
                        "Tüm durumlar: $36$.", f"Toplamı en az {k} olan durumlar: ${len(uyg)}$.", f"$P = \\frac{{{len(uyg)}}}{{36}} = {sayi(v)}$."], fs(v), **ol(v))
    if f == 6:
        p = r.choice([F(1, 4), F(1, 5), F(2, 5), F(3, 10), F(1, 10)])
        n = r.choice([20, 40, 50, 60, 100, 120])
        v = p * n
        kontrol(v.denominator == 1)
        return Soru(f"Bir şans oyununda kazanma olasılığı ${sayi(p)}$'dir. Oyun {n} kez oynanırsa kaç kez kazanılması beklenir?", v,
                    [v + 2, n // 2, v * 2], ["Beklenen sayı: deneme sayısı × olasılık.", f"${n} \\cdot {sayi(p)} = {v}$."], f"${v}$", pozitif=True)
    if f == 7:
        f1, k1, f2, k2 = r.randint(5, 20), r.choice([10, 20, 30, 40, 50]), r.randint(5, 20), r.choice([10, 20, 30, 40, 50])
        pa, pb = F(r.randint(1, 4), 5), F(r.randint(1, 4), 5)
        ea, eb = pa * k1 - (1 - pa) * f1, pb * k2 - (1 - pb) * f2
        kontrol(ea != eb)
        v = abs(ea - eb)
        return Soru(f"A oyununda kazanma olasılığı ${sayi(pa)}$, kazanınca {k1} puan alınıp kaybedince {f1} puan veriliyor. B oyununda kazanma olasılığı ${sayi(pb)}$, kazanınca {k2} puan alınıp kaybedince {f2} puan veriliyor. İki oyunun beklenen puanları arasındaki fark kaçtır?",
                    v, [abs(k1 - k2), abs(ea + eb), abs(pa * k1 - pb * k2)], [f"$E(A) = {sayi(pa)} \\cdot {k1} - {sayi(1 - pa)} \\cdot {f1} = {sayi(ea)}$.",
                                                                            f"$E(B) = {sayi(pb)} \\cdot {k2} - {sayi(1 - pb)} \\cdot {f2} = {sayi(eb)}$.",
                                                                            f"Fark: $|{sayi(ea)} - ({sayi(eb)})| = {sayi(v)}$; beklenen puanı büyük olan oyun {'A' if ea > eb else 'B'}."], fs(v))
    if f == 8:
        pt = F(r.randint(1, 9), 10)
        n = r.choice([2, 3])
        k = r.randint(1, n)
        v = math.comb(n, k) * pt ** k * (1 - pt) ** (n - k)
        return Soru(f"Bir öğrencinin her test sorusunu doğru yapma olasılığı ${sayi(pt)}$'dur ve sorular birbirinden bağımsızdır. {n} sorudan tam olarak {k} tanesini doğru yapma olasılığı kaçtır?",
                    v, [pt ** k, math.comb(n, k) * pt ** k, pt ** k * (1 - pt) ** (n - k)], [
                        f"{k} doğru {n - k} yanlışın her bir sıralanışının olasılığı ${sayi(pt)}^{{{k}}} \\cdot {sayi(1 - pt)}^{{{n - k}}}$.",
                        f"Bu sıralanışların sayısı $\\binom{{{n}}}{{{k}}} = {math.comb(n, k)}$.", f"$P = {math.comb(n, k)} \\cdot {sayi(pt ** k)} \\cdot {sayi((1 - pt) ** (n - k))} = {sayi(v)}$."],
                    fs(v), **ol(v))
    if f == 9:
        n = r.choice([6, 8, 10, 12])
        sayilar = list(range(1, n + 1))
        tur = r.choice(["çift", "asal", "3'ün katı", "4'ten büyük"])
        test = {"çift": lambda x: x % 2 == 0, "asal": asal, "3'ün katı": lambda x: x % 3 == 0, "4'ten büyük": lambda x: x > 4}[tur]
        uyg = [x for x in sayilar if test(x)]
        v = F(len(uyg), n)
        return Soru(f"Şekildeki çark eşit büyüklükte dilimlere ayrılmıştır. Çark çevrildiğinde ok işaretinin {tur} bir sayının bulunduğu dilimde durma olasılığı kaçtır?",
                    v, [F(len(uyg), n + 1), F(1, 2) if v != F(1, 2) else F(1, 3), 1 - v if 1 - v != v else F(1, n)], [
                        f"Çarkta ${n}$ eşit dilim vardır: {', '.join(map(str, sayilar))}.", f"{tur.capitalize()} olanlar: {', '.join(map(str, uyg))} — ${len(uyg)}$ dilim.",
                        f"$P = \\frac{{{len(uyg)}}}{{{n}}} = {sayi(v)}$."], fs(v), sekil=("pasta", dict(etiketler=[str(x) for x in sayilar], degerler=[1] * n, yuzde=False)),
                    verilenler=f"Çarkta 1'den {n}'e kadar numaralı {n} eşit dilim var.", **ol(v))
    if f == 10:
        sonuclar = ["1", "2", "3", "4", "5", "6"]
        frek = [r.randint(5, 25) for _ in sonuclar]
        n = sum(frek)
        i = r.randrange(6)
        v = F(frek[i], n)
        teo = F(1, 6)
        return Soru(f"Tabloda bir zarın {n} kez atılmasıyla elde edilen sonuçların frekansları verilmiştir. \"{sonuclar[i]}\" gelmesinin deneysel olasılığı kaçtır?",
                    v, [teo if teo != v else F(1, 5), F(frek[i], n - frek[i]), F(frek[i] + 1, n)], [
                        f"Tablodan: \"{sonuclar[i]}\" ${frek[i]}$ kez, toplam atış ${n}$.", f"Deneysel olasılık: $\\frac{{{frek[i]}}}{{{n}}} = {sayi(v)}$.",
                        f"Not: Teorik olasılık $\\frac{{1}}{{6}}$ olup deneme sayısı arttıkça deneysel olasılık bu değere yaklaşır."], fs(v),
                    sekil=("tablo", dict(basliklar=["Sonuç"] + sonuclar, satirlar=[["Frekans"] + frek])),
                    verilenler=", ".join(f"{a}: {b}" for a, b in zip(sonuclar, frek)), **ol(v))
    if f == 11:
        p = F(r.randint(1, 9), 10)
        q = F(r.randint(1, 9), 10)
        v = p * q + (1 - p) * (1 - q)
        return Soru(f"Bir hava durumu modeline göre yarın yağmur yağma olasılığı ${sayi(p)}$'dur. Yağmur yağarsa bir maçın ertelenme olasılığı ${sayi(q)}$, yağmazsa maçın oynanma olasılığı ${sayi(1 - q)}$ olarak tahmin ediliyor. Buna göre yarın \"yağmur yağması ve maçın ertelenmesi\" ya da \"yağmur yağmaması ve maçın oynanması\" durumlarından birinin gerçekleşme olasılığı kaçtır?",
                    v, [p * q, p + q - p * q, (1 - p) * q], ["Olasılık ağacında iki dal toplanır.", f"Yağmur ve ertelenme: ${sayi(p)} \\cdot {sayi(q)} = {sayi(p * q)}$.",
                                                             f"Yağmur yok ve oynanma: ${sayi(1 - p)} \\cdot {sayi(1 - q)} = {sayi((1 - p) * (1 - q))}$.",
                                                             f"Toplam: ${sayi(v)}$."], fs(v), **ol(v))
    raise Tekrar()
