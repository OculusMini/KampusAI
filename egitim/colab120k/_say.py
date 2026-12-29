import sys, multiprocessing as mp, json, collections
import uret_genel as U
def main(adim):
    A = U.aileleri_yukle(); MM = U.MM
    isler = [(ad, f) for ad, x in A.items() if MM.AILE_KAZANIM.get(ad) and MM.KAZANIMLAR[MM.AILE_KAZANIM[ad]][4] == adim for f in range(x["formlar"])]
    with mp.Pool(12) as h:
        s = h.map(U.kapasite, isler, chunksize=4)
    kap = {(a, f): n for a, f, n, _ in s}; isk = {(a, f): i for a, f, _, i in s}
    sec = {}; elen = 0
    for k in sorted(kap):
        if kap[k] < U.KAPASITE_ESIGI or k in U.ELLE_YASAK: continue
        if any(len(isk[k] & v) / max(1, min(len(isk[k]), len(v))) >= 0.3 for v in sec.values()):
            elen += 1; continue
        sec[k] = isk[k]
    by = collections.Counter(MM.AILE_KAZANIM[a] for a, f in sec)
    gor = sum(1 for a, f in sec if f in A[a]["sekil"])
    print("kullanılabilir", len(sec), "görsel", gor, "elenen", elen, dict(sorted(by.items())))
if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--adim") + 1])
