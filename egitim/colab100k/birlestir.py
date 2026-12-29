"""100K veri setini birleştirir ve baştan sona denetler: python birlestir.py

Çıktı: veri/colab-100k/birlesik/{egitim,dogrulama,test}.jsonl, manifest.json, rapor/birlesik-denetim.md
Denetimler: kimlik tekliği, kayıt doğrulaması (rol sırası, son iki satır, cevap harfi, şıklar, görsel dosyası),
şıkların soru metninde geçmesi, kopya soru metinleri, kapalı sınavla benzerlik, görsel boyutları, uzunluk,
ders/ayrım/şık dağılımları.
"""
import collections
import hashlib
import json
import random
import sys
from pathlib import Path

from PIL import Image

import cekirdek as C
import uret

PARCALAR = ["01", "02", "03", "04", "05", "06e", "06f", "07e", "07d", "08", "09", "10i", "10c"]
CIKTI = C.VERI / "birlesik"


def sha256(yol, blok=1 << 20):
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for b in iter(lambda: f.read(blok), b""):
            h.update(b)
    return h.hexdigest()


def kullanici_metni(k):
    return "".join(p["text"] for p in k["messages"][1]["content"] if p["type"] == "text")


def main():
    kayitlar = []
    for p in PARCALAR:
        with open(C.VERI / f"parca-{p}.jsonl", encoding="utf-8") as f:
            kayitlar += [json.loads(l) for l in f]
    sorun = collections.Counter()
    ornek = {}

    def not_al(tur, kid):
        sorun[tur] += 1
        ornek.setdefault(tur, kid)

    ids = collections.Counter(k["id"] for k in kayitlar)
    for i, n in ids.items():
        if n > 1:
            not_al("yinelenen kimlik", i)
    metin_say = collections.Counter()
    gorsel_yollar = set()
    uzunluk = []
    for k in kayitlar:
        for h in C.kaydi_dogrula(k):
            not_al("doğrulama: " + h, k["id"])
        um = kullanici_metni(k)
        if k["sunum"] != "sayfa":
            for s in k["secenekler"]:
                if s not in um:
                    not_al("şık metinde yok", k["id"])
                    break
            metin_say[C._norm(um)] += 1
        for p in k["messages"][1]["content"]:
            if p["type"] == "image":
                gorsel_yollar.add(p["image"])
        toplam = sum(len(p["text"]) for m in k["messages"] for p in m["content"] if p["type"] == "text")
        uzunluk.append((toplam, k["id"]))
        if k["sistem" if False else "messages"][0]["content"][0]["text"].find("KampüsAI") < 0:
            not_al("sistem istemi farklı", k["id"])
    kopya_metin = sum(n - 1 for n in metin_say.values() if n > 1)
    boyut_hata = 0
    for g in sorted(gorsel_yollar):
        with Image.open(C.VERI / g) as im:
            if max(im.size) > 1024:
                boyut_hata += 1
                ornek.setdefault("büyük görsel", g)
    sizinti = uret.sinav_sizinti(kayitlar)
    uzunluk.sort(reverse=True)

    # Birleşik dosyalar: ayrım başına, sabit tohumla karıştırılmış
    CIKTI.mkdir(parents=True, exist_ok=True)
    r = random.Random(20261215)
    ayrimlar = collections.defaultdict(list)
    for k in kayitlar:
        ayrimlar[k["ayrim"]].append(k)
    dosyalar = {}
    for ad, liste in ayrimlar.items():
        r.shuffle(liste)
        yol = CIKTI / f"{ad}.jsonl"
        with open(yol, "w", encoding="utf-8") as f:
            for k in liste:
                f.write(json.dumps(k, ensure_ascii=False) + "\n")
        dosyalar[f"birlesik/{ad}.jsonl"] = {"kayit": len(liste), "sha256": sha256(yol)}
    sinav = C.VERI / "sinav" / "sinav_220.jsonl"
    dosyalar["sinav/sinav_220.jsonl"] = {"kayit": sum(1 for _ in open(sinav, encoding="utf-8")), "sha256": sha256(sinav)}

    ders = collections.Counter(k["ders"] for k in kayitlar)
    tur = collections.Counter((k["ders"], k["tur"]) for k in kayitlar)
    harf = collections.Counter(k["cevap"] for k in kayitlar if k["mod"] == "normal")
    ayrim_say = collections.Counter(k["ayrim"] for k in kayitlar)
    manifest = {
        "ad": "KampusAI-100K", "olusturma": "2026-12-15", "hedef_model": "Qwen3.5-4B (çok kipli)", "toplam_kayit": len(kayitlar),
        "ayrim": dict(ayrim_say), "ders": dict(ders), "gorsel_kayit": sum(1 for k in kayitlar if k["tur"] == "gorsel"),
        "gorsel_dosya": len(gorsel_yollar), "dogru_sik": dict(sorted(harf.items())), "dosyalar": dosyalar,
        "bicim": "Her satır bir kayıt; messages = system/user/assistant, içerik parçaları {type: text|image}. Görsel yolları veri köküne göredir.",
        "denetim": {"sorun": dict(sorun), "kopya_soru_metni": kopya_metin, "buyuk_gorsel": boyut_hata, "sinav_benzerligi": len(sizinti),
                    "en_uzun_karakter": uzunluk[0][0]},
    }
    (CIKTI / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    with open(CIKTI / "gorsel_sha256.tsv", "w", encoding="utf-8") as f:
        for g in sorted(gorsel_yollar):
            f.write(f"{sha256(C.VERI / g)}\t{g}\n")

    satir = ["# 100K birleşik veri seti — denetim raporu", "", f"- Toplam kayıt: **{len(kayitlar)}**", f"- Ayrım: {dict(ayrim_say)}",
             f"- Görsel kayıt: {manifest['gorsel_kayit']} ({manifest['gorsel_kayit'] * 100 // len(kayitlar)}%), görsel dosya: {len(gorsel_yollar)}",
             "- Doğru şık: " + " | ".join(f"{h} %{harf[h] * 100 / sum(harf.values()):.1f}" for h in "ABCDE"),
             f"- Sorunlar: {dict(sorun) or 'yok'}", f"- Birebir aynı soru metni (fazlalık): {kopya_metin}",
             f"- 1024 pikselden büyük görsel: {boyut_hata}", f"- Kapalı sınavla benzerlik (≥0,6): {len(sizinti)}",
             f"- En uzun kayıt: {uzunluk[0][0]} karakter ({uzunluk[0][1]}); 99. yüzdelik: {uzunluk[len(uzunluk) // 100][0]} karakter", "",
             "## Ders dağılımı", "", "| Ders | Toplam | Metin | Görsel |", "|---|---:|---:|---:|"]
    for d, n in sorted(ders.items()):
        satir.append(f"| {d} | {n} | {tur[(d, 'metin')]} | {tur[(d, 'gorsel')]} |")
    if ornek:
        satir += ["", "## Örnek kayıtlar", ""] + [f"- {a}: {b}" for a, b in ornek.items()]
    (C.VERI / "rapor" / "birlesik-denetim.md").write_text("\n".join(satir) + "\n", encoding="utf-8")
    print("\n".join(satir))
    return 0 if not sorun and not sizinti else 2


if __name__ == "__main__":
    sys.exit(main())
