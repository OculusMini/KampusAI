"""Bilgi tablosu motoru: doğrulanmış tablolardan çoktan seçmeli bilgi soruları üretir.

tablo_ailesi(...) bir tabloyu (satırlar = sözlükler, 'ad' varlığın adıdır) ve özellik tanımlarını alır;
her özellik × uygun soru kalıbı ayrı bir şablon (form) olur. Çeldiriciler aynı tablonun diğer satırlarından
gelir; doğru cevapla aynı değeri taşıyan satırlar hiçbir zaman çeldirici yapılmaz.

özellik tanımı: anahtar → (özellik adı, iyelik başlığı, cümle kalıbı)
  ör. "gorev": ("görevi", "Görevi", "{ad}: {deger}.")
"""
from collections import Counter

from cekirdek import Soru
from kayit import Tekrar

ROMA = ["I", "II", "III"]


def _bas(s):
    return ({"i": "İ", "ı": "I"}.get(s[0], s[0].upper()) + s[1:]) if s else s
KOMBI = ["Yalnız I", "Yalnız II", "Yalnız III", "I ve II", "I ve III", "II ve III", "I, II ve III"]


def _kombi_ad(dogrular):
    idx = [i for i, d in enumerate(dogrular) if d]
    if len(idx) == 3:
        return "I, II ve III"
    if len(idx) == 1:
        return f"Yalnız {ROMA[idx[0]]}"
    return f"{ROMA[idx[0]]} ve {ROMA[idx[1]]}"


def _kaliplar(satirlar, k, sekil=True):
    uygun = [s for s in satirlar if s.get(k)]
    if len(uygun) < 5:
        return []
    say = Counter(s[k] for s in uygun)
    farkli = len(say)
    kal = ["dogru_eslestirme", "yanlis_eslestirme", "roma_metin", "roma_tablo"]
    if any(len(uygun) - n >= 4 for n in say.values()):
        kal = ["ozellikten_ada", "ozellikten_ada_b"] + kal
    if farkli >= 5:
        kal += ["addan_ozellige", "addan_ozellige_b", "dogru_ifade", "yanlis_ifade", "cift_eslestirme"]
    if max(say.values()) >= 4 and farkli >= 2:
        kal.append("ortak_olmayan")
    if not sekil and "roma_tablo" in kal:
        kal.remove("roma_tablo")
    return kal


def _capraz_isler(satirlar, ozellikler):
    anah = list(ozellikler)
    isler = []
    for i, a in enumerate(anah):
        for b in anah:
            if a == b:
                continue
            ortak = [x for x in satirlar if x.get(a) and x.get(b)]
            if len(ortak) < 5:
                continue
            if anah.index(b) > i:
                isler.append(("__kosullu", (a, b)))
            tekil = any(len({y[b] for y in ortak if y[a] == x[a]}) == 1 for x in ortak)
            if len({x[b] for x in ortak}) >= 5 and tekil:
                isler.append(("__capraz", (a, b)))
    return isler


def _capraz_soru(r, kal, a, b, satirlar, ozellikler, varlik, bas):
    ozad_a, iy_a, cu_a = ozellikler[a]
    ozad_b, iy_b, cu_b = ozellikler[b]
    rows = [x for x in satirlar if x.get(a) and x.get(b)]
    s = r.choice(rows)
    coz = [cu_a.format(ad=s["ad"], deger=s[a]), cu_b.format(ad=s["ad"], deger=s[b])]
    if kal == "__kosullu":
        if any(x is not s and x[a] == s[a] and x[b] == s[b] for x in rows):
            raise Tekrar()
        tek = [x["ad"] for x in rows if (x[a] == s[a]) != (x[b] == s[b])]
        diger = [x["ad"] for x in rows if x[a] != s[a] and x[b] != s[b]]
        r.shuffle(tek)
        r.shuffle(diger)
        yanlis = list(dict.fromkeys(tek[:3] + diger))
        soru = f"{bas}{iy_a} \"{s[a]}\", {ozad_b} ise \"{s[b]}\" olan {varlik} aşağıdakilerden hangisidir?"
        return soru, s["ad"], yanlis, coz
    grup = [x for x in rows if x[a] == s[a]]
    if len({x[b] for x in grup}) > 1:
        raise Tekrar()
    yanlis = [x[b] for x in rows if x[b] != s[b]]
    soru = f"{bas}{iy_a} \"{s[a]}\" olan {varlik} için {ozad_b} aşağıdakilerden hangisidir?"
    return soru, s[b], yanlis, coz


def tablo_ailesi(KAYIT, *, ad, kod, sinif, unite, kazanim, varlik, satirlar, ozellikler, giris="", sekil=True, capraz=False):
    isler = [(k, kal) for k in ozellikler for kal in _kaliplar(satirlar, k, sekil)]
    if capraz:
        isler += _capraz_isler(satirlar, ozellikler)
    sekilli = tuple(i for i, (_, kal) in enumerate(isler) if kal == "roma_tablo")

    def fn(r, f):
        k, kal = isler[f]
        if k in ("__kosullu", "__capraz"):
            soru, dogru, yanlis, coz = _capraz_soru(r, k, kal[0], kal[1], satirlar, ozellikler, varlik, (giris + " ") if giris else "")
            yanlis = [y for y in dict.fromkeys(yanlis) if y != dogru]
            if len(yanlis) < 4:
                raise Tekrar()
            return Soru(soru, cozum=coz, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(yanlis, 4), bicim=lambda t: t, sirali=False)
        ozad, iyelik, cumle = ozellikler[k]
        uygun = [s for s in satirlar if s.get(k)]
        if len(uygun) < 5:
            raise Tekrar()
        s = r.choice(uygun)
        deger = s[k]
        bas = (giris + " ") if giris else ""
        C = lambda x, d=None: cumle.format(ad=x["ad"], deger=x[k] if d is None else d)
        farkli_satir = [x for x in uygun if x[k] != deger]
        if not farkli_satir:
            raise Tekrar()
        sekil = None
        verilen = ""
        if kal in ("ozellikten_ada", "ozellikten_ada_b"):
            dogru = s["ad"]
            yanlis = [x["ad"] for x in farkli_satir]
            if kal == "ozellikten_ada":
                soru = f"{bas}{iyelik} \"{deger}\" olan {varlik} aşağıdakilerden hangisidir?"
            else:
                soru = f"{bas}\"{_bas(deger)}\" bilgisi aşağıdakilerden hangisi için doğrudur?"
            coz = [C(s)]
        elif kal in ("addan_ozellige", "addan_ozellige_b"):
            dogru = deger
            yanlis = [x[k] for x in farkli_satir]
            if kal == "addan_ozellige":
                soru = f"{bas}{s['ad']} için {ozad} aşağıdakilerden hangisidir?"
            else:
                soru = f"{bas}{s['ad']} ile ilgili olarak {ozad} aşağıdakilerin hangisinde doğru verilmiştir?"
            coz = [C(s)]
        elif kal == "dogru_eslestirme":
            dogru = f"{s['ad']} – {deger}"
            yanlis, kullan = [], {s["ad"]}
            adaylar = [(x, y) for x in uygun for y in uygun if x[k] != y[k]]
            r.shuffle(adaylar)
            for x, y in adaylar:
                if x["ad"] not in kullan:
                    kullan.add(x["ad"])
                    yanlis.append(f"{x['ad']} – {y[k]}")
            soru = f"{bas}Aşağıdaki {varlik} – {ozad} eşleştirmelerinden hangisi doğrudur?"
            coz = [C(s), "Diğer seçeneklerdeki eşleştirmeler hatalıdır."]
        elif kal == "yanlis_eslestirme":
            y = r.choice(farkli_satir)
            dogru = f"{s['ad']} – {y[k]}"
            yanlis = [f"{x['ad']} – {x[k]}" for x in uygun if x["ad"] != s["ad"]]
            soru = f"{bas}Aşağıdaki {varlik} – {ozad} eşleştirmelerinden hangisi yanlıştır?"
            coz = [f"{s['ad']} için doğru eşleştirme: {deger}.", "Diğer seçeneklerdeki eşleştirmeler doğrudur."]
        elif kal == "dogru_ifade":
            dogru = C(s)
            yanlis = [C(s, x[k]) for x in farkli_satir]
            soru = f"{bas}{s['ad']} ile ilgili aşağıdaki ifadelerden hangisi doğrudur?"
            coz = [dogru]
        elif kal == "yanlis_ifade":
            y = r.choice(farkli_satir)
            dogru = C(s, y[k])
            yanlis = [C(x) for x in uygun if x["ad"] != s["ad"]]
            soru = f"{bas}Aşağıdaki ifadelerden hangisi yanlıştır?"
            coz = [f"Doğrusu: {C(s)}", "Diğer ifadeler doğrudur."]
        elif kal == "cift_eslestirme":
            t = r.choice(farkli_satir)
            dogru = f"{s['ad']}: {deger} / {t['ad']}: {t[k]}"
            yanlis = [f"{s['ad']}: {t[k]} / {t['ad']}: {deger}"]
            for h in dict.fromkeys(x[k] for x in uygun if x[k] not in (deger, t[k])):
                yanlis.append(f"{s['ad']}: {deger} / {t['ad']}: {h}")
                yanlis.append(f"{s['ad']}: {h} / {t['ad']}: {t[k]}")
            soru = f"{bas}{s['ad']} ve {t['ad']} için {ozad} aşağıdakilerin hangisinde doğru verilmiştir?"
            coz = [C(s), C(t)]
        elif kal == "ortak_olmayan":
            say = Counter(x[k] for x in uygun)
            ortak = r.choice([d for d, n in say.items() if n >= 4])
            grup = [x for x in uygun if x[k] == ortak]
            ayrik = r.choice([x for x in uygun if x[k] != ortak])
            dogru = ayrik["ad"]
            yanlis = [x["ad"] for x in grup]
            soru = f"{bas}Aşağıdakilerden hangisi için {ozad} \"{ortak}\" değildir?"
            coz = [C(ayrik), f"Diğer seçeneklerin tümü için {ozad}: {ortak}."]
        else:  # roma_metin / roma_tablo
            uc = r.sample(uygun, 3)
            durum = [r.random() < 0.55 for _ in range(3)]
            if not any(durum):
                durum[r.randrange(3)] = True
            satir_metin, satir_tab, degler = [], [], []
            for i, (x, d) in enumerate(zip(uc, durum)):
                deg = x[k] if d else r.choice([y[k] for y in uygun if y[k] != x[k]])
                degler.append(deg)
                satir_metin.append(f"{ROMA[i]}. {x['ad']} – {deg}")
                satir_tab.append([ROMA[i], x["ad"], deg])
            dogru = _kombi_ad(durum)
            yanlis = [kb for kb in KOMBI if kb != dogru]
            # 23.12: yanlış eşleştirmede verilen bilgi ile doğrusu ayrı yazılır ("Yanlış: <doğru bilgi>" karışıklığı giderildi)
            coz = [(f"{ROMA[i]} doğru: " + C(x)) if d else
                   f"{ROMA[i]} yanlış: {x['ad']} için verilen \"{dg}\" bilgisi doğru değildir; doğrusu: {x[k]}."
                   for i, (x, d, dg) in enumerate(zip(uc, durum, degler))]
            if kal == "roma_metin":
                soru = f"{bas}Aşağıdaki {varlik} – {ozad} eşleştirmelerinden hangileri doğrudur?\n" + "\n".join(satir_metin)
            else:
                soru = f"{bas}Tabloda bazı {varlik} adları ve bunlarla eşleştirilen bilgiler ({ozad}) verilmiştir. Bu eşleştirmelerden hangileri doğrudur?"
                sekil = ("tablo", dict(basliklar=["", _bas(varlik), _bas(ozad)], satirlar=satir_tab, genislik=[0.08, 0.34, 0.58], sar_uzunluk=30))
                verilen = "; ".join(satir_metin) + "."
        yanlis = [y for y in dict.fromkeys(yanlis) if y != dogru]
        if len(yanlis) < 4:
            raise Tekrar()
        so = Soru(soru, cozum=coz, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(yanlis, 4), bicim=lambda t: t, sirali=False)
        if sekil:
            so.sekil = sekil
            so.verilenler = verilen
        return so

    fn.__name__ = ad
    KAYIT.aile(kod=kod, sinif=sinif, unite=unite, kazanim=kazanim, formlar=len(isler), sekil=sekilli)(fn)
    return fn


def T(KAYIT, ad, varlik, kod, sinif, unite, kazanim, alanlar, veri, ozellikler, giris="", sekil=True, capraz=False):
    """Kısa yazım: alanlar = ("ad", "gorev", ...); veri = [("Mitokondri", "...", ...), ...]."""
    satirlar = [dict(zip(alanlar, v)) for v in veri]
    return tablo_ailesi(KAYIT, ad=ad, kod=kod, sinif=sinif, unite=unite, kazanim=kazanim, varlik=varlik, satirlar=satirlar, ozellikler=ozellikler, giris=giris, sekil=sekil, capraz=capraz)
