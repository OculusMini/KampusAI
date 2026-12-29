"""Uzman sistemi Adım 1: mevcut şablonların 100K'da kullanılanların ÜSTÜNE kaç yeni benzersiz soru üretebileceğini ölçer.

python uzman_kapasite.py            → rapor: veri/uzman/rapor/kapasite.md + kapasite.json
"""
from __future__ import annotations

import collections
import json
import multiprocessing as mp
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
import uret  # noqa: E402

GRUP = {"matematik": "mat", "fizik": "fen", "kimya": "fen", "biyoloji": "fen", "edebiyat": "edb",
        "cografya": "sos", "inkilap": "sos", "cagdas_tarih": "sos", "felsefe": "sos", "din": "sos",
        "ingilizce": "ing"}
UST = 60          # şablon başına en fazla toplam varyasyon (100K'daki ~20 + ~40 yeni)


def _olc(sid):
    return uret.kapasite(sid, ust=UST, deneme=4000)


def main():
    cikti = C.VERI.parent / "uzman" / "rapor"
    cikti.mkdir(parents=True, exist_ok=True)
    # 100K'da her şablondan kaç kayıt kullanıldı
    kullanilan = collections.Counter()
    for f in ("egitim", "dogrulama", "test"):
        for satir in open(C.VERI / "birlesik" / f"{f}.jsonl", encoding="utf-8"):
            k = json.loads(satir)
            kullanilan[k["sablon_id"]] += 1
    sonuc = {}
    for parca in uret.PARCALAR:
        sablonlar = uret.sablonlari_al(parca)
        with mp.Pool(16, initializer=uret._isci_baslat, initargs=(parca,)) as havuz:
            kap = dict(havuz.map(_olc, [s.id for s in sablonlar], chunksize=4))
        for s in sablonlar:
            sonuc[s.id] = {"parca": parca, "ders": s.ders, "grup": GRUP[s.ders], "aile": s.aile, "tur": s.tur,
                           "kapasite": kap[s.id], "kullanilan": kullanilan.get(s.id, 0)}
        print(parca, "tamam", flush=True)
    (cikti / "kapasite.json").write_text(json.dumps(sonuc, ensure_ascii=False), encoding="utf-8")
    g = collections.defaultdict(lambda: collections.Counter())
    for v in sonuc.values():
        ek = max(0, v["kapasite"] - v["kullanilan"])
        g[v["grup"]]["sablon"] += 1
        g[v["grup"]]["kullanilan"] += v["kullanilan"]
        g[v["grup"]]["ek"] += ek
        g[v["grup"]]["ek_gorsel"] += ek if v["tur"] == "gorsel" else 0
        g[v["grup"]]["dar"] += v["kapasite"] <= v["kullanilan"] + 5
    satir = ["# Mevcut şablonların ek kapasitesi", "",
             f"Şablon başına üst sınır: {UST} varyasyon.", "",
             "| Grup | Şablon | 100K'da kullanılan | Ek benzersiz kapasite | Ek görsel | Dolu şablon (≤5 ek) |",
             "|---|---:|---:|---:|---:|---:|"]
    for k, c in sorted(g.items()):
        satir.append(f"| {k} | {c['sablon']} | {c['kullanilan']} | {c['ek']} | {c['ek_gorsel']} | {c['dar']} |")
    (cikti / "kapasite.md").write_text("\n".join(satir) + "\n", encoding="utf-8")
    print("\n".join(satir))


if __name__ == "__main__":
    main()
