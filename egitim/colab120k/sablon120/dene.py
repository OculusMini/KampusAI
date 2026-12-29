"""Yeni aileleri dener: her form için kapasite ve örnek. python -m sablon120.dene mat2_veri"""
import importlib, random, sys, collections
sys.path.insert(0, r"C:\Users\alper\KampusAI-Dev\egitim\colab120k")
import ortak120k as O
C = O.C
mod = importlib.import_module("sablon120." + sys.argv[1])
from sablon120.mat2y import KAYIT
goster = len(sys.argv) > 2
for a in KAYIT.aileler:
    if a["fn"].__module__ != mod.__name__:
        continue
    for f in range(a["formlar"]):
        r = random.Random(f"{a['ad']}-{f}")
        gor, hata = set(), collections.Counter()
        ornek = None
        for _ in range(1500):
            if len(gor) >= 30: break
            try:
                s = a["fn"](r, f)
                sec, di = C.secenek_uret(s, r.randrange(5), r)
            except Exception as e:
                hata[type(e).__name__ + ":" + str(e)[:40]] += 1; continue
            if (f in a["sekil"]) != bool(s.sekil): hata["sekil_uyumsuz"] += 1
            gor.add(C.anahtar(s, sec))
            ornek = (s, sec, di)
        durum = "OK " if len(gor) >= 24 else "DAR"
        print(f"{durum} {a['ad']}/{f}: {len(gor)} {dict(hata.most_common(2)) if len(gor) < 24 or 'sekil_uyumsuz' in hata else ''}")
        if goster and ornek:
            s, sec, di = ornek
            print("   ", s.soru[:220].replace("\n", " "), "| şıklar:", sec, "| doğru:", "ABCDE"[di], "| çözüm:", " / ".join(s.cozum)[:260])
