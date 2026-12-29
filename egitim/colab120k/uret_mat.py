"""Matematik soruları (Maarif uyumlu, önce akıl yürütme biçimli) — Adım 1: Ünite 1–4, 450 şablon × 20 = 9.000 soru.

Soru üretim çekirdeği 100K'da doğrulanmış aile fonksiyonlarıdır (colab100k/sablonlar). Bu betik:
  - şablonları Maarif öğrenme çıktılarına göre dengeli seçer (68 görsel şablon),
  - her şablondan tam 20 benzersiz varyasyon üretir (kök ifadesi 3 kalıp + istek çerçevesi + sayısal değişim),
  - yanıtları "İstenen → Kullanılacak bilgi → adımlar → Kontrol → Sonuç → Doğru cevap" biçiminde uzatır,
  - her soruyu kullandığı kanonik bilgiye (bilgi_ids) bağlar.
Kullanım: python uret_mat.py --adim 01 [--isci 12]
"""
from __future__ import annotations

import argparse
import collections
import importlib
import json
import os
import multiprocessing as mp
import random
import statistics
import sys
import time
import traceback

import ortak120k as O
import mat_mufredat as MM

C = O.C
VARYASYON = 20
KAPASITE_ESIGI = 22   # 20 varyasyon + harf dengesi ve tekrar reddi için pay
AGIRLIK = {"MAT-M06": 1.8}
# Kalite kontrolünde kusurlu bulunan formlar (anlamsız soru, şekil-metin uyumsuzluğu, zayıf üretim)
ELLE_YASAK = {("ikinci_fonk", 2), ("dortgen2", 16), ("benzerlik", 0), ("benzerlik", 1), ("logaritma", 13), ("uslu", 5),
              ("grafik_problem", 5), ("ucgen_aci", 6), ("turev_uyg", 18), ("kosullu", 1), ("sayma", 3), ("istatistik10", 7),
              ("turev_uyg", 12)}   # turev_uyg/12, Adım 1'deki parabol/4 ile aynı soruyu üretiyor
_SF = O.RAPOR / "sizinti_yasakli_form.json"
if _SF.exists():    # kapalı sınava benzediği için doğrulayıcının yasakladığı formlar
    ELLE_YASAK |= {tuple([x.split("/")[0], int(x.split("/")[1])]) for x in json.loads(_SF.read_text(encoding="utf-8"))}
_KY = O.RAPOR / "qa" / "kalite_yasak_form.json"
if _KY.exists():    # Sonnet 5.5 kalite denetiminde soru kusuru bulunan formlar (iki doğru şık, eksik veri, çelişkili metin)
    ELLE_YASAK |= {(x.split("/")[0], int(x.split("/")[1])) for x in json.loads(_KY.read_text(encoding="utf-8")).get("matematik", [])}
ADIMLAR = {"01": dict(toplam=450, gorsel=68, bas=1), "02": dict(toplam=450, gorsel=67, bas=451)}
MODULLER = {"mat1": ["mat1_sayilar", "mat1_cebir", "mat1_geo", "mat1_problem", "mat1_veri", "mat1_ek"],
            "mat2": ["mat2_cebir", "mat2_analiz", "mat2_geo", "mat2_ek"],
            "sablon120.mat2y": ["sablon120.mat2_veri", "sablon120.mat2_olasilik", "sablon120.mat2_sayma", "sablon120.mat2_geo", "sablon120.mat2_ek", "sablon120.mat2_ek2", "sablon120.mat2_ek3"]}

_AILELER = None
_BILGI = None


def aileleri_yukle():
    global _AILELER
    if _AILELER is None:
        _AILELER = {}
        for ana, alt in MODULLER.items():
            M = importlib.import_module(ana if "." in ana else "sablonlar." + ana)
            for a in alt:
                importlib.import_module(a if "." in a else "sablonlar." + a)
            for a in M.KAYIT.aileler:
                _AILELER[a["ad"]] = a
    return _AILELER


def bilgileri_yukle(adim):
    global _BILGI
    if _BILGI is None:
        _BILGI = collections.defaultdict(list)
        for k in O.jsonl_oku(O.adim_klasoru(adim) / "bilgiler_matematik.jsonl"):
            if k["aile"]:
                _BILGI[k["aile"]].append(k)
    return _BILGI


def kural_sec(aile: str, kok: str, cozum: str, r: random.Random):
    """(bilgi, güçlü_mü). Puan çözüm adımlarındaki anahtar kelimelerden ve 4-gram benzerliğinden gelir; bilgi satırı
    yalnızca güçlü eşleşmede (en az 2 anahtar kelime ya da 1 anahtar + benzerlik ≥ 0,15) yanıta yazılır."""
    havuz = []
    for a in MM.bilgi_havuzu(aile):
        havuz += _BILGI.get(a, [])
    if not havuz:
        raise RuntimeError(f"{aile}: bilgi havuzu boş")
    m = O.tr_kucuk(cozum)
    mg = O.ngram(kok + " " + cozum, 4)

    def puan(b):
        anahtar = sum(1 for k in b["kelimeler"] if k and O.tr_kucuk(k) in m)
        bg = O.ngram(b["bilgi"] + " " + b["anahtar"], 4)
        benzer = len(mg & bg) / max(1, len(bg))
        return anahtar, benzer
    en = max(havuz, key=lambda b: (puan(b)[0] + 4 * puan(b)[1], O.ozet(b["id"] + kok)))
    a, b = puan(en)
    return en, (a >= 2 or (a >= 1 and b >= 0.15))


# ------------------------------------------------------------------ kapasite ve seçim
def kapasite(is_):
    """Şablonun üretebildiği benzersiz varyasyon sayısı (üretimdeki iki anahtarla birlikte: hesap anahtarı ve metin anahtarı)."""
    ad, form = is_
    A = aileleri_yukle()[ad]
    r = random.Random(f"{ad}-{form}-kap")
    gor_h, gor_m, n = set(), set(), 0
    isk = set()
    for _ in range(2500):
        if n >= KAPASITE_ESIGI:
            break
        try:
            s = A["fn"](r, form)
            sec, _ = C.secenek_uret(s, r.randrange(5), r)
        except Exception:
            continue
        tanim = gorsel_tanimi(s.sekil) if s.sekil else None
        h = C.anahtar(s, sec)
        m = O.ozet(s.soru + "|" + "|".join(sorted(O.norm(x) for x in sec)) + "|" + json.dumps(tanim, ensure_ascii=False))
        if h in gor_h or m in gor_m:
            continue
        gor_h.add(h)
        gor_m.add(m)
        isk.add(O.iskelet(s.soru))
        n += 1
    return ad, form, n, isk


def sablon_sec(adim: str, kapasiteler: dict):
    cfg = ADIMLAR[adim]
    A = aileleri_yukle()
    adaylar = collections.defaultdict(list)
    for ad, a in A.items():
        kod = MM.AILE_KAZANIM.get(ad)
        if not kod or MM.KAZANIMLAR[kod][4] != adim:
            continue
        for f in range(a["formlar"]):
            if kapasiteler.get((ad, f), 0) >= KAPASITE_ESIGI and (ad, f) not in ELLE_YASAK:
                adaylar[kod].append((ad, f, f in a["sekil"]))
    # görsel: şekilli formlar öğrenme çıktılarına ve ailelere sırayla dağıtılır
    gorsel_havuz = {k: [x for x in v if x[2]] for k, v in adaylar.items()}
    gorsel = []
    while len(gorsel) < cfg["gorsel"]:
        ilerledi = False
        for kod in sorted(gorsel_havuz):
            if len(gorsel) >= cfg["gorsel"]:
                break
            secilen_aileler = collections.Counter(x[0] for x in gorsel if MM.AILE_KAZANIM[x[0]] == kod)
            hav = sorted(gorsel_havuz[kod], key=lambda x: (secilen_aileler[x[0]], x[0], x[1]))
            if hav:
                x = hav[0]
                gorsel.append(x)
                gorsel_havuz[kod].remove(x)
                ilerledi = True
        if not ilerledi:
            raise SystemExit(f"Görsel şablon yetersiz: {len(gorsel)}/{cfg['gorsel']}")
    # metin: su seviyesi dağıtımı ile öğrenme çıktılarına dengeli kota
    metin_havuz = {k: [x for x in v if not x[2]] for k, v in adaylar.items()}
    metin_hedef = cfg["toplam"] - cfg["gorsel"]
    kota = {k: 0 for k in metin_havuz}
    while sum(kota.values()) < metin_hedef:
        uygun = [k for k in kota if kota[k] < len(metin_havuz[k])]
        if not uygun:
            raise SystemExit("Metin şablonu yetersiz")
        k = min(uygun, key=lambda k: ((kota[k] + sum(1 for g in gorsel if MM.AILE_KAZANIM[g[0]] == k)) / AGIRLIK.get(k, 1.0), k))
        kota[k] += 1
    metin = []
    for kod, n in kota.items():
        hav = metin_havuz[kod]
        aileye = collections.defaultdict(list)
        for x in hav:
            aileye[x[0]].append(x)
        sira = []
        while any(aileye.values()):
            for ad in sorted(aileye):
                if aileye[ad]:
                    sira.append(aileye[ad].pop(0))
        metin += sira[:n]
    secim = sorted(gorsel + metin, key=lambda x: (MM.AILE_KAZANIM[x[0]], x[0], x[1]))
    sablonlar = []
    for i, (ad, f, sekil) in enumerate(secim):
        sablonlar.append(dict(sid=f"MAT-{cfg['bas'] + i:04d}", aile=ad, form=f, tur="gorsel" if sekil else "metin"))
    secili = set(secim)
    yedek = collections.defaultdict(list)          # (kazanım, tür) → kullanılmamış adaylar
    for kod, liste in adaylar.items():
        for x in liste:
            if x not in secili:
                yedek[(kod, "gorsel" if x[2] else "metin")].append(x)
    return sablonlar, yedek


# ------------------------------------------------------------------ üretim
def _isci_baslat(adim):
    aileleri_yukle()
    bilgileri_yukle(adim)


def sablon_uret(is_):
    try:
        return _sablon_uret(*is_)
    except Exception:
        return "HATA " + is_[0]["sid"] + "\n" + traceback.format_exc()


def _sablon_uret(sab: dict, harfler: list, adim: str):
    import gorsel as G
    A = aileleri_yukle()[sab["aile"]]
    kod = MM.AILE_KAZANIM[sab["aile"]]
    uno, kmetin, siniflar, program, _ = MM.KAZANIMLAR[kod]
    unite = MM.UNITELER[uno]
    r = random.Random(sab["sid"] + "-120k")
    klasor = O.GORSEL / "MAT"
    klasor.mkdir(parents=True, exist_ok=True)
    kayitlar, gor, deneme, harf_red = [], set(), 0, 0
    sayac = collections.Counter()
    while len(kayitlar) < VARYASYON:
        deneme += 1
        if deneme > 8000:
            raise RuntimeError(f"{sab['sid']} {sab['aile']}/{sab['form']}: {len(kayitlar)} varyasyon; {dict(sayac)}")
        try:
            s = A["fn"](r, sab["form"])
        except (C_Tekrar, ZeroDivisionError, ValueError, IndexError, statistics.StatisticsError, OverflowError) as e:
            sayac[type(e).__name__] += 1
            continue
        if sab["tur"] == "gorsel" and not s.sekil:
            raise RuntimeError(f"{sab['sid']}: şekilli formda şekil yok")
        v = len(kayitlar)
        try:
            secenekler, di = C.secenek_uret(s, harfler[v], r)
        except ValueError as e:
            sayac[str(e)] += 1
            continue
        if di != harfler[v] and harf_red < 15:      # sıralı şıklarda hedef harf tutmadıysa yeni parametre dene (A–E dengesi)
            harf_red += 1
            sayac["harf"] += 1
            continue
        harf_red = 0
        s.soru = O.latex_temizle(s.soru)
        s.cozum = [O.latex_temizle(c) for c in s.cozum]
        s.sonuc = O.latex_temizle(s.sonuc) if s.sonuc else s.sonuc
        s.verilenler = O.latex_temizle(s.verilenler) if s.verilenler else s.verilenler
        secenekler = [O.latex_temizle(x) for x in secenekler]
        if len({O.norm(x) for x in secenekler}) < 5:
            sayac["temizlik_cakismasi"] += 1
            continue
        import dogrula120k as _D
        _deg = [_D.sayi_degeri(x) for x in secenekler]
        if len([d for d in _deg if d is not None]) == 5 and len(set(_deg)) < 5:   # 0,5 ile 1/2 gibi denk şıklar
            sayac["denk_sik"] += 1
            continue
        tanim = gorsel_tanimi(s.sekil) if sab["tur"] == "gorsel" else None
        anah = C.anahtar(s, secenekler)
        metin_anah = O.ozet(s.soru + "|" + "|".join(sorted(O.norm(x) for x in secenekler)) + "|" + json.dumps(tanim, ensure_ascii=False))
        if anah in gor or metin_anah in gor or metin_anah in YASAKLI:
            sayac["ayni"] += 1
            continue
        gor.add(anah)
        gor.add(metin_anah)
        kid = f"{sab['sid']}-{v + 1:02d}"
        form = v % 3
        kok, degisti = O.kok_cevir(s.soru, form)
        s_kok = s.soru
        s.soru = kok
        bilgi, guclu = kural_sec(sab["aile"], s_kok, " ".join(s.cozum), r)
        gorsel = sab["tur"] == "gorsel"
        sokratik = (not gorsel) and r.random() < 0.03
        cerceve = "" if gorsel else O.istek_cercevesi(r)
        turler = ["sayisal"] + (["kok_ifadesi"] if degisti else []) + (["istek_cercevesi"] if cerceve else [])
        icerik, sunum, gyol = [], "", ""
        if gorsel:
            if v % 5 != 4:
                sunum = "sekil"
                yol = klasor / f"{kid}.png"
                w, hh = (6.4, 3.2) if s.sekil[0] == "tablo" else (6.4, 4.8)
                G.sekil_kaydet(s.sekil, yol, w, hh)
                metin = r.choice(C._SEKIL_ISTEK) + s.soru + "\n\n" + C.secenek_metni(secenekler)
            else:
                sunum = "sayfa"
                yol = klasor / f"{kid}.jpg"
                G.sayfa_kaydet(yol, s.soru, secenekler, sekil=s.sekil, r=r, numara=r.choice([None, None, r.randint(1, 40)]))
                metin = r.choice(C._FOTO_ISTEK)
            gyol = str(yol.relative_to(O.VERI)).replace("\\", "/")
            icerik.append({"type": "image", "image": gyol})
            icerik.append({"type": "text", "text": metin})
        else:
            icerik.append({"type": "text", "text": cerceve + s.soru + "\n\n" + C.secenek_metni(secenekler)})
        if sokratik:
            cevap = C.sokratik_cevap(s)
        else:
            cevap = O.cevap_metni(s, secenekler, di, gorsel=gorsel, sayfa=sunum == "sayfa", kural=bilgi["bilgi"] if guclu else "",
                                  hata=MM.HATA.get(sab["aile"], ""), r=r)
        kayitlar.append({
            "id": kid, "kayit_turu": "soru", "ders": "matematik", "adim": adim, "sinif": A["sinif"], "siniflar": siniflar,
            "unite": unite["ad"], "maarif_tema": unite["maarif_tema"], "kazanim_kodu": kod, "kazanim": kmetin,
            "resmi_kod": MM.RESMI_KOD.get(sab["aile"], ""), "program": program, "sablon_id": sab["sid"], "aile": sab["aile"],
            "kaynak_form": sab["form"], "form": form, "varyasyon": v + 1, "varyasyon_turu": turler, "tur": sab["tur"],
            "gorsel_tipi": "sekil" if gorsel else "", "sunum": sunum, "gorsel": gyol, "gorsel_tanim": tanim, "zorluk": s.zorluk,
            "beceri": "beceri_temelli" if (sab["aile"] in MM.BECERI_AILELER or gorsel) else "islemsel",
            "bilgi_ids": [bilgi["id"]] if guclu else [], "bilgi_aday": bilgi["id"], "soru_koku": s.soru, "secenekler": secenekler, "cevap": C.HARFLER[di],
            "mod": "sokratik" if sokratik else "normal", "dogrulama": {"yontem": "uretici_hesap", "durum": "gecti"},
            "ayrim": "atanmadi",
            "messages": [{"role": "system", "content": [{"type": "text", "text": O.sistem_istemi(r, sokratik=sokratik)}]},
                         {"role": "user", "content": icerik},
                         {"role": "assistant", "content": [{"type": "text", "text": cevap}]}],
        })
    return kayitlar


from kayit import Tekrar as C_Tekrar  # noqa: E402

_YASAK_YOL = O.RAPOR / "sizinti_yasakli.json"
YASAKLI = set(json.loads(_YASAK_YOL.read_text(encoding="utf-8"))) if _YASAK_YOL.exists() else set()


def gorsel_tanimi(sekil):
    """Çizimin kaynağı olan yapılandırılmış veri (JSON); doğrulayıcı tekrar ve tutarlılık için kullanır."""
    def duz(x):
        if isinstance(x, dict):
            return {str(k): duz(v) for k, v in x.items()}
        if isinstance(x, (list, tuple)):
            return [duz(v) for v in x]
        if isinstance(x, (int, str, bool)) or x is None:
            return x
        try:
            return round(float(x), 6)
        except Exception:
            return str(x)
    ad, kw = sekil
    return {"cizim": ad, "parametreler": duz(kw)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adim", default="01")
    ap.add_argument("--isci", type=int, default=12)
    ap.add_argument("--yeniden_uret", default="", help="virgülle şablon kimlikleri — aynı aile/formla baştan üret")
    ap.add_argument("--geri_al", default="", help="id listesi (JSON) — üretici yanıtlarını geri getir")
    ap.add_argument("--rafine", action="store_true", help="öz-damıtma birleştirmesinden sonra son biçim düzeltmeleri")
    ap.add_argument("--degistir", action="store_true", help="yalnızca ELLE_YASAK formlu şablonları yedekle değiştir ve dosyaya ek")
    a = ap.parse_args()
    if a.degistir:
        return degistir(a)
    if a.rafine:
        return rafine(a.adim)
    if a.yeniden_uret:
        return yeniden_uret(a.adim, set(a.yeniden_uret.split(",")), a.isci)
    if a.geri_al:
        return uretici_geri_al(a.adim, set(json.loads(open(a.geri_al, encoding="utf-8").read())))
    t0 = time.time()
    A = aileleri_yukle()
    isler = [(ad, f) for ad, x in A.items() if MM.AILE_KAZANIM.get(ad) and MM.KAZANIMLAR[MM.AILE_KAZANIM[ad]][4] == a.adim
             for f in range(x["formlar"])]
    with mp.Pool(a.isci) as havuz:
        sonuc = havuz.map(kapasite, isler, chunksize=4)
    kap = {(ad, f): n for ad, f, n, _ in sonuc}
    iskeletler = {(ad, f): isk for ad, f, _, isk in sonuc}
    # aynı kalıbı üreten formlar (şablon çakışması) ve sızıntı nedeniyle yasaklanan formlar elenir
    yasak_form = set(json.loads((O.RAPOR / "sizinti_yasakli_form.json").read_text(encoding="utf-8"))) if (O.RAPOR / "sizinti_yasakli_form.json").exists() else set()
    secili_isk = {}
    for key in sorted(kap):
        if f"{key[0]}/{key[1]}" in yasak_form:
            kap[key] = 0
            continue
        if kap[key] < KAPASITE_ESIGI:
            continue
        isk = iskeletler[key]
        if any(len(isk & v) / max(1, min(len(isk), len(v))) >= 0.3 for v in secili_isk.values()):
            kap[key] = 0
            continue
        secili_isk[key] = isk
    print("Çakışma/sızıntı nedeniyle elenen form:", sum(1 for k, v in kap.items() if v == 0))
    dar = [k for k, n in kap.items() if n < KAPASITE_ESIGI]
    print(f"Aday form: {len(isler)}; 20 varyasyon üretemeyen: {len(dar)} {dar[:10]}")
    sablonlar, yedek = sablon_sec(a.adim, kap)
    harfler = C.harf_dagilimi(len(sablonlar) * VARYASYON, random.Random("harf-120k-" + a.adim))
    harf_of = {s["sid"]: harfler[i * VARYASYON:(i + 1) * VARYASYON] for i, s in enumerate(sablonlar)}
    bekleyen = list(sablonlar)
    kayitlar, degisen = [], []
    for tur_no in range(6):
        isler2 = [(s, harf_of[s["sid"]], a.adim) for s in bekleyen]
        hatalar = []
        with mp.Pool(a.isci, initializer=_isci_baslat, initargs=(a.adim,)) as havuz:
            for sonuc in havuz.imap_unordered(sablon_uret, isler2, chunksize=2):
                (hatalar.append(sonuc) if isinstance(sonuc, str) else kayitlar.extend(sonuc))
        if not hatalar:
            break
        # 20 benzersiz varyasyon üretemeyen şablon, aynı öğrenme çıktısının (yoksa herhangi bir çıktının) aynı türdeki yedeğiyle değiştirilir
        bekleyen = []
        for hh in hatalar:
            sid = hh.split()[1]
            sab = next(x for x in sablonlar if x["sid"] == sid)
            kod = MM.AILE_KAZANIM[sab["aile"]]
            aday = yedek.get((kod, sab["tur"])) or next((v for (k2, t2), v in sorted(yedek.items()) if t2 == sab["tur"] and v), None)
            if not aday:
                print(hh)
                raise SystemExit(f"{sid}: yedek şablon kalmadı")
            ad, f, _ = aday.pop(0)
            degisen.append(f"{sid}: {sab['aile']}/{sab['form']} → {ad}/{f}")
            sab.update(aile=ad, form=f)
            bekleyen.append(sab)
        print(f"Tur {tur_no + 1}: {len(bekleyen)} şablon yedekle değiştirildi")
    else:
        raise SystemExit("Yedek turları tükendi")
    if degisen:
        print("Değiştirilen şablonlar:", degisen)
    kayitlar.sort(key=lambda k: k["id"])
    yol = O.adim_klasoru(a.adim) / "sorular_matematik.jsonl"
    O.jsonl_yaz(yol, kayitlar)
    (O.adim_klasoru(a.adim) / "sablonlar_matematik.json").write_text(json.dumps(sablonlar, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(kayitlar)} soru, {len(sablonlar)} şablon → {yol} ({time.time() - t0:.0f} sn)")
    print(collections.Counter(k["kazanim_kodu"] for k in kayitlar))


def yeniden_uret(adim, sidler, isci):
    """Verilen şablonları (aynı aile ve form) güncel kodla baştan üretir; eski öz-damıtma satırlarını siler."""
    klasor = O.adim_klasoru(adim)
    sablonlar = json.loads((klasor / "sablonlar_matematik.json").read_text(encoding="utf-8"))
    harfler = C.harf_dagilimi(len(sablonlar) * VARYASYON, random.Random("harf-120k-" + adim))
    harf_of = {x["sid"]: harfler[i * VARYASYON:(i + 1) * VARYASYON] for i, x in enumerate(sablonlar)}
    hedef = [x for x in sablonlar if x["sid"] in sidler]
    yeni = []
    with mp.Pool(isci, initializer=_isci_baslat, initargs=(adim,)) as havuz:
        for sonuc in havuz.imap_unordered(sablon_uret, [(x, harf_of[x["sid"]], adim) for x in hedef]):
            if isinstance(sonuc, str):
                raise SystemExit(sonuc)
            yeni += sonuc
    eski = [k for k in O.jsonl_oku(klasor / "sorular_matematik.jsonl") if k["sablon_id"] not in sidler]
    O.jsonl_yaz(klasor / "sorular_matematik.jsonl", sorted(eski + yeni, key=lambda k: k["id"]))
    yan = klasor / "uretici_cevap_matematik.json"
    if yan.exists():      # baştan üretilen şablonların saklanan çözümleri artık bu sorulara ait değildir
        yan.write_text(json.dumps({i: c for i, c in json.loads(yan.read_text(encoding="utf-8")).items() if i.rsplit("-", 1)[0] not in sidler}, ensure_ascii=False), encoding="utf-8")
    d = klasor / "damitma_matematik.jsonl"
    if d.exists():
        d.write_text("".join(s for s in open(d, encoding="utf-8") if json.loads(s)["id"].rsplit("-", 1)[0] not in sidler), encoding="utf-8")
    O.ilerleme(f"DÜZELTME: {len(hedef)} şablon güncel kodla baştan üretildi (biçim sorunlu öz-damıtma yanıtları içeriyordu): {sorted(sidler)}")


def uretici_geri_al(adim, idler):
    """Verilen soruların üretici yanıtlarını, şablonları aynı tohumla yeniden üreterek geri getirir (birebir aynı soru)."""
    klasor = O.adim_klasoru(adim)
    sablonlar = json.loads((klasor / "sablonlar_matematik.json").read_text(encoding="utf-8"))
    harfler = C.harf_dagilimi(len(sablonlar) * VARYASYON, random.Random("harf-120k-" + adim))
    harf_of = {x["sid"]: harfler[i * VARYASYON:(i + 1) * VARYASYON] for i, x in enumerate(sablonlar)}
    gerekli = {i.rsplit("-", 1)[0] for i in idler}
    _isci_baslat(adim)
    yeni = {}
    for x in sablonlar:
        if x["sid"] in gerekli:
            for k in _sablon_uret(x, harf_of[x["sid"]], adim):
                yeni[k["id"]] = k
    yol = klasor / "sorular_matematik.jsonl"
    kayitlar = O.jsonl_oku(yol)
    n = 0
    uyumsuz = []
    for k in kayitlar:
        if k["id"] in idler:
            u = yeni[k["id"]]
            if O.norm(u["soru_koku"]) != O.norm(O.latex_temizle(k["soru_koku"])) and O.norm(u["soru_koku"]) != O.norm(k["soru_koku"]):
                uyumsuz.append(k["id"])          # bu soru artık birebir üretilemiyor: şablon baştan üretilecek
                continue
            k["messages"][2] = u["messages"][2]
            k["cozum_kaynagi"] = "uretici"
            k["dogrulama"] = {"yontem": "uretici_hesap", "durum": "gecti"}
            n += 1
    O.jsonl_yaz(yol, kayitlar)
    (O.RAPOR / "qa" / f"geri_uyumsuz_{adim}_{yol.stem.split('_', 1)[1]}.json").write_text(json.dumps(uyumsuz), encoding="utf-8")
    O.ilerleme(f"DÜZELTME (uyumsuz {len(uyumsuz)}): {n} öz-damıtma yanıtı yerine üreticinin doğrulanmış çözümü geri konuldu.")


# bilgi satırı soruyla ilgisiz kalan formlar (2. kalite turunda tek tek gözden geçirildi)
BILGI_UYUMSUZ = {("koklu", 5), ("sayi_kumeleri", 3), ("bolme", 5), ("moduler", 1), ("moduler", 2), ("basamak", 2), ("saat_takvim", 0), ("denklem", 4),
                 ("grafik_problem", 3), ("dogrusal_f", 5), ("paralel_aci", 0), ("paralel_aci", 4), ("dortgen2", 21), ("dortgen", 4), ("kumeler", 7),
                 ("permutasyon", 12), ("istatistik9", 1), ("olasilik", 4), ("analitik", 2), ("cember2", 8), ("integral", 19), ("turev_uyg", 7), ("islem", 2)}
_BU = O.RAPOR / "qa" / "bilgi_uyumsuz.json"
if _BU.exists():   # 23.12 üretici denetimi: bilgi satırı soruyla ilgisiz kalan formlar (-1: bütün aile)
    BILGI_UYUMSUZ = set(BILGI_UYUMSUZ) | {(a_, int(f_)) for a_, f_ in json.loads(_BU.read_text(encoding="utf-8")).get("matematik", [])}


def rafine(adim):
    """Birleştirmeden sonra: (1) bütün metinlerde LaTeX temizliği ve sayı eki uyumu, (2) üretici kaynaklı yanıtlarda
    kalıp 'Kontrol' adımını kaldırma, bilgi satırını yalnızca güçlü eşleşmede güncel kanonik metinle tutma."""
    import re
    bilgileri_yukle(adim)
    tum = {k["id"]: k for v in _BILGI.values() for k in v}
    yol = O.adim_klasoru(adim) / "sorular_matematik.jsonl"
    kayitlar = O.jsonl_oku(yol)
    say = collections.Counter()
    for k in kayitlar:
        if k["aile"] == "saat_takvim":   # saat açısı 90°'yi aşabilir: "dar açı" değil "küçük açı"
            for kk in ("soru_koku",):
                k[kk] = k[kk].replace("dar açının", "küçük açının")
            for m_ in k["messages"][1:]:
                for p in m_["content"]:
                    if p["type"] == "text":
                        p["text"] = p["text"].replace("dar açının", "küçük açının").replace("; dar açı ", "; küçük açı ")
        for alan in [k] + [p for p in k["messages"][1]["content"] if p["type"] == "text"]:
            a_ = "soru_koku" if alan is k else "text"
            alan[a_] = re.sub(r"(yüzde (?:\d*[25]0))'yi kızdır", r"\1'si kızdır", alan[a_])
        k["soru_koku"] = O.latex_temizle(k["soru_koku"])
        k["secenekler"] = [O.latex_temizle(x) for x in k["secenekler"]]
        for p in k["messages"][1]["content"]:
            if p["type"] == "text":
                p["text"] = O.latex_temizle(p["text"])
        cev = k["messages"][2]["content"][0]
        if k.get("cozum_kaynagi") == "oz_damitma" or k["mod"] != "normal":
            cev["text"] = O.sayi_eki_duzelt(cev["text"])
            continue
        parcalar = O.latex_temizle(cev["text"]).split("\n\n")
        yeni = []
        kural_var = False
        for parca in parcalar:
            satirlar = parca.split("\n")
            if satirlar and re.match(r"^1\. ", satirlar[0]):
                adimlar = [re.sub(r"^\d+\. ", "", x) for x in satirlar]
                adimlar = [x for x in adimlar if not x.startswith("**Kontrol:**")]
                orj = [x for x in adimlar if not x.startswith("**")]
                bilgi, guclu = kural_sec(k["aile"], k["soru_koku"], " ".join(orj), random.Random(k["id"]))
                guclu = guclu and (k["aile"], k["kaynak_form"]) not in BILGI_UYUMSUZ and (k["aile"], -1) not in BILGI_UYUMSUZ
                cikti = []
                for x in adimlar:
                    if x.startswith("**Kullanılacak bilgi:**"):
                        if guclu:
                            cikti.append(f"**Kullanılacak bilgi:** {tum[bilgi['id']]['bilgi']}")
                            kural_var = True
                        continue
                    cikti.append(x)
                if not kural_var and guclu and len(cikti) >= 1:
                    cikti.insert(1, f"**Kullanılacak bilgi:** {tum[bilgi['id']]['bilgi']}")
                    kural_var = True
                k["bilgi_ids"] = [bilgi["id"]] if guclu else []
                say["bilgi_satiri" if guclu else "bilgisiz"] += 1
                yeni.append("\n".join(f"{i + 1}. {x}" for i, x in enumerate(cikti)))
            elif re.match(r"^\*\*(Dikkat|Sık yapılan hata|Uyarı):\*\*", parca):
                continue        # aile düzeyindeki genel uyarı çoğu soruyla ilgisiz kalıyordu (kalite kontrol bulgusu)
            else:
                yeni.append(parca)
        cev["text"] = "\n\n".join(yeni)
    O.jsonl_yaz(yol, kayitlar)
    O.ilerleme(f"Rafine: adım {adim} matematik — üretici yanıtlarında kalıp Kontrol kaldırıldı; bilgi satırı {say['bilgi_satiri']} yanıtta tutuldu, {say['bilgisiz']} yanıtta kaldırıldı; ek uyumu ve LaTeX temizliği uygulandı.")


def degistir(a):
    """Var olan adım dosyasında kusurlu formlu şablonları aynı öğrenme çıktısı ve türdeki yedeklerle değiştirir;
    diğer şablonlar ve öz-damıtma sonuçları korunur."""
    klasor = O.adim_klasoru(a.adim)
    sablonlar = json.loads((klasor / "sablonlar_matematik.json").read_text(encoding="utf-8"))
    harfler = C.harf_dagilimi(len(sablonlar) * VARYASYON, random.Random("harf-120k-" + a.adim))
    harf_of = {x["sid"]: harfler[i * VARYASYON:(i + 1) * VARYASYON] for i, x in enumerate(sablonlar)}
    hedef = [x for x in sablonlar if (x["aile"], x["form"]) in ELLE_YASAK]
    kullanilan = {(x["aile"], x["form"]) for x in sablonlar}
    A = aileleri_yukle()
    isler = [(ad, f) for ad, x in A.items() if MM.AILE_KAZANIM.get(ad) and MM.KAZANIMLAR[MM.AILE_KAZANIM[ad]][4] == a.adim
             for f in range(x["formlar"]) if (ad, f) not in kullanilan and (ad, f) not in ELLE_YASAK]
    with mp.Pool(a.isci) as havuz:
        kap = {(ad, f): (n, isk) for ad, f, n, isk in havuz.map(kapasite, isler, chunksize=4)}
    secili_isk = []
    with mp.Pool(a.isci) as havuz:
        for ad, f, n, isk in havuz.map(kapasite, sorted(kullanilan - ELLE_YASAK), chunksize=4):
            secili_isk.append(isk)
    degisen, yeni = [], []
    _isci_baslat(a.adim)
    for sab in hedef:
        kod = MM.AILE_KAZANIM[sab["aile"]]
        adaylar = [k for k, (n, isk) in sorted(kap.items()) if n >= KAPASITE_ESIGI and (k[1] in A[k[0]]["sekil"]) == (sab["tur"] == "gorsel")
                   and not any(len(isk & v) / max(1, min(len(isk), len(v))) >= float(os.environ.get("DEGISTIR_ORTUSME", "0.3")) for v in secili_isk)]
        adaylar = [k for k in adaylar if MM.AILE_KAZANIM[k[0]] == kod] + [k for k in adaylar if MM.AILE_KAZANIM[k[0]] != kod]
        eski_aile, eski_form = sab["aile"], sab["form"]
        for sec in adaylar:            # 20 benzersiz varyasyon üretebilen ilk yedek kullanılır
            sab.update(aile=sec[0], form=sec[1])
            try:
                yeni += _sablon_uret(sab, harf_of[sab["sid"]], a.adim)
            except RuntimeError:
                continue
            degisen.append(f"{sab['sid']}: {eski_aile}/{eski_form} → {sec[0]}/{sec[1]}")
            secili_isk.append(kap.pop(sec)[1])
            break
        else:
            raise SystemExit(f"{sab['sid']}: uygun yedek bulunamadı")
    sidler = {x["sid"] for x in hedef}
    eski = [k for k in O.jsonl_oku(klasor / "sorular_matematik.jsonl") if k["sablon_id"] not in sidler]
    O.jsonl_yaz(klasor / "sorular_matematik.jsonl", sorted(eski + yeni, key=lambda k: k["id"]))
    (klasor / "sablonlar_matematik.json").write_text(json.dumps(sablonlar, ensure_ascii=False, indent=1), encoding="utf-8")
    yan = klasor / "uretici_cevap_matematik.json"
    if yan.exists():      # baştan üretilen şablonların saklanan çözümleri artık bu sorulara ait değildir
        yan.write_text(json.dumps({i: c for i, c in json.loads(yan.read_text(encoding="utf-8")).items() if i.rsplit("-", 1)[0] not in sidler}, ensure_ascii=False), encoding="utf-8")
    d = klasor / "damitma_matematik.jsonl"
    if d.exists():   # değişen şablonların eski öz-damıtma sonuçları geçersiz
        satirlar = [s for s in open(d, encoding="utf-8") if json.loads(s)["id"].rsplit("-", 1)[0] not in sidler]
        d.write_text("".join(satirlar), encoding="utf-8")
    (O.RAPOR / f"degisen_sablonlar_{a.adim}.json").write_text(json.dumps(degisen, ensure_ascii=False, indent=1), encoding="utf-8")
    O.ilerleme(f"DÜZELTME: {len(hedef)} kusurlu şablon yedekle değiştirildi: {degisen}")


if __name__ == "__main__":
    main()
