"""Öz-damıtma (kendi kendinden damıtma / ret örneklemesi) — yerel Qwen3.5-4B (ollama qwen3.5:4b, ücretsiz).

Amaç (100K v1 dersi): Eğitim hedefi, modelin kendi doğal ve uzun çözüm üslubunda olsun. Temel model bir soruyu
uygulamadaki sistem istemiyle (düşünme kapalı) çözer; vardığı şık üreticinin hesapladığı doğru şıkla aynıysa
modelin çözümü eğitim hedefi olur. Yanlışsa üreticinin doğrulanmış adım adım çözümü kalır (modelin öğrenmesi
gereken asıl yer burası). 9B model kullanılmaz.

  python oz_damitma.py --adim 01 --ders matematik            → sonuçları damitma_<ders>.jsonl dosyasına ekler (kaldığı yerden sürer)
  python oz_damitma.py --adim 01 --ders matematik --birlestir → kabul edilen çözümleri soru dosyasına yazar
"""
from __future__ import annotations

import argparse
import base64
import concurrent.futures as cf
import json
import os
import re
import time
import urllib.request

import dil_kapisi as DK
import ortak120k as O

MODEL = "qwen3.5:4b"
ADRES = "http://127.0.0.1:11434/api/chat"
HIZLI = os.environ.get("HIZLI_SUNUCU", "")      # ör. http://127.0.0.1:18080 (hizli_sunucu.sh): aynı model, örnekleme ekran kartında
SON = re.compile(r"Doğru cevap\s*[:：]\s*\**\s*\(?([A-E])\)?", re.I)
CJK = re.compile(r"[぀-ヿ一-鿿가-힯]")


def istek(k: dict, sicaklik: float = 0.0, tohum: int = 0) -> str:
    sistem = k["messages"][0]["content"][0]["text"]
    # tarih satırı kayıttan kayda değiştiği için sunucunun istem önbelleği çalışmıyordu; üretimde sabit tarih kullanılır
    # (eğitim kaydındaki sistem istemi değişmez, yalnızca modele gönderilen istek sabitlenir)
    sistem = re.sub(r"Bugün: [^\n]*?(?=\n|$)", "Bugün: 1 Ocak 2027 Cuma.", sistem, count=1)
    metin, resimler = "", []
    for p in k["messages"][1]["content"]:
        if p["type"] == "text":
            metin += p["text"]
        else:
            resimler.append(base64.b64encode((O.VERI / p["image"]).read_bytes()).decode())
    if HIZLI:
        icerik = [{"type": "image_url", "image_url": {"url": "data:image/png;base64," + b}} for b in resimler] + [{"type": "text", "text": metin}]
        govde = {"messages": [{"role": "system", "content": sistem}, {"role": "user", "content": icerik if resimler else metin}], "temperature": sicaklik,
                 "seed": tohum, "top_k": 20, "top_p": 0.95, "min_p": 0.0, "max_tokens": int(os.environ.get("OD_MAXTOK", "1000")), "cache_prompt": True, "chat_template_kwargs": {"enable_thinking": False}}
        req = urllib.request.Request(HIZLI + "/v1/chat/completions", data=json.dumps(govde).encode(), headers={"content-type": "application/json"})
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read())["choices"][0]["message"]["content"]
    kul = {"role": "user", "content": metin}
    if resimler:
        kul["images"] = resimler
    govde = {"model": MODEL, "messages": [{"role": "system", "content": sistem}, kul], "stream": False, "think": False,
             "options": {"temperature": sicaklik, "seed": tohum, "num_predict": 1400, "num_ctx": 4096}}
    req = urllib.request.Request(ADRES, data=json.dumps(govde).encode(), headers={"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.loads(r.read())["message"]["content"]


def _deger(t: str):
    """'Sonuç:' metninden karşılaştırılabilir değer: sayısal ise Fraction, değilse normalize metin."""
    import dogrula120k as D
    t = re.sub(r"\\text\{[^}]*\}|km/saat|km|saat|dakika|dk|cm|birim(kare)?|derece|°|\^\\circ|tane|TL", "", t)
    t = t.strip().strip("*").strip().rstrip(".").strip()
    v = D.sayi_degeri(t.replace("$", "").strip())
    return v if v is not None else O.norm(t)


_SAYILAR = re.compile(r"-?\s*\\[dt]?frac\{-?\d+\}\{\d+\}|-?\s*\d+(?:(?:\{,\}|[.,])\d+)?")


def _tek_sayi(t: str):
    """Metinde tam bir sayı varsa (değer, π/kök işareti); yoksa None. 'Yüzde $25$' → 25, '$12\\pi$' → (12, π)."""
    from fractions import Fraction
    t = t.replace("$", "").replace("−", "-").replace("\\left", "").replace("\\right", "")
    b = _SAYILAR.findall(t)
    if len(b) != 1:
        return None
    x = re.sub(r"\s", "", b[0])
    isaret = (("\\pi" in t or "π" in t), ("sqrt" in t or "√" in t))
    m = re.fullmatch(r"(-?)\\[dt]?frac\{(-?\d+)\}\{(\d+)\}", x)
    if m:
        if int(m.group(3)) == 0:
            return None
        v = Fraction(int(m.group(2)), int(m.group(3)))
        return (-v if m.group(1) else v), isaret
    return Fraction(x.replace("{,}", ".").replace(",", ".")), isaret


def uyumlu(metin: str, beklenen: str, dogru_sik: str) -> bool:
    """Modelin sonucu üreticinin sonucuyla (ya da doğru şıkla) aynı mı? İki tarafta da tek sayı varsa sayılar eşit
    olmalıdır ('1' ile '12' eşleşmez); sayı yoksa normalize metin içerme karşılaştırması yapılır."""
    hedefler = [h for h in (beklenen, dogru_sik) if h]
    if any(_deger(metin) == _deger(h) for h in hedefler):
        return True
    v = _tek_sayi(metin)
    sayili = [x for x in (_tek_sayi(h) for h in hedefler) if x is not None]
    if v is not None and sayili:
        return any(v == x for x in sayili)
    kelime = lambda t: re.findall(r"[a-zçğıöşü]+", O.tr_kucuk(re.sub(r"\$[^$]*\$", " ", t)))
    mk = kelime(metin)
    for h in hedefler:
        hk = kelime(h)
        if hk and "$" not in h and all(any(w.startswith(x) for w in mk) for x in hk):      # 'Nicel (sürekli)' ~ 'Nicel, sürekli'; 'Şub–Mar' ~ 'Şubat-Mart'
            return True
        if re.search(r"\\(wedge|vee|Rightarrow|Leftrightarrow|neg)|'", h) and O.norm(metin) in ("0", "1", "doğru", "yanlış"):
            return True                        # şık önermedir, model doğruluk değerini yazmıştır; kanonik satır sonradan konur
    nm = O.norm(metin)
    for h in hedefler:
        nh = O.norm(h)
        if len(nh) >= 3 and nh in nm:
            return True
    return False


ONCUL_SIK = re.compile(r"^(Yalnız )?(I|II|III|IV)(, (I|II|III|IV))*( ve (I|II|III|IV))?$")


def oncul_mu(sik: str) -> bool:
    """Öncüllü (I/II/III) soruda şık metni; bu sorularda cevap harfin kendisidir, 'Sonuç' değeri ayrıca karşılaştırılmaz."""
    return bool(ONCUL_SIK.match(sik.replace("$", "").strip()))


def cevap_satiri_tekle(y: str) -> str:
    """Model aynı harfi iki kez 'Doğru cevap' olarak yazdıysa yalnızca sonuncusu bırakılır (kanonik son satırlar sonda)."""
    harfler = SON.findall(y)
    if len(harfler) > 1 and len({h.upper() for h in harfler}) == 1:
        satirlar = y.split("\n")
        son_i = max(i for i, s in enumerate(satirlar) if SON.search(s))
        y = "\n".join(s for i, s in enumerate(satirlar) if i == son_i or not SON.search(s))
    return y


def kabul_mu(yanit: str, dogru: str, beklenen_sonuc: str = "", dogru_sik: str = "", ek: int = 0, soru: str = "") -> tuple[bool, str]:
    if "<think>" in yanit or CJK.search(yanit):
        return False, "biçim"
    bul = SON.findall(yanit)
    if not bul:
        return False, "harf_yok"
    if bul[-1].upper() != dogru:
        return False, "yanlis"
    if len(yanit) < 160 or not re.search(r"[çğıöşüÇĞİÖŞÜ]", yanit):
        return False, "kisa"
    if dogru_sik and oncul_mu(dogru_sik):
        beklenen_sonuc = ""          # öncüllü soru: doğru harf yeterli; model kendi cümlesiyle özetleyebilir
    if dogru_sik and not re.search(r"\d", dogru_sik):
        beklenen_sonuc = ""          # sözel (sayısız) şık: model sonucu kendi cümlesiyle yazabilir; doğru harf ve dil kapısı yeterli
    if not bicim_uygun(yanit, ek):
        return False, "bicim_latex_uzunluk"
    import damitma_temizle as DT
    if (DT.TARIH.search(yanit) and not DT.TARIH.search(soru)) or DT.KIMLIK.search(yanit) or DT.YER_TUTUCU.search(yanit) \
            or re.search(r"Doğru cevap", yanit.strip().split("\n")[0]):
        return False, "dolgu_ya_da_ilk_satir_cevap"
    if DK.neden(yanit, soru):
        return False, "dil"
    if beklenen_sonuc and not son_deger_tutarli(SON.split(re.split(r"\n\W*Sonuç\s*\**\s*[:：]", yanit)[0])[0], beklenen_sonuc, dogru_sik):
        return False, "kendi_hesabiyla_celisiyor"
    # şans eseri doğru harf: modelin kendi sonucu üreticinin sonucuyla aynı olmalı
    ms = re.findall(r"Sonuç[\s*]*[:：][\s*]*(.+)", yanit)
    if beklenen_sonuc and sonuc_satirlari_temizle(yanit, beklenen_sonuc, dogru_sik) is None:
        return False, "sonuc_uyusmuyor"
    if beklenen_sonuc:
        if ms:
            if not uyumlu(ms[-1], beklenen_sonuc, dogru_sik):
                return False, "sonuc_uyusmuyor"
        elif not any(O.norm(h) and O.norm(h) in O.norm(yanit) for h in (beklenen_sonuc, dogru_sik)):
            return False, "sonuc_yok"
    return True, "kabul"


class SunucuYok(RuntimeError):
    """Ollama'ya ulaşılamıyor: kayıt yazılmaz, betik durur ve yeniden çalıştırılınca aynı sorudan sürer."""


def isle(k: dict) -> dict:
    ek = ek_uzunluk(k)
    sonuc = {"id": k["id"], "denemeler": []}
    # daha önce kabulü geri alınan soruda aynı yanıt yeniden gelmesin diye yeni tohumlar kullanılır
    plan = [(0.4, 11), (0.6, 12), (0.7, 13)] if k.get("_tekrar") else [(0.0, 0), (0.6, 1), (0.6, 2)]
    plan = plan[:int(os.environ.get("OD_DENEME", "3"))]      # sözel derslerde 2 deneme (hız)
    for i, (t, tohum) in enumerate(plan):
        try:
            y = cevap_satiri_tekle(DK.onar(istek(k, t, tohum)))
            _ilk, _, _kalan = y.partition("\n")
            if re.match(r"^\W*(Tamam|Elbette|Harika|Merhaba|Selam|Tabii)\b", _ilk) and len(_ilk) < 160 and "$" not in _ilk and _kalan.strip():
                y = _kalan.lstrip("\n")      # baştaki selamlaşma/onay satırı atılır
        except Exception as e:
            sonuc["denemeler"].append({"hata": str(e)[:200]})
            continue
        eski = k["messages"][2]["content"][0]["text"]
        mm = re.search(r"\nSonuç: (.+)\nDoğru cevap: [A-E]$", eski)
        ok, neden = kabul_mu(y, k["cevap"], mm.group(1) if mm else "", k["secenekler"]["ABCDE".index(k["cevap"])], ek, k["soru_koku"])
        sonuc["denemeler"].append({"sicaklik": t, "neden": neden})
        if ok:
            sonuc.update(kabul=True, yanit=y, deneme=i + 1)
            return sonuc
    if all("hata" in d for d in sonuc["denemeler"]):
        raise SunucuYok(f"{k['id']}: {sonuc['denemeler'][-1]['hata']}")
    sonuc["kabul"] = False
    return sonuc


def sayisal_mi(k: dict) -> bool:
    return bool(re.search(r"\d", k["secenekler"]["ABCDE".index(k["cevap"])]))


def calistir(adim, ders, paralel, sinir):
    klasor = O.adim_klasoru(adim)
    sorular = [k for k in O.jsonl_oku(klasor / f"sorular_{ders}.jsonl") if k["mod"] == "normal"]
    if os.environ.get("OD_SOZEL", "0") != "1":
        # kalite denetimi (23.12): küçük modelin sözel sorulardaki açıklamalarında ara adımlarda sık yanlış bilgi var;
        # sözel (doğru şıkkı sayı içermeyen) sorular damıtılmaz, üreticinin doğrulanmış çözümü kalır
        sorular = [k for k in sorular if sayisal_mi(k)]
    cikti = klasor / f"damitma_{ders}.jsonl"
    yapilan = {json.loads(s)["id"] for s in open(cikti, encoding="utf-8")} if cikti.exists() else set()
    kalan = [k for k in sorular if k["id"] not in yapilan][: sinir or None]
    tk = klasor / f"damitma_tekrar_{ders}.json"
    tekrar = set(json.loads(tk.read_text(encoding="utf-8"))) if tk.exists() else set()
    for k in kalan:
        k["_tekrar"] = k["id"] in tekrar
    O.ilerleme(f"Öz-damıtma başladı/sürdü: {ders} adım {adim}, {len(yapilan)} yapılmış, {len(kalan)} kaldı.")
    t0, n, kabul = time.time(), 0, 0
    with open(cikti, "a", encoding="utf-8") as f, cf.ThreadPoolExecutor(paralel) as ex:
        for s in ex.map(isle, kalan):
            f.write(json.dumps(s, ensure_ascii=False) + "\n")
            f.flush()
            n += 1
            kabul += bool(s.get("kabul"))
            if n % 250 == 0:
                hiz = n / (time.time() - t0)
                O.ilerleme(f"Öz-damıtma {ders}: {len(yapilan) + n}/{len(sorular)} (bu oturumda kabul %{100 * kabul / n:.0f}, {hiz * 60:.0f} soru/dk, kalan ~{(len(kalan) - n) / hiz / 60:.0f} dk)")
    O.ilerleme(f"Öz-damıtma bitti: {ders} adım {adim}, bu oturumda {n} soru, kabul {kabul}.")


KARA_TERIM = re.compile(r"tamplement|tektonik|izosel|köksel|kalın teorem|püthagos|pitagoras teoremi|geometrik ortam|alırsız|"
                        r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", re.I)
KURTARMA = re.compile(r"istenmiş olabilir|kastedilmiş olabilir|mutlak fark(ı)? (istenmiş|kastedil)|soruda hata|"
                      r"^\W*not\W*[:：].*(olabilir|varsay)", re.I | re.M)


BOCALAMA = re.compile(
    r"bu doğru mu|gerçekten mi\b|hayır\s*!|\bah\s*!|\bhmm|peki ya|bu formül (yanlış|doğru değil)|formül (yanlış|doğru değil|hatalı)|"
    r"daha (iyi|güvenilir|doğru) (bir )?(yaklaşım|yöntem|yol)|alternatif (ve|yorum)|varsarız|varsayıyoruz ki soru|"
    r"seçenekler(e|deki|i)?[^.\n]{0,60}(göz önüne|göre düşün|uymuyor|uymadığı|eşleşmiyor|yer almıyor|bulunmadığı|yok\b)|"
    r"şık(lar|ta|larda)[^.\n]{0,40}(uymuyor|yok\b|bulunmuyor)|sorunun amacı|soruyu (yanlış|tekrar|yeniden) (oku|anla|incele|değerlendir|yorumla)|"
    r"yeniden (inceleyelim|değerlendirelim|hesaplayalım|bakalım|düşünelim)|tekrar (inceleyelim|değerlendirelim|hesaplayalım|bakalım|düşünelim|okuyalım)|"
    r"bir dakika|dur bir|yanlış (anla|yorumla|okudu|hesapla)|hatalıdır çünkü hesap|soru(da|nun)[^.\n]{0,30}(hata|eksik|yanlış) (var|olabilir)|"
    r"en yakın (seçenek|şık|değer)|büyük (ihtimalle|olasılıkla) (soru|cevap|doğru)|muhtemelen (soru|cevap|doğru)|tahmin edersek|"
    r"aslında (bu|doğru|formül|soru|standart|burada)", re.I)


def son_deger_tutarli(govde: str, beklenen: str, dogru_sik: str) -> bool:
    """Gövdede hesaplanan son sayısal eşitlik beklenen sonuçtan farklıysa ve beklenen değer ondan sonra hiç geçmiyorsa
    çözüm kendi hesabıyla çelişiyordur (ör. t = 3 bulup 'Sonuç: 4' yazmak)."""
    hedef = [x for x in (_tek_sayi(h) for h in (beklenen, dogru_sik) if h) if x is not None]
    if not hedef:
        return True
    satirlar = [x for x in govde.split("\n") if x.strip() and not re.match(r"^\W*[A-E]\s*[).]", x.strip())]
    metin = re.sub(r"(?<=\d)\\,(?=\d{3}(?!\d))", "", "\n".join(satirlar))      # 47\\,500 → 47500
    esit = list(re.finditer(r"(?:=|≈|\\approx|\\Rightarrow|\\implies)\s*(-?\s*(?:\\[dt]?frac\{-?\d+\}\{\d+\}|\d+(?:(?:\{,\}|[.,])\d+)?)(?:\s*\\?sqrt\{\d+\}|\s*\\pi)?)"
                           r"(?=\s*(?:\\text|\\,|\\quad|\^\\circ|°|\$|\*|\.|$|\n|\\\\|\)|,\s|\s+[a-zçğıöşü]))", metin))
    if not esit:
        return True
    son = _tek_sayi(esit[-1].group(1))
    if son is None or any(son == h for h in hedef):
        return True
    if any(_tek_sayi(e.group(1)) in hedef for e in esit):      # sonuç daha önce hesaplanmış, sonrası sağlama adımı
        return True
    kuyruk = metin[esit[-1].end():]
    for t in re.findall(r"-?\s*\\[dt]?frac\{-?\d+\}\{\d+\}|-?\s*\d+(?:(?:\{,\}|[.,])\d+)?", kuyruk):
        v = _tek_sayi(t)
        if v is not None and any(v[0] == h[0] for h in hedef):
            return True
    return False


def aritmetik_dogru(metin: str) -> bool:
    """Matematik bölümlerindeki salt sayısal eşitlikleri (ör. 60 \\cdot 4 + 60 \\cdot 4 = 240) yeniden hesaplar."""
    from fractions import Fraction
    duz = re.sub(r"\$\$.+?\$\$|\$[^$]+\$", " ", metin, flags=re.S)
    duz_esitlik = [("", x) for x in re.findall(r"(?<![\w,.])[\d(][\d\s.()+×·*/÷-]*[+×·*/÷-][\d\s.()+×·*/÷-]*=\s*\d+(?![\d.,]*\d)", duz)]
    for blok in re.findall(r"\$\$(.+?)\$\$|\$([^$]+)\$", metin, flags=re.S) + duz_esitlik:
        b = (blok[0] or blok[1]).replace("÷", "/").replace("\\div", "/")
        if "\\text" in b or "\\mathrm" in b:        # birimli eşitlik (1 km/h = 3,6 m/s gibi): sayılar doğrudan karşılaştırılamaz
            continue
        for _ in range(3):
            b = re.sub(r"\\[dt]?frac\{([\d\s+\-*/().]+)\}\{([\d\s+\-*/().]+)\}", r"((\1)/(\2))", b)
        b = b.replace("\\cdot", "*").replace("\\times", "*").replace("·", "*").replace("×", "*").replace("{,}", ".")
        b = re.sub(r"\\(left|right|,|;|quad|text\{[^}]*\})", " ", b)
        parcalar = [p.strip() for p in b.split("=")]
        if len(parcalar) < 2:
            continue
        degerler = []
        for p in parcalar:
            if p and re.fullmatch(r"[\d\s+\-*/().]+", p) and re.search(r"\d", p) and not re.search(r"\d\s+\d", p):
                try:
                    degerler.append(eval(re.sub(r"(\d+(?:\.\d+)?)", r"Fraction('\1')", p), {"Fraction": Fraction}))
                except Exception:
                    degerler.append(None)
            else:
                degerler.append(None)
        for a, c in zip(degerler, degerler[1:]):
            if a is not None and c is not None and a != c:
                return False
    return True


DUZELTME_IFADESI = re.compile(r"tekrar kontrol|hesaplama hata|hata yaptı|hatalı hesap|yanlış hesap|yeniden kontrol edelim|"
                              r"seçeneklerde (yok|bulunmuyor)|cevap yok|doğru cevap\s*[:：]\s*yok|bir hata var|düzeltelim", re.I)


def bicim_uygun(metin: str, ek_karakter: int = 0) -> bool:
    """Öz-damıtılmış yanıt için biçim kapısı: LaTeX dengesi, tek sonuç/cevap satırı, kendini düzeltme yok,
    sistem istemi + istek + görsel dahil uzunluk sınırı, yabancı karakter yok."""
    import dogrula120k as D
    return (D.latex_denetle(metin) is None and (len(metin) + ek_karakter) / 3.2 < 1850 and not CJK.search(metin)
            and "<think>" not in metin and len(SON.findall(metin)) == 1 and not DUZELTME_IFADESI.search(metin)
            and not KARA_TERIM.search(metin) and not KURTARMA.search(metin) and not BOCALAMA.search(metin) and aritmetik_dogru(metin)
            and not re.search(r"\d{1,3},\d{3},\d{3}", metin)
            and D.tablo_denetle(metin) is None and not D.ASCII_TR.search(O.tr_kucuk(re.sub(r"\$[^$]*\$", " ", re.sub(r"\$\$.+?\$\$", " ", metin, flags=re.S))))
            and len(D.INGILIZCE.findall(re.sub(r"\$[^$]*\$", " ", re.sub(r"\$\$.+?\$\$", " ", metin, flags=re.S)).lower())) < 3)


def sonuc_satirlari_temizle(govde: str, beklenen: str, dogru_sik: str):
    """Gövdedeki 'Sonuç:' satırları: değer üreticinin sonucuyla aynıysa silinir (kanonik satır sonda), farklıysa None."""
    cikti = []
    for satir in govde.split("\n"):
        mm = re.match(r"^\W*Sonuç\s*\**\s*[:：]\s*\**\s*(.+)$", satir.strip())
        if mm:
            sozel = dogru_sik and (oncul_mu(dogru_sik) or not re.search(r"\d", dogru_sik))
            if not sozel and not uyumlu(mm.group(1), beklenen, dogru_sik):
                return None
            continue
        cikti.append(satir)
    return "\n".join(cikti).rstrip()


def ek_uzunluk(k: dict) -> int:
    n = len(k["messages"][0]["content"][0]["text"]) + sum(len(p.get("text", "")) for p in k["messages"][1]["content"])
    return n + (550 * 3 if k["tur"] == "gorsel" else 0)


def birlestir(adim, ders):
    import shutil
    klasor = O.adim_klasoru(adim)
    yol = klasor / f"sorular_{ders}.jsonl"
    yedek = klasor / f"sorular_{ders}.uretici.jsonl"
    if not yedek.exists() and not any(k.get("cozum_kaynagi") == "oz_damitma" for k in O.jsonl_oku(yol)):   # üretici yanıtlarının yedeği (biçim kapısından geçemeyen öz-damıtma yanıtları için)
        shutil.copy(yol, yedek)
    sorular = O.jsonl_oku(yol)
    sonuc, modeli = {}, {}
    for s in open(klasor / f"damitma_{ders}.jsonl", encoding="utf-8"):
        d = json.loads(s)
        if d.get("kabul"):
            sonuc[d["id"]] = cevap_satiri_tekle(DK.onar(d["yanit"]))
            if d.get("model"):
                modeli[d["id"]] = d["model"]
    yan = klasor / f"uretici_cevap_{ders}.json"
    saklanan = json.loads(yan.read_text(encoding="utf-8")) if yan.exists() else {}
    n = red = geri = 0

    def uretici_geri(k):
        """Kabul edilmeyen öz-damıtma metnini üreticinin doğrulanmış çözümüyle değiştirir. Saklanan çözüm bu soruya ait
        değilse (şablon baştan üretilmişse) kayıt 'oz_damitma_red' olur ve şablonu yeniden üretilmelidir."""
        eski_c = saklanan.get(k["id"], "")
        son = re.compile(r"\nSonuç: (.+)\nDoğru cevap: ([A-E])$")
        a_, b_ = son.search(eski_c), son.search(k["messages"][2]["content"][0]["text"])
        if a_ and b_ and a_.group(2) == k["cevap"] and O.norm(a_.group(1)) == O.norm(b_.group(1)) \
                and O.norm(O.istenen_cumlesi(k["soru_koku"])) in O.norm(O.latex_temizle(eski_c)):
            k["messages"][2]["content"][0]["text"] = eski_c
            k["cozum_kaynagi"] = "uretici"
            k["dogrulama"] = {"yontem": "uretici_hesap", "durum": "gecti"}
            return 1
        k["cozum_kaynagi"] = "oz_damitma_red"
        return 0
    # Sonnet 5.5 şablon başına kalite denetiminde ara adımında hata bulunan şablonlar: sıcaklık 0'da aynı şablonun bütün
    # varyasyonları neredeyse aynı akıl yürütmeyi taşıdığı için şablonun tamamı üreticinin doğrulanmış çözümüne döner.
    kr_yol = O.adim_klasoru(adim).parent / "rapor" / "qa" / "kalite_red_sablonlar.json"
    kalite_red = set(json.loads(kr_yol.read_text(encoding="utf-8"))) if kr_yol.exists() else set()
    for k in sorular:
        y = sonuc.get(k["id"])
        if y and os.environ.get("OD_SOZEL", "0") != "1" and not sayisal_mi(k):
            y = None
        if y and k.get("sablon_id") in kalite_red:
            y = None
        # 23.12 kararı: iki tur Sonnet 5.5 denetiminde sayısal öz-damıtma yanıtlarının ~%15'inde ara adım hatası çıktı ve hata
        # şablona değil tek yanıta bağlıydı. "0 hata" hedefi için öz-damıtma varsayılan olarak kapalı; açmak için OD_SAYISAL=1.
        if y and os.environ.get("OD_SAYISAL", "0") != "1":
            y = None
        onceki = k.get("cozum_kaynagi", "uretici")
        k["cozum_kaynagi"] = "uretici"
        if not y or k["mod"] != "normal":
            if onceki != "uretici":      # damıtması kabul edilmemiş eski metin yerinde bırakılmaz
                geri += uretici_geri(k)
            continue
        eski = k["messages"][2]["content"][0]["text"]
        m = re.search(r"\nSonuç: (.+)\nDoğru cevap: [A-E]$", eski)
        govde = re.sub(r"^(Merhaba|Selam)[^\n]*\n+", "", y.strip())
        # modelin kendi sonuç/cevap satırları atılır, kanonik iki satır eklenir (uygulamanın istediği biçim)
        satirlar = govde.split("\n")
        while satirlar and (not satirlar[-1].strip() or re.match(r"^\W*(Sonuç|Doğru cevap|Cevap)\b", satirlar[-1].strip().strip("*#> "), re.I)):
            satirlar.pop()
        govde = sonuc_satirlari_temizle("\n".join(satirlar).rstrip(), m.group(1), k["secenekler"]["ABCDE".index(k["cevap"])])
        if govde is None:
            red += 1
            if onceki != "uretici":
                geri += uretici_geri(k)
            continue
        aday = O.sayi_eki_duzelt(f"{govde}\n\nSonuç: {m.group(1)}\nDoğru cevap: {k['cevap']}")
        if onceki == "uretici":
            saklanan[k["id"]] = eski
        if len(govde) < 120 or not bicim_uygun(aday, ek_uzunluk(k)) or DK.neden(aday, k["soru_koku"]) or len([x for x in govde.split("\n") if x.strip()]) < 3 \
                or not son_deger_tutarli(govde, m.group(1), k["secenekler"]["ABCDE".index(k["cevap"])]):
            red += 1
            if onceki != "uretici":
                geri += uretici_geri(k)
            continue
        k["messages"][2]["content"][0]["text"] = aday
        k["cozum_kaynagi"] = "oz_damitma"
        k.pop("damitma_modeli", None)
        if modeli.get(k["id"]):
            k["damitma_modeli"] = modeli[k["id"]]           # çözümü yerel model değil Claude Sonnet yazdı (kapı aynı)
        k["dogrulama"] = {"yontem": "uretici_hesap+" + ("sonnet_damitma" if modeli.get(k["id"]) else "oz_damitma"), "durum": "gecti"}
        n += 1
    yan.write_text(json.dumps(saklanan, ensure_ascii=False), encoding="utf-8")
    O.jsonl_yaz(yol, sorular)
    O.ilerleme(f"Öz-damıtma birleştirildi: {ders} adım {adim}, {n}/{len(sorular)} soruda modelin kendi doğru çözümü hedef oldu; {red} yanıt biçim kapısından geçemedi, üretici çözümü kaldı ({geri} eski metin geri alındı).")


def denetle(adim, ders):
    """Daha önce kabul edilmiş damıtmaları güncel kapıdan yeniden geçirir; geçemeyenlerin satırını siler (yeniden damıtılır)."""
    klasor = O.adim_klasoru(adim)
    soru = {k["id"]: k for k in O.jsonl_oku(klasor / f"sorular_{ders}.jsonl")}
    yol = klasor / f"damitma_{ders}.jsonl"
    kalan, neden, geri = [], {}, set()
    for s in open(yol, encoding="utf-8"):
        d = json.loads(s)
        k = soru.get(d["id"])
        if d.get("kabul") and k:
            mm = re.search(r"\nSonuç: (.+)\nDoğru cevap: [A-E]$", k["messages"][2]["content"][0]["text"])
            ok, n = kabul_mu(DK.onar(d["yanit"]), k["cevap"], mm.group(1) if mm else "", k["secenekler"]["ABCDE".index(k["cevap"])], ek_uzunluk(k), k["soru_koku"])
            if not ok:
                geri.add(k["id"])
                neden[n] = neden.get(n, 0) + 1
                continue
        kalan.append(s)
    yol.write_text("".join(kalan), encoding="utf-8")
    tk = klasor / f"damitma_tekrar_{ders}.json"
    eski = set(json.loads(tk.read_text(encoding="utf-8"))) if tk.exists() else set()
    tk.write_text(json.dumps(sorted(eski | geri)), encoding="utf-8")
    O.ilerleme(f"Öz-damıtma denetimi: {ders} adım {adim}, {sum(neden.values())} kabul geri alındı {neden}; yeniden damıtılacak.")


def redler(adim, ders) -> str:
    return ",".join(sorted({k["sablon_id"] for k in O.jsonl_oku(O.adim_klasoru(adim) / f"sorular_{ders}.jsonl") if k.get("cozum_kaynagi") == "oz_damitma_red"}))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adim", default="01")
    ap.add_argument("--ders", default="matematik")
    ap.add_argument("--paralel", type=int, default=6)
    ap.add_argument("--sinir", type=int, default=0)
    ap.add_argument("--birlestir", action="store_true")
    ap.add_argument("--denetle", action="store_true")
    ap.add_argument("--redler", action="store_true", help="baştan üretilmesi gereken şablonları yazar")
    a = ap.parse_args()
    if a.denetle:
        denetle(a.adim, a.ders)
    elif a.redler:
        print(redler(a.adim, a.ders))
    elif a.birlestir:
        birlestir(a.adim, a.ders)
    else:
        calistir(a.adim, a.ders, a.paralel, a.sinir)


if __name__ == "__main__":
    main()
