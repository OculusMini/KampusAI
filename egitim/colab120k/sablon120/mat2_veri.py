"""Matematik II — İstatistiksel Araştırma Süreci ve Hazır Veriler (Maarif): veri süreci (M20), merkezî eğilim (M21),
yayılım (M22), iki değişkenli veri (M23). Bütün cevaplar parametrelerden hesaplanır."""
import math
import statistics
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from sablonlar.ortak import isim, kontrol, Tekrar

from .mat2y import KAYIT as K

U6 = "İstatistiksel Araştırma Süreci"


def metin_sec(dogru, digerleri):
    return dict(dogru=dogru, secenekler=[dogru] + [d for d in digerleri if d != dogru], bicim=lambda x: x, sirali=False)


def liste(xs):
    return ", ".join(str(x) for x in xs)


# ------------------------------------------------------------------ M20 veri araştırma süreci
DEGISKENLER = [("göz rengi", "Nitel"), ("kan grubu", "Nitel"), ("en sevilen spor dalı", "Nitel"), ("doğum yeri", "Nitel"),
               ("kullanılan telefon markası", "Nitel"), ("tercih edilen ulaşım aracı", "Nitel"),
               ("kardeş sayısı", "Nicel (kesikli)"), ("bir ayda okunan kitap sayısı", "Nicel (kesikli)"),
               ("evdeki oda sayısı", "Nicel (kesikli)"), ("günlük adım sayısı", "Nicel (kesikli)"),
               ("bir sınavdaki doğru cevap sayısı", "Nicel (kesikli)"), ("sınıftaki öğrenci sayısı", "Nicel (kesikli)"),
               ("boy uzunluğu", "Nicel (sürekli)"), ("vücut ağırlığı", "Nicel (sürekli)"), ("hava sıcaklığı", "Nicel (sürekli)"),
               ("100 metre koşu süresi", "Nicel (sürekli)"), ("günlük su tüketimi (litre)", "Nicel (sürekli)"),
               ("okula gelme süresi (dakika ve saniye)", "Nicel (sürekli)"),
               ("memnuniyet düzeyi (az, orta, çok)", "Nitel (sıralı)"), ("öğrenim düzeyi (ilkokul, lise, üniversite)", "Nitel (sıralı)"),
               ("madalya türü (altın, gümüş, bronz)", "Nitel (sıralı)"), ("beden ölçüsü (S, M, L, XL)", "Nitel (sıralı)")]
TUR_SECENEK = ["Nitel", "Nitel (sıralı)", "Nicel (kesikli)", "Nicel (sürekli)", "Hem nitel hem nicel"]
GRAFIK_AMAC = [("aylara göre bir şehirdeki ortalama sıcaklığın zaman içindeki değişimini", "Çizgi grafiği"),
               ("bir yılda internetteki satışların aylara göre değişimini", "Çizgi grafiği"),
               ("bir okuldaki öğrencilerin yıllara göre sayısındaki değişimi", "Çizgi grafiği"),
               ("bir ailenin aylık bütçesinin harcama kalemlerine göre bütün içindeki paylarını", "Daire grafiği"),
               ("bir sınıftaki öğrencilerin kan gruplarının tüm sınıf içindeki oranlarını", "Daire grafiği"),
               ("bir ülkenin elektrik üretiminde kaynakların toplam içindeki paylarını", "Daire grafiği"),
               ("beş farklı şehrin nüfuslarını birbiriyle karşılaştırmayı", "Sütun grafiği"),
               ("öğrencilerin en sevdiği meyvelerin sayılarını kategorilere göre karşılaştırmayı", "Sütun grafiği"),
               ("farklı marka telefonların satış adetlerini karşılaştırmayı", "Sütun grafiği"),
               ("öğrencilerin ders çalışma süresi ile sınav puanı arasındaki ilişkiyi", "Serpme diyagramı"),
               ("ağaçların boyu ile gövde çevresi arasındaki ilişkiyi", "Serpme diyagramı"),
               ("bir aracın hızı ile yakıt tüketimi arasındaki ilişkiyi", "Serpme diyagramı"),
               ("200 öğrencinin boy uzunluklarının gruplara göre dağılımını", "Histogram"),
               ("bir fabrikada üretilen parçaların ağırlıklarının aralıklara göre dağılımını", "Histogram"),
               ("bir maratondaki koşucuların bitirme sürelerinin aralıklara göre dağılımını", "Histogram")]
GRAFIK_SECENEK = ["Çizgi grafiği", "Daire grafiği", "Sütun grafiği", "Serpme diyagramı", "Histogram"]
KATEGORI = [("futbol", "basketbol", "voleybol", "yüzme", "tenis"), ("elma", "muz", "portakal", "çilek", "kiraz"),
            ("otobüs", "metro", "yürüyüş", "bisiklet", "özel araç"), ("roman", "öykü", "şiir", "deneme", "çizgi roman")]


@K.aile(kod="MAT-M20", sinif=9, unite=U6, formlar=11, sekil=(8, 9, 10), kazanim="Veri araştırma süreci")
def veri_surec(r, f):
    if f == 0:
        ad, tur = r.choice(DEGISKENLER)
        kalip = r.choice(["Bir araştırmada öğrencilerin {a} verisi toplanmıştır. Bu değişkenin türü aşağıdakilerden hangisidir?",
                          "Bir ankette katılımcılara {a} soruluyor. Elde edilecek verinin türü aşağıdakilerden hangisidir?",
                          "\"{A}\" değişkeni aşağıdakilerden hangisi ile sınıflandırılır?"])
        return Soru(kalip.format(a=ad, A=ad[0].upper() + ad[1:]), cozum=[
            "Sayılarla ölçülemeyen, kategori bildiren veriler nitel; sayıyla ifade edilen veriler niceldir.",
            "Nicel veriler sayılarak elde ediliyorsa kesikli, ölçülerek elde ediliyor ve bir aralıktaki her değeri alabiliyorsa süreklidir; kategoriler arasında doğal bir sıra varsa nitel veri sıralıdır.",
            f"\"{ad}\" bu ölçütlere göre {tur.lower()} bir değişkendir."], sonuc=tur, **metin_sec(tur, TUR_SECENEK))
    if f == 1:
        N = r.choice([600, 800, 900, 1000, 1200, 1500, 1800, 2400])
        n = r.choice([d for d in range(40, 400, 10) if N % d == 0 or (d * 100) % N == 0])
        kontrol(n < N)
        sor = r.choice(["evren", "örneklem"])
        v = N if sor == "evren" else n
        return Soru(f"Bir lisedeki {N} öğrencinin akıllı telefon kullanım süresini araştırmak isteyen bir öğrenci, okuldan rastgele seçtiği {n} öğrenciye anket uygulamıştır. Bu araştırmada {sor} büyüklüğü kaçtır?",
                    v, [n if v == N else N, N - n, n + N], [
                        "Araştırmanın sonuç çıkarmak istediği bütün gruba evren, verinin toplandığı alt gruba örneklem denir.",
                        f"Evren: okuldaki {N} öğrencinin tamamı; örneklem: ankete katılan {n} öğrenci.",
                        f"İstenen {sor} büyüklüğü ${v}$ olur."], f"${v}$", pozitif=True)
    if f == 2:
        N = r.choice([400, 500, 800, 1000, 1200, 1600, 2000, 2500])
        p = r.choice([5, 8, 10, 12, 15, 20, 25])
        n = N * p // 100
        kontrol(n * 100 == N * p)
        return Soru(f"{N} kişilik bir evrenden {n} kişilik bir örneklem seçilmiştir. Örneklem, evrenin yüzde kaçıdır?", p,
                    [F(N, n), n // 10, 100 - p], [f"Oran: $\\frac{{{n}}}{{{N}}}$.", f"Yüzde: $\\frac{{{n}}}{{{N}}} \\cdot 100 = {p}$."],
                    f"Yüzde ${p}$", pozitif=True)
    if f == 3:
        amac, dogru = r.choice(GRAFIK_AMAC)
        kalip = r.choice(["Bir araştırmacı {a} göstermek istiyor. Bu amaca en uygun grafik türü aşağıdakilerden hangisidir?",
                          "Bir proje ödevinde {a} gösteren bir grafik hazırlanacaktır. Hangi grafik türü seçilmelidir?",
                          "Toplanan verilerle {a} en açık biçimde göstermek için aşağıdaki grafik türlerinden hangisi kullanılmalıdır?"])
        return Soru(kalip.format(a=amac), cozum=[
            "Zaman içindeki değişim çizgi grafiğiyle, bütünün parçalarının payları daire grafiğiyle, kategorilerin karşılaştırılması sütun grafiğiyle gösterilir.",
            "İki nicel değişken arasındaki ilişki serpme diyagramıyla, sürekli bir verinin aralıklara göre dağılımı histogramla gösterilir.",
            f"Bu durumda en uygun grafik: {dogru.lower()}."], sonuc=dogru, **metin_sec(dogru, GRAFIK_SECENEK))
    kat = list(r.choice(KATEGORI))
    if f == 4:
        frek = [r.randint(3, 20) for _ in range(5)]
        top = sum(frek)
        i = r.randrange(5)
        v = F(frek[i] * 100, top)
        kontrol(v.denominator in (1, 2, 4, 5))
        tablo = "; ".join(f"{a}: {b}" for a, b in zip(kat, frek))
        return Soru(f"Bir sınıfta yapılan ankette verilen yanıtların frekansları şöyledir: {tablo}. \"{kat[i]}\" yanıtının bağıl frekansı yüzde kaçtır?",
                    v, [F(frek[i] * 100, top - frek[i]), frek[i], v + 5], [
                        f"Toplam frekans: ${'+'.join(map(str, frek))} = {top}$.",
                        f"Bağıl frekans: $\\frac{{{frek[i]}}}{{{top}}}$.",
                        f"Yüzde olarak: $\\frac{{{frek[i]}}}{{{top}}} \\cdot 100 = {sayi(v)}$."], f"Yüzde ${sayi(v)}$", pozitif=True)
    if f == 5:
        top = r.choice([36, 40, 45, 60, 72, 90, 120, 180, 360])
        a = r.randint(2, top // 2)
        aci = F(a * 360, top)
        kontrol(aci.denominator == 1)
        return Soru(f"{top} kişinin katıldığı bir ankette {a} kişi \"{kat[0]}\" yanıtını vermiştir. Sonuçlar daire grafiğiyle gösterilirse bu yanıta ait daire diliminin merkez açısı kaç derece olur?",
                    aci, [a, F(a * 180, top), 360 - aci], [
                        "Daire grafiğinde bütün $360^\\circ$'ye karşılık gelir.",
                        f"Dilimin payı: $\\frac{{{a}}}{{{top}}}$.",
                        f"Merkez açı: $\\frac{{{a}}}{{{top}}} \\cdot 360^\\circ = {aci}^\\circ$."], f"${aci}^\\circ$", pozitif=True)
    if f == 6:
        top = r.choice([90, 120, 180, 240, 360, 450, 600, 720])
        aci = r.choice([d for d in range(20, 200, 10) if (top * d) % 360 == 0])
        n = top * aci // 360
        return Soru(f"{top} öğrencinin tercihleri daire grafiğiyle gösterildiğinde \"{kat[1]}\" dilimine ait merkez açı ${aci}^\\circ$ olmuştur. \"{kat[1]}\" tercihini yapan öğrenci sayısı kaçtır?",
                    n, [aci, top - n, n * 2], [
                        f"Merkez açının bütüne oranı: $\\frac{{{aci}}}{{360}}$.",
                        f"Öğrenci sayısı: ${top} \\cdot \\frac{{{aci}}}{{360}} = {n}$."], f"${n}$", pozitif=True)
    if f == 7:
        aylar = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"]
        d = [r.randint(20, 90) for _ in range(6)]
        i, j = sorted(r.sample(range(6), 2))
        v = d[j] - d[i]
        kontrol(v != 0)
        return Soru(f"Bir kütüphanenin aylık ödünç verdiği kitap sayıları sırasıyla {', '.join(f'{a} {b}' for a, b in zip(aylar, d))} olmuştur. {aylar[i]} ayından {aylar[j]} ayına ödünç verilen kitap sayısı kaç değişmiştir? (Azalma negatif yazılır.)",
                    v, [abs(v) if v < 0 else -v, d[j], d[i]], [f"{aylar[i]}: ${d[i]}$, {aylar[j]}: ${d[j]}$.", f"Değişim: ${d[j]} - {d[i]} = {v}$."], f"${v}$")
    if f == 8:
        frek = [r.randint(2, 15) for _ in range(5)]
        i, j = r.sample(range(5), 2)
        top = sum(frek)
        sor = r.choice(["toplam", "fark"])
        v = top if sor == "toplam" else frek[i] - frek[j]
        kontrol(v != 0)
        soru = ("Grafikte bir sınıftaki öğrencilerin tercihleri verilmiştir. Ankete katılan toplam öğrenci sayısı kaçtır?" if sor == "toplam"
                else f"Grafikte bir sınıftaki öğrencilerin tercihleri verilmiştir. \"{kat[i]}\" tercih edenlerin sayısı, \"{kat[j]}\" tercih edenlerin sayısından kaç fazladır? (Az ise negatif yazılır.)")
        return Soru(soru, v, [top - frek[i], frek[i] + frek[j], abs(v) + 1 if sor == "fark" else top + frek[0]],
                    [f"Grafikten okunan değerler: {', '.join(f'{a} {b}' for a, b in zip(kat, frek))}.",
                     f"{'Toplam' if sor == 'toplam' else 'Fark'}: ${'+'.join(map(str, frek)) if sor == 'toplam' else f'{frek[i]} - {frek[j]}'} = {v}$."], f"${v}$",
                    sekil=("cubuk", dict(etiketler=[k.capitalize() for k in kat], degerler=frek, ylabel="Öğrenci sayısı", deger_yaz=True)),
                    verilenler=", ".join(f"{a}: {b}" for a, b in zip(kat, frek)))
    if f == 9:
        yuz = r.choice([[40, 25, 20, 15], [50, 30, 20], [35, 30, 20, 15], [45, 25, 15, 15], [30, 30, 25, 15], [60, 25, 15]])
        N = r.choice([200, 300, 400, 500, 600, 800, 1000, 1200])
        i = r.randrange(len(yuz))
        v = N * yuz[i] // 100
        kontrol(v * 100 == N * yuz[i])
        etk = [k.capitalize() for k in kat[:len(yuz)]]
        return Soru(f"Daire grafiğinde {N} kişiye sorulan bir sorunun yanıtlarının yüzdelik dağılımı verilmiştir. \"{etk[i]}\" yanıtını veren kişi sayısı kaçtır?",
                    v, [yuz[i], N - v, v + N // 20], [f"Grafikte \"{etk[i]}\" dilimi yüzde ${yuz[i]}$.", f"Kişi sayısı: ${N} \\cdot \\frac{{{yuz[i]}}}{{100}} = {v}$."],
                    f"${v}$", sekil=("pasta", dict(etiketler=etk, degerler=yuz, yuzde=True)), verilenler=", ".join(f"{a}: %{b}" for a, b in zip(etk, yuz)), pozitif=True)
    if f == 10:
        aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
        d = [r.randrange(10, 80, 5) for _ in range(6)]
        i, j = sorted(r.sample(range(6), 2))
        v = d[j] - d[i]
        kontrol(v != 0)
        tam = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"]
        return Soru(f"Çizgi grafiğinde bir mağazanın aylara göre satış miktarı (adet) verilmiştir. {tam[i]} ayından {tam[j]} ayına satış miktarı kaç adet değişmiştir? (Azalma negatif yazılır.)",
                    v, [-v, d[j], d[i]], [f"Grafikten: {tam[i]} ${d[i]}$, {tam[j]} ${d[j]}$.", f"Değişim: ${d[j]} - {d[i]} = {v}$."], f"${v}$",
                    sekil=("cizgi", dict(xs=aylar, seriler=[(d, None, "-o")], ylabel="Satış (adet)", yadim=5)),
                    verilenler=", ".join(f"{a}: {b}" for a, b in zip(tam, d)))
    raise Tekrar()


# ------------------------------------------------------------------ M21 merkezî eğilim
def tamsayi_ortalamali(r, n, alt, ust):
    for _ in range(200):
        xs = [r.randint(alt, ust) for _ in range(n)]
        if sum(xs) % n == 0 and len(set(xs)) > 2:
            return xs
    raise Tekrar()


@K.aile(kod="MAT-M21", sinif=9, unite=U6, formlar=12, sekil=(10, 11), kazanim="Merkezî eğilim ölçüleri")
def merkezi(r, f):
    ad = isim(r)
    if f == 0:
        xs = tamsayi_ortalamali(r, r.randint(5, 7), 45, 100)
        ort = sum(xs) // len(xs)
        return Soru(f"{ad} adlı öğrencinin sınav puanları {liste(xs)} olduğuna göre puanlarının aritmetik ortalaması kaçtır?", ort,
                    [statistics.median(xs), sum(xs) // (len(xs) - 1), max(xs) - min(xs)], [
                        f"Puanların toplamı: ${' + '.join(map(str, xs))} = {sum(xs)}$.",
                        f"Puan sayısı: ${len(xs)}$.", f"Ortalama: $\\frac{{{sum(xs)}}}{{{len(xs)}}} = {ort}$."], f"${ort}$", pozitif=True)
    if f == 1:
        n = r.choice([6, 8, 10])
        xs = [r.randint(10, 60) for _ in range(n)]
        s = sorted(xs)
        med = F(s[n // 2 - 1] + s[n // 2], 2)
        return Soru(f"{liste(xs)} veri grubunun medyanı kaçtır?", med, [F(sum(xs), n), s[n // 2], s[n // 2 - 1]], [
            f"Veriler sıralanır: {liste(s)}.", f"Veri sayısı çift (${n}$) olduğundan ortadaki iki değer ${s[n // 2 - 1]}$ ve ${s[n // 2]}$ olur.",
            f"Medyan: $\\frac{{{s[n // 2 - 1]} + {s[n // 2]}}}{{2}} = {sayi(med)}$."], f"${sayi(med)}$", pozitif=True)
    if f == 2:
        mod = r.randint(2, 9)
        digerleri = r.sample([x for x in range(1, 12) if x != mod], 5)
        xs = digerleri + [mod] * 3 + [digerleri[0]]
        r.shuffle(xs)
        return Soru(f"Bir sınıftaki öğrencilerin kardeş sayıları {liste(xs)} şeklindedir. Bu verinin modu (tepe değeri) kaçtır?", mod,
                    [digerleri[0], statistics.median(xs), max(xs)], [
                        "Mod, veri grubunda en çok tekrar eden değerdir.",
                        f"${mod}$ değeri ${xs.count(mod)}$ kez, ${digerleri[0]}$ değeri ${xs.count(digerleri[0])}$ kez, diğerleri birer kez geçer.",
                        f"Mod: ${mod}$."], f"${mod}$", pozitif=True)
    if f == 3:
        n = r.randint(5, 7)
        xs = [r.randint(40, 95) for _ in range(n - 1)]
        ort = r.randint(55, 85)
        eksik = ort * n - sum(xs)
        kontrol(0 < eksik <= 100)
        return Soru(f"{n} sınavın ortalaması {ort} olan bir öğrencinin ilk {n - 1} sınav puanı {liste(xs)} olduğuna göre son sınav puanı kaçtır?",
                    eksik, [ort, eksik + n, ort * (n - 1) - sum(xs) if ort * (n - 1) - sum(xs) > 0 else eksik - 5], [
                        f"Puanların toplamı: ${ort} \\cdot {n} = {ort * n}$ olmalıdır.",
                        f"Bilinen puanların toplamı: ${sum(xs)}$.", f"Son sınav puanı: ${ort * n} - {sum(xs)} = {eksik}$."], f"${eksik}$", pozitif=True)
    if f == 4:
        n = r.randint(6, 12)
        ort = r.randint(20, 60)
        x = r.randint(5, 95)
        yeni = F(ort * n + x, n + 1)
        kontrol(yeni.denominator == 1 and x != ort)
        return Soru(f"Ortalaması {ort} olan {n} sayılık bir veri grubuna {x} sayısı eklenirse yeni ortalama kaç olur?", yeni,
                    [F(ort + x, 2), F(ort * n + x, n), ort], [
                        f"Eski toplam: ${ort} \\cdot {n} = {ort * n}$.", f"Yeni toplam: ${ort * n} + {x} = {ort * n + x}$, veri sayısı ${n + 1}$.",
                        f"Yeni ortalama: $\\frac{{{ort * n + x}}}{{{n + 1}}} = {yeni}$."], f"${yeni}$", pozitif=True)
    if f == 5:
        dersler = r.sample([("Matematik", 4), ("Fizik", 3), ("Kimya", 3), ("Edebiyat", 5), ("Tarih", 2), ("İngilizce", 4), ("Biyoloji", 2)], 3)
        notlar = [r.randint(50, 100) for _ in dersler]
        top_k = sum(k for _, k in dersler)
        top = sum(n_ * k for n_, (_, k) in zip(notlar, dersler))
        kontrol(top % top_k == 0)
        v = top // top_k
        return Soru("Bir öğrencinin ders notları ve haftalık ders saatleri şöyledir: " + "; ".join(f"{d} {n_} (haftada {k} saat)" for n_, (d, k) in zip(notlar, dersler)) +
                    ". Ders saatlerine göre ağırlıklı not ortalaması kaçtır?", v, [F(sum(notlar), 3), max(notlar), v + 2], [
                        "Ağırlıklı ortalama: (not × ağırlık) toplamı ÷ ağırlıklar toplamı.",
                        f"Pay: ${' + '.join(f'{n_} \\cdot {k}' for n_, (_, k) in zip(notlar, dersler))} = {top}$.",
                        f"Payda: ${top_k}$; ortalama: $\\frac{{{top}}}{{{top_k}}} = {v}$."], f"${v}$", pozitif=True)
    if f == 6:
        n1, n2 = r.randint(10, 35), r.randint(10, 35)
        m1, m2 = r.randint(50, 90), r.randint(50, 90)
        v = F(n1 * m1 + n2 * m2, n1 + n2)
        kontrol(v.denominator == 1 and m1 != m2)
        return Soru(f"{n1} kişilik A sınıfının matematik ortalaması {m1}, {n2} kişilik B sınıfının ortalaması {m2}'dir. İki sınıfın birlikte ortalaması kaçtır?",
                    v, [F(m1 + m2, 2), F(n1 * m1 + n2 * m2, n1 + n2 + 1), max(m1, m2)], [
                        f"A sınıfının puan toplamı: ${n1} \\cdot {m1} = {n1 * m1}$.", f"B sınıfının puan toplamı: ${n2} \\cdot {m2} = {n2 * m2}$.",
                        f"Birleşik ortalama: $\\frac{{{n1 * m1} + {n2 * m2}}}{{{n1 + n2}}} = {v}$."], f"${v}$", pozitif=True)
    if f in (7, 8, 10, 11):
        degerler = sorted(r.sample(range(0, 9), 5))
        frek = [r.randint(1, 9) for _ in degerler]
        n = sum(frek)
        veri = sorted(x for x, k in zip(degerler, frek) for _ in range(k))
        if f in (7, 10):
            v = F(sum(veri), n)
            kontrol(v.denominator in (1, 2, 4, 5))
            ad_ = "aritmetik ortalaması"
            adimlar = [f"Toplam frekans: ${n}$.", f"$\\sum x \\cdot f = {' + '.join(f'{x} \\cdot {k}' for x, k in zip(degerler, frek))} = {sum(veri)}$.",
                       f"Ortalama: $\\frac{{{sum(veri)}}}{{{n}}} = {sayi(v)}$."]
            celd = [F(sum(degerler), 5), statistics.median(veri), max(frek)]
        else:
            v = F(statistics.median(veri)).limit_denominator(2)
            ad_ = "medyanı"
            orta = f"{n // 2 + 1}. veri" if n % 2 else f"{n // 2}. ve {n // 2 + 1}. verilerin ortalaması"
            adimlar = [f"Toplam frekans: ${n}$; medyan sıralı veride {orta} olur.",
                       "Birikimli frekanslar: " + ", ".join(f"{x} → {sum(frek[:i + 1])}" for i, x in enumerate(degerler)) + ".", f"Medyan: ${sayi(v)}$."]
            celd = [F(sum(veri), n).limit_denominator(4), degerler[2], max(degerler)]
        if f in (7, 8):
            tablo = "; ".join(f"{x} kitap: {k} öğrenci" for x, k in zip(degerler, frek))
            return Soru(f"Bir sınıfta öğrencilerin geçen ay okuduğu kitap sayıları şöyledir: {tablo}. Okunan kitap sayılarının {ad_} kaçtır?",
                        v, celd, adimlar, f"${sayi(v)}$")
        return Soru(f"Grafikte bir sınıftaki öğrencilerin geçen ay okuduğu kitap sayılarının frekansları verilmiştir. Okunan kitap sayılarının {ad_} kaçtır?",
                    v, celd, adimlar, f"${sayi(v)}$", verilenler=", ".join(f"{x} kitap: {k} öğrenci" for x, k in zip(degerler, frek)),
                    sekil=("cubuk", dict(etiketler=[str(x) for x in degerler], degerler=frek, xlabel="Kitap sayısı", ylabel="Öğrenci sayısı", deger_yaz=True)))
    if f == 9:
        xs = sorted(r.sample(range(10, 60), r.choice([5, 7])))
        c = r.randint(2, 12)
        med = statistics.median(xs)
        return Soru(f"{liste(xs)} veri grubundaki her veriye {c} eklenirse yeni veri grubunun medyanı kaç olur?", med + c,
                    [med, med * 2, med + 2 * c], ["Her veriye aynı sayı eklendiğinde sıralama değişmez; medyan da o sayı kadar artar.",
                                                  f"Eski medyan: ${med}$.", f"Yeni medyan: ${med} + {c} = {med + c}$."], f"${med + c}$", pozitif=True)
    raise Tekrar()


# ------------------------------------------------------------------ M22 yayılım ölçüleri
def sapma_verisi(r, n=5):
    """Örneklem standart sapması (n − 1 ile) tam sayı olan veri grubu."""
    for _ in range(4000):
        d = [r.randint(-6, 6) for _ in range(n - 1)]
        son = -sum(d)
        if abs(son) > 8:
            continue
        d.append(son)
        kare = sum(x * x for x in d)
        if kare % (n - 1) or kare == 0:
            continue
        s2 = kare // (n - 1)
        s = math.isqrt(s2)
        if s * s == s2:
            ort = r.randint(15, 60)
            return [ort + x for x in d], ort, d, kare, s
    raise Tekrar()


@K.aile(kod="MAT-M22", sinif=10, unite=U6, formlar=14, sekil=(12, 13), kazanim="Yayılım ölçüleri ve kutu grafiği")
def yayilim(r, f):
    if f == 0:
        xs = r.sample(range(12, 99), r.randint(6, 8))
        v = max(xs) - min(xs)
        s = sorted(xs)
        return Soru(f"{liste(xs)} veri grubunun açıklığı kaçtır?", v, [max(xs), s[-2] - s[1], max(xs) - statistics.median(xs)], [
            "Açıklık, en büyük değer ile en küçük değer arasındaki farktır.", f"En büyük değer ${max(xs)}$, en küçük değer ${min(xs)}$.",
            f"Açıklık: ${max(xs)} - {min(xs)} = {v}$."], f"${v}$", pozitif=True)
    if f == 1:
        for _ in range(200):
            s = sorted(r.sample(range(10, 80), 8))
            if (s[1] + s[2]) % 2 == 0 and (s[5] + s[6]) % 2 == 0:
                break
        else:
            raise Tekrar()
        q1, q3 = (s[1] + s[2]) // 2, (s[5] + s[6]) // 2
        xs = s[:]
        r.shuffle(xs)
        return Soru(f"{liste(xs)} veri grubunun çeyrekler açıklığı kaçtır?", q3 - q1, [s[-1] - s[0], q3, F(s[3] + s[4], 2)], [
            f"Veriler sıralanır: {liste(s)}.", f"Alt yarı {liste(s[:4])} olduğundan $Q_1 = \\frac{{{s[1]} + {s[2]}}}{{2}} = {q1}$.",
            f"Üst yarı {liste(s[4:])} olduğundan $Q_3 = \\frac{{{s[5]} + {s[6]}}}{{2}} = {q3}$.", f"Çeyrekler açıklığı: $Q_3 - Q_1 = {q3} - {q1} = {q3 - q1}$."],
                    f"${q3 - q1}$", pozitif=True)
    if f in (2, 3):
        xs, ort, d, kare, s = sapma_verisi(r)
        r.shuffle(xs)
        adimlar = [f"Ortalama: $\\frac{{{' + '.join(map(str, xs))}}}{{5}} = {ort}$.",
                   "Sapmaların kareleri: " + ", ".join(f"$({x} - {ort})^2 = {(x - ort) ** 2}$" for x in xs) + f"; toplam ${kare}$.",
                   f"Varyans: $\\frac{{{kare}}}{{5 - 1}} = {kare // 4}$."]
        if f == 2:
            return Soru(f"{liste(xs)} veri grubunun standart sapması kaçtır? (Standart sapma hesaplanırken $n - 1$ kullanılacaktır.)", s,
                        [s * s, F(kare, 5).limit_denominator(10) if kare % 5 == 0 else s + 1, max(xs) - min(xs)], adimlar + [f"Standart sapma: $\\sqrt{{{s * s}}} = {s}$."],
                        f"${s}$", pozitif=True)
        return Soru(f"{liste(xs)} veri grubunun varyansı kaçtır? (Varyans hesaplanırken $n - 1$ kullanılacaktır.)", s * s,
                    [s, kare, F(kare, 5) if kare % 5 == 0 else s * s + 2], adimlar, f"${s * s}$", pozitif=True)
    if f in (4, 5, 6, 7):
        s = r.randint(2, 9)
        ort = r.randint(10, 60)
        k = r.randint(2, 5)
        c = r.randint(3, 15)
        if f == 4:
            return Soru(f"Standart sapması {s} olan bir veri grubundaki her veriye {c} eklenirse yeni veri grubunun standart sapması kaç olur?", s,
                        [s + c, s * c, c], ["Her veriye aynı sayı eklemek bütün verileri kaydırır; verilerin birbirine uzaklığı değişmez.",
                                            "Bu nedenle standart sapma değişmez.", f"Yeni standart sapma: ${s}$."], f"${s}$", pozitif=True)
        if f == 5:
            return Soru(f"Standart sapması {s} olan bir veri grubundaki her veri {k} ile çarpılıp {c} eklenirse yeni standart sapma kaç olur?", k * s,
                        [k * s + c, s + c, k * k * s], ["Verileri $k$ ile çarpmak standart sapmayı $|k|$ katına çıkarır.", "Sabit sayı eklemek standart sapmayı değiştirmez.",
                                                        f"Yeni standart sapma: ${k} \\cdot {s} = {k * s}$."], f"${k * s}$", pozitif=True)
        if f == 6:
            return Soru(f"Aritmetik ortalaması {ort} olan bir veri grubundaki her veri {k} ile çarpılıp {c} eklenirse yeni aritmetik ortalama kaç olur?", k * ort + c,
                        [k * ort, ort + c, k * (ort + c)], ["Her veri $k$ ile çarpılırsa ortalama da $k$ katına çıkar.", "Her veriye $c$ eklenirse ortalama $c$ artar.",
                                                            f"Yeni ortalama: ${k} \\cdot {ort} + {c} = {k * ort + c}$."], f"${k * ort + c}$", pozitif=True)
        return Soru(f"Varyansı {s * s} olan bir veri grubundaki her veri {k} ile çarpılırsa yeni varyans kaç olur?", k * k * s * s,
                    [k * s * s, k * k * s, s * s + k], ["Verileri $k$ ile çarpmak varyansı $k^2$ katına çıkarır.",
                                                        f"Yeni varyans: ${k}^2 \\cdot {s * s} = {k * k * s * s}$."], f"${k * k * s * s}$", pozitif=True)
    if f == 8:
        a = r.sample(range(20, 90), 6)
        b = r.sample(range(20, 90), 6)
        ra, rb = max(a) - min(a), max(b) - min(b)
        kontrol(ra != rb)
        v = abs(ra - rb)
        return Soru(f"A grubunun verileri {liste(a)}, B grubunun verileri {liste(b)} şeklindedir. İki grubun açıklıkları arasındaki fark kaçtır?", v,
                    [ra + rb, max(ra, rb), abs(max(a) - max(b))], [f"A grubunun açıklığı: ${max(a)} - {min(a)} = {ra}$.", f"B grubunun açıklığı: ${max(b)} - {min(b)} = {rb}$.",
                                                                    f"Fark: $|{ra} - {rb}| = {v}$."], f"${v}$", pozitif=True)
    if f == 9:
        ort = r.randint(50, 80)
        a = [ort + x for x in r.choice([(-2, -1, 0, 1, 2), (-1, -1, 0, 1, 1), (-3, 0, 0, 0, 3), (-2, 0, 0, 0, 2)])]
        b = [ort + x for x in r.choice([(-10, -5, 0, 5, 10), (-12, -4, 0, 4, 12), (-8, -8, 0, 8, 8), (-15, 0, 0, 5, 10)])]
        if r.random() < 0.5:
            a, b, tutarli = b, a, "B"
        else:
            tutarli = "A"
        ka, kb = sum((x - ort) ** 2 for x in a), sum((x - ort) ** 2 for x in b)
        dogru = f"{tutarli} grubu, çünkü standart sapması daha küçüktür"
        digerleri = [f"{'B' if tutarli == 'A' else 'A'} grubu, çünkü standart sapması daha küçüktür", "İki grup eşit tutarlıdır, çünkü ortalamaları eşittir",
                     f"{'B' if tutarli == 'A' else 'A'} grubu, çünkü açıklığı daha büyüktür", f"{tutarli} grubu, çünkü ortalaması daha büyüktür"]
        return Soru(f"Ortalamaları eşit olan iki öğrenci grubunun puanları şöyledir: A: {liste(a)}; B: {liste(b)}. Hangi grup daha tutarlıdır (puanları ortalama çevresinde daha az yayılmıştır)?",
                    cozum=[f"İki grubun ortalaması da ${ort}$.", f"Sapmaların kareleri toplamı: A için ${ka}$, B için ${kb}$.",
                           "Sapmaların kareleri toplamı küçük olan grubun standart sapması küçüktür ve bu grup daha tutarlıdır."], sonuc=dogru, **metin_sec(dogru, digerleri))
    if f in (10, 11):
        q1 = r.randint(10, 40)
        iqr = r.choice(range(4, 30, 2))
        q3 = q1 + iqr
        med = r.randint(q1 + 1, q3 - 1)
        en_k, en_b = q1 - r.randint(2, 10), q3 + r.randint(2, 10)
        ozet = f"en küçük değer {en_k}, birinci çeyrek {q1}, medyan {med}, üçüncü çeyrek {q3}, en büyük değer {en_b}"
        if f == 10:
            return Soru(f"Bir veri grubunun beş sayı özeti şöyledir: {ozet}. Bu veri grubunun çeyrekler açıklığı kaçtır?", iqr, [en_b - en_k, q3 - med, med - q1 if med - q1 != iqr else iqr + 1],
                        ["Çeyrekler açıklığı $Q_3 - Q_1$ farkıdır.", f"$Q_3 - Q_1 = {q3} - {q1} = {iqr}$."], f"${iqr}$", pozitif=True)
        sinir = q3 + F(3, 2) * iqr
        return Soru(f"Bir veri grubunun beş sayı özeti şöyledir: {ozet}. $Q_3 + 1{{,}}5 \\cdot (Q_3 - Q_1)$ değerinden büyük veriler aykırı değer sayıldığına göre bu üst sınır kaçtır?",
                    sinir, [q3 + iqr, sinir + iqr, en_b], [f"Çeyrekler açıklığı: ${q3} - {q1} = {iqr}$.", f"$1{{,}}5 \\cdot {iqr} = {sayi(F(3, 2) * iqr)}$.",
                                                          f"Üst sınır: ${q3} + {sayi(F(3, 2) * iqr)} = {sayi(sinir)}$."], f"${sayi(sinir)}$", pozitif=True)
    if f == 12:
        degerler = list(range(0, 7))
        frek = [r.randint(0, 9) for _ in degerler]
        frek[r.randint(1, 5)] = r.randint(2, 9)
        frek[r.choice([0, 6])] = 0
        dolu = [x for x, k in zip(degerler, frek) if k]
        kontrol(len(dolu) >= 3 and (frek[0] == 0 or frek[-1] == 0))
        v = max(dolu) - min(dolu)
        kontrol(v > 0)
        return Soru("Grafikte bir sınıftaki öğrencilerin evlerindeki kitaplık rafı sayısının frekansları verilmiştir. Bu verinin açıklığı kaçtır?", v,
                    [max(degerler) - min(degerler), max(frek) - min(frek), len(dolu)], [
                        "Frekansı 0 olan değerler veri grubunda yer almaz.", f"Veride bulunan en küçük değer ${min(dolu)}$, en büyük değer ${max(dolu)}$.",
                        f"Açıklık: ${max(dolu)} - {min(dolu)} = {v}$."], f"${v}$",
                    sekil=("cubuk", dict(etiketler=[str(x) for x in degerler], degerler=frek, xlabel="Raf sayısı", ylabel="Öğrenci sayısı", deger_yaz=True)),
                    verilenler=", ".join(f"{x}: {k}" for x, k in zip(degerler, frek)))
    if f == 13:
        a = r.sample(range(40, 100), 5)
        b = r.sample(range(40, 100), 5)
        ra, rb = max(a) - min(a), max(b) - min(b)
        v = ra + rb
        adlar = isim(r, 5)
        return Soru("Tabloda iki sınıftan beşer öğrencinin puanları verilmiştir. A ve B sınıflarının puanlarının açıklıkları toplamı kaçtır?", v,
                    [abs(ra - rb), max(a + b) - min(a + b), ra * 2], [f"A sınıfının açıklığı: ${max(a)} - {min(a)} = {ra}$.", f"B sınıfının açıklığı: ${max(b)} - {min(b)} = {rb}$.",
                                                                     f"Toplam: ${ra} + {rb} = {v}$."], f"${v}$",
                    sekil=("tablo", dict(basliklar=["Öğrenci", "A sınıfı", "B sınıfı"], satirlar=[[f"{i + 1}. öğrenci", x, y] for i, (x, y) in enumerate(zip(a, b))])),
                    verilenler=f"A: {liste(a)}; B: {liste(b)}")
    raise Tekrar()


# ------------------------------------------------------------------ M23 iki değişkenli veri ve hazır veriler
@K.aile(kod="MAT-M23", sinif=11, unite="Hazır Veriler Üzerinde Çalışma", formlar=11, sekil=(9, 10), kazanim="İki değişkenli veri, serpme diyagramı, hazır veri")
def iki_degiskenli(r, f):
    if f == 0:
        n = 6
        xs = sorted(r.sample(range(1, 20), n))
        a = r.choice([2, 3, 4, -2, -3])
        b = r.randint(20, 60)
        ys = [a * x + b + r.choice([-1, 0, 1]) for x in xs]
        dogru = "Pozitif yönde güçlü doğrusal ilişki" if a > 0 else "Negatif yönde güçlü doğrusal ilişki"
        sec = ["Pozitif yönde güçlü doğrusal ilişki", "Negatif yönde güçlü doğrusal ilişki", "Doğrusal ilişki yoktur",
               "Pozitif yönde zayıf ilişki", "Negatif yönde zayıf ilişki"]
        cift = ", ".join(f"({x}, {y})" for x, y in zip(xs, ys))
        return Soru(f"Bir araştırmada iki değişkene ait $(x, y)$ veri çiftleri {cift} olarak elde edilmiştir. Bu verilerin serpme diyagramı çizilirse iki değişken arasındaki ilişki için en uygun yorum hangisidir?",
                    cozum=[f"$x$ değerleri artarken $y$ değerleri düzenli olarak {'artmaktadır' if a > 0 else 'azalmaktadır'}.",
                           "Noktalar bir doğrunun çok yakınında sıralanmaktadır; bu güçlü doğrusal ilişkiyi gösterir.", f"Yorum: {dogru.lower()}."],
                    sonuc=dogru, **metin_sec(dogru, sec))
    if f == 1:
        a, b = r.choice([F(1, 2), 2, 3, F(3, 2), 4, 5]), r.randint(5, 40)
        x0 = r.choice([x for x in range(2, 30) if (a * x).denominator == 1])
        v = a * x0 + b
        bag = r.choice([("haftalık çalışma süresi (saat)", "sınav puanı"), ("reklam harcaması (bin TL)", "satış (bin adet)"),
                        ("günlük antrenman süresi (dakika)", "kondisyon puanı")])
        return Soru(f"Bir araştırmada {bag[0]} ($x$) ile {bag[1]} ($y$) arasındaki ilişki için $y = {sayi(a)}x + {b}$ eğilim doğrusu bulunmuştur. Bu modele göre $x = {x0}$ için tahmin edilen $y$ değeri kaçtır?",
                    v, [a * x0, x0 + b, a * (x0 + b)], ["Tahmin için $x$ değeri modelde yerine yazılır.", f"$y = {sayi(a)} \\cdot {x0} + {b}$.", f"$y = {sayi(a * x0)} + {b} = {sayi(v)}$."],
                    f"${sayi(v)}$")
    if f == 2:
        x1, x2 = sorted(r.sample(range(1, 15), 2))
        a, b = r.choice([2, 3, 4, 5, -2, -3]), r.randint(30, 80)
        y1, y2 = a * x1 + b, a * x2 + b
        x0 = r.choice([x for x in range(1, 20) if x not in (x1, x2)])
        v = a * x0 + b
        return Soru(f"İki değişken arasındaki ilişkinin doğrusal olduğu bilinmektedir. $x = {x1}$ iken $y = {y1}$ ve $x = {x2}$ iken $y = {y2}$ olduğuna göre $x = {x0}$ iken $y$ kaçtır?",
                    v, [y1 + y2 - v if y1 + y2 - v != v else v + a, a * x0, v + b], [f"Eğim: $\\frac{{{y2} - {y1}}}{{{x2} - {x1}}} = {a}$.",
                                                                                     f"Doğru: $y = {a}x + {b}$ (çünkü ${y1} = {a} \\cdot {x1} + {b}$).",
                                                                                     f"$x = {x0}$ için $y = {a} \\cdot {x0} + {b} = {v}$."], f"${v}$")
    if f == 3:
        rr = r.choice([0.99, 0.97, 0.95, 0.93, 0.91, 0.9, 0.88, 0.86, -0.99, -0.96, -0.94, -0.92, -0.9, -0.89, -0.86,
                       0.02, 0.04, 0.07, 0.1, 0.12, -0.03, -0.06, -0.08, -0.11, -0.14, 1.0, -1.0])
        bag = r.choice(["iki değişken", "$X$ ve $Y$ değişkenleri", "iki farklı testten alınan puanlar", "iki deney ölçümü", "iki nicel değişken"])
        if abs(rr) == 1.0:
            dogru = "Tam (mükemmel) pozitif doğrusal ilişki" if rr > 0 else "Tam (mükemmel) negatif doğrusal ilişki"
        elif abs(rr) >= 0.85:
            dogru = "Güçlü pozitif doğrusal ilişki" if rr > 0 else "Güçlü negatif doğrusal ilişki"
        else:
            dogru = "Doğrusal ilişki yok denecek kadar zayıf"
        sec = ["Güçlü pozitif doğrusal ilişki", "Güçlü negatif doğrusal ilişki", "Doğrusal ilişki yok denecek kadar zayıf",
               "Tam (mükemmel) pozitif doğrusal ilişki", "Tam (mükemmel) negatif doğrusal ilişki"]
        rs = f"{rr:.2f}".replace(".", "{,}")
        return Soru(f"Bir veri grubunda {bag} arasındaki korelasyon katsayısı $r = {rs}$ olarak hesaplanmıştır. Bu değer için en uygun yorum hangisidir?",
                    cozum=["Korelasyon katsayısı $-1$ ile $1$ arasındadır; işareti ilişkinin yönünü, mutlak değeri gücünü gösterir.",
                           "Mutlak değeri 1'e yakın değerler güçlü, 0'a yakın değerler zayıf doğrusal ilişkiyi gösterir; $|r| = 1$ tam doğrusal ilişkidir.",
                           f"$r = {rs}$ için yorum: {dogru.lower()}."], sonuc=dogru, **metin_sec(dogru, sec))
    if f in (4, 5):
        satir = ["Kız", "Erkek"]
        sutun = r.choice([("Basketbol", "Voleybol", "Yüzme"), ("Resim", "Müzik", "Tiyatro"), ("Otobüs", "Yürüyerek", "Servis")])
        t = [[r.randint(4, 30) for _ in range(3)] for _ in range(2)]
        i, j = r.randrange(2), r.randrange(3)
        if f == 4:
            pay, payda = t[i][j], sum(t[i])
            soru = f"{satir[i].lower()} öğrencilerin yüzde kaçı \"{sutun[j]}\" seçeneğini tercih etmiştir?"
            acik = f"{satir[i]} öğrencilerin toplamı: ${'+'.join(map(str, t[i]))} = {payda}$."
        else:
            pay, payda = t[i][j], t[0][j] + t[1][j]
            soru = f"\"{sutun[j]}\" seçeneğini tercih edenlerin yüzde kaçı {satir[i].lower()} öğrencidir?"
            acik = f"\"{sutun[j]}\" tercih edenlerin toplamı: ${t[0][j]} + {t[1][j]} = {payda}$."
        v = F(pay * 100, payda)
        kontrol(v.denominator in (1, 2, 4, 5))
        tablo = "; ".join(f"{s}: " + ", ".join(f"{c} {t[a][b]}" for b, c in enumerate(sutun)) for a, s in enumerate(satir))
        return Soru(f"Bir okulda yapılan ankete göre iki yönlü tablo şöyledir — {tablo}. Buna göre {soru}", v,
                    [F(pay * 100, sum(map(sum, t))), F(pay * 100, payda + pay), v + 10], [acik, f"Oran: $\\frac{{{pay}}}{{{payda}}}$.",
                                                                                         f"Yüzde: $\\frac{{{pay}}}{{{payda}}} \\cdot 100 = {sayi(v)}$."], f"Yüzde ${sayi(v)}$", pozitif=True)
    if f in (6, 7):
        y1 = r.randint(2015, 2020)
        yillar = list(range(y1, y1 + 5))
        d = [r.randrange(200, 900, 20) for _ in yillar]
        i, j = sorted(r.sample(range(5), 2))
        if f == 6:
            v = F((d[j] - d[i]) * 100, d[i])
            kontrol(v.denominator in (1, 2, 4, 5) and d[j] != d[i])
            return Soru(f"Bir şehirdeki bisiklet yolu uzunluğunun (km) yıllara göre değerleri şöyledir: {', '.join(f'{a}: {b}' for a, b in zip(yillar, d))}. {yillar[i]} yılından {yillar[j]} yılına uzunluk yüzde kaç değişmiştir? (Azalma negatif yazılır.)",
                        v, [d[j] - d[i], F((d[j] - d[i]) * 100, d[j]), -v], [f"Değişim: ${d[j]} - {d[i]} = {d[j] - d[i]}$.", f"Yüzde değişim: $\\frac{{{d[j] - d[i]}}}{{{d[i]}}} \\cdot 100 = {sayi(v)}$."],
                        f"Yüzde ${sayi(v)}$")
        v = F(d[j] - d[i], j - i)
        kontrol(v.denominator == 1 and v != 0)
        return Soru(f"Bir şehirdeki bisiklet yolu uzunluğunun (km) yıllara göre değerleri şöyledir: {', '.join(f'{a}: {b}' for a, b in zip(yillar, d))}. {yillar[i]}–{yillar[j]} döneminde uzunluk yılda ortalama kaç km değişmiştir?",
                    v, [d[j] - d[i], F(d[j] - d[i], j - i + 1), F(d[j], j - i)], [f"Toplam değişim: ${d[j]} - {d[i]} = {d[j] - d[i]}$ km.", f"Geçen süre: ${yillar[j]} - {yillar[i]} = {j - i}$ yıl.",
                                                                                  f"Yıllık ortalama değişim: $\\frac{{{d[j] - d[i]}}}{{{j - i}}} = {v}$ km."], f"${v}$")
    if f == 8:
        a = r.choice([2, 3, 4, 5])
        b = r.randint(10, 40)
        x0 = r.randint(15, 40)
        y0 = a * x0 + b
        hata = r.choice([-6, -5, -4, 4, 5, 6])
        gozlenen = y0 + hata
        return Soru(f"Bir veri grubu için eğilim doğrusu $y = {a}x + {b}$ bulunmuştur. $x = {x0}$ için gözlenen değer ${gozlenen}$ olduğuna göre gözlenen değer ile modelin tahmini arasındaki fark (gözlenen − tahmin) kaçtır?",
                    hata, [-hata, y0, gozlenen - a * x0], [f"Model tahmini: $y = {a} \\cdot {x0} + {b} = {y0}$.", f"Fark: ${gozlenen} - {y0} = {hata}$."], f"${hata}$")
    if f == 9:
        a = r.choice([2, 3, -2, -3, 4])
        b = r.randint(20, 50)
        xs = sorted(r.sample(range(1, 12), 6))
        ys = [a * x + b for x in xs]
        x0 = r.choice([x for x in range(1, 14) if x not in xs])
        v = a * x0 + b
        return Soru(f"Serpme diyagramındaki noktaların hepsi kesikli çizgiyle gösterilen eğilim doğrusu üzerindedir. Bu doğruya göre $x = {x0}$ için $y$ kaçtır?",
                    v, [v + a, v - a, a * x0], [f"Grafikteki noktalar: {', '.join(f'({x}, {y})' for x, y in zip(xs[:3], ys[:3]))}, …",
                                                f"Eğim: $\\frac{{{ys[1]} - {ys[0]}}}{{{xs[1]} - {xs[0]}}} = {a}$; doğru $y = {a}x + {b}$.", f"$x = {x0}$ için $y = {v}$."], f"${v}$",
                    sekil=("nokta", dict(xs=xs, ys=ys, xlabel="x", ylabel="y", dogru=(a, b))),
                    verilenler=", ".join(f"({x}, {y})" for x, y in zip(xs, ys)))
    if f == 10:
        yillar = [str(y) for y in range(2019, 2025)]
        a = [r.randrange(20, 80, 5) for _ in yillar]
        b = [r.randrange(20, 80, 5) for _ in yillar]
        fark = [abs(x - y) for x, y in zip(a, b)]
        kontrol(fark.count(max(fark)) == 1)
        i = fark.index(max(fark))
        v = int(yillar[i])
        return Soru("Çizgi grafiğinde iki ürünün yıllara göre satış miktarları (bin adet) verilmiştir. İki ürünün satışları arasındaki farkın en büyük olduğu yıl hangisidir?",
                    v, [int(yillar[(i + 1) % 6]), int(yillar[(i + 2) % 6]), int(yillar[(i + 3) % 6])],
                    ["Her yıl için satışlar arasındaki fark hesaplanır: " + ", ".join(f"{y}: $|{x} - {z}| = {d}$" for y, x, z, d in zip(yillar, a, b, fark)) + ".",
                     f"En büyük fark ${max(fark)}$ ile {yillar[i]} yılındadır."], f"${v}$",
                    sekil=("cizgi", dict(xs=yillar, seriler=[(a, "A ürünü", "-o"), (b, "B ürünü", "--s")], ylabel="Satış (bin adet)", yadim=5)),
                    verilenler="; ".join(f"{y}: A {x}, B {z}" for y, x, z in zip(yillar, a, b)), sirali=False,
                    secenekler=[v] + [int(y) for y in yillar if int(y) != v], bicim=lambda x: m(str(x)))
    raise Tekrar()
