"""Türkçe ses bilgisi yardımcıları (kodla hesaplanan, doğrulanabilir kurallar)."""

KALIN = set("aıouâû")
INCE = set("eiöüî")
DUZ = set("aeıiâî")
YUVARLAK = set("oöuüû")
DAR = set("ıiuü")
UNLU = KALIN | INCE
SERT = set("fstkçşhp")


def kucuk(s: str) -> str:
    return s.replace("I", "ı").replace("İ", "i").lower()


def buyuk_bas(s: str) -> str:
    if not s:
        return s
    ilk = {"i": "İ", "ı": "I"}.get(s[0], s[0].upper())
    return ilk + s[1:]


def unluler(s: str) -> list:
    """Şapkalı ünlüler (â, î, û) karşılıkları olan a, i, u olarak değerlendirilir."""
    ces = {"â": "a", "î": "i", "û": "u"}
    return [ces.get(c, c) for c in kucuk(s) if c in UNLU]


def hece_sayisi(s: str) -> int:
    """Türkçede her hecede bir ünlü bulunur."""
    return len(unluler(s))


def buyuk_uyum(sozcuk: str) -> bool:
    u = unluler(sozcuk)
    return len(u) >= 2 and (all(c in KALIN for c in u) or all(c in INCE for c in u))


def kucuk_uyum(sozcuk: str) -> bool:
    """Düz ünlüden sonra düz; yuvarlak ünlüden sonra düz-geniş (a, e) ya da dar-yuvarlak (u, ü)."""
    u = unluler(sozcuk)
    if len(u) < 2:
        return False
    for a, b in zip(u, u[1:]):
        if a in DUZ and b not in DUZ:
            return False
        if a in YUVARLAK and b not in set("aeuü"):
            return False
    return True


def son_unlu(s: str) -> str:
    u = unluler(s)
    return u[-1] if u else "e"


def ek_de(kok: str) -> str:
    """Bulunma eki -da/-de/-ta/-te (ünsüz benzeşmesi dahil)."""
    kalin = son_unlu(kok) in KALIN
    sert = kok[-1].lower() in SERT
    return kok + ("t" if sert else "d") + ("a" if kalin else "e")


def ek_ci(kok: str) -> str:
    """Yapım eki -cı/-ci/-cu/-cü/-çı/-çi/-çu/-çü."""
    sert = kok[-1].lower() in SERT
    s = son_unlu(kok)
    u = {"a": "ı", "ı": "ı", "â": "ı", "o": "u", "u": "u", "e": "i", "i": "i", "ö": "ü", "ü": "ü", "î": "i", "û": "u"}[s]
    return kok + ("ç" if sert else "c") + u
