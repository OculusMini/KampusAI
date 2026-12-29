"""Şablonlar için küçük yardımcılar: isimler, terim biçimlendirme, kontrol."""
from __future__ import annotations

import math
import random
from fractions import Fraction as F

from cekirdek import Soru, m, sayi, duz_sayi  # noqa: F401  (şablonlar buradan alır)
from kayit import Tekrar  # noqa: F401

ISIMLER = ["Ali", "Ayşe", "Mehmet", "Zeynep", "Can", "Elif", "Emre", "Selin", "Burak", "Defne", "Kerem", "Ece",
           "Mert", "Ceren", "Yusuf", "İrem", "Kaan", "Nehir", "Arda", "Duru", "Efe", "Asya", "Barış", "Ela", "Ozan",
           "Melis", "Tuna", "Derya", "Umut", "Nil", "Berk", "Sude", "Eren", "Yağmur", "Onur", "Beren"]
ESYALAR = [("kalem", "kalemi"), ("defter", "defteri"), ("kitap", "kitabı"), ("silgi", "silgiyi"),
           ("cetvel", "cetveli"), ("dosya", "dosyayı")]


def isim(r: random.Random, n: int = 1):
    s = r.sample(ISIMLER, n)
    return s[0] if n == 1 else s


def terim(k, deg: str = "x", ilk: bool = False) -> str:
    """k·deg terimini işaretiyle yazar. ilk=True ise baştaki + yazılmaz."""
    if k == 0:
        return ""
    k_ = F(k) if not isinstance(k, float) else k
    isaret = "-" if k_ < 0 else ("" if ilk else "+")
    a = abs(k_)
    if deg:
        katsayi = "" if a == 1 else sayi(a)
        govde = katsayi + deg
    else:
        govde = sayi(a)
    if ilk:
        return isaret + govde
    return f" {isaret} {govde}"


def polinom(katsayilar, deg="x") -> str:
    """[a_n, ..., a_0] → LaTeX polinom."""
    n = len(katsayilar) - 1
    parcalar = []
    for i, k in enumerate(katsayilar):
        us = n - i
        d = "" if us == 0 else (deg if us == 1 else f"{deg}^{{{us}}}")
        t = terim(k, d, ilk=not parcalar)
        if t:
            parcalar.append(t)
    return "".join(parcalar) if parcalar else "0"


def dogrusal(a, b, deg="x") -> str:
    return polinom([a, b], deg)


def isaretli(k) -> str:
    """Parantezli işaretli sayı: (-3) ya da 3"""
    return f"({sayi(k)})" if k < 0 else sayi(k)


def eb(a, b):
    return math.gcd(a, b)


def ek(a, b):
    return a * b // math.gcd(a, b)


def bolen_sayisi(n: int) -> int:
    s, d = 0, 1
    while d * d <= n:
        if n % d == 0:
            s += 1 if d * d == n else 2
        d += 1
    return s


def asal_carpanlar(n: int) -> dict:
    c, d = {}, 2
    while d * d <= n:
        while n % d == 0:
            c[d] = c.get(d, 0) + 1
            n //= d
        d += 1
    if n > 1:
        c[n] = c.get(n, 0) + 1
    return c


def asal_mi(n: int) -> bool:
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))


def carpan_yaz(c: dict) -> str:
    return " \\cdot ".join(f"{p}^{{{e}}}" if e > 1 else str(p) for p, e in sorted(c.items()))


def kok_sadelestir(n: int):
    """√n = a√b → (a, b)"""
    a, b = 1, n
    d = 2
    while d * d <= b:
        while b % (d * d) == 0:
            b //= d * d
            a *= d
        d += 1
    return a, b


def kok_yaz(a: int, b: int) -> str:
    if b == 1:
        return str(a)
    return (str(a) if a != 1 else "") + f"\\sqrt{{{b}}}"


def kontrol(kosul: bool):
    if not kosul:
        raise Tekrar()


def fr(x) -> F:
    return x if isinstance(x, F) else F(x)


def frac_metin(x) -> str:
    return m(sayi(fr(x)))


def tl(x) -> str:
    return f"{duz_sayi(x)} TL"


def kalan_sec(v, c, r):
    """Kalan sorusu için şık havuzu: 0..c-1 aralığından (c ≥ 5 olmalı)."""
    if c < 5:
        raise Tekrar()
    return dict(secenekler=[v] + r.sample([x for x in range(c) if x != v], 4), sirali=False)


HARF_CIFT = [("A", "B"), ("K", "L"), ("M", "N"), ("a", "b"), ("x", "y"), ("E", "F"), ("P", "R"), ("S", "T")]


def secenek_ifade(ifadeler):
    """İfade (metin) şıkları — sırasız."""
    return [m(i) for i in ifadeler]


_SON = {0: "ın", 1: "in", 2: "nin", 3: "ün", 4: "ün", 5: "in", 6: "nın", 7: "nin", 8: "in", 9: "un"}
_ONLAR = {10: "un", 20: "nin", 30: "un", 40: "ın", 50: "nin", 60: "ın", 70: "in", 80: "in", 90: "ın"}


def ek(n) -> str:
    """Sayının (ya da harfin) tamlayan eki: 3 → 'ün', 10 → 'un', 2 → 'nin', x → 'in', A → 'nın'."""
    if isinstance(n, str) and not n.lstrip("-").isdigit():
        return _HARF.get(n.lower()[-1:], "nin")
    n = abs(int(n))
    if n == 0:
        return "ın"
    if n % 1000000 == 0:
        return "un"
    if n % 1000 == 0:
        return "in"
    if n % 100 == 0:
        return "ün"
    if n % 10 == 0:
        return _ONLAR[n % 100]
    return _SON[n % 10]


_HARF = {"a": "nın", "k": "nın", "x": "in", "o": "nun", "u": "nun", "ı": "nın", "ö": "nün", "ü": "nün"}


def ek_e(n) -> str:
    """Yönelme eki: 3 → 'e', 2 → 'ye', 10 → 'a', 6 → 'ya'."""
    g = ek(n)
    return {"ın": "a", "in": "e", "nin": "ye", "ün": "e", "un": "a", "nın": "ya", "nun": "ya", "nün": "ye"}[g]


def kume(elemanlar) -> str:
    return r"\{" + ", ".join(map(str, elemanlar)) + r"\}"


_IYELIK_SON = {0: "ı", 1: "i", 2: "si", 3: "ü", 4: "ü", 5: "i", 6: "sı", 7: "si", 8: "i", 9: "u"}
_IYELIK_ON = {10: "u", 20: "si", 30: "u", 40: "ı", 50: "si", 60: "ı", 70: "i", 80: "i", 90: "ı"}


def ek_i(n) -> str:
    """İyelik/belirtme eki: %40'ı, %25'i, %50'si, %3'ü, %10'u, %6'sı."""
    n = abs(int(n))
    if n == 0:
        return "ı"
    if n % 1000 == 0:
        return "i"
    if n % 100 == 0:
        return "ü"
    if n % 10 == 0:
        return _IYELIK_ON[n % 100]
    return _IYELIK_SON[n % 10]


def ek_inin(n) -> str:
    """%20'sinin, %40'ının, %10'unun."""
    p = ek_i(n)
    return p + "n" + {"i": "in", "ı": "ın", "u": "un", "ü": "ün"}[p[-1]]


def ek_lik(n) -> str:
    """%40'lık, %25'lik, %10'luk, %3'lük."""
    return {"ın": "lık", "in": "lik", "nin": "lik", "ün": "lük", "un": "luk", "nın": "lık"}[ek(n)]


_UNLU = "aeıioöuüAEIİOÖUÜ"
_SERT = "çfhkpsştÇFHKPSŞT"


def ad_ek(w: str, tip: str) -> str:
    """Özel ad + ek (kesme işaretli): ad_ek('Burak','den') → "Burak'tan"; tip: in | den | e | i | le."""
    son_unlu = next((c for c in reversed(w.lower()) if c in "aeıioöuü"), "e")
    kalin = son_unlu in "aıou"
    yuvarlak = son_unlu in "ouöü"
    unlu_son = w[-1] in _UNLU
    sert = w[-1] in _SERT
    dar = ("u" if yuvarlak else "ı") if kalin else ("ü" if yuvarlak else "i")
    if tip == "in":
        g = ("n" if unlu_son else "") + dar + "n"
    elif tip == "den":
        g = ("t" if sert else "d") + ("a" if kalin else "e") + "n"
    elif tip == "e":
        g = ("y" if unlu_son else "") + ("a" if kalin else "e")
    elif tip == "i":
        g = ("y" if unlu_son else "") + dar
    elif tip == "le":
        g = ("y" if unlu_son else "") + "l" + ("a" if kalin else "e")
    else:
        raise ValueError(tip)
    return f"{w}'{g}"
