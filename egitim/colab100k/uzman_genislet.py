"""Uzman sistemi Adım 1b: mevcut şablonlardan 100K'da OLMAYAN yeni benzersiz sorular üretir.

Her şablondan en fazla EK_UST yeni varyasyon (farklı tohum; 100K'daki kök + şık birleşimleri elenir).
python uzman_genislet.py --parca 01      (ya da --hepsi)
Çıktı: veri/uzman/<grup>/ek-<parca>.jsonl, görseller veri/colab-100k/images/uzman-<parca>/
"""
from __future__ import annotations

import argparse
import collections
import json
import multiprocessing as mp
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
import uret  # noqa: E402
from uzman_kapasite import GRUP  # noqa: E402

EK_UST = 20
UZMAN_KOK = C.VERI.parent / "uzman"
ONEKLER = sorted(set(C._ISTEK_ONEK + C._SEKIL_ISTEK) - {""}, key=len, reverse=True)


def kayit_koku(k) -> str:
    """100K kaydından soru kökünü geri kurar (fotoğraf sayfasında çözümün ilk satırından)."""
    if k.get("sunum") == "sayfa":
        cev = k["messages"][2]["content"][0]["text"]
        ilk = cev.split("\n", 1)[0]
        return ilk.replace("**Fotoğraftaki soru:** ", "", 1)
    um = k["messages"][1]["content"][-1]["text"]
    for o in ONEKLER:
        if um.startswith(o):
            um = um[len(o):]
            break
    return um.split("\n\nA) ")[0]


def eski_anahtarlar():
    h = collections.defaultdict(set)
    for f in ("egitim", "dogrulama", "test"):
        for satir in open(C.VERI / "birlesik" / f"{f}.jsonl", encoding="utf-8"):
            k = json.loads(satir)
            h[k["sablon_id"]].add(uret.kok_anahtari(kayit_koku(k), k["secenekler"]))
    return h


def parca_uret(parca, kap, eski, isci=16):
    t0 = time.time()
    sablonlar = uret.sablonlari_al(parca)
    atama = {}
    for s in sablonlar:
        v = kap.get(s.id)
        if v and GRUP[s.ders] != "ing":
            atama[s.id] = min(EK_UST, max(0, v["kapasite"] - v["kullanilan"]))
    atama = {k: n for k, n in atama.items() if n > 0}
    if not atama:
        return []
    toplam = sum(atama.values())
    harfler = C.harf_dagilimi(toplam, random.Random("uzman-harf-" + parca))
    isler, i = [], 0
    for sid, n in atama.items():
        ops = {"tohum": "-uz1", "haric": eski.get(sid, set()), "id_ek": "e", "klasor": f"uzman-{parca}", "esnek": True}
        isler.append((sid, harfler[i:i + n], parca, ops))
        i += n
    kayitlar, hatalar = [], []
    with mp.Pool(isci, initializer=uret._isci_baslat, initargs=(parca, atama)) as havuz:
        for sonuc in havuz.imap_unordered(uret._guvenli, isler, chunksize=2):
            (hatalar.append(sonuc) if isinstance(sonuc, str) else kayitlar.extend(sonuc))
    if hatalar:
        print(f"[{parca}] üretim hatası: {len(hatalar)}\n" + "\n".join(hatalar[:5]))
    for k in kayitlar:
        k["kaynak"] = "uzman-genisletme"
    print(f"[{parca}] hedef {toplam}, üretilen {len(kayitlar)}, {time.time() - t0:.0f} sn", flush=True)
    return kayitlar


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--parca", default="")
    ap.add_argument("--hepsi", action="store_true")
    a = ap.parse_args()
    kap = json.load(open(UZMAN_KOK / "rapor" / "kapasite.json", encoding="utf-8"))
    eski = eski_anahtarlar()
    parcalar = [p for p in uret.PARCALAR if p != "08"] if a.hepsi else [a.parca]
    ozet = collections.Counter()
    for p in parcalar:
        kayitlar = sorted(parca_uret(p, kap, eski), key=lambda k: k["id"])
        dogrulama = [f"{k['id']}: {h}" for k in kayitlar for h in C.kaydi_dogrula(k)]
        sizinti = uret.sinav_sizinti(kayitlar)
        if dogrulama or sizinti:
            print(f"[{p}] DOĞRULAMA {len(dogrulama)} · SIZINTI {len(sizinti)}", dogrulama[:5], sizinti[:5])
            sizan = {x[0] for x in sizinti}
            kayitlar = [k for k in kayitlar if k["id"] not in sizan and not C.kaydi_dogrula(k)]
        gruplar = collections.defaultdict(list)
        for k in kayitlar:
            gruplar[GRUP[k["ders"]]].append(k)
        for g, L in gruplar.items():
            (UZMAN_KOK / g).mkdir(parents=True, exist_ok=True)
            with open(UZMAN_KOK / g / f"ek-{p}.jsonl", "w", encoding="utf-8") as f:
                for k in L:
                    f.write(json.dumps(k, ensure_ascii=False) + "\n")
            ozet[g] += len(L)
    print("Grup başına yeni kayıt:", dict(ozet))


if __name__ == "__main__":
    main()
