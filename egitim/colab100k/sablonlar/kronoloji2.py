"""Uzman sistemi (sos) — Beceri temelli kronoloji: tablo okuma, süre hesabı, sıralama, zaman çizelgesi yorumu.

olay_aileleri(K, olaylar, ...) çağıran modülün KAYIT'ına aile ekler. olaylar: [(olay adı, (yıl, ay, gün))] — doğrulanmış tarihler.
"""
import itertools

from cekirdek import Soru, m
from .ortak import kontrol

AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]


def tarih(t):
    y, a, g = t
    return f"{g} {AY[a - 1]} {y}"


def olay_aileleri(K, olaylar, kod, sinif, unite):
    olaylar = sorted(olaylar, key=lambda x: x[1])

    @K.aile(kod=kod, sinif=sinif, unite=unite, kazanim="Kronoloji tablosu yorumlama (beceri)", formlar=5, sekil=(2,))
    def kronoloji_tablo(r, f, _o=olaylar):
        if f in (0, 2):
            sec = sorted(r.sample(_o, 5), key=lambda x: x[1])
            a, b = sorted(r.sample(range(5), 2))
            kontrol(sec[b][1][0] - sec[a][1][0] >= 1)
            v = sec[b][1][0] - sec[a][1][0]
            karisik = sec[:]
            r.shuffle(karisik)
            tablo = "| Olay | Tarih |\n|---|---|\n" + "\n".join(f"| {o} | {tarih(t)} |" for o, t in karisik)
            soru = (("Tabloda bazı tarihî gelişmeler ve tarihleri verilmiştir.\n\n" + tablo + "\n\n") if f == 0 else
                    "Görseldeki tabloda bazı tarihî gelişmeler ve tarihleri verilmiştir.\n\n") + \
                   f"Tabloya göre \"{sec[a][0]}\" ile \"{sec[b][0]}\" arasındaki yıl farkı kaçtır? (Yalnızca yıllar arasındaki fark hesaplanacaktır.)"
            so = Soru(soru, v, [], [f"{sec[a][0]}: {tarih(sec[a][1])}.", f"{sec[b][0]}: {tarih(sec[b][1])}.",
                                    f"Yıl farkı: ${sec[b][1][0]} - {sec[a][1][0]} = {v}$."], f"${v}$ yıl",
                      secenekler=list(range(max(0, v - 2), max(0, v - 2) + 5)) if v >= 2 else list(range(0, 5)),
                      bicim=lambda t: m(str(t)), sirali=True)
            if f == 2:
                so.sekil = ("tablo", dict(basliklar=["Olay", "Tarih"], satirlar=[[o, tarih(t)] for o, t in karisik]))
                so.verilenler = "; ".join(f"{o}: {tarih(t)}" for o, t in karisik)
            return so
        if f == 1:
            sec = r.sample(_o, 3)
            kontrol(len({t for _, t in sec}) == 3)
            dogru_sira = sorted(range(3), key=lambda i: sec[i][1])
            perms = [p for p in itertools.permutations(range(3))]
            yaz = lambda p: " – ".join(str(i + 1) for i in p)
            dogru = yaz(dogru_sira)
            yanlis = [yaz(p) for p in perms if list(p) != dogru_sira]
            soru = ("Aşağıdaki gelişmeler meydana geliş sırasına göre dizilmek isteniyor:\n\n" +
                    "\n".join(f"{i + 1}. {o}" for i, (o, _) in enumerate(sec)) + "\n\nDoğru sıralama aşağıdakilerden hangisidir?")
            return Soru(soru, cozum=[f"{i + 1}. {o}: {tarih(t)}" for i, (o, t) in enumerate(sec)] + [f"Tarih sırasına göre: {dogru}."],
                        sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(yanlis, 4), bicim=lambda t: t, sirali=False)
        # f 3-4: zaman çizelgesinde iki olay arasına düşen gelişme
        sec = r.sample(_o, 6)
        sec.sort(key=lambda x: x[1])
        kontrol(sec[0][1] < sec[1][1] and sec[-2][1] < sec[-1][1])
        a, b = sec[0], sec[3]
        arada = [o for o in sec if a[1] < o[1] < b[1]]
        disarida = [o for o in sec if o[1] > b[1]]
        kontrol(len(arada) >= 1 and len(disarida) >= 2)
        dogru = r.choice(arada)[0]
        digerleri = [o[0] for o in disarida]
        ekle = [o[0] for o in r.sample([x for x in _o if x[1] < a[1] or x[1] > b[1]], 6) if o[0] not in digerleri]
        yanlis = list(dict.fromkeys(digerleri + ekle))[:4]
        kontrol(len(yanlis) == 4)
        soru = (f"Bir öğrenci zaman çizelgesi hazırlarken \"{a[0]}\" ({tarih(a[1])}) ile \"{b[0]}\" ({tarih(b[1])}) arasına bir gelişme yazmak istiyor.\n\n"
                "Öğrencinin bu aralığa yazabileceği gelişme aşağıdakilerden hangisidir?" if f == 3 else
                f"\"{a[0]}\" ({tarih(a[1])}) ile \"{b[0]}\" ({tarih(b[1])}) tarihleri arasında gerçekleşen gelişme aşağıdakilerden hangisidir?")
        tum = [dogru] + yanlis
        tarihi = {o: t for o, t in _o}
        return Soru(soru, cozum=[f"Aralık: {tarih(a[1])} – {tarih(b[1])}."] + [f"{o}: {tarih(tarihi[o])}" for o in tum] +
                                [f"Bu aralığa düşen tek gelişme: {dogru}."],
                    sonuc=dogru, dogru=dogru, secenekler=tum, bicim=lambda t: t, sirali=False)

    return kronoloji_tablo
