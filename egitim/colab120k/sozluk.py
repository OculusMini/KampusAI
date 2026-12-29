"""Türkçe sözcük denetimi: modelin yazdığı çözümlerde var olmayan sözcükleri bulur ('ilelekle', 'Paylalar', 'hesapleyelim').

Dağarcık projedeki güvenilir metinlerden çıkarılır (100K setinin üretici metinleri, uygulama içeriği, bilgiler). Bir sözcük;
dağarcıkta varsa ya da 'bilinen kök + bilinen ek' olarak bölünebiliyorsa geçerli sayılır. Ekler de dağarcıktan öğrenilir.
python sozluk.py  →  sema/sozluk.json
"""
import collections
import json
import re

import ortak120k as O

SOZCUK = re.compile(r"[a-zçğıöşüâîû]+")
YOL = O.SEMA / "sozluk.json"


def temizle(t: str) -> str:
    t = re.sub(r"\$\$.*?\$\$|\$[^$]*\$|`[^`]*`|\\[a-zA-Z]+", " ", t, flags=re.S)
    return O.tr_kucuk(t).replace("’", "'")


def sozcukler(t: str):
    """Kesme işaretinden sonraki ekler ve 3 harften kısa sözcükler atılır."""
    t = re.sub(r"'[a-zçğıöşü]+", " ", temizle(t))
    return [w for w in SOZCUK.findall(t) if len(w) >= 4]


def olustur():
    say = collections.Counter()
    for k in O.jsonl_oku(O.EGITIM / "veri" / "colab-100k" / "birlesik" / "egitim.jsonl"):
        for m in k["messages"][1:]:
            for p in m["content"]:
                if p.get("type") == "text":
                    say.update(set(sozcukler(p["text"])))
    for p in (O.EGITIM.parent / "js" / "data" / "content").rglob("*.js"):
        say.update(sozcukler(p.read_text(encoding="utf-8", errors="ignore")))
    for ad in sorted(p.name[4:] for p in O.VERI.glob("adim[0-9][0-9]")):
        kl = O.adim_klasoru(ad)
        for k in [x for f in kl.glob("bilgiler_*.jsonl") for x in O.jsonl_oku(f)]:
            say.update(set(sozcukler(k["bilgi"] + " " + k["aciklama"])))
        for k in [x for f in kl.glob("sorular_*.jsonl") if ".uretici" not in f.name for x in O.jsonl_oku(f)]:
            say.update(set(sozcukler(k["soru_koku"])))
            if k.get("cozum_kaynagi") != "oz_damitma":
                say.update(set(sozcukler(k["messages"][2]["content"][0]["text"])))
    kok = {w for w, n in say.items() if n >= 2}
    ek = collections.Counter()
    for w in kok:
        for i in range(3, len(w)):
            if w[:i] in kok:
                ek[w[i:]] += 1
    ekler = {e for e, n in ek.items() if n >= 8 and len(e) <= 12}
    O.SEMA.mkdir(parents=True, exist_ok=True)
    YOL.write_text(json.dumps({"kok": sorted(kok), "ek": sorted(ekler)}, ensure_ascii=False), encoding="utf-8")
    return kok, ekler


_V = None


def yukle():
    global _V
    if _V is None:
        d = json.loads(YOL.read_text(encoding="utf-8"))
        _V = (set(d["kok"]) | set(d.get("elle", [])), set(d["ek"]))
    return _V


def bilinir(w: str) -> bool:
    kok, ek = yukle()
    return w in kok or any(w[:i] in kok and w[i:] in ek for i in range(len(w) - 1, 2, -1))


def bilinmeyenler(t: str) -> list[str]:
    return [w for w in dict.fromkeys(sozcukler(t)) if not bilinir(w)]


if __name__ == "__main__":
    k, e = olustur()
    print("kök", len(k), "ek", len(e))
