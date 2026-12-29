"""Uzman sistemi (sos) — Çağdaş Türk ve Dünya Tarihi beceri temelli kronoloji (doğrulanmış tarihler)."""
from kayit import Kayit
from .kronoloji2 import olay_aileleri

KAYIT = Kayit("cagdas_tarih", "CAG")
OLAYLAR = [
    ("II. Dünya Savaşı'nın başlaması (Polonya'nın işgali)", (1939, 9, 1)), ("Pearl Harbor saldırısı", (1941, 12, 7)),
    ("Normandiya Çıkarması", (1944, 6, 6)), ("Birleşmiş Milletler Antlaşması'nın imzalanması", (1945, 6, 26)),
    ("Hiroşima'ya atom bombası atılması", (1945, 8, 6)), ("Truman Doktrini'nin ilanı", (1947, 3, 12)), ("Marshall Planı'nın açıklanması", (1947, 6, 5)),
    ("NATO'nun kuruluşu", (1949, 4, 4)), ("Kore Savaşı'nın başlaması", (1950, 6, 25)), ("Türkiye'nin NATO'ya katılması", (1952, 2, 18)),
    ("Varşova Paktı'nın kuruluşu", (1955, 5, 14)), ("Roma Antlaşması'nın (AET) imzalanması", (1957, 3, 25)), ("Sputnik 1'in fırlatılması", (1957, 10, 4)),
    ("Berlin Duvarı'nın inşasının başlaması", (1961, 8, 13)), ("Küba Füze Krizi'nin sona ermesi", (1962, 10, 28)),
    ("Türkiye ile AET arasında Ankara Antlaşması'nın imzalanması", (1963, 9, 12)), ("İnsanın Ay'a ilk kez ayak basması", (1969, 7, 20)),
    ("Kıbrıs Barış Harekâtı", (1974, 7, 20)), ("Helsinki Nihai Senedi'nin imzalanması", (1975, 8, 1)),
    ("Türkiye'nin Avrupa Topluluğuna tam üyelik başvurusu", (1987, 4, 14)), ("Berlin Duvarı'nın yıkılması", (1989, 11, 9)),
    ("Almanya'nın yeniden birleşmesi", (1990, 10, 3)), ("SSCB'nin dağılması", (1991, 12, 26)), ("Maastricht Antlaşması'nın imzalanması", (1992, 2, 7)),
    ("11 Eylül saldırıları", (2001, 9, 11)),
]
olay_aileleri(KAYIT, OLAYLAR, "12.1", 12, "Soğuk Savaş ve Küreselleşme — kronoloji (veri)")
