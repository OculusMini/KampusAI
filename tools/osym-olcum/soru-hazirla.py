"""ÖSYM kitapçıklarından (PDF) ölçüm soru setini hazırlar.

Sorular ÖSYM'nin telif hakkı altındadır: çıktı yalnız egitim/veri/yks/olcum/ altına yazılır.
Bu klasör .gitignore içindedir; GitHub'a, siteye ya da uygulama paketine girmez.

Kullanım:  python tools/osym-olcum/soru-hazirla.py [--ders-basina 30]
Girdi:     egitim/veri/yks/kitapciklar/"2026 tyt.pdf", "2026 ayt.pdf" ... (cevap anahtarı PDF'in sonunda)
Çıktı:     egitim/veri/yks/olcum/sorular.jsonl ve gorseller/
"""
import argparse
import hashlib
import json
import re
import shutil
import sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pdfplumber

KOK = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOK / "egitim" / "scripts"))
from yks_ayikla import cevap_anahtari, duz, sorular  # noqa: E402

KITAPCIK = KOK / "egitim" / "veri" / "yks" / "kitapciklar"
CIKTI = KOK / "egitim" / "veri" / "yks" / "olcum"
KONULAR = Path(__file__).with_name("konular.json")
DERSLER = ["fizik", "kimya", "matematik", "biyoloji", "turkce"]
ORTAK_PARCA = re.compile(r"(\d+)\s*[-–]\s*(\d+)\.\s*soruları\s+aşağıdaki", re.I)


def ders_bul(sinav, bolum, no):
    """js/data/yks-archive.js içindeki resmî soru aralıkları."""
    if bolum in ("TEM", "MAT"):
        return "matematik"
    if bolum == "TÜR":
        return "turkce"
    if bolum == "FEN":
        sinir = (7, 14) if sinav == "TYT" else (14, 27)
        return "fizik" if no <= sinir[0] else "kimya" if no <= sinir[1] else "biyoloji"
    return None


ALT = str.maketrans("0123456789+-–=()", "₀₁₂₃₄₅₆₇₈₉₊₋₋₌₍₎")
UST = str.maketrans("0123456789+-–=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾")


def simge(metin, ust):
    """Alt/üst simgeyi düz yazıda kayıpsız gösterir: H₂O, Na⁺, 10⁻⁴; harf ise t_K, x^n."""
    if metin == "\uf06c":      # açısal momentum simgesi (ℓ) yazı tipinde biraz kayık durur
        return "ℓ"
    if ust and metin == "o":
        return "°"
    if re.fullmatch(r"[0-9+\-–=()]+", metin):
        return metin.translate(UST if ust else ALT)
    return ("^" if ust else "_") + (metin if len(metin) == 1 else "(" + metin + ")")


def uzun(harfler):
    """Satırda bitişik en az 5 harf var mı (gerçek yazı satırı mı)"""
    return any(len(k) >= 5 for k in "".join(h["text"] for h in harfler).split())


def duz_metin(harfler):
    """Harf konumlarından metni kurar. Dönen: (metin, kayıp nedeni ya da boş)

    pdfplumber'ın hazır metni alt simgeleri ayrı satıra atıyor ("H O … 2"); bozuk soruyla model ölçülmez.
    """
    satirlar = defaultdict(list)
    for h in harfler:
        satirlar[round(h["top"] * 2) / 2].append(h)
    # Yakın konumları (yarım punto) tek satır say
    birlesik = []
    for y in sorted(satirlar):
        if birlesik and y - birlesik[-1][0] < 1.2:
            birlesik[-1][1].extend(satirlar[y])
        else:
            birlesik.append([y, list(satirlar[y])])
    ana, kayan = [], []
    for y, hs in birlesik:
        hs.sort(key=lambda h: h["x0"])
        parcalar, son = [], None
        for h in hs:
            if son is None or h["x0"] - son["x1"] > 1.5:
                parcalar.append([])
            parcalar[-1].append(h)
            son = h
        kalan = []
        for p in parcalar:
            dolu = [h for h in p if h["text"].strip()]
            if not dolu:
                continue
            bag = None
            if len(dolu) <= 6:
                for y2, hs2 in birlesik:
                    fark = y - y2
                    if not 1.2 <= abs(fark) <= 6 or sum(1 for h in hs2 if h["text"].strip()) <= len(dolu):
                        continue
                    # "C₂H₂"deki H, iki alt simgeye bağlanmasın: simge ya bağlandığı harften küçüktür
                    # ya da kendi satırında hiç uzun parça yokken karşı satırda vardır.
                    ayri = not uzun(hs) and uzun(hs2)
                    yakin = [h for h in hs2 if h["text"].strip() and (ayri or h["size"] > dolu[0]["size"] + 0.3) and
                             (-1.5 <= dolu[0]["x0"] - h["x1"] <= 2.5 or -1.5 <= h["x0"] - dolu[-1]["x1"] <= 2.5)]
                    if yakin and (bag is None or abs(fark) < abs(bag[1])):
                        bag = (y2, fark)
            if bag:
                kayan.append((bag[0], dolu[0]["x0"], dolu[-1]["x1"], simge("".join(h["text"] for h in dolu), bag[1] < 0)))
            else:
                kalan.extend(p)
        if kalan:
            ana.append((y, kalan))
    neden, cikti = "", []
    yerlesen = 0
    for y, hs in ana:
        ogeler = [(h["x0"], h["x1"], h["text"]) for h in hs]
        ekler = [(a, b, t) for y2, a, b, t in kayan if y2 == y]
        yerlesen += len(ekler)
        ogeler = sorted(ogeler + ekler, key=lambda o: o[0])
        satir, x = "", None
        for a, b, t in ogeler:
            if x is not None and a - x > 1.5 and not satir.endswith(" ") and t.strip():
                satir += " "
            satir += t
            x = b
        satir = re.sub(r"\s+", " ", satir).strip()
        # Altı çizili sözcüğün altına yazılan I, II, III yazıda yerini kaybeder
        if re.fullmatch(r"(?:[IVX]{1,4}\s*)+", satir):
            neden = "altı çizili numara"
        if satir:
            cikti.append(satir)
    butun = re.sub(r"(?:(?<=\s)|^)[A-E]\)", " ", "\n".join(cikti))
    if any(len(satir) <= 2 or re.fullmatch(r"[-–+\d\s]+", satir) for satir in cikti) or butun.count("(") != butun.count(")") or butun.count("[") != butun.count("]") \
            or re.search(r"[_^]\(|[_^][^A-Za-zℓ]|(?:^|\s)[₀-₉⁰-⁹⁺⁻]+(?:\s|$)", butun):
        neden = "simge yerinden kaymış"
    if yerlesen != len(kayan):
        neden = "yeri bulunamayan simge"
    ozel = {c for c in "".join(cikti) if "\ue000" <= c <= "\uf8ff" and c not in "\uf0b7\uf06c"}
    if ozel:
        neden = "tanınmayan simge " + " ".join(f"{ord(c):04x}" for c in sorted(ozel))
    metin = "\n".join(cikti).replace("\uf0b7", "•").replace("\uf06c", "ℓ")
    return metin, neden


def oku(pdf_yolu, gecici):
    m = re.search(r"(\d{4})\s*(tyt|ayt)", pdf_yolu.name, re.I)
    if not m:
        return []
    yil, sinav = m.group(1), m.group(2).upper()
    with pdfplumber.open(pdf_yolu) as pdf:
        anahtar = cevap_anahtari(pdf, sinav)
        kayitlar = sorular(pdf, sinav, yil, gecici, anahtar)
        # Ortak parçalı sorular tek başına sorulamaz (parça önceki sorunun kutusunda kalır).
        disla = set()
        for sayfa in pdf.pages:
            metin = sayfa.filter(duz).extract_text() or ""
            kod = re.search(r"\d{4}-(?:TYT|AYT)/([A-ZÇĞİÖŞÜ0-9-]+)", metin)
            for a, b in ORTAK_PARCA.findall(metin):
                disla |= {(kod.group(1), n) for n in range(int(a), int(b) + 1)} if kod else set()
        # Şekilsiz sorularda metni harf konumlarından yeniden kur; kayıp varsa soru fotoğraf olarak sorulur.
        for k in kayitlar:
            if k["gorsel"] or not ders_bul(sinav, k["bolum"], k["no"]):
                continue
            parca = pdf.pages[k["sayfa"] - 1].crop(k["kutu"])
            metin, neden = duz_metin(parca.filter(duz).chars)
            if not neden:
                k["metin"] = metin
            else:
                k["neden"] = neden
                k["gorsel"] = f"gorseller/{k['id']}.png"
                parca.to_image(resolution=150).save(str(gecici / k["gorsel"]))
    out = []
    for k in kayitlar:
        ders = ders_bul(sinav, k["bolum"], k["no"])
        if not ders or not k["cevap"] or (k["bolum"], k["no"]) in disla or ORTAK_PARCA.search(k["metin"]):
            continue
        sik = set(re.findall(r"(?:^|\s)([A-E])\)", k["metin"]))
        tip = "fotograf" if k["gorsel"] else "metin"
        if tip == "metin" and sik != set("ABCDE"):
            continue      # şıkları eksik okunan metin sorusu ölçüme giremez
        out.append({
            "kimlik": k["id"], "yil": k["yil"], "sinav": sinav, "ders": ders, "konu": "", "tip": tip,
            "metin": re.sub(r"^\d+\.\s*", "", k["metin"]) if tip == "metin" else "", "gorsel": k["gorsel"],
            "dogru": k["cevap"],
            "kaynak": f"ÖSYM, {yil} YKS {sinav} Temel Soru Kitapçığı, soru {k['no']} (PDF s. {k['sayfa']})",
            "_ham": k["metin"], "_neden": k.get("neden", ""),
        })
    return out


def sirala(k):
    """Seçim rastgele ama her bilgisayarda aynı: kimliğin özeti."""
    return hashlib.sha256(("kampusai-osym-1:" + k["kimlik"]).encode()).hexdigest()


def sec(havuz, adet):
    """Yarısı metin, yarısı fotoğraf; yıl ve sınav türleri sırayla. Bir tip yetmezse diğeri tamamlar."""
    secilen = []
    kuyruk = {}
    for tip in ("metin", "fotograf"):
        gruplar = defaultdict(list)
        for k in sorted((x for x in havuz if x["tip"] == tip), key=sirala):
            gruplar[(k["yil"], k["sinav"])].append(k)
        sira = []
        while any(gruplar.values()):
            for g in sorted(gruplar, reverse=True):
                if gruplar[g]:
                    sira.append(gruplar[g].pop(0))
        kuyruk[tip] = sira
    metin = min(adet // 2, len(kuyruk["metin"]))
    foto = min(adet - metin, len(kuyruk["fotograf"]))
    metin = min(adet - foto, len(kuyruk["metin"]))
    secilen = kuyruk["metin"][:metin] + kuyruk["fotograf"][:foto]
    return secilen


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--ders-basina", type=int, default=30)
    p.add_argument("--havuz", action="store_true", help="yalnız sayıları göster, dosya yazma")
    arg = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    pdfler = sorted(KITAPCIK.glob("*.pdf"))
    if not pdfler:
        raise SystemExit(f"PDF bulunamadı: {KITAPCIK}")
    gecici = CIKTI / "_ayiklama"
    with ProcessPoolExecutor(max_workers=min(4, len(pdfler))) as islemler:
        havuz = [k for liste in islemler.map(oku, pdfler, [gecici] * len(pdfler)) for k in liste]
    print("Havuz:", dict(Counter((k["ders"], k["tip"]) for k in havuz)))
    if arg.havuz:
        for k in havuz:
            if k["_neden"]:
                print(k["kimlik"], "→ fotoğraf:", k["_neden"])
        return
    konular = json.loads(KONULAR.read_text(encoding="utf-8")) if KONULAR.exists() else {}
    secilen = []
    for ders in DERSLER:
        grup = sec([k for k in havuz if k["ders"] == ders], arg.ders_basina)
        if len(grup) < arg.ders_basina:
            print(f"UYARI: {ders} için {arg.ders_basina - len(grup)} soru eksik.")
        secilen += grup
    gorsel = CIKTI / "gorseller"
    gorsel.mkdir(parents=True, exist_ok=True)
    kalacak = {Path(k["gorsel"]).name for k in secilen if k["gorsel"]}
    for eski in gorsel.glob("20*.png"):      # önceki seçimden kalan, artık kullanılmayan kırpıntılar
        if eski.name not in kalacak:
            eski.unlink()
    with open(CIKTI / "sorular.jsonl", "w", encoding="utf-8", newline="\n") as f:
        for k in secilen:
            k.pop("_ham")
            k.pop("_neden")
            k["konu"] = konular.get(k["kimlik"], "")
            if k["gorsel"]:
                shutil.copyfile(gecici / k["gorsel"], CIKTI / k["gorsel"])
            f.write(json.dumps(k, ensure_ascii=False) + "\n")
    print("Seçilen:", len(secilen), dict(Counter((k["ders"], k["tip"]) for k in secilen)))
    print("Konusu boş:", sum(not k["konu"] for k in secilen), "→", CIKTI / "sorular.jsonl")


if __name__ == "__main__":
    main()
