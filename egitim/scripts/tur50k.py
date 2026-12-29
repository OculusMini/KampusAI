"""50 binlik eğitim turu yöneticisi (100K sonrası Qwen3.5-4B sürüm zinciri).

Akış
  1. Sunucudaki doğrulanmış öğrenci katkılarını (izinli, kişisel veri süzülmüş) indirir:
     GET {katki_sunucusu}/operator/training/verified   (anahtar: egitim/katki_anahtari.txt — koda/ZIP'e konmaz)
  2. Daha önceki turlarda kullanılmamış yeni katkı sayısı `tur_esigi` (50.000) değerine ulaştıysa tur başlar.
  3. Katkılar eğitim örneğine çevrilir (sistem istemi + öğrenci sorusu + doğrulanmış çözüm) ve tekrarlar ayıklanır.
  4. Unutmaya karşı karıştırma: tur verisinin `tekrar_oynatma_orani` (%15) kadarı 100K setinden ve önceki
     turlardan rastgele seçilip eklenir.
  5. adim3_egit.py (LoRA) → adim4_ollama.py (birleştirme + GGUF + dağıtım paketi) çalışır.
  6. Sürüm zinciri: birleştirilmiş 16-bit model modeller/kampusai-v{N}-16bit klasörüne taşınır ve bir sonraki
     turun başlangıç modeli yapılır; modeller/surum_zinciri.json güncellenir.
  Yayın (itch.io / Cloudflare / Hugging Face) bu betikte YAPILMAZ; "Onaylıyorum, yayınla" onayıyla elle yapılır.

Kullanım
  python tur50k.py --durum        sunucudaki doğrulanmış katkı sayısını ve eşiğe kalanı gösterir
  python tur50k.py --otomatik     eşik dolduysa turu başlatır, dolmadıysa sessizce çıkar (zamanlanmış görev için)
  python tur50k.py --zorla        eşiği beklemeden mevcut yeni katkılarla turu başlatır
  python tur50k.py --v1-kaydet    Colab'da eğitilen 100K modelini (modeller/kampusai-v1-16bit) zincirin başına yazar
"""
import argparse
import hashlib
import json
import random
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from ortak import CIKTI, KIT, VERI, ayarlar, baslat, jsonl_oku, jsonl_yaz, log, sistem_istemi

MODELLER = KIT / "modeller"
ZINCIR = MODELLER / "surum_zinciri.json"
KATKI = VERI / "katkilar"
KULLANILAN = KATKI / "kullanilan_kimlikler.txt"


def anahtar_oku():
    yol = KIT / "katki_anahtari.txt"
    if not yol.exists():
        raise SystemExit(f"Katkı inceleme anahtarı yok: {yol}\nSunucudaki CONTRIBUTION_REVIEW_KEY değerini bu dosyaya tek satır olarak yazın "
                         "(dosya .gitignore'dadır, paylaşılmaz).")
    return yol.read_text(encoding="utf-8").strip()


def katkilari_indir(a):
    """Doğrulanmış tüm katkıları sayfa sayfa indirir; görsel (base64) alanları eğitim metnine alınmaz."""
    taban = a.get("katki_sunucusu", "").rstrip("/")
    if not taban:
        raise SystemExit("ayarlar.json içinde 'katki_sunucusu' boş.")
    anahtar = anahtar_oku()
    sonra, kayitlar, toplam = "", [], None
    while True:
        url = f"{taban}/operator/training/verified" + (f"?after={sonra}" if sonra else "")
        req = urllib.request.Request(url, headers={"authorization": "Bearer " + anahtar, "user-agent": "KampusAI-Egitim/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            veri = json.loads(r.read().decode("utf-8"))
        toplam = veri.get("count", toplam)
        for k in veri.get("items", []):
            k.pop("image", None)
            kayitlar.append(k)
        sonra = veri.get("next")
        if not sonra:
            break
    return toplam or 0, kayitlar


def kullanilanlar():
    return set(KULLANILAN.read_text(encoding="utf-8").split()) if KULLANILAN.exists() else set()


def zincir_oku():
    if ZINCIR.exists():
        return json.loads(ZINCIR.read_text(encoding="utf-8"))
    return {"surumler": []}


def ayar_degistir(alanlar):
    """ayarlar.json'daki üst düzey alanları biçimi bozmadan değiştirir."""
    yol = KIT / "ayarlar.json"
    metin = yol.read_text(encoding="utf-8")
    for ad, deger in alanlar.items():
        desen = re.compile(r'("' + re.escape(ad) + r'"\s*:\s*)("(?:[^"\\]|\\.)*"|[-0-9.]+)')
        if desen.search(metin):
            metin = desen.sub(lambda m: m.group(1) + json.dumps(deger, ensure_ascii=False), metin, count=1)
        else:
            metin = metin.rstrip().rstrip("}").rstrip() + f',\n  "{ad}": {json.dumps(deger, ensure_ascii=False)}\n}}\n'
    json.loads(metin)
    yol.write_text(metin, encoding="utf-8")


def metne_cevir(k):
    """100K kaydının (çok parçalı içerik) yalnızca metin olanlarını yerel eğitim biçimine çevirir."""
    msj = []
    for m in k["messages"]:
        c = m["content"]
        if isinstance(c, list):
            if any(p.get("type") == "image" for p in c):
                return None
            c = "".join(p.get("text", "") for p in c)
        msj.append({"role": m["role"], "content": c})
    return {"messages": msj, "kaynak": "tekrar-100k"}


def tur_verisi(a, yeni, tur_no):
    r = random.Random(f"tur-{tur_no}")
    ornekler, gorulen = [], set()
    for k in yeni:
        soru, cozum = (k.get("text") or "").strip(), (k.get("solution") or "").strip()
        if not soru or not cozum:
            continue
        h = hashlib.sha1(re.sub(r"\s+", " ", soru.lower()).encode("utf-8")).hexdigest()
        if h in gorulen:
            continue
        gorulen.add(h)
        ornekler.append({"messages": [{"role": "system", "content": sistem_istemi()}, {"role": "user", "content": soru},
                                      {"role": "assistant", "content": cozum}], "kaynak": f"katki-tur{tur_no}", "katki_id": k["id"]})
    oran = float(a.get("tekrar_oynatma_orani", 0.15))
    hedef = int(len(ornekler) * oran / (1 - oran))
    havuz = []
    kaynak = KIT / a.get("tekrar_oynatma_kaynagi", "veri/colab-100k/birlesik/egitim.jsonl")
    for k in jsonl_oku(kaynak):
        m = metne_cevir(k)
        if m:
            havuz.append(m)
    for onceki in sorted(VERI.glob("egitim_tur*.jsonl")):
        havuz += [x for x in jsonl_oku(onceki) if str(x.get("kaynak", "")).startswith("katki-")]
    tekrar = r.sample(havuz, min(hedef, len(havuz))) if havuz else []
    log(f"Tur {tur_no}: {len(ornekler)} yeni örnek + {len(tekrar)} tekrar örneği (%{oran * 100:.0f}; havuz {len(havuz)}).")
    veri = ornekler + tekrar
    r.shuffle(veri)
    return veri, [o["katki_id"] for o in ornekler]


def calistir(betik, *arg):
    komut = [sys.executable, str(KIT / "scripts" / betik), *arg]
    log("$", " ".join(komut))
    return subprocess.run(komut, cwd=str(KIT / "scripts")).returncode


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--durum", action="store_true")
    p.add_argument("--otomatik", action="store_true")
    p.add_argument("--zorla", action="store_true")
    p.add_argument("--v1-kaydet", action="store_true")
    arg = p.parse_args()
    baslat("tur50k")
    if arg.v1_kaydet:
        v1 = MODELLER / "kampusai-v1-16bit"
        if not (v1 / "config.json").exists():
            raise SystemExit(f"{v1} içinde config.json yok. Colab'ın Drive'a kaydettiği 'kampusai-v1-16bit' klasörünü buraya kopyalayın.")
        zincir = {"surumler": [{"surum": "v1", "tarih": time.strftime("%Y-%m-%d"), "temel": "Qwen3.5-4B",
                                "model_klasoru": "modeller/kampusai-v1-16bit", "yeni_ornek": 100000, "toplam_ornek": 100000, "tekrar_orani": 0}]}
        ZINCIR.write_text(json.dumps(zincir, ensure_ascii=False, indent=1), encoding="utf-8")
        ayar_degistir({"temel_model": "modeller/kampusai-v1-16bit", "zincir_surumu": "v1"})
        log("v1 (100K) sürüm zincirine yazıldı; 50K turları bu modelin üstüne kurulacak.")
        return 0
    a = ayarlar()
    esik = int(a.get("tur_esigi", 50000))
    toplam, kayitlar = katkilari_indir(a)
    eski = kullanilanlar()
    yeni = [k for k in kayitlar if k["id"] not in eski]
    log(f"Sunucuda doğrulanmış katkı: {toplam}; daha önce kullanılmamış: {len(yeni)}; eşik: {esik}.")
    if arg.durum:
        log(f"Eşiğe kalan: {max(0, esik - len(yeni))}.")
        return 0
    if len(yeni) < esik and not arg.zorla:
        log("Eşik dolmadı; tur başlatılmadı.")
        return 0
    zincir = zincir_oku()
    tur_no = len(zincir["surumler"]) + 1
    if tur_no == 1:
        raise SystemExit("Sürüm zincirinde v1 (100K) yok. Önce Colab'da eğitilen modeli modeller/kampusai-v1-16bit klasörüne koyup "
                         "'python tur50k.py --v1-kaydet' komutunu çalıştırın.")
    surum = f"v{tur_no}"
    onceki = zincir["surumler"][-1]
    KATKI.mkdir(parents=True, exist_ok=True)
    jsonl_yaz(KATKI / f"tur{tur_no}_ham.jsonl", yeni)
    veri, kullanilan_idler = tur_verisi(a, yeni, tur_no)
    dosya = f"egitim_tur{tur_no}.jsonl"
    jsonl_yaz(VERI / dosya, veri)
    ayar_degistir({"temel_model": onceki["model_klasoru"], "egitim_dosyasi": dosya, "zincir_surumu": surum})
    if calistir("adim3_egit.py") != 0:
        raise SystemExit("Eğitim (adım 3) hata verdi; aynı komutla tekrar çalıştırılırsa kaldığı yerden devam eder.")
    for eski in (CIKTI / "gguf", CIKTI / "gguf_gguf", CIKTI / "birlesik"):
        shutil.rmtree(eski, ignore_errors=True)   # önceki yarım çalışmanın GGUF'u varsa birleştirme atlanmasın
    if calistir("adim4_ollama.py", "--ara-dosyalari-tut") != 0:
        raise SystemExit("Paketleme (adım 4) hata verdi.")
    if not (CIKTI / "birlesik" / "config.json").exists():
        raise SystemExit("Birleştirilmiş 16-bit model (cikti/birlesik) oluşmadı; adım 4 günlüğündeki birleştirme hatasına bakın. "
                         "Sürüm zinciri güncellenmedi.")
    hedef = MODELLER / f"kampusai-{surum}-16bit"
    if hedef.exists():
        shutil.rmtree(hedef)
    shutil.move(str(CIKTI / "birlesik"), str(hedef))
    with open(KULLANILAN, "a", encoding="utf-8") as f:
        f.write("\n".join(kullanilan_idler) + "\n")
    zincir["surumler"].append({"surum": surum, "tarih": time.strftime("%Y-%m-%d"), "temel": onceki["surum"],
                               "model_klasoru": str(hedef.relative_to(KIT)).replace("\\", "/"), "yeni_ornek": len(kullanilan_idler),
                               "toplam_ornek": len(veri), "tekrar_orani": a.get("tekrar_oynatma_orani", 0.15)})
    ZINCIR.write_text(json.dumps(zincir, ensure_ascii=False, indent=1), encoding="utf-8")
    ayar_degistir({"temel_model": zincir["surumler"][-1]["model_klasoru"]})
    log(f"Tur {surum} tamamlandı. Dağıtım paketi: dagitim/. Bir sonraki turun başlangıç modeli: {hedef.name}.")
    log("Yayın için: 'Onaylıyorum, yayınla' onayıyla menüden Yayınla adımı çalıştırılır (bu betik yayın yapmaz).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
