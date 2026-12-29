"""Kalite kontrol örneklemi üretir: python qa_ornek.py --adim 01 --tur 2"""
import argparse
import collections
import random

import ortak120k as O


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adim", default="01")
    ap.add_argument("--tur", default="2")
    a = ap.parse_args()
    klasor = O.adim_klasoru(a.adim)
    sorular = [k for p in sorted(klasor.glob("sorular_*.jsonl")) if not p.name.endswith(".uretici.jsonl") for k in O.jsonl_oku(p)]
    bilgiler = [k for p in sorted(klasor.glob("bilgiler_*.jsonl")) for k in O.jsonl_oku(p)]
    r = random.Random(f"qa-{a.adim}-{a.tur}")
    grup = collections.defaultdict(list)
    for k in sorular:
        grup[(k["kazanim_kodu"], k.get("cozum_kaynagi", "uretici"))].append(k)
    sec = []
    for (kod, kaynak), liste in sorted(grup.items()):
        sec += r.sample(liste, min(len(liste), 5 if kaynak == "oz_damitma" else 3))
    gorselli = [k for k in sorular if k["tur"] == "gorsel"]
    sec += r.sample(gorselli, 12)
    sec = list({k["id"]: k for k in sec}.values())
    el = [k for k in bilgiler if k["dogrulama"]["yontem"] == "tanim_teorem"]
    hes = r.sample([k for k in bilgiler if k["dogrulama"]["yontem"] == "hesap"], 40)
    L = [f"# Kalite kontrol örneklemi — Adım {a.adim}, {a.tur}. tur", "",
         f"## A) {len(sec)} soru (öğrenme çıktısı × çözüm kaynağı tabakalı + 12 görselli)", ""]
    for k in sec:
        L.append(f"### {k['id']} · {k['kazanim_kodu']} · {k['tur']} {k['sunum']} · görsel: {k['gorsel'] or '-'} · cevap {k['cevap']} · kaynak: {k.get('cozum_kaynagi', 'uretici')}")
        L.append("**Kullanıcı:** " + k["messages"][1]["content"][-1]["text"])
        L.append("**Yanıt:** " + k["messages"][2]["content"][0]["text"])
        L.append("")
    L += ["", f"## B) Elle yazılmış bilgiler ({len(el)})", ""] + [f"- {k['id']} [{k['anahtar']}] {k['bilgi']} || {k['aciklama']}" for k in el]
    L += ["", f"## C) Hesaplanmış bilgi örneklemi ({len(hes)})", ""] + [f"- {k['id']} {k['bilgi']} || {k['aciklama']}" for k in hes]
    yol = O.RAPOR / f"qa_ornek_adim{a.adim}_tur{a.tur}.md"
    yol.write_text("\n".join(L), encoding="utf-8")
    print(yol, len(sec), len(el), len(hes))


if __name__ == "__main__":
    main()
