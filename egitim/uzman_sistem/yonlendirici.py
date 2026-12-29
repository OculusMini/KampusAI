"""KampüsAI uzman yönlendiricisi: veriden öğrenilmiş küçük çok terimli Naive Bayes (modelsiz, anında; ~1 MB JSON).

yonlendir(metin, secili_ders=None) → "mat" | "fen" | "edb" | "sos" | "genel"
  • Uygulamada ders seçiliyse doğrudan o grup.
  • Sınıflar: mat, fen, edb, sos, ing (İngilizce → "genel": İngilizce için uzman yok, temel model yanıtlar).
  • En olası sınıfın olasılığı GUVEN eşiğinin altındaysa → "genel" (temel model).
Özellikler: küçük harfe çevrilmiş Türkçe sözcüklerin ilk 5 harfi (ek kökü yakalar) + bazı biçim belirteçleri.
Uygulamaya (js/ai/) aynı belirteçleme ile taşınır: model yonlendirici_model.json'dadır.

python yonlendirici.py --egit      → modeli 4 grubun eğitim bölümünden + 100K İngilizce'den öğrenir, kaydeder
python yonlendirici.py --olc       → 220 sınav + 4 grubun test bölümü + İngilizce test doğruluğu
"""
from __future__ import annotations

import argparse
import collections
import json
import math
import random
import re
import unicodedata
from pathlib import Path

DERS_GRUP = {"matematik": "mat", "fizik": "fen", "kimya": "fen", "biyoloji": "fen", "edebiyat": "edb", "cografya": "sos",
             "inkilap": "sos", "cagdas_tarih": "sos", "felsefe": "sos", "din": "sos", "ingilizce": "ing"}
SINIFLAR = ["mat", "fen", "edb", "sos", "ing", "genel"]
GUVEN = 0.80
ONEK = 6
MODEL = Path(__file__).with_name("yonlendirici_model.json")
ISTEK_ONEKLERI = ["bu soruyu çözer misin?", "şu soruyu adım adım çözer misin?", "bu soruda takıldım, çözümü gösterir misin?",
                  "soru:", "çözemedim, yardım eder misin?", "görseldeki şekle göre çöz:", "şekle bakarak çözer misin?"]


def belirtecler(metin: str) -> list:
    t = unicodedata.normalize("NFKC", metin).replace("İ", "i").replace("I", "ı").lower()
    for o in ISTEK_ONEKLERI:                                  # istek kalıbı ders bilgisi taşımaz
        t = t.replace(o, " ")
    out = [w[:ONEK] for w in re.findall(r"[a-zçğıöşüâîû]{2,}", t)]
    if "$" in t:
        out.append("<latex>")
    if re.search(r"\\(frac|sqrt|log|sin|cos|int|lim)", t):
        out.append("<latex_islem>")
    if re.search(r"[₀-₉]", t):
        out.append("<alt_simge>")
    if re.search(r"\b\d+\s*(m/s|km/sa|n|j|kj|w|v|ω|pa|mol|°c|hz)\b", t):
        out.append("<birim>")
    if re.search(r"\b1[0-9]{3}\b", t):
        out.append("<yil>")
    return out


def egit(ornekler, alfa=0.5, min_say=3):
    sinif_say = collections.Counter()
    oz = {c: collections.Counter() for c in SINIFLAR}
    for metin, c in ornekler:
        sinif_say[c] += 1
        oz[c].update(belirtecler(metin))
    toplam_oz = collections.Counter()
    for c in SINIFLAR:
        toplam_oz.update(oz[c])
    sozluk = sorted(w for w, n in toplam_oz.items() if n >= min_say)
    V = len(sozluk)
    model = {"siniflar": SINIFLAR, "onek": ONEK, "guven": GUVEN, "oncul": {}, "bilinmeyen": {}, "log": {}}
    n = sum(sinif_say.values())
    for c in SINIFLAR:
        top = sum(oz[c][w] for w in sozluk)
        model["oncul"][c] = round(math.log(sinif_say[c] / n), 4)
        model["bilinmeyen"][c] = round(math.log(alfa / (top + alfa * V)), 4)
        model["log"][c] = {w: round(math.log((oz[c][w] + alfa) / (top + alfa * V)), 3) for w in sozluk if oz[c][w]}
    return model


_M = None


def _model():
    global _M
    if _M is None:
        _M = json.loads(MODEL.read_text(encoding="utf-8"))
    return _M


def olasiliklar(metin: str) -> dict:
    m = _model()
    puan = {}
    bel = [w for w in belirtecler(metin) if any(w in m["log"][c] for c in m["siniflar"])]
    for c in m["siniflar"]:
        lg = m["log"][c]
        puan[c] = m["oncul"][c] + sum(lg.get(w, m["bilinmeyen"][c]) for w in bel)
    en = max(puan.values())
    z = sum(math.exp(v - en) for v in puan.values())
    return {c: math.exp(v - en) / z for c, v in puan.items()}, len(bel)


def yonlendir(metin: str, secili_ders: str | None = None) -> str:
    if secili_ders and secili_ders in DERS_GRUP:
        g = DERS_GRUP[secili_ders]
        return "genel" if g == "ing" else g
    p, n = olasiliklar(metin)
    c, en = max(p.items(), key=lambda x: x[1])
    if n < 2 or en < _model()["guven"] or c in ("ing", "genel"):
        return "genel"
    return c


def kayit_metni(k):
    um = "".join(p.get("text", "") for p in k["messages"][1]["content"] if p.get("type") == "text")
    if k.get("sunum") == "sayfa":            # fotoğraf: uygulamada önce görme modeli okur → çözümdeki kök satırı
        um = k["messages"][2]["content"][0]["text"].split("\n", 1)[0]
    return um


VERI = Path(__file__).resolve().parents[1] / "veri"


def _egitim_ornekleri(azami=40000):
    r = random.Random("yonlendirici")
    orn = []
    for g in ("mat", "fen", "edb", "sos"):
        L = [kayit_metni(json.loads(l)) for l in open(VERI / "uzman" / "paket" / g / "egitim.jsonl", encoding="utf-8")]
        r.shuffle(L)
        orn += [(m, g) for m in L[:azami]]
    ing = [kayit_metni(k) for k in map(json.loads, open(VERI / "colab-100k" / "birlesik" / "egitim.jsonl", encoding="utf-8"))
           if k["ders"] == "ingilizce"]
    orn += [(m, "ing") for m in ing]
    genel = [json.loads(l)["istem"] for l in open(Path(__file__).with_name("genel_istemler.jsonl"), encoding="utf-8")]
    orn += [(m, "genel") for m in genel[: int(len(genel) * 0.8)] for _ in range(8)]     # %80 eğitim (ağırlıklı), %20 ölçüm
    return orn


def olc():
    sonuc = {}
    dogru = top = 0
    hata = collections.Counter()
    for l in open(VERI / "colab-100k" / "sinav" / "sinav_220.jsonl", encoding="utf-8"):
        k = json.loads(l)
        beklenen = DERS_GRUP[k["ders"]]
        beklenen = "genel" if beklenen == "ing" else beklenen
        t = yonlendir(k["soru_koku"] + "\n" + "\n".join(map(str, k.get("secenekler") or [])))
        top += 1
        dogru += t == beklenen
        if t != beklenen:
            hata[(k["ders"], t)] += 1
    sonuc["sinav_220"] = (dogru, top, hata.most_common(8))
    for g in ("mat", "fen", "edb", "sos"):
        dogru = top = 0
        hata = collections.Counter()
        for l in open(VERI / "uzman" / "paket" / g / "test.jsonl", encoding="utf-8"):
            k = json.loads(l)
            t = yonlendir(kayit_metni(k))
            top += 1
            dogru += t == g
            if t != g:
                hata[(k["ders"], t)] += 1
        sonuc[g] = (dogru, top, hata.most_common(6))
    dogru = top = 0
    for l in open(VERI / "colab-100k" / "birlesik" / "test.jsonl", encoding="utf-8"):
        k = json.loads(l)
        if k["ders"] == "ingilizce":
            top += 1
            dogru += yonlendir(kayit_metni(k)) == "genel"
    sonuc["ingilizce→genel"] = (dogru, top, [])
    tut = [json.loads(l)["istem"] for l in open(Path(__file__).with_name("genel_istemler.jsonl"), encoding="utf-8")]
    tut = tut[int(len(tut) * 0.8):]
    sonuc["genel_istem_tutulan→genel"] = (sum(yonlendir(x) == "genel" for x in tut), len(tut), [x for x in tut if yonlendir(x) != "genel"][:5])
    genel = ["Merhaba, bugün nasılsın?", "Bana bir ders çalışma programı hazırlar mısın?", "YKS'ye kaç gün kaldı?",
             "Motivasyonum çok düştü, ne yapmalıyım?", "Teşekkürler, çok yardımcı oldun.", "Sınav kaygısıyla nasıl başa çıkarım?"]
    sonuc["sohbet→genel"] = (sum(yonlendir(x) == "genel" for x in genel), len(genel), [(x, yonlendir(x)) for x in genel if yonlendir(x) != "genel"])
    for ad, (d, t, h) in sonuc.items():
        print(f"{ad}: {d}/{t} = %{100 * d / max(1, t):.1f}  {h}")
    return sonuc


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--egit", action="store_true")
    ap.add_argument("--olc", action="store_true")
    a = ap.parse_args()
    if a.egit:
        m = egit(_egitim_ornekleri())
        MODEL.write_text(json.dumps(m, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print("model:", MODEL.name, round(MODEL.stat().st_size / 1e6, 2), "MB,", len(m["log"]["mat"]), "özellik (mat)")
    if a.olc:
        olc()
