"""Uzman sistemi Adım 1c: 4 grup veri setini temizler, dengeler, Maarif etiketler ve Colab paketine dönüştürür.

python uzman_paketle.py           → veri/uzman/paket/<grup>/{egitim,dogrulama,test}.jsonl + images/ + manifest.json
                                     veri/uzman/KampusAI-Uzman-veri.zip
Yapılanlar:
  • görünmeyen birleşik nokta (i̇) → i
  • ayrım her kayıtta şablon kuralıyla yeniden hesaplanır (kimyadaki farklı kural düzeltilir)
  • tekrar (kök + şıklar) elenir; kimyanın şık karıştırılmış kopyalarından tek kopya kalır
  • aynı öncül ifadesi en fazla 20 kez
  • fen 45.000'e (önce 100K kayıtları korunarak) indirilir
  • yalnızca metin kayıtlarında şık yeri değiştirilerek doğru şık dengesi %20 ± 1'e getirilir
  • maarif_sinif / maarif_tema / maarif_eslesme (kesin | yaklasik | yok | kaynak_yok) ve beceri alanları eklenir
"""
from __future__ import annotations

import collections
import hashlib
import json
import random
import re
import shutil
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
import uret  # noqa: E402
from uzman_genislet import kayit_koku  # noqa: E402

KOK = C.VERI.parent / "uzman"
PAKET = KOK / "paket"
HEDEF = {"mat": 50000, "fen": 50000, "edb": 50000, "sos": 50000}
HARF = "ABCDE"

# ---------------------------------------------------------------- Maarif eşlemesi
K, Y = "kesin", "yaklasik"
MAARIF = [  # (ders, ünite içinde geçen ifade, maarif sınıf, tema, durum)
    ("matematik", "Sayılar", None, "Sayılar", K), ("matematik", "Nicelikler ve Değişimler", None, "Nicelikler ve Değişimler", K),
    ("matematik", "Eşlik ve Benzerlik", None, "Eşlik ve Benzerlik", K), ("matematik", "Sayma, Algoritma", None, "Sayma, Algoritma ve Bilişim", K),
    ("matematik", "Algoritma ve Bilişim", None, "Algoritma ve Bilişim", K), ("matematik", "İstatistiksel", None, "İstatistiksel Araştırma Süreci", K),
    ("matematik", "Veriden Olasılığa", None, "Veriden Olasılığa", K), ("matematik", "Analitik İnceleme", None, "Analitik İnceleme", K),
    ("matematik", "Dörtgenler", 11, "Geometrik Şekiller", K), ("matematik", "Geometrik Şekiller", None, "Geometrik Şekiller", K),
    ("matematik", "Üçgenler ve Benzerlik", 9, "Eşlik ve Benzerlik", Y), ("matematik", "TYT Temel", 9, "Sayılar", Y),
    ("matematik", "Fonksiyonlar ve Grafikler", 11, "Nicelikler ve Değişimler", Y), ("matematik", "Katı Cisimler", 12, "Geometrik Cisimler", Y),
    ("matematik", "Üstel ve Logaritmik", 12, "Nicelikler ve Değişimler", Y), ("matematik", "Diziler", 12, "Nicelikler ve Değişimler", Y),
    ("matematik", "Türev", 12, "Değişimin Matematiği", Y), ("matematik", "İntegral", 12, "Değişimin Matematiği", Y),
    ("matematik", "Trigonometri", 12, "Geometrik Şekiller", Y), ("matematik", "Dönüşümler", 10, "Analitik İnceleme", Y),
    ("matematik", "Analitik Geometri", 12, "Geometrik Şekiller", Y), ("matematik", "Temel Matematik", 9, "Sayılar", Y),
    ("fizik", "Akışkanlar", 9, "Akışkanlar", K), ("fizik", "Elektrik ve Manyetizma", 11, "Elektrik ve Manyetizma", K),
    ("fizik", "Enerji ve Momentum", 12, "Enerji", Y), ("fizik", "Dalgalar ve Optik", 11, "Optik", Y), ("fizik", "Optik", 11, "Optik", K),
    ("fizik", "Kuvvet ve Hareket", None, "Kuvvet ve Hareket", K), ("fizik", "Enerji", None, "Enerji", K), ("fizik", "Elektrik", 10, "Elektrik", K),
    ("fizik", "Dalgalar", None, "Dalgalar", K), ("fizik", "Çembersel", 12, "Kuvvet ve Hareket", Y), ("fizik", "Harmonik", 12, "Kuvvet ve Hareket", Y),
    ("fizik", "Atom Fiziği", 12, "Madde ve Doğası", Y), ("fizik", "Modern Fizik", 12, "Madde ve Doğası", Y), ("fizik", "Madde ve Özellikleri", 12, "Madde ve Doğası", Y),
    ("kimya", "Etkileşim", None, "Etkileşim", Y), ("kimya", "Tepkime", None, "Etkileşim", Y), ("kimya", "Denge", None, "Etkileşim", Y),
    ("kimya", "Elektrik", None, "Etkileşim", Y), ("kimya", "Sürdürülebilirlik", None, "Sürdürülebilirlik", Y), ("kimya", "Atom", None, "Çeşitlilik", Y),
    ("kimya", "Molekül", None, "Çeşitlilik", Y), ("kimya", "Sentez", None, "Çeşitlilik", Y),
    ("biyoloji", "Yaşam Bilimi", 9, "Yaşam", Y), ("biyoloji", "Temel Bileşen", 9, "Yaşam", Y), ("biyoloji", "Sınıflandırma", 9, "Yaşam", Y),
    ("biyoloji", "Hücre Bölünme", 12, "Üreme", Y), ("biyoloji", "Hücre", 9, "Organizasyon", Y), ("biyoloji", "Dokuları", 9, "Organizasyon", Y),
    ("biyoloji", "Ekoloji", 10, "Ekoloji", K), ("biyoloji", "Canlılar ve Çevre", 10, "Ekoloji", Y), ("biyoloji", "Enerji Dönüşüm", 10, "Enerji", Y),
    ("biyoloji", "Kalıtım", 12, "Gen", Y), ("biyoloji", "Genden Protein", 12, "Gen", Y), ("biyoloji", "Üreme", 12, "Üreme", Y),
    ("biyoloji", "Sinir", 11, "Tepki", Y), ("biyoloji", "Endokrin", 11, "Tepki", Y), ("biyoloji", "Duyu", 11, "Tepki", Y), ("biyoloji", "Destek ve Hareket", 11, "Tepki", Y),
    ("biyoloji", "Sindirim", 11, "Homeostazi", Y), ("biyoloji", "Dolaşım", 11, "Homeostazi", Y), ("biyoloji", "Solunum", 11, "Homeostazi", Y),
    ("biyoloji", "Üriner", 11, "Homeostazi", Y), ("biyoloji", "Bağışıklık", 11, "Homeostazi", Y),
    ("cografya", "Harita", 9, "Mekânsal Bilgi Teknolojileri", Y), ("cografya", "Nüfus", None, "Beşerî Sistemler ve Süreçler", Y),
    ("cografya", "Bölgeleri", None, "Bölgeler, Ülkeler ve Küresel Bağlantılar", Y),
    ("cografya", "Tarım", None, "Ekonomik Faaliyetler ve Etkileri", Y), ("cografya", "Enerji", None, "Ekonomik Faaliyetler ve Etkileri", Y),
    ("cografya", "Maden", None, "Ekonomik Faaliyetler ve Etkileri", Y), ("cografya", "Turizm", None, "Ekonomik Faaliyetler ve Etkileri", Y),
    ("cografya", "Ekonomik", None, "Ekonomik Faaliyetler ve Etkileri", Y), ("cografya", "", None, "Doğal Sistemler ve Süreçler", Y),
    ("felsefe", "Felsefeyle Tanışma", 10, "Felsefenin Doğası", K), ("felsefe", "Mantık", 10, "Felsefe, Mantık ve Argümantasyon", Y),
    ("felsefe", "Sanat Felsefesi", 10, "Estetik ve Sanat Felsefesi", K), ("felsefe", "Varlık", 10, "Varlık Felsefesi", K),
    ("felsefe", "Bilgi Felsefesi", 10, "Bilgi Felsefesi", K), ("felsefe", "Ahlak", 10, "Ahlak Felsefesi", K), ("felsefe", "Siyaset", 10, "Siyaset Felsefesi", K),
    ("felsefe", "Din Felsefesi", 10, "Din Felsefesi", K), ("felsefe", "Bilim Felsefesi", 10, "Bilim Felsefesi", K),
]


def maarif(k):
    d, u, s = k["ders"], k["unite"], k["sinif"]
    if d in ("din", "inkilap"):
        return None, "", "kaynak_yok"          # TYMM sayfası okunamadı (HTTP 500)
    if d in ("edebiyat", "cagdas_tarih"):
        return None, "", "yok"                 # TDE programı metin/tema temelli; çağdaş tarih 12. sınıf (eski program)
    for ders, ifade, sinif, tema, durum in MAARIF:
        if ders == d and ifade.lower() in u.lower():
            return (sinif or s), tema, durum
    return None, "", "yok"


# ---------------------------------------------------------------- yardımcılar
def metinleri_duzelt(k):
    def d(t):
        return t.replace("i̇", "i").replace("İ", "İ") if isinstance(t, str) else t
    k["secenekler"] = [d(x) for x in k["secenekler"]]
    for msg in k["messages"]:
        for p in msg["content"]:
            if p.get("type") == "text":
                p["text"] = d(p["text"])


def anahtar(k):
    return uret.kok_anahtari(kayit_koku(k), k["secenekler"])


def oncul_listesi(k):
    return [s.strip() for s in re.findall(r"^(?:I|II|III|IV|V)\. (.+)$", kayit_koku(k), re.M)]


def beceri_mi(k):
    """Beceri temelli (bağlam / veri / görsel yorum) soru için kaba ölçüt."""
    kok = kayit_koku(k)
    return k["tur"] == "gorsel" or len(kok) >= 220 or bool(re.search(r"tablo|grafik|verilere göre|deney|gözlem|örnek ?olay", kok, re.I))


def harf_degistir(k, yeni):
    """Yalnızca metin kayıtları: doğru şıkkı `yeni` harfine taşır (iki şıkkın yerini değiştirir)."""
    i, j = HARF.index(k["cevap"]), HARF.index(yeni)
    sec = k["secenekler"]
    sec[i], sec[j] = sec[j], sec[i]
    up = k["messages"][1]["content"][-1]
    on, _, _ = up["text"].partition("\n\nA) ")
    up["text"] = on + "\n\n" + C.secenek_metni(sec)
    ap = k["messages"][2]["content"][0]
    ap["text"] = re.sub(r"\nDoğru cevap: [A-E]$", f"\nDoğru cevap: {yeni}", ap["text"])
    k["cevap"] = yeni


def dengele(kayitlar, r):
    normal = [k for k in kayitlar if k["mod"] == "normal"]
    say = collections.Counter(k["cevap"] for k in normal)
    hedef = len(normal) / 5
    sayi_bas = re.compile(r"^\s*\$?\s*[-−+]?\(?\s*\d")
    tasinabilir = [k for k in normal if k.get("sunum", "") == "" and k["tur"] == "metin"
                   and not all(sayi_bas.match(x) for x in k["secenekler"])]      # sayıyla başlayan (birimli dahil) şıkların sırası korunur
    r.shuffle(tasinabilir)
    for k in tasinabilir:
        fazla = k["cevap"]
        if say[fazla] <= hedef:
            continue
        eksik = min(HARF, key=lambda h: say[h])
        if say[eksik] >= hedef:
            break
        harf_degistir(k, eksik)
        say[fazla] -= 1
        say[eksik] += 1
    return say


def grup_isle(g, r):
    dosyalar = sorted((KOK / g).glob("temel-*.jsonl")) + sorted((KOK / g).glob("ek-*.jsonl")) + sorted((KOK / g).glob("yeni-*.jsonl")) + sorted((KOK / g).glob("bilgi-*.jsonl"))
    gorulen, kayitlar = set(), []
    oncul = collections.Counter()
    elenen = collections.Counter()
    for f in dosyalar:                                    # önce 100K (temel-*), sonra genişletme ve yeni aileler
        for satir in open(f, encoding="utf-8"):
            k = json.loads(satir)
            metinleri_duzelt(k)
            if k.get("sunum") != "sekil":
                a = anahtar(k)
                if a in gorulen:
                    elenen["tekrar"] += 1
                    continue
                gorulen.add(a)
            on = oncul_listesi(k)
            if any(oncul[o] >= 20 for o in on):
                elenen["öncül sınırı"] += 1
                continue
            oncul.update(on)
            k["ayrim"] = "egitim" if k["mod"] == "bilgi" else uret.ayrim(k["sablon_id"])
            k["kaynak"] = "100k" if f.name.startswith("temel-") else k.get("kaynak", "uzman-yeni")
            ms, mt, md = maarif(k)
            k["maarif_sinif"], k["maarif_tema"], k["maarif_eslesme"] = ms, mt, md
            k["beceri"] = beceri_mi(k)
            kayitlar.append(k)
    if len(kayitlar) > HEDEF[g]:
        ek = [k for k in kayitlar if k["kaynak"] != "100k"]
        r.shuffle(ek)
        ek.sort(key=lambda k: (k["beceri"], k["mod"] == "bilgi", k["kaynak"] != "uzman-genisletme"))   # önce beceri dışı genişletme kayıtları atılır
        at = {id(k) for k in ek[:len(kayitlar) - HEDEF[g]]}
        elenen["hedef üstü"] += len(at)
        kayitlar = [k for k in kayitlar if id(k) not in at]
    harf = dengele(kayitlar, r)
    return kayitlar, elenen, harf


def main():
    r = random.Random("uzman-paket")
    if PAKET.exists():
        shutil.rmtree(PAKET, ignore_errors=True)        # kilitli dosya kalırsa üzerine yazılır
    ozet = {}
    for g in ("mat", "fen", "edb", "sos"):
        kayitlar, elenen, harf = grup_isle(g, r)
        hedef_klasor = PAKET / g
        hedef_klasor.mkdir(parents=True, exist_ok=True)
        ayr = collections.defaultdict(list)
        resimler = set()
        for k in kayitlar:
            ayr[k["ayrim"]].append(k)
            for p in k["messages"][1]["content"]:
                if p.get("type") == "image":
                    resimler.add(p["image"])
        sha = {}
        for a, L in ayr.items():
            yol = hedef_klasor / f"{a}.jsonl"
            with open(yol, "w", encoding="utf-8") as f:
                for k in L:
                    f.write(json.dumps(k, ensure_ascii=False) + "\n")
            sha[yol.name] = hashlib.sha256(yol.read_bytes()).hexdigest()
        for rel in resimler:
            hedef = hedef_klasor / rel
            hedef.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(C.VERI / rel, hedef)
        say = collections.Counter
        m = {"grup": g, "kayit": len(kayitlar), "ayrim": {a: len(L) for a, L in ayr.items()},
             "ders": dict(say(k["ders"] for k in kayitlar)), "kaynak": dict(say(k["kaynak"] for k in kayitlar)),
             "gorsel": sum(k["tur"] == "gorsel" for k in kayitlar), "beceri_orani": round(sum(k["beceri"] for k in kayitlar) / len(kayitlar), 3),
             "maarif_eslesme": dict(say(k["maarif_eslesme"] for k in kayitlar)), "dogru_sik": dict(sorted(harf.items())),
             "elenen": dict(elenen), "resim": len(resimler), "sha256": sha}
        (hedef_klasor / "manifest.json").write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
        ozet[g] = m
        print(g, json.dumps({x: m[x] for x in ("kayit", "ayrim", "gorsel", "beceri_orani", "maarif_eslesme", "elenen")}, ensure_ascii=False), flush=True)
    (PAKET / "ozet.json").write_text(json.dumps(ozet, ensure_ascii=False, indent=1), encoding="utf-8")
    # sınav dosyası da pakete (eğitimde kullanılmaz; yalnızca önce/sonra sınavı)
    shutil.copytree(C.VERI / "sinav", PAKET / "sinav")
    shutil.copy(KOK.parent.parent / "uzman_sistem" / "genel_istemler.jsonl", PAKET / "genel_istemler.jsonl")   # koruma payı istemleri
    zip_yol = KOK / "KampusAI-Uzman-veri.zip"
    with zipfile.ZipFile(zip_yol, "w", zipfile.ZIP_STORED) as z:
        for p in sorted(PAKET.rglob("*")):
            if p.is_file():
                z.write(p, "uzman/" + str(p.relative_to(PAKET)).replace("\\", "/"))
    print("ZIP:", zip_yol, round(zip_yol.stat().st_size / 1e9, 2), "GB")


if __name__ == "__main__":
    main()
