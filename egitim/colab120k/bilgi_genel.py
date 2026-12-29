"""Genel ham ve değişmez bilgi üreticisi (Adım 5+ dersleri): el ile yazılmış ilkeler (müfredat modülündeki BILGILER),
doğrulanmış tablolardan satır/özellik bilgileri, satır özetleri ve ortak özellik grupları; müfredat modülü hesap_bilgileri(kota, r)
sağlıyorsa kalan kota hesaplanmış bilgilerle dolar. Kullanım: python bilgi_genel.py --ders edebiyat --adim 06
"""
from __future__ import annotations

import collections
import json
import itertools
import random
import re
from fractions import Fraction as F

import importlib
import sys

import bilgi_mat as BM
import ders_ayar as DA
import ortak120k as O

DERS = DA.ders_sec()
CFG = DA.DERSLER[DERS]
FM = importlib.import_module(CFG["mufredat"])
ADIM = sys.argv[sys.argv.index("--adim") + 1] if "--adim" in sys.argv else next(iter(CFG["adimlar"]))
HEDEF, BAS = CFG["bilgi"][ADIM]
ONEK = CFG.get("bilgi_onek", CFG["onek"])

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
    import uret_genel as U
    U.aileleri_yukle()


def _tr_bas(s):
    return O.tr_buyuk_ilk(s) if hasattr(O, "tr_buyuk_ilk") else s[:1].upper() + s[1:]


def tablo_bilgileri():
    out = []
    for t in TABLOLAR:
        kod = FM.AILE_KAZANIM.get(t["ad"])
        if not kod:
            raise SystemExit(f"Tablonun kazanımı yok: {t['ad']}")
        if FM.KAZANIMLAR[kod][4] != ADIM:
            continue
        for s in t["satirlar"]:
            parca = []
            for k, (ozad, iy, cu) in t["oz"].items():
                d = s.get(k)
                if not d:
                    continue
                parca.append((ozad, d))
                ayni = sum(1 for x in t["satirlar"] if x.get(k) == d)
                if ayni >= 3 and len(f"{s['ad']} için {ozad}: {d}.") < 70:
                    continue      # kısa ve ortak değerli bilgiler (want/hope → to + V1) yakın tekrar olur; grup bilgisi kapsar
                out.append(dict(kod=kod, aile=t["ad"], kategori="tablo", anahtar=f"{s['ad']} ({ozad})",
                                bilgi=f"{s['ad']} için {ozad}: {d}.", aciklama="", kelimeler=[s["ad"], d.split()[0]], yontem="tablo"))
            ozet_imza = tuple(s.get(k) for k in t["oz"])
            if len(parca) >= 2 and sum(1 for x in t["satirlar"] if tuple(x.get(k) for k in t["oz"]) == ozet_imza) == 1:
                out.append(dict(kod=kod, aile=t["ad"], kategori="tablo_ozet", anahtar=f"{s['ad']} özeti",
                                bilgi=f"{s['ad']} — " + "; ".join(f"{a}: {d}" for a, d in parca) + ".", aciklama="",
                                kelimeler=[s["ad"]], yontem="tablo", kart="hatirlat"))
        for k, (ozad, iy, cu) in t["oz"].items():
            grup = collections.defaultdict(list)
            for s in t["satirlar"]:
                if s.get(k):
                    grup[s[k]].append(s["ad"])
            for d, tum_adlar in grup.items():
                parcalar = [tum_adlar[i:i + 5] for i in range(0, len(tum_adlar), 5)] if len(tum_adlar) > 6 else [tum_adlar]
                for adlar in parcalar:
                    if len(adlar) < 2:
                        continue
                    liste = ", ".join(adlar[:-1]) + " ve " + adlar[-1]
                    out.append(dict(kod=kod, aile=t["ad"], kategori="tablo_grup", anahtar=f"{ozad} \"{d}\" olan {t['varlik']} örnekleri",
                                    bilgi=f"{_tr_bas(ozad)} \"{d}\" olan {t['varlik']} örnekleri: {liste}.", aciklama="",
                                    kelimeler=adlar[:2], yontem="tablo"))
    return out


def bilgileri_uret() -> list[dict]:
    _tablolari_yakala()
    el = []
    for aile, kat, anahtar, bilgi, acik, kel in FM.BILGILER:
        if FM.KAZANIMLAR[FM.AILE_KAZANIM[aile]][4] != ADIM:
            continue
        el.append(dict(kod=FM.AILE_KAZANIM[aile], aile=aile, kategori=kat, anahtar=anahtar, bilgi=bilgi, aciklama=acik,
                       kelimeler=list(kel), yontem="tanim_teorem"))
    tab = tablo_bilgileri()
    _yb = O.RAPOR / "sizinti_yasakli_bilgi.json"     # kapalı sınava benzediği için doğrulayıcının yasakladığı bilgiler
    gor = set(json.loads(_yb.read_text(encoding="utf-8"))) if _yb.exists() else set()
    for _f in O.VERI.glob("adim[0-9][0-9]/bilgiler_*.jsonl"):     # başka ders/adım dosyalarındaki birebir aynı bilgiler atlanır
        if _f != O.adim_klasoru(ADIM) / f"bilgiler_{DERS}.jsonl":
            gor |= {O.ozet(k["bilgi"]) for k in O.jsonl_oku(_f)}
    tab2 = []
    for b in tab:
        k = O.ozet(b["bilgi"])
        if k not in gor:
            gor.add(k)
            tab2.append(b)
    r = random.Random(f"{DERS}-{ADIM}-bilgi")
    kalan = HEDEF - len(el) - len(tab2)
    if kalan < 0:      # tablo bilgisi hedefi aşıyorsa satır özetleri ve gruplar azaltılır (her kazanımdan dengeli)
        tab2.sort(key=lambda b: (b["kategori"] != "tablo", O.ozet(b["bilgi"])))
        tab2 = tab2[:HEDEF - len(el)]
        kalan = 0
    hesap = []
    if kalan:
        if not hasattr(FM, "hesap_bilgileri"):
            raise SystemExit(f"{DERS} adım {ADIM}: bilgi eksik {kalan} (el {len(el)}, tablo {len(tab2)}) — yeni tablo gerekli")
        hesap = FM.hesap_bilgileri(kalan, r, ADIM)
        for d in hesap:
            d.update(kategori="hesaplanmis", yontem="hesap", aile="", kelimeler=[])
    tum = el + tab2 + hesap
    assert len(tum) == HEDEF, (len(el), len(tab2), len(hesap))
    kayitlar = []
    for i, b in enumerate(tum, 1):
        bid = f"B-{ONEK}-{BAS + i - 1:04d}"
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
