"""Adım 5+ dersleri için ortak ayar: uret_genel.py ve bilgi_genel.py bu tabloyu kullanır.

adimlar: adım → (şablon sayısı, görsel şablon sayısı, ilk şablon numarası). Şablon kimlikleri ders içinde adımlar boyunca benzersizdir.
Ders seçimi: --ders komut satırı argümanı ya da UDERS ortam değişkeni (Windows'ta çok işlemli üretimde alt süreçler ortamdan okur).
"""
import os
import sys

DERSLER = {
    "edebiyat": dict(mufredat="edb_mufredat", onek="EDB", varyasyon=10, varyasyon_adim={"07": 20}, bilgi_onek="EDB",
                     moduller={"sablonlar.edb": [], "sablonlar.edb2": [], "sablonlar.edb3": [], "sablonlar.edb4": [], "sablon120.edb6": []},
                     adimlar={"06": (800, 20, 1), "07": (400, 30, 801)}, bilgi={"06": (1795, 1), "07": (1050, 1796)}),
    "din": dict(mufredat="din_mufredat", onek="DIN", varyasyon=10, moduller={"sablonlar.din": [], "sablon120.din6": []},
                adimlar={"06": (300, 9, 1)}, bilgi={"06": (405, 1)}),
    "felsefe": dict(mufredat="fel_mufredat", onek="FEL", varyasyon=10, moduller={"sablonlar.fel": [], "sablon120.fel7": []},
                    varyasyon_adim={"07": 16}, adimlar={"07": (250, 5, 1)}, bilgi={"07": (466, 1)}),
    "ingilizce": dict(mufredat="ing_mufredat", onek="ING", varyasyon=20, moduller={"sablonlar.ing": [], "sablon120.ing8": []},
                      adimlar={"08": (450, 32, 1)}, bilgi={"08": (1800, 1)}, yasak=[("conditional_type", 1)]),
    "cografya": dict(mufredat="cog_mufredat", onek="COG", varyasyon=20, moduller={"sablonlar.geo": [], "sablonlar.geo2": [], "sablon120.cog9": [], "sablon120.cog9b": []},
                     adimlar={"09": (400, 45, 1)}, bilgi={"09": (2484, 1)}),
    "inkilap": dict(mufredat="ink_mufredat", onek="INK", varyasyon=20, moduller={"sablonlar.ink": [], "sablonlar.ink2": [], "sablon120.ink10": [], "sablon120.ink10b": []},
                    adimlar={"10": (274, 20, 1)}, bilgi={"10": (1400, 1)}),
    "cagdas_tarih": dict(mufredat="cag_mufredat", onek="CAG", varyasyon=20, moduller={"sablonlar.cag": [], "sablonlar.cag2": [], "sablon120.cag10": [], "sablon120.cag10b": []},
                         adimlar={"10": (276, 28, 1)}, bilgi={"10": (800, 1)}),
}


def ders_sec() -> str:
    d = ""
    if "--ders" in sys.argv:
        d = sys.argv[sys.argv.index("--ders") + 1]
    d = d or os.environ.get("UDERS", "")
    if d not in DERSLER:
        raise SystemExit(f"Ders seçilmedi ya da tanımsız: '{d}' (seçenekler: {', '.join(DERSLER)})")
    os.environ["UDERS"] = d
    return d


def adim_sec() -> str:
    a = ""
    if "--adim" in sys.argv:
        a = sys.argv[sys.argv.index("--adim") + 1]
    a = a or os.environ.get("UADIM", "")
    if a:
        os.environ["UADIM"] = a
    return a


def varyasyon(ders: str, adim: str) -> int:
    c = DERSLER[ders]
    return c.get("varyasyon_adim", {}).get(adim, c["varyasyon"])
