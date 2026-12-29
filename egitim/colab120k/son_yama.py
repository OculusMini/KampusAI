"""23.12 son metin yamaları (üretici denetimi bulguları), bütün adımların soru ve bilgi kayıtlarına uygulanır:
1) 'İstenen' adımı öncül (III. …) yerine sorunun kendisini yazsın.
2) Eşleştirme (I–II–III) sorularında 'Yanlış: <doğru bilgi>' karışıklığı: verilen bilgi ile doğrusu ayrı yazılır.
3) Kimya orbital gösterimi: 1s'deki 1'in düşmesi ($s^{2} 2s^{2}$ → $1s^{2} 2s^{2}$).
4) Küçük yazım düzeltmeleri (Itme → İtme, Iş → İş, piramitdir → piramittir).
Kullanım: python son_yama.py  (yalnızca rapor: --kuru)"""
import collections
import glob
import json
import re
import sys

import ortak120k as O

ROMA = ["I", "II", "III"]
OLCEKLI = {"tablo", "fonksiyon", "cubuk", "venn", "akis", "cizgi", "pasta", "sayi_dogrusu", "histogram", "kutu", "nokta", "grafik", "koordinat", None}
KURU = "--kuru" in sys.argv
say = collections.Counter()


def metinler(k):
    for m in k.get("messages", [])[1:]:
        for p in m["content"]:
            if p.get("type") == "text":
                yield p


def orbital(t: str) -> str:
    def duz(m):
        ic = m.group(1)
        if re.search(r"[2-7][spdf](\^|,|\s|$)", ic):
            ic = re.sub(r"(^|[\s(,])s(\^|,)", r"\g<1>1s\2", ic)
        return "$" + ic + "$"
    return re.sub(r"\$([^$]+)\$", duz, t)


YAZIM = [(re.compile(r"\bItme"), "İtme"), (re.compile(r"\bIş\b"), "İş"), (re.compile(r"\bIvme"), "İvme"),
         (re.compile(r"piramitdir"), "piramittir")]


def yazim(t: str) -> str:
    t = re.sub(r"(?<![.])\.\.(?![.])", ".", t).replace('""', '"').replace("bir ide ", "bir ilde ").replace("Almanya'nın birleşmesi", "Almanya'nın yeniden birleşmesi").replace("etken cümlenin zamanı", "edilgen cümlenin zamanı").replace("Etken cümlenin zamanı", "Edilgen cümlenin zamanı")
    for d, y in YAZIM:
        t = d.sub(y, t)
    return t


def roma_ciftleri(k):
    """Sorudaki ya da 'Verilenler' satırındaki I/II/III eşleştirmeleri: [(ad, verilen)]"""
    kaynak = k["soru_koku"] + "\n" + k["messages"][2]["content"][0]["text"]
    cift = {}
    for r_, ad, deg in re.findall(r"(?:^|\n|; |\*\* )(I{1,3})\. ([^–\n;]+?) – ([^\n;]+?)(?=;|\.\n|\.$|\n|$)", kaynak):
        cift.setdefault(r_, (ad.strip(), deg.strip().rstrip(".")))
    return [cift.get(r_) for r_ in ROMA]


def cevap_yamasi(k):
    p = k["messages"][2]["content"][0]
    t = p["text"]
    yeni = t
    # 1) İstenen
    m = re.search(r"^1\. \*\*İstenen:\*\* (.+)$", yeni, re.M)
    if m:
        dogru = O.istenen_cumlesi(O.latex_temizle(k["soru_koku"]))
        eski = m.group(1).strip()
        if dogru and eski != dogru and dogru.rstrip().endswith("?") and (not eski.rstrip().endswith("?") or (eski.endswith(dogru) and len(eski) > len(dogru)) or (dogru.endswith(eski) and len(dogru) > len(eski))):
            yeni = yeni[:m.start(1)] + dogru + yeni[m.end(1):]
            say["istenen"] += 1
    # 2) eşleştirme açıklamaları
    if re.search(r"^\d+\. (Doğru|Yanlış): ", yeni, re.M) and "eşleştirme" in k["soru_koku"]:
        ciftler = roma_ciftleri(k)
        satirlar = yeni.split("\n")
        sira = 0
        for i, s in enumerate(satirlar):
            mm = re.match(r"^(\d+)\. (Doğru|Yanlış): (.+)$", s)
            if not mm or sira >= 3:
                continue
            cf = ciftler[sira]
            govde = mm.group(3)
            if mm.group(2) == "Doğru":
                satirlar[i] = f"{mm.group(1)}. {ROMA[sira]} doğru: {govde}"
            elif cf and govde.startswith(cf[0] + ": "):
                dogrusu = govde[len(cf[0]) + 2:].rstrip(".")
                satirlar[i] = f"{mm.group(1)}. {ROMA[sira]} yanlış: {cf[0]} için verilen \"{cf[1]}\" bilgisi doğru değildir; doğrusu: {dogrusu}."
            else:
                satirlar[i] = f"{mm.group(1)}. {ROMA[sira]} yanlış: {govde}"
            sira += 1
        y2 = "\n".join(satirlar)
        if y2 != yeni:
            say["eslestirme"] += 1
            yeni = y2
    if yeni != t:
        p["text"] = yeni
        return True
    return False


def main():
    for f in sorted(glob.glob(str(O.VERI / "adim*" / "sorular_*.jsonl"))):
        if "uretici" in f:
            continue
        kayitlar = O.jsonl_oku(f)
        degisti = False
        for k in kayitlar:
            once = json.dumps(k, ensure_ascii=False)
            if k.get("mod") == "normal":
                cevap_yamasi(k)
            gt = k.get("gorsel_tanim") or {}
            if k["ders"] in ("matematik", "fizik") and isinstance(gt, dict) and gt.get("cizim") not in OLCEKLI \
                    and "ölçekli değildir" not in k["soru_koku"]:
                eski = k["soru_koku"]
                k["soru_koku"] = eski.rstrip() + " (Şekil ölçekli değildir.)"      # 5) şematik çizim: etiketli değerler esas alınır
                for p in k["messages"][1]["content"]:
                    if p.get("type") == "text" and eski in p["text"]:
                        p["text"] = p["text"].replace(eski, k["soru_koku"], 1)
                say["olcek_notu"] += 1
            k["soru_koku"] = yazim(orbital(k["soru_koku"]))
            k["secenekler"] = [yazim(orbital(x)) for x in k["secenekler"]]
            for p in metinler(k):
                p["text"] = yazim(orbital(p["text"]))
            if json.dumps(k, ensure_ascii=False) != once:
                degisti = True
                say["kayit"] += 1
        if degisti and not KURU:
            O.jsonl_yaz(__import__("pathlib").Path(f), kayitlar)
    for f in sorted(glob.glob(str(O.VERI / "adim*" / "bilgiler_*.jsonl"))):
        kayitlar = O.jsonl_oku(f)
        degisti = False
        for k in kayitlar:
            once = json.dumps(k, ensure_ascii=False)
            for alan in ("bilgi", "baslik"):
                if isinstance(k.get(alan), str):
                    k[alan] = yazim(orbital(k[alan]))
            for p in metinler(k):
                p["text"] = yazim(orbital(p["text"]))
            if json.dumps(k, ensure_ascii=False) != once:
                degisti = True
                say["bilgi_kayit"] += 1
        if degisti and not KURU:
            O.jsonl_yaz(__import__("pathlib").Path(f), kayitlar)
    print(dict(say))
    if not KURU:
        O.ilerleme(f"Son metin yamaları uygulandı: {dict(say)}")


if __name__ == "__main__":
    main()
