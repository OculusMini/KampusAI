"""Formül tabanlı şablon motoru (fizik, kimya vb. sayısal dersler).

Bir bağıntı (ör. x = v·t) için:
  - uret(r) → tüm değişkenlerin tutarlı değerleri (dict)
  - degisken: sembol → (ad, birim)
  - coz: sembol → (çözüm formülü LaTeX, yerine koyma biçimi) ; bilinmeyen olabilen semboller
  - baglam: soru cümlesi başlangıçları (metin formları)
  - sekil(vals, bilinmeyen) → şekil spesifikasyonu (görsel formlar), yoksa deney tablosu kullanılır
Form sayısı = bilinmeyen sayısı × bağlam sayısı (+ görsel formlar).
"""
import re
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from kayit import Tekrar


def fs(x):
    """Fizik/kimya sayı gösterimi: sonlu ondalık olan kesirler ondalık yazılır (0{,}5), diğerleri kesir."""
    q = F(x).limit_denominator(1000)
    if q.denominator == 1:
        return str(q.numerator)
    d = q.denominator
    while d % 2 == 0:
        d //= 2
    while d % 5 == 0:
        d //= 5
    if d == 1:
        k, dd = 0, q.denominator      # 23.12: sonlu ondalık tam basamak sayısıyla yazılır (0,01875 → 0,0187 yuvarlama hatası giderildi)
        a2 = a5 = 0
        while dd % 2 == 0:
            dd //= 2; a2 += 1
        while dd % 5 == 0:
            dd //= 5; a5 += 1
        return sayi(float(q), max(4, a2, a5))
    return sayi(q)


def fs_p(x):
    """Yerine koymada: tam sayı değilse parantezli."""
    q = F(x).limit_denominator(1000)
    t = fs(q)
    return t if q.denominator == 1 and q >= 0 else f"({t})"


def tl(x):
    return m(fs(x))


def kural_ailesi(KAYIT, *, ad, kod, sinif, unite, kazanim, degisken, coz, uret, baglam, sekil=None, sekil_sayisi=0,
                 cel=None, kontrolcu=None, ek_kural=""):
    """Kayda formül ailesi ekler. sekil_sayisi: görsel form sayısı (bilinmeyenler üzerinde döner)."""
    bilinmeyenler = list(coz.keys())
    n_metin = len(bilinmeyenler) * len(baglam)
    formlar = n_metin + sekil_sayisi

    def fn(r, f):
        vals = uret(r)
        if vals is None:
            raise Tekrar()
        if kontrolcu and not kontrolcu(vals):
            raise Tekrar()
        gorsel = f >= n_metin
        if gorsel:
            u = bilinmeyenler[(f - n_metin) % len(bilinmeyenler)]
            bi = (f - n_metin) // len(bilinmeyenler)
        else:
            u = bilinmeyenler[f % len(bilinmeyenler)]
            bi = f // len(bilinmeyenler)
        hedef = F(vals[u]).limit_denominator(1000)
        if hedef.denominator > 20 or hedef <= 0:
            raise Tekrar()
        ad_u, birim_u = degisken[u]
        bilinen = [s for s in degisken if s != u and s in vals]
        verilen_metin = ", ".join(f"{degisken[s][0]} ${fs(vals[s])}$ {degisken[s][1]}".rstrip() for s in bilinen)
        formul_tex, yerine = coz[u]
        try:
            yerine_tex = yerine.format(**{k: fs_p(v) for k, v in vals.items()})
        except (KeyError, IndexError):
            yerine_tex = ""
        cozum = [f"Bağıntı: ${formul_tex}$." + (f" {ek_kural}" if ek_kural else ""),
                 f"Değerleri yerine yaz: ${yerine_tex} = {fs(hedef)}$." if yerine_tex else f"Sonuç: ${fs(hedef)}$."]
        bicim = (lambda t, b=birim_u: m(fs(t)) + (" " + b if b else ""))
        celdirici = [hedef * 2, hedef / 2, hedef * 3 / 2, hedef * 10]
        if cel:
            try:
                celdirici = [F(c).limit_denominator(1000) for c in cel(vals, u) if c and F(c) > 0] + celdirici
            except Exception:
                pass
        sonuc = bicim(hedef).replace("$", "")
        sonuc = f"${fs(hedef)}$" + (f" {birim_u}" if birim_u else "")
        if not gorsel:
            giris = baglam[bi]
            soru = f"{giris} {verilen_metin} olduğuna göre {ad_u} kaç {birim_u or 'olur'}?".replace("kaç olur?", "kaçtır?")
            return Soru(soru, hedef, celdirici, cozum, sonuc, bicim=bicim, pozitif=True, tamsayi=hedef.denominator == 1, ince_adim=True)
        sek = sekil(vals, u, bi) if sekil else None
        if sek is None:
            sek = ("tablo", dict(basliklar=["Büyüklük", "Değer"], satirlar=[[degisken[s][0], re.sub(r"\\frac\{(-?\d+)\}\{(\d+)\}", r"\1/\2", f"{fs(vals[s]).replace('{,}', ',')} {degisken[s][1]}").strip()] for s in bilinen],
                                 baslik="Deney / ölçüm sonuçları", sar_uzunluk=28))
            giris = "Tabloda bir deneyde ölçülen değerler verilmiştir."
        else:
            giris = "Şekilde verilen duruma göre"
        b_ = baglam[bi].strip()      # 23.12: görselli formda da bağlam (durgun başlama, g = 10 m/s², yatay atış…) soruda kalır
        if b_:
            if b_.endswith("."):
                giris = b_ + (" Ölçülen değerler tabloda verilmiştir." if sek[0] == "tablo" else " Durum şekilde gösterilmiştir.")
            elif re.search(r"(nın|nin|nun|nün|ın|in|un|ün|ının|inin)$", b_):
                giris = b_ + (" ölçülen değerleri tabloda verilmiştir." if sek[0] == "tablo" else " durumu şekilde gösterilmiştir.")
            else:
                giris = b_ + (" ölçülen değerler tabloda verilmiştir." if sek[0] == "tablo" else " durum şekilde gösterilmiştir.")
        _bas = ad_u[:1].replace("i", "İ").replace("ı", "I").upper() + ad_u[1:]
        soru = f"{giris} {_bas if giris.endswith('.') else ad_u} kaç {birim_u or 'olur'}?".replace("kaç olur?", "kaçtır?")
        return Soru(soru, hedef, celdirici, cozum, sonuc, bicim=bicim, pozitif=True, tamsayi=hedef.denominator == 1, ince_adim=True, sekil=sek,
                    verilenler=verilen_metin + ".")

    fn.__name__ = ad
    KAYIT.aile(kod=kod, sinif=sinif, unite=unite, kazanim=kazanim, formlar=formlar, sekil=tuple(range(n_metin, formlar)))(fn)
    KAYIT.aileler[-1].update(degisken=degisken, coz=coz, uret=uret, kontrolcu=kontrolcu, baglam=baglam)   # bilgi üretimi için (120K)
    return fn
