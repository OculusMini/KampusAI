"""Matematik I — veri, olasılık ve sayma: merkezi eğilim/yayılım, grafikler, olasılık, permütasyon,
kombinasyon, koşullu olasılık."""
import itertools
import math
import statistics
from fractions import Fraction as F

from .mat1 import KAYIT as K
from .ortak import Soru, Tekrar, isim, kontrol, kume, m, sayi

U9I = "6. Tema: İstatistiksel Araştırma Süreci"
U9O = "7. Tema: Veriden Olasılığa"
U10I = "2. Tema: İstatistiksel Araştırma Süreci"
U10S = "5. Tema: Sayma, Algoritma ve Bilişim"
U10O = "7. Tema: Veriden Olasılığa"
KELIMELER = ["ANKARA", "KALEM", "MASA", "OKUL", "KİTAP", "DEFTER", "ELMA", "KAPAK", "BARAJ", "TARLA", "SALATA", "KARTAL", "KANAL", "ARABA",
             "LALE", "PAPATYA", "MERMER", "TEPE", "KUPA", "SEPET", "KEKİK", "TOKAT", "ADANA", "ALANYA", "BAYRAK", "KARINCA", "TAVŞAN",
             "KAYNAK", "SARAY", "BALIK", "KONAK", "DAMLA", "KÖPEK", "PARMAK", "KAZAN", "ÇİÇEK", "DÜĞME", "ORMAN", "İNCİR", "MASAL", "SİNEMA"]


def ifade_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: m(x), sirali=False)


def liste(r, n, a=1, b=30):
    return [r.randint(a, b) for _ in range(n)]


def medyan(v):
    return F(statistics.median(v)).limit_denominator(10)


def tekrarli_perm(kelime):
    c = {}
    for h in kelime:
        c[h] = c.get(h, 0) + 1
    v = math.factorial(len(kelime))
    for k in c.values():
        v //= math.factorial(k)
    return v, c


@K.aile(kod="MAT.9.6.1", sinif=9, unite=U9I, formlar=14, sekil=(9, 10, 11, 12, 13),
        kazanim="Tek nicel değişkenli veri dağılımları ile çalışabilme ve tek nicel değişken içeren veriye dayalı karar verebilme")
def istatistik9(r, f):
    n = r.randint(5, 9)
    v_ = liste(r, n, 1, 60)
    if f == 0:
        ort = F(sum(v_), n)
        kontrol(ort.denominator == 1)
        return Soru(f"${', '.join(map(str, v_))}$ veri grubunun aritmetik ortalaması kaçtır?", ort,
                    [medyan(v_) if medyan(v_) != ort else ort + 2, ort + 1, ort - 1, F(max(v_) + min(v_), 2) if F(max(v_) + min(v_), 2) != ort else ort + 3],
                    [f"Toplam: ${sum(v_)}$, veri sayısı ${n}$.", f"Ortalama: $\\frac{{{sum(v_)}}}{{{n}}} = {sayi(ort)}$."], f"${sayi(ort)}$")
    if f == 1:
        md = medyan(v_)
        return Soru(f"${', '.join(map(str, v_))}$ veri grubunun ortancası (medyanı) kaçtır?", md,
                    [F(sum(v_), n) if F(sum(v_), n) != md else md + 1, md + 1, v_[n // 2] if v_[n // 2] != md else md - 1, F(max(v_) + min(v_), 2) if F(max(v_) + min(v_), 2) != md else md + 2],
                    [f"Küçükten büyüğe sırala: ${', '.join(map(str, sorted(v_)))}$.", f"{'Veri sayısı tek; ortadaki değer' if n % 2 else 'Veri sayısı çift; ortadaki iki değerin ortalaması'}: ${sayi(md)}$."], f"${sayi(md)}$")
    if f == 2:
        v = max(v_) - min(v_)
        return Soru(f"${', '.join(map(str, v_))}$ veri grubunun açıklığı kaçtır?", v, [max(v_) + min(v_), v + 1, max(v_), v - 1],
                    ["Açıklık = en büyük değer − en küçük değer.", f"${max(v_)} - {min(v_)} = {v}$."], f"${v}$", zorluk=1)
    if f == 3:
        tepe = r.randint(1, 40)
        v_ = liste(r, n - 2, 1, 40) + [tepe, tepe]
        r.shuffle(v_)
        sayac = {x: v_.count(x) for x in v_}
        en = max(sayac.values())
        modlar = [x for x, c in sayac.items() if c == en]
        kontrol(len(modlar) == 1)
        md = modlar[0]
        return Soru(f"${', '.join(map(str, v_))}$ veri grubunun tepe değeri (modu) kaçtır?", md,
                    [max(v_), min(v_), sorted(v_)[len(v_) // 2] if sorted(v_)[len(v_) // 2] != md else md + 1, md + 2],
                    ["Tepe değer, en çok tekrar eden değerdir.", f"${md}$ değeri ${en}$ kez tekrar ediyor."], f"${md}$", sirali=False)
    if f == 4:
        ort = r.randint(10, 60)
        n2 = r.randint(4, 10)
        cik = r.randint(1, 90)
        yeni = F(ort * n2 - cik, n2 - 1)
        kontrol(yeni.denominator == 1 and yeni > 0)
        return Soru(f"{n2} sayının aritmetik ortalaması ${ort}$'dir. Bu sayılardan ${cik}$ çıkarılırsa kalan sayıların ortalaması kaç olur?".replace(f"${ort}$'dir", f"${ort}$ olarak verilmiştir"),
                    yeni, [ort, yeni + 1, yeni - 1, F(ort * n2 + cik, n2 + 1) if F(ort * n2 + cik, n2 + 1) != yeni else yeni + 2],
                    [f"Toplam: ${n2} \\cdot {ort} = {n2 * ort}$.", f"Yeni toplam ${n2 * ort - cik}$, yeni ortalama $\\frac{{{n2 * ort - cik}}}{{{n2 - 1}}} = {sayi(yeni)}$."], f"${sayi(yeni)}$")
    if f == 5:
        notlar = liste(r, 3, 40, 100)
        katsayi = [r.randint(1, 4) for _ in range(3)]
        top = sum(a * b for a, b in zip(notlar, katsayi))
        ort = F(top, sum(katsayi))
        kontrol(ort.denominator == 1)
        return Soru(f"Bir öğrencinin üç sınav notu ${notlar[0]}$, ${notlar[1]}$ ve ${notlar[2]}$; bu sınavların ağırlıkları sırasıyla ${katsayi[0]}$, ${katsayi[1]}$ ve ${katsayi[2]}$'dir. Ağırlıklı ortalama kaçtır?".replace(f"${katsayi[2]}$'dir", f"${katsayi[2]}$ olarak belirlenmiştir"),
                    ort, [F(sum(notlar), 3) if F(sum(notlar), 3) != ort else ort + 2, ort + 1, ort - 1, ort + 3],
                    [f"Ağırlıklı toplam: ${' + '.join(f'{a} \\cdot {b}' for a, b in zip(notlar, katsayi))} = {top}$.", f"Ağırlıklar toplamı ${sum(katsayi)}$; ortalama $\\frac{{{top}}}{{{sum(katsayi)}}} = {sayi(ort)}$."], f"${sayi(ort)}$")
    if f == 6:
        ort = r.randint(10, 50)
        k = r.randint(2, 5)
        c = r.randint(-10, 15)
        v = k * ort + c
        return Soru(f"Bir veri grubunun aritmetik ortalaması ${ort}$ olarak hesaplanmıştır. Her veri {k} ile çarpılıp ${c}$ {'eklenirse' if c >= 0 else 'çıkarılırsa'} yeni ortalama kaç olur?".replace(f"${c}$ çıkarılırsa", f"${abs(c)}$ çıkarılırsa"),
                    v, [ort * k, ort + c, v + k, (ort + c) * k if (ort + c) * k != v else v - 1], [f"Her veri $k$ ile çarpılıp $c$ eklenirse ortalama da aynı dönüşümü geçirir: $k \\cdot \\bar{{x}} + c$.", f"${k} \\cdot {ort} {'+' if c >= 0 else '-'} {abs(c)} = {v}$."], f"${v}$")
    if f == 7:
        x = r.randint(1, 40)
        vv = liste(r, n - 1, 1, 40)
        ort = F(sum(vv) + x, n)
        kontrol(ort.denominator == 1)
        return Soru(f"${', '.join(map(str, vv))}, x$ veri grubunun aritmetik ortalaması ${sayi(ort)}$ olduğuna göre $x$ kaçtır?", x,
                    [x + 1, x - 1, sayi(ort) and int(ort), x + n], [f"Toplam ${n} \\cdot {sayi(ort)} = {n * ort}$ olmalı.", f"$x = {n * ort} - {sum(vv)} = {x}$."], f"$x = {x}$")
    if f == 8:
        a = sorted(liste(r, 2 * r.randint(3, 4) + 1, 1, 50))
        n_ = len(a)
        Q1 = medyan(a[:n_ // 2])
        Q3 = medyan(a[n_ // 2 + 1:])
        v = Q3 - Q1
        return Soru(f"Küçükten büyüğe sıralanmış ${', '.join(map(str, a))}$ veri grubunun çeyrekler açıklığı kaçtır? (Medyan, alt ve üst yarılara katılmaz.)", v,
                    [a[-1] - a[0], v + 1, Q3, Q1 if Q1 != v else v + 2], [f"Medyan ${a[n_ // 2]}$; alt yarının medyanı $Q_1 = {sayi(Q1)}$, üst yarının medyanı $Q_3 = {sayi(Q3)}$.", f"Çeyrekler açıklığı $Q_3 - Q_1 = {sayi(v)}$."], f"${sayi(v)}$")
    # şekilli
    if f in (9, 10):
        degerler = list(range(r.randint(1, 5), r.randint(1, 5) + r.randint(4, 6)))
        kontrol(len(degerler) >= 4)
        frek = [r.randint(1, 8) for _ in degerler]
        veri = [d for d, fr in zip(degerler, frek) for _ in range(fr)]
        if f == 9:
            ort = F(sum(veri), len(veri))
            kontrol(ort.denominator <= 4)
            soru = "Çubuk grafikte bir sınıftaki öğrencilerin bir haftada okudukları kitap sayılarının dağılımı verilmiştir. Öğrenci başına okunan ortalama kitap sayısı kaçtır?"
            v = ort
            coz = [f"Toplam kitap: ${' + '.join(f'{d} \\cdot {fr}' for d, fr in zip(degerler, frek))} = {sum(veri)}$.", f"Öğrenci sayısı ${len(veri)}$; ortalama $\\frac{{{sum(veri)}}}{{{len(veri)}}} = {sayi(ort)}$."]
            cel = [F(sum(degerler), len(degerler)) if F(sum(degerler), len(degerler)) != v else v + 1, v + 1, medyan(veri) if medyan(veri) != v else v - 1, F(sum(frek), len(frek))]
        else:
            md = medyan(veri)
            soru = "Çubuk grafikte bir sınıftaki öğrencilerin bir haftada okudukları kitap sayılarının dağılımı verilmiştir. Okunan kitap sayılarının medyanı kaçtır?"
            v = md
            coz = [f"Toplam ${len(veri)}$ öğrenci; veriler sıralandığında ortadaki {'değer' if len(veri) % 2 else 'iki değerin ortalaması'} alınır.", f"Medyan: ${sayi(md)}$."]
            cel = [F(sum(veri), len(veri)) if F(sum(veri), len(veri)) != v else v + 1, v + 1, v - 1, max(frek)]
        return Soru(soru, v, cel, coz, f"${sayi(v)}$",
                    sekil=("cubuk", dict(etiketler=[str(d) for d in degerler], degerler=frek, xlabel="kitap sayısı", ylabel="öğrenci sayısı", yadim=1)),
                    verilenler=", ".join(f"{d} kitap: {fr} öğrenci" for d, fr in zip(degerler, frek)) + ".")
    if f == 11:
        aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem"]
        n_ = r.randint(5, 7)
        degerler = [r.randint(5, 40) for _ in range(n_)]
        kontrol(len(set(degerler)) == n_)
        v = max(degerler) - min(degerler)
        return Soru("Çizgi grafikte bir şehrin aylık yağış miktarları (mm) verilmiştir. Bu verilerin açıklığı kaçtır?", v,
                    [max(degerler), v + 5, v - 5 if v > 5 else v + 10, sum(degerler) // n_],
                    [f"Grafikten en büyük değer ${max(degerler)}$, en küçük değer ${min(degerler)}$.", f"Açıklık: ${v}$."], f"${v}$",
                    sekil=("cizgi", dict(xs=aylar[:n_], seriler=[(degerler, "", "-o")], ylabel="yağış (mm)", yadim=5)),
                    verilenler="Değerler: " + ", ".join(f"{a} {d}" for a, d in zip(aylar, degerler)) + ".")
    if f == 12:
        aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
        degerler = [r.randint(10, 90) for _ in range(6)]
        farklar = [degerler[i + 1] - degerler[i] for i in range(5)]
        en = max(range(5), key=lambda i: farklar[i])
        kontrol(farklar[en] > 0 and farklar.count(farklar[en]) == 1)
        v = f"{aylar[en]}–{aylar[en + 1]}"
        secenekler = [f"{aylar[i]}–{aylar[i + 1]}" for i in range(5)]
        return Soru("Çizgi grafikte bir mağazanın aylık satış miktarları verilmiştir. Satışların bir önceki aya göre en çok arttığı dönem hangisidir?",
                    cozum=["Ardışık aylar arasındaki farklar: " + ", ".join(f"{aylar[i]}–{aylar[i + 1]}: ${farklar[i]}$" for i in range(5)) + ".", f"En büyük artış {v} döneminde."],
                    sonuc=v, dogru=v, secenekler=secenekler, bicim=lambda x: x, sirali=False,
                    sekil=("cizgi", dict(xs=aylar, seriler=[(degerler, "", "-o")], ylabel="satış (adet)", yadim=10)),
                    verilenler="Değerler: " + ", ".join(f"{a} {d}" for a, d in zip(aylar, degerler)) + ".")
    if f == 13:
        gruplar = ["A", "B", "C", "D"]
        degerler = [r.randint(2, 20) for _ in range(4)]
        toplam = sum(degerler)
        i = r.randrange(4)
        v = F(degerler[i] * 100, toplam)
        kontrol(v.denominator == 1)
        return Soru(f"Çubuk grafikte bir anketteki dört seçeneğin aldığı oy sayıları verilmiştir. {gruplar[i]} seçeneği toplam oyların yüzde kaçını almıştır?", v,
                    [degerler[i], v + 5, v - 5 if v > 5 else v + 10, F(100, 4)], [f"Toplam oy: ${toplam}$.", f"$\\frac{{{degerler[i]}}}{{{toplam}}} \\cdot 100 = {sayi(v)}$."], f"%{sayi(v)}",
                    bicim=lambda t: "%" + sayi(t), sekil=("cubuk", dict(etiketler=gruplar, degerler=degerler, ylabel="oy", yadim=2)),
                    verilenler="Oylar: " + ", ".join(f"{g} {d}" for g, d in zip(gruplar, degerler)) + ".")
    raise Tekrar()


@K.aile(kod="MAT.10.2.1", sinif=10, unite=U10I, formlar=13, sekil=(0, 1, 2, 3, 4, 5), kazanim="Merkezî eğilim ve yayılım ölçüleri")
def istatistik10(r, f):
    if f in (0, 1):
        sinir = list(range(r.choice([0, 10, 20, 40]), 0, 1))
        bas = r.choice([0, 10, 20, 30, 40])
        gen = r.choice([5, 10, 20])
        k = r.randint(4, 6)
        sinirlar = [bas + gen * i for i in range(k + 1)]
        frek = [r.randint(1, 12) for _ in range(k)]
        if f == 0:
            v = sum(frek)
            soru = "Histogramda bir sınıftaki öğrencilerin bir sınavdan aldıkları puanların dağılımı verilmiştir. Sınıfta kaç öğrenci vardır?"
            coz = ["Sınıftaki öğrenci sayısı, bütün grupların frekansları toplamıdır.", f"${' + '.join(map(str, frek))} = {v}$."]
            cel = [v + 1, v - 1, k, max(frek) * k]
            return Soru(soru, v, cel, coz, f"${v}$", sekil=("histogram", dict(sinirlar=sinirlar, frekanslar=frek, xlabel="puan")),
                        verilenler="Gruplar ve frekanslar: " + ", ".join(f"{sinirlar[i]}–{sinirlar[i + 1]}: {frek[i]}" for i in range(k)) + ".")
        i = r.randrange(k)
        alt = [frek[j] for j in range(k) if sinirlar[j] >= sinirlar[i]]
        v = sum(alt)
        return Soru(f"Histogramda bir sınıftaki öğrencilerin bir sınavdan aldıkları puanların dağılımı verilmiştir. Puanı {sinirlar[i]} ve üzeri olan kaç öğrenci vardır?", v,
                    [sum(frek) - v if sum(frek) - v != v else v + 1, frek[i], v + 1, v - 1], [f"{sinirlar[i]} ve üzerindeki grupların frekansları: ${' + '.join(map(str, alt))} = {v}$."], f"${v}$",
                    sekil=("histogram", dict(sinirlar=sinirlar, frekanslar=frek, xlabel="puan")),
                    verilenler="Gruplar ve frekanslar: " + ", ".join(f"{sinirlar[j]}–{sinirlar[j + 1]}: {frek[j]}" for j in range(k)) + ".")
    if f in (2, 3):
        veri = sorted([r.randint(10, 90) for _ in range(9)])
        Q1, md, Q3 = medyan(veri[:4]), veri[4], medyan(veri[5:])
        if f == 2:
            v, ad = md, "medyanı"
            coz = [f"Kutu grafiğinde kutunun içindeki çizgi medyanı gösterir: ${md}$."]
            cel = [Q1, Q3, F(sum(veri), 9) if F(sum(veri), 9) != md else md + 2, md + 1]
        else:
            v, ad = Q3 - Q1, "çeyrekler açıklığı"
            coz = [f"Kutunun sol ucu $Q_1 = {sayi(Q1)}$, sağ ucu $Q_3 = {sayi(Q3)}$.", f"Çeyrekler açıklığı: ${sayi(Q3)} - {sayi(Q1)} = {sayi(v)}$."]
            cel = [veri[-1] - veri[0], Q3, v + 2, v - 2 if v > 2 else v + 4]
        return Soru(f"Kutu grafiğinde bir sınıfın sınav puanlarının dağılımı verilmiştir (en küçük değer {veri[0]}, en büyük değer {veri[-1]}). Bu verilerin {ad} kaçtır?",
                    v, cel, coz, f"${sayi(v)}$", sekil=("kutu", dict(veri_setleri=[veri], etiketler=["puan"], xlabel="puan")),
                    verilenler=f"En küçük {veri[0]}, $Q_1 = {sayi(Q1)}$, medyan ${md}$, $Q_3 = {sayi(Q3)}$, en büyük {veri[-1]}.")
    if f in (4, 5):
        cins = ["Kız", "Erkek"]
        tercih = r.sample(["Futbol", "Basketbol", "Voleybol", "Yüzme", "Tenis", "Satranç"], 2)
        tablo = [[r.randint(3, 25) for _ in range(2)] for _ in range(2)]
        i, j = r.randrange(2), r.randrange(2)
        if f == 4:
            v = F(tablo[i][j], sum(tablo[i]))
            soru = f"Tabloda bir okuldaki öğrencilerin cinsiyete göre spor tercihleri verilmiştir. Rastgele seçilen bir {cins[i].lower()} öğrencinin {tercih[j]} tercih etmiş olma olasılığı kaçtır?"
            coz = [f"{cins[i]} öğrenci sayısı: ${sum(tablo[i])}$.", f"Bunlardan {tercih[j]} seçenler ${tablo[i][j]}$; olasılık $\\frac{{{tablo[i][j]}}}{{{sum(tablo[i])}}} = {sayi(v)}$."]
            cel = [F(tablo[i][j], sum(map(sum, tablo))), F(tablo[i][j], tablo[0][j] + tablo[1][j]) if F(tablo[i][j], tablo[0][j] + tablo[1][j]) != v else v + F(1, 10), 1 - v if 1 - v != v else F(1, 3), F(1, 2) if v != F(1, 2) else F(1, 4)]
        else:
            v = F(tablo[i][j], tablo[0][j] + tablo[1][j])
            soru = f"Tabloda bir okuldaki öğrencilerin cinsiyete göre spor tercihleri verilmiştir. {tercih[j]} tercih ettiği bilinen bir öğrencinin {cins[i].lower()} olma olasılığı kaçtır?"
            coz = [f"{tercih[j]} tercih edenler: ${tablo[0][j]} + {tablo[1][j]} = {tablo[0][j] + tablo[1][j]}$.", f"Bunlardan {cins[i].lower()} olanlar ${tablo[i][j]}$; olasılık ${sayi(v)}$."]
            cel = [F(tablo[i][j], sum(tablo[i])) if F(tablo[i][j], sum(tablo[i])) != v else v + F(1, 10), F(tablo[i][j], sum(map(sum, tablo))), 1 - v if 1 - v != v else F(1, 3), F(1, 2) if v != F(1, 2) else F(1, 5)]
        return Soru(soru, v, cel, coz, f"${sayi(v)}$", aralik=(0, 1),
                    sekil=("tablo", dict(basliklar=[""] + tercih, satirlar=[[cins[0]] + tablo[0], [cins[1]] + tablo[1]])),
                    verilenler=f"{cins[0]}: {tercih[0]} {tablo[0][0]}, {tercih[1]} {tablo[0][1]}; {cins[1]}: {tercih[0]} {tablo[1][0]}, {tercih[1]} {tablo[1][1]}.")
    if f == 6:
        n1, n2 = r.randint(10, 40), r.randint(10, 40)
        o1, o2 = r.randint(40, 90), r.randint(40, 90)
        ort = F(n1 * o1 + n2 * o2, n1 + n2)
        kontrol(ort.denominator == 1)
        return Soru(f"{n1} kişilik A sınıfının matematik ortalaması {o1}, {n2} kişilik B sınıfının ortalaması {o2}'dir. İki sınıfın birlikte ortalaması kaçtır?".replace(f"{o2}'dir", f"{o2} olarak hesaplanmıştır"),
                    ort, [F(o1 + o2, 2) if F(o1 + o2, 2) != ort else ort + 2, ort + 1, ort - 1, ort + 3], [f"Toplam puan: ${n1} \\cdot {o1} + {n2} \\cdot {o2} = {n1 * o1 + n2 * o2}$.", f"Ortalama: $\\frac{{{n1 * o1 + n2 * o2}}}{{{n1 + n2}}} = {sayi(ort)}$."], f"${sayi(ort)}$")
    if f == 7:
        mrk = r.randint(5, 20)
        sap = r.randint(1, 4)
        veri = [mrk - 2 * sap, mrk - sap, mrk, mrk + sap, mrk + 2 * sap]
        var = F(sum((x - mrk) ** 2 for x in veri), len(veri))
        return Soru(f"${', '.join(map(str, veri))}$ veri grubunun varyansı kaçtır? (Varyans: farkların karelerinin ortalaması)", var,
                    [F(sum((x - mrk) ** 2 for x in veri), len(veri) - 1), var + 1, sap * sap, var * 2],
                    [f"Ortalama ${mrk}$.", f"Farkların kareleri: ${', '.join(str((x - mrk) ** 2) for x in veri)}$; toplam ${sum((x - mrk) ** 2 for x in veri)}$.", f"Varyans: $\\frac{{{sum((x - mrk) ** 2 for x in veri)}}}{{5}} = {sayi(var)}$."], f"${sayi(var)}$")
    if f == 8:
        veri = [r.randint(1, 30) for _ in range(r.randint(6, 9))]
        k = r.randint(2, 6)
        c = r.randint(-5, 10)
        acik = max(veri) - min(veri)
        v = k * acik
        return Soru(f"Açıklığı ${acik}$ olan bir veri grubundaki her veri {k} ile çarpılıp ${c}$ {'eklenirse' if c >= 0 else 'çıkarılırsa'} yeni veri grubunun açıklığı kaç olur?".replace(f"${c}$ çıkarılırsa", f"${abs(c)}$ çıkarılırsa"),
                    v, [k * acik + c if c else v + 1, acik + c if acik + c != v else v + 2, acik, v + k], ["Her veriye sayı eklemek açıklığı değiştirmez; çarpmak açıklığı aynı katına çıkarır.", f"${k} \\cdot {acik} = {v}$."], f"${v}$")
    if f == 9:
        n_ = r.randint(5, 8)
        veri = sorted(r.sample(range(1, 60), n_))
        hedef = r.choice(["ortalamadan büyük", "medyandan büyük"])
        ort = F(sum(veri), n_)
        md = medyan(veri)
        sinir = ort if hedef == "ortalamadan büyük" else md
        v = len([x for x in veri if x > sinir])
        return Soru(f"${', '.join(map(str, veri))}$ veri grubunda {hedef} kaç değer vardır?", v,
                    [v + 1, v - 1 if v > 0 else v + 2, n_ - v if n_ - v != v else v + 3, n_],
                    [f"{'Ortalama' if hedef == 'ortalamadan büyük' else 'Medyan'}: ${sayi(sinir)}$.", f"Bundan büyük değerler: ${', '.join(str(x) for x in veri if x > sinir) or 'yok'}$; ${v}$ tane."], f"${v}$")
    if f == 10:
        a, b = r.randint(10, 30), r.randint(31, 60)
        n_ = r.randint(3, 7)
        v = F(a + b, 2)
        return Soru(f"Küçükten büyüğe sıralanmış {2 * n_} veriden ortadaki ikisi ${a}$ ve ${b}$ olduğuna göre veri grubunun medyanı kaçtır?", v,
                    [a, b, v + 1, F(a + b, 4) if F(a + b, 4) != v else v + 2], ["Çift sayıda veride medyan ortadaki iki değerin ortalamasıdır.", f"$\\frac{{{a} + {b}}}{{2}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 11:
        top = r.randint(5, 9)
        yuzde = r.choice([10, 20, 25, 30, 40, 50])
        ilk = r.randint(5, 30) * 4
        v = F(ilk * (100 + yuzde), 100)
        kontrol(v.denominator == 1)
        return Soru(f"Bir veri grubunun ortalaması {ilk}'dir. Her veri %{yuzde} artırılırsa yeni ortalama kaç olur?".replace(f"{ilk}'dir", f"{ilk} olarak verilmiştir"), v,
                    [ilk + yuzde, v + 10, ilk * yuzde // 10 if ilk * yuzde // 10 != v else v + 4, ilk], ["Her veri aynı oranda artarsa ortalama da aynı oranda artar.", f"${ilk} \\cdot \\frac{{{100 + yuzde}}}{{100}} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 12:
        veri = [r.randint(1, 20) for _ in range(6)]
        x = r.randint(1, 20)
        hedef_md = medyan(veri + [x])
        return Soru(f"${', '.join(map(str, veri))}$ veri grubuna ${x}$ eklendiğinde yeni veri grubunun medyanı kaç olur?", hedef_md,
                    [medyan(veri) if medyan(veri) != hedef_md else hedef_md + 1, hedef_md + 1, hedef_md - 1, F(sum(veri) + x, 7) if F(sum(veri) + x, 7) != hedef_md else hedef_md + 2],
                    [f"Yeni grubu sırala: ${', '.join(map(str, sorted(veri + [x])))}$.", f"7 veri var; ortadaki (4.) değer: ${sayi(hedef_md)}$."], f"${sayi(hedef_md)}$")
    raise Tekrar()


@K.aile(kod="MAT.9.7.1", sinif=9, unite=U9O, formlar=18, sekil=(15, 16, 17), kazanim="Olayların olasılığını gözleme dayalı tahmin edebilme")
def olasilik(r, f):
    if f == 0:
        renk = r.sample(["kırmızı", "mavi", "yeşil", "sarı", "beyaz", "siyah"], 3)
        say = [r.randint(1, 12) for _ in range(3)]
        i = r.randrange(3)
        v = F(say[i], sum(say))
        return Soru(f"Bir torbada {say[0]} {renk[0]}, {say[1]} {renk[1]} ve {say[2]} {renk[2]} bilye vardır. Rastgele çekilen bir bilyenin {renk[i]} olma olasılığı kaçtır?",
                    v, [F(say[i], sum(say) - say[i]) if sum(say) - say[i] and F(say[i], sum(say) - say[i]) != v else v + F(1, 10), F(1, 3) if v != F(1, 3) else F(1, 4), 1 - v if 1 - v != v else F(1, 5), F(say[(i + 1) % 3], sum(say)) if F(say[(i + 1) % 3], sum(say)) != v else v + F(1, 20)],
                    [f"Toplam bilye: ${sum(say)}$.", f"Olasılık: $\\frac{{{say[i]}}}{{{sum(say)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 1:
        tur = r.choice(["toplamının", "farkının (büyükten küçüğün)", "çarpımının"])
        fn = {"toplamının": lambda a, b: a + b, "farkının (büyükten küçüğün)": lambda a, b: abs(a - b), "çarpımının": lambda a, b: a * b}[tur]
        degerler = sorted({fn(a, b) for a in range(1, 7) for b in range(1, 7)})
        k = r.choice(degerler)
        uygun = [(a, b) for a in range(1, 7) for b in range(1, 7) if fn(a, b) == k]
        v = F(len(uygun), 36)
        return Soru(f"İki zar birlikte atıldığında üst yüzeydeki sayıların {tur} {k} olma olasılığı kaçtır?", v,
                    [F(len(uygun), 12) if F(len(uygun), 12) <= 1 else v + F(1, 36), F(1, 6), F(len(uygun) + 1, 36), F(1, 36)],
                    [f"Tüm durumlar $6 \\cdot 6 = 36$.", f"Uygun durumlar: " + ", ".join(f"$({a}, {b})$" for a, b in uygun) + f" — ${len(uygun)}$ durum.", f"Olasılık: ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 2:
        n = r.choice([20, 24, 30, 36, 40, 50, 60])
        a, b = r.sample([2, 3, 4, 5, 6, 7], 2)
        uygun = [x for x in range(1, n + 1) if x % a == 0 or x % b == 0]
        v = F(len(uygun), n)
        return Soru(f"1'den {n}'e kadar numaralandırılmış kartlardan rastgele çekilen birinin {a} veya {b} ile tam bölünebilen bir sayı olma olasılığı kaçtır?".replace(f"{n}'e", f"{n} sayısına"), v,
                    [F(n // a + n // b, n), v + F(1, n), F(n // a, n), F(n // math.lcm(a, b), n) if F(n // math.lcm(a, b), n) != v else v + F(2, n)],
                    [f"{a} ile bölünenler ${n // a}$, {b} ile bölünenler ${n // b}$, ikisiyle birden bölünenler (EKOK ${math.lcm(a, b)}$) ${n // math.lcm(a, b)}$.",
                     f"Uygun durum: ${n // a} + {n // b} - {n // math.lcm(a, b)} = {len(uygun)}$; olasılık ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 3:
        n = r.choice([3, 4, 5, 6])
        k = r.randint(1, n - 1)
        tur = r.choice(["en az", "tam olarak", "en çok"])
        yuz = r.choice(["tura", "yazı"])
        if tur == "en az":
            uygun = sum(math.comb(n, j) for j in range(k, n + 1))
        elif tur == "en çok":
            uygun = sum(math.comb(n, j) for j in range(0, k + 1))
        else:
            uygun = math.comb(n, k)
        v = F(uygun, 2 ** n)
        return Soru(f"Bir madeni para {n} kez atılıyor. {tur.capitalize()} {k} kez {yuz} gelme olasılığı kaçtır?", v,
                    [F(math.comb(n, k), 2 ** n), F(k, n), 1 - v, F(1, 2)],
                    [f"Tüm durumlar $2^{{{n}}} = {2 ** n}$.", f"Uygun durum sayısı (kombinasyonlarla) ${uygun}$; olasılık $\\frac{{{uygun}}}{{{2 ** n}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 4:
        kosullar = {"asal": [2, 3, 5], "çift": [2, 4, 6], "3'ten büyük": [4, 5, 6], "tek": [1, 3, 5], "6'nın böleni": [1, 2, 3, 6],
                    "5'ten küçük": [1, 2, 3, 4], "2'den büyük": [3, 4, 5, 6], "3'ün katı": [3, 6], "4'ten küçük": [1, 2, 3]}
        hedef = r.choice(list(kosullar))
        uygun = kosullar[hedef]
        zar = r.choice(["Hilesiz bir zar", "Düzgün bir zar", "Altı yüzlü bir zar"])
        if r.random() < 0.5:
            v = F(len(uygun), 6)
            return Soru(f"{zar} atıldığında üst yüze gelen sayının {hedef} olma olasılığı kaçtır?", v,
                        [F(len(uygun) - 1, 6), F(len(uygun) + 1, 6), F(1, 6), F(len(uygun), 12)], [f"Uygun durumlar: ${', '.join(map(str, uygun))}$.", f"Olasılık: $\\frac{{{len(uygun)}}}{{6}} = {sayi(v)}$."],
                        f"${sayi(v)}$", aralik=(0, 1))
        v = F(len(uygun) ** 2, 36)
        return Soru(f"{zar.replace('bir zar', 'iki zar').replace('Altı yüzlü iki zar', 'Altı yüzlü iki zar')} atıldığında her iki zarın da {hedef} sayı gelme olasılığı kaçtır?", v,
                    [F(len(uygun), 6), F(2 * len(uygun), 36), v + F(1, 36), v - F(1, 36)], [f"Bir zar için olasılık $\\frac{{{len(uygun)}}}{{6}}$; zarlar bağımsızdır.", f"$\\left(\\frac{{{len(uygun)}}}{{6}}\\right)^{{2}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 5:
        p = F(r.randint(1, 9), 10)
        v = 1 - p
        olay = r.choice(["yağmur yağma", "otobüsün gecikme", "takımın kazanma", "ürünün kusurlu olma", "sınavı geçme"])
        return Soru(f"Bir olayın, örneğin {olay} olasılığı ${sayi(p)}$ ise bu olayın gerçekleşmeme olasılığı kaçtır?", v,
                    [p, F(1, 2) if v != F(1, 2) else F(1, 4), v + F(1, 10) if v + F(1, 10) < 1 else v - F(1, 20), 1 + p], ["Bir olayın tümleyeninin olasılığı $1 - P(A)$.", f"$1 - {sayi(p)} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 6:
        deneme = r.choice([50, 100, 200, 400, 500])
        gozlem = r.randint(5, deneme - 5)
        v = F(gozlem, deneme)
        return Soru(f"Bir oyuncu bir hedefe {deneme} atış yapıyor ve {gozlem} atışı isabet ediyor. Bu verilere göre oyuncunun bir atışta isabet etme olasılığının deneysel tahmini kaçtır?", v,
                    [F(deneme - gozlem, deneme), F(gozlem, deneme - gozlem) if F(gozlem, deneme - gozlem) != v else v + F(1, deneme), F(1, 2) if v != F(1, 2) else F(1, 3), v + F(1, 10)],
                    ["Deneysel olasılık = olayın gerçekleşme sayısı ÷ deneme sayısı.", f"$\\frac{{{gozlem}}}{{{deneme}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 7:
        olas = F(r.randint(1, 9), 20)
        deneme = r.choice([100, 200, 400, 500, 1000])
        v = olas * deneme
        kontrol(v.denominator == 1)
        return Soru(f"Bir çarkta kırmızı bölgeye gelme olasılığı ${sayi(olas)}$'dir. Çark {deneme} kez çevrilirse kırmızı bölgeye yaklaşık kaç kez gelmesi beklenir?".replace(f"${sayi(olas)}$'dir", f"${sayi(olas)}$ olarak verilmiştir"),
                    v, [deneme - v, v + 10, v // 2 if v % 2 == 0 and v // 2 != v else v + 20, v * 2], ["Beklenen sayı = olasılık × deneme sayısı.", f"${sayi(olas)} \\cdot {deneme} = {sayi(v)}$."], f"${sayi(v)}$")
    if f == 8:
        n = r.randint(4, 8)
        a, b = isim(r, 2)
        v = F(2, n)
        return Soru(f"Aralarında {a} ve {b} adlı iki öğrencinin de bulunduğu {n} kişilik bir gruptan bir başkan rastgele seçilecektir. Başkanın {a} veya {b} olma olasılığı kaçtır?", v,
                    [F(1, n), F(2, n - 1), F(1, 2) if v != F(1, 2) else F(1, 3), F(1, n * (n - 1)) if F(1, n * (n - 1)) != v else F(3, n)],
                    [f"Toplam {n} eşit olasılıklı durum; uygun durum 2.", f"Olasılık: $\\frac{{2}}{{{n}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 9:
        say = [r.randint(2, 8), r.randint(2, 8)]
        v = F(say[0], sum(say)) * F(say[0] - 1, sum(say) - 1)
        return Soru(f"Bir torbada {say[0]} kırmızı ve {say[1]} mavi top vardır. Torbadan geri atılmadan art arda iki top çekiliyor. İkisinin de kırmızı olma olasılığı kaçtır?", v,
                    [F(say[0], sum(say)) ** 2, F(say[0], sum(say)), v + F(1, 10), F(say[0] * say[1], sum(say) * (sum(say) - 1))],
                    [f"İlk top kırmızı: $\\frac{{{say[0]}}}{{{sum(say)}}}$; ikinci top kırmızı (geri atılmadan): $\\frac{{{say[0] - 1}}}{{{sum(say) - 1}}}$.",
                     f"$\\frac{{{say[0]}}}{{{sum(say)}}} \\cdot \\frac{{{say[0] - 1}}}{{{sum(say) - 1}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 10:
        say = [r.randint(2, 8), r.randint(2, 8)]
        v = F(say[0], sum(say)) * F(say[0], sum(say))
        return Soru(f"Bir torbada {say[0]} beyaz ve {say[1]} siyah top vardır. Çekilen top torbaya geri atılarak iki çekiliş yapılıyor. İki çekilişte de beyaz top gelme olasılığı kaçtır?", v,
                    [F(say[0], sum(say)) * F(say[0] - 1, sum(say) - 1), F(say[0], sum(say)), v + F(1, 10), F(2 * say[0], sum(say) ** 2)],
                    ["Geri atıldığı için çekilişler bağımsızdır.", f"$\\left(\\frac{{{say[0]}}}{{{sum(say)}}}\\right)^{{2}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 11:
        harfler = r.choice(KELIMELER)
        h = r.choice(sorted(set(harfler)))
        v = F(harfler.count(h), len(harfler))
        return Soru(f"\"{harfler}\" kelimesinin harfleri ayrı ayrı kartlara yazılıp bir torbaya atılıyor. Rastgele çekilen bir kartta {h} harfi yazma olasılığı kaçtır?", v,
                    [F(1, len(set(harfler))) if F(1, len(set(harfler))) != v else v + F(1, len(harfler)), F(1, len(harfler)) if v != F(1, len(harfler)) else F(2, len(harfler)), v + F(1, len(harfler)), 1 - v],
                    [f"Toplam {len(harfler)} kart; {h} harfi {harfler.count(h)} kez geçiyor.", f"Olasılık: ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 12:
        pA = F(r.randint(1, 8), 10)
        pB = F(r.randint(1, 8), 10)
        pAB = F(r.randint(0, min(int(pA * 10), int(pB * 10)) - 1 if min(int(pA * 10), int(pB * 10)) > 0 else 0), 10)
        v = pA + pB - pAB
        kontrol(v <= 1)
        return Soru(f"$P(A) = {sayi(pA)}$, $P(B) = {sayi(pB)}$ ve $P(A \\cap B) = {sayi(pAB)}$ olduğuna göre $P(A \\cup B)$ kaçtır?", v,
                    [pA + pB if pA + pB != v else v + F(1, 10), pA * pB, v - F(1, 10), 1 - v if 1 - v != v else F(1, 2)], ["$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.", f"${sayi(pA)} + {sayi(pB)} - {sayi(pAB)} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 13:
        n = r.randint(3, 8)
        cerceve = r.choice(["kişi rastgele bir sıraya diziliyor", "farklı kitap rastgele bir rafa diziliyor", "koşucu yarışı rastgele sıralarla bitiriyor", "öğrenci rastgele sıralarla sahneye çıkıyor"])
        v = F(1, math.factorial(n))
        return Soru(f"{n} {cerceve}. Önceden belirlenmiş belirli bir sıralamanın oluşma olasılığı kaçtır?", v,
                    [F(1, n), F(1, 2 ** n), F(n, math.factorial(n)), F(2, math.factorial(n))], [f"Tüm sıralamalar ${n}! = {math.factorial(n)}$.", f"Uygun sıralama 1; olasılık ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 14:
        a = r.randint(2, 6)
        n = r.randint(a + 3, 12)
        v = F(n - a, n)
        return Soru(f"Bir sınıftaki {n} öğrenciden {a} tanesi gözlüklüdür. Rastgele seçilen bir öğrencinin gözlüksüz olma olasılığı kaçtır?", v,
                    [F(a, n), F(n - a, a) if F(n - a, a) != v else v + F(1, n), v - F(1, n), F(1, 2) if v != F(1, 2) else F(1, 3)], [f"Gözlüksüz öğrenci: ${n} - {a} = {n - a}$.", f"Olasılık: $\\frac{{{n - a}}}{{{n}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    # şekilli
    if f == 15:
        n = r.choice([6, 8, 10, 12])
        sayilar = r.sample(range(1, 20), n)
        hedef = r.choice(["çift", "tek", "asal", "5'ten büyük"])
        test = {"çift": lambda x: x % 2 == 0, "tek": lambda x: x % 2 == 1, "asal": lambda x: x > 1 and all(x % d for d in range(2, int(x ** 0.5) + 1)), "5'ten büyük": lambda x: x > 5}[hedef]
        uygun = [x for x in sayilar if test(x)]
        kontrol(0 < len(uygun) < n)
        v = F(len(uygun), n)
        return Soru(f"Şekildeki eşit bölmelere ayrılmış çark çevriliyor. Okun {hedef} bir sayı gösteren bölmede durma olasılığı kaçtır?", v,
                    [F(n - len(uygun), n), F(len(uygun), n - len(uygun)) if F(len(uygun), n - len(uygun)) != v else v + F(1, n), v + F(1, n) if v + F(1, n) < 1 else v - F(1, n), F(1, 2) if v != F(1, 2) else F(1, 3)],
                    [f"Çarkta {n} eşit bölme var: ${', '.join(map(str, sayilar))}$.", f"{hedef.capitalize()} olanlar: ${', '.join(map(str, uygun))}$; olasılık $\\frac{{{len(uygun)}}}{{{n}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1),
                    sekil=("pasta", dict(etiketler=[str(x) for x in sayilar], degerler=[1] * n, yuzde=False)), verilenler=f"Bölmeler: {', '.join(map(str, sayilar))}.")
    if f == 16:
        sonuclar = r.sample(["1", "2", "3", "4", "5", "6"], 6)
        frek = [r.randint(5, 40) for _ in range(6)]
        i = r.randrange(6)
        v = F(frek[i], sum(frek))
        return Soru(f"Tabloda bir zarın {sum(frek)} kez atılmasıyla elde edilen sonuçlar verilmiştir. Bu deneye göre {sonuclar[i]} gelme olasılığının deneysel tahmini kaçtır?", v,
                    [F(1, 6) if v != F(1, 6) else F(1, 5), F(frek[i], sum(frek) - frek[i]), v + F(1, 20), F(sum(frek) - frek[i], sum(frek))],
                    [f"{sonuclar[i]} sonucu {frek[i]} kez gelmiş; toplam atış {sum(frek)}.", f"Deneysel olasılık: $\\frac{{{frek[i]}}}{{{sum(frek)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1),
                    sekil=("tablo", dict(basliklar=["Sonuç"] + sonuclar, satirlar=[["Frekans"] + frek])), verilenler="Frekanslar: " + ", ".join(f"{s}: {fr}" for s, fr in zip(sonuclar, frek)) + ".")
    if f == 17:
        renk = ["kırmızı", "mavi", "yeşil", "sarı"]
        say = [r.randint(2, 15) for _ in range(4)]
        i, j = r.sample(range(4), 2)
        v = F(say[i] + say[j], sum(say))
        return Soru(f"Çubuk grafikte bir torbadaki bilyelerin renklerine göre sayıları verilmiştir. Rastgele çekilen bir bilyenin {renk[i]} veya {renk[j]} olma olasılığı kaçtır?", v,
                    [F(say[i], sum(say)), F(say[i] * say[j], sum(say) ** 2), 1 - v if 1 - v != v else F(1, 3), v + F(1, sum(say))],
                    [f"Toplam bilye: ${sum(say)}$.", f"{renk[i].capitalize()} ve {renk[j]} toplam ${say[i] + say[j]}$; olasılık ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1),
                    sekil=("cubuk", dict(etiketler=renk, degerler=say, ylabel="bilye sayısı", renkler=["#c0392b", "#1f4e9a", "#27ae60", "#f1c40f"], yadim=1)),
                    verilenler=", ".join(f"{r_}: {s}" for r_, s in zip(renk, say)) + ".")
    raise Tekrar()


def _basamak_adimlari(rakam, bas, son, v):
    """Rakamları farklı `bas` basamaklı sayılarda durum ayrımlı sayma; son: birler basamağına gelebilen rakamlar (None: koşul yok)."""
    m, sifir = len(rakam), 0 in rakam
    carp = lambda ilk, n_, k: " \\cdot ".join(str(x) for x in ([ilk] if ilk is not None else []) + [n_ - i for i in range(k)])
    if son is None:
        if not sifir:
            return [f"Kümede ${m}$ rakam var ve hepsi başa gelebilir; her basamakta seçenek bir azalır.", f"${carp(None, m, bas)} = {v}$."]
        return [f"Kümede ${m}$ rakam var; başa $0$ gelemeyeceği için ilk basamakta ${m - 1}$ seçenek vardır.",
                f"Kalan basamaklara, kullanılmayan ${m - 1}$ rakam sırayla yerleşir: ${carp(m - 1, m - 1, bas - 1)} = {v}$."]
    diger = [x for x in son if x != 0]
    a = math.perm(m - 1, bas - 1) if 0 in son else 0
    ilk = m - 2 if sifir else m - 1
    b = len(diger) * ilk * math.perm(m - 2, bas - 2)
    assert a + b == v, (rakam, bas, son, v)
    ad = [f"Birler basamağına yalnızca ${', '.join(map(str, son))}$ gelebilir."]
    if a:
        ad.append(f"Birler basamağı $0$ ise kalan basamaklar ${carp(None, m - 1, bas - 1)} = {a}$ şekilde dolar.")
    if diger:
        ad.append(f"Birler basamağı ${', '.join(map(str, diger))}$ {'rakamlarından biri' if len(diger) > 1 else ''} ise".replace("  ", " ")
                  + (" (başa $0$ gelemez)" if sifir else "") + f": ${len(diger)} \\cdot {carp(ilk, m - 2, bas - 2)} = {b}$.")
    if a and diger:
        ad.append(f"Toplam: ${a} + {b} = {v}$.")
    return ad


@K.aile(kod="MAT.10.5.1", sinif=10, unite=U10S, formlar=17,
        kazanim="Sayma stratejileriyle problem çözme: toplama–çarpma yolu, permütasyon, kombinasyon")
def permutasyon(r, f):
    n = r.randint(4, 8)
    if f == 0:
        v = 2 * math.factorial(n - 1)
        a, b = isim(r, 2)
        return Soru(f"Aralarında {a} ve {b} adlı iki öğrencinin de bulunduğu {n} kişi bir sıraya dizilecektir. {a} ile {b} yan yana olmak koşuluyla kaç farklı sıralama yapılabilir?",
                    v, [math.factorial(n - 1), math.factorial(n), v // 2 * 3, math.factorial(n) - v], [f"{a} ve {b}'yi tek kişi gibi düşün: ${n - 1}$ birim, ${n - 1}!$ sıralama.".replace(f"{b}'yi", f"{b} ikilisini"), f"İkili kendi arasında $2!$ şekilde: $2 \\cdot {n - 1}! = {v}$."], f"${v}$")
    if f == 1:
        k = r.choice(KELIMELER)
        v, c = tekrarli_perm(k)
        kontrol(any(s > 1 for s in c.values()))
        return Soru(f"\"{k}\" kelimesinin harfleri kullanılarak anlamlı ya da anlamsız kaç farklı {len(k)} harfli kelime yazılabilir?", v,
                    [math.factorial(len(k)), v * 2, v // 2 if v % 2 == 0 and v // 2 != v else v + 1, v + len(k)],
                    [f"Harf sayısı {len(k)}; tekrar edenler: " + ", ".join(f"{h} ({s} kez)" for h, s in c.items() if s > 1) + ".", f"Tekrarlı permütasyon: $\\frac{{{len(k)}!}}{{{' \\cdot '.join(f'{s}!' for s in c.values() if s > 1)}}} = {v}$."], f"${v}$")
    if f == 2:
        rakam = sorted(r.sample(range(0, 10), r.randint(4, 6)))
        bas = r.choice([3, 3, 4]) if len(rakam) >= 4 else 3
        tur = r.choice(["çift", "tek", "5 ile bölünebilen", "rakamları farklı"])
        sayilar = [p for p in itertools.permutations(rakam, bas) if p[0] != 0]
        if tur == "çift":
            sayilar = [p for p in sayilar if p[-1] % 2 == 0]
        elif tur == "tek":
            sayilar = [p for p in sayilar if p[-1] % 2 == 1]
        elif tur == "5 ile bölünebilen":
            sayilar = [p for p in sayilar if p[-1] in (0, 5)]
        v = len(sayilar)
        kontrol(v > 0)
        return Soru(f"${kume(rakam)}$ kümesinin elemanları kullanılarak rakamları birbirinden farklı {'üç' if bas == 3 else 'dört'} basamaklı kaç tane {tur + ' ' if tur != 'rakamları farklı' else ''}sayı yazılabilir?",
                    v, [len(rakam) ** bas, math.perm(len(rakam), bas), v + 6, v - 2 if v > 2 else v + 4],
                    _basamak_adimlari(rakam, bas, None if tur == "rakamları farklı" else {"çift": [x for x in rakam if x % 2 == 0], "tek": [x for x in rakam if x % 2], "5 ile bölünebilen": [x for x in rakam if x in (0, 5)]}[tur], v), f"${v}$")
    if f == 3:
        n = r.randint(4, 12)
        k = r.randint(2, 4)
        v = math.perm(n + 2, k)
        gorevler = ["başkan, başkan yardımcısı", "başkan, başkan yardımcısı ve sekreter", "başkan, başkan yardımcısı, sekreter ve sayman"][k - 2]
        return Soru(f"{n + 2} kişilik bir kulüpten {gorevler} seçilecektir. Bir kişi birden fazla göreve seçilemediğine göre kaç farklı seçim yapılabilir?", v,
                    [math.comb(n + 2, k), (n + 2) ** k, v // 2, v + n], [f"Görevler farklı olduğundan sıralama önemlidir: $P({n + 2}, {k})$.", f"$P({n + 2}, {k}) = {v}$."], f"${v}$")
    if f == 4:
        n2 = r.randint(4, 10)
        cer = r.choice(["kişi yuvarlak bir masa etrafına", "öğrenci halka şeklinde bir dans çemberine", "farklı fidan dairesel bir havuzun çevresine", "farklı sandalye yuvarlak bir sahnenin çevresine"])
        v = math.factorial(n2 - 1)
        return Soru(f"{n2} {cer} kaç farklı şekilde yerleştirilebilir? (Dönmeyle elde edilen düzenler aynı sayılır.)", v,
                    [math.factorial(n2), v // 2 if v % 2 == 0 else v + 1, n2 * (n2 - 1), v * 2], ["Dairesel sıralamada bir eleman sabitlenir: $(n - 1)!$.", f"$({n2} - 1)! = {v}$."], f"${v}$")
    if f == 5:
        n2 = r.randint(4, 9)
        cer = r.choice(["kişi bir sıraya", "öğrenci fotoğraf çekimi için yan yana", "farklı kitap bir rafa", "farklı araba yan yana park yerlerine"])
        v = math.factorial(n2) - 2 * math.factorial(n2 - 1)
        return Soru(f"{n2} {cer} dizilecektir. Belirli iki tanesi yan yana olmamak koşuluyla kaç farklı dizilim yapılabilir?", v,
                    [math.factorial(n2), 2 * math.factorial(n2 - 1), v + math.factorial(n2 - 1), math.factorial(n2 - 1)],
                    [f"Tüm dizilimler ${n2}! = {math.factorial(n2)}$; ikisinin yan yana olduğu dizilimler $2 \\cdot {n2 - 1}! = {2 * math.factorial(n2 - 1)}$.", f"${math.factorial(n2)} - {2 * math.factorial(n2 - 1)} = {v}$."], f"${v}$")
    if f == 6:
        a, b, c = r.randint(2, 6), r.randint(2, 6), r.randint(1, 5)
        tur = r.choice(["çarpma", "toplama"])
        v = a * b * c if tur == "çarpma" else a + b + c
        if tur == "çarpma":
            return Soru(f"Bir lokantada {a} çeşit çorba, {b} çeşit ana yemek ve {c} çeşit tatlı vardır. Birer çorba, ana yemek ve tatlıdan oluşan kaç farklı menü hazırlanabilir?", v,
                        [a + b + c, a * b + c, v + a, a * b], ["Seçimler birlikte yapıldığından çarpma ilkesi uygulanır.", f"${a} \\cdot {b} \\cdot {c} = {v}$."], f"${v}$")
        return Soru(f"Bir öğrenci okuldan eve {a} farklı otobüs, {b} farklı minibüs veya {c} farklı dolmuş hattından birini kullanarak gidebilir. Kaç farklı şekilde gidebilir?", v,
                    [a * b * c, v + 1, a * b + c, v - 1], ["Seçeneklerden yalnızca biri kullanıldığından toplama ilkesi uygulanır.", f"${a} + {b} + {c} = {v}$."], f"${v}$")
    if f == 7:
        a, b, c = r.randint(2, 5), r.randint(2, 5), r.randint(2, 5)
        v = a * b + b * c if r.random() < 0 else a * b * c
        return Soru(f"A şehrinden B şehrine {a}, B'den C'ye {b}, C'den D'ye {c} farklı yol vardır. A'dan D'ye B ve C üzerinden kaç farklı yoldan gidilebilir?", v,
                    [a + b + c, a * b + c, v * 2, a * c], ["Ardışık seçimler: çarpma ilkesi.", f"${a} \\cdot {b} \\cdot {c} = {v}$."], f"${v}$")
    if f == 8:
        a, b = r.randint(2, 5), r.randint(2, 5)
        d1, d2 = r.sample(["matematik", "fizik", "kimya", "biyoloji", "tarih", "edebiyat"], 2)
        v = math.factorial(a) * math.factorial(b) * 2
        return Soru(f"{a} farklı {d1} ve {b} farklı {d2} kitabı bir rafa dizilecektir. Aynı derse ait kitaplar yan yana olmak koşuluyla kaç farklı dizilim yapılabilir?", v,
                    [math.factorial(a + b), math.factorial(a) * math.factorial(b), v * 2, v // 2 * 3],
                    ["İki grup kendi aralarında $2!$ şekilde dizilir.", f"Grup içleri: ${a}! \\cdot {b}!$; toplam $2! \\cdot {a}! \\cdot {b}! = {v}$."], f"${v}$")
    if f == 9:
        n2 = r.randint(3, 8)
        cer = r.choice(["farklı kitap bir rafa", "kişi bir sıraya", "farklı bayrak bir direk dizisine", "koşucu kulvarlara"])
        v = math.factorial(n2)
        return Soru(f"{n2} {cer} kaç farklı şekilde dizilebilir?", v, [n2 * n2, v // n2, v * 2, 2 ** n2],
                    [f"$n$ farklı nesnenin sıralaması $n!$.", f"${n2}! = {v}$."], f"${v}$", zorluk=1)
    if f == 10:
        k = r.choice(KELIMELER)
        kontrol(k[0] != k[-1])
        bas_h = k[0]
        kalan = k[1:]
        v, _ = tekrarli_perm(kalan)
        return Soru(f"\"{k}\" kelimesinin harfleriyle yazılabilecek {len(k)} harfli kelimelerden kaç tanesi {bas_h} harfiyle başlar?", v,
                    [tekrarli_perm(k)[0], math.factorial(len(k) - 1), v * 2, v + 1],
                    [f"İlk harf {bas_h} olarak sabitlenir; kalan harfler \"{kalan}\".", f"Kalanların tekrarlı permütasyonu: ${v}$."], f"${v}$")
    if f == 11:
        rakam = sorted(r.sample(range(1, 10), r.randint(3, 5)))
        bas = r.randint(2, 3)
        v = len(rakam) ** bas
        return Soru(f"${kume(rakam)}$ kümesinin elemanları kullanılarak (rakamlar tekrar edebilir) {'iki' if bas == 2 else 'üç'} basamaklı kaç sayı yazılabilir?", v,
                    [math.perm(len(rakam), bas), v - len(rakam), bas * len(rakam), v + 1], [f"Her basamak için {len(rakam)} seçenek var.", f"${len(rakam)}^{{{bas}}} = {v}$."], f"${v}$")
    if f == 12:
        n2 = r.randint(4, 9)
        a, b = isim(r, 2)
        v = math.factorial(n2) // 2
        return Soru(f"{a} ve {b} de aralarında olmak üzere {n2} kişi bir sıraya diziliyor. {a}, {b}'nin solunda (yan yana olması gerekmeden) olacak şekilde kaç farklı sıralama vardır?".replace(f"{b}'nin", f"{b} adlı kişinin"), v,
                    [math.factorial(n2), math.factorial(n2 - 1), v // 2, 2 * math.factorial(n2 - 1)], [f"Tüm sıralamalar ${n2}!$; simetri gereği yarısında {a} solda yer alır.", f"$\\frac{{{n2}!}}{{2}} = {v}$."], f"${v}$")
    if f == 13:
        n2 = r.randint(4, 10)
        nesne = r.choice(["boncuk bir kolyeye", "anahtar bir anahtarlık halkasına", "çiçek bir çelenge"])
        v = math.factorial(n2 - 1) // 2
        return Soru(f"{n2} farklı {nesne} (ters çevrilebilir) kaç farklı şekilde dizilebilir?", v,
                    [math.factorial(n2 - 1), math.factorial(n2), v * 3, math.factorial(n2) // 2], ["Dairesel sıralama $(n-1)!$; ters çevrilebildiğinden 2'ye bölünür.", f"$\\frac{{{n2 - 1}!}}{{2}} = {v}$."], f"${v}$")
    if f == 14:
        n2 = r.randint(3, 6)
        k = r.randint(2, 4)
        a, b = r.choice([("mektup", "posta kutusuna"), ("top", "kovaya"), ("öğrenci", "kulübe"), ("paket", "kargo aracına")])
        v = k ** n2
        return Soru(f"{n2} farklı {a} {k} farklı {b} kaç farklı şekilde dağıtılabilir? (Birine birden fazla {a} düşebilir.)", v,
                    [n2 ** k, n2 * k, v - 1, v + k], [f"Her {a} için {k} seçenek vardır.", f"${k}^{{{n2}}} = {v}$."], f"${v}$")
    if f == 15:
        e = r.randint(2, 5)
        k_ = e + r.choice([-1, 0, 1])
        kontrol(k_ >= 2)
        g1, g2 = r.choice([("erkek", "kız"), ("kırmızı top", "mavi top"), ("matematik kitabı", "fizik kitabı"), ("beyaz taş", "siyah taş")])
        v = (2 if e == k_ else 1) * math.factorial(e) * math.factorial(k_)
        return Soru(f"Birbirinden farklı {e} {g1} ve {k_} {g2}, aynı türden olanlar yan yana gelmeyecek şekilde (dönüşümlü) bir sıraya kaç farklı biçimde dizilebilir?", v,
                    [math.factorial(e + k_), math.factorial(e) * math.factorial(k_) * (1 if e == k_ else 2), v + 1, v * 3],
                    [("Sayılar eşit olduğundan sıra iki türden biriyle başlayabilir: 2 durum." if e == k_ else "Sayısı fazla olan tür başta ve sonda olmak zorundadır: 1 durum."),
                     f"Her durumda ${e}! \\cdot {k_}!$ dizilim; toplam ${v}$."], f"${v}$")
    if f == 16:
        n2 = r.randint(4, 15)
        k = r.choice([2, 3])
        v = math.perm(n2, k)
        dereceler = "birinci ve ikinci" if k == 2 else "birinci, ikinci ve üçüncü"
        return Soru(f"Bir yarışmada {n2} finalist arasından {dereceler} kaç farklı şekilde belirlenebilir?", v,
                    [math.comb(n2, k), n2 ** k, v + n2, k * n2], ["Sıralama önemli olduğundan permütasyon kullanılır.", f"$P({n2}, {k}) = {v}$."], f"${v}$", zorluk=1)
    raise Tekrar()


@K.aile(kod="MAT.10.5.1", sinif=10, unite=U10S, formlar=16,
        kazanim="Sayma stratejileriyle problem çözme: toplama–çarpma yolu, permütasyon, kombinasyon")
def kombinasyon(r, f):
    n = r.randint(5, 12)
    k = r.randint(2, min(5, n - 1))
    if f == 0:
        v = math.comb(n, k)
        return Soru(f"{n} kişilik bir sınıftan {k} kişilik bir temsilci grubu kaç farklı şekilde seçilebilir?", v,
                    [math.perm(n, k), n * k, v + n, math.comb(n, k + 1) if math.comb(n, k + 1) != v else v - 1], ["Grup içinde sıra önemli değil: kombinasyon.", f"$C({n}, {k}) = {v}$."], f"${v}$")
    if f == 1:
        e, kz = r.randint(3, 8), r.randint(3, 8)
        a, b = r.randint(1, 3), r.randint(1, 3)
        kontrol(a <= e and b <= kz)
        v = math.comb(e, a) * math.comb(kz, b)
        return Soru(f"{e} erkek ve {kz} kız arasından {a} erkek ve {b} kızdan oluşan bir ekip kaç farklı şekilde seçilebilir?", v,
                    [math.comb(e + kz, a + b), math.comb(e, a) + math.comb(kz, b), v * 2, math.perm(e, a) * math.perm(kz, b) if math.perm(e, a) * math.perm(kz, b) != v else v + 1],
                    [f"Erkekler: $C({e}, {a}) = {math.comb(e, a)}$, kızlar: $C({kz}, {b}) = {math.comb(kz, b)}$.", f"Çarpma ilkesi: ${v}$."], f"${v}$")
    if f == 2:
        n = r.randint(5, 14)
        sekil_ = r.choice([("üçgen", 3), ("dörtgen", 4), ("doğru", 2)])
        v = math.comb(n, sekil_[1])
        return Soru(f"Düzlemde herhangi üçü doğrusal olmayan {n} nokta veriliyor. Bu noktalardan seçilen köşelerle kaç farklı {sekil_[0]} {'çizilebilir' if sekil_[0] != 'doğru' else 'belirtilir'}?", v,
                    [math.comb(n, sekil_[1] - 1) if sekil_[1] > 2 else n, math.perm(n, sekil_[1]), v + n, n * sekil_[1]], [f"Her {sekil_[1]} nokta bir {sekil_[0]} belirtir.", f"$C({n}, {sekil_[1]}) = {v}$."], f"${v}$")
    if f == 3:
        n = r.randint(4, 24)
        v = n * (n - 3) // 2
        return Soru(f"{n} kenarlı bir çokgenin kaç köşegeni vardır?", v, [math.comb(n, 2), v + n, n * (n - 1), v - 1], ["Köşeler arasındaki doğru parçaları $C(n, 2)$; bunlardan $n$ tanesi kenardır.", f"$C({n}, 2) - {n} = {v}$."], f"${v}$")
    if f == 4:
        e, kz = r.randint(3, 7), r.randint(2, 6)
        k3 = 3
        v = math.comb(e + kz, k3) - math.comb(e, k3)
        return Soru(f"{e} erkek ve {kz} kız arasından en az bir kız içeren 3 kişilik kaç farklı grup oluşturulabilir?", v,
                    [math.comb(e + kz, 3), math.comb(kz, 1) * math.comb(e + kz - 1, 2), v + math.comb(e, 3), kz * math.comb(e, 2)],
                    [f"Tüm gruplar: $C({e + kz}, 3) = {math.comb(e + kz, 3)}$; hiç kız olmayan (hepsi erkek) gruplar: $C({e}, 3) = {math.comb(e, 3)}$.", f"Fark: ${v}$."], f"${v}$")
    if f == 5:
        n = r.randint(4, 25)
        v = n
        return Soru(f"$C(n, 2) = {math.comb(n, 2)}$ olduğuna göre $n$ kaçtır?", n, [n + 1, n - 1, math.comb(n, 2) // 2, n + 2],
                    ["$C(n, 2) = \\frac{n(n - 1)}{2}$.", f"$\\frac{{n(n - 1)}}{{2}} = {math.comb(n, 2)} \\Rightarrow n(n - 1) = {n * (n - 1)} \\Rightarrow n = {n}$."], f"$n = {n}$")
    if f == 6:
        n = r.randint(4, 20)
        cer = r.choice([("Bir turnuvada {n} takım vardır ve her takım diğer her takımla bir kez maç yapacaktır. Toplam kaç maç yapılır?", "maç"),
                        ("Bir toplantıdaki {n} kişinin her biri diğerleriyle birer kez tokalaşıyor. Toplam kaç tokalaşma olur?", "tokalaşma")])
        v = math.comb(n, 2)
        return Soru(cer[0].format(n=n), v, [n * (n - 1), n * n // 2, v + n, v - 1], [f"Her {cer[1]} iki kişinin (takımın) bir seçimidir: $C(n, 2)$.", f"$C({n}, 2) = {v}$."], f"${v}$")
    if f == 7:
        m_, n2 = r.randint(3, 7), r.randint(3, 7)
        v = math.comb(m_, 2) * math.comb(n2, 2)
        return Soru(f"Birbirine paralel {m_} doğru, bunları kesen ve birbirine paralel başka {n2} doğru ile kesiliyor. Kaç tane paralelkenar oluşur?", v,
                    [m_ * n2, math.comb(m_ + n2, 4), v + m_ * n2, math.comb(m_, 2) + math.comb(n2, 2)], ["Her paralelkenar, iki gruptan ikişer doğru seçilerek oluşur.", f"$C({m_}, 2) \\cdot C({n2}, 2) = {math.comb(m_, 2)} \\cdot {math.comb(n2, 2)} = {v}$."], f"${v}$")
    if f == 8:
        a, b = r.randint(2, 6), r.randint(2, 6)
        v = math.comb(a + b, a)
        return Soru(f"Bir ızgarada yalnızca sağa ve yukarı hareket ederek {a} birim sağa ve {b} birim yukarı gitmek kaç farklı yolla mümkündür?", v,
                    [a * b, math.factorial(a + b), v + 1, 2 ** (a + b)], [f"Toplam {a + b} adımdan {a} tanesinin sağ olacağını seçmek yeterlidir.", f"$C({a + b}, {a}) = {v}$."], f"${v}$")
    if f == 9:
        k2 = r.randint(1, n - 1)
        v = math.comb(n, k2) + math.comb(n, k2 + 1) if k2 + 1 <= n else None
        kontrol(v is not None)
        return Soru(f"$C({n}, {k2}) + C({n}, {k2 + 1})$ işleminin sonucu aşağıdakilerden hangisine eşittir?",
                    cozum=["Pascal özdeşliği: $C(n, r) + C(n, r + 1) = C(n + 1, r + 1)$.", f"$C({n + 1}, {k2 + 1}) = {v}$."], sonuc=f"$C({n + 1}, {k2 + 1})$",
                    **ifade_sec(f"C({n + 1}, {k2 + 1})", [f"C({n}, {k2 + 1})", f"C({n + 1}, {k2})" if math.comb(n + 1, k2) != v else f"C({n + 2}, {k2 + 1})", f"C({2 * n}, {2 * k2 + 1})", f"C({n + 1}, {k2 + 2})" if math.comb(n + 1, k2 + 2) != v else f"C({n}, {k2})", f"C({n}, {k2})"]))
    if f == 10:
        n2 = r.randint(5, 10)
        en_az = r.choice([2, 3])
        nesne = r.choice([("meyve", "meyve salatası"), ("malzeme", "pizza"), ("renk", "renk karışımı"), ("çiçek", "buket")])
        v = sum(math.comb(n2, j) for j in range(en_az, n2 + 1))
        return Soru(f"{n2} farklı {nesne[0]}dan en az {en_az} tanesi kullanılarak kaç farklı {nesne[1]} yapılabilir?".replace("meyvedan", "meyveden").replace("malzemedan", "malzemeden").replace("renkdan", "renkten").replace("çiçekdan", "çiçekten"), v,
                    [2 ** n2, 2 ** n2 - 1, math.comb(n2, en_az), v + 1], [f"Tüm alt kümeler $2^{{{n2}}}$; {en_az}'den az elemanlı seçimler çıkarılır.".replace("2'den", "2'den").replace("3'den", "3'ten"), f"Sonuç: ${v}$."], f"${v}$")
    if f == 11:
        n2 = r.randint(6, 14)
        k2 = r.randint(2, 5)
        v = math.comb(n2 - 2, k2 - 2)
        return Soru(f"{n2} kişi arasından {k2} kişilik bir grup seçilecektir. Belirli iki kişinin grupta mutlaka bulunduğu kaç farklı seçim vardır?", v,
                    [math.comb(n2, k2), math.comb(n2 - 2, k2), v + 1, math.comb(n2 - 1, k2 - 1) if math.comb(n2 - 1, k2 - 1) != v else v * 2], ["Belirli iki kişi baştan alınır; kalan kişiler geri kalanlardan seçilir.", f"$C({n2 - 2}, {k2 - 2}) = {v}$."], f"${v}$")
    if f == 12:
        n2 = r.randint(6, 14)
        k2 = r.randint(2, 5)
        v = math.comb(n2 - 1, k2)
        return Soru(f"{n2} kişi arasından {k2} kişilik bir grup seçilecektir. Belirli bir kişinin grupta bulunmadığı kaç farklı seçim vardır?", v,
                    [math.comb(n2, k2), math.comb(n2 - 1, k2 - 1), v + 1, v - 1], ["O kişi hariç tutulur; seçim kalan kişilerden yapılır.", f"$C({n2 - 1}, {k2}) = {v}$."], f"${v}$")
    if f == 13:
        n2 = r.randint(4, 12)
        tur = r.choice(["tek", "çift"])
        v = 2 ** (n2 - 1) - (1 if tur == "çift" else 0)
        return Soru(r.choice([f"{n2} kişilik bir gruptan, en az bir kişi olmak üzere {tur} sayıda kişi kaç farklı şekilde seçilebilir?", f"{n2} farklı kitaptan, en az bir kitap olmak üzere {tur} sayıda kitap kaç farklı şekilde seçilebilir?", f"{n2} elemanlı bir kümenin, boş küme dışında {tur} sayıda elemanı olan kaç alt kümesi vardır?"]), v, [2 ** n2, 2 ** (n2 - 1) + (1 if tur == "tek" else -1) * 1, n2 * 2, v + 2],
                    ["$n$ elemanlı bir kümede tek elemanlı ve çift elemanlı alt kümelerin sayısı eşittir: $2^{n-1}$." + (" Çift olanlardan boş küme çıkarılır." if tur == "çift" else ""), f"Sonuç: ${v}$."], f"${v}$")
    if f == 14:
        n2 = r.randint(4, 8)
        k2 = r.randint(1, n2 - 1)
        v = math.comb(n2, k2)
        return Soru(f"$C({n2}, {k2})$ ifadesine eşit olan aşağıdakilerden hangisidir?",
                    cozum=["Kombinasyonun simetri özelliği: $C(n, r) = C(n, n - r)$.", f"$C({n2}, {k2}) = C({n2}, {n2 - k2}) = {v}$."], sonuc=f"$C({n2}, {n2 - k2})$",
                    **ifade_sec(f"C({n2}, {n2 - k2})", [f"C({n2}, {k2 + 1})" if k2 + 1 != n2 - k2 else f"C({n2 + 1}, {k2})", f"C({n2 - 1}, {k2})", f"C({n2 + 1}, {k2 + 1})", f"P({n2}, {k2})", f"C({n2}, {k2 - 1})" if k2 - 1 != n2 - k2 else f"C({n2 - 1}, {k2 - 1})"]))
    if f == 15:
        sorular = r.randint(6, 10)
        sec = r.randint(3, sorular - 2)
        zorunlu = r.randint(1, 2)
        v = math.comb(sorular - zorunlu, sec - zorunlu)
        return Soru(f"Bir sınavda {sorular} sorudan {sec} tanesini cevaplamak gerekmektedir. İlk {zorunlu} soruyu cevaplamak zorunlu olduğuna göre öğrenci soruları kaç farklı şekilde seçebilir?", v,
                    [math.comb(sorular, sec), math.comb(sorular - zorunlu, sec), v + 1, v * 2], [f"Zorunlu {zorunlu} soru alınır; kalan ${sec - zorunlu}$ soru, kalan ${sorular - zorunlu}$ sorudan seçilir.", f"$C({sorular - zorunlu}, {sec - zorunlu}) = {v}$."], f"${v}$")
    raise Tekrar()


@K.aile(kod="MAT.10.7.1", sinif=10, unite=U10O, formlar=12, sekil=(0, 1), kazanim="Koşullu olasılık, bağımlı ve bağımsız olaylar")
def kosullu(r, f):
    if f in (0, 1):
        satir, sutun = ["Gözlüklü", "Gözlüksüz"], ["9. sınıf", "10. sınıf"]
        t = [[r.randint(4, 30) for _ in range(2)] for _ in range(2)]
        i, j = r.randrange(2), r.randrange(2)
        if f == 0:
            v = F(t[i][j], t[0][j] + t[1][j])
            soru = f"Tabloda bir okulun 9. ve 10. sınıf öğrencilerinin gözlük kullanma durumları verilmiştir. Rastgele seçilen bir öğrencinin {sutun[j]} öğrencisi olduğu bilindiğine göre {satir[i].lower()} olma olasılığı kaçtır?"
            coz = [f"{sutun[j]} öğrencileri: ${t[0][j]} + {t[1][j]} = {t[0][j] + t[1][j]}$.", f"Bunlardan {satir[i].lower()} olan ${t[i][j]}$; $P = {sayi(v)}$."]
        else:
            v = F(t[i][j], sum(t[i]))
            soru = f"Tabloda bir okulun 9. ve 10. sınıf öğrencilerinin gözlük kullanma durumları verilmiştir. Rastgele seçilen bir öğrencinin {satir[i].lower()} olduğu bilindiğine göre {sutun[j]} öğrencisi olma olasılığı kaçtır?"
            coz = [f"{satir[i]} öğrenciler: ${sum(t[i])}$.", f"Bunlardan {sutun[j]} öğrencisi olan ${t[i][j]}$; $P = {sayi(v)}$."]
        cel = list({F(t[i][j], sum(map(sum, t))), F(t[i][j], sum(t[i])), F(t[i][j], t[0][j] + t[1][j]), 1 - v, F(1, 2), F(1, 3), v + F(1, 10)} - {v})
        kontrol(len(cel) >= 4)
        return Soru(soru, v, secenekler=[v] + cel[:4], cozum=coz, sonuc=f"${sayi(v)}$", aralik=(0, 1),
                    sekil=("tablo", dict(basliklar=[""] + sutun, satirlar=[[satir[0]] + t[0], [satir[1]] + t[1]])),
                    verilenler=f"Gözlüklü: {t[0][0]} ve {t[0][1]}; gözlüksüz: {t[1][0]} ve {t[1][1]} (9. ve 10. sınıf).")
    if f == 2:
        pA = F(r.randint(1, 9), 10)
        pB = F(r.randint(1, 9), 10)
        v = pA + pB - pA * pB
        return Soru(f"$A$ ve $B$ bağımsız olaylardır. $P(A) = {sayi(pA)}$ ve $P(B) = {sayi(pB)}$ olduğuna göre $P(A \\cup B)$ kaçtır?", v,
                    [pA + pB if pA + pB <= 1 and pA + pB != v else v - F(1, 100), pA * pB, 1 - v if 1 - v != v else F(1, 2), v + F(1, 10) if v + F(1, 10) <= 1 else v - F(1, 5)],
                    ["Bağımsız olaylarda $P(A \\cap B) = P(A) \\cdot P(B)$.", f"$P(A \\cup B) = {sayi(pA)} + {sayi(pB)} - {sayi(pA * pB)} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 3:
        pA = F(r.randint(1, 9), 10)
        pAB = F(r.randint(1, int(pA * 10)), 10) * F(r.randint(1, 9), 10)
        kontrol(pAB <= pA and pAB > 0)
        v = pAB / pA
        return Soru(f"$P(A \\cap B) = {sayi(pAB)}$ ve $P(A) = {sayi(pA)}$ olduğuna göre $P(B \\mid A)$ kaçtır?", v,
                    [pA * pAB, pAB, 1 - v if 1 - v != v else F(1, 2), v + F(1, 10) if v + F(1, 10) <= 1 else v - F(1, 20)], ["$P(B \\mid A) = \\frac{P(A \\cap B)}{P(A)}$.", f"$\\frac{{{sayi(pAB)}}}{{{sayi(pA)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 4:
        pa, pb = F(r.randint(3, 7), 10), None
        pb = 1 - pa
        ha, hb = F(r.randint(1, 9), 100), F(r.randint(1, 9), 100)
        v = pa * ha / (pa * ha + pb * hb)
        return Soru(f"Bir fabrikada ürünlerin %{int(pa * 100)}'i A makinesinde, kalanı B makinesinde üretilmektedir. A makinesinin ürünlerinin %{int(ha * 100)}'i, B'ninkilerin %{int(hb * 100)}'i kusurludur. Rastgele seçilen kusurlu bir ürünün A makinesinde üretilmiş olma olasılığı kaçtır?".replace("'i A", "'ı A") if False else
                    f"Bir fabrikada ürünlerin $%{int(pa * 100)}$ kadarı A makinesinde, kalanı B makinesinde üretilmektedir. A makinesindeki ürünlerin $%{int(ha * 100)}$ kadarı, B makinesindekilerin $%{int(hb * 100)}$ kadarı kusurludur. Rastgele seçilen kusurlu bir ürünün A makinesinde üretilmiş olma olasılığı kaçtır?".replace("$%", "%").replace("kadarı", "kadarı").replace("$ kadar", " kadar"),
                    v, [pa * ha, ha, pa, F(ha, ha + hb) if F(ha, ha + hb) != v else v + F(1, 10)],
                    [f"Kusurlu olma olasılığı: ${sayi(pa)} \\cdot {sayi(ha)} + {sayi(pb)} \\cdot {sayi(hb)} = {sayi(pa * ha + pb * hb)}$.", f"Bayes: $\\frac{{{sayi(pa * ha)}}}{{{sayi(pa * ha + pb * hb)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 5:
        kosullar = {"çift": [2, 4, 6], "tek": [1, 3, 5], "asal": [2, 3, 5], "3'ten büyük": [4, 5, 6], "4'ten küçük": [1, 2, 3], "2'den büyük": [3, 4, 5, 6], "3'ün katı": [3, 6], "5'ten küçük": [1, 2, 3, 4]}
        ad1, ad2 = r.sample(list(kosullar), 2)
        k1, k2 = kosullar[ad1], kosullar[ad2]
        ortak = [x for x in k1 if x in k2]
        v = F(len(ortak), len(k1))
        return Soru(f"Bir zar atılıyor. Gelen sayının {ad1} olduğu bilindiğine göre {ad2} olma olasılığı kaçtır?", v,
                    [F(len(k2), 6), F(len(ortak), 6), 1 - v, F(len(ortak), len(k2))],
                    [f"Koşul: {ad1} sayılar ${kume(k1)}$.", f"Bunlardan {ad2} olanlar: ${kume(ortak) if ortak else '\\emptyset'}$; olasılık $\\frac{{{len(ortak)}}}{{{len(k1)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 6:
        a1, b1 = r.randint(2, 6), r.randint(2, 6)
        a2, b2 = r.randint(2, 6), r.randint(2, 6)
        v = F(a1, a1 + b1) * F(a2 + 1, a2 + b2 + 1) + F(b1, a1 + b1) * F(a2, a2 + b2 + 1)
        return Soru(f"Birinci torbada {a1} kırmızı, {b1} mavi; ikinci torbada {a2} kırmızı, {b2} mavi bilye vardır. Birinci torbadan rastgele bir bilye alınıp ikinci torbaya atılıyor, sonra ikinci torbadan bir bilye çekiliyor. Bu bilyenin kırmızı olma olasılığı kaçtır?",
                    v, [F(a2, a2 + b2), F(a1 + a2, a1 + b1 + a2 + b2) if F(a1 + a2, a1 + b1 + a2 + b2) != v else v + F(1, 20), F(a2 + 1, a2 + b2 + 1), 1 - v if 1 - v != v else F(1, 2)],
                    [f"Kırmızı aktarılırsa (olasılık ${sayi(F(a1, a1 + b1))}$): ikinci torbadan kırmızı $\\frac{{{a2 + 1}}}{{{a2 + b2 + 1}}}$.",
                     f"Mavi aktarılırsa (olasılık ${sayi(F(b1, a1 + b1))}$): ikinci torbadan kırmızı $\\frac{{{a2}}}{{{a2 + b2 + 1}}}$.", f"Toplam: ${sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 7:
        pA = F(r.randint(1, 9), 10)
        pB = F(r.randint(1, 9), 10)
        v = pA * pB
        return Soru(f"Bir öğrencinin matematik sınavını geçme olasılığı ${sayi(pA)}$, fizik sınavını geçme olasılığı ${sayi(pB)}$'dir. Olaylar bağımsız olduğuna göre iki sınavı da geçme olasılığı kaçtır?".replace(f"${sayi(pB)}$'dir", f"${sayi(pB)}$ olarak verilmiştir"),
                    v, [pA + pB - v if pA + pB - v != v else v + F(1, 10), (pA + pB) / 2, 1 - v, pA], ["Bağımsız olaylarda $P(A \\cap B) = P(A) \\cdot P(B)$.", f"${sayi(pA)} \\cdot {sayi(pB)} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 8:
        pA = F(r.randint(1, 9), 10)
        pB = F(r.randint(1, 9), 10)
        v = (1 - pA) * (1 - pB)
        return Soru(f"İki atıcının bir hedefi vurma olasılıkları ${sayi(pA)}$ ve ${sayi(pB)}$ olarak verilmiştir. Birer atış yaptıklarında hedefin hiç vurulmama olasılığı kaçtır? (Atışlar bağımsızdır.)", v,
                    [1 - pA * pB, pA * pB, 1 - v if 1 - v != v else F(1, 2), (1 - pA) + (1 - pB) - v if (1 - pA) + (1 - pB) - v != v else v + F(1, 20)],
                    ["Hiç vurulmaması için ikisinin de ıskalaması gerekir.", f"$(1 - {sayi(pA)})(1 - {sayi(pB)}) = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 9:
        n = r.randint(6, 12)
        k = r.randint(2, n - 3)
        v = F(k, n) * F(k - 1, n - 1)
        return Soru(f"Bir sınıfta {n} öğrenciden {k} tanesi gönüllüdür. Rastgele seçilen iki öğrencinin ikisinin de gönüllü olma olasılığı kaçtır?", v,
                    [F(k, n) ** 2, F(k, n), F(math.comb(k, 2) + 1, math.comb(n, 2)), F(2 * k, n * n)],
                    [f"$\\frac{{C({k}, 2)}}{{C({n}, 2)}} = \\frac{{{math.comb(k, 2)}}}{{{math.comb(n, 2)}}} = {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    if f == 10:
        p = F(r.randint(1, 9), 10)
        q = F(r.randint(1, 9), 10)
        bag = p * q
        return Soru(f"$P(A) = {sayi(p)}$, $P(B) = {sayi(q)}$ ve $P(A \\cap B) = {sayi(bag)}$ olduğuna göre $A$ ve $B$ olayları için aşağıdakilerden hangisi doğrudur?",
                    cozum=[f"$P(A) \\cdot P(B) = {sayi(p * q)}$ ve $P(A \\cap B) = {sayi(bag)}$; eşit oldukları için olaylar bağımsızdır."], sonuc="Olaylar bağımsızdır.",
                    dogru="Olaylar bağımsızdır.", secenekler=["Olaylar bağımsızdır.", "Olaylar ayrıktır.", "Olaylar bağımlıdır.", "$P(A \\cup B) = 1$'dir.", "$P(B \\mid A) = 0$'dır."],
                    bicim=lambda x: x, aralik=(0, 1))
    if f == 11:
        say = [r.randint(2, 8), r.randint(2, 8)]
        v = F(2 * say[0] * say[1], (say[0] + say[1]) * (say[0] + say[1] - 1))
        return Soru(f"Bir torbada {say[0]} beyaz ve {say[1]} siyah top vardır. Geri atılmadan art arda iki top çekildiğinde topların farklı renkte olma olasılığı kaçtır?", v,
                    [F(say[0] * say[1], (say[0] + say[1]) ** 2), F(1, 2) if v != F(1, 2) else F(1, 3), v / 2, 1 - v if 1 - v != v else F(2, 5)],
                    [f"Beyaz-siyah veya siyah-beyaz: $2 \\cdot \\frac{{{say[0]}}}{{{sum(say)}}} \\cdot \\frac{{{say[1]}}}{{{sum(say) - 1}}}$.", f"$= {sayi(v)}$."], f"${sayi(v)}$", aralik=(0, 1))
    raise Tekrar()
