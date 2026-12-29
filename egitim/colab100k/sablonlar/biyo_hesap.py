"""Biyoloji — hesaplama ve grafik okuma aileleri (tüm sonuçlar kodla hesaplanır)."""
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from .biyo import KAYIT as K
from .ortak import kontrol


def ri(r, a, b):
    return r.randint(a, b)


def kat(dogru, r, havuz):
    y = [x for x in dict.fromkeys(havuz) if x != dogru]
    kontrol(len(y) >= 4)
    return dict(secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False)


@K.aile(kod="9.2", sinif=9, unite="Hücre", kazanim="Mikroskop ve büyütme hesapları", formlar=10, sekil=(8, 9))
def mikroskop(r, f):
    ok = r.choice([5, 10, 15, 20])
    ob = r.choice([4, 10, 40, 100])
    B = ok * ob
    if f == 0:
        return Soru(f"Oküler merceği {ok}×, objektif merceği {ob}× olan bir ışık mikroskobunun toplam büyütmesi kaçtır?", B, [ok + ob, B * 2, B // 2 if B % 2 == 0 else B + 5, ob], ["Toplam büyütme = oküler × objektif.", f"${ok} \\cdot {ob} = {B}$."], f"${B}$")
    if f == 1:
        return Soru(f"Toplam büyütmesi {B}× olan bir mikroskopta oküler mercek {ok}× ise objektif mercek kaç×'tır?", ob, [B - ok, ok, ob * 2, B], ["Objektif = toplam büyütme ÷ oküler.", f"${B} \\div {ok} = {ob}$."], f"${ob}$")
    if f == 2:
        return Soru(f"Toplam büyütmesi {B}× olan bir mikroskopta objektif mercek {ob}× ise oküler mercek kaç×'tır?", ok, [B - ob if B - ob > 0 else ok + 5, ob, ok * 2, B], ["Oküler = toplam büyütme ÷ objektif.", f"${B} \\div {ob} = {ok}$."], f"${ok}$")
    gercek = ri(r, 2, 50)
    gor = gercek * B
    if f in (3, 4):
        if f == 3:
            return Soru(f"{B}× büyütmeyle incelenen bir hücrenin görüntüsü {sayi(F(gor, 1000))} mm uzunluğundadır. Hücrenin gerçek boyu kaç mikrometredir (µm)?", gercek,
                        [gor, gercek * 10, F(gercek, 10), gercek * 2], [f"Görüntü ${sayi(F(gor, 1000))}$ mm $= {gor}$ µm.", f"Gerçek boy $= {gor} \\div {B} = {gercek}$ µm."], f"${gercek}$ µm", bicim=lambda t: m(sayi(t)) + " µm", pozitif=True)
        return Soru(f"Gerçek boyu {gercek} µm olan bir hücre {B}× büyütmeyle incelendiğinde görüntüsü kaç mm olur?", F(gor, 1000), [F(gor, 100), F(gor, 10000), F(gercek, 1000), F(gor * 2, 1000)],
                    [f"Görüntü $= {gercek} \\cdot {B} = {gor}$ µm.", f"$1$ mm $= 1000$ µm ⇒ ${sayi(F(gor, 1000))}$ mm."], f"${sayi(F(gor, 1000))}$ mm", bicim=lambda t: m(sayi(t)) + " mm", pozitif=True)
    if f in (5, 6):
        ob1, ob2 = sorted(r.sample([4, 10, 40, 100], 2))
        hucre_dar = ri(r, 2, 6) * (ob2 // ob1 if ob2 % ob1 == 0 else 1)
        kontrol(ob2 % ob1 == 0)
        n1 = hucre_dar * (ob2 // ob1)
        if f == 5:
            return Soru(f"Oküler değişmeden {ob1}× objektifle bakıldığında görüş alanının çapı boyunca {n1} hücre sıralanıyor. Objektif {ob2}× yapılırsa çap boyunca kaç hücre görülür?", F(n1 * ob1, ob2),
                        [n1 * ob2 // ob1, n1, F(n1, 2), n1 + ob2 - ob1], ["Büyütme $k$ katına çıkınca çap boyunca görülen hücre sayısı $k$'ya bölünür.", f"${n1} \\div {ob2 // ob1} = {sayi(F(n1 * ob1, ob2))}$."],
                        f"${sayi(F(n1 * ob1, ob2))}$", pozitif=True)
        return Soru(f"Oküler değişmeden {ob2}× objektifle bakıldığında görüş alanının çapı boyunca {hucre_dar} hücre sıralanıyor. Objektif {ob1}× yapılırsa çap boyunca kaç hücre görülür?", hucre_dar * ob2 // ob1,
                    [hucre_dar, F(hucre_dar * ob1, ob2) if hucre_dar * ob1 % ob2 else hucre_dar + 1, hucre_dar * 2, hucre_dar * ob2], ["Büyütme azalınca görüş alanı genişler; hücre sayısı büyütme oranı kadar artar.", f"${hucre_dar} \\cdot {ob2 // ob1} = {hucre_dar * ob2 // ob1}$."],
                    f"${hucre_dar * ob2 // ob1}$", pozitif=True)
    if f == 7:
        ob1 = r.choice([4, 10])
        k = r.choice([2, 4, 10])
        return Soru(f"Oküler merceği {ok}× olan bir mikroskopta objektif mercek {ob1}×'ten {ob1 * k}×'e değiştiriliyor. Toplam büyütme {ok * ob1}×'ten kaç×'e çıkar?", ok * ob1 * k, [ok * ob1 + k, ok * ob1 * k * 2, ok + ob1 * k, ob1 * k], [f"Yeni büyütme $= {ok} \\cdot {ob1 * k} = {ok * ob1 * k}$."], f"${ok * ob1 * k}$")
    oks = r.sample([5, 10, 15, 20], 3)
    obs = r.sample([4, 10, 40, 100], 3)
    buy = [a * b for a, b in zip(oks, obs)]
    kontrol(len(set(buy)) == 3)
    sek = ("tablo", dict(basliklar=["Mikroskop", "Oküler", "Objektif"], satirlar=[["K", f"{oks[0]}×", f"{obs[0]}×"], ["L", f"{oks[1]}×", f"{obs[1]}×"], ["M", f"{oks[2]}×", f"{obs[2]}×"]]))
    ver = "; ".join(f"{h}: oküler {a}×, objektif {b}×" for h, a, b in zip("KLM", oks, obs)) + "."
    if f == 8:
        en = "KLM"[buy.index(max(buy))]
        return Soru("Tabloda üç mikroskobun mercek büyütmeleri verilmiştir. Toplam büyütmesi en fazla olan mikroskop hangisidir?", cozum=[", ".join(f"{h}: {b}×" for h, b in zip("KLM", buy)) + "."], sonuc=en, dogru=en,
                    secenekler=["K", "L", "M", "K ve L eşit", "Hepsi eşit"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    i = r.randrange(3)
    return Soru(f"Tabloda üç mikroskobun mercek büyütmeleri verilmiştir. {'KLM'[i]} mikroskobunun toplam büyütmesi kaçtır?", buy[i], [oks[i] + obs[i], buy[(i + 1) % 3], buy[(i + 2) % 3], buy[i] * 2],
                [f"${oks[i]} \\cdot {obs[i]} = {buy[i]}$."], f"${buy[i]}$", sekil=sek, verilenler=ver)


@K.aile(kod="10.3", sinif=10, unite="Ekosistem Ekolojisi", kazanim="Besin zinciri ve enerji akışı", formlar=10, sekil=(7, 8, 9))
def enerji_akisi(r, f):
    E0 = ri(r, 1, 9) * 10 ** ri(r, 4, 6)
    adlar = r.choice([["Ot", "Çekirge", "Kurbağa", "Yılan", "Kartal"], ["Alg", "Su piresi", "Küçük balık", "Büyük balık", "Balıkçıl"], ["Buğday", "Fare", "Yılan", "Şahin", "Kartal"],
                      ["Yonca", "Tavşan", "Tilki", "Kurt", "Ayı"]])
    if f in (0, 1, 2):
        k = ri(r, 1, 3)
        v = F(E0, 10 ** k)
        return Soru(f"Bir besin zincirinde üreticilerin ({adlar[0].lower()}) bağladığı enerji {E0} kJ'dür. Her basamağa bir önceki basamaktaki enerjinin %10'u aktarıldığına göre {adlar[k].lower()} basamağına kaç kJ enerji ulaşır? (Zincir: {' → '.join(adlar[:k + 1])})",
                    v, [v * 10, v / 10, F(E0, 10 * k), v * 2], [f"{k} basamak aktarım: ${E0} \\cdot (0{{,}}1)^{{{k}}} = {sayi(v)}$ kJ."], f"${sayi(v)}$ kJ", bicim=lambda t: m(sayi(t)) + " kJ", pozitif=True)
    if f in (3, 4):
        k = ri(r, 1, 3)
        hedef = ri(r, 1, 9) * 10 ** ri(r, 1, 3)
        v = hedef * 10 ** k
        return Soru(f"Zincir {' → '.join(adlar[:k + 1])} biçimindedir. {adlar[k]} basamağının {hedef} kJ enerji alabilmesi için üreticilerin en az kaç kJ enerji bağlaması gerekir? (Aktarım %10)",
                    v, [v // 10, v * 10, hedef * 10 * k, hedef * k], [f"Her basamakta enerji 10'a bölündüğünden geriye doğru 10 ile çarpılır.", f"${hedef} \\cdot 10^{{{k}}} = {v}$ kJ."], f"${v}$ kJ", bicim=lambda t: m(sayi(t)) + " kJ")
    if f == 5:
        k = ri(r, 2, 4)
        return Soru(f"{' → '.join(adlar[:k + 1])} besin zincirinde {adlar[k].lower()} kaçıncı dereceden tüketicidir?", k, [k + 1, k - 1, 1 if k != 1 else 4, 5 if k != 5 else 2], ["Üretici 1. basamaktır; birincil tüketici 2. basamaktadır.", f"{adlar[k]} {k}. dereceden tüketicidir."], f"${k}$")
    if f == 6:
        uz = ri(r, 4, 5)
        zin = adlar[:uz]
        tip = r.choice(["biyokütlesi (toplam canlı kütlesi) genellikle en fazla", "kullanılabilir toplam enerjisi en fazla", "kullanılabilir toplam enerjisi en az"])
        dogru = zin[-1] if tip.endswith("en az") else zin[0]
        return Soru(f"{' → '.join(zin)} besin zincirinde {tip} olan basamak hangisidir?", cozum=["Enerji ve biyokütle üreticilerden üst basamaklara doğru azalır.", f"Cevap: {dogru}."], sonuc=dogru, dogru=dogru,
                    secenekler=zin + (["Hepsi eşit"] if uz == 4 else []), bicim=lambda t: t, sirali=False)
    deg = [E0 // 10 ** i for i in range(4)]
    sek = ("cubuk", dict(etiketler=adlar[:4], degerler=deg, ylabel="enerji (kJ)", deger_yaz=True))
    ver = ", ".join(f"{a}: {d} kJ" for a, d in zip(adlar, deg)) + "."
    if f == 7:
        return Soru(f"Grafikte bir besin zincirindeki basamakların enerji miktarları verilmiştir. Bir basamaktan sonrakine enerjinin yüzde kaçı aktarılmıştır?", 10, [1, 90, 50, 20],
                    [f"${deg[1]} \\div {deg[0]} = 0{{,}}1$ ⇒ %10."], "%$10$", bicim=lambda t: "%" + m(str(t)), sekil=sek, verilenler=ver)
    if f == 8:
        v = deg[0] - deg[1]
        return Soru(f"Grafikte bir besin zincirindeki basamakların enerji miktarları verilmiştir. {adlar[0]} basamağındaki enerjinin kaç kJ'ü {adlar[1].lower()} basamağına aktarılmamıştır?", v, [deg[1], deg[0], deg[1] - deg[2], v // 10],
                    [f"${deg[0]} - {deg[1]} = {v}$ kJ (solunum, ısı ve ayrıştırıcılara geçen kısım)."], f"${v}$ kJ", bicim=lambda t: m(sayi(t)) + " kJ", sekil=sek, verilenler=ver)
    dogru = adlar[3]
    return Soru("Grafikte bir besin zincirindeki basamakların enerji miktarları verilmiştir. Kullanabildiği enerji en az olan canlı hangisidir?", cozum=["Enerji her basamakta azalır; en az enerji en üst basamaktadır."], sonuc=dogru, dogru=dogru,
                secenekler=adlar[:4] + ["Hepsi eşit"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)


@K.aile(kod="10.3", sinif=10, unite="Popülasyon Ekolojisi", kazanim="Popülasyon büyüklüğü ve yoğunluğu", formlar=8, sekil=(5, 6, 7))
def populasyon(r, f):
    N = ri(r, 10, 200) * 10
    d, o, g, c = ri(r, 5, 80), ri(r, 5, 80), ri(r, 0, 40), ri(r, 0, 40)
    yeni = N + d + g - o - c
    if f in (0, 1):
        soru = (f"Başlangıçta {N} bireyden oluşan bir popülasyonda bir yıl içinde {d} doğum, {o} ölüm, {g} göç ile gelme ve {c} göç ile ayrılma olmuştur. Yıl sonunda popülasyon kaç bireydir?" if f == 0 else
                f"Bir yıl içinde {d} bireyin doğduğu, {o} bireyin öldüğü, {g} bireyin göçle katıldığı ve {c} bireyin göçle ayrıldığı bir popülasyonda yıl başında {N} birey vardır. Yıl sonundaki birey sayısı kaçtır?")
        return Soru(soru, yeni, [N + d + o - g - c, N + d - o, N - d + o + g - c, yeni + 2 * c if c else yeni + 10], [f"Değişim = doğum + gelen göç − ölüm − giden göç = ${d} + {g} - {o} - {c} = {d + g - o - c}$.", f"${N} + ({d + g - o - c}) = {yeni}$."], f"${yeni}$")
    if f == 2:
        alan = ri(r, 2, 50)
        kontrol(N % alan == 0)
        v = N // alan
        return Soru(f"{alan} km²'lik bir alanda {N} bireylik bir popülasyon yaşamaktadır. Popülasyon yoğunluğu kaç birey/km²'dir?", v, [N * alan, v * 2, v + alan, N - alan], ["Yoğunluk = birey sayısı ÷ alan.", f"${N} \\div {alan} = {v}$."], f"${v}$")
    if f == 3:
        yuz = r.choice([5, 10, 20, 25, 50])
        v = N * (100 + yuz) // 100
        kontrol(N * yuz % 100 == 0)
        return Soru(f"{N} bireylik bir popülasyon bir yılda %{yuz} büyüyor. Yıl sonunda kaç birey olur?", v, [N + yuz, N * yuz // 100, v + N * yuz // 100, N], [f"Artış: ${N} \\cdot {yuz} \\div 100 = {N * yuz // 100}$.", f"${N} + {N * yuz // 100} = {v}$."], f"${v}$")
    if f == 4:
        dogru = "Popülasyon büyür." if d + g > o + c else ("Popülasyon küçülür." if d + g < o + c else "Popülasyon büyüklüğü değişmez.")
        return Soru(f"Bir popülasyonda belirli bir sürede {d} doğum, {o} ölüm, {g} göçle katılım ve {c} göçle ayrılma gerçekleşmiştir. Bu süre için aşağıdakilerden hangisi doğrudur?", cozum=[f"Artışlar ${d + g}$, azalışlar ${o + c}$.", dogru], sonuc=dogru, dogru=dogru,
                    secenekler=["Popülasyon büyür.", "Popülasyon küçülür.", "Popülasyon büyüklüğü değişmez.", "Popülasyon yok olur.", "Yoğunluk iki katına çıkar."], bicim=lambda t: t, sirali=False)
    K_ = ri(r, 6, 40) * 50
    ts = list(range(0, 13, 2))
    ys = [round(K_ / (1 + 19 * 0.42 ** t)) for t in ts]
    sek = ("fonksiyon", dict(egriler=[(ts, ys, "-o")], xlim=(0, 13), ylim=(0, K_ * 1.25), xtik=ts, ytik=[0, K_ // 2, K_], xlabel="zaman (ay)", ylabel="birey sayısı"))
    ver = "Değerler: " + ", ".join(f"{t}. ay {y}" for t, y in zip(ts, ys)) + "."
    if f == 5:
        return Soru("Verilen büyüme eğrisine göre bu ortamın uzun vadede barındırabileceği en fazla birey sayısı (taşıma kapasitesi) yaklaşık kaçtır?", K_, [K_ // 2, K_ * 2, ys[2], K_ + 100 if K_ + 100 != K_ * 2 else K_ + 200],
                    ["Eğrinin yataylaştığı değer taşıma kapasitesidir.", f"Yaklaşık ${K_}$ birey."], f"${K_}$", sekil=sek, verilenler=ver)
    if f == 6:
        dogru = "S biçimli (lojistik) büyüme"
        return Soru("Grafikte sınırlı kaynaklı bir ortamdaki popülasyonun büyüme eğrisi verilmiştir. Bu büyüme biçimi aşağıdakilerden hangisidir?", cozum=["Başta yavaş, sonra hızlı artan ve taşıma kapasitesinde duran eğri S biçimlidir."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru, "J biçimli (üstel) büyüme", "Sürekli azalan büyüme", "Doğrusal büyüme", "Dalgalanan büyüme"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    i = r.randrange(1, 6)
    return Soru(f"Grafikte bir popülasyonun büyüme eğrisi verilmiştir. {ts[i]}. ayda popülasyon yaklaşık kaç bireydir?", ys[i], [ys[i - 1], ys[i + 1], K_, ys[i] * 2 if ys[i] * 2 != K_ else ys[i] + 50],
                ["Değer grafikten okunur."], f"${ys[i]}$", sekil=sek, verilenler=ver)


@K.aile(kod="11.2", sinif=11, unite="Dolaşım ve Solunum Sistemleri", kazanim="Kalp debisi ve solunum hacmi hesapları", formlar=8, sekil=(6, 7))
def debi(r, f):
    atim = ri(r, 50, 100)
    nabiz = ri(r, 55, 100)
    Q = atim * nabiz
    if f == 0:
        return Soru(f"Atım hacmi {atim} mL, nabzı dakikada {nabiz} olan bir kişinin kalp debisi kaç mL/dk'dir?", Q, [atim + nabiz, Q * 2, Q // 2, Q + atim], ["Kalp debisi = atım hacmi × nabız.", f"${atim} \\cdot {nabiz} = {Q}$ mL/dk."], f"${Q}$ mL/dk", bicim=lambda t: m(sayi(t)) + " mL/dk")
    if f == 1:
        return Soru(f"Kalp debisi {Q} mL/dk olan bir kişinin nabzı dakikada {nabiz} ise atım hacmi kaç mL'dir?", atim, [nabiz, Q - nabiz, atim * 2, atim + 10], [f"Atım hacmi $= {Q} \\div {nabiz} = {atim}$ mL."], f"${atim}$ mL", bicim=lambda t: m(sayi(t)) + " mL")
    if f == 2:
        return Soru(f"Kalp debisi {Q} mL/dk ve atım hacmi {atim} mL olan bir kişinin nabzı dakikada kaçtır?", nabiz, [atim, Q - atim, nabiz * 2, nabiz + 10], [f"Nabız $= {Q} \\div {atim} = {nabiz}$."], f"${nabiz}$")
    sh = ri(r, 4, 7) * 100
    sayi_ = ri(r, 10, 20)
    V = sh * sayi_
    if f == 3:
        return Soru(f"Soluk hacmi {sh} mL olan bir kişi dakikada {sayi_} kez soluk alıyor. Dakikalık solunum hacmi kaç mL'dir?", V, [sh + sayi_, V * 2, V // 2 if V % 2 == 0 else V + 100, V + sh], [f"${sh} \\cdot {sayi_} = {V}$ mL."], f"${V}$ mL", bicim=lambda t: m(sayi(t)) + " mL")
    if f == 4:
        return Soru(f"Dakikalık solunum hacmi {V} mL olan bir kişi dakikada {sayi_} kez soluk alıyorsa soluk hacmi kaç mL'dir?", sh, [sayi_ * 10, V - sayi_, sh * 2, sh + 100], [f"${V} \\div {sayi_} = {sh}$ mL."], f"${sh}$ mL", bicim=lambda t: m(sayi(t)) + " mL")
    if f == 5:
        dk = ri(r, 2, 10)
        v = nabiz * dk
        return Soru(f"Nabzı dakikada {nabiz} olan bir kişinin kalbi {dk} dakikada kaç kez atar?", v, [nabiz + dk, v + nabiz, v - nabiz, nabiz * (dk + 1) + 1], [f"${nabiz} \\cdot {dk} = {v}$."], f"${v}$")
    kisiler = r.sample(["Ali", "Ece", "Can", "Duru", "Mert", "Zeynep"], 3)
    veri = [(ri(r, 50, 100), ri(r, 55, 100)) for _ in range(3)]
    debiler = [a * b for a, b in veri]
    kontrol(len(set(debiler)) == 3)
    sek = ("tablo", dict(basliklar=["Kişi", "Atım hacmi (mL)", "Nabız (/dk)"], satirlar=[[k, a, b] for k, (a, b) in zip(kisiler, veri)]))
    ver = "; ".join(f"{k}: {a} mL, {b}/dk" for k, (a, b) in zip(kisiler, veri)) + "."
    if f == 6:
        en = kisiler[debiler.index(max(debiler))]
        return Soru("Tabloda üç kişinin atım hacmi ve nabız değerleri verilmiştir. Kalp debisi en yüksek olan kişi kimdir?", cozum=[", ".join(f"{k}: {d} mL/dk" for k, d in zip(kisiler, debiler)) + "."], sonuc=en, dogru=en,
                    secenekler=kisiler + ["Hepsi eşit", "Belirlenemez"], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    i = r.randrange(3)
    return Soru(f"Tabloda üç kişinin atım hacmi ve nabız değerleri verilmiştir. {kisiler[i]} adlı kişinin kalp debisi kaç mL/dk'dir?", debiler[i], [veri[i][0] + veri[i][1], debiler[(i + 1) % 3], debiler[(i + 2) % 3], debiler[i] * 2],
                [f"${veri[i][0]} \\cdot {veri[i][1]} = {debiler[i]}$ mL/dk."], f"${debiler[i]}$ mL/dk", bicim=lambda t: m(sayi(t)) + " mL/dk", sekil=sek, verilenler=ver)


@K.aile(kod="12.2", sinif=12, unite="Canlılarda Enerji Dönüşümleri", kazanim="Fotosentez, solunum ve fermantasyon denklemleri", formlar=10, sekil=(8, 9))
def enerji_denklem(r, f):
    n = ri(r, 1, 40)
    if f == 0:
        return Soru(f"Fotosentez denklemine ($6CO_2 + 6H_2O \\rightarrow C_6H_{{12}}O_6 + 6O_2$) göre {n} molekül glikoz üretildiğinde kaç molekül O₂ açığa çıkar?", 6 * n, [n, 12 * n, 3 * n, 6 * n + 6], [f"1 glikoz için 6 O₂: ${6} \\cdot {n} = {6 * n}$."], f"${6 * n}$")
    if f == 1:
        return Soru(f"Fotosentez denklemine ($6CO_2 + 6H_2O \\rightarrow C_6H_{{12}}O_6 + 6O_2$) göre {6 * n} molekül CO₂ kullanıldığında en fazla kaç molekül glikoz üretilir?", n, [6 * n, 36 * n, 2 * n, n + 6], [f"6 CO₂ ⇒ 1 glikoz: ${6 * n} \\div 6 = {n}$."], f"${n}$")
    if f == 2:
        return Soru(f"Oksijenli solunumda ($C_6H_{{12}}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O$) {n} molekül glikozun tamamen yıkılması için kaç molekül O₂ gerekir?", 6 * n, [n, 12 * n, 2 * n, 6 * n + 1], [f"${6} \\cdot {n} = {6 * n}$ O₂."], f"${6 * n}$")
    if f == 3:
        return Soru(f"Etil alkol fermantasyonunda 1 glikozdan 2 etil alkol ve 2 CO₂ oluşur. {n} glikoz bu yolla yıkıldığında kaç molekül CO₂ oluşur?", 2 * n, [n, 6 * n, 4 * n, 2 * n + 2], [f"${2} \\cdot {n} = {2 * n}$ CO₂."], f"${2 * n}$")
    if f == 4:
        return Soru(f"Glikolizde 1 glikozdan net 2 ATP elde edilir. {n} glikoz glikolizle yıkıldığında net kaç ATP kazanılır?", 2 * n, [n, 4 * n, 38 * n, 2 * n + 2], [f"${2} \\cdot {n} = {2 * n}$ ATP."], f"${2 * n}$")
    if f == 5:
        return Soru(f"Glikolizde 1 glikozdan 2 pirüvat oluşur. {2 * n} pirüvat oluşması için en az kaç glikoz yıkılmalıdır?", n, [2 * n, 4 * n, n + 2, 6 * n], [f"${2 * n} \\div 2 = {n}$."], f"${n}$")
    if f == 6:
        return Soru(f"Laktik asit fermantasyonunda 1 glikozdan 2 laktik asit ve net 2 ATP oluşur. {n} glikozdan kaç laktik asit molekülü oluşur?", 2 * n, [n, 4 * n, 2 * n + 2, 3 * n], [f"${2} \\cdot {n} = {2 * n}$."], f"${2 * n}$")
    if f == 7:
        return Soru(f"Oksijenli solunumda ($C_6H_{{12}}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O$) {n} molekül glikoz tamamen yıkıldığında kaç molekül su oluşur?", 6 * n, [n, 12 * n, 2 * n, 6 * n + 6], [f"1 glikoz başına 6 H₂O: ${6} \\cdot {n} = {6 * n}$."], f"${6 * n}$")
    olc = [(ri(r, 1, 9), r.choice(["fotosentez", "oksijenli solunum", "etil alkol fermantasyonu"])) for _ in range(3)]
    kontrol(len({o[1] for o in olc}) == 3)
    sek = ("tablo", dict(basliklar=["Tüp", "Olay", "Glikoz sayısı"], satirlar=[[h, o[1], o[0]] for h, o in zip("XYZ", olc)], genislik=[0.14, 0.56, 0.30]))
    ver = "; ".join(f"{h}: {o[1]}, {o[0]} glikoz" for h, o in zip("XYZ", olc)) + "."
    co2 = {"fotosentez": 0, "oksijenli solunum": 6, "etil alkol fermantasyonu": 2}
    if f == 8:
        top = sum(o[0] * co2[o[1]] for o in olc)
        return Soru("Tabloda üç tüpte gerçekleşen olaylar ve ilgili glikoz sayıları verilmiştir. Fotosentezde glikoz üretilir; solunum ve fermantasyonda glikoz kullanılır. Toplam kaç molekül CO₂ açığa çıkar?",
                    top, [top + 6, top * 2 if top else 6, sum(o[0] for o in olc), top - 2 if top > 2 else top + 3], ["Oksijenli solunumda 1 glikoz → 6 CO₂, etil alkol fermantasyonunda 1 glikoz → 2 CO₂; fotosentez CO₂ açığa çıkarmaz.", f"Toplam ${top}$."], f"${top}$", sekil=sek, verilenler=ver)
    o2 = sum(o[0] * 6 for o in olc if o[1] == "fotosentez")
    return Soru("Tabloda üç tüpte gerçekleşen olaylar ve ilgili glikoz sayıları verilmiştir. Fotosentezde 1 glikoz başına 6 O₂ açığa çıkar. Tüplerde toplam kaç molekül O₂ açığa çıkar?",
                o2, [o2 + 6, o2 // 2 if o2 else 3, 0 if o2 else 6, o2 * 2 if o2 else 12], ["Yalnızca fotosentezde O₂ açığa çıkar: 1 glikoz başına 6 O₂.", f"${o2}$ O₂."], f"${o2}$", sekil=sek, verilenler=ver)


@K.aile(kod="9.1", sinif=9, unite="Canlıların Temel Bileşenleri", kazanim="Enzimlerin çalışmasına etki eden faktörler", formlar=8, sekil=tuple(range(8)))
def enzim_grafik(r, f):
    tur = "sıcaklık" if f < 4 else "pH"
    if tur == "sıcaklık":
        opt = r.choice([30, 35, 37, 40, 45, 50])
        xs = [opt - 30, opt - 20, opt - 10, opt, opt + 10, opt + 20]
        ys = r.choice([[5, 25, 70, 100, 40, 0], [10, 30, 65, 100, 35, 5], [0, 20, 60, 100, 50, 10], [15, 35, 75, 100, 30, 0]])
        etk = "sıcaklık (°C)"
    else:
        opt = r.choice([2, 3, 6, 7, 8, 9])
        xs = [opt - 2, opt - 1, opt, opt + 1, opt + 2]
        ys = r.choice([[10, 60, 100, 55, 5], [5, 50, 100, 60, 10], [15, 65, 100, 45, 0], [0, 55, 100, 50, 15]])
        etk = "pH"
    kontrol(min(xs) >= 0)
    sek = ("fonksiyon", dict(egriler=[(xs, ys, "-o")], xlim=(min(xs) - 1, max(xs) + 2), ylim=(0, 115), xtik=xs, ytik=[0, 25, 50, 75, 100], xlabel=etk, ylabel="tepkime hızı (%)"))
    ver = "Değerler: " + ", ".join(f"{x} → %{y}" for x, y in zip(xs, ys)) + "."
    if f in (0, 4):
        return Soru(f"Grafikte bir enzimin tepkime hızının {tur} ile değişimi verilmiştir. Bu enzimin en hızlı çalıştığı (optimum) {tur} değeri kaçtır?", opt, [x for x in xs if x != opt][:4], ["Eğrinin tepe noktası optimum değeri gösterir.", f"Optimum: ${opt}$."], f"${opt}$",
                    secenekler=[opt] + [x for x in xs if x != opt][:4], bicim=lambda t: m(str(t)), sirali=False, sekil=sek, verilenler=ver)
    if f in (1, 5):
        i = r.choice([j for j in range(len(xs)) if xs[j] != opt])
        return Soru(f"Grafikte bir enzimin tepkime hızının {tur} ile değişimi verilmiştir. {tur.capitalize()} {xs[i]} iken tepkime hızı maksimum hızın yüzde kaçıdır?", ys[i], [y for y in [100, 50, 0, 75, 90, 15] if y != ys[i]][:4], [f"Grafikten okunur: %{ys[i]}."], f"%${ys[i]}$",
                    secenekler=[ys[i]] + [y for y in [100, 50, 0, 75, 90, 15, 30] if y != ys[i]][:4], bicim=lambda t: "%" + m(str(t)), sirali=False, sekil=sek, verilenler=ver)
    if f == 2:
        dogru = "Yüksek sıcaklıkta enzimin yapısı bozulduğu için hız düşer."
        return Soru("Grafikte bir enzimin tepkime hızının sıcaklıkla değişimi verilmiştir. Optimum sıcaklığın üzerinde hızın hızla azalmasının nedeni aşağıdakilerden hangisidir?", cozum=["Protein yapılı enzimler yüksek sıcaklıkta denatüre olur."], sonuc=dogru, dogru=dogru,
                    secenekler=[dogru, "Substrat miktarı artar.", "Enzim miktarı artar.", "Tepkime ısı vermeye başlar.", "Enzim yeniden kullanılamaz hâle gelmez."], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    if f == 3:
        dogru = f"{opt} °C"
        return Soru("Grafikte bir enzimin tepkime hızının sıcaklıkla değişimi verilmiştir. Bu enzimin kullanılacağı bir deney için en uygun sıcaklık hangisidir?", cozum=[f"En yüksek hız {opt} °C'de."], sonuc=dogru, dogru=dogru,
                    secenekler=[f"{x} °C" for x in [opt] + [x for x in xs if x != opt][:4]], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    if f == 6:
        dogru = "Midede çalışan bir enzim olabilir." if opt <= 3 else ("İnce bağırsakta çalışan bir enzim olabilir." if opt >= 8 else "Nötre yakın ortamda çalışan bir enzimdir.")
        return Soru("Grafikte bir sindirim enziminin tepkime hızının pH ile değişimi verilmiştir. Grafiğe göre aşağıdakilerden hangisi söylenebilir?", cozum=["Mide asidik (pH ≈ 2), ince bağırsak hafif bazik (pH ≈ 8) ortamdır.", dogru], sonuc=dogru, dogru=dogru,
                    secenekler=["Midede çalışan bir enzim olabilir.", "İnce bağırsakta çalışan bir enzim olabilir.", "Nötre yakın ortamda çalışan bir enzimdir.", "pH enzimin hızını etkilemez.", "Her pH değerinde aynı hızla çalışır."], bicim=lambda t: t, sirali=False, sekil=sek, verilenler=ver)
    fark = 2
    dusuk = [x for x in xs if abs(x - opt) == fark][0]
    v = ys[xs.index(dusuk)]
    return Soru(f"Grafikte bir enzimin tepkime hızının pH ile değişimi verilmiştir. pH {opt}'den {dusuk}'ye değiştiğinde hız yüzde kaça düşer?", v, [], [f"Grafikten okunur: %{v}."], f"%${v}$",
                secenekler=[v] + [y for y in [100, 50, 0, 75, 90, 30] if y != v][:4], bicim=lambda t: "%" + m(str(t)), sirali=False, sekil=sek, verilenler=ver)


@K.aile(kod="9.2", sinif=9, unite="Hücre", kazanim="Osmoz ve hücrelerin farklı ortamlardaki davranışı", formlar=6, sekil=(4, 5))
def osmoz(r, f):
    hucre = r.choice(["bitki", "hayvan"])
    ic = r.choice([1, 2, 3])
    dis = r.choice([0, 1, 2, 3, 5, 10])
    if dis > ic:
        sonuc = "Hücre su kaybeder; bitki hücresinde plazmoliz görülür." if hucre == "bitki" else "Hücre su kaybedip büzülür."
        yon = "hücreden dışarı"
    elif dis < ic:
        sonuc = "Hücre su alır; bitki hücresi turgor kazanır ancak çeper sayesinde patlamaz." if hucre == "bitki" else "Hücre su alarak şişer ve patlayabilir (hemoliz)."
        yon = "dışarıdan hücreye"
    else:
        sonuc = "Net su geçişi olmaz; hücre hacmi değişmez."
        yon = "net geçiş yok"
    secler = ["Hücre su kaybeder; bitki hücresinde plazmoliz görülür.", "Hücre su kaybedip büzülür.", "Hücre su alır; bitki hücresi turgor kazanır ancak çeper sayesinde patlamaz.",
              "Hücre su alarak şişer ve patlayabilir (hemoliz).", "Net su geçişi olmaz; hücre hacmi değişmez.", "Hücreye tuz aktif taşımayla girer."]
    if f in (0, 1, 4):
        soru = f"Tuz derişimi %{ic} olan bir {hucre} hücresi tuz derişimi %{dis} olan bir çözeltiye konuyor. Bu hücrede aşağıdakilerden hangisi gözlenir?"
        sek = None
        ver = ""
        if f == 4:
            soru = f"Tabloda bir {hucre} hücresinin ve içine konduğu çözeltinin tuz derişimleri verilmiştir. Bu hücrede aşağıdakilerden hangisi gözlenir?"
            sek = ("tablo", dict(basliklar=["", "Tuz derişimi"], satirlar=[[f"{hucre.capitalize()} hücresi", f"%{ic}"], ["Çözelti", f"%{dis}"]]))
            ver = f"Hücre %{ic}, çözelti %{dis}."
        y = [s for s in secler if s != sonuc]
        so = Soru(soru, cozum=["Su, osmozla az yoğun ortamdan çok yoğun ortama geçer.", sonuc], sonuc=sonuc, dogru=sonuc, secenekler=[sonuc] + r.sample(y, 4), bicim=lambda t: t, sirali=False)
        if sek:
            so.sekil, so.verilenler = sek, ver
        return so
    yonler = ["dışarıdan hücreye", "hücreden dışarı", "net geçiş yok", "yalnızca tuz hücreye girer", "su ve tuz aynı yönde hareket eder"]
    if f in (2, 5):
        soru = f"Tuz derişimi %{ic} olan bir hücre %{dis} tuz çözeltisine konursa suyun net hareketi hangi yönde olur?"
        so = Soru(soru, cozum=["Su, az yoğun (seyreltik) ortamdan çok yoğun ortama geçer.", f"Net hareket: {yon}."], sonuc=yon, dogru=yon, secenekler=yonler, bicim=lambda t: t, sirali=False)
        if f == 5:
            so.soru = "Tabloda bir hücrenin ve içine konduğu çözeltinin tuz derişimleri verilmiştir. Suyun net hareketi hangi yönde olur?"
            so.sekil = ("tablo", dict(basliklar=["", "Tuz derişimi"], satirlar=[["Hücre", f"%{ic}"], ["Çözelti", f"%{dis}"]]))
            so.verilenler = f"Hücre %{ic}, çözelti %{dis}."
        return so
    cozeltiler = sorted(r.sample([0, 1, 2, 3, 5, 10], 3))
    dogru = f"%{cozeltiler[-1]} tuz çözeltisi"
    return Soru(f"Tuz derişimi %{ic} olan aynı tür hücreler %{cozeltiler[0]}, %{cozeltiler[1]} ve %{cozeltiler[2]} tuz çözeltilerine konuyor. Hücreler en fazla su kaybını hangi çözeltide yaşar?", cozum=["Dış ortam ne kadar yoğunsa hücreden çıkan su o kadar fazla olur."],
                sonuc=dogru, dogru=dogru, secenekler=[f"%{c} tuz çözeltisi" for c in cozeltiler] + ["Üçünde de eşit", "Hiçbirinde su kaybetmez"], bicim=lambda t: t, sirali=False)


KAN = ["A Rh+", "A Rh−", "B Rh+", "B Rh−", "AB Rh+", "AB Rh−", "0 Rh+", "0 Rh−"]


def uyumlu(verici, alici):
    va, vr = verici.split()
    aa, ar = alici.split()
    abo = va == "0" or va == aa or aa == "AB"
    rh = vr == "Rh−" or ar == "Rh+"
    return abo and rh


@K.aile(kod="11.2", sinif=11, unite="Dolaşım Sistemi", kazanim="Kan grupları ve kan nakli", formlar=6)
def kan_nakli(r, f):
    alici = r.choice(KAN)
    uy = [v for v in KAN if uyumlu(v, alici)]
    uymaz = [v for v in KAN if not uyumlu(v, alici)]
    if f in (0, 1):
        kontrol(len(uymaz) >= 4)
        dogru = r.choice(uy)
        return Soru(f"Kan grubu {alici} olan bir kişiye yalnızca kan grubu uyumu (ABO ve Rh) dikkate alındığında aşağıdaki gruplardan hangisinden kan verilebilir?", cozum=["Verici kanındaki antijenlere karşı alıcıda antikor bulunmamalıdır.", f"{alici} alıcısı için uygun vericiler: {', '.join(uy)}."],
                    sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(uymaz, 4), bicim=lambda t: t, sirali=False)
    if f in (2, 3):
        kontrol(len(uy) >= 4)
        dogru = r.choice(uymaz) if uymaz else None
        kontrol(dogru is not None)
        return Soru(f"Kan grubu {alici} olan bir kişiye yalnızca kan grubu uyumu dikkate alındığında aşağıdaki gruplardan hangisinden kan verilemez?", cozum=[f"{alici} alıcısı için uygun vericiler: {', '.join(uy)}.", f"{dogru} uygun değildir."],
                    sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(uy, 4), bicim=lambda t: t, sirali=False)
    if f == 4:
        return Soru("Yalnızca ABO ve Rh uyumu dikkate alındığında genel verici kabul edilen kan grubu hangisidir?" if r.random() < 0.5 else "Tüm kan gruplarına (ABO ve Rh bakımından) kan verebilen kan grubu aşağıdakilerden hangisidir?",
                    cozum=["0 Rh− kanında A, B ve Rh antijeni bulunmaz."], sonuc="0 Rh−", dogru="0 Rh−", secenekler=["0 Rh−"] + r.sample([k for k in KAN if k != "0 Rh−"], 4), bicim=lambda t: t, sirali=False)
    verici = r.choice(KAN)
    alabilen = [a for a in KAN if uyumlu(verici, a)]
    v = len(alabilen)
    return Soru(f"Kan grubu {verici} olan bir kişi, yalnızca ABO ve Rh uyumu dikkate alındığında 8 kan grubundan kaçına kan verebilir?", v, [], [f"Alabilen gruplar: {', '.join(alabilen)}.", f"Toplam ${v}$."], f"${v}$",
                secenekler=[v] + [x for x in [1, 2, 4, 8, 3, 6] if x != v][:4], bicim=lambda t: m(str(t)), sirali=False)
