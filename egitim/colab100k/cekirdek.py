"""KampüsAI 100K veri seti — ortak çekirdek.

Kayıt şeması, uygulamayla birebir aynı sistem istemi, şık üretimi ve A–E dengesi,
sayı biçimlendirme ve kayıt doğrulama burada. Şablon dosyaları (sablonlar/*.py) yalnızca
soru üretir; biçim ve denetim her zaman bu dosyadan geçer.
"""
from __future__ import annotations

import datetime as _dt
import hashlib
import math
import random
import re
import unicodedata
from dataclasses import dataclass, field
from fractions import Fraction
from pathlib import Path
from typing import Any, Callable

KOK = Path(__file__).resolve().parent
VERI = KOK.parent / "veri" / "colab-100k"
HARFLER = "ABCDE"

# --------------------------------------------------------------------------------------------
# Sistem istemi — js/ai/pipeline.js systemPrompt() (TR) ile birebir aynı metin.
# Uygulama tarihi her istekte "13 Aralık 2026 Pazar" biçiminde ekler; burada rastgele tarih.
# Çevrimiçiyken web.js INSTRUCTION_TR eklenir (varsayılan açık); çevrimdışıyken eklenmez.
# --------------------------------------------------------------------------------------------
_AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
_GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]

SISTEM_KURALLAR = "\n".join([
    "Kurallar:",
    "- Öğrenci hangi dilde yazıyorsa o dilde yanıt ver (varsayılan Türkçe). Basit sorularda kısa ve doğrudan yanıtla; ayrıntı istenmedikçe gereksiz giriş ve tekrar ekleme. Kişisel kayıtlar verilmediyse öğrenciye ait net/program/not bilgisi uydurma.",
    "- Soruları adım adım ve anlaşılır çöz; soruda istenen her şeyi eksiksiz yanıtla (ör. kökler isteniyorsa kökleri tek tek bul). Bir sonucu olan çoktan seçmeli sorularda son iki satırı \"Sonuç: [istenen değer veya ifade]\" ve \"Doğru cevap: X\" biçiminde yaz. Sonucu seçeneklerle karşılaştır.",
    "- Matematiksel ifadeleri LaTeX ile yaz: satır içinde $...$, ayrı satırda $$...$$.",
    "- Markdown kullan (kalın, liste, gerektiğinde tablo). Gereksiz uzatma. Eksik bilgi veya kaynak uydurma; belirsizliği belirt. Sayısal sonucu işlem, işaret ve birim yönünden kontrol et. Hazır örnek programı öğrencinin kişisel planı olarak sunma.",
    "- \"ÖĞRENCİ VERİLERİ\" bölümü verilirse öğrencinin kişisel sorularında (netleri, programı, notları) bu verileri kullan; sayıları aynen aktar, veride olmayan bilgiyi uydurma, yoksa olmadığını söyle.",
    "- \"FOTOĞRAFTAN OKUNAN\" metin verilirse bu bir görme modelinin okumasıdır; anlamsız ya da eksik görünen yer varsa bunu belirt.",
    "- Fotoğraftan çözerken önce verilen değerleri kısaca yaz. Bulanık veya eksik sayı, katsayı ya da şık uydurma. Statik sürtünmenin büyüklüğünü denge koşulundan bul; μsN yalnızca üst sınırdır. Konu örneğinde sonuç ve birimleri kontrol et. İşlemlerde binlik ayırıcı kullanma.",
])
WEB_TALIMATI = ("İnternet araması: Güncel bilgi (tarih, sınav takvimi, haber), ders müfredatı dışında kalan ya da emin "
                "olmadığın bir bilgi gerekiyorsa web_ara aracını kullan ve yanıtını bulunan sonuçlara dayandır; kullandığın "
                "sonucu cümlenin sonunda [W1] gibi etiketle. Ders konularını, soru çözümünü ve sohbeti kendi bilginle "
                "yanıtla, arama yapma.")
SOKRATIK = "\n".join([
    "SOKRATİK MOD AÇIK (öğretmen modu). Bu mod yukarıdaki \"adım adım çöz\" kuralından önce gelir:",
    "- Sorunun cevabını ya da tam çözümünü hemen VERME. Amacın öğrencinin çözümü kendisinin bulması.",
    "- İlk yanıtta: soruyu kısaca anlamlandır, öğrencinin nereden başlayabileceğini düşündüren TEK bir yönlendirici soru sor ya da ilk adım için TEK bir küçük ipucu ver.",
    "- Öğrenci bir adım yazınca: doğruysa kısaca takdir et ve bir sonraki adıma yönelt; yanlışsa hatayı doğrudan söyleme, fark etmesini sağlayacak bir soru sor.",
    "- Her mesajda yalnızca bir ipucu ya da bir soru; en fazla 4-5 cümle. Gerekirse formülü hatırlat ama yerine koyma.",
    "- Öğrenci \"ipucu ver\" derse bir sonraki küçük ipucunu ver. \"Çözümü göster\" derse ya da üç ipucuna rağmen ilerleyemiyorsa tam çözümü adım adım ver, doğru şıkkı yaz ve sonunda kendini sınaması için benzer kısa bir soru öner.",
    "- Öğrencinin kişisel verileriyle ilgili sorular (netlerim, programım) ve sohbet için bu yöntemi kullanma; normal yanıt ver.",
])


def tarih_tr(d: _dt.date) -> str:
    return f"{d.day} {_AYLAR[d.month - 1]} {d.year} {_GUNLER[d.weekday()]}"


def sistem_istemi(r: random.Random | None = None, *, tarih: _dt.date | None = None, web: bool | None = None,
                  sokratik: bool = False) -> str:
    r = r or random.Random(0)
    if tarih is None:
        tarih = _dt.date(2026, 1, 1) + _dt.timedelta(days=r.randrange(0, 730))
    if web is None:
        web = r.random() < 0.6
    metin = ("Sen \"KampüsAI\"sın: lise öğrencilerine ve YKS'ye (TYT-AYT) hazırlananlara yardım eden sabırlı bir "
             "yapay zeka öğretmensin. Bugün: " + tarih_tr(tarih) + ".\n" + SISTEM_KURALLAR)
    if sokratik:
        metin += "\n\n" + SOKRATIK
    if web:
        metin += "\n\n" + WEB_TALIMATI
    return metin


# --------------------------------------------------------------------------------------------
# Sayı biçimlendirme (Türkçe ondalık virgül, LaTeX uyumlu)
# --------------------------------------------------------------------------------------------
def sayi(x: Any, ondalik: int = 2) -> str:
    """Sayıyı LaTeX içinde kullanılacak biçimde yazar: 2{,}5 ; -3 ; \\frac{3}{4}."""
    if isinstance(x, Fraction):
        if x.denominator == 1:
            return str(x.numerator)
        isaret = "-" if x < 0 else ""
        return f"{isaret}\\frac{{{abs(x.numerator)}}}{{{x.denominator}}}"
    if isinstance(x, bool):
        return str(x)
    if isinstance(x, int):
        return str(x)
    if isinstance(x, float):
        if abs(x - round(x)) < 1e-9:
            return str(int(round(x)))
        s = f"{x:.{ondalik}f}".rstrip("0").rstrip(".")
        return s.replace(".", "{,}")
    return str(x)


def duz_sayi(x: Any, ondalik: int = 2) -> str:
    """LaTeX dışı metin için: 2,5"""
    return sayi(x, ondalik).replace("{,}", ",")


def m(ifade: str) -> str:
    return f"${ifade}$"


def kesir(a: int, b: int) -> Fraction:
    return Fraction(a, b)


# --------------------------------------------------------------------------------------------
# Soru nesnesi
# --------------------------------------------------------------------------------------------
@dataclass
class Soru:
    soru: str                         # soru kökü (Markdown + LaTeX)
    dogru: Any                        # doğru cevap değeri (sayı/Fraction/metin)
    celdirici: list = field(default_factory=list)   # tipik hata sonuçları
    cozum: list = field(default_factory=list)       # adım metinleri
    sonuc: str = ""                   # "Sonuç:" satırındaki metin
    bicim: Callable[[Any], str] | None = None       # şık metni üretici (varsayılan m(sayi(x)))
    sirali: bool = True               # sayısal şıklar küçükten büyüğe dizilsin mi
    secenekler: list | None = None    # hazır şıklar (doğru dahil) — sözel/ifade soruları için
    sekil: tuple | None = None        # (cizim_fonksiyonu_adi, kwargs) — gorsel.py
    verilenler: str = ""              # görselden okunan değerlerin kısa özeti
    zorluk: int = 2
    pozitif: bool = False             # şıklar pozitif olmak zorunda mı
    tamsayi: bool = True              # ofset çeldiriciler tamsayı mı
    adim: float | None = None         # ofset aralığı
    ipucu: str = ""                   # sokratik mod için ilk ipucu
    aralik: tuple | None = None
    ince_adim: bool = False           # alt tarafta ara değerli (kesirli) çeldirici kullanılabilir       # sıralı şıklar için izin verilen [alt, üst] aralığı (ör. olasılık için (0, 1))


def _bicimle(s: Soru, x: Any) -> str:
    if s.bicim:
        return s.bicim(x)
    return m(sayi(x))


def _sayisal_mi(x: Any) -> bool:
    return isinstance(x, (int, float, Fraction)) and not isinstance(x, bool)


def secenek_uret(s: Soru, hedef: int, r: random.Random) -> tuple[list[str], int]:
    """5 şık üretir; doğru şık mümkünse `hedef` konumuna (0-4) gelir. (şıklar, doğru_index) döner."""
    def _tam(x):
        return int(x) if isinstance(x, Fraction) and x.denominator == 1 else x
    s.dogru = _tam(s.dogru)
    s.celdirici = [_tam(c) for c in s.celdirici]
    dogru_metin = _bicimle(s, s.dogru)
    if s.secenekler is not None:
        digerleri = [x for x in s.secenekler if _norm(_bicimle(s, x)) != _norm(dogru_metin)]
        digerleri = list(dict.fromkeys(digerleri))
        if len(digerleri) < 4:
            raise ValueError("hazır şık sayısı yetersiz")
        r.shuffle(digerleri)
        secilen = [_bicimle(s, x) for x in digerleri[:4]]
        secilen.insert(hedef, dogru_metin)
        return secilen, hedef
    if not (_sayisal_mi(s.dogru) and s.sirali):
        adaylar = []
        for c in s.celdirici:
            t = _bicimle(s, c)
            if _norm(t) != _norm(dogru_metin) and _norm(t) not in {_norm(a) for a in adaylar}:
                adaylar.append(t)
        if len(adaylar) < 4:
            raise ValueError("çeldirici yetersiz")
        r.shuffle(adaylar)
        secilen = adaylar[:4]
        secilen.insert(hedef, dogru_metin)
        return secilen, hedef
    # Sayısal, sıralı şıklar: doğru cevap sıralamada hedef konuma düşecek şekilde çeldirici seç
    d = s.dogru
    dv = float(d)
    adim = s.adim
    tam = s.tamsayi and not isinstance(d, Fraction) and float(d) == int(float(d))
    if adim is None:
        if isinstance(d, Fraction):
            adim = Fraction(1, d.denominator) if d.denominator > 1 else Fraction(1)
        elif tam:
            b = abs(dv) * 0.08
            adim = next((x for x in (1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000)
                         if x >= b), 10000)
        else:
            b = abs(dv) * 0.12 or 1
            adim = next((x for x in (0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100) if x >= b), 100)
    havuz = []
    gorulen = {_norm(dogru_metin)}
    negatif_izin = (not s.pozitif) and (dv < 0 or any(_sayisal_mi(c) and float(c) < 0 for c in s.celdirici))

    def uygun(c):
        if s.pozitif and float(c) <= 0:
            return False
        if s.aralik and not (s.aralik[0] <= float(c) <= s.aralik[1]):
            return False
        if not negatif_izin and float(c) < 0:
            return False
        return True
    for c in s.celdirici:
        if not _sayisal_mi(c):
            continue
        if not uygun(c):
            continue
        t = _bicimle(s, c)
        if _norm(t) in gorulen:
            continue
        gorulen.add(_norm(t))
        havuz.append(c)
    alt = sorted([c for c in havuz if float(c) < dv], key=lambda c: -float(c))
    ust = sorted([c for c in havuz if float(c) > dv], key=lambda c: float(c))
    # ofset adayları
    def ofset(k):
        if isinstance(d, Fraction):
            return d + Fraction(adim) * k
        v = dv + adim * k
        if tam:
            return int(round(v))
        return round(v, 4)
    k = 1
    alt_o, ust_o = [], []
    while (len(alt_o) < 8 or len(ust_o) < 8) and k < 60:
        for yon, liste in ((-1, alt_o), (1, ust_o)):
            c = ofset(yon * k)
            if not uygun(c) or (dv > 0 and float(c) <= 0):
                continue
            t = _bicimle(s, c)
            if _norm(t) in gorulen:
                continue
            gorulen.add(_norm(t))
            liste.append(c)
        k += 1
    alt_hepsi = alt + alt_o
    ust_hepsi = ust + ust_o
    if s.ince_adim and len(alt_hepsi) < hedef and dv > 0:
        # küçük pozitif cevaplarda alt tarafa ara değerli çeldirici ekle (şık dengesini korumak için)
        for kesir_ in (Fraction(1, 2), Fraction(1, 4), Fraction(3, 4), Fraction(1, 5), Fraction(2, 5), Fraction(3, 5), Fraction(4, 5), Fraction(1, 10)):
            c = Fraction(d) * kesir_ if not isinstance(d, float) else round(dv * float(kesir_), 4)
            t = _bicimle(s, c)
            if float(c) > 0 and _norm(t) not in gorulen and c not in alt_hepsi:
                gorulen.add(_norm(t))
                alt_hepsi.append(c)
        alt_hepsi.sort(key=lambda c: -float(c))
    uygun = [i for i in range(5) if len(alt_hepsi) >= i and len(ust_hepsi) >= 4 - i]
    if not uygun:
        raise ValueError("sıralı şık üretilemedi")
    if hedef not in uygun:
        hedef = min(uygun, key=lambda i: abs(i - hedef))
    secilen = alt_hepsi[:hedef] + [d] + ust_hepsi[:4 - hedef]
    secilen.sort(key=float)
    metinler = [_bicimle(s, c) for c in secilen]
    return metinler, secilen.index(d)


def _norm(t: str) -> str:
    t = unicodedata.normalize("NFKC", str(t)).lower()
    return re.sub(r"[\s${}\\]", "", t)


# --------------------------------------------------------------------------------------------
# Kullanıcı isteği ve asistan cevabı
# --------------------------------------------------------------------------------------------
_ISTEK_ONEK = ["", "", "", "", "Bu soruyu çözer misin?\n\n", "Şu soruyu adım adım çözer misin?\n\n",
               "Bu soruda takıldım, çözümü gösterir misin?\n\n", "Soru:\n", "Çözemedim, yardım eder misin?\n\n"]
_FOTO_ISTEK = ["Fotoğraftaki soruyu çöz.", "Fotoğraftaki soruyu çöz.", "Bu soruyu çözer misin?",
               "Fotoğraftaki soruyu adım adım çözer misin?", "Şu soruyu çözemedim, yardım eder misin?",
               "Bu sorunun cevabı ne?"]
_SEKIL_ISTEK = ["", "", "Görseldeki şekle göre çöz:\n\n", "Şekle bakarak çözer misin?\n\n"]


def secenek_metni(secenekler: list[str]) -> str:
    return "\n".join(f"{HARFLER[i]}) {t}" for i, t in enumerate(secenekler))


def cevap_metni(s: Soru, secenekler: list[str], dogru_i: int, gorsel: bool, sayfa: bool = False) -> str:
    parcalar = []
    if sayfa:
        kok = re.sub(r"\s+", " ", s.soru.replace("**", "")).strip()
        parcalar.append("**Fotoğraftaki soru:** " + kok)
    if gorsel and s.verilenler:
        parcalar.append("**Verilenler:** " + s.verilenler)
    if s.cozum:
        if len(s.cozum) == 1:
            parcalar.append(s.cozum[0])
        else:
            parcalar.append("\n".join(f"{i + 1}. {adim}" for i, adim in enumerate(s.cozum)))
    sonuc = s.sonuc or secenekler[dogru_i]
    if "\\" in sonuc and "$" not in sonuc:
        bas, _, son = sonuc.partition(" ")
        sonuc = f"${bas}$" + (" " + son if son else "")
    parcalar.append(f"Sonuç: {sonuc}\nDoğru cevap: {HARFLER[dogru_i]}")
    return "\n\n".join(parcalar)


def sokratik_cevap(s: Soru) -> str:
    ipucu = s.ipucu or (s.cozum[0] if s.cozum else "")
    ipucu = re.sub(r"\s+", " ", ipucu).strip()
    return ("Güzel bir soru; birlikte çözelim. " + ("İlk adım için küçük bir ipucu: " + ipucu if ipucu else "") +
            "\n\nBu adımı uygulayınca ne buluyorsun? Sonucunu yaz, birlikte devam edelim.")


# --------------------------------------------------------------------------------------------
# Doğrulama
# --------------------------------------------------------------------------------------------
_SON_IKI = re.compile(r"\nSonuç: .+\nDoğru cevap: ([A-E])$")


def kaydi_dogrula(k: dict) -> list[str]:
    hatalar = []
    for alan in ("id", "ders", "sablon_id", "kazanim_kodu", "tur", "cevap", "messages", "ayrim"):
        if alan not in k:
            hatalar.append(f"eksik alan: {alan}")
    if hatalar:
        return hatalar
    msg = k["messages"]
    if [x["role"] for x in msg] != ["system", "user", "assistant"]:
        hatalar.append("rol sırası")
    kullanici = msg[1]["content"]
    gorseller = [p for p in kullanici if p["type"] == "image"]
    if k["tur"] == "gorsel" and len(gorseller) != 1:
        hatalar.append("görsel soruda görsel yok")
    if k["tur"] == "metin" and gorseller:
        hatalar.append("metin soruda görsel var")
    for g in gorseller:
        if not (VERI / g["image"]).exists():
            hatalar.append("görsel dosyası yok: " + g["image"])
    cevap = msg[2]["content"][0]["text"]
    if k.get("mod") == "sokratik":
        if "Doğru cevap:" in cevap:
            hatalar.append("sokratik cevapta şık var")
    else:
        mm = _SON_IKI.search(cevap)
        if not mm:
            hatalar.append("son iki satır biçimi")
        elif mm.group(1) != k["cevap"]:
            hatalar.append("cevap harfi uyuşmuyor")
    if k.get("secenekler"):
        if len(k["secenekler"]) != 5 or len({_norm(x) for x in k["secenekler"]}) != 5:
            hatalar.append("şıklar benzersiz değil")
    if cevap.count("$") % 2:
        hatalar.append("tek sayıda $ (LaTeX)")
    return hatalar


def anahtar(s: "Soru", secenekler: list[str]) -> str:
    """Varyasyon benzersizlik anahtarı: kök + şekil (+ sözel/ifade sorularında şıklar)."""
    ek = ""
    if s.secenekler is not None or not (_sayisal_mi(s.dogru) and s.sirali):
        ek = "|".join(sorted(_norm(x) for x in secenekler))
    return ozet(s.soru + repr(s.sekil) + ek)


def ozet(metin: str) -> str:
    return hashlib.sha1(_norm(metin).encode("utf-8")).hexdigest()[:16]


def ngram(metin: str, n: int = 5) -> set:
    t = _norm(metin)
    return {t[i:i + n] for i in range(max(1, len(t) - n + 1))}


def benzerlik(a: set, b: set) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def harf_dagilimi(n: int, r: random.Random) -> list[int]:
    """n öğe için A–E'yi eşit dağıtan karışık hedef listesi."""
    liste = [i % 5 for i in range(n)]
    r.shuffle(liste)
    return liste
