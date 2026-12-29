"""Adım 9 — Coğrafya (9–12. sınıf): doğrulanmış tablolar + kodla hesaplanan harita, saat, güneş açısı, nüfus ve iklim grafiği aileleri."""
from kayit import Kayit

KAYIT = Kayit("cografya", "COG")

from . import geo_bilgi, geo_hesap  # noqa: E402,F401
