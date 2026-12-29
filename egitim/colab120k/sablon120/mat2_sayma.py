"""Matematik II — Sayma, Algoritma ve Bilişim (Maarif): algoritma/mantık/kümeler (M17), sayma ve permütasyon (M18),
kombinasyon ve binom (M19)."""
import itertools
import math
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import isim, kontrol, Tekrar

from .mat2y import KAYIT as K

U5 = "Sayma, Algoritma ve Bilişim"


def metin_sec(dogru, digerleri, latex=False):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=(lambda x: m(x)) if latex else (lambda x: x), sirali=False)


def ikilik(n):
    return bin(n)[2:]


# ------------------------------------------------------------------ M17 algoritma, mantık, kümeler
@K.aile(kod="MAT-M17", sinif=9, unite=U5, formlar=11, sekil=(9, 10), kazanim="Algoritma, akış şeması, mantık ve kümeler")
def algoritma2(r, f):
    if f == 0:
        n = r.randint(5, 63)
        d = ikilik(n)
        yanlis = {ikilik(n + 1), ikilik(n - 1), d[::-1] if d[::-1] != d else ikilik(n + 2), ikilik(n ^ 1) if n ^ 1 != n else ikilik(n + 3), "1" + d}
        bolmeler = []
        k = n
        while k:
            bolmeler.append(f"{k} ÷ 2 = {k // 2}, kalan {k % 2}")
            k //= 2
        return Soru(f"Onluk tabanda {n} olarak yazılan sayının ikilik (2 tabanındaki) gösterimi aşağıdakilerden hangisidir?", cozum=[
            "Sayı art arda 2'ye bölünür ve kalanlar aşağıdan yukarıya doğru yazılır.", "; ".join(bolmeler) + ".", f"Kalanlar tersten okunursa: ${d}_2$."],
                    sonuc=f"${d}_2$", **metin_sec(d + "_2", [y + "_2" for y in yanlis], latex=True))
    if f == 1:
        n = r.randint(5, 127)
        d = ikilik(n)
        terimler = [f"1 \\cdot 2^{{{len(d) - 1 - i}}}" for i, c in enumerate(d) if c == "1"]
        return Soru(f"İkilik tabanda ${d}_2$ olarak yazılan sayının onluk tabandaki değeri kaçtır?", n,
                    [int(d[::-1], 2) if int(d[::-1], 2) != n else n + 1, n + 2 ** (len(d) - 1), int(d, 3) if int(d, 3) != n else n - 1], [
                        "Her basamak, 2'nin basamak konumuna karşılık gelen kuvvetiyle çarpılıp toplanır.", f"${d}_2 = {' + '.join(terimler)}$.", f"$= {n}$."], f"${n}$", pozitif=True)
    if f == 2:
        n = r.randint(5, 40)
        adim = r.choice([1, 2])
        bas = r.choice([1, 2]) if adim == 2 else 1
        terimler = list(range(bas, n + 1, adim))
        v = sum(terimler)
        return Soru(f"Aşağıdaki algoritma çalıştırıldığında ekrana yazılan değer kaçtır?\n\n1. $S = 0$, $i = {bas}$ al.\n2. $S = S + i$ yap.\n3. $i = i + {adim}$ yap.\n4. $i \\le {n}$ ise 2. adıma dön.\n5. $S$ değerini yaz ve dur.",
                    v, [v - terimler[-1], v + terimler[-1] + adim, len(terimler)], [f"Döngü $i = {bas}, {bas + adim}, \\dots, {terimler[-1]}$ değerleri için çalışır ({len(terimler)} tur).",
                                                                                     f"$S = {bas} + {bas + adim} + \\dots + {terimler[-1]}$.", f"$S = {v}$."], f"${v}$", pozitif=True)
    if f == 3:
        x = r.randint(6, 40)
        k = r.randint(3, 6)
        yol = [x]
        for _ in range(k):
            yol.append(yol[-1] // 2 if yol[-1] % 2 == 0 else 3 * yol[-1] + 1)
        v = yol[-1]
        kontrol(len(set(yol)) == len(yol))
        return Soru(f"Bir algoritma sayı çift ise sayıyı 2'ye böler, tek ise sayıyı 3 ile çarpıp 1 ekler. Başlangıç değeri {x} olan bu işlem {k} kez uygulanırsa elde edilen sayı kaçtır?",
                    v, [yol[-2], yol[-2] // 2 if yol[-2] % 2 == 0 else yol[-2] * 3, v + 1], ["Her adımda sayının tek ya da çift olduğuna bakılır.",
                                                                                         "Adımlar: " + " → ".join(map(str, yol)) + ".", f"{k}. adım sonunda sayı ${v}$ olur."], f"${v}$", pozitif=True)
    if f == 4:
        x, N, c = r.randint(1, 5), r.choice([100, 200, 500, 1000, 2000]), r.choice([2, 3])
        tur, y = 0, x
        while y < N:
            y *= c
            tur += 1
        return Soru(f"$x = {x}$ değeriyle başlayan bir döngüde, $x < {N}$ olduğu sürece $x$ değeri {c} ile çarpılmaktadır. Döngü kaç kez çalışır?",
                    tur, [tur + 1, tur - 1 if tur > 1 else tur + 2, y], [f"Değerler: " + " → ".join(str(x * c ** i) for i in range(tur + 1)) + ".",
                                                                         f"${x * c ** tur} \\ge {N}$ olduğunda döngü durur.", f"Döngü ${tur}$ kez çalışır."], f"${tur}$", pozitif=True)
    if f == 5:
        p, q, rr = (r.choice([True, False]) for _ in range(3))
        d = lambda b: "1" if b else "0"
        ifadeler = {"p \\wedge q": p and q, "p \\vee q": p or q, "p \\Rightarrow q": (not p) or q, "p \\Leftrightarrow q": p == q,
                    "\\neg p \\wedge r": (not p) and rr, "(p \\vee r) \\wedge \\neg q": (p or rr) and not q, "q \\Rightarrow r": (not q) or rr,
                    "\\neg (p \\wedge r)": not (p and rr), "p \\wedge q \\wedge r": p and q and rr, "\\neg q \\vee r": (not q) or rr}
        dogrular = [k for k, v in ifadeler.items() if v]
        yanlislar = [k for k, v in ifadeler.items() if not v]
        kontrol(len(dogrular) >= 1 and len(yanlislar) >= 4)
        dogru = r.choice(dogrular)
        return Soru(f"$p$, $q$ ve $r$ önermelerinin doğruluk değerleri sırasıyla ${d(p)}$, ${d(q)}$ ve ${d(rr)}$ olduğuna göre aşağıdaki bileşik önermelerden hangisinin doğruluk değeri 1'dir?",
                    cozum=["$\\wedge$ (ve) yalnızca iki önerme de doğruysa, $\\vee$ (veya) en az biri doğruysa doğrudur; $p \\Rightarrow q$ yalnızca $p = 1$, $q = 0$ iken yanlıştır.",
                           f"Verilenler: $p = {d(p)}$, $q = {d(q)}$, $r = {d(rr)}$.", f"Seçeneklerden yalnızca ${dogru}$ önermesinin değeri 1'dir."],
                    sonuc=f"${dogru}$", **metin_sec(dogru, r.sample(yanlislar, 4), latex=True))
    if f == 6:
        k = r.randint(3, 9)
        kume = list(range(1, k + 1))
        us = r.choice([2, 3, 4])
        v = k ** us + 1
        return Soru(f"\"Her $x \\in \\{{{', '.join(map(str, kume))}\\}}$ için $x^{us} < a$\" önermesi doğru olduğuna göre $a$ tam sayısının alabileceği en küçük değer kaçtır?",
                    v, [k ** us, k ** us + 2, (k - 1) ** us + 1], ["\"Her\" niceleyicisi, önermenin kümedeki bütün elemanlar için doğru olmasını ister.",
                                                                   f"En zor koşul en büyük eleman $x = {k}$ içindir: ${k}^{us} = {k ** us} < a$.", f"En küçük tam sayı $a = {v}$."], f"${v}$", pozitif=True)
    if f == 7:
        n = r.randint(25, 60)
        a, b = r.randint(10, n - 5), r.randint(10, n - 5)
        hic = r.randint(0, 8)
        kesisim = a + b + hic - n
        kontrol(0 < kesisim < min(a, b))
        spor = r.choice([("futbol", "basketbol"), ("resim", "müzik"), ("İngilizce", "Almanca")])
        return Soru(f"{n} kişilik bir sınıfta {a} öğrenci {spor[0]}, {b} öğrenci {spor[1]} kursuna gitmektedir. {hic} öğrenci iki kursa da gitmediğine göre her iki kursa da giden öğrenci sayısı kaçtır?",
                    kesisim, [a + b - n, kesisim + hic, n - a - b + hic if n - a - b + hic > 0 else kesisim + 1], [
                        f"En az bir kursa giden öğrenci: ${n} - {hic} = {n - hic}$.", "$s(A \\cup B) = s(A) + s(B) - s(A \\cap B)$.",
                        f"${n - hic} = {a} + {b} - s(A \\cap B)$ ⟹ $s(A \\cap B) = {kesisim}$."], f"${kesisim}$", pozitif=True)
    if f == 8:
        a, b = r.randint(5, 30), r.randint(5, 30)
        k = r.randint(2, min(a, b) - 1)
        sor = r.choice(["yalnız A", "yalnız B", "A ∪ B"])
        v = {"yalnız A": a - k, "yalnız B": b - k, "A ∪ B": a + b - k}[sor]
        etiket = {"yalnız A": "$s(A \\setminus B)$", "yalnız B": "$s(B \\setminus A)$", "A ∪ B": "$s(A \\cup B)$"}[sor]
        return Soru(f"$s(A) = {a}$, $s(B) = {b}$ ve $s(A \\cap B) = {k}$ olduğuna göre {etiket} kaçtır?", v,
                    [a + b, a - k + b - k if sor != "A ∪ B" else a + b, abs(a - b) + k], ["Ortak elemanlar her iki kümede de sayılır.",
                                                                                         f"$s(A \\setminus B) = {a} - {k} = {a - k}$, $s(B \\setminus A) = {b} - {k} = {b - k}$.",
                                                                                         f"İstenen: ${v}$."], f"${v}$", pozitif=True)
    if f == 9:
        x0, a, b = r.randint(2, 9), r.randint(2, 5), r.randint(1, 9)
        esik = r.randint(20, 80)
        x, adimlar, iz = x0, 0, []
        while x <= esik:
            iz.append(f"${a} \\cdot {x} + {b} = {a * x + b}$")
            x = a * x + b
            adimlar += 1
        kontrol(1 <= adimlar <= 5)
        return Soru("Şekildeki akış şeması çalıştırıldığında ekrana yazılan sayı kaçtır?", x,
                    [x - b, (x - b) // a if (x - b) % a == 0 else x + a, x + b], [f"Başlangıç: $x = {x0}$.",
                                                                               "Her turda $x = " + f"{a}x + {b}" + f"$ yapılır ve $x > {esik}$ olana kadar devam edilir.",
                                                                               "Turlar: " + "; ".join(iz) + "."], f"${x}$",
                    sekil=("akis", dict(adimlar=[("bas", "Başla"), ("islem", f"x = {x0}"), ("islem", f"x = {a}·x + {b}"), ("karar", f"x > {esik} ?"), ("yaz", "x değerini yaz"), ("son", "Bitir")], geri=(3, 2, "Hayır", "Evet"))),
                    verilenler=f"Başlangıç x = {x0}; döngü: x = {a}·x + {b}; koşul x > {esik} olunca yaz.", pozitif=True)
    if f == 10:
        a_, ab, b_, dis = r.randint(2, 15), r.randint(1, 10), r.randint(2, 15), r.randint(0, 10)
        sor = r.choice(["A", "B", "A ∪ B", "yalnız A", "evrensel"])
        v = {"A": a_ + ab, "B": b_ + ab, "A ∪ B": a_ + ab + b_, "yalnız A": a_, "evrensel": a_ + ab + b_ + dis}[sor]
        ifade = {"A": "$s(A)$", "B": "$s(B)$", "A ∪ B": "$s(A \\cup B)$", "yalnız A": "$s(A \\setminus B)$", "evrensel": "evrensel kümenin eleman sayısı"}[sor]
        return Soru(f"Venn şemasında bölgelerdeki eleman sayıları verilmiştir. Buna göre {ifade} kaçtır?", v,
                    [v + ab if sor != "yalnız A" else a_ + ab, abs(v - ab) if v != ab else v + 1, v + dis + 1], [
                        f"Şemadan: yalnız A ${a_}$, A ∩ B ${ab}$, yalnız B ${b_}$, dışarıda ${dis}$.", f"İstenen: ${v}$."], f"${v}$",
                    sekil=("venn", dict(kume_adlari=["A", "B"], bolgeler={"A": a_, "AB": ab, "B": b_, "dis": dis}, ikili=True, evrensel="E")),
                    verilenler=f"yalnız A: {a_}, A∩B: {ab}, yalnız B: {b_}, dışarıda: {dis}", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M18 sayma ve permütasyon
KELIMELER = ["ANKARA", "KARABÜK", "MATEMATİK", "ELMA", "KALEM", "BALIK", "ADANA", "TOKAT", "KARAKAR", "SAMSUN", "ARABA", "KİTAP",
             "ESKİŞEHİR", "KAPADOKYA", "MERSİN", "KELEBEK", "TARLA", "DENİZ", "ÇANAKKALE", "AYDIN"]


@K.aile(kod="MAT-M18", sinif=10, unite=U5, formlar=12, kazanim="Toplama-çarpma ilkesi ve permütasyon")
def sayma(r, f):
    if f == 0:
        a, b, c = r.randint(3, 12), r.randint(3, 12), r.randint(2, 9)
        tur = r.choice([("roman", "hikâye kitabı", "şiir kitabı"), ("tatlı", "meyve", "dondurma"), ("otobüs", "tren", "uçak seferi")])
        v = a + b + c
        return Soru(f"Bir öğrenci {a} farklı {tur[0]}, {b} farklı {tur[1]} ve {c} farklı {tur[2]} arasından yalnızca bir tane seçecektir. Kaç farklı seçim yapabilir?",
                    v, [a * b * c, a * b + c, v - 1], ["Seçeneklerden yalnızca biri seçileceği için toplama ilkesi kullanılır.", f"${a} + {b} + {c} = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        a, b, c = r.randint(2, 6), r.randint(2, 6), r.randint(2, 5)
        v = a * b * c
        return Soru(f"{isim(r)} adlı öğrencinin {a} farklı gömleği, {b} farklı pantolonu ve {c} farklı ayakkabısı vardır. Birer gömlek, pantolon ve ayakkabıdan oluşan kaç farklı kombin hazırlayabilir?",
                    v, [a + b + c, a * b + c, v // c * (c + 1)], ["Her parça bağımsız seçildiği için çarpma ilkesi kullanılır.", f"${a} \\cdot {b} \\cdot {c} = {v}$."], f"${v}$", pozitif=True)
    if f in (2, 3):
        rakam = sorted(r.sample(range(0, 10), r.randint(5, 7)))
        k = r.choice([3, 4]) if len(rakam) > 5 else 3
        sifirli = 0 in rakam
        n = len(rakam)
        if f == 2:
            v = (n - 1) * math.perm(n - 1, k - 1) if sifirli else math.perm(n, k)
            return Soru(f"{{{', '.join(map(str, rakam))}}} kümesinin elemanları kullanılarak rakamları farklı {k} basamaklı kaç sayı yazılabilir?",
                        v, [math.perm(n, k) if sifirli else math.perm(n, k) - math.perm(n - 1, k - 1), n ** k, math.comb(n, k)], [
                            f"Kümede ${n}$ rakam var" + (" ve 0 en başa gelemez." if sifirli else "."),
                            (f"İlk basamak ${n - 1}$ şekilde, kalan ${k - 1}$ basamak kalan ${n - 1}$ rakamdan sıralı olarak $P({n - 1}, {k - 1}) = {math.perm(n - 1, k - 1)}$ şekilde seçilir."
                             if sifirli else f"$P({n}, {k}) = {math.perm(n, k)}$."),
                            f"Çarpma ilkesiyle: ${n - 1} \\cdot {math.perm(n - 1, k - 1)} = {v}$." if sifirli else f"Toplam {v} farklı sayı yazılabilir."], f"${v}$", pozitif=True)
        ciftler = [d for d in rakam if d % 2 == 0]
        kontrol(ciftler)
        v = 0
        for son in ciftler:
            kalan = [d for d in rakam if d != son]
            if 0 in kalan:
                v += (len(kalan) - 1) * math.perm(len(kalan) - 1, k - 2)
            else:
                v += math.perm(len(kalan), k - 1)
        brute = sum(1 for p in itertools.permutations(rakam, k) if p[0] != 0 and p[-1] % 2 == 0)
        assert brute == v
        return Soru(f"{{{', '.join(map(str, rakam))}}} kümesinin elemanları kullanılarak rakamları farklı {k} basamaklı kaç çift sayı yazılabilir?",
                    v, [len(ciftler) * math.perm(n - 1, k - 1), math.perm(n, k) // 2, v + len(ciftler)], [
                        f"Çift olması için birler basamağı {', '.join(map(str, ciftler))} rakamlarından biri olmalıdır.",
                        "0 birler basamağında ise baş basamak için kısıt yoktur; değilse 0 başa gelemez. Durumlar ayrı ayrı sayılır.",
                        f"Toplam: ${v}$."], f"${v}$", pozitif=True)
    if f == 4:
        n = r.randint(3, 6)
        tur = r.choice(["rakam", "harf_rakam"])
        if tur == "rakam":
            v = 10 ** n
            return Soru(f"Her basamağı 0–9 rakamlarından biri olan ve rakamların tekrar edebildiği {n} haneli kaç farklı şifre oluşturulabilir?", v,
                        [math.perm(10, n), 9 * 10 ** (n - 1), 10 * n], ["Her hane bağımsız olarak 10 farklı rakamdan biri olabilir.", f"$10^{{{n}}} = {v}$."], f"${v}$", pozitif=True)
        h = r.choice([2, 3])
        v = 29 ** h * 10 ** (n - h) if n > h else 29 ** h
        kontrol(n > h)
        return Soru(f"İlk {h} hanesi 29 harfli Türk alfabesindeki harflerden, kalan {n - h} hanesi rakamlardan oluşan ve tekrarın serbest olduğu kaç farklı kod oluşturulabilir?",
                    v, [math.perm(29, h) * math.perm(10, n - h), 29 * h + 10 * (n - h), 29 ** h + 10 ** (n - h)], [
                        f"Harf haneleri: $29^{{{h}}}$; rakam haneleri: $10^{{{n - h}}}$.", f"Çarpma ilkesi: $29^{{{h}}} \\cdot 10^{{{n - h}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 5:
        kel = r.choice(KELIMELER)
        say = {c: kel.count(c) for c in set(kel)}
        tekrar = {c: k for c, k in say.items() if k > 1}
        kontrol(tekrar)
        v = math.factorial(len(kel)) // math.prod(math.factorial(k) for k in say.values())
        payda = " \\cdot ".join(f"{k}!" for c, k in sorted(tekrar.items()))
        return Soru(f"\"{kel}\" kelimesinin harflerinin yerleri değiştirilerek anlamlı ya da anlamsız kaç farklı kelime yazılabilir?", v,
                    [math.factorial(len(kel)), v * 2, v // max(tekrar.values())], [
                        f"Kelimede ${len(kel)}$ harf var; tekrar eden harfler: " + ", ".join(f"{c} ({k} kez)" for c, k in sorted(tekrar.items())) + ".",
                        f"Tekrarlı permütasyon: $\\frac{{{len(kel)}!}}{{{payda}}}$.", f"$= {v}$."], f"${v}$", pozitif=True)
    if f == 6:
        n = r.randint(4, 12)
        v = math.factorial(n - 1)
        yer = r.choice(["yuvarlak bir masanın etrafına kaç farklı şekilde oturabilir", "bir çember oluşturacak biçimde el ele tutuşarak kaç farklı şekilde dizilebilir",
                        "dairesel bir toplantı masasında kaç farklı oturma düzeni oluşturabilir"])
        return Soru(f"{n} kişi {yer}? (Dönme ile elde edilen dizilişler aynı sayılır.)", v,
                    [math.factorial(n), math.factorial(n - 1) // 2, math.factorial(n - 2)], [
                        "Dairesel sıralamada bir kişi sabitlenir, diğerleri ona göre sıralanır.", f"$({n} - 1)! = {n - 1}! = {v}$."], f"${v}$", pozitif=True)
    if f in (7, 8):
        n = r.randint(4, 8)
        a, b = isim(r, 2)
        yan = 2 * math.factorial(n - 1)
        if f == 7:
            return Soru(f"Aralarında {a} ve {b} adlı iki arkadaşın da bulunduğu {n} kişi düz bir sıraya dizilecektir. {a} ile {b} yan yana olmak koşuluyla kaç farklı sıralama yapılabilir?",
                        yan, [math.factorial(n - 1), math.factorial(n) - yan, math.factorial(n)], [
                            f"{a} ve {b} tek bir blok gibi düşünülür: ${n - 1}$ birim, $({n - 1})!$ şekilde sıralanır.", "Blok içinde ikisi $2!$ şekilde yer değiştirir.",
                            f"$2 \\cdot {n - 1}! = {yan}$."], f"${yan}$", pozitif=True)
        v = math.factorial(n) - yan
        return Soru(f"{n} kişilik bir grup fotoğraf çekimi için tek sıra hâlinde dizilecektir. Gruptaki {a} ile {b} arasında en az bir kişi bulunması isteniyorsa kaç farklı dizilim mümkündür?",
                    v, [yan, math.factorial(n), math.factorial(n - 1)], [f"Tüm sıralamalar: ${n}! = {math.factorial(n)}$.",
                                                                          f"Yan yana oldukları sıralamalar: $2 \\cdot {n - 1}! = {yan}$.", f"İstenen: ${math.factorial(n)} - {yan} = {v}$."],
                    f"${v}$", pozitif=True)
    if f == 9:
        a, b = r.randint(2, 6), r.randint(2, 6)
        ayni = r.choice([True, False])
        v = (a * b) ** 2 if ayni else a * b * (b - 1) * (a - 1)
        kontrol(v > 0)
        return Soru(f"A şehrinden B şehrine {a}, B şehrinden C şehrine {b} farklı yol vardır. A'dan C'ye gidip geri dönecek biri, " +
                    ("aynı yolu kullanma kısıtı olmadan" if ayni else "gidişte kullandığı yolların hiçbirini dönüşte kullanmamak koşuluyla") + " kaç farklı şekilde gidip dönebilir?",
                    v, [a * b * 2, a * b, (a * b) ** 2 if not ayni else a * b * (a - 1) * (b - 1) or a * b + 1], [
                        f"Gidiş: ${a} \\cdot {b} = {a * b}$ yol.",
                        f"Dönüş: {'yine ' + str(a * b) if ayni else f'$({b} - 1) \\cdot ({a} - 1) = {(b - 1) * (a - 1)}$'} yol.", f"Çarpma ilkesiyle: ${a * b} \\cdot {a * b if ayni else (b - 1) * (a - 1)} = {v}$."], f"${v}$", pozitif=True)
    if f == 10:
        n = r.randint(5, 15)
        rol = r.choice([("başkan", "başkan yardımcısı"), ("kaptan", "kaptan yardımcısı"), ("birinci", "ikinci")])
        v = n * (n - 1)
        return Soru(f"{n} kişilik bir gruptan bir {rol[0]} ve bir {rol[1]} seçilecektir. Bir kişi iki görevi birden alamayacağına göre kaç farklı seçim yapılabilir?",
                    v, [math.comb(n, 2), n * n, n * (n - 1) // 2 + n], ["Görevler farklı olduğu için sıra önemlidir (permütasyon).", f"$P({n}, 2) = {n} \\cdot {n - 1} = {v}$."],
                    f"${v}$", pozitif=True)
    if f == 11:
        n = r.randint(4, 8)
        a = isim(r)
        konum = r.choice(["en başta", "en sonda"])
        v = math.factorial(n - 1)
        return Soru(f"Aralarında {a} adlı bir öğrencinin de bulunduğu {n} kişi bir fotoğraf için yan yana dizilecektir. {a} {konum} olmak koşuluyla kaç farklı dizilim vardır?",
                    v, [math.factorial(n), math.factorial(n - 2), (n - 1) * (n - 1)], [f"{a} adlı öğrencinin yeri sabittir.", f"Kalan ${n - 1}$ kişi ${n - 1}! = {v}$ şekilde dizilir."],
                    f"${v}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M19 kombinasyon ve binom
@K.aile(kod="MAT-M19", sinif=10, unite=U5, formlar=10, kazanim="Kombinasyon, binom açılımı ve Pascal üçgeni")
def kombinasyon2(r, f):
    if f == 0:
        n, k = r.randint(5, 12), r.randint(2, 4)
        kontrol(k < n)
        v = math.comb(n, k)
        return Soru(f"{n} kişilik bir sınıftan {k} kişilik bir proje ekibi kaç farklı şekilde seçilebilir?", v,
                    [math.perm(n, k), v + n, math.comb(n, k - 1)], ["Ekipte görev ayrımı olmadığından sıra önemsizdir (kombinasyon).",
                                                                     f"$\\binom{{{n}}}{{{k}}} = \\frac{{{n}!}}{{{k}! \\cdot {n - k}!}} = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        a, b = r.randint(3, 8), r.randint(3, 8)
        i, j = r.randint(1, 3), r.randint(1, 3)
        kontrol(i <= a and j <= b)
        v = math.comb(a, i) * math.comb(b, j)
        return Soru(f"{a} kız ve {b} erkek öğrenci arasından {i} kız ve {j} erkekten oluşan bir ekip kaç farklı şekilde seçilebilir?", v,
                    [math.comb(a + b, i + j), math.comb(a, i) + math.comb(b, j), math.perm(a, i) * math.perm(b, j)], [
                        f"Kızlar: $\\binom{{{a}}}{{{i}}} = {math.comb(a, i)}$; erkekler: $\\binom{{{b}}}{{{j}}} = {math.comb(b, j)}$.",
                        f"Çarpma ilkesi: ${math.comb(a, i)} \\cdot {math.comb(b, j)} = {v}$."], f"${v}$", pozitif=True)
    if f == 2:
        a, b = r.randint(2, 6), r.randint(3, 7)
        k = r.randint(2, 4)
        kontrol(k <= b)
        v = math.comb(a + b, k) - math.comb(b, k)
        return Soru(f"{a} kız ve {b} erkek öğrenci arasından seçilecek {k} kişilik ekipte en az bir kız bulunması isteniyor. Kaç farklı ekip oluşturulabilir?",
                    v, [math.comb(a + b, k), a * math.comb(a + b - 1, k - 1), math.comb(a, 1) * math.comb(b, k - 1)], [
                        "\"En az bir kız\" durumlarını saymak için tümleyen kullanılır.", f"Tüm ekipler: $\\binom{{{a + b}}}{{{k}}} = {math.comb(a + b, k)}$.",
                        f"Hiç kız olmayan ekipler: $\\binom{{{b}}}{{{k}}} = {math.comb(b, k)}$.", f"İstenen: ${math.comb(a + b, k)} - {math.comb(b, k)} = {v}$."], f"${v}$", pozitif=True)
    if f == 3:
        n = r.randint(5, 12)
        tur = r.choice(["üçgen", "doğru parçası"])
        k = 3 if tur == "üçgen" else 2
        v = math.comb(n, k)
        return Soru(f"Düzlemde herhangi üçü doğrusal olmayan {n} nokta vardır. Köşeleri bu noktalar olan kaç farklı {tur} çizilebilir?" if tur == "üçgen" else
                    f"Düzlemde herhangi üçü doğrusal olmayan {n} nokta vardır. Uçları bu noktalar olan kaç farklı doğru parçası çizilebilir?", v,
                    [math.perm(n, k), math.comb(n, k - 1) if k == 3 else math.comb(n, 3), v + n], [f"Her {tur} için ${k}$ nokta seçmek yeterlidir; sıra önemsizdir.",
                                                                                                   f"$\\binom{{{n}}}{{{k}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 4:
        n = r.randint(6, 9)
        k = r.randint(2, n - 2)
        a = r.choice([2, 3, -2, -1])
        v = math.comb(n, k) * a ** (n - k)
        isaret = "+" if a > 0 else "-"
        return Soru(f"$(x {isaret} {abs(a)})^{{{n}}}$ ifadesinin açılımında $x^{{{k}}}$ teriminin katsayısı kaçtır?", v,
                    [math.comb(n, k), math.comb(n, k) * abs(a) ** (n - k) * (-1 if v > 0 else 1), math.comb(n, k) * a ** k], [
                        f"Genel terim: $\\binom{{{n}}}{{r}} x^{{{n} - r}} ({a})^{{r}}$.", f"$x^{{{k}}}$ için $r = {n - k}$.",
                        f"Katsayı: $\\binom{{{n}}}{{{n - k}}} \\cdot ({a})^{{{n - k}}} = {math.comb(n, k)} \\cdot {a ** (n - k)} = {v}$."], f"${v}$")
    if f == 5:
        n = r.randint(3, 20)
        v = 2 ** n
        return Soru(f"Pascal üçgeninin {n}. satırındaki sayıların toplamı kaçtır? (En üstteki 1 sayısı 0. satırdır.)", v,
                    [2 ** (n - 1), 2 ** (n + 1), n * (n + 1)], ["$n$. satırdaki sayılar $\\binom{n}{0}, \\binom{n}{1}, \\dots, \\binom{n}{n}$ katsayılarıdır.",
                                                               f"Bu katsayıların toplamı $(1 + 1)^{{{n}}} = 2^{{{n}}}$.", f"$2^{{{n}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 6:
        a, b = sorted(r.sample(range(2, 12), 2))
        n = a + b
        return Soru(f"$\\binom{{n}}{{{a}}} = \\binom{{n}}{{{b}}}$ olduğuna göre $n$ kaçtır? ($n > {b}$ değil, eşitlik için $n$ uygun doğal sayıdır.)".replace(f" ($n > {b}$ değil, eşitlik için $n$ uygun doğal sayıdır.)", ""),
                    n, [abs(b - a), a * b, n + 1], ["$\\binom{n}{a} = \\binom{n}{b}$ ve $a \\neq b$ ise $a + b = n$ olur (çünkü $\\binom{n}{r} = \\binom{n}{n - r}$).",
                                                    f"$n = {a} + {b} = {n}$."], f"${n}$", pozitif=True)
    if f == 7:
        n = r.randint(5, 20)
        t = math.comb(n, 2)
        return Soru(f"Bir toplantıdaki herkes diğer herkesle birer kez tokalaşmış ve toplam {t} tokalaşma olmuştur. Toplantıda kaç kişi vardır?", n,
                    [n + 1, n - 1, t // 2], ["$n$ kişi arasındaki tokalaşma sayısı $\\binom{n}{2} = \\frac{n(n - 1)}{2}$ olur.",
                                             f"$\\frac{{n(n - 1)}}{{2}} = {t}$ ⟹ $n(n - 1) = {2 * t}$.", f"${n} \\cdot {n - 1} = {2 * t}$ olduğundan $n = {n}$."], f"${n}$", pozitif=True)
    if f == 8:
        n = r.randint(3, 30)
        v = n + 1
        return Soru(f"$(a + b)^{{{n}}}$ ifadesinin açılımında kaç terim vardır?", v, [n, 2 ** n, 2 * n], [
            f"$(a + b)^n$ açılımında $a$ nın kuvvetleri $n, n - 1, \\dots, 0$ değerlerini alır.", f"Terim sayısı $n + 1 = {v}$."], f"${v}$", pozitif=True)
    if f == 9:
        n = r.randint(6, 12)
        k = r.randint(2, 4)
        ozel = r.randint(1, 2)
        kontrol(k > ozel)
        v = math.comb(n - ozel, k - ozel)
        return Soru(f"{n} kişilik bir gruptan {k} kişilik bir kurul seçilecektir. Belirli {ozel} kişinin kurulda mutlaka bulunması koşuluyla kaç farklı kurul oluşturulabilir?",
                    v, [math.comb(n, k), math.comb(n - ozel, k), math.comb(n, k) - v], [f"Belirli {ozel} kişi kurula önceden alınır.",
                                                                                        f"Kalan ${k - ozel}$ kişi, geriye kalan ${n - ozel}$ kişiden seçilir: $\\binom{{{n - ozel}}}{{{k - ozel}}} = {v}$."],
                    f"${v}$", pozitif=True)
    raise Tekrar()
