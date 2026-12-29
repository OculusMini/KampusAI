"""Gece sonu durum özeti: hangi adımların öz-damıtması bitti, paket nerede, kalan ne — ILERLEME.md'ye yazar."""
import json
from pathlib import Path

import ortak120k as O

R = O.RAPOR
satir = []
for a in ["05", "06", "07", "08", "09", "10"]:
    kl = O.adim_klasoru(a)
    dersler = [f.stem.replace("sorular_", "") for f in kl.glob("sorular_*.jsonl") if ".uretici" not in f.name]
    parca = []
    for d in dersler:
        n = sum(1 for _ in open(kl / f"sorular_{d}.jsonl", encoding="utf-8"))
        dm = kl / f"damitma_{d}.jsonl"
        y = sum(1 for _ in open(dm, encoding="utf-8")) if dm.exists() else 0
        parca.append(f"{d} {y}/{n}")
    durum = "BİTTİ" if (R / f"bitti_{a}").exists() else "sürüyor/sırada"
    satir.append(f"Adım {int(a)}: {durum} ({', '.join(parca)})")
m = O.VERI / "paket" / "MANIFEST.sha256.json"
paket = ""
if m.exists():
    s = json.loads(m.read_text(encoding="utf-8"))["sayim"]
    paket = (f" Paket: veri/v120k/paket/KampusAI-120K-veri.zip (+ MANIFEST, defter, kılavuz; Masaüstü\\KampusAI-120K-Paketi) — "
             f"{s['sablon']} şablon, eğitim {s['egitim_soru']} soru + {s['egitim_bilgi']} bilgi, öz-damıtılmış {s['oz_damitma']} soru.")
O.ilerleme("SABAH DURUMU: Adım 1–4 bitti. " + " | ".join(satir) + "." + paket +
           " Öz-damıtması bitmemiş sorular paketin içinde üreticinin doğrulanmış çözümüyle yer alır; zincir bitince paket kendiliğinden yenilenir.")
