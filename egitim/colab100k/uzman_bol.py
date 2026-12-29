"""Uzman sistemi Adım 1a: 100K birleşik seti 4 uzman grubuna ayırır (İngilizce dışarıda kalır).

Çıktı: veri/uzman/<grup>/temel-{egitim,dogrulama,test}.jsonl  (görsel yolları veri/colab-100k köküne göredir;
paketleme sırasında görseller gruba kopyalanır).
"""
from __future__ import annotations

import collections
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
from uzman_kapasite import GRUP  # noqa: E402

UZMANLAR = ("mat", "fen", "edb", "sos")


def main():
    kok = C.VERI.parent / "uzman"
    dosyalar = {}
    say = collections.defaultdict(collections.Counter)
    for g in UZMANLAR:
        (kok / g).mkdir(parents=True, exist_ok=True)
    try:
        for ayrim in ("egitim", "dogrulama", "test"):
            for g in UZMANLAR:
                dosyalar[(g, ayrim)] = open(kok / g / f"temel-{ayrim}.jsonl", "w", encoding="utf-8")
            for satir in open(C.VERI / "birlesik" / f"{ayrim}.jsonl", encoding="utf-8"):
                k = json.loads(satir)
                g = GRUP[k["ders"]]
                if g not in UZMANLAR:
                    continue
                dosyalar[(g, ayrim)].write(satir if satir.endswith("\n") else satir + "\n")
                say[g][ayrim] += 1
                say[g]["gorsel"] += k["tur"] == "gorsel"
                say[g][k["ders"]] += 1
    finally:
        for f in dosyalar.values():
            f.close()
    for g in UZMANLAR:
        c = say[g]
        top = c["egitim"] + c["dogrulama"] + c["test"]
        dersler = ", ".join(f"{d} {n}" for d, n in c.items() if d not in ("egitim", "dogrulama", "test", "gorsel"))
        print(f"{g}: {top} (eğitim {c['egitim']}, doğrulama {c['dogrulama']}, test {c['test']}; "
              f"görsel %{c['gorsel'] * 100 // top}) · {dersler}")


if __name__ == "__main__":
    main()
