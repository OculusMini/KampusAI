"""Öz-damıtma çözümleri için dil ve terim kapısı (2. kalite turunun bulguları).

Reddedilenler: Türkçede olmayan sözcük ('ilelekle', 'hesapleyelim'), derste yanlış kullanılan sözcük ('sayıları çalalım',
'entegre edelim'), uydurma/yanlış teorem adı ('Halanın Teoremi'), kararsızlık ve yarım düzeltme, bilinen yöntem karışıklıkları.
Biçimbilim çözümlemesi: zeyrek (Zemberek'in Python sürümü, çevrimdışı). Dağarcık: sozluk.py → sema/sozluk.json.
"""
from __future__ import annotations

import logging
import re
import threading

import ortak120k as O
import sozluk as S

_KILIT = threading.Lock()
_ONBELLEK: dict[str, bool] = {}
_COZ = None

# çözümleyicinin tanımadığı ama doğru olan ders terimleri
IZIN = re.compile(
    r"(tiroid\w*|glukan\w*|"
    r"vieta|legendre|fermat|lagrange|apollonius|modulo|modülo|euler|bayes|heron|pisagor|öklid|newton|leibniz|cramer|"
    r"arcsin|arccos|arctan|"
    r"diskriminant(ı|ın|ını|ının|ına|ıdır|ta|tan|tır)?|binom(u|un|unu|unun|da|dan)?|faktöriyel(i|in|ini|inin|e|de|den|dir|idir|ler|leri|lerin|lerini|li)?|"
    r"medyan(ı|ın|ını|ının|a|dır|ıdır|ımız|ımızdır)?|blo[ğk]\w*|katet(i|in|ler|leri|lerin|lerden|lerdir|tir)?|kübü(n|nü|ne|dür|nün)?|"
    r"asimptot\w*|kosinüs\w*|sinüs\w*|tanjant\w*|kotanjant\w*|hipotenüs\w*|permütasyon\w*|kombinatorik|tautoloji\w*|"
    r"özkütle\w*|sığa\w*|diyoptri\w*|kondansatör\w*|joule\w*|newton\w*|pascal\w*|watt\w*|ohm\w*|kelvin\w*|celsius\w*|fahrenheit\w*|"
    r"hertz\w*|coulomb\w*|tesla\w*|kilowattsaat\w*|transformatör\w*|dinamometre\w*|ampermetre\w*|voltmetre\w*|elektroskop\w*|"
    r"hidronyum\w*|entalpi\w*|entropi\w*|izotop\w*|katalizör\w*|molalite\w*|molarite\w*|stokiyometri\w*|elektroliz\w*|titrasyon\w*|"
    r"indikatör\w*|orbital\w*|elektronegatif\w*|amfoter\w*|hibritleş\w*|kovalent\w*|polimer\w*|alkan\w*|alken\w*|alkin\w*|"
    r"logaritmik|ortosantr|trigonometrik|santimetreküp\w*|metreküp\w*|desimetreküp\w*|birimküp\w*|birimkare\w*)")

YANLIS_SOZCUK = re.compile(
    r"\b(çalalım|çalım|çalar(ız|sak)|bölünelim|paylalar\w*|paylari|olurdur|türeyelim|kesre(?=[dlt])\w*|halan\w*|bölgeci|kırılım\w*|karmaş|"
    r"karmaşma\w*|karmaşılma\w*|köşeğ\w*|formula\w*|entegr\w*|integrelen\w*|imle|imlik|imler|yansımda|trapez\w*|çelim|çelimsiz|çelmeliyiz|"
    r"keşim|keşiş\w*|keşen|saban|ileli|benzedir|kotan|dikse|kendir|çekiş\w*|iltifat\w*|fraksiyon\w*|primitif|desimal|kırıntı\w*|"
    r"sayda\w*|dizeliyoruz|kıslem|dökünelim|tekeriz|yamağın|çırasın|çatalım|terslem\w*|dönelme|kütleme|kululuk|"
    r"kombine\w*|favori|sirküler|dereke|çalışımını|vuruğu|doluş|katana|tüneğin|jemi|bodmas|pemdas|"
    r"isimleri sadeleştir\w*|isimli işlem\w*|yarıçarın\w*|dairen|kütüsü|sürey)\b")

YANLIS_AD = re.compile(
    r"ptolem|\bviyet|\bviye\b|(?<!newton-)(?<!newton )(?<!newton–)leibniz|çeşitlenmiş çarpım|en az birlik|kalıntı(lar)? teorem|"
    r"\bkalın \w*\s*teorem|rahim teorem|ruzal|\bremez|kökenel|tam olma teorem|dış açı(k|lık) teorem|içler ötelemesi|yeni binom teorem|"
    r"büyük olasılık teorem|gidenler teorem|ortogonal teorem|kalın bölüm|p[iy]+t?h[aeiy]+gor|piskagor|püthagor")

KARARSIZ = re.compile(
    r"\bdüzeltme\s*[:：]|ancak soru(da|nun)?\b[^.\n]{0,40}(istiyor|farklı|belirtilmemiş)|belirtilmemiş gibi|tam olarak belirtilmemiş|gibi görünüyor|"
    r"\bmuhtemelen\b|ihtimali var mı|veya tek bir eğri|ortalama ortalamaya|daha basit bir kontrol|\bneyse\b|\bözür|"
    r"yanlış yazılmış|cevap [a-e] (değil|olamaz)")

YONTEM = re.compile(r"son bulunan bölüm|\(saat/saat\)|kaç katı \$?\d+\$?'?\w* ?[dt][ıiuü]r\?|n elemanlı alt kümesi \(permütasyon\)")
CEYREK = re.compile(r"\\[dt]?frac\{3?\(?n\s*\+\s*1\)?\}\{4\}|\(n\s*\+\s*1\)\s*/\s*4")


def _cozumle(w: str) -> bool:
    global _COZ
    with _KILIT:
        if w not in _ONBELLEK:
            if _COZ is None:
                logging.getLogger("zeyrek").setLevel(logging.CRITICAL)
                import zeyrek
                _COZ = zeyrek.MorphAnalyzer()
            _ONBELLEK[w] = bool(_COZ._parse(w))
        return _ONBELLEK[w]


# anlamı değiştirmeyen güvenli yazım onarımları (sözcük başı eşleşir, ekler korunur)
_ONAR = [(re.compile(r"(?<!\w)" + a), b) for a, b in (
    ("permutasyon", "permütasyon"), ("Permutasyon", "Permütasyon"), ("P[iy]*y?thagoras", "Pisagor"), ("Pitagoras", "Pisagor"), ("Pitagor", "Pisagor"), ("pitagoras", "Pisagor"), ("pitagor", "Pisagor"), ("uyguluyalım", "uygulayalım"),
    ("Uyguluyalım", "Uygulayalım"), ("topluyalım", "toplayalım"), ("Topluyalım", "Toplayalım"), ("negatifdir", "negatiftir"),
    ("pozitifdir", "pozitiftir"), (r"parabolin(?!\w)", "parabolün"), (r"Parabolin(?!\w)", "Parabolün"), ("eşitleyoruz", "eşitliyoruz"),
    ("Integral", "İntegral"), ("Isabet", "İsabet"), (r"grupda(?=n?(?!\w))", "grupta"), ("grupdaki", "gruptaki"), (r"ekipde(?!\w)", "ekipte"),
    ("fotograf", "fotoğraf"), (r"sınıfda(?!\w)", "sınıfta"), ("yanlışdır", "yanlıştır"), ("eşitdir", "eşittir"), ("ikiinci", "ikinci"),
    ("hesapleyelim", "hesaplayalım"), ("stökiyometri", "stokiyometri"), ("stoikiyometri", "stokiyometri"), ("Stökiyometri", "Stokiyometri"),
    ("eksotermik", "ekzotermik"), ("Eksotermik", "Ekzotermik"), ("sulfit", "sülfit"), ("sulfat", "sülfat"), ("Sulfat", "Sülfat"), ("fluorür", "florür"),
    ("oktett", "oktet"), ("ammoniak", "amonyak"), ("Ammoniak", "Amonyak"), ("periyotun", "periyodun"), ("altaki", "alttaki"), ("Hesapleyelim", "Hesaplayalım"), ("uyguluyarak", "uygulayarak"), ("seçenekimiz", "seçeneğimiz"))]


def onar(metin: str) -> str:
    for d, y in _ONAR:
        metin = d.sub(y, metin)
    return metin


def _kok_ek(w: str, kok: set) -> bool:
    """Bilinen en az 5 harfli bir köke bilinen bir ek eklenmiş sözcük (denatürasyon+un, disakkarit+tir)."""
    _, ek = S.yukle()
    return any(w[:i] in kok and w[i:] in ek for i in range(len(w) - 1, 4, -1))


def bozuk_sozcukler(metin: str, soru: str = "") -> list[str]:
    kok, _ = S.yukle()
    metin = re.sub(r"\b[A-ZÇĞİÖŞÜ]{2,}\d*\b", " ", metin)      # ABCD, RRUU, EBOB: harf dizileri ve kısaltmalar
    izinli = set(S.sozcukler(soru))
    return [w for w in dict.fromkeys(S.sozcukler(metin))
            if w not in kok and w not in izinli and not IZIN.fullmatch(w) and not _kok_ek(w, kok) and not _cozumle(w)]


def neden(metin: str, soru: str = "") -> str | None:
    """Kapıdan geçmeyen metnin gerekçesi; geçiyorsa None."""
    for ad, d in (("yanlis_sozcuk", YANLIS_SOZCUK), ("yanlis_ad", YANLIS_AD), ("kararsiz", KARARSIZ), ("yontem", YONTEM), ("ceyrek", CEYREK)):
        m = d.search(O.tr_kucuk(metin) if ad != "ceyrek" else metin)
        if m:
            return f"{ad}:{m.group(0)}"
    b = bozuk_sozcukler(metin, soru)
    return f"bozuk_sozcuk:{b[0]}" if b else None
