"""Matematik I — TYT problemleri: oran-orantı, yüzde, kâr-zarar, faiz, sayı/kesir/yaş, işçi-havuz, hareket,
karışım, saat-takvim, örüntü, grafik ve tablo problemleri."""
import math
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import Soru, Tekrar, ad_ek, ek, ek_e, ek_i, ek_inin, ek_lik, isim, kontrol, m, sayi, duz_sayi

U = "8. Tema (Ek): TYT Temel Kavramlar, Kümeler ve Problemler"
ORAN = dict(kod="MAT.9.E3", sinif=9, unite=U, kazanim="Oran–orantı, yüzde, kâr–zarar ve faiz")
SAYI = dict(kod="MAT.9.E4", sinif=9, unite=U, kazanim="Sayı, kesir ve yaş problemleri")
ISCI = dict(kod="MAT.9.E5", sinif=9, unite=U, kazanim="İşçi–havuz, hareket ve karışım problemleri")
URUNLER = ["kalem", "defter", "kitap", "çanta", "ayakkabı", "mont", "kulaklık", "saat", "bisiklet", "telefon kılıfı",
           "masa lambası", "sırt çantası", "termos", "gömlek"]


def tl(x):
    if isinstance(x, F) and x.denominator != 1:
        return m(sayi(x)) + " TL"
    return f"{duz_sayi(x)} TL"


@K.aile(formlar=7, **ORAN)
def oran(r, f):
    if f == 0:
        p, q = r.sample(range(1, 10), 2)
        kontrol(math.gcd(p, q) == 1)
        k = r.randint(2, 12)
        a, b = p * k, q * k
        hedef = r.choice(["a", "b"])
        v = a if hedef == "a" else b
        return Soru(f"$\\frac{{a}}{{b}} = \\frac{{{p}}}{{{q}}}$ ve $a + b = {a + b}$ olduğuna göre ${hedef}$ kaçtır?", v,
                    [b if hedef == "a" else a, a + b - v + 1, v + k, v - k],
                    [f"$a = {p}k$, $b = {q}k$ yazılır.", f"${p}k + {q}k = {a + b} \\Rightarrow k = {k}$.", f"${hedef} = {v}$."], f"${v}$")
    if f == 1:
        x, y, z = r.sample(range(2, 10), 3)
        k = r.randint(2, 9)
        T = (x + y + z) * k
        hedef = r.choice(["a", "b", "c"])
        v = {"a": x, "b": y, "c": z}[hedef] * k
        return Soru(f"$\\frac{{a}}{{{x}}} = \\frac{{b}}{{{y}}} = \\frac{{c}}{{{z}}}$ ve $a + b + c = {T}$ olduğuna göre ${hedef}$ kaçtır?", v,
                    [x * k if hedef != "a" else y * k, T // 3 if T // 3 != v else v + 2, v + k, v - k],
                    [f"Ortak oran $k$ olsun: $a = {x}k$, $b = {y}k$, $c = {z}k$.", f"${x + y + z}k = {T} \\Rightarrow k = {k}$.",
                     f"${hedef} = {v}$."], f"${v}$")
    if f == 2:
        urun = r.choice(["elma", "peynir", "çay", "un", "pirinç", "kahve"])
        x = r.randint(2, 9)
        fiyat = r.randint(3, 40) * 5
        y = r.randint(2, 15)
        kontrol(x != y)
        v = F(fiyat * y, x)
        kontrol(v.denominator == 1)
        return Soru(f"{x} kg {urun} {fiyat} TL olduğuna göre aynı fiyattan {y} kg {urun} kaç TL'dir?", v,
                    [F(fiyat * x, y) if F(fiyat * x, y).denominator == 1 else v + fiyat, fiyat * y, v + F(fiyat, x), v - F(fiyat, x)],
                    [f"Miktar ile fiyat doğru orantılıdır; 1 kg: $\\frac{{{fiyat}}}{{{x}}}$ TL.", f"{y} kg: $\\frac{{{fiyat} \\cdot {y}}}{{{x}}} = {sayi(v)}$ TL."],
                    f"{sayi(v)} TL", bicim=lambda t: tl(t))
    if f == 3:
        n = r.randint(3, 15)
        g = r.randint(4, 30)
        mm = r.randint(2, 20)
        kontrol(mm != n and (n * g) % mm == 0)
        v = n * g // mm
        return Soru(f"Bir işi {n} işçi {g} günde bitiriyor. Aynı hızda çalışan {mm} işçi bu işi kaç günde bitirir?", v,
                    [g * mm // n if g * mm // n not in (v, 0) else v + 3, v + 1, v - 1 if v > 1 else v + 2, n + g - mm if n + g - mm > 0 else v + 4],
                    ["İşçi sayısı ile süre ters orantılıdır: işçi × gün sabittir.", f"${n} \\cdot {g} = {mm} \\cdot x \\Rightarrow x = {v}$."], f"${v}$ gün")
    if f == 4:
        olcek = r.choice([100000, 200000, 250000, 500000, 1000000, 2000000])
        cm = r.randint(2, 25)
        km = F(cm * olcek, 100000)
        return Soru(f"$1 : {olcek}$ ölçekli bir haritada iki şehir arası ${cm}$ cm olarak gösterilmiştir. İki şehir arasındaki gerçek uzaklık kaç km'dir?",
                    km, [km * 10, km / 10, F(cm * olcek, 1000), km + cm],
                    [f"Gerçek uzunluk: ${cm} \\cdot {olcek} = {cm * olcek}$ cm.", f"1 km = 100000 cm olduğundan $\\frac{{{cm * olcek}}}{{100000}} = {sayi(km)}$ km."],
                    f"{sayi(km)} km", bicim=lambda t: m(sayi(t)) + " km")
    if f == 5:
        # x ile y ters orantılı; x=a iken y=b; x=c iken y?
        a, b = r.randint(2, 20), r.randint(2, 30)
        c = r.randint(2, 40)
        kontrol(c != a and (a * b) % c == 0)
        v = a * b // c
        return Soru(f"$x$ ile $y$ ters orantılıdır. $x = {a}$ iken $y = {b}$ olduğuna göre $x = {c}$ iken $y$ kaçtır?", v,
                    [F(b * c, a) if F(b * c, a).denominator == 1 and F(b * c, a) != v else v + 2, v + 1, v * 2, a * b],
                    ["Ters orantıda çarpım sabittir: $x \\cdot y = k$.", f"$k = {a} \\cdot {b} = {a * b}$; $y = \\frac{{{a * b}}}{{{c}}} = {v}$."], f"${v}$")
    if f == 6:
        a, b = r.sample(isim.__defaults__ and ["Ali", "Can"] or [], 0) or isim(r, 2)
        p, q = r.sample(range(2, 9), 2)
        kontrol(math.gcd(p, q) == 1)
        k = r.randint(5, 60) * 10
        T = (p + q) * k
        return Soru(f"{a} ve {b} toplam {T} TL'yi ${p}$ ve ${q}$ sayılarıyla doğru orantılı olarak paylaşıyor. {b} kaç TL alır?", q * k,
                    [p * k, T // 2, q * k + k, (q - p) * k if (q - p) * k > 0 else q * k - k],
                    [f"Paylar ${p}k$ ve ${q}k$; toplam ${p + q}k = {T} \\Rightarrow k = {k}$.", f"{b}: ${q} \\cdot {k} = {q * k}$ TL."],
                    f"{q * k} TL", bicim=lambda t: tl(t))
    raise Tekrar()


@K.aile(formlar=8, **ORAN)
def yuzde(r, f):
    if f == 0:
        p = r.choice([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75])
        n = r.randint(4, 80) * 20
        v = n
        b = p * n // 100
        kontrol(p * n % 100 == 0)
        return Soru(f"Bir sayının %{p}'{ek_i(p)} ${b}$ olduğuna göre bu sayı kaçtır?", v, [b * p // 10 if b * p // 10 != v else v + 20, v // 2, v + b, v - b],
                    [f"Sayı $x$ ise $\\frac{{{p}}}{{100}} x = {b}$.", f"$x = \\frac{{{b} \\cdot 100}}{{{p}}} = {v}$."], f"${v}$")
    if f == 1:
        fiyat = r.randint(4, 60) * 50
        a, b = r.choice([10, 20, 25, 30, 40, 50]), r.choice([10, 20, 25, 30, 40, 50])
        son = F(fiyat) * (100 + a) / 100 * (100 - b) / 100
        kontrol(son.denominator == 1)
        return Soru(f"Fiyatı {fiyat} TL olan bir ürüne önce %{a} zam, ardından yeni fiyat üzerinden %{b} indirim yapılıyor. Ürünün son fiyatı kaç TL'dir?",
                    son, [F(fiyat * (100 + a - b), 100), fiyat, son + fiyat * F(a, 100) if (son + fiyat * F(a, 100)).denominator == 1 else son + 10, son - 10],
                    [f"Zamlı fiyat: ${fiyat} \\cdot \\frac{{{100 + a}}}{{100}} = {sayi(F(fiyat * (100 + a), 100))}$ TL.",
                     f"İndirimli fiyat: ${sayi(F(fiyat * (100 + a), 100))} \\cdot \\frac{{{100 - b}}}{{100}} = {sayi(son)}$ TL."], f"{sayi(son)} TL",
                    bicim=lambda t: tl(t))
    if f == 2:
        a, b = r.sample([10, 20, 25, 30, 40, 50], 2)
        kalan = (100 - a) * (100 - b)
        top = F(10000 - kalan, 100)
        return Soru(f"Bir mağaza bir ürüne art arda %{a} ve %{b} indirim uyguluyor. Toplam indirim oranı yüzde kaçtır?", top,
                    [a + b, F(a * b, 100), top + 5, top - 5],
                    [f"İlk indirimden sonra fiyatın %{100 - a}'{ek_i(100 - a)} kalır; ikinci indirimden sonra bunun %{100 - b}'{ek_i(100 - b)} kalır.",
                     f"Kalan oran: $\\frac{{{100 - a}}}{{100}} \\cdot \\frac{{{100 - b}}}{{100}} = \\frac{{{kalan}}}{{10000}}$, yani %{duz_sayi(F(kalan, 100))}.",
                     f"Toplam indirim: $100 - {sayi(F(kalan, 100))} = {sayi(top)}$."], f"%{duz_sayi(top)}", bicim=lambda t: "%" + duz_sayi(t))
    if f == 3:
        p = r.choice([10, 20, 25, 30, 40, 50, 60, 75])
        erkek = r.randint(4, 40)
        toplam = F(erkek * 100, 100 - p)
        kontrol(toplam.denominator == 1)
        return Soru(f"Bir sınıftaki öğrencilerin %{p}'{ek_i(p)} kızdır. Sınıfta {erkek} erkek öğrenci olduğuna göre sınıf mevcudu kaçtır?", toplam,
                    [F(erkek * 100, p) if F(erkek * 100, p).denominator == 1 else toplam + 4, erkek + p, toplam + 2, toplam - 2],
                    [f"Erkekler sınıfın %{100 - p}'{ek_i(100 - p)} kadardır.", f"$\\frac{{{100 - p}}}{{100}} x = {erkek} \\Rightarrow x = {sayi(toplam)}$."], f"${sayi(toplam)}$")
    if f == 4:
        p = r.choice([10, 15, 20, 25, 30, 40, 50])
        ilk = r.randint(4, 80) * 20
        son = F(ilk * (100 - p), 100)
        kontrol(son.denominator == 1)
        return Soru(f"%{p} indirimle {sayi(son)} TL'ye satılan bir ürünün indirimsiz fiyatı kaç TL'dir?", ilk,
                    [son + son * p / 100 if (son + son * p / 100).denominator == 1 else ilk + 20, ilk - 20, ilk + 40, son],
                    [f"İndirimli fiyat, indirimsiz fiyatın %{100 - p}'{ek_i(100 - p)} kadardır: $\\frac{{{100 - p}}}{{100}} x = {sayi(son)}$.", f"$x = {ilk}$ TL."],
                    f"{ilk} TL", bicim=lambda t: tl(t))
    if f == 5:
        maas = r.randint(10, 60) * 1000
        p = r.choice([10, 15, 20, 25, 30, 40, 50])
        artis = maas * p // 100
        return Soru(f"Maaşı {maas} TL olan bir çalışanın maaşına %{p} zam yapılıyor. Çalışanın yeni maaşı kaç TL olur?", maas + artis,
                    [maas + p * 10, maas * (100 - p) // 100, maas + artis * 2, maas + artis // 2],
                    [f"Zam miktarı: ${maas} \\cdot \\frac{{{p}}}{{100}} = {artis}$ TL.", f"Yeni maaş: ${maas} + {artis} = {maas + artis}$ TL."],
                    f"{maas + artis} TL", bicim=lambda t: tl(t), zorluk=1)
    if f == 6:
        a = r.randint(4, 60) * 10
        b = a + r.choice([-1, 1]) * r.choice([5, 10, 20, 25, 30, 40, 50]) * a // 100
        p = F(b - a, a) * 100
        kontrol(p.denominator == 1 and b != a)
        tur = "artmıştır" if b > a else "azalmıştır"
        return Soru(f"Bir kitapçıdaki satış sayısı bir ayda {a}'dan {b}'ye {'çıkmıştır' if b > a else 'düşmüştür'}. Satışlar yüzde kaç {tur}?".replace(f"{a}'dan", f"{a}'{ 'den' if ek_e(a) == 'e' or ek_e(a) == 'ye' else 'dan'}").replace(f"{b}'ye", f"{b}'{ek_e(b)}"),
                    abs(p), [abs(F(b - a, b) * 100) if abs(F(b - a, b) * 100).denominator == 1 else abs(p) + 5, abs(b - a), abs(p) + 10, abs(p) * 2],
                    [f"Değişim miktarı: ${abs(b - a)}$.", f"Yüzde değişim: $\\frac{{{abs(b - a)}}}{{{a}}} \\cdot 100 = {sayi(abs(p))}$."], f"%{sayi(abs(p))}",
                    bicim=lambda t: "%" + duz_sayi(t))
    if f == 7:
        x = r.randint(2, 9) * 10
        p1 = r.choice([10, 20, 30, 40])
        p2 = r.choice([10, 20, 25, 50])
        kontrol(p1 != p2)
        v = F(x * p1 * p2, 10000)
        kontrol(v.denominator == 1)
        return Soru(f"${x}$ sayısının %{p1}'{ek_inin(p1)} %{p2}'{ek_i(p2)} kaçtır?", v,
                    [F(x * (p1 + p2), 100), v * 10, v + 1, F(x * p1, 100)],
                    [f"${x} \\cdot \\frac{{{p1}}}{{100}} = {sayi(F(x * p1, 100))}$.", f"${sayi(F(x * p1, 100))} \\cdot \\frac{{{p2}}}{{100}} = {sayi(v)}$."], f"${sayi(v)}$")
    raise Tekrar()


@K.aile(formlar=6, **ORAN)
def kar_zarar(r, f):
    urun = r.choice(URUNLER)
    if f in (0, 1, 2):
        urun = r.choice(["ürün", "mal", "cihaz", "eşya"])
    if f == 0:
        M = r.randint(4, 120) * 25
        p = r.choice([10, 20, 25, 30, 40, 50, 60])
        S = F(M * (100 + p), 100)
        kontrol(S.denominator == 1)
        return Soru(f"Maliyeti {M} TL olan bir {urun} %{p} kârla satılıyor. Satış fiyatı kaç TL'dir?", S,
                    [M + p, F(M * (100 - p), 100), S + 25, S - 25],
                    [f"Kâr: ${M} \\cdot \\frac{{{p}}}{{100}} = {sayi(F(M * p, 100))}$ TL.", f"Satış: ${M} + {sayi(F(M * p, 100))} = {sayi(S)}$ TL."],
                    f"{sayi(S)} TL", bicim=lambda t: tl(t))
    if f == 1:
        M = r.randint(4, 120) * 20
        p = r.choice([10, 20, 25, 30, 40, 50, 60])
        S = F(M * (100 + p), 100)
        kontrol(S.denominator == 1)
        return Soru(f"Bir {urun} {sayi(S)} TL'ye satıldığında %{p} kâr ediliyor. {urun.capitalize()}ın maliyeti kaç TL'dir?".replace(f"{urun.capitalize()}ın", "Bunun"), M,
                    [S - S * p / 100 if (S - S * p / 100).denominator == 1 and S - S * p / 100 != M else M - 20, M + 20, S - p, M + 40],
                    [f"Satış fiyatı maliyetin %{100 + p}'{ek_i(100 + p)} kadardır: $\\frac{{{100 + p}}}{{100}} x = {sayi(S)}$.", f"$x = {M}$ TL."], f"{M} TL",
                    bicim=lambda t: tl(t))
    if f == 2:
        a, b = r.choice([10, 20, 25, 30]), r.choice([5, 10, 15, 20])
        M = r.randint(2, 40) * 20
        fark = F(M * (a + b), 100)
        kontrol(fark.denominator == 1)
        return Soru(f"Bir satıcı bir {urun}ı %{a} kârla satmak yerine %{b} zararla satsaydı {sayi(fark)} TL daha az kazanacaktı. {urun.capitalize()}ın maliyeti kaç TL'dir?".replace(f"{urun}ı", "ürünü").replace(f"{urun.capitalize()}ın", "Ürünün"),
                    M, [F(fark * 100, a) if F(fark * 100, a).denominator == 1 else M + 20, M + 20, M - 20, fark * 2],
                    [f"İki satış arasındaki fark maliyetin %{a} + %{b} = %{a + b}'{ek_i(a + b)} kadardır.", f"$\\frac{{{a + b}}}{{100}} x = {sayi(fark)} \\Rightarrow x = {M}$ TL."],
                    f"{M} TL", bicim=lambda t: tl(t))
    if f == 3:
        alis = r.randint(2, 40) * 5
        p = r.choice([10, 20, 25, 40, 50, 60, 80, 100])
        satis = F(alis * (100 + p), 100)
        kontrol(satis.denominator == 1)
        n = r.randint(10, 60)
        return Soru(f"Tanesi {alis} TL'den {n} {urun} alan bir satıcı, tanesini {sayi(satis)} TL'den satıyor. Satıcının kâr yüzdesi kaçtır?", p,
                    [F((satis - alis) * 100, satis) if F((satis - alis) * 100, satis).denominator == 1 and F((satis - alis) * 100, satis) != p else p + 5, p + 10, p - 5, satis - alis],
                    [f"Tane başına kâr: ${sayi(satis)} - {alis} = {sayi(satis - alis)}$ TL.", f"Kâr yüzdesi maliyete göre: $\\frac{{{sayi(satis - alis)}}}{{{alis}}} \\cdot 100 = {p}$."],
                    f"%{p}", bicim=lambda t: "%" + duz_sayi(t))
    if f == 4:
        a = r.choice([20, 25, 40, 50, 60, 80, 100])
        b = r.choice([10, 20, 25, 30, 40])
        oran = F(100 + a, 100) * F(100 - b, 100)
        kar = (oran - 1) * 100
        kontrol(kar.denominator == 1 and kar != 0)
        return Soru(f"Bir mağaza etiket fiyatını maliyetin %{a} fazlası olarak belirliyor, sonra etiket fiyatı üzerinden %{b} indirim yapıyor. Mağaza bu satıştan yüzde kaç {'kâr' if kar > 0 else 'zarar'} eder?",
                    abs(kar), [a - b if a - b > 0 and a - b != abs(kar) else abs(kar) + 4, abs(kar) + 5, abs(kar) + 10, a],
                    [f"Maliyet 100 birim olsun; etiket fiyatı ${100 + a}$.", f"İndirimli fiyat: ${100 + a} \\cdot \\frac{{{100 - b}}}{{100}} = {sayi(oran * 100)}$.",
                     f"{'Kâr' if kar > 0 else 'Zarar'}: $|{sayi(oran * 100)} - 100| = {sayi(abs(kar))}$, yani %{sayi(abs(kar))}."], f"%{sayi(abs(kar))}",
                    bicim=lambda t: "%" + duz_sayi(t))
    if f == 5:
        n = r.randint(20, 100)
        alis = r.randint(5, 50)
        satis = alis + r.randint(2, 20)
        bozuk = r.randint(1, n // 4)
        kar = (n - bozuk) * satis - n * alis
        kontrol(kar > 0)
        return Soru(f"Tanesi {alis} TL'den {n} {urun} alan bir esnaf, bunlardan {bozuk} tanesini hasarlı olduğu için satamıyor; kalanların tanesini {satis} TL'den satıyor. Esnafın kârı kaç TL'dir?",
                    kar, [n * (satis - alis), kar + bozuk * satis, kar - bozuk * alis, (n - bozuk) * (satis - alis)],
                    [f"Toplam maliyet: ${n} \\cdot {alis} = {n * alis}$ TL.", f"Gelir: ${n - bozuk} \\cdot {satis} = {(n - bozuk) * satis}$ TL.",
                     f"Kâr: ${(n - bozuk) * satis} - {n * alis} = {kar}$ TL."], f"{kar} TL", bicim=lambda t: tl(t))
    raise Tekrar()


@K.aile(formlar=4, **ORAN)
def faiz(r, f):
    A = r.randint(2, 50) * 1000
    p = r.choice([10, 12, 15, 18, 20, 24, 25, 30, 36, 40])
    t = r.choice([1, 2, 3, 4, 5])
    faiz_ = A * p * t // 100
    kontrol(A * p * t % 100 == 0)
    if f == 0:
        return Soru(f"{A} TL, yıllık %{p} basit faizle {t} yıl bankada tutuluyor. Elde edilen faiz kaç TL'dir?", faiz_,
                    [A * p // 100, faiz_ + A, faiz_ * 2, faiz_ // 2 if faiz_ % 2 == 0 else faiz_ + 100],
                    ["Basit faiz: $\\text{Faiz} = \\frac{A \\cdot n \\cdot t}{100}$.".replace("\\text", "\\mathrm"),
                     f"$\\frac{{{A} \\cdot {p} \\cdot {t}}}{{100}} = {faiz_}$ TL."], f"{faiz_} TL", bicim=lambda x: tl(x))
    if f == 1:
        return Soru(f"Yıllık %{p} basit faizle {t} yıl bankada kalan bir para {faiz_} TL faiz getiriyor. Yatırılan para kaç TL'dir?", A,
                    [faiz_ * 100 // p, A + faiz_, A // 2, A * 2], [f"$\\frac{{A \\cdot {p} \\cdot {t}}}{{100}} = {faiz_}$.",
                                                                     f"$A = \\frac{{{faiz_} \\cdot 100}}{{{p * t}}} = {A}$ TL."], f"{A} TL", bicim=lambda x: tl(x))
    if f == 2:
        return Soru(f"{A} TL, yıllık %{p} basit faizle bankaya yatırılıyor. Paranın faiziyle birlikte {A + faiz_} TL olması için kaç yıl beklemek gerekir?", t,
                    [t + 1, t + 2, t * 2, t + 3], [f"Gereken faiz: ${A + faiz_} - {A} = {faiz_}$ TL.",
                                                   f"$\\frac{{{A} \\cdot {p} \\cdot t}}{{100}} = {faiz_} \\Rightarrow t = {t}$."], f"{t} yıl",
                    bicim=lambda x: f"{x} yıl")
    if f == 3:
        return Soru(f"{A} TL, {t} yıl sonunda basit faizle {A + faiz_} TL olmuştur. Yıllık faiz oranı yüzde kaçtır?", p,
                    [p + 5, p - 5 if p > 5 else p + 10, p * 2, p + 2],
                    [f"Faiz: ${faiz_}$ TL.", f"$\\frac{{{A} \\cdot n \\cdot {t}}}{{100}} = {faiz_} \\Rightarrow n = {p}$."], f"%{p}",
                    bicim=lambda x: "%" + duz_sayi(x))
    raise Tekrar()


@K.aile(formlar=8, **SAYI)
def sayi_problemi(r, f):
    if f == 0:
        x = r.randint(-10, 40)
        a, b = r.sample(range(2, 8), 2)
        c = r.randint(1, 30)
        d = a * x + c - b * x
        return Soru(f"Bir sayının {a} katının {c} fazlası, aynı sayının {b} katının {d} {'fazlasına' if d >= 0 else 'eksiğine'} eşittir. Bu sayı kaçtır?".replace(f"{d} {'eksiğine'}", f"{abs(d)} eksiğine"),
                    x, [x + 1, -x if x else 5, x + 2, d - c], [f"Sayı $x$ olsun: ${a}x + {c} = {b}x {'+' if d >= 0 else '-'} {abs(d)}$.",
                                                             (f"${a - b}x = {d - c} \\Rightarrow x = {x}$." if a - b not in (1, -1) else f"${'-' if a - b < 0 else ''}x = {d - c} \\Rightarrow x = {x}$.")], f"${x}$")
    if f == 1:
        n = r.choice([3, 4, 5])
        bas = r.randint(5, 90)
        sayilar = [bas + i for i in range(n)]
        hedef = r.choice(["en büyüğü", "en küçüğü"])
        v = sayilar[-1] if hedef == "en büyüğü" else sayilar[0]
        return Soru(f"Ardışık {n} doğal sayının toplamı {sum(sayilar)} olduğuna göre bu sayıların {hedef} kaçtır?", v,
                    [sayilar[0] if v == sayilar[-1] else sayilar[-1], v + 1, v - 1, sum(sayilar) // n],
                    [f"Sayılar $x, x+1, \\ldots, x+{n - 1}$: toplam ${n}x + {n * (n - 1) // 2} = {sum(sayilar)}$.", f"$x = {bas}$; sayılar ${', '.join(map(str, sayilar))}$."], f"${v}$")
    if f == 2:
        a, b = r.sample(range(5, 120), 2)
        a, b = max(a, b), min(a, b)
        kontrol((a + b) % 2 == 0)
        return Soru(f"İki sayının toplamı {a + b}, farkı {a - b} olduğuna göre büyük sayı kaçtır?", a,
                    [b, (a + b) // 2, a + 1, a - b], [f"Büyük sayı $= \\frac{{\\text{{toplam}} + \\text{{fark}}}}{{2}} = \\frac{{{a + b} + {a - b}}}{{2}} = {a}$.".replace("\\text", "\\mathrm")], f"${a}$")
    if f == 3:
        s = r.randint(5, 25)
        n2 = r.randint(1, 8)
        x = 2 * s + n2
        bos = s - math.ceil(x / 3)
        kontrol(x % 3 == 0 and bos > 0)
        return Soru(f"Bir sınıftaki sıralara öğrenciler ikişer oturunca {n2} öğrenci ayakta kalıyor, üçer oturunca {bos} sıra boş kalıyor. Sınıfta kaç öğrenci vardır?",
                    x, [s, x + 3, x - 2, 3 * s], [f"Sıra sayısı $s$ olsun: $2s + {n2} = 3(s - {bos})$.", f"$s = {s}$; öğrenci sayısı $2 \\cdot {s} + {n2} = {x}$."], f"${x}$")
    if f == 4:
        tavuk, tavsan = r.randint(3, 40), r.randint(3, 40)
        bas, ayak = tavuk + tavsan, 2 * tavuk + 4 * tavsan
        hedef = r.choice(["tavşan", "tavuk"])
        v = tavsan if hedef == "tavşan" else tavuk
        return Soru(f"Bir çiftlikteki tavuk ve tavşanların toplam baş sayısı {bas}, toplam ayak sayısı {ayak} olduğuna göre çiftlikte kaç {hedef} vardır?", v,
                    [bas - v, v + 2, v - 2 if v > 2 else v + 3, ayak // 4],
                    [f"Hepsi tavuk olsaydı ayak sayısı $2 \\cdot {bas} = {2 * bas}$ olurdu.",
                     f"Fazla ayaklar: ${ayak} - {2 * bas} = {ayak - 2 * bas}$; her tavşan 2 fazla ayak getirir, tavşan sayısı ${tavsan}$.",
                     f"Tavuk sayısı: ${bas} - {tavsan} = {tavuk}$."], f"${v}$")
    if f == 5:
        tam, ogr = r.randint(10, 40) * 5, r.randint(4, 30) * 5
        kontrol(tam > ogr)
        a, b = r.randint(3, 30), r.randint(3, 30)
        T = a * tam + b * ogr
        return Soru(f"Bir sinemada tam bilet {tam} TL, öğrenci bileti {ogr} TL'dir. {a + b} kişilik bir grup toplam {T} TL ödediğine göre grupta kaç öğrenci vardır?",
                    b, [a, b + 1, b - 1 if b > 1 else b + 2, (a + b) // 2 if (a + b) // 2 != b else b + 3],
                    [f"Öğrenci sayısı $x$ olsun: ${tam}({a + b} - x) + {ogr}x = {T}$.", f"${tam * (a + b)} - {tam - ogr}x = {T} \\Rightarrow x = {b}$."], f"${b}$")
    if f == 6:
        x = r.randint(3, 30)
        p, q = r.sample(range(2, 7), 2)
        c = r.randint(1, 20)
        top = F(x, p) + F(x, q)
        kontrol(top.denominator == 1)
        return Soru(f"Bir sayının $\\frac{{1}}{{{p}}}$'{ek(p)} ile $\\frac{{1}}{{{q}}}$'{ek(q)} toplamı {sayi(top)}'{ek(int(top))}... ".replace("... ", "") +
                    "Bu sayı kaçtır?" if False else f"Bir sayının $\\frac{{1}}{{{p}}}$ katı ile $\\frac{{1}}{{{q}}}$ katının toplamı ${sayi(top)}$ olduğuna göre bu sayı kaçtır?",
                    x, [x + p, x * 2, sayi(top) and int(top) * 2 if int(top) * 2 != x else x + 1, x - 1],
                    [f"$\\frac{{x}}{{{p}}} + \\frac{{x}}{{{q}}} = {sayi(top)}$; paydaları eşitle: $\\frac{{{p + q}x}}{{{p * q}}} = {sayi(top)}$.", f"$x = {x}$."], f"${x}$")
    if f == 7:
        n = r.randint(4, 12)
        ort = r.randint(10, 80)
        yeni = r.randint(1, 100)
        yeni_ort = F(n * ort + yeni, n + 1)
        kontrol(yeni_ort.denominator == 1)
        return Soru(f"{n} sayının aritmetik ortalaması {ort}'{ek(ort)}. Bu sayılara {yeni} eklendiğinde yeni ortalama kaç olur?".replace(f"{ort}'{ek(ort)}.", f"${ort}$'tir.") if False else
                    f"{n} sayının aritmetik ortalaması ${ort}$ olarak bulunmuştur. Bu sayılara ${yeni}$ sayısı eklenirse yeni ortalama kaç olur?",
                    yeni_ort, [F(ort + yeni, 2) if F(ort + yeni, 2) != yeni_ort else yeni_ort + 2, yeni_ort + 1, yeni_ort - 1, ort],
                    [f"Sayıların toplamı: ${n} \\cdot {ort} = {n * ort}$.", f"Yeni toplam: ${n * ort} + {yeni} = {n * ort + yeni}$; yeni ortalama $\\frac{{{n * ort + yeni}}}{{{n + 1}}} = {sayi(yeni_ort)}$."],
                    f"${sayi(yeni_ort)}$")
    raise Tekrar()


@K.aile(formlar=5, **SAYI)
def kesir_problemi(r, f):
    ad = isim(r)
    if f == 0:
        p, q = r.sample([2, 3, 4, 5, 6], 2)
        x = r.randint(2, 20) * p * q
        kalan1 = x - x // p
        kalan2 = kalan1 - kalan1 // q
        kontrol(kalan1 % q == 0)
        return Soru(f"{ad} parasının $\\frac{{1}}{{{p}}}$'ini kitaba, kalan paranın $\\frac{{1}}{{{q}}}$'ini yemeğe harcıyor. Geriye {kalan2} TL kaldığına göre {ad}nın başlangıçtaki parası kaç TL'dir?".replace("'ini", " kadarını").replace(f"{ad}nın", ad_ek(ad, "in")),
                    x, [kalan2 * 2, x + p * q, x - p * q, kalan2 + x // p], [f"Kitaptan sonra paranın $\\frac{{{p - 1}}}{{{p}}}$'i, yemekten sonra bunun $\\frac{{{q - 1}}}{{{q}}}$'i kalır.".replace("'i", " kadarı"),
                                                                             f"$x \\cdot \\frac{{{p - 1}}}{{{p}}} \\cdot \\frac{{{q - 1}}}{{{q}}} = {kalan2} \\Rightarrow x = {x}$ TL."], f"{x} TL",
                    bicim=lambda t: tl(t))
    if f == 1:
        a, b = F(r.randint(1, 4), 5), F(r.randint(1, 3), 4)
        kontrol(b > a)
        eklenen = r.randint(2, 40) * 5
        kap = F(eklenen) / (b - a)
        kontrol(kap.denominator == 1)
        return Soru(f"Bir deponun $\\frac{{{a.numerator}}}{{{a.denominator}}}$'i doludur. Depoya {eklenen} litre su eklenince deponun $\\frac{{{b.numerator}}}{{{b.denominator}}}$'i dolu oluyor. Deponun tamamı kaç litre su alır?".replace("'i", " kadarı"),
                    kap, [kap + eklenen, kap * 2, kap - 10, F(eklenen) / b if (F(eklenen) / b).denominator == 1 and F(eklenen) / b != kap else kap + 20],
                    [f"Eklenen su deponun $\\frac{{{b.numerator}}}{{{b.denominator}}} - \\frac{{{a.numerator}}}{{{a.denominator}}} = {sayi(b - a)}$ kadarıdır.",
                     f"${sayi(b - a)} \\cdot x = {eklenen} \\Rightarrow x = {sayi(kap)}$ litre."], f"{sayi(kap)} litre", bicim=lambda t: m(sayi(t)) + " litre")
    if f == 2:
        p, q = r.sample([2, 3, 4, 5], 2)
        sayfa = r.randint(3, 30) * p * q
        k1 = sayfa // p
        k2 = (sayfa - k1) // q
        kalan = sayfa - k1 - k2
        return Soru(f"{ad}, {sayfa} sayfalık bir kitabın ilk gün $\\frac{{1}}{{{p}}}$ kadarını, ikinci gün kalan sayfaların $\\frac{{1}}{{{q}}}$ kadarını okuyor. Okunmamış kaç sayfa kalmıştır?",
                    kalan, [sayfa - sayfa // p - sayfa // q, k1 + k2, kalan + k2, kalan - k2 if kalan - k2 > 0 else kalan + 5],
                    [f"İlk gün: ${sayfa} \\div {p} = {k1}$ sayfa; kalan ${sayfa - k1}$.", f"İkinci gün: ${sayfa - k1} \\div {q} = {k2}$ sayfa.",
                     f"Kalan: ${sayfa - k1} - {k2} = {kalan}$ sayfa."], f"${kalan}$")
    if f == 3:
        bos = r.randint(1, 20) * 10
        su = r.randint(3, 30) * 30
        a, b = r.sample([F(1, 3), F(2, 3), F(1, 2), F(3, 4), F(1, 4)], 2)
        k1, k2 = bos + su * a, bos + su * b
        kontrol(k1.denominator == 1 and k2.denominator == 1)
        return Soru(f"Su dolu bir şişenin $\\frac{{{a.numerator}}}{{{a.denominator}}}$'ü dolu iken kütlesi {sayi(k1)} g, $\\frac{{{b.numerator}}}{{{b.denominator}}}$'ü dolu iken kütlesi {sayi(k2)} g'dır. Boş şişenin kütlesi kaç gramdır?".replace("'ü dolu", " kadarı dolu").replace("Su dolu bir şişenin", "Bir şişenin"),
                    bos, [bos + 10, su, bos * 2, abs(k1 - k2)], [f"İki durum arasındaki fark suyun $|{sayi(a)} - {sayi(b)}| = {sayi(abs(a - b))}$ kadarıdır: ${sayi(abs(k1 - k2))}$ g.",
                                                                   f"Şişeyi tam dolduran su: ${sayi(abs(k1 - k2))} \\div {sayi(abs(a - b))} = {su}$ g.",
                                                                   f"Boş şişe: ${sayi(k1)} - {su} \\cdot {sayi(a)} = {bos}$ g."], f"{bos} g", bicim=lambda t: m(sayi(t)) + " g")
    if f == 4:
        x = r.randint(2, 20) * 12
        p, q, s = r.sample([F(1, 2), F(1, 3), F(1, 4), F(1, 6), F(1, 12)], 3)
        kontrol(p + q + s < 1)
        kalan = x * (1 - p - q - s)
        kontrol(kalan.denominator == 1)
        return Soru(f"Bir sınıftaki öğrencilerin $\\frac{{{p.numerator}}}{{{p.denominator}}}$ kadarı futbol, $\\frac{{{q.numerator}}}{{{q.denominator}}}$ kadarı basketbol, $\\frac{{{s.numerator}}}{{{s.denominator}}}$ kadarı voleybol oynuyor; kalan {sayi(kalan)} öğrenci hiçbir spor yapmıyor. Sınıfta kaç öğrenci vardır?",
                    x, [x + 12, x - 12, kalan * 2, x * 2], [f"Spor yapanların oranı: ${sayi(p)} + {sayi(q)} + {sayi(s)} = {sayi(p + q + s)}$.",
                                                          f"Spor yapmayanlar: $1 - {sayi(p + q + s)} = {sayi(1 - p - q - s)}$; ${sayi(1 - p - q - s)} \\cdot x = {sayi(kalan)} \\Rightarrow x = {x}$."], f"${x}$")
    raise Tekrar()


@K.aile(formlar=5, **SAYI)
def yas_problemi(r, f):
    a, b = isim(r, 2)
    if f == 0:
        cocuk = r.randint(3, 15)
        k = r.randint(3, 6)
        anne = k * cocuk
        t = r.randint(2, 20)
        mm = F(anne + t, cocuk + t)
        kontrol(mm.denominator == 1 and mm > 1 and 18 <= anne - cocuk <= 45)
        return Soru(f"Bir annenin yaşı kızının yaşının {k} katıdır. {t} yıl sonra annenin yaşı kızının yaşının {sayi(mm)} katı olacaktır. Annenin bugünkü yaşı kaçtır?",
                    anne, [cocuk, anne + t, anne - k, anne + k], [f"Kızın yaşı $x$, annenin yaşı ${k}x$ olsun.", f"${k}x + {t} = {sayi(mm)}(x + {t}) \\Rightarrow x = {cocuk}$.",
                                                                  f"Annenin yaşı: ${k} \\cdot {cocuk} = {anne}$."], f"${anne}$")
    if f == 1:
        x, y = r.randint(5, 40), r.randint(5, 40)
        kontrol(x != y)
        return Soru(f"{a} ile {ad_ek(b, 'in')} yaşları toplamı ${x + y}$ ve {a}, {ad_ek(b, 'den')} ${abs(x - y)}$ yaş {'büyüktür' if x > y else 'küçüktür'}. {a} kaç yaşındadır?",
                    x, [y, x + 1, (x + y) // 2 if (x + y) // 2 != x else x + 2, x - 1], [f"{a}: $x$, {b}: $y$ olsun. $x + y = {x + y}$ ve $x - y = {x - y}$.",
                                                                                          f"İki denklemi topla: $2x = {2 * x} \\Rightarrow x = {x}$."], f"${x}$")
    if f == 2:
        baba, ogul = r.randint(30, 55), r.randint(3, 20)
        kontrol(baba - ogul >= 20)
        k = r.choice([2, 3])
        t = F(baba - k * ogul, k - 1)
        kontrol(t.denominator == 1 and t > 0)
        return Soru(f"Bugün babanın yaşı {baba}, oğlunun yaşı {ogul}'dır. Kaç yıl sonra babanın yaşı oğlunun yaşının {k} katı olur?".replace(f"{ogul}'dır", f"${ogul}$ olarak verilmiştir"),
                    t, [t + 1, t - 1 if t > 1 else t + 2, baba - ogul, t * 2],
                    [f"$t$ yıl sonra: ${baba} + t = {k}({ogul} + t)$.", f"${baba} + t = {k * ogul} + {k}t \\Rightarrow t = {sayi(t)}$."], f"${sayi(t)}$")
    if f == 3:
        x = r.randint(8, 40)
        n = r.randint(2, 10)
        y = r.randint(3, x - 2)
        top_once = x + y - 2 * n
        kontrol(top_once > 0 and y > n)
        return Soru(f"{a} ile {ad_ek(b, 'in')} {n} yıl önceki yaşları toplamı ${top_once}$'dir. {a} bugün ${x}$ yaşında olduğuna göre {b} bugün kaç yaşındadır?".replace(f"${top_once}$'dir", f"${top_once}$ olarak verilmiştir"),
                    y, [y - n, y + n, top_once - x if top_once - x > 0 and top_once - x != y else y + 1, x - y if x - y != y else y + 2],
                    [f"Bugünkü toplam: ${top_once} + 2 \\cdot {n} = {top_once + 2 * n}$.", f"{b}: ${top_once + 2 * n} - {x} = {y}$."], f"${y}$")
    if f == 4:
        c = r.randint(3, 4)
        yaslar = sorted(r.sample(range(2, 18), c))
        top = sum(yaslar)
        t = r.randint(2, 8)
        return Soru(f"{c} kardeşin bugünkü yaşları toplamı ${top}$'tir. {t} yıl sonra yaşları toplamı kaç olur?".replace(f"${top}$'tir", f"${top}$ olarak verilmiştir"),
                    top + c * t, [top + t, top + 2 * t, top + c * t + c, top * 2], [f"Her kardeş {t} yaş büyür; {c} kardeş için toplam artış ${c} \\cdot {t} = {c * t}$.",
                                                                                   f"${top} + {c * t} = {top + c * t}$."], f"${top + c * t}$", zorluk=1)
    raise Tekrar()


@K.aile(formlar=6, **ISCI)
def isci_havuz(r, f):
    a, b = isim(r, 2)
    if f == 0:
        x, y = r.sample([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36], 2)
        t = F(x * y, x + y)
        kontrol(t.denominator <= 5)
        return Soru(f"{a} bir işi tek başına {x} günde, {b} aynı işi tek başına {y} günde bitirebiliyor. İkisi birlikte çalışırsa bu işi kaç günde bitirirler?",
                    t, [F(x + y, 2), t + 1, abs(x - y) or 1, t * 2],
                    [f"Bir günde {a} işin $\\frac{{1}}{{{x}}}$'ini, {b} $\\frac{{1}}{{{y}}}$'ini yapar.".replace("'ini", " kadarını"),
                     f"Birlikte bir günde: $\\frac{{1}}{{{x}}} + \\frac{{1}}{{{y}}} = \\frac{{{x + y}}}{{{x * y}}}$.", f"Süre: $\\frac{{{x * y}}}{{{x + y}}} = {sayi(t)}$ gün."],
                    f"{sayi(t)} gün", bicim=lambda v: m(sayi(v)) + " gün")
    if f == 1:
        x, y = r.sample([3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30], 2)
        t = F(x * y, x + y)
        kontrol(t.denominator == 1)
        return Soru(f"{a} ile {b} birlikte bir işi {sayi(t)} günde bitiriyor. {a} bu işi tek başına {x} günde bitirdiğine göre {b} tek başına kaç günde bitirir?",
                    y, [x, y + 2, y - 2 if y > 2 else y + 4, x + int(t)], [f"$\\frac{{1}}{{{x}}} + \\frac{{1}}{{y}} = \\frac{{1}}{{{sayi(t)}}}$.",
                                                                                           f"$\\frac{{1}}{{y}} = \\frac{{1}}{{{sayi(t)}}} - \\frac{{1}}{{{x}}} = \\frac{{1}}{{{y}}} \\Rightarrow y = {y}$."],
                    f"{y} gün", bicim=lambda v: m(sayi(v)) + " gün")
    if f == 2:
        x, y = r.sample([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20], 2)
        x, y = min(x, y), max(x, y)
        t = F(x * y, y - x)
        kontrol(t.denominator <= 4)
        return Soru(f"Boş bir havuzu bir musluk {x} saatte doldurabiliyor, havuzun altındaki gider ise dolu havuzu {y} saatte boşaltabiliyor. Gider açıkken musluk açılırsa boş havuz kaç saatte dolar?",
                    t, [F(x * y, x + y), t + 1, y - x, t * 2], [f"Saatte dolan kısım: $\\frac{{1}}{{{x}}} - \\frac{{1}}{{{y}}} = \\frac{{{y - x}}}{{{x * y}}}$.",
                                                              f"Süre: $\\frac{{{x * y}}}{{{y - x}}} = {sayi(t)}$ saat."], f"{sayi(t)} saat", bicim=lambda v: m(sayi(v)) + " saat")
    if f == 3:
        x, y = r.sample([4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24], 2)
        g = r.randint(1, x - 1)
        kalan = 1 - F(g, x)
        t = kalan * y
        kontrol(t.denominator <= 4)
        return Soru(f"{a} bir işi {x} günde, {b} {y} günde bitirebiliyor. {a} tek başına {g} gün çalışıp ayrılıyor, işin kalanını {b} bitiriyor. {b} kaç gün çalışmıştır?",
                    t, [y - g, t + 1, F(x * y, x + y), t * 2 if t * 2 != t else t + 2],
                    [f"{a} {g} günde işin $\\frac{{{g}}}{{{x}}}$ kadarını yapar; kalan $1 - \\frac{{{g}}}{{{x}}} = {sayi(kalan)}$.",
                     f"{b} kalanı ${sayi(kalan)} \\cdot {y} = {sayi(t)}$ günde bitirir."], f"{sayi(t)} gün", bicim=lambda v: m(sayi(v)) + " gün")
    if f == 4:
        x, y, z = r.sample([3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60], 3)
        t = 1 / (F(1, x) + F(1, y) + F(1, z))
        kontrol(t.denominator <= 5)
        return Soru(f"Üç musluk boş bir havuzu ayrı ayrı {x}, {y} ve {z} saatte doldurabiliyor. Üçü birlikte açılırsa havuz kaç saatte dolar?",
                    t, [F(x + y + z, 3), t + 1, t * 2, 1 / (F(1, x) + F(1, y)) if 1 / (F(1, x) + F(1, y)) != t else t + 2],
                    [f"Saatte dolan kısım: $\\frac{{1}}{{{x}}} + \\frac{{1}}{{{y}}} + \\frac{{1}}{{{z}}} = {sayi(1 / t)}$.", f"Süre: $\\frac{{1}}{{{sayi(1 / t)}}} = {sayi(t)}$ saat."],
                    f"{sayi(t)} saat", bicim=lambda v: m(sayi(v)) + " saat")
    if f == 5:
        n = r.randint(4, 20)
        g = r.randint(5, 30)
        a2 = r.randint(2, g - 2)
        eklenen = r.randint(1, 10)
        kalan_is = n * (g - a2)
        t = F(kalan_is, n + eklenen)
        kontrol(t.denominator == 1)
        return Soru(f"{n} işçi bir işi {g} günde bitirecekti. {a2} gün çalıştıktan sonra ekibe {eklenen} işçi daha katılıyor. İşin kalanı kaç günde biter?",
                    t, [g - a2, t + 1, t - 1 if t > 1 else t + 2, F(n * g, n + eklenen) if F(n * g, n + eklenen).denominator == 1 else t + 3],
                    [f"Toplam iş: ${n} \\cdot {g} = {n * g}$ işçi-gün; {a2} günde ${n * a2}$ yapıldı, kalan ${kalan_is}$.",
                     f"${n + eklenen}$ işçiyle: $\\frac{{{kalan_is}}}{{{n + eklenen}}} = {sayi(t)}$ gün."], f"{sayi(t)} gün", bicim=lambda v: m(sayi(v)) + " gün")
    raise Tekrar()


@K.aile(formlar=7, **ISCI)
def hareket(r, f):
    if f == 0:
        v1, v2 = r.sample(range(40, 121, 5), 2)
        t = r.choice([F(1, 2), 1, F(3, 2), 2, F(5, 2), 3, 4])
        d = (v1 + v2) * t
        kontrol(F(d).denominator == 1)
        return Soru(f"Aralarında {sayi(d)} km bulunan iki şehirden iki araç aynı anda birbirine doğru hareket ediyor. Hızları saatte {v1} km ve {v2} km olduğuna göre araçlar kaç saat sonra karşılaşır?",
                    F(t), [F(d, abs(v1 - v2)) if v1 != v2 and F(d, abs(v1 - v2)) != t else F(t) + 1, F(t) + F(1, 2), F(t) * 2, F(d, v1)],
                    [f"Zıt yönde yaklaşırken hızlar toplanır: ${v1} + {v2} = {v1 + v2}$ km/sa.", f"Süre: $\\frac{{{sayi(d)}}}{{{v1 + v2}}} = {sayi(F(t))}$ saat."],
                    f"{sayi(F(t))} saat", bicim=lambda v: m(sayi(v)) + " saat")
    if f == 1:
        v1, v2 = r.sample(range(30, 121, 10), 2)
        v1, v2 = max(v1, v2), min(v1, v2)
        t = r.choice([1, 2, 3, 4, 5, 6])
        d = (v1 - v2) * t
        return Soru(f"Aynı yöne giden iki araçtan arkadaki saatte {v1} km, öndeki saatte {v2} km hızla gidiyor. Aralarında {d} km varken arkadaki araç öndekine kaç saat sonra yetişir?",
                    t, [F(d, v1 + v2), t + 1, t * 2, t + 2], [f"Aynı yönde hız farkı kadar yaklaşılır: ${v1} - {v2} = {v1 - v2}$ km/sa.",
                                                              f"Süre: $\\frac{{{d}}}{{{v1 - v2}}} = {t}$ saat."], f"{t} saat", bicim=lambda v: m(sayi(v)) + " saat")
    if f == 2:
        v1, v2 = r.sample([20, 30, 40, 45, 50, 60, 72, 80, 90, 120], 2)
        ort = F(2 * v1 * v2, v1 + v2)
        kontrol(ort.denominator == 1)
        return Soru(f"Bir araç A şehrinden B şehrine saatte {v1} km hızla gidip aynı yoldan saatte {v2} km hızla geri dönüyor. Aracın tüm yolculuktaki ortalama hızı saatte kaç km'dir?",
                    ort, [F(v1 + v2, 2), ort + 5, ort - 5, max(v1, v2)],
                    ["Ortalama hız = toplam yol ÷ toplam süre; gidiş-dönüş yolu eşitse $v_{ort} = \\frac{2v_{1}v_{2}}{v_{1} + v_{2}}$.",
                     f"$\\frac{{2 \\cdot {v1} \\cdot {v2}}}{{{v1} + {v2}}} = {sayi(ort)}$ km/sa."], f"{sayi(ort)} km/sa", bicim=lambda v: m(sayi(v)) + " km/sa")
    if f == 3:
        v = r.randint(8, 30)
        u = r.randint(1, v - 2)
        d = math.lcm(v + u, v - u) * r.randint(1, 4)
        kontrol(d <= 360)
        t = F(d, v + u) + F(d, v - u)
        return Soru(f"Durgun sudaki hızı saatte {v} km olan bir tekne, akıntı hızının saatte {u} km olduğu bir nehirde {d} km'lik yolu akıntı yönünde gidip akıntıya karşı geri dönüyor. Gidiş-dönüş kaç saat sürer?",
                    t, [F(2 * d, v), t + 1, F(d, v + u), F(d, v - u)], [f"Akıntı yönünde hız ${v + u}$, karşı yönde ${v - u}$ km/sa.",
                                                                        f"Süre: $\\frac{{{d}}}{{{v + u}}} + \\frac{{{d}}}{{{v - u}}} = {sayi(F(d, v + u))} + {sayi(F(d, v - u))} = {sayi(t)}$ saat."],
                    f"{sayi(t)} saat", bicim=lambda x: m(sayi(x)) + " saat")
    if f == 4:
        v1, v2 = r.sample(range(30, 101, 10), 2)
        t = r.randint(2, 6)
        yon = r.choice(["zıt", "aynı"])
        d = (v1 + v2) * t if yon == "zıt" else abs(v1 - v2) * t
        return Soru(f"Aynı noktadan aynı anda {yon} yönlere {'doğru ' if yon == 'zıt' else ''}hareket eden iki aracın hızları saatte {v1} km ve {v2} km'dir. {t} saat sonra araçlar arasındaki uzaklık kaç km olur?".replace("aynı yönlere", "aynı yöne"),
                    d, [abs(v1 - v2) * t if yon == "zıt" else (v1 + v2) * t, d + t * 10, (v1 + v2) // 2 * t, d * 2],
                    [f"{'Zıt yönde hızlar toplanır' if yon == 'zıt' else 'Aynı yönde hızların farkı alınır'}: ${v1 + v2 if yon == 'zıt' else abs(v1 - v2)}$ km/sa.",
                     f"Uzaklık: ${v1 + v2 if yon == 'zıt' else abs(v1 - v2)} \\cdot {t} = {d}$ km."], f"{d} km", bicim=lambda x: m(sayi(x)) + " km")
    if f == 5:
        tren = r.randint(10, 40) * 10
        tunel = r.randint(10, 80) * 10
        v = r.choice([10, 15, 20, 25, 30])
        t = F(tren + tunel, v)
        kontrol(t.denominator == 1)
        return Soru(f"Uzunluğu {tren} m olan bir tren saniyede {v} m hızla gidiyor. Tren {tunel} m uzunluğundaki bir tünele girmeye başladığı andan tamamen çıktığı ana kadar kaç saniye geçer?",
                    t, [F(tunel, v), F(tren, v) if F(tren, v).denominator == 1 else t + 3, t + 2, t - 2],
                    ["Trenin tünelden tamamen çıkması için alması gereken yol tünel + tren uzunluğudur.", f"$\\frac{{{tunel} + {tren}}}{{{v}}} = {sayi(t)}$ saniye."],
                    f"{sayi(t)} s", bicim=lambda x: m(sayi(x)) + " s")
    if f == 6:
        pist = r.randint(2, 12) * 100
        v1, v2 = r.sample(range(2, 10), 2)
        yon = r.choice(["zıt", "aynı"])
        t = F(pist, v1 + v2) if yon == "zıt" else F(pist, abs(v1 - v2))
        kontrol(t.denominator == 1)
        return Soru(f"Çevresi {pist} m olan dairesel bir pistte iki koşucu aynı noktadan aynı anda {yon} yönde koşmaya başlıyor. Hızları saniyede {v1} m ve {v2} m olduğuna göre ilk kez kaç saniye sonra karşılaşırlar?",
                    t, [F(pist, abs(v1 - v2)) if yon == "zıt" and F(pist, abs(v1 - v2)) != t else t + 10, F(pist, v1 + v2) if yon == "aynı" and F(pist, v1 + v2) != t else t + 20, t * 2, t + 5],
                    [f"{'Zıt yönde koşanların aldıkları yollar toplamı pist çevresine eşit olunca karşılaşırlar' if yon == 'zıt' else 'Aynı yönde hızlı olan, yavaşa bir tur fark atınca karşılaşırlar'}.",
                     f"$\\frac{{{pist}}}{{{v1 + v2 if yon == 'zıt' else abs(v1 - v2)}}} = {sayi(t)}$ saniye."], f"{sayi(t)} s", bicim=lambda x: m(sayi(x)) + " s")
    raise Tekrar()


@K.aile(formlar=5, **ISCI)
def karisim(r, f):
    madde = r.choice(["tuz", "şeker"])
    if f == 0:
        a, b = r.sample([5, 10, 15, 20, 25, 30, 40, 50], 2)
        x, y = r.randint(1, 10) * 50, r.randint(1, 10) * 50
        p = F(a * x + b * y, x + y)
        kontrol(p.denominator == 1)
        return Soru(f"%{a} {madde}lu {x} gram su ile %{b} {madde}lu {y} gram su karıştırılıyor. Oluşan karışımın {madde} oranı yüzde kaçtır?".replace("şekerlu", "şekerli").replace("tuzlu", "tuzlu"),
                    p, [F(a + b, 2) if F(a + b, 2) != p else p + 2, p + 5, p - 2, max(a, b)],
                    [f"{madde.capitalize()} miktarları: ${x} \\cdot \\frac{{{a}}}{{100}} = {sayi(F(a * x, 100))}$ g ve ${y} \\cdot \\frac{{{b}}}{{100}} = {sayi(F(b * y, 100))}$ g.",
                     f"Oran: $\\frac{{{sayi(F(a * x + b * y, 100))}}}{{{x + y}}} \\cdot 100 = {sayi(p)}$."], f"%{sayi(p)}", bicim=lambda t: "%" + duz_sayi(t))
    if f == 1:
        a = r.choice([10, 20, 25, 30, 40, 50])
        x = r.randint(2, 20) * 50
        b = r.choice([5, 10, 15, 20, 25])
        kontrol(b < a)
        toplam = F(a * x, b)
        su = toplam - x
        kontrol(su.denominator == 1)
        return Soru(f"%{a} {madde}lu {x} gram karışıma kaç gram su eklenirse karışımın {madde} oranı %{b} olur?".replace("şekerlu", "şekerli"),
                    su, [toplam, su + 50, su - 50 if su > 50 else su + 100, F(x * (a - b), a)],
                    [f"{madde.capitalize()} miktarı değişmez: ${x} \\cdot \\frac{{{a}}}{{100}} = {sayi(F(a * x, 100))}$ g.",
                     f"Yeni karışım $\\frac{{{sayi(F(a * x, 100))} \\cdot 100}}{{{b}}} = {sayi(toplam)}$ g olmalı; eklenen su ${sayi(toplam)} - {x} = {sayi(su)}$ g."],
                    f"{sayi(su)} g", bicim=lambda t: m(sayi(t)) + " g")
    if f == 2:
        a, b = r.sample([10, 20, 30, 40, 50, 60], 2)
        a, b = min(a, b), max(a, b)
        c = r.choice([x for x in range(a + 5, b, 5)])
        z = r.randint(2, 20) * 50
        x = F(z * (b - c), b - a)
        kontrol(x.denominator == 1)
        return Soru(f"%{a}'{ek_lik(a)} ve %{b}'{ek_lik(b)} {madde}lu sular karıştırılarak %{c}'{ek_lik(c)} {madde}lu {z} gram karışım elde ediliyor. %{a}'{ek_lik(a)} karışımdan kaç gram kullanılmıştır?".replace("şekerlu", "şekerli"),
                    x, [z - x, F(z, 2) if F(z, 2) != x else x + 50, x + 50, x - 50 if x > 50 else x + 100],
                    [f"%{a}'{ek_lik(a)} kısım $x$ g olsun: $\\frac{{{a}x + {b}({z} - x)}}{{{z}}} = {c}$.", f"${a}x + {b * z} - {b}x = {c * z} \\Rightarrow {b - a}x = {b * z - c * z} \\Rightarrow x = {sayi(x)}$ g."],
                    f"{sayi(x)} g", bicim=lambda t: m(sayi(t)) + " g")
    if f == 3:
        a = r.choice([10, 15, 20, 25, 30])
        x = r.randint(4, 20) * 50
        b = r.choice([y for y in [20, 25, 30, 40, 50] if y > a])
        kalan = F(a * x, b)
        buhar = x - kalan
        kontrol(buhar.denominator == 1 and buhar > 0)
        return Soru(f"%{a} {madde}lu {x} gram sudan bir miktar su buharlaştırılınca {madde} oranı %{b} oluyor. Kaç gram su buharlaşmıştır?".replace("şekerlu", "şekerli"),
                    buhar, [kalan, buhar + 50, buhar - 50 if buhar > 50 else buhar + 100, F(x * (b - a), 100)],
                    [f"{madde.capitalize()} miktarı: ${sayi(F(a * x, 100))}$ g, değişmez.", f"Yeni karışım: $\\frac{{{sayi(F(a * x, 100))} \\cdot 100}}{{{b}}} = {sayi(kalan)}$ g.",
                     f"Buharlaşan su: ${x} - {sayi(kalan)} = {sayi(buhar)}$ g."], f"{sayi(buhar)} g", bicim=lambda t: m(sayi(t)) + " g")
    if f == 4:
        f1, f2 = r.sample(range(20, 121, 5), 2)
        m1, m2 = r.randint(2, 12), r.randint(2, 12)
        ort = F(f1 * m1 + f2 * m2, m1 + m2)
        kontrol(ort.denominator == 1)
        urun = r.choice(["kahve", "çay", "fındık", "pirinç"])
        return Soru(f"Kilogramı {f1} TL olan {m1} kg {urun} ile kilogramı {f2} TL olan {m2} kg {urun} karıştırılıyor. Karışımın kilogramı kaç TL'den satılırsa kâr ya da zarar edilmez?",
                    ort, [F(f1 + f2, 2) if F(f1 + f2, 2) != ort else ort + 5, ort + 5, ort - 5, max(f1, f2)],
                    [f"Toplam maliyet: ${f1} \\cdot {m1} + {f2} \\cdot {m2} = {f1 * m1 + f2 * m2}$ TL.", f"Kilogram maliyeti: $\\frac{{{f1 * m1 + f2 * m2}}}{{{m1 + m2}}} = {sayi(ort)}$ TL."],
                    f"{sayi(ort)} TL", bicim=lambda t: tl(t))
    raise Tekrar()


@K.aile(kod="MAT.9.5.3", sinif=9, unite="5. Tema: Algoritma ve Bilişim", formlar=6, sekil=(4, 5),
        kazanim="Mantık bağlaçları ve niceleyicilerin algoritmalarda kullanımına yönelik deneyimi farklı matematiksel görevlere yansıtabilme")
def oruntu(r, f):
    if f == 0:
        a, d = r.randint(-10, 20), r.choice([2, 3, 4, 5, 6, 7, -2, -3, -4])
        n = r.randint(10, 60)
        dizi = [a + d * i for i in range(4)]
        v = a + d * (n - 1)
        return Soru(f"${', '.join(map(str, dizi))}, \\ldots$ biçiminde devam eden sayı örüntüsünün {n}. terimi kaçtır?", v,
                    [a + d * n, v - d * 2, a * n, v + 1], [f"Her terim bir öncekinden ${d}$ {'fazla' if d > 0 else 'eksik'}; genel terim $a_n = {a} + (n - 1) \\cdot {isaretli_(d)}$.",
                                                          f"$a_{{{n}}} = {a} + {n - 1} \\cdot {isaretli_(d)} = {v}$."], f"${v}$")
    if f == 1:
        a, q = r.randint(1, 5), r.choice([2, 3])
        n = r.randint(5, 9)
        dizi = [a * q ** i for i in range(4)]
        v = a * q ** (n - 1)
        return Soru(f"${', '.join(map(str, dizi))}, \\ldots$ örüntüsünün {n}. terimi kaçtır?", v,
                    [a * q ** n, v // q, a * q * (n - 1), v + a], [f"Her terim bir öncekinin ${q}$ katı; $a_n = {a} \\cdot {q}^{{n-1}}$.",
                                                                  f"$a_{{{n}}} = {a} \\cdot {q}^{{{n - 1}}} = {v}$."], f"${v}$")
    if f == 2:
        n = r.randint(5, 40)
        c = r.randint(1, 4)
        v = n * n + c
        dizi = [k * k + c for k in range(1, 5)]
        return Soru(f"${', '.join(map(str, dizi))}, \\ldots$ örüntüsünün {n}. terimi kaçtır?", v,
                    [n * n, (n + 1) ** 2 + c, v + n, 2 * n + c], [f"Terimler $1^{{2}} + {c}, 2^{{2}} + {c}, 3^{{2}} + {c}, \\ldots$ biçimindedir: $a_n = n^{{2}} + {c}$.",
                                                                 f"$a_{{{n}}} = {n}^{{2}} + {c} = {v}$."], f"${v}$")
    if f == 3:
        bas = r.randint(1, 9)
        dizi = [bas]
        artis = r.randint(1, 3)
        for i in range(5):
            dizi.append(dizi[-1] + artis + i)
        v = dizi[5]
        return Soru(f"${', '.join(map(str, dizi[:5]))}, x$ örüntüsünde ardışık terimler arasındaki fark birer birer artmaktadır. Buna göre $x$ kaçtır?", v,
                    [v - 1, v + 1, dizi[4] + artis, v + 2], [f"Farklar: ${', '.join(str(dizi[i + 1] - dizi[i]) for i in range(4))}$; sonraki fark ${artis + 4}$.",
                                                            f"$x = {dizi[4]} + {artis + 4} = {v}$."], f"${v}$")
    if f == 4:
        # kibrit çöpü kareler: n kare için 3n+1 çöp
        k = r.choice([(3, 1, "birer kenarları ortak, yan yana dizilmiş kareler"), (2, 1, "birer kenarları ortak, yan yana dizilmiş üçgenler"), (5, 1, "birer kenarları ortak, yan yana dizilmiş altıgenler")])
        a, b, ad = k
        n = r.randint(6, 40)
        v = a * n + b
        ogeler = []
        kenar = {3: 4, 2: 3, 5: 6}[a]
        for adim in range(3):
            x0 = 0.4 + adim * 3.3
            for i in range(adim + 1):
                if kenar == 4:
                    ogeler.append(("poligon", [(x0 + i * 0.8, 1), (x0 + 0.8 + i * 0.8, 1), (x0 + 0.8 + i * 0.8, 1.8), (x0 + i * 0.8, 1.8)], "white"))
                elif kenar == 3:
                    u = x0 + i * 0.45                # komşu üçgenler bir kenarı paylaşır (biri düz, biri ters)
                    ogeler.append(("poligon", [(u, 1), (u + 0.9, 1), (u + 0.45, 1.78)] if i % 2 == 0 else
                                   [(u, 1.78), (u + 0.9, 1.78), (u + 0.45, 1)], "white"))
                else:
                    cx = x0 + 0.4 + i * 0.8
                    ogeler.append(("poligon", [(cx - 0.4, 1.2), (cx, 0.97), (cx + 0.4, 1.2), (cx + 0.4, 1.66), (cx, 1.89), (cx - 0.4, 1.66)], "white"))
            ogeler.append(("metin", x0 + 0.9, 0.5, f"{adim + 1}. adım", 11))
        return Soru(f"Şekilde kibrit çöpleriyle oluşturulan {ad} örüntüsünün ilk üç adımı verilmiştir. Her adımda bir şekil daha eklendiğine göre {n}. adımda kaç kibrit çöpü kullanılır?",
                    v, [a * n, (a + 1) * n, v + a, kenar * n], [f"İlk adımlarda kullanılan çöp sayıları: ${a + b}, {2 * a + b}, {3 * a + b}$; her adımda ${a}$ çöp eklenir.",
                                                              f"Genel kural: ${a}n + {b}$; ${n}$. adımda ${a} \\cdot {n} + {b} = {v}$."], f"${v}$",
                    sekil=("serbest", dict(ogeler=ogeler, xlim=(0, 10.5), ylim=(0.2, 2.2))), verilenler=f"Adımlarda 1, 2, 3 tane şekil var; ilk adım ${a + b}$ çöp.")
    if f == 5:
        a = r.randint(1, 4)
        n = r.randint(6, 25)
        v = a * n * (n + 1) // 2 if False else n * (n + 1) // 2
        ogeler = []
        for adim in range(1, 5):
            x0 = 0.5 + (adim - 1) * 2.6
            for satir in range(adim):
                for j in range(satir + 1):
                    ogeler.append(("daire", x0 + 0.9 - satir * 0.2 + j * 0.4, 3.2 - satir * 0.4, 0.13, "#1f4e9a"))
            ogeler.append(("metin", x0 + 0.9, 1.1, f"{adim}. şekil", 11))
        return Soru(f"Şekildeki noktalardan oluşan üçgen sayılar örüntüsüne göre {n}. şekilde kaç nokta bulunur?", v,
                    [n * n, v + n, (n - 1) * n // 2, 2 * n + 1], [f"Şekillerdeki nokta sayıları: $1, 3, 6, 10, \\ldots$; $n$. şekil $\\frac{{n(n+1)}}{{2}}$ noktadır.",
                                                                 f"$\\frac{{{n} \\cdot {n + 1}}}{{2}} = {v}$."], f"${v}$",
                    sekil=("serbest", dict(ogeler=ogeler, xlim=(0, 10.8), ylim=(0.7, 3.6))), verilenler="Şekillerdeki nokta sayıları 1, 3, 6, 10.")
    raise Tekrar()


def isaretli_(d):
    return f"({d})" if d < 0 else str(d)


@K.aile(kod="MAT.9.E5", sinif=9, unite=U, formlar=7, sekil=(0, 1, 2, 3, 4, 5, 6), kazanim="İşçi–havuz, hareket ve karışım problemleri")
def grafik_problem(r, f):
    if f == 0:
        v1, v2 = r.sample(range(20, 101, 10), 2)
        d = r.choice([200, 240, 300, 360, 400, 420, 480])
        t = F(d, v1 + v2)
        kontrol(t.denominator == 1 and t <= 6)
        T = int(t) + 2
        return Soru(f"Grafikte aralarında {d} km bulunan A ve B noktalarından aynı anda birbirine doğru hareket eden iki aracın konum-zaman grafikleri verilmiştir. Araçlar kaçıncı saatte karşılaşır?",
                    t, [t + 1, t - 1 if t > 1 else t + 2, F(d, v1), F(d, v2)],
                    [f"Grafikten hızlar: A'dan çıkan ${v1}$ km/sa, B'den çıkan ${v2}$ km/sa.", f"Zıt yönde yaklaşma hızı ${v1 + v2}$ km/sa; süre $\\frac{{{d}}}{{{v1 + v2}}} = {sayi(t)}$ saat."],
                    f"{sayi(t)}. saat", bicim=lambda x: m(sayi(x)) + ". saat",
                    sekil=("fonksiyon", dict(egriler=[f"{v1}*x", f"{d}-{v2}*x"], xlim=(0, T), ylim=(0, d + 20), xlabel="zaman (sa)", ylabel="konum (km)",
                                              xtik=list(range(0, T + 1)), ytik=list(range(0, d + 1, d // 4)),
                                              etiketler=[(0.15, v1 * 0.5 + 15, "A aracı"), (0.15, d - v2 * 0.5 - 30, "B aracı")])),
                    verilenler=f"A aracı 1 saatte {v1} km, B aracı 1 saatte {v2} km yol alıyor; aradaki uzaklık {d} km.")
    if f == 1:
        h0 = r.choice([0, 100, 200, 300])
        hiz = r.choice([20, 25, 30, 40, 50, 60])
        t_sor = r.randint(6, 15)
        v = h0 + hiz * t_sor
        return Soru(f"Grafikte bir su deposundaki su miktarının zamana göre değişimi verilmiştir. Su aynı hızla akmaya devam ederse {t_sor}. dakikada depoda kaç litre su olur?",
                    v, [hiz * t_sor, v + hiz, v - hiz, h0 + hiz * (t_sor - 1) + 2 * hiz],
                    [f"Grafikten başlangıç miktarı ${h0}$ L ve her dakika ${hiz}$ L arttığı okunur.", f"${t_sor}$. dakikada: ${h0} + {hiz} \\cdot {t_sor} = {v}$ L."],
                    f"{v} L", bicim=lambda x: m(sayi(x)) + " L",
                    sekil=("fonksiyon", dict(egriler=[(list(range(0, 6)), [h0 + hiz * k for k in range(6)], "-o")], xlim=(0, 5.5), ylim=(0, h0 + hiz * 6),
                                              xlabel="zaman (dk)", ylabel="su (L)", xtik=list(range(0, 6)), ytik=[h0 + hiz * k for k in range(6)])),
                    verilenler=f"0. dakikada {h0} L, her dakika {hiz} L artıyor.")
    if f == 2:
        aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
        n = r.randint(4, 6)
        degerler = [r.randint(2, 12) * 10 for _ in range(n)]
        fiyat = r.choice([5, 10, 15, 20, 25])
        v = sum(degerler) * fiyat
        return Soru(f"Grafikte bir kırtasiyenin aylara göre sattığı defter sayıları verilmiştir. Defterin tanesi {fiyat} TL olduğuna göre bu {n} ayda defter satışından toplam kaç TL gelir elde edilmiştir?",
                    v, [sum(degerler), v + fiyat * 10, v - fiyat * 10, max(degerler) * n * fiyat],
                    [f"Grafikten satışlar: ${', '.join(map(str, degerler))}$; toplam ${sum(degerler)}$ defter.", f"Gelir: ${sum(degerler)} \\cdot {fiyat} = {v}$ TL."],
                    f"{v} TL", bicim=lambda x: tl(x),
                    sekil=("cubuk", dict(etiketler=aylar[:n], degerler=degerler, ylabel="satış (adet)", deger_yaz=False, yadim=10)),
                    verilenler="Aylık satışlar: " + ", ".join(f"{a}: {d}" for a, d in zip(aylar, degerler)) + ".")
    if f == 3:
        n = 5
        sehirler = ["Ankara", "İzmir", "Bursa", "Konya", "Adana", "Trabzon", "Van", "Eskişehir"]
        s = r.sample(sehirler, n)
        degerler = [r.randint(1, 9) * 5 for _ in range(n)]
        kontrol(len(set(degerler)) == n)
        i, j = r.sample(range(n), 2)
        v = abs(degerler[i] - degerler[j])
        oran_mi = r.random() < 0.5
        if oran_mi:
            vv = F(degerler[i], degerler[j])
            kontrol(vv.denominator != 1 or True)
            return Soru(f"Grafikte bir şirketin şehirlerdeki şube çalışan sayıları verilmiştir. {s[i]} şubesindeki çalışan sayısının {s[j]} şubesindeki çalışan sayısına oranı kaçtır?",
                        vv, [F(degerler[j], degerler[i]), vv + 1, F(degerler[i], sum(degerler)), F(v, degerler[j]) if v else vv + 2],
                        [f"Grafikten {s[i]}: ${degerler[i]}$, {s[j]}: ${degerler[j]}$.", f"Oran: $\\frac{{{degerler[i]}}}{{{degerler[j]}}} = {sayi(vv)}$."], f"${sayi(vv)}$", sirali=False,
                        sekil=("cubuk", dict(etiketler=s, degerler=degerler, ylabel="çalışan", yadim=5)),
                        verilenler=", ".join(f"{a}: {d}" for a, d in zip(s, degerler)) + ".")
        kontrol(v > 0)
        return Soru(f"Grafikte bir şirketin şehirlerdeki şube çalışan sayıları verilmiştir. {s[i]} ve {s[j]} şubelerindeki çalışan sayıları arasındaki fark kaçtır?",
                    v, [degerler[i] + degerler[j], v + 5, v - 5 if v > 5 else v + 10, max(degerler) - min(degerler) if max(degerler) - min(degerler) != v else v + 15],
                    [f"Grafikten {s[i]}: ${degerler[i]}$, {s[j]}: ${degerler[j]}$.", f"Fark: $|{degerler[i]} - {degerler[j]}| = {v}$."], f"${v}$",
                    sekil=("cubuk", dict(etiketler=s, degerler=degerler, ylabel="çalışan", yadim=5)),
                    verilenler=", ".join(f"{a}: {d}" for a, d in zip(s, degerler)) + ".")
    if f == 4:
        dilimler = r.choice([[90, 90, 180], [120, 120, 120], [60, 120, 180], [45, 135, 180], [72, 108, 180], [90, 120, 150], [30, 150, 180], [60, 90, 210]])
        r.shuffle(dilimler)
        adlar = r.sample(["Kitap", "Kırtasiye", "Oyuncak", "Giyim", "Gıda", "Spor"], 3)
        toplam = r.randint(2, 20) * 360 // math.gcd(360, 30) * 1 if False else r.choice([360, 720, 1080, 1440, 1800, 3600])
        i = r.randrange(3)
        v = F(toplam * dilimler[i], 360)
        kontrol(v.denominator == 1)
        return Soru(f"Daire grafiğinde bir mağazanın satışlarının ürün gruplarına dağılımı verilmiştir. Toplam {toplam} ürün satıldığına göre {adlar[i]} grubunda kaç ürün satılmıştır?",
                    v, [F(toplam, 3), v + toplam // 12, F(toplam * dilimler[(i + 1) % 3], 360) if dilimler[(i + 1) % 3] != dilimler[i] else v + toplam // 6, v * 2],
                    [f"Grafikte {adlar[i]} diliminin merkez açısı ${dilimler[i]}°$, dairenin tamamı $360°$.",
                     f"${toplam} \\cdot \\frac{{{dilimler[i]}}}{{360}} = {sayi(v)}$."], f"${sayi(v)}$",
                    sekil=("pasta", dict(etiketler=adlar, degerler=dilimler, derece=True)), verilenler="Merkez açılar: " + ", ".join(f"{a} {d}°" for a, d in zip(adlar, dilimler)) + ".")
    if f == 5:
        x = list(range(0, 7))
        a = r.choice([10, 15, 20, 25, 30, 40, 50])
        b = r.choice([5, 10, 15, 20])
        y2 = [r.choice([20, 30, 40, 45, 50, 60, 75, 80, 90, 100, 120]) + b * k for k in x]
        y1 = [a * k for k in x]
        kontrol(a > b)
        t = F(y2[0], a - b)
        kontrol(t.denominator == 1 and 1 <= t <= 6)
        return Soru(f"Grafikte iki farklı tarifeyle (A ve B) yapılan konuşmanın süreye göre toplam ücretleri verilmiştir. Kaç dakikalık konuşmada iki tarifenin ücreti eşit olur?",
                    t, [t + 1, t - 1 if t > 1 else t + 2, F(y2[0], a), F(y2[0], b) if F(y2[0], b) != t else t + 3],
                    [f"Grafikten A: dakikası ${a}$ TL, sabit ücret yok ($A = {a}t$); B: ${y2[0]}$ TL sabit + dakikası ${b}$ TL ($B = {y2[0]} + {b}t$).",
                     f"${a}t = {y2[0]} + {b}t \\Rightarrow t = {sayi(t)}$ dakika."], f"{sayi(t)} dk", bicim=lambda x: m(sayi(x)) + " dk",
                    sekil=("cizgi", dict(xs=x, seriler=[(y1, "A tarifesi", "-o"), (y2, "B tarifesi", "-s")], xlabel="süre (dk)", ylabel="ücret (TL)", xtik=x)),
                    verilenler=f"A: 0 dakikada 0 TL, dakika başı {a} TL; B: 0 dakikada {y2[0]} TL, dakika başı {b} TL.")
    if f == 6:
        hiz = r.choice([20, 30, 40, 50, 60, 80])
        t1, t2 = r.randint(1, 3), r.randint(1, 3)
        dur = r.randint(1, 2)
        T = t1 + dur + t2
        xs = [0, t1, t1 + dur, T]
        ys = [0, hiz * t1, hiz * t1, hiz * (t1 + t2)]
        v = F(ys[-1], T)
        return Soru(f"Grafikte bir aracın konum-zaman grafiği verilmiştir. Aracın tüm yolculuk boyunca ortalama hızı saatte kaç km'dir?",
                    v, [hiz, F(ys[-1], t1 + t2) if F(ys[-1], t1 + t2) != v else v + 5, v + 5, F(hiz, 2) if F(hiz, 2) != v else v + 10],
                    [f"Grafikten toplam yol ${ys[-1]}$ km, toplam süre ${T}$ saat (araç ${dur}$ saat durmuş).", f"Ortalama hız: $\\frac{{{ys[-1]}}}{{{T}}} = {sayi(v)}$ km/sa."],
                    f"{sayi(v)} km/sa", bicim=lambda x: m(sayi(x)) + " km/sa",
                    sekil=("fonksiyon", dict(egriler=[(xs, ys, "-o")], xlim=(0, T + 0.5), ylim=(0, ys[-1] + hiz // 2), xlabel="zaman (sa)", ylabel="konum (km)",
                                              xtik=list(range(0, T + 1)), ytik=sorted(set(ys)))),
                    verilenler=f"Konumlar: 0. saatte 0, {t1}. saatte {ys[1]} km, {t1 + dur}. saate kadar duruyor, {T}. saatte {ys[-1]} km.")
    raise Tekrar()


@K.aile(kod="MAT.9.E5", sinif=9, unite=U, formlar=4, sekil=(0, 1, 2, 3), kazanim="İşçi–havuz, hareket ve karışım problemleri")
def tablo_problem(r, f):
    if f == 0:
        urunler = r.sample(["Kalem", "Defter", "Silgi", "Kitap", "Cetvel", "Boya"], 3)
        fiyat = [r.randint(2, 30) * 5 for _ in range(3)]
        adet = [r.randint(1, 8) for _ in range(3)]
        v = sum(f_ * a for f_, a in zip(fiyat, adet))
        return Soru("Tabloda bir öğrencinin aldığı ürünlerin birim fiyatları ve adetleri verilmiştir. Öğrenci toplam kaç TL ödemiştir?", v,
                    [sum(fiyat) * sum(adet) // 3, v + fiyat[0], v - fiyat[1], sum(fiyat)],
                    [" + ".join(f"${fi} \\cdot {a}$" for fi, a in zip(fiyat, adet)) + f" $= {v}$ TL."], f"{v} TL", bicim=lambda x: tl(x),
                    sekil=("tablo", dict(basliklar=["Ürün", "Birim fiyat (TL)", "Adet"], satirlar=[[u, fi, a] for u, fi, a in zip(urunler, fiyat, adet)])),
                    verilenler=", ".join(f"{u}: {fi} TL × {a}" for u, fi, a in zip(urunler, fiyat, adet)) + ".")
    if f == 1:
        siniflar = ["9-A", "9-B", "9-C", "9-D"]
        kiz = [r.randint(8, 20) for _ in range(4)]
        erkek = [r.randint(8, 20) for _ in range(4)]
        i = r.randrange(4)
        v = F(kiz[i], kiz[i] + erkek[i])
        return Soru(f"Tabloda bir okulun 9. sınıf şubelerindeki kız ve erkek öğrenci sayıları verilmiştir. {siniflar[i]} şubesinden rastgele seçilen bir öğrencinin kız olma olasılığı kaçtır?",
                    v, [F(kiz[i], sum(kiz)), F(erkek[i], kiz[i] + erkek[i]), F(kiz[i], erkek[i]) if F(kiz[i], erkek[i]) != v else v + 1, F(1, 2) if v != F(1, 2) else F(1, 3)],
                    [f"{siniflar[i]}: ${kiz[i]}$ kız, ${erkek[i]}$ erkek; toplam ${kiz[i] + erkek[i]}$.", f"Olasılık: $\\frac{{{kiz[i]}}}{{{kiz[i] + erkek[i]}}} = {sayi(v)}$."],
                    f"${sayi(v)}$", sirali=False,
                    sekil=("tablo", dict(basliklar=["Şube", "Kız", "Erkek"], satirlar=[[s, k, e] for s, k, e in zip(siniflar, kiz, erkek)])),
                    verilenler=", ".join(f"{s}: {k} kız, {e} erkek" for s, k, e in zip(siniflar, kiz, erkek)) + ".")
    if f == 2:
        tarifeler = ["Paket A", "Paket B", "Paket C"]
        sabit = [r.randint(0, 10) * 10 for _ in range(3)]
        gb = [r.randint(2, 10) * 5 for _ in range(3)]
        kullanim = r.randint(3, 20)
        maliyet = [s + g * kullanim for s, g in zip(sabit, gb)]
        kontrol(len(set(maliyet)) == 3)
        en = min(range(3), key=lambda i: maliyet[i])
        v = maliyet[en]
        return Soru(f"Tabloda üç internet paketinin aylık sabit ücretleri ve GB başına ücretleri verilmiştir. Ayda {kullanim} GB kullanan biri en ucuz paketi seçerse kaç TL öder?",
                    v, [max(maliyet), sorted(maliyet)[1], v + 10, sabit[en] + gb[en]],
                    [", ".join(f"{t}: ${s} + {g} \\cdot {kullanim} = {mm}$ TL" for t, s, g, mm in zip(tarifeler, sabit, gb, maliyet)) + ".",
                     f"En ucuzu {tarifeler[en]}: ${v}$ TL."], f"{v} TL", bicim=lambda x: tl(x),
                    sekil=("tablo", dict(basliklar=["Paket", "Sabit (TL)", "GB başına (TL)"], satirlar=[[t, s, g] for t, s, g in zip(tarifeler, sabit, gb)])),
                    verilenler=", ".join(f"{t}: sabit {s} TL, GB başı {g} TL" for t, s, g in zip(tarifeler, sabit, gb)) + ".")
    if f == 3:
        gunler = ["Pzt", "Sal", "Çar", "Per", "Cum"]
        deger = [r.randint(10, 60) for _ in range(5)]
        v = F(sum(deger), 5)
        kontrol(v.denominator == 1)
        return Soru("Tabloda bir öğrencinin hafta içi beş günde günlere göre çözdüğü soru sayıları verilmiştir. Öğrencinin günlük ortalama çözdüğü soru sayısı kaçtır?",
                    v, [F(max(deger) + min(deger), 2) if F(max(deger) + min(deger), 2) != v else v + 2, v + 3, v - 3, sorted(deger)[2] if sorted(deger)[2] != v else v + 4],
                    [f"Toplam: ${' + '.join(map(str, deger))} = {sum(deger)}$.", f"Ortalama: $\\frac{{{sum(deger)}}}{{5}} = {sayi(v)}$."], f"${sayi(v)}$",
                    sekil=("tablo", dict(basliklar=gunler, satirlar=[deger])), verilenler="Günlük sayılar: " + ", ".join(map(str, deger)) + ".")
    raise Tekrar()


@K.aile(kod="MAT.9.E4", sinif=9, unite=U, formlar=5, kazanim="Sayı, kesir ve yaş problemleri")
def saat_takvim(r, f):
    if f == 0:
        h = r.randint(1, 12)
        mm = r.choice([0, 10, 20, 30, 40, 50])
        aci = abs(30 * h - F(11, 2) * mm) % 360
        aci = min(aci, 360 - aci)
        return Soru(f"Saat {h}.{mm:02d}'{'yı' if False else ''} gösterdiğinde akrep ile yelkovan arasındaki küçük açının ölçüsü kaç derecedir?".replace("'", " iken").replace(" iken gösterdiğinde", " iken"),
                    aci, [abs(30 * h - 6 * mm) % 360 if abs(30 * h - 6 * mm) % 360 != aci else aci + 15, aci + 30 if aci + 30 <= 180 else aci - 30, aci + 5, 360 - aci if 360 - aci != aci else aci + 10],
                    ["Akrep saatte 30°, dakikada 0,5° döner; yelkovan dakikada 6° döner.", f"Açı: $|30 \\cdot {h} - 5{{,}}5 \\cdot {mm}| = {sayi(abs(30 * h - F(11, 2) * mm))}$°" + (f"; küçük açı ${sayi(aci)}$°." if abs(30 * h - F(11, 2) * mm) != aci else ".")],
                    f"{sayi(aci)}°", bicim=lambda x: m(sayi(x)) + "°")
    if f == 1:
        dakika = r.randint(70, 900)
        bas_s, bas_d = r.randint(6, 12), r.choice([0, 15, 30, 45, 10, 20])
        top = bas_s * 60 + bas_d + dakika
        sonuc = f"{(top // 60) % 24:02d}.{top % 60:02d}"
        yanlis = [f"{((top + 60) // 60) % 24:02d}.{top % 60:02d}", f"{(top // 60) % 24:02d}.{(top + 30) % 60:02d}", f"{((top - 60) // 60) % 24:02d}.{top % 60:02d}",
                  f"{(bas_s + dakika // 100) % 24:02d}.{(bas_d + dakika % 100) % 60:02d}", f"{(top // 60) % 24:02d}.{(top + 10) % 60:02d}"]
        return Soru(f"Saat {bas_s:02d}.{bas_d:02d}'da başlayan bir sınav {dakika} dakika sürüyor. Sınav saat kaçta biter?".replace("'da", " itibarıyla"),
                    cozum=[f"${dakika}$ dakika $= {dakika // 60}$ saat ${dakika % 60}$ dakika.", f"${bas_s:02d}.{bas_d:02d} + {dakika // 60}$ sa ${dakika % 60}$ dk $= {sonuc}$."],
                    sonuc=sonuc, dogru=sonuc, secenekler=[sonuc] + [y for y in yanlis if y != sonuc], bicim=lambda x: x, sirali=False)
    if f == 2:
        gunler = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
        aylar = [("Ocak", 31), ("Mart", 31), ("Nisan", 30), ("Mayıs", 31), ("Haziran", 30), ("Temmuz", 31), ("Ağustos", 31), ("Eylül", 30), ("Ekim", 31), ("Kasım", 30), ("Aralık", 31)]
        ay, gun_s = r.choice(aylar)
        g1 = r.randint(1, 10)
        g2 = r.randint(15, gun_s)
        bas = r.randrange(7)
        v = gunler[(bas + g2 - g1) % 7]
        return Soru(f"Bir yılın {g1} {ay} günü {gunler[bas]} olduğuna göre aynı ayın {g2}'{ek(g2)} günü haftanın hangi günüdür?".replace(f"{g2}'{ek(g2)} günü", f"{g2}. günü"),
                    cozum=[f"Gün farkı: ${g2} - {g1} = {g2 - g1}$; 7 ile bölümünden kalan ${(g2 - g1) % 7}$.", f"{gunler[bas]} gününden ${(g2 - g1) % 7}$ gün sonra: {v}."],
                    sonuc=v, dogru=v, secenekler=[v] + [g for g in gunler if g != v], bicim=lambda x: x, sirali=False)
    if f == 3:
        s1 = r.randint(1, 11)
        a = r.randint(2, 9)
        n = a * 100 + r.randint(0, 99)
        v = (s1 + n) % 12 or 12
        yanlis = [x for x in range(1, 13) if x != v]
        return Soru(f"Bir duvar saati şu anda tam {s1}.00'i gösteriyor. {n} saat sonra saat kaçı gösterir? (12 saatlik saat)".replace("'i gösteriyor", " gösteriyor"),
                    v, secenekler=[v] + r.sample(yanlis, 4), cozum=
                    [f"12 saatlik saatte ${n}$ saatin 12 ile bölümünden kalan ${n % 12}$.", f"${s1} + {n % 12} = {s1 + n % 12}$; 12 saatlik gösterimde {v}."],
                    sonuc=f"{v}.00", bicim=lambda x: f"{x}.00", sirali=False)
    if f == 4:
        dk = r.randint(2, 30)
        gun = r.randint(5, 40)
        v = dk * gun
        return Soru(f"Günde {dk} dakika geri kalan bir saat, doğru ayarlandıktan {gun} gün sonra kaç dakika geri kalmış olur?", v,
                    [v + dk, v - dk, dk + gun, v * 2], [f"Her gün ${dk}$ dakika: ${dk} \\cdot {gun} = {v}$ dakika."], f"{v} dakika", bicim=lambda x: m(sayi(x)) + " dk", zorluk=1)
    raise Tekrar()
