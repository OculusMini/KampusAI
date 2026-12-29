"""Tarih dersleri için kronoloji aileleri: olaylar (ad, sıralama anahtarı, tarih metni) listesinden kodla hesaplanan sorular."""
from cekirdek import Soru, m
from .ortak import kontrol

ROMA = ["I", "II", "III", "IV"]


def kronoloji_ailesi(KAYIT, ad, kod, sinif, unite, kazanim, olaylar, sekil_formlar=True):
    """olaylar: [(olay adı, (yıl, ay, gün), tarih metni)] — ay/gün 0 ise yalnızca yıl bilinir."""

    def sec5(r):
        for _ in range(50):
            s = r.sample(olaylar, 5)
            anah = [x[1] for x in s]
            # aynı yıl içinde yalnızca yılı bilinen olay varsa sıralama belirsiz olur
            yillar = [a[0] for a in anah]
            belirsiz = any(a[1] == 0 and yillar.count(a[0]) > 1 for a in anah)
            if len(set(anah)) == 5 and not belirsiz:
                return s
        raise ValueError("kronoloji: uygun olay seçilemedi")

    def fn(r, f):
        s = sec5(r)
        sirali = sorted(s, key=lambda x: x[1])
        tablo = ("tablo", dict(basliklar=["Olay"], satirlar=[[x[0]] for x in s]))
        ver = "Olaylar: " + "; ".join(x[0] for x in s) + "."
        cozum = ["Olayların tarihleri: " + "; ".join(f"{x[0]} ({x[2]})" for x in sirali) + "."]
        if f in (0, 3):
            d = sirali[0][0]
            so = Soru("Aşağıdaki olaylardan hangisi diğerlerinden önce gerçekleşmiştir?" if f == 0 else "Tabloda verilen olaylardan hangisi en önce gerçekleşmiştir?",
                      cozum=cozum + [f"En önce: {d}."], sonuc=d, dogru=d, secenekler=[x[0] for x in s], bicim=lambda t: t, sirali=False)
        elif f in (1, 4):
            d = sirali[-1][0]
            so = Soru("Aşağıdaki olaylardan hangisi en son gerçekleşmiştir?" if f == 1 else "Tabloda verilen olaylardan hangisi en son gerçekleşmiştir?",
                      cozum=cozum + [f"En son: {d}."], sonuc=d, dogru=d, secenekler=[x[0] for x in s], bicim=lambda t: t, sirali=False)
        elif f == 2:
            a, b = r.sample(s, 2)
            kontrol(a[1][0] != b[1][0])
            v = abs(a[1][0] - b[1][0])
            so = Soru(f"\"{a[0]}\" ile \"{b[0]}\" arasında kaç yıl vardır?", v, [], [f"{a[0]}: {a[1][0]}; {b[0]}: {b[1][0]}.", f"Fark: ${v}$ yıl."], f"${v}$",
                      secenekler=[v] + [x for x in dict.fromkeys([v + 1, v + 2, v - 1, v + 3, v - 2, v + 5]) if x > 0 and x != v][:4], bicim=lambda t: m(str(t)), sirali=False)
        else:
            dort = r.sample(s, 4)
            dogru_sira = sorted(range(4), key=lambda i: dort[i][1])
            d = " – ".join(ROMA[i] for i in dogru_sira)
            yan = set()
            import itertools
            for p in itertools.permutations(range(4)):
                if list(p) != dogru_sira:
                    yan.add(" – ".join(ROMA[i] for i in p))
            satir = "\n".join(f"{ROMA[i]}. {x[0]}" for i, x in enumerate(dort))
            so = Soru(f"Aşağıdaki olayların gerçekleşme sırası hangisinde doğru verilmiştir?\n{satir}", cozum=["Tarihler: " + "; ".join(f"{ROMA[i]}. {dort[i][2]}" for i in dogru_sira) + "."],
                      sonuc=d, dogru=d, secenekler=[d] + r.sample(sorted(yan), 4), bicim=lambda t: t, sirali=False)
        if f in (3, 4):
            so.sekil = tablo
            so.verilenler = ver
        return so

    fn.__name__ = ad
    KAYIT.aile(kod=kod, sinif=sinif, unite=unite, kazanim=kazanim, formlar=6, sekil=(3, 4) if sekil_formlar else ())(fn)
    return fn
