"""Adım 9 (Coğrafya) — 23.12 eki: kalite denetiminde kaldırılan göç türü formlarının yerine yeni Maarif bilgi tablosu (kıyı tipleri).
Ders kitabı düzeyindeki yerleşik bilgilerdir; her özellik değeri benzersizdir."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("cografya", "COG")
K = KAYIT
U1 = "1. Ünite: Doğal Sistemler"

T(K, "kiyi_tip", "kıyı tipi", "COG-C04", 10, U1, "Kıyı tipleri", ("ad", "tanim", "ornek"), [
    ("Ria kıyı", "akarsu vadilerinin deniz suları altında kalmasıyla oluşan girintili kıyı", "İstanbul Boğazı"),
    ("Dalmaçya kıyı", "kıyıya paralel dağ sıralarının sular altında kalmasıyla adaların kıyıya paralel dizildiği kıyı", "Kaş-Kekova çevresi"),
    ("Fiyort kıyı", "buzul vadilerinin sular altında kalmasıyla oluşan derin ve dar koylu kıyı", "Norveç kıyıları"),
    ("Haliç kıyı", "akarsu ağızlarının gelgit etkisiyle huni biçiminde genişlediği kıyı", "Thames Nehri ağzı"),
    ("Lagün kıyı", "kıyı kordonlarının koyların önünü kapatmasıyla sığ göllerin oluştuğu kıyı", "Venedik çevresi"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}."), "ornek": ("örneği", "Örneği", "{ad}: {deger}.")}, capraz=True)
