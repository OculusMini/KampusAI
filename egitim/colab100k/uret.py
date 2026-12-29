"""Bir veri parçasını üretir: python uret.py --parca 01

Çıktı: veri/colab-100k/parca-01.jsonl, images/parca-01/, rapor/adim-01-rapor.md, rapor/onizleme-01.html
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import html
import importlib
import json
import multiprocessing as mp
import random
import re
import statistics
import sys
import time
import traceback
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
from kayit import Tekrar  # noqa: E402

# parça → (modül, toplam şablon, görsel şablon, varyasyon, başlangıç no)
PARCALAR = {
    "01": ("sablonlar.mat1", 450, 135, 20, 1),
    "02": ("sablonlar.mat2", 450, 135, 20, 451),
    "03": ("sablonlar.fiz", 550, 220, 20, 1), "05": ("sablonlar.biyo", 625, 188, 16, 1),
    "06e": ("sablonlar.edb", 350, 18, 20, 1), "06f": ("sablonlar.fel", 250, 13, 20, 1),
    "07e": ("sablonlar.edb2", 175, 9, 40, 351), "07d": ("sablonlar.din", 200, 10, 20, 1),
    "08": ("sablonlar.ing", 360, 54, 25, 1), "09": ("sablonlar.geo", 200, 80, 40, 1),
    "10i": ("sablonlar.ink", 150, 23, 40, 1), "10c": ("sablonlar.cag", 125, 19, 40, 1),
    # uzman sistemi — yeni aileler (100K'da yok)
    "11e": ("sablonlar.edb3", 12, 2, 120, 1001),
    "12e": ("sablonlar.edb4", 13, 0, 850, 2001),      # beceri: özgün paragraflı okuma
    "12g": ("sablonlar.geo2", 11, 3, 450, 1001),      # beceri: iklim ve nüfus tablosu
    "12i": ("sablonlar.ink2", 5, 1, 300, 1001),       # beceri: kronoloji
    "12c": ("sablonlar.cag2", 5, 1, 260, 1001),
}


def ayrim(sid: str) -> str:
    h = int(hashlib.md5(sid.encode()).hexdigest(), 16) % 100
    return "dogrulama" if h < 3 else ("test" if h < 5 else "egitim")


def sablonlari_al(parca: str):
    mod_ad, toplam, gorsel, vary, bas = PARCALAR[parca]
    mod = importlib.import_module(mod_ad)
    return mod.KAYIT.sablonlar(toplam=toplam, gorsel=gorsel, varyasyon=vary, baslangic=bas)


_SABLONLAR = None


_ATAMA = {}


def _isci_baslat(parca, atama=None):
    global _SABLONLAR
    _SABLONLAR = {s.id: s for s in sablonlari_al(parca)}
    for sid, n in (atama or {}).items():
        _SABLONLAR[sid].varyasyon = n


def kapasite(sid, ust=None, deneme=1500):
    """Şablonun üretebileceği benzersiz varyasyon sayısını (en fazla `ust`; varsayılan max(30, hedef+10)) ölçer."""
    sab = _SABLONLAR[sid]
    ust = ust or max(30, sab.varyasyon + 10, int(sab.varyasyon * 1.15))
    r = random.Random(sid + "-kap")
    gor, n = set(), 0
    for _ in range(deneme):
        if len(gor) >= ust:
            break
        try:
            s = sab.fn(r, sab.form)
            sec, _ = C.secenek_uret(s, r.randrange(5), r)
        except Exception:
            continue
        gor.add(C.anahtar(s, sec))
    return sid, len(gor)


def dagit(sablonlar, kap, hedef_ort):
    """Toplam = şablon sayısı × hedef_ort olacak biçimde varyasyonları dağıtır (dar şablonlar azaltılır,
    fark geniş şablonlara en fazla 30'a kadar eşit dağıtılır)."""
    hedef = len(sablonlar) * hedef_ort
    tavan = max(30, hedef_ort + 10, int(hedef_ort * 1.15))   # geniş şablonlar dar olanların açığını kapatabilsin
    atama = {s.id: min(hedef_ort, kap[s.id]) for s in sablonlar}
    eksik = hedef - sum(atama.values())
    while eksik > 0:
        adaylar = [s.id for s in sablonlar if atama[s.id] < min(tavan, kap[s.id])]
        if not adaylar:
            raise SystemExit(f"Kapasite yetersiz: {eksik} varyasyon eksik")
        for sid in adaylar:
            if eksik == 0:
                break
            atama[sid] += 1
            eksik -= 1
    return atama


def kok_anahtari(kok: str, secenekler) -> str:
    """Kayıttan da kurulabilen benzersizlik anahtarı: normalize kök + sıralı şıklar (uzman genişletmesinde eskiyi elemek için)."""
    kok = re.sub(r"\s+", " ", kok.replace("**", "")).strip()
    return C.ozet(kok + "|" + "|".join(sorted(C._norm(x) for x in secenekler)))


def sablon_isle(is_):
    sid, hedefler, parca = is_[:3]
    ops = is_[3] if len(is_) > 3 else {}          # uzman genişletmesi: tohum, haric, id_ek, klasor, esnek
    import gorsel as G
    sab = _SABLONLAR[sid]
    r = random.Random(sid + ops.get("tohum", "-v1"))
    haric = ops.get("haric") or set()
    kayitlar, gorulen, deneme, v = [], set(), 0, 0
    resim_klasor = C.VERI / "images" / ops.get("klasor", f"parca-{parca}")
    resim_klasor.mkdir(parents=True, exist_ok=True)
    hata_say = collections.Counter()
    while v < sab.varyasyon:
        deneme += 1
        if deneme > max(3000, sab.varyasyon * 100):
            if ops.get("esnek"):
                break
            raise RuntimeError(f"{sid} ({sab.aile} form {sab.form}): {v} benzersiz varyasyon üretilebildi; "
                               f"hatalar: {dict(hata_say)}")
        try:
            s = sab.fn(r, sab.form)
        except Tekrar:
            hata_say["tekrar"] += 1
            continue
        except (ZeroDivisionError, ValueError, IndexError, statistics.StatisticsError, OverflowError) as e:
            hata_say[type(e).__name__] += 1      # nadir parametre kenar durumu: bu varyasyon atlanır
            continue
        if sab.gorsel_tipi == "sekil" and not s.sekil:
            raise RuntimeError(f"{sid}: şekilli formda şekil yok")
        try:
            secenekler, di = C.secenek_uret(s, hedefler[v], r)
        except ValueError as e:
            hata_say[str(e)] += 1
            continue
        anahtar = C.anahtar(s, secenekler)
        if anahtar in gorulen:
            hata_say["ayni"] += 1
            continue
        if haric and kok_anahtari(s.soru, secenekler) in haric:
            hata_say["eski"] += 1
            continue
        gorulen.add(anahtar)
        kid = f"{sid}-{ops.get('id_ek', '')}{v + 1:02d}"
        gorsel = sab.tur == "gorsel"
        sokratik = (not gorsel) and r.random() < 0.04
        sistem = C.sistem_istemi(r, sokratik=sokratik)
        icerik = []
        sunum = ""
        if gorsel:
            if sab.gorsel_tipi == "sekil" and v % 2 == 0:
                sunum = "sekil"
                yol = resim_klasor / f"{kid}.png"
                w, h = (6.4, 4.8)
                if s.sekil[0] in ("tablo",):
                    w, h = (6.4, 3.2)
                G.sekil_kaydet(s.sekil, yol, w, h)
                metin = r.choice(C._SEKIL_ISTEK) + s.soru + "\n\n" + C.secenek_metni(secenekler)
            else:
                sunum = "sayfa"
                yol = resim_klasor / f"{kid}.jpg"
                G.sayfa_kaydet(yol, s.soru, secenekler, sekil=s.sekil, r=r,
                               numara=r.choice([None, None, r.randint(1, 40)]))
                metin = r.choice(C._FOTO_ISTEK)
            icerik.append({"type": "image", "image": str(yol.relative_to(C.VERI)).replace("\\", "/")})
            icerik.append({"type": "text", "text": metin})
        else:
            icerik.append({"type": "text", "text": r.choice(C._ISTEK_ONEK) + s.soru + "\n\n" + C.secenek_metni(secenekler)})
        cevap = C.sokratik_cevap(s) if sokratik else C.cevap_metni(s, secenekler, di, gorsel, sayfa=sunum == "sayfa")
        kayitlar.append({
            "id": kid, "ders": sab.ders, "parca": parca, "sinif": sab.sinif, "unite": sab.unite,
            "kazanim_kodu": sab.kazanim_kodu, "kazanim": sab.kazanim, "sablon_id": sid, "aile": sab.aile,
            "form": sab.form, "varyasyon": v + 1, "tur": sab.tur, "gorsel_tipi": sab.gorsel_tipi, "sunum": sunum,
            "zorluk": s.zorluk, "mod": "sokratik" if sokratik else "normal", "cevap": C.HARFLER[di],
            "secenekler": secenekler, "ayrim": ayrim(sid),
            "messages": [
                {"role": "system", "content": [{"type": "text", "text": sistem}]},
                {"role": "user", "content": icerik},
                {"role": "assistant", "content": [{"type": "text", "text": cevap}]},
            ],
        })
        v += 1
    return kayitlar


def onizleme(kayitlar, yol: Path, parca: str, n=40):
    r = random.Random(parca + "-onizleme")
    secim = r.sample(kayitlar, min(n, len(kayitlar)))
    parcalar = []
    for k in secim:
        u = k["messages"][1]["content"]
        img = "".join(f'<img src="../{html.escape(p["image"])}" style="max-width:520px;display:block;margin:6px 0">'
                      for p in u if p["type"] == "image")
        txt = "".join(html.escape(p["text"]) for p in u if p["type"] == "text")
        cev = html.escape(k["messages"][2]["content"][0]["text"])
        parcalar.append(f'<div class="k"><b>{k["id"]}</b> · {html.escape(k["kazanim_kodu"])} · {k["tur"]} '
                        f'{k["sunum"]} · {k["mod"]} · cevap {k["cevap"]}{img}<pre>{txt}</pre>'
                        f'<details><summary>Cevap</summary><pre>{cev}</pre></details></div>')
    yol.write_text(
        "<!doctype html><meta charset=utf-8><title>Önizleme " + parca + "</title>"
        "<link rel=stylesheet href=https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css>"
        "<script defer src=https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js></script>"
        "<script defer src=https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js "
        "onload=\"renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},"
        "{left:'$',right:'$',display:false}]})\"></script>"
        "<style>body{font-family:sans-serif;max-width:900px;margin:auto}.k{border:1px solid #ccc;margin:12px 0;"
        "padding:10px}pre{white-space:pre-wrap;font-family:inherit}</style>"
        f"<h1>Parça {parca} — rastgele {len(secim)} soru</h1>" + "".join(parcalar), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--parca", required=True)
    ap.add_argument("--isci", type=int, default=16)
    ap.add_argument("--sadece", default="", help="yalnızca bu aile adını üret (deneme için)")
    args = ap.parse_args()
    parca = args.parca
    t0 = time.time()
    sablonlar = sablonlari_al(parca)
    if args.sadece:
        sablonlar = [s for s in sablonlar if s.aile == args.sadece]
    with mp.Pool(args.isci, initializer=_isci_baslat, initargs=(parca,)) as havuz:
        kap = dict(havuz.map(kapasite, [s.id for s in sablonlar], chunksize=4))
    atama = dagit(sablonlar, kap, sablonlar[0].varyasyon) if not args.sadece else {s.id: min(s.varyasyon, kap[s.id]) for s in sablonlar}
    for s in sablonlar:
        s.varyasyon = atama[s.id]
    dar = sorted((kap[s.id], s.id) for s in sablonlar if kap[s.id] < 20)
    if dar:
        print(f"Parametre uzayı dar şablon: {len(dar)} (en dar {dar[:5]})")
    toplam = sum(s.varyasyon for s in sablonlar)
    harfler = C.harf_dagilimi(toplam, random.Random("harf-" + parca))
    isler, i = [], 0
    for s in sablonlar:
        isler.append((s.id, harfler[i:i + s.varyasyon], parca))
        i += s.varyasyon
    C.VERI.mkdir(parents=True, exist_ok=True)
    (C.VERI / "rapor").mkdir(exist_ok=True)
    kayitlar, hatalar = [], []
    with mp.Pool(args.isci, initializer=_isci_baslat, initargs=(parca, {s.id: s.varyasyon for s in sablonlar})) as havuz:
        for sonuc in havuz.imap_unordered(_guvenli, isler, chunksize=2):
            if isinstance(sonuc, str):
                hatalar.append(sonuc)
            else:
                kayitlar.extend(sonuc)
    if hatalar:
        print("ÜRETİM HATALARI:")
        for h in hatalar:
            print(h)
        sys.exit(1)
    kayitlar.sort(key=lambda k: k["id"])
    # doğrulama
    dogrulama = []
    for k in kayitlar:
        for h in C.kaydi_dogrula(k):
            dogrulama.append(f"{k['id']}: {h}")
    # şablonlar arası birebir kopya
    kok_say = collections.Counter(C.ozet(k["messages"][1]["content"][-1]["text"].split("\n\nA)")[0])
                                  for k in kayitlar if k["sunum"] != "sayfa")
    kopya = sum(v - 1 for v in kok_say.values() if v > 1)
    # sınav sızıntısı
    sizinti = sinav_sizinti(kayitlar)
    if dogrulama:
        print("DOĞRULAMA HATALARI:", len(dogrulama))
        for h in dogrulama[:50]:
            print(h)
    if args.sadece:
        onizleme(kayitlar, C.VERI / "rapor" / f"deneme-{args.sadece}.html", parca, n=60)
        print(f"{len(kayitlar)} kayıt, {time.time() - t0:.0f} sn; kopya={kopya}; sızıntı={len(sizinti)}")
        return
    with open(C.VERI / f"parca-{parca}.jsonl", "w", encoding="utf-8") as f:
        for k in kayitlar:
            f.write(json.dumps(k, ensure_ascii=False) + "\n")
    rapor(kayitlar, sablonlar, parca, dogrulama, kopya, sizinti, time.time() - t0)
    onizleme(kayitlar, C.VERI / "rapor" / f"onizleme-{parca}.html", parca)
    print(f"Parça {parca}: {len(kayitlar)} kayıt, {time.time() - t0:.0f} sn, doğrulama hatası {len(dogrulama)}, "
          f"kopya {kopya}, sınav sızıntısı {len(sizinti)}")
    if dogrulama or sizinti:
        sys.exit(2)


def _guvenli(is_):
    try:
        return sablon_isle(is_)
    except Exception:
        return f"{is_[0]}: {traceback.format_exc(limit=3)}"


def sinav_sizinti(kayitlar, esik=0.6):
    yol = C.VERI / "sinav" / "sinav_220.jsonl"
    if not yol.exists():
        return []
    sinav = []
    for satir in open(yol, encoding="utf-8"):
        k = json.loads(satir)
        sinav.append((k["id"], C.ngram(k["soru_koku"])))
    bulunan = []
    for k in kayitlar:
        kok = k["messages"][1]["content"][-1]["text"].split("\n\nA)")[0]
        if k["sunum"] == "sayfa":
            continue
        g = C.ngram(kok)
        for sid, sg in sinav:
            if C.benzerlik(g, sg) >= esik:
                bulunan.append((k["id"], sid))
    return bulunan


def rapor(kayitlar, sablonlar, parca, dogrulama, kopya, sizinti, sure):
    say = collections.Counter
    tur = say(k["tur"] for k in kayitlar)
    harf = say(k["cevap"] for k in kayitlar if k["mod"] == "normal")
    ayr = say(k["ayrim"] for k in kayitlar)
    sunum = say(k["sunum"] for k in kayitlar if k["sunum"])
    kaz = say(k["kazanim_kodu"] + " " + k["kazanim"] for k in kayitlar)
    stur = say(s.tur for s in sablonlar)
    mod = say(k["mod"] for k in kayitlar)
    n = len(kayitlar)
    satirlar = [f"# Adım {int(parca[:2])} raporu — parça {parca}", "",
                f"- Kayıt: **{n}** ({sure / 60:.1f} dk)",
                f"- Özgün şablon: **{len(sablonlar)}** (metin {stur['metin']}, görsel {stur['gorsel']}); "
                f"şablon başına ortalama {n / len(sablonlar):.1f} varyasyon (en az {min(s.varyasyon for s in sablonlar)}, en çok {max(s.varyasyon for s in sablonlar)})",
                f"- Metin / görsel soru: {tur['metin']} / {tur['gorsel']}",
                f"- Görsel sunum: şekil+metin {sunum['sekil']}, sayfa/fotoğraf {sunum['sayfa']}",
                f"- Mod: normal {mod['normal']}, sokratik {mod['sokratik']}",
                f"- Ayrım (şablon bazlı): eğitim {ayr['egitim']}, doğrulama {ayr['dogrulama']}, test {ayr['test']}",
                f"- Doğrulama hatası: **{len(dogrulama)}**; şablonlar arası birebir kopya kök: {kopya}; "
                f"sınavla benzerlik (≥0,6): **{len(sizinti)}**",
                "", "## Doğru şık dağılımı (normal mod)", "",
                " | ".join(f"{h}: {harf[h]} (%{100 * harf[h] / max(1, sum(harf.values())):.1f})" for h in C.HARFLER),
                "", "## Kazanım kapsamı", "", "| Kazanım | Soru |", "|---|---:|"]
    satirlar += [f"| {k} | {v} |" for k, v in sorted(kaz.items())]
    (C.VERI / "rapor" / f"adim-{parca}-rapor.md").write_text("\n".join(satirlar) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
