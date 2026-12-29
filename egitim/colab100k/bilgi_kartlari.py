"""Uzman sistemi — BİLGİ KARTLARI: çoktan seçmeli olmayan, kalıcı bilgiyi öğreten açık uçlu soru–cevaplar.

• Tablo kartları (edb, fen-biyoloji): doğrulanmış bilgi tablolarından (T(...)) — özellik sorusu, doğru/yanlış, özet,
  ters liste, karşılaştırma. Her soru metni benzersizdir.
• Kural kartları (mat, fen-fizik): kural açıkça yazılır, her kartta farklı sayılarla adım adım örnek çözülür.
python bilgi_kartlari.py   → veri/uzman/<grup>/bilgi-*.jsonl  (grupları 50.000'e tamamlayacak kadar)
"""
from __future__ import annotations

import importlib
import json
import math
import random
import sys
from fractions import Fraction
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cekirdek as C  # noqa: E402
import sablonlar.tablo as TB  # noqa: E402
from sablonlar.ortak import asal_carpanlar, carpan_yaz  # noqa: E402
eb, ek = math.gcd, math.lcm

UZMAN = C.VERI.parent / "uzman"
HEDEF = 50000
ONEK = ["", "", "", "Hocam, ", "Bir sorum var: ", "Merak ediyorum: ", "Kısaca anlatır mısın? ", "Şunu öğrenmek istiyorum: "]
KIM = ("yazar", "sair", "temsilci", "kurucu", "filozof", "kisi", "peygamber", "padisah", "komutan", "lider", "sanatci", "bilim")

# ------------------------------------------------------------------ tablo yakalama
TABLOLAR = []
_orj = TB.T


def _yakala(KAYIT, ad, varlik, kod, sinif, unite, kazanim, alanlar, veri, ozellikler, **kw):
    TABLOLAR.append(dict(ders=KAYIT.ders, ad=ad, varlik=varlik, sinif=sinif, unite=unite, kazanim=kazanim, alanlar=alanlar, veri=veri, oz=ozellikler))
    return _orj(KAYIT, ad, varlik, kod, sinif, unite, kazanim, alanlar, veri, ozellikler, **kw)


TB.T = _yakala
for _m in ["edb", "edb2", "biyo", "fel", "din", "geo", "ink", "cag"]:
    importlib.import_module("sablonlar." + _m)


def coğul(s):
    son = [c for c in s.lower() if c in "aeıioöuü"]
    return s + ("ları" if son and son[-1] in "aıou" else "leri")


def kayit(ders, grup, sinif, unite, kazanim, aile, soru, cevap, r, sira):
    return {"id": f"BK-{grup}-{aile}-{sira:05d}", "ders": ders, "parca": "bilgi", "sinif": sinif, "unite": unite, "kazanim_kodu": "",
            "kazanim": kazanim, "sablon_id": f"BK-{grup}-{aile}", "aile": aile, "form": 0, "varyasyon": sira, "tur": "metin",
            "gorsel_tipi": "", "sunum": "", "zorluk": 1, "mod": "bilgi", "cevap": "", "secenekler": [], "ayrim": "egitim",
            "kaynak": "bilgi-karti",
            "messages": [{"role": "system", "content": [{"type": "text", "text": C.sistem_istemi(r)}]},
                         {"role": "user", "content": [{"type": "text", "text": r.choice(ONEK) + soru}]},
                         {"role": "assistant", "content": [{"type": "text", "text": cevap}]}]}


def tablo_kartlari(dersler, r):
    """→ [(ders, sinif, unite, kazanim, aile, soru, cevap)] — her soru metni benzersiz."""
    out = []
    for t in TABLOLAR:
        if t["ders"] not in dersler:
            continue
        alan = [a for a in t["alanlar"][1:] if a in t["oz"]]
        satir = [dict(zip(t["alanlar"], v)) for v in t["veri"]]
        bilgi = lambda s, a: t["oz"][a][2].format(ad=s["ad"], deger=s[a])
        ozet = lambda s: "\n".join(f"- {bilgi(s, a)}" for a in alan if s.get(a))
        ust = (t["ders"], t["sinif"], t["unite"], t["kazanim"])
        for s in satir:
            dolu = [a for a in alan if s.get(a)]
            if not dolu:
                continue
            for q in (f"{s['ad']} hakkında bildiklerini anlatır mısın?", f"{s['ad']} ile ilgili bilmem gerekenler neler?"):
                out.append((*ust, "ozet", q, f"**{s['ad']}** ({t['varlik']}) hakkında temel bilgiler:\n\n{ozet(s)}"))
            for a in dolu:
                soru_adi, baslik, _ = t["oz"][a]
                soz = "kimdir" if any(x in a for x in KIM) else "nedir"
                for kalip in (f"{s['ad']} hakkında şunu merak ediyorum: {soru_adi} {soz}?", f"Bana {s['ad']} için {soru_adi} bilgisini söyler misin?",
                              f"{s['ad']} ile ilgili kısa bir sorum var: {soru_adi} {soz}?",
                              f"{s['ad']} için {soru_adi} sorusunun cevabı nedir?"):
                    diger = [x for x in dolu if x != a]
                    ek_bilgi = ("\n\nEk bilgi:\n" + "\n".join(f"- {bilgi(s, x)}" for x in diger)) if diger else ""
                    out.append((*ust, "ozellik", kalip, f"{bilgi(s, a)}{ek_bilgi}"))
                # doğru / yanlış
                out.append((*ust, "dogru_mu", f"Şu bilgi doğru mu: \"{bilgi(s, a)}\"", f"Evet, bu bilgi doğrudur. {bilgi(s, a)}"))
                yanlislar = list({x[a] for x in satir if x.get(a) and x[a] != s[a]})
                if yanlislar:
                    y = r.choice(sorted(yanlislar))
                    yanlis_c = t["oz"][a][2].format(ad=s["ad"], deger=y)
                    out.append((*ust, "dogru_mu", f"Şu bilgi doğru mu: \"{yanlis_c}\"",
                                f"Hayır, bu bilgi yanlıştır. Doğrusu: {bilgi(s, a)}"))
        # ters liste: aynı değeri paylaşanlar
        for a in alan:
            grup = {}
            for s in satir:
                v = s.get(a)
                if v and len(str(v)) <= 40:
                    grup.setdefault(v, []).append(s["ad"])
            for v, adlar in grup.items():
                if len(adlar) == 1:                    # ters hatırlama: değerden varlığa
                    s1 = next(x for x in satir if x["ad"] == adlar[0])
                    for q in (f"{t['oz'][a][1]} \"{v}\" olan {t['varlik']} hangisidir?", f"\"{v}\" bilgisi hangi {t['varlik']} için geçerlidir?"):
                        out.append((t["ders"], t["sinif"], t["unite"], t["kazanim"], "ters_tek", q,
                                    f"Bu bilgi **{adlar[0]}** için geçerlidir. {bilgi(s1, a)}"))
                if 2 <= len(adlar) <= 15:
                    out.append((t["ders"], t["sinif"], t["unite"], t["kazanim"], "ters",
                                f"{t['oz'][a][1]} \"{v}\" olan {coğul(t['varlik'])} sayar mısın?",
                                f"{t['oz'][a][1]} \"{v}\" olan {coğul(t['varlik'])} (bu konudaki temel liste):\n\n" + "\n".join(f"- {x}" for x in adlar)))
        # karşılaştırma (aynı tablodaki iki satır)
        ciftler = [(x, y) for i, x in enumerate(satir) for y in satir[i + 1:]]
        r.shuffle(ciftler)
        for x, y in ciftler:
            ortak = [a for a in alan if x.get(a) and y.get(a)]
            if not ortak:
                continue
            satirlar = []
            for a in ortak:
                if x[a] == y[a]:
                    satirlar.append(f"- {t['oz'][a][1]}: ikisinde de \"{x[a]}\".")
                else:
                    satirlar.append(f"- {t['oz'][a][1]}: {x['ad']} → {x[a]}; {y['ad']} → {y[a]}.")
            out.append((t["ders"], t["sinif"], t["unite"], t["kazanim"], "karsilastirma",
                        f"{x['ad']} ve {y['ad']} arasındaki benzerlik ve farkları anlatır mısın?",
                        f"**{x['ad']}** ile **{y['ad']}** karşılaştırması:\n\n" + "\n".join(satirlar)))
    return out


# ------------------------------------------------------------------ kural kartları (sayılarla adım adım)
def _k(x):
    return str(x).replace(".", "{,}") if isinstance(x, float) else str(x)


from sablonlar.edb3 import SOZCUK as _SOZ, DIZE as _DIZE, hecele, dize_hecele  # noqa: E402
from sablonlar.turkce import buyuk_uyum, kucuk_uyum, unluler  # noqa: E402


def dil_kartlari(r):
    """Açık uçlu, adım adım dil bilgisi kartları (her öğe için tek soru)."""
    out = []
    for w in _SOZ:
        h = hecele(w)
        u = unluler(w)
        kalin = [x for x in u if x in "aıouâû"]
        out.append((9, "Dil Bilgisi", "Hece bilgisi", "heceleme", f"\"{w}\" sözcüğünü hecelerine ayırır mısın?",
                    f"**Kural:** Türkçede her hecede bir ünlü bulunur; iki ünlü arasındaki ünsüzlerin sonuncusu sonraki heceye geçer.\n\n"
                    f"1. Ünlüler: {', '.join(u)} → {len(u)} hece.\n2. Heceleme: **{'-'.join(h)}**."))
        if len(u) >= 2:
            bu, ku = buyuk_uyum(w), kucuk_uyum(w)
            out.append((9, "Dil Bilgisi", "Ünlü uyumları", "unlu_uyumu", f"\"{w}\" sözcüğü büyük ve küçük ünlü uyumuna uyar mı?",
                        "**Kural:** Büyük ünlü uyumunda ünlülerin hepsi kalın ya da hepsi incedir. Küçük ünlü uyumunda düz ünlüden sonra düz; yuvarlak ünlüden sonra düz-geniş (a, e) ya da dar-yuvarlak (u, ü) ünlü gelir.\n\n"
                        f"1. Ünlüler: {', '.join(f'{x} ({chr(107)+chr(97)+chr(108)+chr(305)+chr(110) if x in kalin else chr(105)+chr(110)+chr(99)+chr(101)})' for x in u)}.\n"
                        f"2. Büyük ünlü uyumu: {'uyar' if bu else 'uymaz'}.\n3. Küçük ünlü uyumu: {'uyar' if ku else 'uymaz'}."))
    for d in _DIZE:
        hm, n = dize_hecele(d)
        out.append((9, "Şiir", "Hece ölçüsü", "olcu", f"\"{d}\" dizesinin hece sayısını ve ölçüsünü adım adım gösterir misin?",
                    f"**Kural:** Hece ölçüsünde dizedeki heceler sayılır; her hecede bir ünlü vardır.\n\n1. Heceleme: {hm}.\n2. Hece sayısı: {n} → **{n}'li hece ölçüsü**."))
    return out


def mat_kurallar(r):
    """Her çağrıda rastgele bir kural kartı: (sinif, unite, kazanim, aile, soru, cevap)."""
    t = r.randrange(18)
    if t == 0:
        a, m_, n = r.randint(2, 9), r.randint(2, 7), r.randint(2, 7)
        return (9, "1. Tema: Sayılar", "Üslü ifadeler", "uslu_carpma", f"${a}^{{{m_}}} \\cdot {a}^{{{n}}}$ işlemini kuralıyla açıklar mısın?",
                f"**Kural:** Tabanları aynı olan üslü ifadeler çarpılırken üsler toplanır: $a^m \\cdot a^n = a^{{m+n}}$.\n\n"
                f"1. Tabanlar aynı: ${a}$.\n2. Üsler toplanır: ${m_} + {n} = {m_ + n}$.\n3. Sonuç: ${a}^{{{m_ + n}}}$" +
                (f" $= {a ** (m_ + n)}$." if a ** (m_ + n) < 10 ** 8 else "."))
    if t == 1:
        a, m_, n = r.randint(2, 9), r.randint(5, 12), r.randint(1, 4)
        return (9, "1. Tema: Sayılar", "Üslü ifadeler", "uslu_bolme", f"${a}^{{{m_}}} \\div {a}^{{{n}}}$ işlemini adım adım yapar mısın?",
                f"**Kural:** Tabanları aynı olan üslü ifadeler bölünürken üsler çıkarılır: $a^m \\div a^n = a^{{m-n}}$.\n\n"
                f"1. Tabanlar aynı: ${a}$.\n2. Üsler çıkarılır: ${m_} - {n} = {m_ - n}$.\n3. Sonuç: ${a}^{{{m_ - n}}}$" +
                (f" $= {a ** (m_ - n)}$." if a ** (m_ - n) < 10 ** 8 else "."))
    if t == 2:
        k, s = r.randint(2, 15), r.choice([2, 3, 5, 6, 7, 10, 11, 13])
        return (9, "1. Tema: Sayılar", "Köklü ifadeler", "kok_sadelestirme", f"$\\sqrt{{{k * k * s}}}$ ifadesini en sade biçimde yazar mısın?",
                f"**Kural:** Kök içindeki sayı tam kare bir çarpan içeriyorsa bu çarpan kök dışına çıkarılır: $\\sqrt{{a^2 b}} = a\\sqrt{{b}}$.\n\n"
                f"1. ${k * k * s} = {k * k} \\cdot {s}$ ve ${k * k} = {k}^2$.\n2. $\\sqrt{{{k * k * s}}} = \\sqrt{{{k}^2 \\cdot {s}}} = {k}\\sqrt{{{s}}}$.")
    if t == 3:
        x, y = r.randint(12, 240), r.randint(12, 240)
        if x == y:
            y += 6
        fx, fy = asal_carpanlar(x), asal_carpanlar(y)
        return (9, "1. Tema: Sayılar", "EBOB ve EKOK", "ebob_ekok", f"{x} ve {y} sayılarının EBOB ve EKOK'unu bulur musun?",
                f"**Kural:** Sayılar asal çarpanlarına ayrılır. EBOB ortak asal çarpanların en küçük üslerinin, EKOK bütün asal çarpanların en büyük üslerinin çarpımıdır.\n\n"
                f"1. ${x} = {carpan_yaz(fx)}$\n2. ${y} = {carpan_yaz(fy)}$\n3. EBOB$({x}, {y}) = {eb(x, y)}$\n4. EKOK$({x}, {y}) = {ek(x, y)}$\n\n"
                f"Kontrol: EBOB × EKOK = ${eb(x, y)} \\cdot {ek(x, y)} = {x * y}$, bu da ${x} \\cdot {y}$ çarpımına eşittir.")
    if t == 4:
        p, x = r.choice([5, 10, 12, 15, 20, 25, 30, 40, 60, 75]), r.randrange(20, 2000, 20)
        v = Fraction(x * p, 100)
        kind = r.choice(["oran", "artis", "indirim"])
        if kind == "oran":
            return (9, "2. Tema: Nicelikler ve Değişimler", "Yüzde hesabı", "yuzde", f"{x} sayısının %{p}'i kaçtır?",
                    f"**Kural:** Bir sayının yüzde $p$'si, sayının $\\frac{{p}}{{100}}$ ile çarpımıdır.\n\n1. ${x} \\cdot \\frac{{{p}}}{{100}} = {_k(float(v)) if v.denominator != 1 else v}$.")
        yeni = x + v if kind == "artis" else x - v
        return (9, "2. Tema: Nicelikler ve Değişimler", "Yüzde hesabı", "yuzde", f"{x} TL'lik bir ürünün fiyatı %{p} {'artırılırsa' if kind == 'artis' else 'indirilirse'} yeni fiyat kaç TL olur?",
                f"**Kural:** %{p} {'artış' if kind == 'artis' else 'indirim'}, fiyatın {'100+' if kind == 'artis' else '100−'}{p} = {100 + p if kind == 'artis' else 100 - p} yüzdesini almaktır.\n\n"
                f"1. Değişim miktarı: ${x} \\cdot \\frac{{{p}}}{{100}} = {_k(float(v)) if v.denominator != 1 else v}$ TL.\n"
                f"2. Yeni fiyat: ${x} {'+' if kind == 'artis' else '-'} {_k(float(v)) if v.denominator != 1 else v} = {_k(float(yeni)) if yeni.denominator != 1 else yeni}$ TL.")
    if t == 5:
        a, x0, b = r.choice([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), r.randint(-12, 12), r.randint(-30, 30)
        c = a * x0 + b
        return (9, "2. Tema: Nicelikler ve Değişimler", "Birinci dereceden denklemler", "denklem", f"${a}x {'+' if b >= 0 else '-'} {abs(b)} = {c}$ denklemini adım adım çözer misin?",
                f"**Kural:** Bilinmeyeni yalnız bırakmak için eşitliğin iki yanına aynı işlemler uygulanır.\n\n"
                f"1. Sabit terimi karşıya at: ${a}x = {c} {'-' if b >= 0 else '+'} {abs(b)} = {c - b}$.\n2. İki yanı ${a}$'ya böl: $x = \\frac{{{c - b}}}{{{a}}} = {x0}$.\n"
                f"3. Kontrol: ${a} \\cdot ({x0}) {'+' if b >= 0 else '-'} {abs(b)} = {c}$ ✓.")
    if t == 6:
        p, q = r.randint(-9, 9), r.randint(-9, 9)
        b_, c_ = -(p + q), p * q
        d = b_ * b_ - 4 * c_
        return (10, "4. Tema: Nicelikler ve Değişimler", "İkinci dereceden denklemler", "ikinci_derece", f"$x^2 {'+' if b_ >= 0 else '-'} {abs(b_)}x {'+' if c_ >= 0 else '-'} {abs(c_)} = 0$ denkleminin köklerini bulur musun?",
                f"**Kural:** $ax^2+bx+c=0$ için diskriminant $\\Delta = b^2-4ac$; $\\Delta>0$ ise iki farklı, $\\Delta=0$ ise çakışık kök vardır. Kökler $x = \\frac{{-b \\pm \\sqrt{{\\Delta}}}}{{2a}}$.\n\n"
                f"1. $a=1$, $b={b_}$, $c={c_}$.\n2. $\\Delta = ({b_})^2 - 4 \\cdot 1 \\cdot ({c_}) = {d}$.\n3. $\\sqrt{{\\Delta}} = {int(math.isqrt(d))}$.\n"
                f"4. Kökler: $x_1 = {max(p, q)}$, $x_2 = {min(p, q)}$" + (" (çakışık kök)." if p == q else ".") +
                f"\n5. Kontrol (Vieta): kökler toplamı ${p + q} = -b$, çarpımı ${p * q} = c$ ✓.")
    if t == 7:
        a1, d, n = r.randint(-20, 30), r.choice([x for x in range(-9, 10) if x]), r.randint(6, 40)
        an = a1 + (n - 1) * d
        return (12, "1. Ünite: Diziler", "Aritmetik dizi", "aritmetik_dizi", f"İlk terimi {a1}, ortak farkı {d} olan aritmetik dizinin {n}. terimini ve ilk {n} terim toplamını bulur musun?",
                f"**Kural:** Aritmetik dizide $a_n = a_1 + (n-1)d$ ve ilk $n$ terim toplamı $S_n = \\frac{{n(a_1 + a_n)}}{{2}}$.\n\n"
                f"1. $a_{{{n}}} = {a1} + ({n} - 1) \\cdot ({d}) = {an}$.\n2. $S_{{{n}}} = \\frac{{{n} \\cdot ({a1} + {an})}}{{2}} = {n * (a1 + an) // 2 if n * (a1 + an) % 2 == 0 else _k(n * (a1 + an) / 2)}$.")
    if t == 8:
        a1, q, n = r.randint(1, 9), r.choice([2, 3, -2, 4]), r.randint(3, 7)
        return (12, "1. Ünite: Diziler", "Geometrik dizi", "geometrik_dizi", f"İlk terimi {a1}, ortak çarpanı {q} olan geometrik dizinin {n}. terimi kaçtır?",
                f"**Kural:** Geometrik dizide $a_n = a_1 \\cdot r^{{n-1}}$.\n\n1. $a_{{{n}}} = {a1} \\cdot ({q})^{{{n - 1}}}$.\n2. $({q})^{{{n - 1}}} = {q ** (n - 1)}$.\n3. $a_{{{n}}} = {a1 * q ** (n - 1)}$.")
    if t == 9:
        a, b, c, d, k = r.randint(1, 6), r.randint(-9, 9), r.randint(-9, 9), r.randint(-9, 9), r.randint(-4, 4)
        fp = 3 * a * k * k + 2 * b * k + c
        return (12, "4. Tema: Değişimin Matematiği", "Türev", "turev", f"$f(x) = {a}x^3 {'+' if b >= 0 else '-'} {abs(b)}x^2 {'+' if c >= 0 else '-'} {abs(c)}x {'+' if d >= 0 else '-'} {abs(d)}$ için $f'({k})$ değerini bulur musun?",
                f"**Kural:** $(x^n)' = n x^{{n-1}}$; sabitin türevi $0$'dır ve türev terim terim alınır.\n\n"
                f"1. $f'(x) = {3 * a}x^2 {'+' if 2 * b >= 0 else '-'} {abs(2 * b)}x {'+' if c >= 0 else '-'} {abs(c)}$.\n"
                f"2. $f'({k}) = {3 * a} \\cdot ({k})^2 {'+' if 2 * b >= 0 else '-'} {abs(2 * b)} \\cdot ({k}) {'+' if c >= 0 else '-'} {abs(c)} = {fp}$.")
    if t == 10:
        u = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29)])
        s = r.randint(1, 8)
        a, b, c = (x * s for x in u)
        return (9, "3. Tema: Geometrik Şekiller", "Pisagor bağıntısı", "pisagor", f"Dik kenarları {a} cm ve {b} cm olan dik üçgenin hipotenüsü kaç cm'dir?",
                f"**Kural (Pisagor):** Dik üçgende $a^2 + b^2 = c^2$ ($c$ hipotenüs).\n\n1. $c^2 = {a}^2 + {b}^2 = {a * a} + {b * b} = {c * c}$.\n2. $c = \\sqrt{{{c * c}}} = {c}$ cm.")
    if t == 11:
        sek = r.choice(["dikdörtgen", "üçgen", "yamuk"])
        if sek == "dikdörtgen":
            a, b = r.randint(3, 40), r.randint(3, 40)
            return (9, "3. Tema: Geometrik Şekiller", "Alan", "alan", f"Kenarları {a} cm ve {b} cm olan dikdörtgenin alanı ve çevresi kaçtır?",
                    f"**Kural:** Dikdörtgende alan $= a \\cdot b$, çevre $= 2(a + b)$.\n\n1. Alan $= {a} \\cdot {b} = {a * b}$ cm².\n2. Çevre $= 2({a} + {b}) = {2 * (a + b)}$ cm.")
        if sek == "üçgen":
            a, h = r.randint(4, 40), r.randrange(2, 40, 2)
            return (9, "3. Tema: Geometrik Şekiller", "Alan", "alan", f"Taban uzunluğu {a} cm, bu tabana ait yüksekliği {h} cm olan üçgenin alanı kaç cm²'dir?",
                    f"**Kural:** Üçgenin alanı $= \\frac{{\\text{{taban}} \\cdot \\text{{yükseklik}}}}{{2}}$.\n\n1. Alan $= \\frac{{{a} \\cdot {h}}}{{2}} = {a * h // 2}$ cm².")
        a, c, h = r.randint(4, 30), r.randint(4, 30), r.randrange(2, 30, 2)
        return (11, "2. Tema: Geometrik Şekiller — Dörtgenler", "Alan", "alan", f"Tabanları {a} cm ve {c} cm, yüksekliği {h} cm olan yamuğun alanı kaç cm²'dir?",
                f"**Kural:** Yamuğun alanı $= \\frac{{(a + c) \\cdot h}}{{2}}$.\n\n1. Alan $= \\frac{{({a} + {c}) \\cdot {h}}}{{2}} = {(a + c) * h // 2}$ cm².")
    if t == 12:
        n, k = r.randint(4, 12), r.randint(2, 5)
        k = min(k, n - 1)
        P, Cc = math.perm(n, k), math.comb(n, k)
        return (10, "5. Tema: Sayma, Algoritma ve Bilişim", "Permütasyon ve kombinasyon", "perm_komb", f"{n} kişiden {k} kişi kaç farklı şekilde seçilir, kaç farklı şekilde sıralanır?",
                f"**Kural:** Sıranın önemli olduğu durumlarda permütasyon $P(n, r) = \\frac{{n!}}{{(n-r)!}}$; sıranın önemsiz olduğu seçimlerde kombinasyon $C(n, r) = \\frac{{n!}}{{r!(n-r)!}}$ kullanılır.\n\n"
                f"1. Sıralama: $P({n}, {k}) = {' \\cdot '.join(str(n - i) for i in range(k))} = {P}$.\n2. Seçim: $C({n}, {k}) = \\frac{{P({n}, {k})}}{{{k}!}} = \\frac{{{P}}}{{{math.factorial(k)}}} = {Cc}$.")
    if t == 13:
        k_, m_, y_ = r.randint(1, 12), r.randint(1, 12), r.randint(0, 9)
        top = k_ + m_ + y_
        fr = Fraction(k_, top)
        return (9, "7. Tema: Veriden Olasılığa", "Olasılık", "olasilik", f"Bir torbada {k_} kırmızı, {m_} mavi" + (f" ve {y_} yeşil" if y_ else "") + " top vardır. Rastgele çekilen bir topun kırmızı olma olasılığı kaçtır?",
                f"**Kural:** Olasılık $= \\frac{{\\text{{istenen durum sayısı}}}}{{\\text{{tüm durumların sayısı}}}}$.\n\n1. Tüm toplar: ${' + '.join(str(x) for x in (k_, m_, y_) if x)} = {top}$.\n"
                f"2. Kırmızı top: ${k_}$.\n3. $P = \\frac{{{k_}}}{{{top}}}" + (f" = \\frac{{{fr.numerator}}}{{{fr.denominator}}}$." if fr.denominator != top else "$."))
    if t == 14:
        a, b = r.randint(-15, 15), r.randint(1, 20)
        return (9, "2. Tema: Nicelikler ve Değişimler", "Mutlak değer", "mutlak_deger", f"$|x {'-' if a >= 0 else '+'} {abs(a)}| = {b}$ denkleminin çözüm kümesini bulur musun?",
                f"**Kural:** $|A| = b$ ($b > 0$) ise $A = b$ ya da $A = -b$ olur.\n\n1. $x {'-' if a >= 0 else '+'} {abs(a)} = {b}$ → $x = {a + b}$.\n"
                f"2. $x {'-' if a >= 0 else '+'} {abs(a)} = -{b}$ → $x = {a - b}$.\n3. Çözüm kümesi: $\\{{{a - b}, {a + b}\\}}$.")
    if t == 15:
        b, k = r.choice([2, 3, 5, 10]), r.randint(2, 6)
        return (12, "1. Ünite: Üstel ve Logaritmik Fonksiyonlar", "Logaritma", "logaritma", f"$\\log_{{{b}}} {b ** k}$ değeri kaçtır?",
                f"**Kural:** $\\log_b x = y \\iff b^y = x$.\n\n1. ${b}^y = {b ** k}$ olmalı.\n2. ${b ** k} = {b}^{{{k}}}$ olduğundan $y = {k}$.\n3. $\\log_{{{b}}} {b ** k} = {k}$.")
    if t == 16:
        L = sorted(r.sample(range(10, 100), r.choice([5, 7])))
        top = sum(L)
        ort = Fraction(top, len(L))
        return (9, "6. Tema: İstatistiksel Araştırma Süreci", "Merkezî eğilim", "ortalama_medyan", f"{', '.join(map(str, r.sample(L, len(L))))} verilerinin aritmetik ortalamasını ve medyanını bulur musun?",
                f"**Kural:** Aritmetik ortalama = veriler toplamı ÷ veri sayısı. Medyan, veriler küçükten büyüğe sıralandığında ortadaki değerdir.\n\n"
                f"1. Toplam: ${' + '.join(map(str, L))} = {top}$.\n2. Ortalama: $\\frac{{{top}}}{{{len(L)}}} = {_k(round(float(ort), 2)) if ort.denominator != 1 else ort}$.\n"
                f"3. Sıralı veriler: {', '.join(map(str, L))}.\n4. Medyan (ortadaki değer): ${L[len(L) // 2]}$.")
    n = r.randint(5, 20)
    ic = (n - 2) * 180
    return (9, "3. Tema: Geometrik Şekiller", "Çokgenler", "cokgen", f"{n} kenarlı bir çokgenin iç açıları toplamı kaç derecedir? Düzgün ise bir iç açısı kaç derecedir?",
            f"**Kural:** $n$ kenarlı çokgenin iç açıları toplamı $(n-2) \\cdot 180°$; düzgün çokgende bir iç açı bu toplamın $n$'ye bölümüdür.\n\n"
            f"1. Toplam: $({n} - 2) \\cdot 180° = {ic}°$.\n2. Bir iç açı: $\\frac{{{ic}°}}{{{n}}} = {_k(round(ic / n, 2)) if ic % n else ic // n}°$.")


def fiz_kurallar(r):
    t = r.randrange(7)
    if t == 0:
        v, s = r.randrange(18, 180, 18), r.randint(2, 60)
        ms = v * 1000 // 3600
        return (9, "2. Ünite: Kuvvet ve Hareket", "Hız ve birim çevirme", "hiz_birim", r.choice([f"Saatteki hızı {v} km olan bir araç {s} saniyede kaç metre yol alır?", f"{v} km/sa sabit hızla giden bir bisikletli {s} s boyunca kaç m ilerler?", f"Hızı {v} km/sa olan bir tren {s} saniyede kaç metre gider? Birim çevirmesini de gösterir misin?"]),
                f"**Kural:** Yol = hız × zaman; birimler aynı sisteme çevrilmelidir. $1 \\text{{ km/sa}} = \\frac{{1000 \\text{{ m}}}}{{3600 \\text{{ s}}}} = \\frac{{5}}{{18}}$ m/s.\n\n"
                f"1. Hızı m/s'ye çevir: ${v} \\cdot \\frac{{5}}{{18}} = {ms}$ m/s.\n2. Yol: $x = v \\cdot t = {ms} \\cdot {s} = {ms * s}$ m.")
    if t == 1:
        m_, a = r.randint(1, 50), r.randint(1, 12)
        return (10, "1. Ünite: Kuvvet ve Hareket", "Newton'un ikinci yasası", "f_ma", r.choice([f"{m_} kg kütleli bir cisme {m_ * a} N net kuvvet uygulanırsa cismin ivmesi kaç m/s² olur?", f"Net kuvvet {m_ * a} N, kütle {m_} kg ise ivme kaç m/s²'dir?", f"{m_ * a} N'luk net kuvvetin etki ettiği {m_} kg'lık bir arabanın ivmesini bulur musun?"]),
                f"**Kural (Newton'un 2. yasası):** $F_{{net}} = m \\cdot a$, buradan $a = \\frac{{F_{{net}}}}{{m}}$.\n\n1. $a = \\frac{{{m_ * a}}}{{{m_}}} = {a}$ m/s².")
    if t == 2:
        R, I = r.randint(2, 60), r.randint(1, 10)
        return (10, "3. Ünite: Elektrik", "Ohm yasası", "ohm", r.choice([f"{R} Ω'luk bir dirençten {I} A akım geçmesi için uçlarına kaç volt gerilim uygulanmalıdır?", f"Direnci {R} Ω olan bir lambadan {I} A akım geçiyor. Lambanın uçları arasındaki gerilim kaç V'tur?", f"Ohm yasasıyla açıklar mısın: {I} A akım ve {R} Ω direnç için gerilim kaç volttur?"]),
                f"**Kural (Ohm yasası):** $V = I \\cdot R$.\n\n1. $V = {I} \\cdot {R} = {I * R}$ V.")
    if t == 3:
        V, d = r.randint(2, 50), r.choice([1, 2, 3, 5, 7, 8, 11, 13])
        return (9, "3. Ünite: Akışkanlar", "Özkütle", "ozkutle", r.choice([f"Hacmi {V} cm³ olan bir cismin kütlesi {V * d} g ise özkütlesi kaç g/cm³'tür?", f"{V * d} g kütleli ve {V} cm³ hacimli bir maddenin özkütlesi nedir?", f"Bir öğrenci {V} cm³ hacimli bir parçanın kütlesini {V * d} g ölçüyor. Özkütle kaç g/cm³ bulunur?"]),
                f"**Kural:** Özkütle $d = \\frac{{m}}{{V}}$ (kütle ÷ hacim). Özkütle maddeyi ayırt eden bir özelliktir.\n\n1. $d = \\frac{{{V * d}}}{{{V}}} = {d}$ g/cm³.")
    if t == 4:
        m_, v = r.randint(1, 20), r.randrange(2, 30, 2)
        return (9, "4. Ünite: Enerji", "Kinetik enerji", "kinetik", r.choice([f"{m_} kg kütleli bir cisim {v} m/s hızla hareket ediyor. Kinetik enerjisi kaç J'dir?", f"Kütlesi {m_} kg, hızı {v} m/s olan bir topun kinetik enerjisini hesaplar mısın?", f"{v} m/s hızla koşan {m_} kg'lık bir cismin hareket enerjisi kaç joule'dür?"]),
                f"**Kural:** Kinetik enerji $E_k = \\frac{{1}}{{2}} m v^2$.\n\n1. $v^2 = {v}^2 = {v * v}$.\n2. $E_k = \\frac{{1}}{{2}} \\cdot {m_} \\cdot {v * v} = {m_ * v * v // 2}$ J.")
    if t == 5:
        m_, h = r.randint(1, 40), r.randint(1, 50)
        return (9, "4. Ünite: Enerji", "Potansiyel enerji", "potansiyel", r.choice([f"{m_} kg kütleli bir cisim yerden {h} m yüksekte duruyor. Yere göre çekim potansiyel enerjisi kaç J'dir? ($g = 10$ m/s²)", f"Yerden {h} m yükseklikteki {m_} kg'lık bir saksının potansiyel enerjisi kaç J olur? ($g = 10$ m/s²)", f"{m_} kg kütle, {h} m yükseklik ve $g = 10$ m/s² için çekim potansiyel enerjisini bulur musun?"]),
                f"**Kural:** Çekim potansiyel enerjisi $E_p = m \\cdot g \\cdot h$.\n\n1. $E_p = {m_} \\cdot 10 \\cdot {h} = {m_ * 10 * h}$ J.")
    A, P = r.choice([1, 2, 4, 5, 10]), r.randrange(100, 5000, 100)
    return (9, "3. Ünite: Akışkanlar", "Katı basıncı", "basinc", r.choice([f"{P * A} N ağırlığındaki bir cisim yere {A} m²'lik yüzeyle temas ediyor. Yere yaptığı basınç kaç Pa'dır?", f"Ağırlığı {P * A} N olan bir dolap {A} m²'lik alana oturuyor. Zemine uyguladığı basıncı hesaplar mısın?", f"{A} m² yüzeye dik olarak {P * A} N kuvvet uygulanırsa oluşan basınç kaç pascaldır?"]),
            f"**Kural:** Katı basıncı $P = \\frac{{F}}{{A}}$ (dik kuvvet ÷ yüzey alanı).\n\n1. $P = \\frac{{{P * A}}}{{{A}}} = {P}$ Pa.")


# ------------------------------------------------------------------ ana akış
def mevcut(g):
    """Paketteki bilgi kartı DIŞI (soru) kayıt sayısı — kartlar bu sayıyı 50.000'e tamamlar."""
    n = 0
    for a in ("egitim", "dogrulama", "test"):
        yol = UZMAN / "paket" / g / f"{a}.jsonl"
        if not yol.exists():
            raise SystemExit(f"{yol} yok: önce uzman_paketle.py çalıştırın.")
        n += sum(1 for l in open(yol, encoding="utf-8") if '"mod": "bilgi"' not in l)
    return n


def yaz(g, ad, kayitlar):
    with open(UZMAN / g / f"bilgi-{ad}.jsonl", "w", encoding="utf-8") as f:
        for k in kayitlar:
            f.write(json.dumps(k, ensure_ascii=False) + "\n")


def kural_uret(fn, ders, grup, n, r, gorulen):
    out, deneme = [], 0
    while len(out) < n and deneme < n * 30:
        deneme += 1
        sinif, unite, kaz, aile, soru, cevap = fn(r)
        if soru in gorulen:
            continue
        gorulen.add(soru)
        out.append(kayit(ders, grup, sinif, unite, kaz, aile, soru, cevap, r, len(out) + 1))
    return out


def tablo_uret(dersler, grup, n, r):
    adaylar = tablo_kartlari(dersler, r)
    tekil = {}
    for x in adaylar:
        tekil.setdefault(x[5], x)
    L = list(tekil.values())
    r.shuffle(L)
    return [kayit(d, grup, s, u, kz, aile, soru, cev, r, i + 1) for i, (d, s, u, kz, aile, soru, cev) in enumerate(L[:n])], len(L)


def main():
    r = random.Random("bilgi-kartlari")
    pay = 1.03                                            # paketlemedeki tekilleştirme için küçük pay
    # edb: tablo kartları
    ek_edb = int((HEDEF - mevcut("edb")) * pay)
    dil = [kayit("edebiyat", "edb", s_, u_, k_, a_, q_, c_, r, i + 1) for i, (s_, u_, k_, a_, q_, c_) in enumerate(dil_kartlari(r))]
    yaz("edb", "dil", dil)
    edb, top = tablo_uret({"edebiyat"}, "edb", ek_edb - len(dil), r)
    yaz("edb", "tablo", edb)
    print(f"edb dil kartı: {len(dil)}")
    print(f"edb: {len(edb)} kart (aday {top}, gereken {ek_edb})")
    # fen: biyoloji tablo kartları + fizik kural kartları
    ek_fen = int((HEDEF - mevcut("fen")) * pay)
    bio, top = tablo_uret({"biyoloji"}, "fen", int(ek_fen * 0.6), r)
    fiz = kural_uret(fiz_kurallar, "fizik", "fen", ek_fen - len(bio), r, set())
    yaz("fen", "tablo", bio)
    yaz("fen", "kural", fiz)
    print(f"fen: biyoloji {len(bio)} (aday {top}) + fizik kural {len(fiz)} (gereken toplam {ek_fen})")
    # mat: kural kartları
    ek_mat = int((HEDEF - mevcut("mat")) * pay)
    mat = kural_uret(mat_kurallar, "matematik", "mat", ek_mat, r, set())
    yaz("mat", "kural", mat)
    print(f"mat: kural {len(mat)} (gereken {ek_mat})")


if __name__ == "__main__":
    main()
