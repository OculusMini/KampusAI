"""Şablon ailelerini hızlı sınar: python sina.py sablonlar.mat1 [aile] [--ornek]"""
import importlib, random, sys, io, collections, traceback
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
import cekirdek as C
from kayit import Tekrar
mod = importlib.import_module(sys.argv[1])
hedef = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else None
ornek = "--ornek" in sys.argv
toplam = sekilli = 0
sorun = 0
for a in mod.KAYIT.aileler:
    if hedef and a["ad"] != hedef:
        continue
    for f in range(a["formlar"]):
        toplam += 1
        sekilli += f in a["sekil"]
        r = random.Random(f"{a['ad']}-{f}")
        gor, tek, hata = set(), 0, collections.Counter()
        ilk = None
        for _ in range(1500):
            try:
                s = a["fn"](r, f)
                if s is None: raise ValueError("None")
                if f in a["sekil"] and not s.sekil: raise ValueError("şekil yok")
                sec, di = C.secenek_uret(s, r.randrange(5), r)
                k = C.anahtar(s, sec)
                if k in gor: hata["ayni"] += 1; continue
                gor.add(k)
                if ilk is None: ilk = (s, sec, di)
                if s.sekil and ornek:
                    import gorsel as G; G.sekil_kaydet(s.sekil, f"_deneme_{a['ad']}_{f}.png")
                if len(gor) >= 20: break
            except Tekrar: hata["tekrar"] += 1
            except Exception as e:
                hata[type(e).__name__ + ": " + str(e)[:80]] += 1
                if sum(hata.values()) == 1 and not isinstance(e, ValueError): traceback.print_exc(limit=2)
        if len(gor) < 20:
            sorun += 1
            print(f"!! {a['ad']} form {f}: {len(gor)} benzersiz; {dict(hata.most_common(3))}")
        elif ornek and ilk:
            s, sec, di = ilk
            print(f"--- {a['ad']} f{f}: {s.soru}\n   " + " | ".join(sec) + f"  [{C.HARFLER[di]}]\n   " + C.cevap_metni(s, sec, di, False).replace("\n", "\n   "))
print(f"aile formu: {toplam}, şekilli: {sekilli}, sorunlu: {sorun}")
