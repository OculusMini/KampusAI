"""Uzman sistemi (sos) — İnkılap Tarihi beceri temelli kronoloji (doğrulanmış tarihler)."""
from kayit import Kayit
from .kronoloji2 import olay_aileleri

KAYIT = Kayit("inkilap", "INK")
OLAYLAR = [
    ("Mondros Ateşkes Antlaşması'nın imzalanması", (1918, 10, 30)), ("İzmir'in Yunanlar tarafından işgali", (1919, 5, 15)),
    ("Mustafa Kemal'in Samsun'a çıkışı", (1919, 5, 19)), ("Amasya Genelgesi'nin yayımlanması", (1919, 6, 22)),
    ("Erzurum Kongresi'nin toplanması", (1919, 7, 23)), ("Sivas Kongresi'nin toplanması", (1919, 9, 4)),
    ("Amasya Görüşmeleri'nin başlaması", (1919, 10, 20)), ("Heyet-i Temsiliye'nin Ankara'ya gelişi", (1919, 12, 27)),
    ("Son Osmanlı Mebusan Meclisi'nin açılışı", (1920, 1, 12)), ("Misak-ı Millî'nin kabulü", (1920, 1, 28)),
    ("İstanbul'un resmen işgali", (1920, 3, 16)), ("TBMM'nin açılışı", (1920, 4, 23)), ("Sevr Antlaşması'nın imzalanması", (1920, 8, 10)),
    ("Gümrü Antlaşması'nın imzalanması", (1920, 12, 3)), ("I. İnönü Muharebesi'nin başlaması", (1921, 1, 6)),
    ("Teşkilat-ı Esasiye Kanunu'nun kabulü", (1921, 1, 20)), ("İstiklal Marşı'nın kabulü", (1921, 3, 12)),
    ("Moskova Antlaşması'nın imzalanması", (1921, 3, 16)), ("II. İnönü Muharebesi'nin kazanılması", (1921, 3, 31)),
    ("Sakarya Meydan Muharebesi'nin başlaması", (1921, 8, 23)), ("Kars Antlaşması'nın imzalanması", (1921, 10, 13)),
    ("Ankara Antlaşması'nın (Fransa ile) imzalanması", (1921, 10, 20)), ("Büyük Taarruz'un başlaması", (1922, 8, 26)),
    ("Başkomutan Meydan Muharebesi", (1922, 8, 30)), ("İzmir'in kurtuluşu", (1922, 9, 9)), ("Mudanya Ateşkes Antlaşması'nın imzalanması", (1922, 10, 11)),
    ("Saltanatın kaldırılması", (1922, 11, 1)), ("Lozan Barış Antlaşması'nın imzalanması", (1923, 7, 24)), ("Ankara'nın başkent olması", (1923, 10, 13)),
    ("Cumhuriyetin ilanı", (1923, 10, 29)), ("Halifeliğin kaldırılması", (1924, 3, 3)), ("1924 Anayasası'nın kabulü", (1924, 4, 20)),
    ("Şapka Kanunu'nun kabulü", (1925, 11, 25)), ("Tekke ve zaviyelerin kapatılması", (1925, 11, 30)), ("Türk Medeni Kanunu'nun kabulü", (1926, 2, 17)),
    ("Yeni Türk harflerinin kabulü", (1928, 11, 1)), ("Türk Tarihi Tetkik Cemiyeti'nin kuruluşu", (1931, 4, 15)),
    ("Türk Dili Tetkik Cemiyeti'nin kuruluşu", (1932, 7, 12)), ("Milletler Cemiyeti'ne üyelik", (1932, 7, 18)), ("Balkan Antantı'nın imzalanması", (1934, 2, 9)),
    ("Soyadı Kanunu'nun kabulü", (1934, 6, 21)), ("Kadınlara milletvekili seçme ve seçilme hakkının tanınması", (1934, 12, 5)),
    ("Montrö Boğazlar Sözleşmesi'nin imzalanması", (1936, 7, 20)), ("Sadabat Paktı'nın imzalanması", (1937, 7, 8)), ("Hatay'ın anavatana katılması", (1939, 6, 29)),
]
olay_aileleri(KAYIT, OLAYLAR, "12.2", 12, "Millî Mücadele ve Atatürkçülük — kronoloji (veri)")
