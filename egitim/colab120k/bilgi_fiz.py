"""Fizik ham ve değişmez bilgileri (Adım 3, 2.200 bilgi).

Kaynaklar:
  1) fiz_mufredat.BILGILER — el ile yazılmış yasa, tanım ve formüller.
  2) hesaplanmış bilgiler — 100K'da doğrulanmış formül ailelerinin tutarlı değer üreticileriyle (uret) hesaplanır;
     değer, bağıntının kendisinden gelir, elle yazılmaz. Birim çevirmeleri kesir aritmetiğiyle yapılır.
Kullanım: python bilgi_fiz.py
"""
from __future__ import annotations

import random
import re
from fractions import Fraction as F

import bilgi_mat as BM
import fiz_mufredat as FM
import ortak120k as O

HEDEF = 2200
ADIM = "03"


def _aileler():
    import uret_fiz as U
    return U.aileleri_yukle()


def birim_cevirme():
    """(kod, anahtar, soru, bilgi, açıklama) — kesir aritmetiğiyle."""
    from sablonlar.formul import fs
    out, r = [], random.Random("fiz-birim")
    turler = [
        ("km/h", "m/s", F(5, 18), lambda r: 18 * r.randint(1, 10), "hızı"),
        ("m/s", "km/h", F(18, 5), lambda r: 5 * r.randint(1, 12), "hızı"),
        ("g", "kg", F(1, 1000), lambda r: 100 * r.randint(1, 60), "kütlesi"),
        ("cm", "m", F(1, 100), lambda r: 10 * r.randint(1, 90), "uzunluğu"),
        ("cm²", "m²", F(1, 10000), lambda r: 500 * r.randint(1, 40), "yüzey alanı"),
        ("L", "cm³", F(1000), lambda r: r.randint(1, 40), "hacmi"),
        ("cm³", "m³", F(1, 1000000), lambda r: 50000 * r.randint(1, 40), "hacmi"),
        ("kWh", "J", F(3600000), lambda r: r.randint(1, 12), "enerjisi"),
        ("kJ", "J", F(1000), lambda r: r.randint(1, 90), "enerjisi"),
        ("atm", "cmHg", F(76), lambda r: r.randint(1, 6), "basıncı"),
        ("saat", "s", F(3600), lambda r: r.randint(1, 10), "süresi"),
        ("dakika", "s", F(60), lambda r: r.randint(1, 60), "süresi"),
        ("g/cm³", "kg/m³", F(1000), lambda r: F(r.randint(5, 40), 10), "özkütlesi"),
        ("mA", "A", F(1, 1000), lambda r: 50 * r.randint(1, 40), "akımı"),
    ]
    gor = set()
    deneme = 0
    while len(out) < 150 and deneme < 5000:
        deneme += 1
        a, b, k, uret, ne = turler[len(out) % len(turler)]
        x = F(uret(r))
        y = x * k
        if (a, x) in gor or y.denominator > 1000000:
            continue
        gor.add((a, x))
        xs, ys = fs(x), (fs(y) if y.denominator <= 1000 else str(float(y)).replace(".", "{,}"))
        out.append(dict(kod="FIZ-F01", anahtar=f"{xs} {a} kaç {b}",
                        soru=f"${xs}$ {a} kaç {b} eder?", bilgi=f"${xs}$ {a} $= {ys}$ {b} eder.",
                        aciklama=f"Dönüşüm katsayısı: 1 {a} $= {fs(k) if k.denominator <= 1000 else str(float(k)).replace('.', '{,}')}$ {b}."))
    return out


def formul_bilgileri(kota: int):
    from sablonlar.formul import fs, fs_p
    aileler = [a for a in _aileler().values() if a.get("coz") and a["ad"] in FM.AILE_KAZANIM]
    out, gor = [], set()
    pay = {a["ad"]: kota // len(aileler) for a in aileler}
    for a in aileler[: kota - sum(pay.values())]:
        pay[a["ad"]] += 1
    eksik = 0
    for tur in range(2):
        for a in aileler:
            hedef_n = pay[a["ad"]] if tur == 0 else eksik
            if hedef_n <= 0:
                continue
            r = random.Random(f"fizb-{a['ad']}-{tur}")
            n = deneme = 0
            while n < hedef_n and deneme < 4000:
                deneme += 1
                try:
                    vals = a["uret"](r)
                except Exception:
                    continue
                if vals is None or (a.get("kontrolcu") and not a["kontrolcu"](vals)):
                    continue
                u = r.choice(list(a["coz"]))
                h = F(vals[u]).limit_denominator(1000)
                if h <= 0 or h.denominator > 20:
                    continue
                ad_u, birim_u = a["degisken"][u]
                bilinen = [s for s in a["degisken"] if s != u and s in vals]
                verilen = ", ".join(f"{a['degisken'][s][0]} ${fs(vals[s])}$ {a['degisken'][s][1]}".rstrip() for s in bilinen)
                anahtar = f"{a['ad']}|{u}|" + "|".join(f"{s}={fs(vals[s])}" for s in bilinen)
                ozu = a["ad"] + "|" + "|".join(sorted(fs(v) for v in vals.values()))      # aynı değer kümesi tek bilgi (sıra/bilinmeyen farkı yakın tekrar olur)
                if anahtar in gor or ozu in gor:
                    continue
                gor.add(ozu)
                try:
                    yerine = a["coz"][u][1].format(**{k: fs_p(v) for k, v in vals.items()})
                except (KeyError, IndexError):
                    continue
                gor.add(anahtar)
                birim = f" {birim_u}" if birim_u else ""
                out.append(dict(kod=FM.AILE_KAZANIM[a["ad"]], anahtar=anahtar,
                                soru=f"{O.tr_buyuk_ilk(verilen)} olduğunda {ad_u} kaç {birim_u or 'olur'}?".replace("kaç olur?", "kaçtır?"),
                                bilgi=f"${a['coz'][u][0]}$ bağıntısına göre {verilen} olduğunda {ad_u} ${fs(h)}${birim} olur.",
                                aciklama=f"İşlem: ${yerine} = {fs(h)}$."))
                n += 1
            if tur == 0:
                eksik += hedef_n - n
            else:
                eksik -= n
        if eksik <= 0:
            break
    return out


def bilgileri_uret() -> list[dict]:
    A = _aileler()
    el = []
    for aile, kat, anahtar, bilgi, acik, kel in FM.BILGILER:
        ek = []
        if A.get(aile, {}).get("coz"):
            ek = sorted({c[0] for c in A[aile]["coz"].values()}) + ["bağıntı"]
        el.append(dict(kod=FM.AILE_KAZANIM[aile], aile=aile, kategori=kat, anahtar=anahtar, bilgi=bilgi, aciklama=acik,
                       kelimeler=list(kel) + ek, yontem="tanim_teorem"))
    eksik_aile = sorted(set(FM.AILE_KAZANIM) - {b["aile"] for b in el})
    if eksik_aile:
        raise SystemExit(f"Bilgisi olmayan aile: {eksik_aile}")
    cev = birim_cevirme()
    hesap = cev + formul_bilgileri(HEDEF - len(el) - len(cev))
    for d in hesap:
        d.update(kategori="hesaplanmis", yontem="hesap", aile="", kelimeler=[])
    tum = el + hesap
    assert len(tum) == HEDEF, (len(el), len(cev), len(hesap))
    kayitlar = []
    for i, b in enumerate(tum, 1):
        bid = f"B-FIZ-{i:04d}"
        r = random.Random(bid)
        uno, kmetin, siniflar, program, _ = FM.KAZANIMLAR[b["kod"]]
        for alan in ("bilgi", "aciklama", "soru"):
            if b.get(alan):
                b[alan] = re.sub(r"\((\d+(?:\{,\}\d+)?)\)", r"\1", O.latex_temizle(b[alan]))
        cer, istek, cevap = BM.kart(b, r)
        istek, cevap = O.sayi_eki_duzelt(istek), O.sayi_eki_duzelt(cevap)
        kayitlar.append({
            "id": bid, "kayit_turu": "bilgi", "ders": "fizik", "adim": ADIM, "unite": FM.UNITELER[uno]["ad"],
            "maarif_tema": FM.UNITELER[uno]["maarif_tema"], "siniflar": siniflar, "kazanim_kodu": b["kod"], "kazanim": kmetin,
            "kategori": b["kategori"], "anahtar": b["anahtar"], "bilgi": b["bilgi"], "aciklama": b["aciklama"], "aile": b["aile"],
            "kelimeler": b["kelimeler"], "dogrulama": {"yontem": b["yontem"], "durum": "gecti"}, "cerceve": cer, "ayrim": "egitim",
            "messages": [{"role": "system", "content": [{"type": "text", "text": O.sistem_istemi(r)}]},
                         {"role": "user", "content": [{"type": "text", "text": istek}]},
                         {"role": "assistant", "content": [{"type": "text", "text": cevap}]}],
        })
    return kayitlar


def main():
    import collections
    kayitlar = bilgileri_uret()
    yol = O.adim_klasoru(ADIM) / "bilgiler_fizik.jsonl"
    yol.parent.mkdir(parents=True, exist_ok=True)
    O.jsonl_yaz(yol, kayitlar)
    print(len(kayitlar), "bilgi →", yol)
    print(dict(sorted(collections.Counter(k["kazanim_kodu"] for k in kayitlar).items())))
    print("el ile:", sum(k["dogrulama"]["yontem"] == "tanim_teorem" for k in kayitlar), "hesap:", sum(k["dogrulama"]["yontem"] == "hesap" for k in kayitlar))


if __name__ == "__main__":
    main()
