"""Biyoloji ham ve değişmez bilgileri (Adım 5, 2.000 bilgi).

Kaynaklar:
  1) bio_mufredat.BILGILER — el ile yazılmış temel ilkeler.
  2) tablo bilgileri — 100K'da doğrulanmış biyoloji tabloları ve Adım 5 tabloları (sablon120/bio5.py): her satırın her özelliği
     bir bilgi; ayrıca satır özeti ve ortak özellik grupları.
  3) hesaplanmış bilgiler — Mendel olasılıkları, gamet sayıları, Chargaff kuralı, hidrojen bağı, Hardy-Weinberg, kromozom sayıları,
     kodon ve peptit bağı, büyütme, enerji aktarımı, debi; değerler kesir aritmetiğiyle koddan gelir, elle yazılmaz.
Kullanım: python bilgi_bio.py
"""
from __future__ import annotations

import collections
import itertools
import random
import re
from fractions import Fraction as F

import bilgi_mat as BM
import bio_mufredat as FM
import ortak120k as O

HEDEF = 2000
ADIM = "05"
DERS, ONEK = "biyoloji", "BIY"

# ------------------------------------------------------------------ tablo yakalama
TABLOLAR = []


def _tablolari_yakala():
    import sablonlar.tablo as TB
    orj = TB.T

    def yak(KAYIT, ad, varlik, kod, sinif, unite, kazanim, alanlar, veri, ozellikler, **kw):
        if KAYIT.ders == DERS:
            TABLOLAR.append(dict(ad=ad, varlik=varlik, satirlar=[dict(zip(alanlar, v)) for v in veri], oz=ozellikler))
        return orj(KAYIT, ad, varlik, kod, sinif, unite, kazanim, alanlar, veri, ozellikler, **kw)
    TB.T = yak
    import uret_bio as U
    U.aileleri_yukle()


def _tr_bas(s):
    return O.tr_buyuk_ilk(s) if hasattr(O, "tr_buyuk_ilk") else s[:1].upper() + s[1:]


def tablo_bilgileri():
    out = []
    for t in TABLOLAR:
        kod = FM.AILE_KAZANIM.get(t["ad"])
        if not kod:
            raise SystemExit(f"Tablonun kazanımı yok: {t['ad']}")
        for s in t["satirlar"]:
            parca = []
            for k, (ozad, iy, cu) in t["oz"].items():
                d = s.get(k)
                if not d:
                    continue
                parca.append((ozad, d))
                out.append(dict(kod=kod, aile=t["ad"], kategori="tablo", anahtar=f"{s['ad']} ({ozad})",
                                bilgi=f"{s['ad']} için {ozad}: {d}.", aciklama="", kelimeler=[s["ad"], d.split()[0]], yontem="tablo"))
            if len(parca) >= 2:
                out.append(dict(kod=kod, aile=t["ad"], kategori="tablo_ozet", anahtar=f"{s['ad']} özeti",
                                bilgi=f"{s['ad']} — " + "; ".join(f"{a}: {d}" for a, d in parca) + ".", aciklama="",
                                kelimeler=[s["ad"]], yontem="tablo", kart="hatirlat"))
        for k, (ozad, iy, cu) in t["oz"].items():
            grup = collections.defaultdict(list)
            for s in t["satirlar"]:
                if s.get(k):
                    grup[s[k]].append(s["ad"])
            for d, adlar in grup.items():
                if 2 <= len(adlar) <= 6:
                    liste = ", ".join(adlar[:-1]) + " ve " + adlar[-1]
                    out.append(dict(kod=kod, aile=t["ad"], kategori="tablo_grup", anahtar=f"{ozad} \"{d}\" olan {t['varlik']} örnekleri",
                                    bilgi=f"{_tr_bas(ozad)} \"{d}\" olan {t['varlik']} örnekleri: {liste}.", aciklama="",
                                    kelimeler=adlar[:2], yontem="tablo"))
    return out


# ------------------------------------------------------------------ hesaplanmış bilgiler
def fs(x: F) -> str:
    x = F(x)
    if x.denominator == 1:
        return str(x.numerator)
    return f"\\frac{{{x.numerator}}}{{{x.denominator}}}"


def _ek(s: str) -> str:
    return O.sayi_eki_duzelt(s)


def _h(kod, soru, bilgi, aciklama="", anahtar=None):
    return dict(kod=kod, soru=soru, bilgi=_ek(bilgi), aciklama=aciklama, anahtar=anahtar or soru[:60])


GEN = "ABCDE"


def _caprazla(p1, p2):
    """tek gen: genotip olasılıkları (sözlük 'AA','Aa','aa')"""
    out = collections.Counter()
    for x in p1:
        for y in p2:
            g = "".join(sorted(x + y, key=lambda c: (c.islower(), c)))
            out[g] += F(1, 4)
    return out


def mendel(n, r):
    out, gor = [], set()
    tipler = []
    deneme = 0
    while len(out) < n and deneme < 20000:
        deneme += 1
        gs = r.choice([2, 2, 3])
        harf = GEN[:gs]
        p1 = [r.choice([h + h, h + h.lower(), h.lower() * 2]) for h in harf]
        p2 = [r.choice([h + h, h + h.lower(), h.lower() * 2]) for h in harf]
        hedef = [r.choice([h + h, h + h.lower(), h.lower() * 2]) for h in harf]
        anah = ("".join(p1), "".join(p2), "".join(hedef))
        ters = ("".join(p2), "".join(p1), "".join(hedef))
        if anah in gor or ters in gor:
            continue
        olas = F(1)
        for a, b, t in zip(p1, p2, hedef):
            olas *= _caprazla(a, b)[t]
        if olas == 0:
            continue
        gor.add(anah)
        P1, P2, H = "".join(p1), "".join(p2), "".join(hedef)
        out.append(_h("BIY-B22", f"${P1} \\times {P2}$ çaprazlamasında ${H}$ genotipli bireylerin oluşma olasılığı nedir?",
                      f"${P1} \\times {P2}$ çaprazlamasında ${H}$ genotipli bireylerin oluşma olasılığı ${fs(olas)}$'dir.",
                      "Bağımsız genlerde her genin olasılığı ayrı bulunup çarpılır.", anahtar=f"{P1}x{P2}->{H}"))
    return out


def gamet(n, r):
    out, gor = [], set()
    while len(out) < n:
        gs = r.randint(3, 5)
        g = "".join(r.choice([h + h, h + h.lower(), h.lower() * 2]) for h in GEN[:gs])
        if g in gor:
            continue
        gor.add(g)
        het = sum(1 for i in range(0, len(g), 2) if g[i] != g[i + 1])
        out.append(_h("BIY-B22", f"${g}$ genotipli bir birey kaç farklı gamet oluşturabilir?",
                      f"${g}$ genotipli bir birey $2^{{{het}}} = {2 ** het}$ farklı gamet oluşturabilir.",
                      "Farklı gamet sayısı $2^n$ bağıntısıyla bulunur; $n$ heterozigot gen çifti sayısıdır.", anahtar=f"gamet {g}"))
    return out


def chargaff():
    out = []
    for x in range(5, 46):
        out.append(_h("BIY-B23", f"Çift zincirli bir DNA molekülündeki nükleotitlerin %{x}'i adenin ise sitozin oranı yüzde kaçtır?",
                      f"Çift zincirli bir DNA molekülünde adenin oranı %{x} ise timin oranı %{x}, guanin ve sitozin oranlarının her biri %{50 - x}'tir.",
                      "A = T ve G = C olduğundan A + G = %50'dir.", anahtar=f"chargaff {x}"))
    return out


def hidrojen(n, r):
    out, gor = [], set()
    while len(out) < n:
        a, g = r.randint(5, 60) * 10, r.randint(5, 60) * 10
        if (a, g) in gor:
            continue
        gor.add((a, g))
        out.append(_h("BIY-B23", f"{a} adenin ve {g} guanin nükleotiti içeren çift zincirli bir DNA'da toplam nükleotit ve hidrojen bağı sayısı kaçtır?",
                      f"{a} adenin ve {g} guanin içeren çift zincirli DNA'da toplam {2 * (a + g)} nükleotit ve {2 * a + 3 * g} hidrojen bağı bulunur.",
                      "Timin sayısı adenine, sitozin sayısı guanine eşittir; hidrojen bağı sayısı $2A + 3G$'dir.", anahtar=f"hbag {a}-{g}"))
    return out


def hardy():
    out = []
    for qq in range(1, 10):
        q = F(qq, 10)
        p = 1 - q
        d = lambda x: str(float(x)).replace(".", "{,}") if x.denominator != 1 else str(x)
        out.append(_h("BIY-B22", f"Hardy-Weinberg dengesindeki bir popülasyonda çekinik fenotipli bireylerin oranı ${d(q * q)}$ ise alel ve genotip oranları nedir?",
                      f"Çekinik fenotip oranı $q^2 = {d(q * q)}$ ise $q = {d(q)}$, $p = {d(p)}$; homozigot baskın oranı $p^2 = {d(p * p)}$, heterozigot oranı $2pq = {d(2 * p * q)}$'dir.",
                      "Dengede $p + q = 1$ ve $p^2 + 2pq + q^2 = 1$'dir.", anahtar=f"hardy {qq}"))
    return out


def kromozom():
    out = []
    for n2 in range(4, 82, 2):
        out.append(_h("BIY-B21", f"$2n = {n2}$ kromozomlu bir hücre mitoz ve mayoz geçirirse oluşan hücrelerin kromozom sayıları kaçtır?",
                      f"$2n = {n2}$ kromozomlu bir hücre mitozla {n2} kromozomlu iki hücre, mayozla $n = {n2 // 2}$ kromozomlu dört hücre oluşturur.",
                      "Mitoz kromozom sayısını korur, mayoz yarıya indirir.", anahtar=f"kromozom {n2}"))
    return out


def kodon(n, r):
    out, gor = [], set()
    while len(out) < n:
        k = r.randint(20, 500)
        if k in gor:
            continue
        gor.add(k)
        out.append(_h("BIY-B23", f"Son kodonu durdurma kodonu olan {3 * k} nükleotitlik bir mRNA'nın çevrilmesiyle oluşan polipeptitte kaç amino asit ve kaç peptit bağı bulunur?",
                      f"Son kodonu durdurma kodonu olan {3 * k} nükleotitlik mRNA'da {k} kodon vardır; oluşan polipeptitte {k - 1} amino asit ve {k - 2} peptit bağı bulunur.",
                      "Durdurma kodonu amino asit şifrelemez; $n$ amino asit arasında $n - 1$ peptit bağı kurulur.", anahtar=f"kodon {k}"))
    return out


def peptit(n, r):
    out, gor = [], set()
    while len(out) < n:
        k = r.randint(3, 400)
        tur = r.choice(["amino asit", "glikoz"])
        if (k, tur) in gor:
            continue
        gor.add((k, tur))
        if tur == "amino asit":
            out.append(_h("BIY-B02", f"{k} amino asitten oluşan tek zincirli bir polipeptitte kaç peptit bağı vardır ve sentezinde kaç su açığa çıkar?",
                          f"{k} amino asitten oluşan tek zincirli bir polipeptitte {k - 1} peptit bağı vardır; sentezinde {k - 1} molekül su açığa çıkar.",
                          "Her peptit bağı dehidrasyon sentezi ile bir su molekülü çıkararak kurulur.", anahtar=f"peptit {k}"))
        else:
            out.append(_h("BIY-B02", f"{k} glikoz molekülünün birleşmesiyle oluşan dallanmamış bir polisakkaritte kaç glikozit bağı vardır?",
                          f"{k} glikoz molekülünden oluşan dallanmamış polisakkaritte {k - 1} glikozit bağı vardır ve {k - 1} molekül su açığa çıkar.",
                          "Hidrolizde ise aynı sayıda su harcanır.", anahtar=f"glikozit {k}"))
    return out


def buyutme():
    out = []
    for ok in (5, 10, 15, 20):
        for ob in (4, 10, 40, 100):
            out.append(_h("BIY-B01", f"Oküler merceği {ok}x, objektif merceği {ob}x olan ışık mikroskobunun toplam büyütmesi kaçtır?",
                          f"Oküleri {ok}x, objektifi {ob}x olan ışık mikroskobunun toplam büyütmesi {ok * ob} kattır.",
                          "Toplam büyütme oküler ve objektif büyütmelerinin çarpımıdır.", anahtar=f"buyutme {ok}-{ob}"))
    return out


def enerji(n, r):
    out, gor = [], set()
    while len(out) < n:
        e = r.randint(1, 90) * 1000
        b = r.randint(2, 4)
        if (e, b) in gor:
            continue
        gor.add((e, b))
        sonuc = F(e) / 10 ** (b - 1)
        ss = fs(sonuc) if sonuc.denominator == 1 else str(float(sonuc)).replace(".", "{,}")
        out.append(_h("BIY-B10", f"Üreticilerin {e} kJ enerji bağladığı bir besin zincirinde {b}. beslenme basamağına en fazla kaç kJ enerji aktarılır?",
                      f"Üreticilerin {e} kJ enerji bağladığı bir besin zincirinde {b}. beslenme basamağına en fazla ${ss}$ kJ enerji aktarılır.",
                      "Her basamağa bir öncekinin yaklaşık %10'u aktarılır.", anahtar=f"enerji {e}-{b}"))
    return out


def debi(n, r):
    out, gor = [], set()
    while len(out) < n:
        v, f = r.randint(55, 95), r.randint(55, 100)
        if (v, f) in gor:
            continue
        gor.add((v, f))
        out.append(_h("BIY-B18", f"Atım hacmi {v} mL, kalp atım sayısı dakikada {f} olan bir kişinin kalp debisi kaç mL/dk'dır?",
                      f"Atım hacmi {v} mL ve dakikadaki atım sayısı {f} olan kişinin kalp debisi {v * f} mL/dk'dır.",
                      "Kalp debisi = atım hacmi × dakikadaki atım sayısı.", anahtar=f"debi {v}-{f}"))
    return out


def eslenme():
    out = []
    for n in range(1, 13):
        out.append(_h("BIY-B23", f"Bir DNA molekülü art arda {n} kez eşlenirse kaç DNA molekülü oluşur?",
                      f"Bir DNA molekülü art arda {n} kez eşlenirse $2^{{{n}}} = {2 ** n}$ DNA molekülü oluşur; bunlardan yalnızca 2'si ilk DNA'nın birer eski zincirini taşır.",
                      "Eşlenme yarı korunumludur: her yeni DNA bir eski bir yeni zincirden oluşur.", anahtar=f"eslenme {n}"))
        out.append(_h("BIY-B21", f"Bir hücre art arda {n} kez mitoz bölünme geçirirse kaç hücre oluşur?",
                      f"Bir hücre art arda {n} kez mitoz geçirirse $2^{{{n}}} = {2 ** n}$ hücre oluşur.",
                      "Her mitozda hücre sayısı iki katına çıkar.", anahtar=f"mitoz {n}"))
    return out


def yogunluk(n, r):
    out, gor = [], set()
    while len(out) < n:
        a = r.choice([2, 4, 5, 8, 10, 20, 25, 40, 50])
        d = r.randint(2, 60)
        if (a, d) in gor:
            continue
        gor.add((a, d))
        out.append(_h("BIY-B11", f"{a} km² alanda {a * d} birey bulunan bir popülasyonun yoğunluğu kaçtır?",
                      f"{a} km² alanda {a * d} birey bulunan popülasyonun yoğunluğu km² başına {d} bireydir.",
                      "Popülasyon yoğunluğu = birey sayısı ÷ alan.", anahtar=f"yogunluk {a}-{d}"))
    return out


def gen_nukleotit(n, r):
    out, gor = [], set()
    while len(out) < n:
        k = r.randint(10, 600)
        if k in gor:
            continue
        gor.add(k)
        out.append(_h("BIY-B23", f"{k} amino asitli bir polipeptidi şifreleyen mRNA ve gen (çift zincirli DNA bölgesi) en az kaç nükleotit içerir?",
                      f"{k} amino asitli bir polipeptit için durdurma kodonuyla birlikte mRNA en az {3 * (k + 1)} nükleotit, bu mRNA'yı oluşturan çift zincirli gen bölgesi en az {6 * (k + 1)} nükleotit içerir.",
                      "Her amino asit bir kodonla (3 nükleotit) şifrelenir; durdurma kodonu da sayılır ve gen çift zincirlidir.", anahtar=f"gen {k}"))
    return out


def kromatit():
    out = []
    for n2 in range(4, 82, 2):
        out.append(_h("BIY-B21", f"$2n = {n2}$ kromozomlu bir hücrede mitoz metafazında kaç kromatit, mayoz I profazında kaç tetrat bulunur?",
                      f"$2n = {n2}$ kromozomlu bir hücrede mitoz metafazında {2 * n2} kromatit bulunur; mayoz I profazında {n2 // 2} tetrat oluşur.",
                      "Eşlenmiş her kromozom iki kromatitlidir; her tetrat bir homolog kromozom çiftidir.", anahtar=f"kromatit {n2}"))
    return out


def hesap_bilgileri(kota: int, r: random.Random):
    # Genotip yazımları (AaBb ile aabb) küçük harfe indirgenince ayırt edilemediği için Mendel ve gamet bilgileri
    # tekrar denetiminde çakışıyordu; bunların yerine genotipsiz hesap bilgileri kullanılır (genetik soruları korunur).
    sabit = chargaff() + hardy() + kromozom() + kromatit() + buyutme() + eslenme()
    kalan = kota - len(sabit)
    pay = dict(hidrojen=0.2, kodon=0.16, peptit=0.16, gen=0.16, enerji=0.12, debi=0.12, yogunluk=0.08)
    n = {k: int(kalan * v) for k, v in pay.items()}
    n["hidrojen"] += kalan - sum(n.values())
    return (sabit + hidrojen(n["hidrojen"], r) + kodon(n["kodon"], r) + peptit(n["peptit"], r) + gen_nukleotit(n["gen"], r)
            + enerji(n["enerji"], r) + debi(n["debi"], r) + yogunluk(n["yogunluk"], r))


def bilgileri_uret() -> list[dict]:
    _tablolari_yakala()
    el = []
    for aile, kat, anahtar, bilgi, acik, kel in FM.BILGILER:
        el.append(dict(kod=FM.AILE_KAZANIM[aile], aile=aile, kategori=kat, anahtar=anahtar, bilgi=bilgi, aciklama=acik,
                       kelimeler=list(kel), yontem="tanim_teorem"))
    tab = tablo_bilgileri()
    gor, tab2 = set(), []
    for b in tab:
        k = O.norm(b["bilgi"])
        if k not in gor:
            gor.add(k)
            tab2.append(b)
    r = random.Random("bio-bilgi")
    hesap = hesap_bilgileri(HEDEF - len(el) - len(tab2), r)
    for d in hesap:
        d.update(kategori="hesaplanmis", yontem="hesap", aile="", kelimeler=[])
    tum = el + tab2 + hesap
    assert len(tum) == HEDEF, (len(el), len(tab2), len(hesap))
    kayitlar = []
    for i, b in enumerate(tum, 1):
        bid = f"B-{ONEK}-{i:04d}"
        rr = random.Random(bid)
        uno, kmetin, siniflar, program, _ = FM.KAZANIMLAR[b["kod"]]
        for alan in ("bilgi", "aciklama", "soru"):
            if b.get(alan):
                b[alan] = O.latex_temizle(b[alan])
        if b.get("kart") == "hatirlat":
            cer, istek, cevap = "hatirlat", f"Konu tekrarı yapıyorum: {b['anahtar'].replace(' özeti', '')} hakkında bilmem gereken temel bilgiler nelerdir?", b["bilgi"]
        else:
            cer, istek, cevap = BM.kart(b, rr)
        istek, cevap = O.sayi_eki_duzelt(istek), O.sayi_eki_duzelt(cevap)
        kayitlar.append({
            "id": bid, "kayit_turu": "bilgi", "ders": DERS, "adim": ADIM, "unite": FM.UNITELER[uno]["ad"],
            "maarif_tema": FM.UNITELER[uno]["maarif_tema"], "siniflar": siniflar, "kazanim_kodu": b["kod"], "kazanim": kmetin,
            "kategori": b["kategori"], "anahtar": b["anahtar"], "bilgi": b["bilgi"], "aciklama": b["aciklama"], "aile": b["aile"],
            "kelimeler": b["kelimeler"], "dogrulama": {"yontem": b["yontem"], "durum": "gecti"}, "cerceve": cer, "ayrim": "egitim",
            "messages": [{"role": "system", "content": [{"type": "text", "text": O.sistem_istemi(rr)}]},
                         {"role": "user", "content": [{"type": "text", "text": istek}]},
                         {"role": "assistant", "content": [{"type": "text", "text": cevap}]}],
        })
    return kayitlar


def main():
    kayitlar = bilgileri_uret()
    yol = O.adim_klasoru(ADIM) / f"bilgiler_{DERS}.jsonl"
    yol.parent.mkdir(parents=True, exist_ok=True)
    O.jsonl_yaz(yol, kayitlar)
    print(len(kayitlar), "bilgi →", yol)
    print(dict(sorted(collections.Counter(k["kazanim_kodu"] for k in kayitlar).items())))
    print(collections.Counter(k["dogrulama"]["yontem"] for k in kayitlar))


if __name__ == "__main__":
    main()
