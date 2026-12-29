"""KampüsAI 120K doğrulayıcı — her adımda ve sonda bütün veri üzerinde çalışır.

Denetimler: (1) şema (2) sayımlar (3) birebir ve yakın tekrar (4) cevap/şık tutarlılığı (5) akıl yürütme biçimi
(6) müfredat kapsamı (7) Türkçe ve kodlama (8) LaTeX/Markdown/yer tutucu (9) görseller (10) sınav sızıntısı
(11) token uzunluğu; ek olarak cevap harfi dengesi ve beceri temelli pay.
Kullanım: python dogrula120k.py --adimlar 01            (kümülatif: python dogrula120k.py --adimlar 01,02,...)
Çıkış kodu: hata varsa 1.
"""
from __future__ import annotations

import argparse
import collections
import json
import re
import statistics
import sys
import unicodedata
from fractions import Fraction
from pathlib import Path

import dil_kapisi as DK
import ortak120k as O

# adım → ders → (soru, şablon, şablon başı öğe, görsel soru, bilgi)
HEDEFLER = {
    "01": {"matematik": (9000, 450, 20, 1360, 1800)},
    "02": {"matematik": (9000, 450, 20, 1340, 1800)},
    "03": {"fizik": (11000, 550, 20, 2200, 2200)},
    "04": {"kimya": (10000, 500, 20, 1000, 2000)},
    "05": {"biyoloji": (10000, 625, 16, 1200, 2000)},
    "06": {"edebiyat": (8000, 800, 10, 200, 1795), "din": (3000, 300, 10, 90, 405)},
    "07": {"edebiyat": (8000, 400, 20, 600, 1050), "felsefe": (4000, 250, 16, 80, 466)},
    "08": {"ingilizce": (9000, 450, 20, 640, 1800)},
    "09": {"cografya": (8000, 400, 20, 900, 2484)},
    "10": {"inkilap": (5480, 274, 20, 400, 1400), "cagdas_tarih": (5520, 276, 20, 560, 800)},
}
KAZANIM_MIN_SABLON = 8
# Adım 5+ dersleri: ders → müfredat modülü
DERS_MUFREDAT = {"biyoloji": "bio_mufredat", "edebiyat": "edb_mufredat", "din": "din_mufredat", "felsefe": "fel_mufredat",
                 "ingilizce": "ing_mufredat", "cografya": "cog_mufredat", "inkilap": "ink_mufredat", "cagdas_tarih": "cag_mufredat"}
SORU_ALANLARI = {"id": str, "kayit_turu": str, "ders": str, "adim": str, "unite": str, "maarif_tema": str, "kazanim_kodu": str,
                 "kazanim": str, "program": str, "sablon_id": str, "form": int, "varyasyon": int, "varyasyon_turu": list, "tur": str,
                 "sunum": str, "gorsel": str, "zorluk": int, "beceri": str, "bilgi_ids": list, "soru_koku": str, "secenekler": list,
                 "cevap": str, "mod": str, "dogrulama": dict, "ayrim": str, "messages": list}
BILGI_ALANLARI = {"id": str, "kayit_turu": str, "ders": str, "adim": str, "unite": str, "maarif_tema": str, "kazanim_kodu": str,
                  "kategori": str, "anahtar": str, "bilgi": str, "aciklama": str, "dogrulama": dict, "cerceve": str, "ayrim": str,
                  "messages": list}
BOZUK_KODLAMA = re.compile(r"Ã.|Ä±|Ä°|Å[Ÿž]|â€|Ã§|Ã¼|Ã¶|\ufffd")
ASCII_TR = re.compile(r"\b(cozum|ogrenci|sekil|asagidaki|sayisi|icin|degeri|kactir|olduguna|gore|dogru cevap|islem|uzunlugu|"
                      r"cozumu|ogretmen|ucgen|dortgen|bolum|carpim|toplami)\b")
INGILIZCE = re.compile(r"\b(the|and|which|what|of|is|are|following|answer|correct)\b")
YER_TUTUCU = re.compile(r"TODO|XXX|lorem|PLACEHOLDER|(?<![A-Za-z}^_])\{x\}|\[şık\]|\?\?\?|<placeholder>", re.I)
SON_IKI = re.compile(r"\nSonuç: .+\nDoğru cevap: ([A-E])$")


class Rapor:
    def __init__(self):
        self.hata = collections.defaultdict(list)
        self.uyari = collections.defaultdict(list)
        self.bilgi = {}

    def h(self, tur, ornek):
        self.hata[tur].append(ornek)

    def u(self, tur, ornek):
        self.uyari[tur].append(ornek)


def metinler(k):
    for m in k["messages"]:
        for p in m["content"]:
            if p.get("type") == "text":
                yield m["role"], p["text"]


_BOZUK_YAZIM = [("boş üs/alt", r"[\^_]\{\s*\}"), ("boş pay/payda", r"\\frac\{\s*\}|\\frac\{[^{}]*\}\{\s*\}"),
                ("sınırı eksik integral", r"\\int_(?:\{[^{}]*\}|\w)(?!\s*\^)"), ("kopuk indis", r"(?<![a-zA-Z\\])([a-z])_\1_\d"),
                ("parantezsiz negatif taban", r"(?:[+(=]|\\sqrt\{)\s*-\s*\d+\^\{?2\}?\s*\+\s*[\d(]")]


def latex_denetle(t: str) -> str | None:
    if "i\u0307" in t:
        return "birleşik nokta karakteri (i̇)"
    for seg in re.findall(r"\$\$(.+?)\$\$|\$([^$]+)\$", t, flags=re.S):
        for ad, d in _BOZUK_YAZIM:
            if re.search(d, seg[0] or seg[1]):
                return ad
    t2 = t.replace("\\$", "")
    if t2.count("$") % 2:
        return "tek sayıda $"
    for seg in re.findall(r"\$\$(.+?)\$\$|\$(.+?)\$", t2, flags=re.S):
        s = seg[0] or seg[1]
        s = s.replace("\\{", "").replace("\\}", "")
        d = 0
        for ch in s:
            d += (ch == "{") - (ch == "}")
            if d < 0:
                return "süslü parantez dengesiz"
        if d:
            return "süslü parantez dengesiz"
        if re.search(r"\\frac(?!\s*\{)", s):
            return "\\frac bağımsız değişkeni yok"
    return None


def tablo_denetle(t: str) -> str | None:
    blok = []
    for satir in t.split("\n") + [""]:
        if satir.strip().startswith("|"):
            blok.append(satir.strip().strip("|").count("|"))
        else:
            if blok and len(set(blok)) > 1:
                return "Markdown tablo sütun sayısı tutarsız"
            blok = []
    return None


_SAYI = re.compile(r"^\$?(-?)\s*(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+)(?:\{,\}|,)?(\d*))\$?$")


def sayi_degeri(t: str):
    t = t.strip().replace(" ", "")
    m = _SAYI.match(t)
    if not m:
        return None
    isaret = -1 if m.group(1) else 1
    if m.group(2):
        return isaret * Fraction(int(m.group(2)), int(m.group(3)))
    tam, ond = m.group(4), m.group(5)
    if ond:
        return isaret * Fraction(int(tam + ond), 10 ** len(ond))
    return isaret * Fraction(int(tam))


def soru_denetle(k, R: Rapor):
    for alan, tip in SORU_ALANLARI.items():
        if alan not in k:
            R.h("şema: eksik alan", f"{k.get('id')}: {alan}")
        elif not isinstance(k[alan], tip):
            R.h("şema: tür", f"{k['id']}: {alan}")
    if R.hata.get("şema: eksik alan"):
        return
    if not re.fullmatch(r"[A-Z]{3}-\d{4}-\d{2}", k["id"]) or not k["id"].startswith(k["sablon_id"]):
        R.h("şema: kimlik biçimi", k["id"])
    if k["tur"] not in ("metin", "gorsel") or k["cevap"] not in "ABCDE" or k["mod"] not in ("normal", "sokratik"):
        R.h("şema: sabit değer", k["id"])
    msg = k["messages"]
    if [m["role"] for m in msg] != ["system", "user", "assistant"]:
        R.h("şema: rol sırası", k["id"])
        return
    gorseller = [p for p in msg[1]["content"] if p.get("type") == "image"]
    if (k["tur"] == "gorsel") != bool(gorseller) or len(gorseller) > 1:
        R.h("görsel: tür ile içerik uyuşmuyor", k["id"])
    if len(k["secenekler"]) != 5 or len({O.norm(x) for x in k["secenekler"]}) != 5 or len({O.C._norm(x) for x in k["secenekler"]}) != 5:
        R.h("cevap: şıklar benzersiz değil", k["id"])
    degerler = [sayi_degeri(x) for x in k["secenekler"]]
    sayisal = [d for d in degerler if d is not None]
    if len(sayisal) == 5 and len(set(sayisal)) != 5:
        R.h("cevap: denk şıklar (ör. 0,5 = 1/2)", k["id"])
    cevap = msg[2]["content"][0]["text"]
    if k.get("cozum_kaynagi") == "oz_damitma_red":
        R.h("akıl yürütme: reddedilmiş öz-damıtma metni kalmış", k["id"])
    if k["mod"] == "normal":
        m = SON_IKI.search(cevap)
        if not m:
            R.h("akıl yürütme: son iki satır biçimi", k["id"])
        else:
            if m.group(1) != k["cevap"]:
                R.h("cevap: harf uyuşmuyor", k["id"])
            sonuc = re.search(r"\nSonuç: (.+)\nDoğru", cevap).group(1)
            dogru = k["secenekler"]["ABCDE".index(k["cevap"])]
            dv, sv = sayi_degeri(dogru), sayi_degeri(sonuc)
            if not (O.norm(dogru) in O.norm(sonuc) or O.norm(sonuc) in O.norm(dogru) or (dv is not None and dv == sv)):
                R.u("cevap: Sonuç satırı şık metniyle birebir değil (elle örneklem)", f"{k['id']}: {sonuc[:60]} | {dogru[:60]}")
        if k.get("cozum_kaynagi") == "oz_damitma":
            govde = cevap[:m.start()] if m else cevap
            satir = [x for x in govde.split("\n") if x.strip()]
            if len(satir) < 3 or len(govde) < 120:
                R.h("akıl yürütme: öz-damıtma yanıtı çok kısa", k["id"])
            import oz_damitma as Z
            if Z.BOCALAMA.search(cevap) or Z.KURTARMA.search(cevap) or Z.DUZELTME_IFADESI.search(cevap):
                R.h("akıl yürütme: öz-damıtma yanıtı bocalıyor", k["id"])
            dn = DK.neden(cevap, k["soru_koku"])
            if dn:
                R.h("dil: bozuk sözcük, yanlış terim ya da kararsız ifade", f'{k["id"]} ({dn})')
            if not Z.aritmetik_dogru(cevap):
                R.h("akıl yürütme: yanlış sayısal eşitlik", k["id"])
            if m and not Z.son_deger_tutarli(govde, re.search(r"\nSonuç: (.+)\nDoğru", cevap).group(1), k["secenekler"]["ABCDE".index(k["cevap"])]):
                R.h("akıl yürütme: çözüm kendi hesabıyla çelişiyor", k["id"])
            if re.search(r"[\u3040-\u30ff\u4e00-\u9fff]|<think>", cevap):
                R.h("akıl yürütme: öz-damıtma yanıtında yabancı karakter/düşünme etiketi", k["id"])
        else:
            adimlar = re.findall(r"^\d+\. ", cevap, flags=re.M)
            if len(adimlar) < 2:
                R.h("akıl yürütme: 2'den az adım", k["id"])
            elif len(adimlar) < 3:
                R.u("akıl yürütme: üretici çözümü kısa (İstenen + 1 adım)", k["id"])
            if "**İstenen:**" not in cevap:
                R.h("akıl yürütme: **İstenen:** yok", k["id"])
            if "**Kontrol:** " in cevap and re.search(r"Kontrol:\*\* (Bulunan sonuç seçeneklerle|Sonuç işlem ve işaret|Elde edilen değer|Adımlar tersten)", cevap):
                R.h("akıl yürütme: kalıp Kontrol cümlesi", k["id"])
        ilk = cevap.split("\n")[0]
        if re.search(r"Doğru cevap", ilk):
            R.h("akıl yürütme: cevap ilk satırda", k["id"])
    else:
        if "Doğru cevap:" in cevap:
            R.h("akıl yürütme: sokratik yanıtta cevap var", k["id"])
    metin_denetle(k, R)


def metin_denetle(k, R: Rapor):
    for rol, t in metinler(k):
        if unicodedata.normalize("NFC", t) != t:
            R.h("Türkçe: NFC değil", k["id"])
        if BOZUK_KODLAMA.search(t):
            R.h("Türkçe: bozuk kodlama", k["id"])
        if rol == "system":
            continue
        duz = re.sub(r"\$[^$]*\$", " ", re.sub(r"\$\$.+?\$\$", " ", t, flags=re.S))
        if ASCII_TR.search(O.tr_kucuk(duz)):
            R.h("Türkçe: ASCII'leştirilmiş sözcük", f"{k['id']}: {ASCII_TR.search(O.tr_kucuk(duz)).group(0)}")
        if k["ders"] != "ingilizce" and len(INGILIZCE.findall(duz.lower())) >= 3:
            R.h("Türkçe: İngilizce sızıntı", k["id"])
        if rol == "assistant" and len(duz) > 120 and not re.search(r"[çğıöşüÇĞİÖŞÜ]", duz):
            R.h("Türkçe: Türkçe karakter yok", k["id"])
        if O.sayi_eki_duzelt(t) != t:
            R.h("Türkçe: sayıdan sonraki ek uyumsuz", f"{k['id']}: {[m.group(0) for m in O._EK_DESEN.finditer(t) if O.sayi_eki_duzelt(m.group(0)) != m.group(0)][:2]}")
        hata = latex_denetle(t)
        if hata:
            R.h(f"biçim: {hata}", k["id"])
        hata = tablo_denetle(t)
        if hata:
            R.h(f"biçim: {hata}", k["id"])
        if YER_TUTUCU.search(duz):
            R.h("biçim: yer tutucu", k["id"])


def bilgi_denetle(k, R: Rapor):
    for alan, tip in BILGI_ALANLARI.items():
        if alan not in k:
            R.h("şema: eksik alan (bilgi)", f"{k.get('id')}: {alan}")
        elif not isinstance(k[alan], tip):
            R.h("şema: tür (bilgi)", f"{k['id']}: {alan}")
    if not re.fullmatch(r"B-[A-Z]{3}-\d{4}", k.get("id", "")):
        R.h("şema: bilgi kimliği", k.get("id"))
    cevap = k["messages"][2]["content"][0]["text"]
    if k["bilgi"] not in cevap:
        R.h("bilgi: kanonik metin kartta aynen yok", k["id"])
    if k["dogrulama"].get("durum") != "gecti":
        R.h("bilgi: doğrulanmamış", k["id"])
    metin_denetle(k, R)


def tekrar_denetle(sorular, bilgiler, R: Rapor):
    gor = {}
    for k in sorular:
        anah = O.ozet(k["soru_koku"] + "|" + "|".join(sorted(O.norm(x) for x in k["secenekler"])) + "|" +
                      json.dumps(k.get("gorsel_tanim"), ensure_ascii=False))
        if anah in gor:
            R.h("tekrar: birebir aynı soru", f"{k['id']} = {gor[anah]}")
        gor[anah] = k["id"]
    # şablonlar arası yakın tekrar: aynı sayısal içerik + kök benzerliği ≥ 0,85
    grup = collections.defaultdict(list)
    for k in sorular:
        grup[(k["ders"], O.icerik_imzasi(k["soru_koku"]))].append(k)
    yakin = 0
    for _, liste in grup.items():
        if len(liste) < 2 or len(liste) > 400:
            continue
        ng = [(k, O.ngram(k["soru_koku"])) for k in liste]
        for i in range(len(ng)):
            for j in range(i + 1, len(ng)):
                a, b = ng[i], ng[j]
                if a[0]["sablon_id"] == b[0]["sablon_id"]:
                    continue
                jac = len(a[1] & b[1]) / max(1, len(a[1] | b[1]))
                if jac >= 0.85:
                    yakin += 1
                    if yakin <= 30:
                        R.h("tekrar: şablonlar arası yakın tekrar", f"{a[0]['id']} ~ {b[0]['id']} ({jac:.2f})")
    # şablon kalıbı (iskelet) çakışması: farklı şablonların aynı kök iskeletini paylaşması
    isk = collections.defaultdict(set)
    for k in sorular:
        isk[O.iskelet(k["soru_koku"])].add(k["sablon_id"])
    cakisan = sum(1 for v in isk.values() if len(v) > 1)
    R.bilgi["iskelet_cakismasi"] = cakisan
    toplam_isk = len(isk)
    if toplam_isk and cakisan / toplam_isk > 0.03:
        R.h("tekrar: şablonlar arası iskelet çakışması > %3", f"{cakisan}/{toplam_isk}")
    elif cakisan:
        R.u("tekrar: iskelet çakışması (sınır içinde)", f"{cakisan}/{toplam_isk}")
    # bilgiler
    gor = {}
    for k in bilgiler:
        anah = O.ozet(k["bilgi"])
        if anah in gor:
            R.h("tekrar: birebir aynı bilgi", f"{k['id']} = {gor[anah]}")
        gor[anah] = k["id"]
    grup = collections.defaultdict(list)
    for k in bilgiler:
        grup[O.icerik_imzasi(k["bilgi"])].append((k, O.ngram(k["bilgi"])))
    for _, liste in grup.items():
        if len(liste) > 300:
            continue
        for i in range(len(liste)):
            for j in range(i + 1, len(liste)):
                a, b = liste[i], liste[j]
                jac = len(a[1] & b[1]) / max(1, len(a[1] | b[1]))
                if jac >= 0.80:
                    R.h("tekrar: bilgiler arası yakın tekrar", f"{a[0]['id']} ~ {b[0]['id']} ({jac:.2f})")


def gorsel_denetle(sorular, R: Rapor):
    from PIL import Image, ImageStat
    sayac = collections.Counter(k["gorsel"] for k in sorular if k["gorsel"])
    for yol, n in sayac.items():
        if n > 1:
            R.h("görsel: birden çok kez kullanılmış", yol)
        p = O.VERI / yol
        if not p.exists():
            R.h("görsel: dosya yok", yol)
            continue
        try:
            with Image.open(p) as im:
                im.load()
                if max(im.size) > 768:
                    R.h("görsel: 768 px sınırını aşıyor", yol)
                if ImageStat.Stat(im.convert("L")).stddev[0] < 3:
                    R.h("görsel: boş görünüyor", yol)
        except Exception as e:
            R.h("görsel: açılmıyor", f"{yol}: {e}")
    R.bilgi["gorsel_dosya"] = len(sayac)
    R.bilgi["gorsel_toplam_mb"] = round(sum((O.VERI / y).stat().st_size for y in sayac if (O.VERI / y).exists()) / 2 ** 20, 1)


def sizinti_denetle(kayitlar, R: Rapor):
    yol = O.EGITIM / "veri" / "colab-100k" / "sinav" / "sinav_220.jsonl"
    if not yol.exists():
        R.u("sızıntı: sınav dosyası bulunamadı", str(yol))
        return
    sinav = []
    for s in O.jsonl_oku(yol):
        sinav.append((s["id"], O.ngram(s["soru_koku"]), set(_kelime_ngram(s["soru_koku"]))))
    for k in kayitlar:
        t = k.get("soru_koku") or k.get("bilgi")
        ng, wg = O.ngram(t), set(_kelime_ngram(t))
        for sid, sng, swg in sinav:
            jac = len(ng & sng) / max(1, len(ng | sng))
            if jac >= 0.6 or (wg & swg):
                R.h("sızıntı: kapalı sınava benzer kayıt", f"{k['id']} ~ {sid} ({jac:.2f})")
                if k.get("aile") and "kaynak_form" in k:
                    YASAK_FORM.add(f"{k['aile']}/{k['kaynak_form']}")
                if k.get("kayit_turu") == "bilgi":   # bilgi üreticisi bu özeti atlar
                    YASAK_BILGI.add(O.ozet(k["bilgi"]))
                if k.get("soru_koku"):   # üreticiye yalnızca kendi kaydının özeti verilir (sınav içeriği verilmez)
                    YASAK.add(O.ozet(k["soru_koku"] + "|" + "|".join(sorted(O.norm(x) for x in k["secenekler"])) + "|" +
                                     json.dumps(k.get("gorsel_tanim"), ensure_ascii=False)))


YASAK: set = set()
YASAK_FORM: set = set()
YASAK_BILGI: set = set()


def _kelime_ngram(t, n=8):
    w = re.findall(r"\w+", O.tr_kucuk(re.sub(r"\$[^$]*\$", " ", t)))
    return [" ".join(w[i:i + n]) for i in range(len(w) - n + 1)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adimlar", default="01")
    ap.add_argument("--sizinti", action="store_true", default=True)
    a = ap.parse_args()
    adimlar = a.adimlar.split(",")
    R = Rapor()
    sorular, bilgiler = [], []
    for ad in adimlar:
        klasor = O.adim_klasoru(ad)
        for p in sorted(klasor.glob("sorular_*.jsonl")):
            if p.name.endswith(".uretici.jsonl"):      # üretici yanıtlarının yedeği, veri değildir
                continue
            sorular += O.jsonl_oku(p)
        for p in sorted(klasor.glob("bilgiler_*.jsonl")):
            bilgiler += O.jsonl_oku(p)
    # (1)(4)(5)(7)(8)
    for k in sorular:
        soru_denetle(k, R)
    for k in bilgiler:
        bilgi_denetle(k, R)
    # (2) sayımlar
    tablo = []
    for ad in adimlar:
        for ders, (n_soru, n_sab, n_var, n_gor, n_bil) in HEDEFLER[ad].items():
            ss = [k for k in sorular if k["adim"] == ad and k["ders"] == ders]
            bb = [k for k in bilgiler if k["adim"] == ad and k["ders"] == ders]
            sab = collections.Counter(k["sablon_id"] for k in ss)
            gor = sum(1 for k in ss if k["tur"] == "gorsel")
            satir = dict(adim=ad, ders=ders, soru=len(ss), hedef_soru=n_soru, sablon=len(sab), hedef_sablon=n_sab,
                         gorsel=gor, hedef_gorsel=n_gor, bilgi=len(bb), hedef_bilgi=n_bil)
            tablo.append(satir)
            for alan in ("soru", "sablon", "gorsel", "bilgi"):
                if satir[alan] != satir["hedef_" + alan]:
                    R.h("sayım: hedef tutmuyor", f"{ad}/{ders} {alan}: {satir[alan]} ≠ {satir['hedef_' + alan]}")
            yanlis = [s for s, n in sab.items() if n != n_var]
            if yanlis:
                R.h("sayım: şablon başına öğe sayısı", f"{len(yanlis)} şablon ({yanlis[:5]})")
            tur_karisik = [s for s in sab if len({k["tur"] for k in ss if k["sablon_id"] == s}) > 1]
            if tur_karisik:
                R.h("sayım: şablonda metin/görsel karışık", str(tur_karisik[:5]))
    # (3) tekrar
    tekrar_denetle(sorular, bilgiler, R)
    # (6) müfredat
    sys.path.insert(0, str(O.KOK))
    import mat_mufredat as MM
    import fiz_mufredat as FM
    import kim_mufredat as KM
    haritalar = {"matematik": MM.KAZANIMLAR, "fizik": FM.KAZANIMLAR, "kimya": KM.KAZANIMLAR}
    import importlib
    for _ders, _mod in DERS_MUFREDAT.items():
        try:
            haritalar[_ders] = importlib.import_module(_mod).KAZANIMLAR
        except ImportError:
            pass
    kapsam = collections.defaultdict(set)
    for k in sorular:
        kapsam[(k["ders"], k["kazanim_kodu"])].add(k["sablon_id"])
        if k["kazanim_kodu"] not in haritalar.get(k["ders"], {}):
            R.h("müfredat: haritada olmayan kazanım", k["id"])
    for ders, harita in haritalar.items():
        for kod, (_, _, _, _, adim) in harita.items():
            if adim in adimlar:
                n = len(kapsam.get((ders, kod), ()))
                if n < KAZANIM_MIN_SABLON:
                    R.h("müfredat: kazanımda yetersiz şablon", f"{kod}: {n}")
    bilgi_id = {k["id"] for k in bilgiler}
    for k in sorular:
        for b in k["bilgi_ids"]:
            if b not in bilgi_id:
                R.h("müfredat: bağlı bilgi yok", f"{k['id']} → {b}")
    # (9) görseller
    gorsel_denetle(sorular, R)
    # (10) sızıntı
    if a.sizinti:
        sizinti_denetle(sorular + bilgiler, R)
    if YASAK_BILGI:
        yol = O.RAPOR / "sizinti_yasakli_bilgi.json"
        eski = set(json.loads(yol.read_text(encoding="utf-8"))) if yol.exists() else set()
        yol.write_text(json.dumps(sorted(eski | YASAK_BILGI)), encoding="utf-8")
    if YASAK:
        yol = O.RAPOR / "sizinti_yasakli.json"
        eski = set(json.loads(yol.read_text(encoding="utf-8"))) if yol.exists() else set()
        yol.write_text(json.dumps(sorted(eski | YASAK)), encoding="utf-8")
        yol = O.RAPOR / "sizinti_yasakli_form.json"
        eski = set(json.loads(yol.read_text(encoding="utf-8"))) if yol.exists() else set()
        yol.write_text(json.dumps(sorted(eski | YASAK_FORM), ensure_ascii=False), encoding="utf-8")
    # (11) token
    uzun = []
    for k in sorular + bilgiler:
        n = sum(len(t) for _, t in metinler(k)) / 3.2 + (550 if k.get("tur") == "gorsel" else 0)
        if n > 2048:
            R.h("uzunluk: tahmini token > 2048", k["id"])
        elif n > 1900:
            uzun.append(k["id"])
    if uzun:
        R.u("uzunluk: tahmini token 1900–2048", f"{len(uzun)} kayıt")
    # dağılımlar
    for ders in {k["ders"] for k in sorular}:
        ss = [k for k in sorular if k["ders"] == ders]
        harf = collections.Counter(k["cevap"] for k in ss)
        for h_, n in harf.items():
            if abs(n / len(ss) - 0.2) > 0.02:
                R.h("dağılım: cevap harfi dengesi", f"{ders} {h_}: %{100 * n / len(ss):.1f}")
        cev = [k["messages"][2]["content"][0]["text"] for k in ss if k["mod"] == "normal"]
        adim_say = [len(re.findall(r"^\d+\. ", c, flags=re.M)) for c in cev]
        R.bilgi[f"{ders}_istatistik"] = dict(
            soru=len(ss), harf={h_: harf[h_] for h_ in "ABCDE"},
            beceri_temelli_orani=round(sum(k["beceri"] == "beceri_temelli" for k in ss) / len(ss), 3),
            sokratik=sum(k["mod"] == "sokratik" for k in ss),
            yalniz_sayisal_varyasyon_orani=round(sum(k["varyasyon_turu"] == ["sayisal"] for k in ss) / len(ss), 3),
            cevap_ort_karakter=round(statistics.mean(len(c) for c in cev)), cevap_ort_sozcuk=round(statistics.mean(len(c.split()) for c in cev)),
            adim_ort=round(statistics.mean(adim_say), 2), adim_min=min(adim_say),
            oz_damitma_orani=round(sum(k.get("cozum_kaynagi") == "oz_damitma" for k in ss) / len(ss), 3),
            gorsel_sunum=dict(collections.Counter(k["sunum"] for k in ss if k["tur"] == "gorsel")))
    R.bilgi["sayim"] = tablo
    R.bilgi["kapsam"] = {f"{d}/{kod}": len(v) for (d, kod), v in sorted(kapsam.items())}
    # rapor
    ad_ = "-".join(adimlar) if len(adimlar) < 4 else f"{adimlar[0]}-{adimlar[-1]}"
    O.RAPOR.mkdir(parents=True, exist_ok=True)
    cikti = {"adimlar": adimlar, "hata_sayisi": {k: len(v) for k, v in R.hata.items()}, "uyari_sayisi": {k: len(v) for k, v in R.uyari.items()},
             "hata_ornek": {k: v[:15] for k, v in R.hata.items()}, "uyari_ornek": {k: v[:15] for k, v in R.uyari.items()}, "bilgi": R.bilgi}
    (O.RAPOR / f"adim{ad_}_dogrulama.json").write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding="utf-8")
    satirlar = [f"# Doğrulama raporu — adım {', '.join(adimlar)}", "",
                f"**Sonuç:** {'GEÇTİ' if not R.hata else 'BAŞARISIZ'} — {sum(len(v) for v in R.hata.values())} hata, {sum(len(v) for v in R.uyari.values())} uyarı", "",
                "## Sayımlar", "", "| Adım | Ders | Soru | Şablon | Görsel | Bilgi |", "|---|---|---:|---:|---:|---:|"]
    for t in tablo:
        satirlar.append(f"| {t['adim']} | {t['ders']} | {t['soru']}/{t['hedef_soru']} | {t['sablon']}/{t['hedef_sablon']} | {t['gorsel']}/{t['hedef_gorsel']} | {t['bilgi']}/{t['hedef_bilgi']} |")
    satirlar += ["", "## Hatalar", ""] + ([f"- **{k}**: {len(v)} — örnek: {v[:3]}" for k, v in R.hata.items()] or ["- Yok"])
    satirlar += ["", "## Uyarılar", ""] + ([f"- **{k}**: {len(v)} — örnek: {v[:3]}" for k, v in R.uyari.items()] or ["- Yok"])
    satirlar += ["", "## İstatistikler", "", "```json", json.dumps({k: v for k, v in R.bilgi.items() if k not in ("sayim",)}, ensure_ascii=False, indent=1), "```"]
    (O.RAPOR / f"adim{ad_}_dogrulama.md").write_text("\n".join(satirlar), encoding="utf-8")
    print("\n".join(satirlar[:40]))
    sys.exit(1 if R.hata else 0)


if __name__ == "__main__":
    main()
