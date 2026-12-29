"""Biyoloji — genetik hesaplamalar: DNA, protein sentezi, hücre bölünmesi, kalıtım (tüm sonuçlar kodla sayılır)."""
import itertools
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from .biyo import KAYIT as K
from .ortak import kontrol

UG = "Genden Proteine; Kalıtımın Genel İlkeleri"
UB = "Hücre Bölünmeleri"
TAMLA = {"A": "T", "T": "A", "G": "C", "C": "G"}
RNA = {"A": "U", "T": "A", "G": "C", "C": "G"}


def ri(r, a, b):
    return r.randint(a, b)


def kesir_sec(dogru, r):
    havuz = [F(0), F(1, 16), F(1, 8), F(3, 16), F(1, 4), F(3, 8), F(1, 2), F(9, 16), F(5, 8), F(3, 4), F(7, 8), F(1)]
    y = [x for x in havuz if x != dogru]
    return dict(secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: m(sayi(t)), sirali=False)


@K.aile(kod="12.1", sinif=12, unite=UG, kazanim="DNA'nın yapısı ve nükleotid hesaplamaları", formlar=18, sekil=(14, 15, 16, 17))
def dna(r, f):
    A = ri(r, 2, 60) * 10
    G = ri(r, 2, 60) * 10
    T, C = A, G
    top = 2 * (A + G)
    if f in (0, 14):
        return Soru(f"Çift zincirli bir DNA molekülünde {A} adenin ve {G} guanin nükleotidi bulunmaktadır. Bu DNA'da toplam kaç nükleotid vardır?" if f == 0 else
                    "Tabloda çift zincirli bir DNA molekülündeki bazı nükleotid sayıları verilmiştir. Bu DNA'da toplam kaç nükleotid vardır?", top,
                    [A + G, top + A, 2 * A + G, top // 2 * 3], ["Çift zincirde A = T ve G = C.", f"Toplam $= 2({A} + {G}) = {top}$."], f"${top}$",
                    sekil=("tablo", dict(basliklar=["Adenin", "Guanin", "Toplam"], satirlar=[[A, G, "?"]])) if f == 14 else None, verilenler=f"Adenin {A}, guanin {G}." if f == 14 else "")
    if f in (1, 15):
        return Soru(f"Toplam {top} nükleotid içeren çift zincirli bir DNA'da {A} adenin bulunduğuna göre kaç sitozin vardır?" if f == 1 else
                    "Tabloda çift zincirli bir DNA molekülüne ait bilgiler verilmiştir. Bu DNA'da kaç sitozin bulunur?", C, [A, top - A, top // 2, C + A],
                    [f"$A = T = {A}$; $G + C = {top} - {2 * A} = {2 * G}$.", f"$C = {C}$."], f"${C}$",
                    sekil=("tablo", dict(basliklar=["Toplam nükleotid", "Adenin", "Sitozin"], satirlar=[[top, A, "?"]])) if f == 15 else None, verilenler=f"Toplam {top}, adenin {A}." if f == 15 else "")
    if f in (2, 16):
        h = 2 * A + 3 * G
        return Soru(f"Çift zincirli bir DNA'da {A} adenin ve {G} guanin bulunmaktadır. Zincirler arasında toplam kaç hidrojen bağı vardır?" if f == 2 else
                    "Tabloda çift zincirli bir DNA'ya ait bilgiler verilmiştir. Zincirler arasındaki hidrojen bağı sayısı kaçtır?", h, [2 * (A + G), 3 * A + 2 * G, h + G, A + G],
                    ["A–T arasında 2, G–C arasında 3 hidrojen bağı vardır.", f"$2 \\cdot {A} + 3 \\cdot {G} = {h}$."], f"${h}$",
                    sekil=("tablo", dict(basliklar=["A–T baz çifti", "G–C baz çifti"], satirlar=[[A, G]])) if f == 16 else None, verilenler=f"{A} A–T, {G} G–C çifti." if f == 16 else "")
    if f == 3:
        yA = ri(r, 5, 45)
        yG = 50 - yA
        return Soru(f"Çift zincirli bir DNA molekülündeki nükleotidlerin %{yA}'{'ı' if False else ''} adenindir. Bu DNA'daki guanin yüzdesi kaçtır?".replace(f"%{yA}'", f"%{yA} kadarı"), yG,
                    [yA, 100 - yA, 2 * yG, 50], [f"A = T olduğundan A + T = %{2 * yA}; G + C = %{100 - 2 * yA}.", f"G = %{yG}."], f"%${yG}$", bicim=lambda t: "%" + m(sayi(t)))
    if f == 4:
        n = A + G
        v = 2 * n - 2
        return Soru(f"Her bir zincirinde {n} nükleotid bulunan doğrusal, çift zincirli bir DNA molekülünde toplam kaç fosfodiester bağı vardır?", v, [n - 1, 2 * n, n, 2 * n - 1],
                    ["Bir zincirde $n$ nükleotid arasında $n - 1$ fosfodiester bağı vardır.", f"İki zincir: $2({n} - 1) = {v}$."], f"${v}$")
    if f in (5, 6, 7, 17):
        uz = ri(r, 6, 10)
        dizi = "".join(r.choice("ATGC") for _ in range(uz))
        if f == 5:
            dogru = "".join(TAMLA[b] for b in dizi)
            soru = f"Bir DNA zincirinin baz dizisi {dizi} olduğuna göre tamamlayıcı (karşı) zincirin baz dizisi aşağıdakilerden hangisidir?"
            coz = ["A–T ve G–C eşleşir.", f"Tamamlayıcı zincir: {dogru}."]
        else:
            dogru = "".join(RNA[b] for b in dizi)
            soru = f"Kalıp olarak kullanılan DNA zincirinin baz dizisi {dizi} olduğuna göre sentezlenen mRNA'nın baz dizisi aşağıdakilerden hangisidir?" if f != 17 else \
                "Tabloda kalıp DNA zincirinin baz dizisi verilmiştir. Bu zincirden sentezlenen mRNA'nın baz dizisi aşağıdakilerden hangisidir?"
            coz = ["Transkripsiyonda A karşısına U, T karşısına A, G karşısına C, C karşısına G gelir.", f"mRNA: {dogru}."]
        yanlis = ["".join(TAMLA[b] for b in dizi), "".join(RNA[b] for b in dizi), dizi, dizi.replace("T", "U"), "".join(TAMLA[b] for b in dizi)[::-1], dogru[::-1],
                  "".join({"A": "U", "U": "A", "G": "C", "C": "G"}.get(b, b) for b in dogru)]
        y = [x for x in dict.fromkeys(yanlis) if x != dogru]
        kontrol(len(y) >= 4)
        return Soru(soru, cozum=coz, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False,
                    sekil=("tablo", dict(basliklar=["Kalıp DNA zinciri"], satirlar=[[" ".join(dizi)]])) if f == 17 else None, verilenler=f"Kalıp DNA: {dizi}." if f == 17 else "")
    if f == 8:
        k = ri(r, 1, 6)
        mm = ri(r, 1, 6)
        return Soru(f"{mm} DNA molekülünün her biri art arda {k} kez eşlendiğinde (replikasyon) toplam kaç DNA molekülü oluşur?", mm * 2 ** k, [mm * 2 * k, mm * 2 ** (k + 1), mm * (k + 1), 2 ** k],
                    ["Her eşlenmede DNA sayısı ikiye katlanır.", f"${mm} \\cdot 2^{{{k}}} = {mm * 2 ** k}$."], f"${mm * 2 ** k}$")
    if f == 9:
        k = ri(r, 1, 5)
        v = 2 ** k - 1
        return Soru(f"Toplam {top} nükleotidden oluşan bir DNA molekülü {k} kez eşlendiğinde kullanılan serbest nükleotid sayısı kaçtır?", v * top, [2 ** k * top, k * top, (2 ** k - 2) * top if k > 1 else 2 * top, v * top // 2],
                    [f"{k} eşlenme sonunda $2^{{{k}}} = {2 ** k}$ DNA olur; ilk DNA'nın nükleotidleri yeniden kullanılır.", f"Yeni nükleotid: $({2 ** k} - 1) \\cdot {top} = {v * top}$."], f"${v * top}$")
    if f == 10:
        k = ri(r, 2, 6)
        mm = ri(r, 1, 6)
        toplam_ = mm * 2 ** k
        if r.random() < 0.5:
            return Soru(f"Yarı korunumlu eşlenmeye göre {mm} DNA molekülünün her biri {k} kez eşlendiğinde oluşan DNA'lardan kaç tanesi başlangıçtaki zincirlerden birini taşır?", 2 * mm,
                        [mm, toplam_, toplam_ - 2 * mm, 4 * mm], [f"Her ilk DNA'nın iki zinciri iki ayrı yavru molekülde korunur.", f"$2 \\cdot {mm} = {2 * mm}$."], f"${2 * mm}$")
        return Soru(f"Yarı korunumlu eşlenmeye göre {mm} DNA molekülünün her biri {k} kez eşlendiğinde oluşan DNA'lardan kaç tanesi yalnızca yeni sentezlenen zincirlerden oluşur?", toplam_ - 2 * mm,
                    [toplam_, 2 * mm, toplam_ - mm, toplam_ + 2 * mm], [f"Toplam ${mm} \\cdot 2^{{{k}}} = {toplam_}$ DNA; ${2 * mm}$ tanesi eski zincir taşır.", f"${toplam_} - {2 * mm} = {toplam_ - 2 * mm}$."], f"${toplam_ - 2 * mm}$")
    if f == 11:
        oran = r.choice([(1, 1), (2, 3), (3, 2), (1, 3), (3, 1), (2, 1), (1, 2), (3, 4), (4, 3), (2, 5), (5, 2), (1, 4), (4, 1)])
        v = F(oran[0], oran[1])
        soru_t = r.choice(["$\\frac{{A + T}}{{G + C}}$", "$\\frac{{T}}{{C}}$", "$\\frac{{A + T}}{{G + C}}$ (çift zincirde)"])
        havuz = [x for x in dict.fromkeys([v * 2, 1 / v, F(1), v + 1, F(1, 2), F(2), v / 2, F(oran[0] + oran[1], oran[1])]) if x != v]
        return Soru(f"Çift zincirli bir DNA'da $\\frac{{A}}{{G}} = \\frac{{{oran[0]}}}{{{oran[1]}}}$ olduğuna göre {soru_t} oranı kaçtır?", v, [], ["A = T ve G = C olduğundan oran $\\frac{A}{G}$ ile aynıdır."],
                    f"${sayi(v)}$", sirali=False, secenekler=[v] + havuz[:4], bicim=lambda t: m(sayi(t)))
    if f == 12:
        return Soru(f"Çift zincirli bir DNA molekülünde {A} timin bulunduğuna göre kaç adenin vardır?", A, [G, 2 * A, F(A, 2), A + G], ["Çift zincirde A = T."], f"${A}$", zorluk=1)
    a_, u_, g_, c_ = (ri(r, 5, 90) for _ in range(4))
    kontrol(len({a_, u_, g_, c_}) == 4)
    baz = r.choice(["timin", "adenin", "sitozin", "guanin"])
    v = {"timin": a_, "adenin": u_, "sitozin": g_, "guanin": c_}[baz]
    return Soru(f"Bir mRNA molekülünde {a_} adenin, {u_} urasil, {g_} guanin ve {c_} sitozin bulunmaktadır. Bu mRNA'nın sentezlendiği kalıp DNA zincirinde kaç {baz} vardır?", v,
                [x for x in (a_, u_, g_, c_, a_ + u_) if x != v][:4], ["Kalıp DNA'daki T, A, C, G bazlarının karşısına mRNA'da sırasıyla A, U, G, C gelir.", f"Kalıp zincirdeki {baz} sayısı ${v}$."], f"${v}$")


@K.aile(kod="12.1", sinif=12, unite=UG, kazanim="Protein sentezi: transkripsiyon ve translasyon", formlar=14, sekil=(12, 13))
def protein_sentezi(r, f):
    n = ri(r, 20, 400)
    if f == 0:
        return Soru(f"{n} amino asitten oluşan tek zincirli bir polipeptitte kaç peptit bağı vardır?", n - 1, [n, n + 1, 2 * n, n - 2], ["$n$ amino asit arasında $n - 1$ peptit bağı oluşur."], f"${n - 1}$")
    if f == 1:
        return Soru(f"{n} amino asitli bir polipeptit sentezlenirken kaç molekül su açığa çıkar?", n - 1, [n, n + 1, 2 * n, F(n, 2) if n % 2 == 0 else n + 2], ["Her peptit bağı oluşumunda bir su açığa çıkar (dehidrasyon sentezi).", f"${n - 1}$ su."], f"${n - 1}$")
    if f == 2:
        v = 3 * (n + 1)
        return Soru(f"{n} amino asitli bir polipeptidin sentezlendiği olgun mRNA'nın kodlayan kısmı en az kaç nükleotid içerir? (Durdurma kodonu dahil)", v, [3 * n, n + 1, 6 * (n + 1), v + 3],
                    ["Her amino asit bir kodonla (3 nükleotid) şifrelenir; durdurma kodonu da 3 nükleotiddir.", f"$3({n} + 1) = {v}$."], f"${v}$")
    if f == 3:
        return Soru(f"{n} amino asitli bir polipeptidin sentezi için mRNA'da en az kaç kodon bulunur? (Durdurma kodonu dahil)", n + 1, [n, 3 * n, n - 1, 3 * (n + 1)], ["Her amino asit için bir kodon ve bir durdurma kodonu."], f"${n + 1}$")
    if f == 4:
        v = 6 * (n + 1)
        return Soru(f"{n} amino asitli bir polipeptidi şifreleyen, intron içermeyen gen bölgesi (çift zincirli DNA) en az kaç nükleotidden oluşur? (Durdurma kodonu dahil)", v, [3 * (n + 1), 6 * n, 3 * n, v + 6],
                    [f"mRNA kodlayan kısmı $3({n} + 1) = {3 * (n + 1)}$ nükleotid.", f"Çift zincirli DNA'da iki katı: ${v}$."], f"${v}$")
    if f == 5:
        k = ri(r, 30, 300)
        nuk = 3 * (k + 1)
        return Soru(f"Kodlayan kısmı {nuk} nükleotid (durdurma kodonu dahil) olan bir mRNA'dan en çok kaç amino asitlik polipeptit sentezlenir?", k, [k + 1, nuk // 3 + 1, nuk, k - 1],
                    [f"Kodon sayısı ${nuk} \\div 3 = {k + 1}$.", f"Durdurma kodonu amino asit şifrelemez: ${k}$."], f"${k}$")
    if f == 6:
        return Soru(f"{n} amino asitli bir polipeptidin sentezinde her amino asidi ribozoma bir tRNA getirdiğine göre en az kaç tRNA görev yapar?", n, [n + 1, n - 1, 3 * n, 2 * n], ["Her amino asit için bir tRNA görev yapar (aynı tRNA tekrar kullanılabilir; burada taşıma sayısı sorulmaktadır)."], f"${n}$")
    if f == 7:
        k = ri(r, 2, 8)
        return Soru(f"Aynı mRNA üzerinde eş zamanlı çalışan {k} ribozom, {n} amino asitli birer polipeptit sentezliyor. Toplam kaç peptit bağı oluşur?", k * (n - 1), [k * n, n - 1, k * (n + 1), (k - 1) * n],
                    [f"Her polipeptitte ${n - 1}$ peptit bağı.", f"${k} \\cdot {n - 1} = {k * (n - 1)}$."], f"${k * (n - 1)}$")
    if f == 8:
        kod = ri(r, 20, 300)
        return Soru(f"Kalıp DNA zincirinin kodlayan bölgesi {3 * kod} nükleotidden oluşuyor. Bu bölgeden sentezlenen mRNA'da kaç kodon bulunur?", kod, [3 * kod, kod - 1, 6 * kod, kod + 1],
                    [f"Her kodon 3 nükleotid: ${3 * kod} \\div 3 = {kod}$."], f"${kod}$")
    if f == 9:
        cesit = ri(r, 3, 20)
        return Soru(f"{n} amino asitten oluşan ve yapısında {cesit} çeşit amino asit bulunan bir polipeptidin sentezinde en az kaç çeşit tRNA görev yapar?", cesit, [n, n - 1, cesit + 1, 3 * cesit],
                    ["Her amino asit çeşidini en az bir tRNA çeşidi taşır.", f"En az ${cesit}$ çeşit tRNA."], f"${cesit}$")
    if f == 10:
        z = ri(r, 2, 6)
        return Soru(f"Toplam {n} amino asit içeren ve {z} polipeptit zincirinden oluşan bir proteinde kaç peptit bağı vardır?", n - z, [n - 1, n, n - z + 1, n + z],
                    ["Her zincirde (amino asit sayısı − 1) peptit bağı vardır.", f"Toplam: ${n} - {z} = {n - z}$."], f"${n - z}$")
    if f == 11:
        kod = ri(r, 20, 300)
        return Soru(f"Durdurma kodonu dahil {kod} kodon içeren bir mRNA'dan sentezlenen polipeptitte kaç peptit bağı bulunur?", kod - 2, [kod - 1, kod, kod - 3, 3 * kod],
                    [f"Amino asit sayısı ${kod} - 1 = {kod - 1}$ (durdurma kodonu şifrelemez).", f"Peptit bağı: ${kod - 1} - 1 = {kod - 2}$."], f"${kod - 2}$")
    a_say = ri(r, 10, 200)
    sek = ("tablo", dict(basliklar=["Amino asit sayısı", "Polipeptit zinciri sayısı"], satirlar=[[a_say, 1]]))
    if f == 12:
        return Soru("Tabloda sentezlenen bir proteine ait bilgiler verilmiştir. Bu proteinde kaç peptit bağı vardır?", a_say - 1, [a_say, a_say + 1, 2 * a_say, a_say - 2], ["Tek zincirde $n - 1$ peptit bağı."], f"${a_say - 1}$",
                    sekil=sek, verilenler=f"{a_say} amino asit, 1 zincir.")
    return Soru("Tabloda sentezlenen bir proteine ait bilgiler verilmiştir. Bu proteini şifreleyen mRNA'da durdurma kodonu dahil en az kaç kodon vardır?", a_say + 1, [a_say, 3 * a_say, a_say - 1, 3 * (a_say + 1)],
                ["Her amino asit bir kodon; ayrıca bir durdurma kodonu."], f"${a_say + 1}$", sekil=sek, verilenler=f"{a_say} amino asit.")


@K.aile(kod="10.1", sinif=10, unite=UB, kazanim="Mitoz ve mayoz bölünme", formlar=13, sekil=(9, 10, 11, 12))
def bolunme(r, f):
    n2 = r.choice([4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 26, 38, 40, 44, 46, 48, 78])
    k = ri(r, 1, 6)
    canli = r.choice(["bir hayvan", "bir bitki", "bir canlı türü"])
    if f == 0:
        return Soru(f"Vücut hücrelerinde {n2} kromozom bulunan {canli} hücresi mitoz bölünme geçirdiğinde oluşan her yavru hücrede kaç kromozom bulunur?", n2, [n2 // 2, 2 * n2, n2 + 2, n2 // 4 if n2 % 4 == 0 else n2 - 2],
                    ["Mitozda kromozom sayısı korunur."], f"${n2}$")
    if f == 1:
        return Soru(f"Vücut hücrelerinde {n2} kromozom bulunan {canli}da mayoz sonucu oluşan üreme hücrelerinde kaç kromozom bulunur?".replace("bitkida", "bitkide").replace("türüda", "türünde").replace("hayvanda", "hayvanda"), n2 // 2,
                    [n2, 2 * n2, n2 // 2 + 1, n2 // 4 if n2 % 4 == 0 else n2 - 1], ["Mayozda kromozom sayısı yarıya iner."], f"${n2 // 2}$")
    if f == 2:
        mm = ri(r, 1, 8)
        return Soru(f"{mm} hücrenin her biri art arda {k} kez mitoz bölünme geçirirse toplam kaç hücre oluşur?", mm * 2 ** k, [mm * 2 * k, mm * 2 ** (k + 1), mm * (k + 1), 2 ** k if mm > 1 else 4 * k], ["Her mitozda hücre sayısı ikiye katlanır.", f"${mm} \\cdot 2^{{{k}}} = {mm * 2 ** k}$."], f"${mm * 2 ** k}$")
    if f == 3:
        v = 2 ** k * n2
        return Soru(f"Kromozom sayısı {n2} olan bir hücre art arda {k} kez mitoz geçirdiğinde oluşan hücrelerdeki toplam kromozom sayısı kaçtır?", v, [n2 * k, 2 ** k, v // 2, v * 2],
                    [f"Hücre sayısı $2^{{{k}}} = {2 ** k}$; her birinde ${n2}$ kromozom.", f"${2 ** k} \\cdot {n2} = {v}$."], f"${v}$")
    if f == 4:
        sayi_ = ri(r, 1, 20)
        return Soru(f"{sayi_} birincil spermatosit (2n) mayoz bölünmeyi tamamladığında en çok kaç sperm oluşur?", 4 * sayi_, [2 * sayi_, sayi_, 8 * sayi_, 4 * sayi_ + 4], ["Bir hücre mayozla 4 hücre oluşturur."], f"${4 * sayi_}$")
    if f == 5:
        sayi_ = ri(r, 1, 20)
        return Soru(f"{sayi_} birincil oosit mayoz bölünmeyi tamamladığında kaç yumurta hücresi oluşur?", sayi_, [4 * sayi_, 2 * sayi_, 3 * sayi_, sayi_ + 1], ["Oogenezde bir oositten bir yumurta ve kutup hücreleri oluşur."], f"${sayi_}$")
    if f == 6:
        return Soru(f"2n = {n2} olan bir hücrede mitozun metafaz evresinde kaç kromatit bulunur?", 2 * n2, [n2, n2 // 2, 4 * n2, n2 + 2], ["Metafazda her kromozom eşlenmiş iki kromatitten oluşur.", f"$2 \\cdot {n2} = {2 * n2}$."], f"${2 * n2}$")
    if f == 7:
        h = ri(r, 1, 5)
        top_g = ri(r, h, 7)
        return Soru(f"{top_g} gen çifti bakımından incelenen ve bunlardan {h} tanesi bakımından heterozigot, diğerleri bakımından homozigot olan bir bireyin (genler farklı kromozomlarda) oluşturabileceği farklı gamet çeşidi sayısı kaçtır?", 2 ** h, [2 * h, h, 2 ** (h + 1), 4 * h],
                    ["Gamet çeşidi $= 2^{n}$ ($n$: heterozigot gen çifti sayısı).", f"$2^{{{h}}} = {2 ** h}$."], f"${2 ** h}$")
    if f == 8:
        harfler = r.choice(["abcd", "efgh", "klmn", "rstu", "defg", "mnpr"])[:ri(r, 2, 4)]
        g = "".join(r.choice([x.upper() + x, x.upper() * 2, x * 2]) for x in harfler)
        h = sum(1 for i in range(0, len(g), 2) if g[i] != g[i + 1])
        return Soru(f"{g} genotipli bir birey (genler farklı kromozomlarda) kaç çeşit gamet oluşturabilir?", 2 ** h, [2 ** (len(g) // 2), 2 * h if 2 * h != 2 ** h else 2 ** h + 1, h + 1 if h + 1 != 2 ** h else 2 ** h + 2, 1 if 2 ** h != 1 else 3],
                    [f"Heterozigot gen çifti sayısı ${h}$.", f"$2^{{{h}}} = {2 ** h}$."], f"${2 ** h}$", sirali=False,
                    secenekler=[2 ** h] + [x for x in [1, 2, 4, 8, 16, 3, 6] if x != 2 ** h][:4], bicim=lambda t: m(str(t)))
    sek = ("tablo", dict(basliklar=["Hücre", "Kromozom sayısı"], satirlar=[["Vücut hücresi (2n)", n2]]))
    ver = f"2n = {n2}."
    if f == 9:
        return Soru("Tabloda bir canlının vücut hücresindeki kromozom sayısı verilmiştir. Bu canlının sperm hücresinde kaç kromozom bulunur?", n2 // 2, [n2, 2 * n2, n2 // 2 + 1, n2 - 2], ["Üreme hücreleri n kromozomludur."], f"${n2 // 2}$", sekil=sek, verilenler=ver)
    if f == 10:
        return Soru("Tabloda bir canlının vücut hücresindeki kromozom sayısı verilmiştir. Bu canlının zigotunda kaç kromozom bulunur?", n2, [n2 // 2, 2 * n2, n2 + 1, n2 - 2], ["Zigot, n + n = 2n kromozomludur."], f"${n2}$", sekil=sek, verilenler=ver)
    if f == 11:
        return Soru("Tabloda bir canlının vücut hücresindeki kromozom sayısı verilmiştir. Bu canlıda kaç homolog kromozom çifti vardır?", n2 // 2, [n2, n2 // 4 if n2 % 4 == 0 else n2 + 2, n2 - 1, 2 * n2], ["Homolog çift sayısı $\\frac{2n}{2}$."], f"${n2 // 2}$", sekil=sek, verilenler=ver)
    return Soru("Tabloda bir canlının vücut hücresindeki kromozom sayısı verilmiştir. Bir vücut hücresi 3 kez mitoz geçirirse oluşan hücrelerdeki toplam kromozom sayısı kaçtır?", 8 * n2, [3 * n2, 6 * n2, 4 * n2, 2 * n2],
                ["3 mitoz sonunda 8 hücre.", f"$8 \\cdot {n2} = {8 * n2}$."], f"${8 * n2}$", sekil=sek, verilenler=ver)


def caprazla(p1, p2):
    """Genotipler: tek gen için 'Aa' gibi; çok gen için gen çiftleri dizisi. Çocukların listesini döndürür."""
    gen_say = len(p1) // 2
    g1 = [''.join(t) for t in itertools.product(*[p1[2 * i:2 * i + 2] for i in range(gen_say)])]
    g2 = [''.join(t) for t in itertools.product(*[p2[2 * i:2 * i + 2] for i in range(gen_say)])]
    cocuk = []
    for a in g1:
        for b in g2:
            cocuk.append("".join("".join(sorted(a[i] + b[i], key=lambda c: (c.islower(), c))) for i in range(gen_say)))
    return cocuk


def fenotip_baskin(g):
    return all(g[2 * i].isupper() for i in range(len(g) // 2))


@K.aile(kod="12.2", sinif=10, unite="Kalıtımın Genel İlkeleri", kazanim="Mendel kalıtımı, eş baskınlık, eksik baskınlık, eşeye bağlı kalıtım", formlar=28, sekil=tuple(range(20, 28)))
def kalitim(r, f):
    harf = r.choice("ABDEKMRT")
    h, k = harf, harf.lower()
    tipler = [h + h, h + k, k + k]
    ozellik = r.choice([("uzun boy", "kısa boy"), ("mor çiçek", "beyaz çiçek"), ("sarı tohum", "yeşil tohum"), ("düz kanat", "kıvrık kanat"), ("siyah tüy", "beyaz tüy"), ("yuvarlak tohum", "buruşuk tohum")])
    if f < 8 or f in (20, 21, 22, 23):
        p1, p2 = r.choice(tipler), r.choice(tipler)
        cocuk = caprazla(p1, p2)
        tur = r.choice(["baskın fenotipli", "çekinik fenotipli", "heterozigot", "homozigot baskın", "homozigot"])
        say = {"baskın fenotipli": sum(1 for c in cocuk if c[0].isupper()), "çekinik fenotipli": sum(1 for c in cocuk if c == k + k), "heterozigot": sum(1 for c in cocuk if c == h + k),
               "homozigot baskın": sum(1 for c in cocuk if c == h + h), "homozigot": sum(1 for c in cocuk if c[0] == c[1])}[tur]
        v = F(say, 4)
        aciklama = {"baskın fenotipli": ozellik[0] + " (baskın)", "çekinik fenotipli": ozellik[1] + " (çekinik)"}.get(tur, tur)
        soru = f"{h} ({ozellik[0]}) alleli {k} ({ozellik[1]}) alleline baskındır. {p1} × {p2} çaprazlamasından oluşan bireylerin kaçta kaçı {aciklama} olur?"
        coz = [f"Gametler: {p1} → {', '.join(sorted(set(p1)))}; {p2} → {', '.join(sorted(set(p2)))}.", f"Yavrular: {', '.join(cocuk)}.", f"Sonuç: ${sayi(v)}$."]
        if f >= 20:
            g1, g2 = list(p1), list(p2)
            tablo = ("tablo", dict(basliklar=[""] + g2, satirlar=[[a] + ["".join(sorted(a + b, key=lambda c: (c.islower(), c))) for b in g2] for a in g1], baslik=f"{p1} × {p2}"))
            return Soru(f"Tablodaki Punnett karesinde {p1} × {p2} çaprazlaması gösterilmiştir ({h} baskın, {k} çekinik). Oluşan bireylerin kaçta kaçı {tur} olur?", v, [], coz, f"${sayi(v)}$",
                        sekil=tablo, verilenler=f"Kare: {', '.join(cocuk)}.", **kesir_sec(v, r))
        return Soru(soru, v, [], coz, f"${sayi(v)}$", **kesir_sec(v, r))
    if f < 14:
        g1 = "".join(r.choice([x.upper() + x, x.upper() * 2, x * 2]) for x in "ab")
        g2 = "".join(r.choice([x.upper() + x, x.upper() * 2, x * 2]) for x in "ab")
        cocuk = caprazla(g1, g2)
        tur = r.choice(["iki özellik bakımından da baskın fenotipli", "iki özellik bakımından da çekinik fenotipli", "yalnızca A bakımından baskın fenotipli", "iki gen bakımından da heterozigot"])
        def uy(c):
            Aa, Bb = c[:2], c[2:]
            if tur.startswith("iki özellik bakımından da baskın"):
                return Aa[0].isupper() and Bb[0].isupper()
            if tur.startswith("iki özellik bakımından da çekinik"):
                return Aa == "aa" and Bb == "bb"
            if tur.startswith("yalnızca A"):
                return Aa[0].isupper() and Bb == "bb"
            return Aa == "Aa" and Bb == "Bb"
        v = F(sum(1 for c in cocuk if uy(c)), len(cocuk))
        return Soru(f"A ve B alleli sırasıyla a ve b allellerine tam baskındır ve genler farklı kromozomlardadır. {g1} × {g2} çaprazlamasından oluşan bireylerin kaçta kaçı {tur} olur?", v, [],
                    [f"Her gen ayrı değerlendirilip olasılıklar çarpılır (bağımsız açılım).", f"Sonuç: ${sayi(v)}$."], f"${sayi(v)}$", **kesir_sec(v, r))
    if f < 17:
        # kan grupları: alleller A, B (eş baskın), O (çekinik)
        genot = {"AA": "A", "AO": "A", "BB": "B", "BO": "B", "AB": "AB", "OO": "0"}
        p1, p2 = r.choice(list(genot)), r.choice(list(genot))
        cocuk = ["".join(sorted(a + b, key=lambda c: "ABO".index(c))) for a in p1 for b in p2]
        grup = r.choice(["A", "B", "AB", "0"])
        v = F(sum(1 for c in cocuk if genot[c] == grup), 4)
        return Soru(f"Genotipleri {p1} ve {p2} olan anne ile babanın çocuğunun {grup} kan grubundan olma olasılığı kaçtır? (A ve B eş baskın, O çekinik)", v, [],
                    [f"Çocuk genotipleri: {', '.join(cocuk)}.", f"{grup} grubu olanların oranı ${sayi(v)}$."], f"${sayi(v)}$", **kesir_sec(v, r))
    if f < 20:
        anne = r.choice(["XᴿXᴿ", "XᴿXʳ", "XʳXʳ"])
        baba = r.choice(["XᴿY", "XʳY"])
        a_al = [anne[0:2], anne[2:4]]
        b_al = [baba[0:2], "Y"]
        cocuk = [(a, b) for a in a_al for b in b_al]
        tur = r.choice(["renk körü erkek", "renk körü kız", "taşıyıcı kız", "sağlıklı erkek"])
        def uy(c):
            a, b = c
            if b == "Y":
                return (a == "Xʳ") == (tur == "renk körü erkek") if tur in ("renk körü erkek", "sağlıklı erkek") else False
            if tur == "renk körü kız":
                return a == "Xʳ" and b == "Xʳ"
            if tur == "taşıyıcı kız":
                return (a == "Xʳ") != (b == "Xʳ")
            return False
        v = F(sum(1 for c in cocuk if uy(c)), 4)
        return Soru(f"Renk körlüğü X kromozomuna bağlı çekinik bir özelliktir (Xʳ). Genotipi {anne} olan anne ile {baba} olan babanın çocuğunun {tur} olma olasılığı kaçtır?", v, [],
                    [f"Anne gametleri: {', '.join(a_al)}; baba gametleri: {b_al[0]}, Y.", f"Olası çocuklar: {', '.join(a + b for a, b in cocuk)}; istenen oran ${sayi(v)}$."], f"${sayi(v)}$", **kesir_sec(v, r))
    # eksik baskınlık (20 öncesi kalan: 20..27 yukarıda; burada eksik baskınlık için f 24..27)
    p1, p2 = r.choice(["KK", "KB", "BB"]), r.choice(["KK", "KB", "BB"])
    cocuk = ["".join(sorted(a + b)) for a in p1 for b in p2]
    ren = {"KK": "kırmızı", "BK": "pembe", "BB": "beyaz"}
    hedef = r.choice(["kırmızı", "pembe", "beyaz"])
    v = F(sum(1 for c in cocuk if ren[c] == hedef), 4)
    tablo = ("tablo", dict(basliklar=[""] + list(p2), satirlar=[[a] + ["".join(sorted(a + b)) for b in p2] for a in p1], baslik=f"{p1} × {p2} (KK kırmızı, KB pembe, BB beyaz)"))
    return Soru(f"Akşam sefası bitkisinde çiçek rengi eksik baskın kalıtılır (KK kırmızı, KB pembe, BB beyaz). Tablodaki çaprazlamada oluşan bitkilerin kaçta kaçı {hedef} çiçekli olur?", v, [],
                [f"Yavrular: {', '.join(cocuk)}.", f"{hedef.capitalize()} olanların oranı ${sayi(v)}$."], f"${sayi(v)}$", sekil=tablo, verilenler=f"{p1} × {p2}.", **kesir_sec(v, r))
