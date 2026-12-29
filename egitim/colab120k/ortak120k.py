"""KampüsAI 120K — ortak çekirdek (Maarif uyumlu veri seti).

- Yollar, kayıt şeması alanları, Türkçe normalleştirme ve özetler
- Önce akıl yürütme biçimli asistan yanıtı (İstenen → Kullanılacak bilgi → adımlar → Kontrol → Sonuç → Doğru cevap)
- Kök ifadesi varyasyonu ve istek çerçeveleri
Sistem istemi js/ai/pipeline.js ile birebir aynıdır (colab100k/cekirdek.py üzerinden; 18.12.2026'da karşılaştırıldı).
"""
from __future__ import annotations

import hashlib
import json
import random
import re
import sys
import unicodedata
from pathlib import Path

KOK = Path(__file__).resolve().parent
EGITIM = KOK.parent
sys.path.insert(0, str(EGITIM / "colab100k"))

import cekirdek as C  # noqa: E402  (100K'da doğrulanmış şık üretimi, sistem istemi, sayı biçimi)

VERI = EGITIM / "veri" / "v120k"
SEMA = VERI / "sema"
RAPOR = VERI / "rapor"
GORSEL = VERI / "gorseller"
HARFLER = "ABCDE"


def adim_klasoru(adim: str) -> Path:
    p = VERI / f"adim{adim}"
    p.mkdir(parents=True, exist_ok=True)
    return p


def jsonl_yaz(yol: Path, kayitlar):
    yol.parent.mkdir(parents=True, exist_ok=True)
    with open(yol, "w", encoding="utf-8", newline="\n") as f:
        for k in kayitlar:
            f.write(json.dumps(k, ensure_ascii=False) + "\n")


def jsonl_oku(yol: Path):
    with open(yol, encoding="utf-8") as f:
        return [json.loads(s) for s in f if s.strip()]


# ------------------------------------------------------------------ Türkçe normalleştirme
_TR_KUCUK = str.maketrans({"I": "ı", "İ": "i"})


def tr_kucuk(t: str) -> str:
    return unicodedata.normalize("NFC", t).translate(_TR_KUCUK).lower()


def norm(t: str) -> str:
    """Birebir tekrar anahtarı: NFC + Türkçe küçük harf; boşluk ve biçim işaretleri atılır (eksi işareti, rakamlar,
    virgül ve parantezler korunur: -3 ile 3, (7, 1) ile (-7, 1) farklı kalır)."""
    t = tr_kucuk(str(t))
    t = re.sub(r"\\(left|right|,|;|!|quad)", "", t).replace("{,}", ",")
    return re.sub(r"[\s$\\{}*_`'\"]+", "", t).rstrip(".?!:;")


def icerik_imzasi(t: str) -> tuple:
    """Metindeki matematik bölümleri (yakın tekrar tanımı: aynı matematik içeriği + neredeyse aynı metin)."""
    return tuple(sorted(norm(m) for m in re.findall(r"\$([^$]+)\$", t))) + sayilar(re.sub(r"\$[^$]*\$", " ", t))


def ozet(t: str) -> str:
    return hashlib.sha1(norm(t).encode("utf-8")).hexdigest()[:20]


def iskelet(t: str) -> str:
    """Sayılar ve tek harfli değişkenler maskelenmiş kök (şablonlar arası kalıp benzerliği için)."""
    t = tr_kucuk(t)
    t = re.sub(r"\d+([.,{}]+\d+)?", "#", t)
    t = re.sub(r"(?<![a-zçğıöşü])[a-zçğıöşü](?![a-zçğıöşü])", "@", t)
    return re.sub(r"\s+", " ", t).strip()


# ------------------------------------------------------------------ kök ifadesi varyasyonu
# Son soru cümlesinin kalıbını anlamı değiştirmeden yeniden ifade eder. form 0 = özgün ifade.
_KOK_KURALLARI = [
    (r" işleminin sonucu kaçtır\?$", [" işleminin sonucu kaç olur?", " işlemi hangi sayıya eşittir?"]),
    (r" ifadesinin değeri kaçtır\?$", [" ifadesinin değeri kaç olur?", " ifadesi hangi değere eşittir?"]),
    (r" toplamı kaçtır\?$", [" toplamı kaç olur?", " toplamı hangi sayıya eşittir?"]),
    (r" aşağıdakilerden hangisidir\?$", [" seçeneklerden hangisidir?", " aşağıdaki seçeneklerin hangisinde doğru verilmiştir?"]),
    (r" kaç farklı şekilde ([^?]+)\?$", None),   # sayma soruları özgün kalır
    (r" kaçtır\?$", [" kaç olur?", " kaç bulunur?"]),
]
_GORE = [(r" olduğuna göre", [" verildiğine göre", " olduğu bilindiğine göre"])]


def kok_cevir(soru: str, form: int) -> tuple[str, bool]:
    """(yeni kök, değişti mi). Yalnızca son cümlenin soru kalıbı ve 'olduğuna göre' bağlacı değişir."""
    if form == 0:
        return soru, False
    yeni = soru
    for desen, alt in _KOK_KURALLARI:
        if re.search(desen, yeni):
            if alt:
                yeni = re.sub(desen, alt[(form - 1) % len(alt)], yeni, count=1)
            break
    for desen, alt in _GORE:
        if form == 2 and re.search(desen, yeni):
            yeni = re.sub(desen, alt[0], yeni, count=1)
    return yeni, yeni != soru


_CERCEVE = ["", "", "", "Matematik ödevimde şu soru var:\n\n", "Deneme sınavında bu soru çıktı, çözebilir misin?\n\n",
            "Öğretmenimiz derste bu soruyu sordu:\n\n", "Çalışırken bu soruda takıldım:\n\n",
            "Konuyu pekiştirmek için şu soruyu çözer misin?\n\n", "Bu soruyu adım adım çözer misin?\n\n",
            "Soru:\n", "Şu soruda nereden başlayacağımı bilemedim:\n\n"]


def istek_cercevesi(r: random.Random) -> str:
    return r.choice(_CERCEVE)


# ------------------------------------------------------------------ önce akıl yürütme yanıtı
_KONTROL = [
    "Bulunan sonuç seçeneklerle karşılaştırıldığında yalnızca {h} şıkkıyla örtüşür.",
    "Sonuç işlem ve işaret yönünden yeniden gözden geçirildi; seçeneklerden yalnızca {h} şıkkı bu değere eşittir.",
    "Elde edilen değer {h} şıkkındaki ifadeyle aynıdır; diğer şıklar bu sonuca eşit değildir.",
    "Adımlar tersten izlendiğinde aynı sonuca ulaşılır; bu sonuç {h} şıkkında verilmiştir.",
]
_DIKKAT = ["**Dikkat:** ", "**Sık yapılan hata:** ", "**Uyarı:** "]


def istenen_cumlesi(soru: str) -> str:
    """Kökteki son soru cümlesini 'İstenen' adımı için çıkarır (matematik bölümlerinin içinde bölmez)."""
    satirlar = [x.strip() for x in soru.replace("**", "").split("\n") if x.strip()]
    soru_sat = [x for x in satirlar if x.endswith("?")]
    if len(satirlar) > 1 and soru_sat:          # öncüllü / sıralamalı kökler: soru cümlesi kendi satırındadır
        soru = soru_sat[-1]
    duz = re.sub(r"\s+", " ", soru.replace("**", "")).strip()
    parcalar_m = re.findall(r"\$[^$]*\$", duz)
    maskeli = re.sub(r"\$[^$]*\$", "\x00", duz)
    parcalar, _bas = [], 0
    for _m in re.finditer(r"(?<=[.:?])\s+(?=[\"“]?[A-ZÇĞİÖŞÜ\x00]|[\"“]\d)", maskeli):
        _onceki = maskeli[:_m.start()].split()[-1] if maskeli[:_m.start()].split() else ""
        if re.fullmatch(r"[\"“(]?(?:[IVX]{1,4}|[A-ZÇĞİÖŞÜ]|Hz|Dr|St|Prof|Doç|vb|vs|M\.Ö|M\.S)\.", _onceki):
            continue      # IV. Murat, Hz. Muhammed, T. S. Eliot: kısaltma noktasında bölünmez
        parcalar.append(maskeli[_bas:_m.start()]); _bas = _m.end()
    parcalar.append(maskeli[_bas:])
    if not parcalar:
        parcalar = [maskeli]
    soru_i = [i for i, p in enumerate(parcalar) if p.rstrip().endswith("?")]     # öncüller soru cümlesinden sonra gelse de soru cümlesi alınır
    j = soru_i[-1] if soru_i else len(parcalar) - 1
    son = parcalar[j]
    onceki = "".join(parcalar[:j]).count("\x00")
    it = iter(parcalar_m[onceki:])
    return re.sub("\x00", lambda _: next(it), son)


def cevap_metni(s, secenekler, dogru_i: int, *, gorsel: bool, sayfa: bool, kural: str, hata: str,
                r: random.Random) -> str:
    """Önce akıl yürütme; son iki satır uygulamanın istediği biçimde: 'Sonuç: …' + 'Doğru cevap: X'.
    'Kullanılacak bilgi' ve uyarı notu yalnızca çözümle güçlü biçimde eşleşen bir bilgi varsa eklenir (kural boşsa eklenmez);
    kalıp 'Kontrol' cümlesi kullanılmaz (sahte doğrulama alışkanlığı öğretmemek için)."""
    parcalar = []
    if sayfa:
        parcalar.append("**Fotoğraftaki soru:** " + re.sub(r"\s+", " ", s.soru.replace("**", "")).strip())
    if gorsel and s.verilenler:
        parcalar.append("**Verilenler:** " + s.verilenler)
    adimlar = [f"**İstenen:** {istenen_cumlesi(s.soru)}"]
    if kural:
        adimlar.append(f"**Kullanılacak bilgi:** {kural}")
    adimlar += list(s.cozum)
    parcalar.append("\n".join(f"{i + 1}. {a}" for i, a in enumerate(adimlar)))
    if kural and hata and r.random() < 0.4:
        parcalar.append(r.choice(_DIKKAT) + hata)
    sonuc = s.sonuc or secenekler[dogru_i]
    if "\\" in sonuc and "$" not in sonuc:
        bas, _, son = sonuc.partition(" ")
        sonuc = f"${bas}$" + (" " + son if son else "")
    parcalar.append(f"Sonuç: {sonuc}\nDoğru cevap: {HARFLER[dogru_i]}")
    return "\n\n".join(parcalar)


def sistem_istemi(r: random.Random, sokratik: bool = False) -> str:
    return C.sistem_istemi(r, sokratik=sokratik)


def tr_buyuk_ilk(t: str) -> str:
    if not t:
        return t
    ilk = {"i": "İ", "ı": "I"}.get(t[0], t[0].upper())
    return ilk + t[1:]


def ilerleme(mesaj: str):
    """Gece kontrolü için ilerleme günlüğüne zaman damgalı kısa durum satırı ekler."""
    import datetime as dt
    RAPOR.mkdir(parents=True, exist_ok=True)
    zaman = dt.datetime.now().strftime("%d.%m.%Y %H:%M")
    with open(RAPOR / "ILERLEME.md", "a", encoding="utf-8") as f:
        f.write(f"- [{zaman}] {mesaj}\n")
    try:
        print("[İLERLEME]", mesaj)
    except UnicodeEncodeError:      # Windows konsolu (cp1254) bazı karakterleri yazamaz; günlük dosyası UTF-8'dir
        print("[ILERLEME]", mesaj.encode("ascii", "replace").decode())


def sayilar(t: str) -> tuple:
    """Metindeki sayısal içerik (yakın tekrar tanımı: aynı sayılar + neredeyse aynı metin)."""
    return tuple(sorted(re.findall(r"\d+", t)))


def ngram(t: str, n: int = 5) -> set:
    t = norm(t)
    return {t[i:i + n] for i in range(max(1, len(t) - n + 1))}


_TEMIZ = [
    # Kurallar yalnızca gereksiz yazımı siler; alt/üst sınır, indis ve işlem önceliği taşıyan yazımlara dokunmaz.
    (re.compile(r"(?<![\d.,}\\a-zA-Z_^])1([a-z])(?![a-zA-Z{\d])"), r"\1"),                # 1x → x ; a_1a_2 ve $1a5b$ (basamaklı sayı) korunur
    (re.compile(r"(?<=[^\d{_^])-1([a-z])(?![a-zA-Z{])"), r"-\1"),                          # -1x → -x
    (re.compile(r"(?<=[a-zA-Z)])(?<!_[a-zA-Z])\^\{1\}"), ""),                                # x^{1} → x ; 2^{1} ve \int_{0}^{1} korunur
    (re.compile(r"(?<=[a-zA-Z)}])\s*\+\s*0(?!\s*(?:[\d,.{^!(a-zA-Z]|\\(?:cdot|times|div|frac|sqrt)))"), ""),   # x + 0 → x
    (re.compile(r"(?<=[a-zA-Z)}])\s*-\s*0(?!\s*(?:[\d,.{^!(a-zA-Z]|\\(?:cdot|times|div|frac|sqrt)))"), ""),    # 2x - 0 → 2x
    (re.compile(r"-\s*-\s*(?=\d+(?![\d^]))"), "+ "),                                                 # x - -1 → x + 1
    (re.compile(r"\+\s*-\s*(?=\d+(?![\d^]))"), "- "),                                               # x + -1 → x - 1
    (re.compile(r"(\\cdot|\\times)\s*-\s*(\d+(?:\{,\}\d+)?|\\frac\{\d+\}\{\d+\})(?![\d^])"), r"\1 (-\2)"),   # 2·-3 → 2·(-3)
    (re.compile(r"\{\+(?=[^}])"), "{"),                                                    # {+3} → {3}; sağdan limit ^{+} korunur
    (re.compile(r"(?<![\d.,}_^])1\s*(?=\\(?:sqrt|sin|cos|tan|cot|ln|log)(?![a-z]))"), ""),                                 # 1√3 → √3
]


def latex_temizle(t: str) -> str:
    """Yalnızca $...$ bölümlerinde gereksiz '1x', '+ 0', '- -1', '^{1}' yazımlarını düzeltir."""
    def duzelt(m):
        ic = m.group(1)
        orbital = re.search(r"[2-7][spdf](?:\^|,|\s|$)", ic) is not None     # 1s^2 2s^2 … : orbital gösterimi, 1s'deki 1 silinmez
        for i_, (desen, yeni) in enumerate(_TEMIZ):
            if i_ == 0 and orbital:
                ic = re.sub(r"(?<![\d.,}\\a-zA-Z_^])1([a-ceg-oq-rt-z])(?![a-zA-Z{\d])", r"\1", ic)
                continue
            ic = desen.sub(yeni, ic)
        return "$" + ic + "$"
    return sayi_eki_duzelt(re.sub(r"\$([^$]+)\$", duzelt, t.replace("i\u0307", "i")))


# ------------------------------------------------------------------ sayılardan sonra gelen eklerin ünlü uyumu
_BIRLER = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
_ONLAR = {1: "on", 2: "yirmi", 3: "otuz", 4: "kırk", 5: "elli", 6: "altmış", 7: "yetmiş", 8: "seksen", 9: "doksan"}
_UNLU = "aeıioöuü"
_SERT = set("çfhkpsşt")


def sayi_okunus_son(n: int) -> str:
    """Bir tam sayının okunuşundaki son sözcük (ek uyumu için)."""
    n = abs(n)
    if n == 0:
        return "sıfır"
    if n % 10:
        return _BIRLER[n % 10]
    if n % 100:
        return _ONLAR[(n % 100) // 10]
    if n % 1000:
        return "yüz"
    if n % 10 ** 6:
        return "bin"
    if n % 10 ** 9:
        return "milyon"
    return "milyar"


def _dar(v):
    return {"a": "ı", "ı": "ı", "e": "i", "i": "i", "o": "u", "u": "u", "ö": "ü", "ü": "ü"}[v]


def _genis(v):
    return "a" if v in "aıou" else "e"


def ek_uyumla(sozcuk: str, ek: str) -> str | None:
    """Sözcüğe göre eki ünlü ve ünsüz uyumuyla yeniden kurar; ek tanınmazsa None."""
    son_unlu = [c for c in sozcuk if c in _UNLU][-1]
    unlu_son = sozcuk[-1] in _UNLU
    sert = sozcuk[-1] in _SERT
    D = "t" if sert else "d"
    I, A = _dar(son_unlu), _genis(son_unlu)
    if re.fullmatch(r"[dt][ıiuü]r", ek):
        return D + I + "r"
    if re.fullmatch(r"[dt][ae]", ek):
        return D + A
    if re.fullmatch(r"[dt][ae]n", ek):
        return D + A + "n"
    if re.fullmatch(r"y?[ae]", ek):
        return ("y" if unlu_son else "") + A
    if re.fullmatch(r"y?[ıiuü]", ek):
        return ("y" if unlu_son else "") + I
    if re.fullmatch(r"s[ıiuü]", ek):          # iyelik (yüzde 12'si / 5'i)
        return ("s" if unlu_son else "") + I
    if re.fullmatch(r"n?[ıiuü]n", ek):
        return ("n" if unlu_son else "") + I + "n"
    m = re.fullmatch(r"s?[ıiuü]n([ıiuü]n?|[ae]|[dt][ae]n?)", ek)      # iyelik + durum: 95'ini, 10'unda, 2'sinin
    if m:
        iy, son = ("s" if unlu_son else "") + I, m.group(1)
        if son[0] in "ıiuü":
            return iy + "n" + _dar(I) + ("n" if len(son) == 2 else "")
        if son in ("a", "e"):
            return iy + "n" + _genis(I)
        return iy + "nd" + _genis(I) + ("n" if son.endswith("n") else "")
    if re.fullmatch(r"l[ıiuü]k", ek):
        return "l" + I + "k"
    if re.fullmatch(r"l[ae]r", ek):
        return "l" + A + "r"
    return None


_EK_DESEN = re.compile(r"((?:[Yy]üzde |%)?)(\d+(?:[,.]\d+)?)((?:\^\\circ|°)?)(\$?)'([a-zçğıöşü]+)")


def sayi_eki_duzelt(t: str) -> str:
    """'9'dir' → '9'dur', '5'si' → '5'i', '30°'lık' → '30°'lik' (okunuşa göre)."""
    def duzelt(m):
        yuzde, sayi, derece, dolar, ek = m.groups()
        sozcuk = "derece" if derece else sayi_okunus_son(int(re.split(r"[,.]", sayi)[-1]))
        if yuzde and re.fullmatch(r"[ıiuü]", ek) and sozcuk[-1] in _UNLU:
            ek = "si"                    # "yüzde 50'ı kız" → iyelik: "yüzde 50'si kız" (belirtme değil)
        yeni = ek_uyumla(sozcuk, ek)
        return m.group(0) if yeni is None else f"{yuzde}{sayi}{derece}{dolar}'{yeni}"
    return _EK_DESEN.sub(duzelt, t)
