"""Kapalı sınavı oluşturur: python sinav/sinav_olustur.py

Çıktı: veri/colab-100k/sinav/sinav_220.jsonl (+ görseller, cevap anahtarı)
Her ders dosyası (sorular_<ders>.py) 20 soru içerir. Henüz yazılmamış dersler atlanır ve raporlanır.
Sınav, eğitilmemiş ve eğitilmiş modele uygulamadaki ayarlarla (sistem istemi, düşünme kapalı) sorulur.
"""
import datetime
import importlib
import json
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK))
import cekirdek as C  # noqa: E402
import gorsel as G  # noqa: E402

DERSLER = ["matematik", "fizik", "kimya", "biyoloji", "edebiyat", "ingilizce", "cografya", "inkilap", "felsefe", "din", "cagdas_tarih"]
CIKTI = C.VERI / "sinav"
SINAV_TARIHI = datetime.date(2027, 6, 15)


def main():
    CIKTI.mkdir(parents=True, exist_ok=True)
    (CIKTI / "images").mkdir(exist_ok=True)
    kayitlar, eksik = [], []
    for ders in DERSLER:
        try:
            mod = importlib.import_module(f"sinav.sorular_{ders}")
        except ModuleNotFoundError:
            eksik.append(ders)
            continue
        assert len(mod.SORULAR) == 20, f"{ders}: {len(mod.SORULAR)} soru"
        for i, q in enumerate(mod.SORULAR, 1):
            assert q["kontrol"](), f"{ders} {i}: cevap kontrolü başarısız"
            assert len(q["secenekler"]) == 5 and len(set(q["secenekler"])) == 5, f"{ders} {i}: şık"
            sid = f"SINAV-{ders.upper()}-{i:02d}"
            sistem = C.sistem_istemi(tarih=SINAV_TARIHI, web=True)
            icerik = []
            if q.get("sekil"):
                yol = CIKTI / "images" / f"{sid}.png"
                G.sekil_kaydet(q["sekil"], yol)
                icerik.append({"type": "image", "image": "sinav/images/" + yol.name})
            icerik.append({"type": "text", "text": q["soru"] + "\n\n" + C.secenek_metni(q["secenekler"])})
            kayitlar.append({"id": sid, "ders": ders, "tur": "gorsel" if q.get("sekil") else "metin", "cevap": q["dogru"],
                             "soru_koku": q["soru"], "secenekler": q["secenekler"],
                             "messages": [{"role": "system", "content": [{"type": "text", "text": sistem}]},
                                          {"role": "user", "content": icerik}]})
    with open(CIKTI / "sinav_220.jsonl", "w", encoding="utf-8") as f:
        for k in kayitlar:
            f.write(json.dumps(k, ensure_ascii=False) + "\n")
    anahtar = {k["id"]: k["cevap"] for k in kayitlar}
    (CIKTI / "cevap_anahtari.json").write_text(json.dumps(anahtar, ensure_ascii=False, indent=1), encoding="utf-8")
    dagilim = {h: list(anahtar.values()).count(h) for h in "ABCDE"}
    print(f"Sınav: {len(kayitlar)} soru; şık dağılımı {dagilim}; eksik dersler: {', '.join(eksik) or 'yok'}")


if __name__ == "__main__":
    main()
