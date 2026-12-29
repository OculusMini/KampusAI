"""Adım 4 (Kimya) — kullanıcının kendi Kimya setinden kavramsal şablonları 120K kayıt biçimine çevirir.

Kaynak: veri/colab-100k/parca-04.jsonl (kullanıcının 10K Kimya seti; 100K'da kimya_donustur.py ile temizlenmiş: yapay etiketler,
bozuk olumsuzlamalar ve hatalı etiketli öncüller düzeltilmiş, tartışmalı öncüller çıkarılmış).
Seçim: yalnızca öncüllü (I/II/III) ve kavramsal sorular. Şıkları sayısal olan şablonlar alınmaz (yuvarlama hatalı anahtarlar
bulundu: ör. -325/2 = -162,5 yerine -163). Her şablondan kökü farklı 20 soru; 20'den az sorusu olan şablonlar aynı ünitede
20'lik bloklarda birleştirilir (artan sorular atılır).
  python kim_kullanici.py --say           → seçilecek şablon sayılarını yazar
  python kim_kullanici.py --yaz           → sorular_kimya.jsonl'e ekler (uret_kim.py çıktısından sonra çalıştırılır)
"""
from __future__ import annotations

import argparse
import collections
import json
import random
import re

import kim_mufredat as KM
import ortak120k as O
from PIL import Image

KAYNAK = O.EGITIM / "veri" / "colab-100k" / "parca-04.jsonl"
GORSEL_KAYNAK = O.EGITIM / "veri" / "colab-100k"
ONCUL = re.compile(r"(I|II|III|IV|Yalnız I|Yalnız II|Yalnız III|I ve II|I ve III|II ve III|I, II ve III|I, II, III ve IV|II, III ve IV|I, III ve IV|I, II ve IV)")


def _sec(k):
    s = k["secenekler"]
    return eval(s) if isinstance(s, str) else s


def _tip(k):
    s = _sec(k)
    if all(ONCUL.fullmatch(x.strip()) for x in s):
        return "oncul"
    if sum(bool(re.search(r"\d", x)) for x in s) >= 4:
        return "sayisal"
    return "kavram"


def _metin(k):
    c = k["messages"][1]["content"]
    return c if isinstance(c, str) else "\n".join(p.get("text", "") for p in c if p.get("type") == "text")


def _kok(metin):
    """İstek cümlesi ve 'Soru:' başlığı atılmış, şıklardan önceki soru kökü."""
    govde = re.split(r"\n\s*A\)", metin)[0].strip()
    paragraf = govde.split("\n\n")
    if len(paragraf) > 1 and len(paragraf[0]) < 90 and ("?" in paragraf[0] or paragraf[0].rstrip().endswith(":")):
        govde = "\n\n".join(paragraf[1:]).strip()
    return re.sub(r"^Soru:\s*", "", govde).strip()


def _cozum(cevap, kok):
    """Kullanıcı çözümünü ortak biçime çevirir: İstenen → Kullanılacak bilgi → adımlar → seçenek analizi → Sonuç / Doğru cevap."""
    son = re.search(r"\n*Sonuç:.*\nDoğru cevap: [A-E]\s*$", cevap, re.S)
    if not son:
        return None
    govde, kuyruk = cevap[:son.start()], son.group(0).strip()
    ilke = re.search(r"\*\*Kavramsal İlke:\*\*\s*(.+?)(?:\n\n|$)", govde, re.S)
    adim = re.search(r"\*\*Adım Adım Çözüm:\*\*\s*(.+?)(?:\n\n\*\*|$)", govde, re.S)
    analiz = re.search(r"\*\*Seçenek Analizi:\*\*\s*(.+?)(?:\n\n|$)", govde, re.S)
    st = [x.strip() for x in kok.split("\n") if x.strip()]
    if any(re.match(r"^(I|II|III|IV)\.\s", x) for x in st) and not re.match(r"^(I|II|III|IV)\.\s", st[-1]):
        son_s = re.sub(r"\b(\w+?)(ları|leri)(n)?ndan\b", r"\1\2" if False else r"\1\2ndan", st[-1])
        son_s = re.sub(r"\b(\w+?)ların(dan)\b", r"\1lar\2", re.sub(r"\b(\w+?)lerin(den)\b", r"\1ler\2", son_s))
        istenen = f"{st[0].rstrip(':').rstrip()} verilen {son_s[0].lower() + son_s[1:]}" if not re.match(r"^(I|II|III|IV)\.\s", st[0]) else st[-1]
    else:
        istenen = O.istenen_cumlesi(kok)
    satir = [f"**İstenen:** {istenen}"]
    if ilke:
        satir.append(f"**Kullanılacak bilgi:** {ilke.group(1).strip()}")
    if adim:
        for x in adim.group(1).strip().split("\n"):
            x = re.sub(r"^[•\-*]\s*", "", x.strip())
            x = re.sub(r"^(I{1,3}V?)\. öncül \(Doğru\):\s*", r"\1. öncül doğrudur: ", x)
            x = re.sub(r"^(I{1,3}V?)\. öncül \(Yanlış\):\s*", r"\1. öncül yanlıştır: ", x)
            if x:
                satir.append(x)
    if analiz:
        satir.append(analiz.group(1).strip())
    if len(satir) < 3:
        return None
    return "\n".join(f"{i + 1}. {x}" for i, x in enumerate(satir)) + "\n\n" + kuyruk


def _cevap(k):
    c = k["messages"][2]["content"]
    return c if isinstance(c, str) else c[0]["text"]


def bloklar():
    """[(kazanım, tür, [kayıt × 20], kaynak şablonlar)]"""
    S = collections.defaultdict(list)
    for s in open(KAYNAK, encoding="utf-8"):
        k = json.loads(s)
        S[k["sablon_id"]].append(k)
    tam, artan = [], collections.defaultdict(list)
    for sid in sorted(S):
        v = S[sid]
        if _tip(v[0]) == "sayisal":
            continue
        tur = collections.Counter(k["tur"] for k in v).most_common(1)[0][0]
        kod = KM.UNITE_KAZANIM.get(v[0]["unite"])
        if not kod:
            continue
        gor, tek = set(), []
        for k in sorted(v, key=lambda k: k["id"]):
            if k["tur"] != tur or k.get("mod") != "normal":
                continue
            if tur == "gorsel" and k.get("gorsel_tipi") != "sekil":
                continue
            anah = O.norm(_kok(_metin(k))) + "|" + "|".join(sorted(O.norm(x) for x in _sec(k)))      # şık sırası farklı aynı soru tekrar sayılır
            if anah in gor:
                continue
            gor.add(anah)
            tek.append(k)
        if len(tek) >= 20:
            r = random.Random(sid)
            tam.append((kod, tur, r.sample(tek, 20), [sid]))
        else:
            artan[(kod, tur)] += [(sid, k) for k in tek]
    for (kod, tur), liste in sorted(artan.items()):
        for i in range(len(liste) // 20):
            parca = liste[i * 20:(i + 1) * 20]
            tam.append((kod, tur, [k for _, k in parca], sorted({s for s, _ in parca})))
    return tam


def yaz(bas: int = 1):
    secilen = bloklar()
    klasor = O.GORSEL / "KIM"
    klasor.mkdir(parents=True, exist_ok=True)
    kayitlar, sablonlar = [], []
    for i, (kod, tur, liste, kaynak) in enumerate(secilen):
        sid = f"KIM-{bas + i:04d}"
        uno, kmetin, siniflar, program, _ = KM.KAZANIMLAR[kod]
        unite = KM.UNITELER[uno]
        sablonlar.append(dict(sid=sid, aile="kullanici_kimya", form=0, tur=tur, kaynak=kaynak))
        for v, k in enumerate(liste):
            kid = f"{sid}-{v + 1:02d}"
            r = random.Random(kid)
            icerik, gyol = [], ""
            if tur == "gorsel":
                img = next(p["image"] for p in k["messages"][1]["content"] if p.get("type") == "image")
                im = Image.open(GORSEL_KAYNAK / img).convert("RGB")
                if max(im.size) > 768:
                    oran = 768 / max(im.size)
                    im = im.resize((int(im.size[0] * oran), int(im.size[1] * oran)), Image.LANCZOS)
                yol = klasor / f"{kid}.jpg"
                im.save(yol, quality=88)
                gyol = str(yol.relative_to(O.VERI)).replace("\\", "/")
                icerik.append({"type": "image", "image": gyol})
            metin = _metin(k).strip()
            sec = _sec(k)
            icerik.append({"type": "text", "text": metin})
            kok = O.sayi_eki_duzelt(_kok(metin))
            metin = O.sayi_eki_duzelt(metin)
            cozum = _cozum(O.sayi_eki_duzelt(_cevap(k).strip()), kok)
            if cozum is None:
                raise SystemExit(f"{k['id']}: çözüm biçimi tanınmadı")
            kayitlar.append({
                "id": kid, "kayit_turu": "soru", "ders": "kimya", "adim": "04", "sinif": int(k.get("sinif") or siniflar[0]), "siniflar": siniflar,
                "unite": unite["ad"], "maarif_tema": unite["maarif_tema"], "kazanim_kodu": kod, "kazanim": kmetin, "resmi_kod": "", "program": program,
                "sablon_id": sid, "aile": "kullanici_kimya", "kaynak_form": k["sablon_id"], "kaynak_id": k["id"], "form": v % 3, "varyasyon": v + 1,
                "varyasyon_turu": ["kullanici_seti"], "tur": tur, "gorsel_tipi": "sekil" if tur == "gorsel" else "", "sunum": "sekil" if tur == "gorsel" else "",
                "gorsel": gyol, "gorsel_tanim": None, "zorluk": int(k.get("zorluk") or 3), "beceri": "beceri_temelli" if tur == "gorsel" or _tip(k) == "kavram" else "islemsel",
                "bilgi_ids": [], "bilgi_aday": "", "soru_koku": kok, "secenekler": sec, "cevap": k["cevap"], "mod": "normal",
                "dogrulama": {"yontem": "kullanici_seti", "durum": "gecti"}, "ayrim": "atanmadi",
                "messages": [{"role": "system", "content": [{"type": "text", "text": O.sistem_istemi(r)}]},
                             {"role": "user", "content": icerik},
                             {"role": "assistant", "content": [{"type": "text", "text": cozum}]}],
            })
    return kayitlar, sablonlar


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--say", action="store_true")
    ap.add_argument("--yaz", action="store_true")
    a = ap.parse_args()
    if a.say:
        b = bloklar()
        print(len(b), "şablon;", collections.Counter(t for _, t, _, _ in b), collections.Counter(k for k, _, _, _ in b))
        return
    kl = O.adim_klasoru("04")
    kendi = O.jsonl_oku(kl / "sorular_kimya.jsonl")
    kendi_sab = json.loads((kl / "sablonlar_kimya.json").read_text(encoding="utf-8"))
    kayit, sab = yaz(1)
    assert not ({k["sablon_id"] for k in kendi} & {s["sid"] for s in sab}), "şablon kimlikleri çakışıyor"
    O.jsonl_yaz(kl / "sorular_kimya.jsonl", sorted(kendi + kayit, key=lambda k: k["id"]))
    (kl / "sablonlar_kimya.json").write_text(json.dumps(sorted(sab + kendi_sab, key=lambda x: x["sid"]), ensure_ascii=False, indent=1), encoding="utf-8")
    O.ilerleme(f"Kimya: kullanıcı setinden {len(sab)} kavramsal şablon ({len(kayit)} soru) eklendi; toplam {len(kendi) + len(kayit)} soru.")


if __name__ == "__main__":
    main()
