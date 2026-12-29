"""Kullanıcının hazırladığı 10K Kimya veri setini temizler ve 90K setin kayıt biçimine dönüştürür.

Girdi : veri/kimya-gelen/kimya_maarif_10k_aaa.jsonl (+ images/kimya/...)
Çıktı : veri/colab-100k/parca-04.jsonl, veri/colab-100k/images/kimya/..., rapor/adim-04-kimya-temizlik.md

Yapılanlar (içerik üretilmez; yalnızca temizlik, düzeltme ve biçim dönüşümü):
  1. Yapay etiketler ("Senaryo #7-13", "Varyasyon #31-10", "(Deney serisi 34)") silinir.
  2. Soruya bilgi katmayan ön ekler ("Deneysel veriler ışığında incelenen ...") ve kalıp
     parantez notları ("(Bilimsel veriler doğrultusunda değerlendiriniz.)" ...) silinir.
  3. Bozuk yazımlar düzeltilir (mEB, birleşik noktalı i, "Derinliği bilinen titrant" ...).
  4. Dil bilgisi bozuk olumsuzlamalar anlamı (ve doğru/yanlış etiketi) korunarak düzeltilir.
  5. Hatalı etiketli öncül düzeltilir; cevap öncül etiketlerinden yeniden hesaplanır.
  6. Bilimsel olarak tartışmalı öncül içeren sorular çıkarılır.
  7. Temizlik sonrası birebir aynı (kök + şıklar) sorular tekilleştirilir.
  8. Kayıtlar uygulamanın sistem istemi, istek biçimi ve "Sonuç / Doğru cevap" son satırlarına çevrilir.
"""
import collections
import hashlib
import json
import random
import re
import shutil
from pathlib import Path

import cekirdek as C

KOK = Path(__file__).resolve().parent
GIRDI = KOK.parent / "veri" / "kimya-gelen"
CIKTI = C.VERI
HARF = "ABCDE"

ONEKLER = ["Deneysel veriler ışığında incelenen ", "Bilimsel sorgulama sürecinde incelenen ", "Kavramsal analiz kapsamında değerlendirilen ",
           "Nicel ve nitel yönleriyle ele alınan ", "Öğretim programı kazanımları doğrultusunda ", "Standart koşullar altında incelenen ",
           "Kimyasal süreç analizi bağlamında ", "Laboratuvar uygulamasında ele alınan "]
GURULTU_PARANTEZ = ["(Standart laboratuvar koşulları esas alınacaktır.)", "(Bilimsel veriler doğrultusunda değerlendiriniz.)",
                    "(MEB Maarif Modeli kavramsal çerçevesine göre yorumlayınız.)", "(Sistematik kimya ilkelerine göre yanıtlayınız.)",
                    "(Ölçüm belirsizlikleri ihmal edilmiştir.)", "(Tepkime ve denge koşulları sabit sıcaklıkta incelenmektedir.)",
                    "(Verilen tüm türlerin ideal davrandığı varsayılacaktır.)"]

# Dil bilgisi bozuk olumsuzlamalar → anlamı ve etiketi korunan düzgün ifade
METIN_DUZELT = {
    "Deneysel verilerin tutarlılığı için sıcaklık, basınç ve derişim koşulları birlikte değerlendirilmeli değildir.":
        "Deneysel verilerin tutarlılığı için sıcaklık, basınç ve derişim koşullarının birlikte değerlendirilmesine gerek yoktur.",
    "Dengede [ürün] = [giren] olmak zorunda değil değildir.": "Dengede ürün ve giren derişimleri birbirine eşit olmak zorundadır.",
    "Endotermik çözünmede sıcaklık artışı Kçç'yi büyü değildir.": "Endotermik çözünmede sıcaklık artışı Kçç'yi küçültür.",
    "Eşit derişimli kuvvetli asit, zayıf asitten daha iyi elektrik ile değildir.": "Eşit derişimli kuvvetli asit, zayıf asitten daha az elektrik iletir.",
    "Farklı sıcaklıklarda Ksu değiştiği için pH + pOH toplamı 14'ten aynıdır.": "Farklı sıcaklıklarda Ksu değişse de pH + pOH toplamı her zaman 14'tür.",
    "Her çarpışma ürün vermez; tanecikler yeterli kinetik enerjiye ve uygun uzaysal yönelime sahip olmalı değildir.":
        "Her çarpışma ürün verir; taneciklerin yeterli kinetik enerjiye ve uygun uzaysal yönelime sahip olması gerekmez.",
    "Kçç = s² olduğundan molar çözünürlük s = √Kçç' değildir.": "Kçç = s² olduğundan molar çözünürlük s = Kçç² olur.",
    "Nötralleşme sırasında harcanan baz miktarı başlangıç [H⁺]'a değil toplam asit molüne bağlı değildir.":
        "Nötralleşme sırasında harcanan baz miktarı toplam asit molüne değil, yalnızca başlangıç [H⁺] değerine bağlıdır.",
    "Aynı pH'ı sağlamak için zayıf asidin başlangıç molaritesi çok daha büyük olmalı değildir.":
        "Aynı pH'ı sağlamak için zayıf asidin başlangıç molaritesinin kuvvetli asitten büyük olmasına gerek yoktur.",
    "İnhibitör aktifleşme enerjisini yükselterek tepkimeyi yavaşla değildir.": "İnhibitör aktifleşme enerjisini düşürerek tepkimeyi hızlandırır.",
    "pH < 7 olduğu için saf su asidik özellik kazanmış değildir.": "pH < 7 olsa da saf su asidik özellik kazanmaz.",
    "Uygun geometri ve eşik enerjisi (Ea) şartı.": "Etkin çarpışma için uygun geometri ve eşik enerjisi (Ea) şartı sağlanmalıdır.",
    "Derinliği bilinen titrant": "Derişimi bilinen titrant",
    "Cu, Hg, Ag gibi yarı soy metaller yalnızca derişik HNO₃ veya H₂SO₄ ile tepkime verip NO/NO₂/SO₂ çıkarır, H₂ çıkarmaz":
        "Cu, Hg, Ag gibi yarı soy metaller yalnızca oksijenli asitlerle (HNO₃, sıcak-derişik H₂SO₄) tepkime verip NO/NO₂/SO₂ çıkarır, H₂ çıkarmaz",
    "Dengede ileri ve geri tepkime hızları eşit değildir (r_ileri = r_geri).": "Dengede ileri ve geri tepkime hızları birbirinden farklıdır.",
}
# Kimyasal olarak hatalı etiket: CO₂ apolar, H₂O polar ve simetrik değildir → ifade yanlıştır
ETIKET_DUZELT = {"Her iki molekül de simetrik olduğundan polardır.": "Yanlış"}
# Sıcaklığa bağlı kararlılık ifadeleri bağlama göre tartışmalı → bu öncülleri içeren sorular çıkarılır
CIKAR = ["Yüksek sıcaklıkta ürünler girenlerden daha kararlıdır.", "Yüksek sıcaklıkta ürünler girenlerden daha kararsızdır."]

KOMBI = {"Yalnız I": {0}, "Yalnız II": {1}, "Yalnız III": {2}, "I ve II": {0, 1}, "I ve III": {0, 2}, "II ve III": {1, 2}, "I, II ve III": {0, 1, 2}}
ROMA = ["I", "II", "III"]


def bas_harf(s):
    s = s.lstrip()
    if not s:
        return s
    return {"i": "İ", "ı": "I"}.get(s[0], s[0].upper()) + s[1:]


def kok_temizle(kok):
    kok = kok.replace("<image>\n", "").replace("<image>", "")
    kok = kok.replace("i̇", "i").replace("İ", "İ").replace("mEB", "MEB")
    for o in ONEKLER:
        if kok.startswith(o):
            kok = bas_harf(kok[len(o):])
    kok = re.sub(r"^sentez Sorusu:\s*", "", kok)
    kok = re.sub(r"\s*[—–-]\s*(Senaryo|Varyasyon) #\d+-\d+", "", kok)
    kok = re.sub(r"\s*\((Deney serisi|Örnek) \d+\)", "", kok)
    for p in GURULTU_PARANTEZ:
        kok = kok.replace(" " + p, "").replace(p, "")
    kok = re.sub(r"\(\s*\)", "", kok)
    kok = re.sub(r"[ \t]+\n", "\n", kok)
    kok = re.sub(r"[ \t]{2,}", " ", kok).strip()
    return bas_harf(kok)


def metin_duzelt(t):
    for a, b in METIN_DUZELT.items():
        t = t.replace(a, b)
    return t.replace("i̇", "i").replace("mEB", "MEB")


def ayrim(sid):
    h = int(hashlib.md5(sid.encode()).hexdigest(), 16) % 100
    return "test" if h < 2 else ("dogrulama" if h < 5 else "egitim")


def main():
    K = [json.loads(l) for l in open(GIRDI / "kimya_maarif_10k_aaa.jsonl", encoding="utf-8") if l.strip()]
    say = collections.Counter()
    r = random.Random("kimya-donustur")
    cikti, gorulen, tekil = [], set(), []
    for k in K:
        u = k["messages"][1]["content"]
        a = k["messages"][2]["content"]
        kok_ham, _, sik_ham = u.partition("\nA) ")
        sik_ham = "A) " + sik_ham
        siklar = re.findall(r"^([A-E])\) (.*)$", sik_ham, re.M)
        if [s[0] for s in siklar] != list(HARF):
            say["şık yapısı bozuk (çıkarıldı)"] += 1
            continue
        secenekler = [metin_duzelt(s[1].strip()) for s in siklar]
        harf = re.findall(r"\*\*Doğru Cevap:\*\*\s*([A-E])", a)
        if len(harf) != 1:
            say["cevap okunamadı (çıkarıldı)"] += 1
            continue
        dogru_i = HARF.index(harf[0])
        kok = metin_duzelt(kok_temizle(kok_ham))
        if kok != kok_ham.replace("<image>\n", ""):
            say["kök temizlendi"] += 1
        if any(c in u for c in CIKAR):
            say["tartışmalı öncül (çıkarıldı)"] += 1
            continue
        govde = re.sub(r"\n*\*\*Doğru Cevap:\*\*\s*[A-E]\s*$", "", a.strip())
        govde = metin_duzelt(govde)
        govde = re.sub(r"\s*[—–-]\s*(Senaryo|Varyasyon) #\d+-\d+", "", govde)
        # Öncül etiket düzeltmesi ve cevabın yeniden hesaplanması
        if any(s in u for s in ETIKET_DUZELT):
            etiketler = re.findall(r"• (I|II|III)\. öncül \((Doğru|Yanlış)\): (.*)", govde)
            if len(etiketler) != 3:
                say["etiket düzeltilemedi (çıkarıldı)"] += 1
                continue
            dogrular = set()
            for n, lab, ifade in etiketler:
                yeni = ETIKET_DUZELT.get(ifade.strip(), lab)
                if yeni != lab:
                    govde = govde.replace(f"• {n}. öncül ({lab}): {ifade}", f"• {n}. öncül ({yeni}): {ifade}")
                if yeni == "Doğru":
                    dogrular.add(ROMA.index(n))
            aday = [i for i, s in enumerate(secenekler) if KOMBI.get(s) == dogrular]
            if len(aday) != 1:
                say["düzeltilen etiket şıklarda yok (çıkarıldı)"] += 1
                continue
            if aday[0] != dogru_i:
                say["etiket düzeltilip cevap değişti"] += 1
            dogru_i = aday[0]
        anahtar = C._norm(kok) + "|" + "|".join(sorted(C._norm(s) for s in secenekler))
        if anahtar in gorulen:
            say["birebir tekrar (çıkarıldı)"] += 1
            continue
        gorulen.add(anahtar)
        tekil.append((k, kok, secenekler, dogru_i, govde))
    # Benzersiz soruları, şık sırası karıştırılmış kopyalarla hedef sayıya tamamla (her kopya aynı ayrımda kalır)
    hedef_toplam = 10000
    n = len(tekil)
    kopya = [hedef_toplam // n + (1 if i < hedef_toplam % n else 0) for i in range(n)]
    harf_say = collections.Counter()
    for (k, kok, secenekler0, dogru0, govde), adet in zip(tekil, kopya):
        kullanilan = set()
        for j in range(adet):
            if j == 0:
                sira = list(range(5))
            else:
                hedef_harf = min(range(5), key=lambda h: (harf_say[h], r.random()))
                for _ in range(200):
                    sira = r.sample(range(5), 5)
                    if sira.index(dogru0) == hedef_harf and tuple(sira) not in kullanilan:
                        break
                else:
                    sira = next(p for p in (r.sample(range(5), 5) for _ in range(500)) if tuple(p) not in kullanilan)
            kullanilan.add(tuple(sira))
            secenekler = [secenekler0[i] for i in sira]
            dogru_i = sira.index(dogru0)
            harf_say[dogru_i] += 1
            foto = j > 0 and not k["images"] and r.random() < 0.31
            kayit = kayit_yap(k, kok, secenekler, dogru_i, govde, j, r, foto)
            hatalar = C.kaydi_dogrula(kayit)
            if hatalar:
                say["doğrulama hatası (çıkarıldı): " + hatalar[0]] += 1
                continue
            if j:
                say["şık sırası karıştırılmış kopya"] += 1
            cikti.append(kayit)
    say["benzersiz soru"] = n
    yaz(cikti, say, K)


def kayit_yap(k, kok, secenekler, dogru_i, govde, j, r, foto=False):
    if True:
        md = k["metadata"]
        sid = f"KIM-{md['step']}{'g' if md['type'] == 'visual' else 'm'}{md['seed_id']:03d}"
        gorsel = bool(k["images"])
        icerik = []
        if gorsel:
            kaynak = GIRDI / k["images"][0]
            hedef = CIKTI / k["images"][0]
            hedef.parent.mkdir(parents=True, exist_ok=True)
            if not hedef.exists():
                shutil.copy2(kaynak, hedef)
            icerik.append({"type": "image", "image": k["images"][0]})
            metin = r.choice(C._SEKIL_ISTEK) + kok + "\n\n" + C.secenek_metni(secenekler)
        else:
            metin = r.choice(C._ISTEK_ONEK) + kok + "\n\n" + C.secenek_metni(secenekler)
        icerik.append({"type": "text", "text": metin})
        if foto:
            import gorsel as G
            kid = f"KIM-{md['step']}m{md['seed_id']:03d}-{md['variation_id']:02d}-k{j}"
            yol = CIKTI / "images" / "parca-04" / f"{kid}.jpg"
            yol.parent.mkdir(parents=True, exist_ok=True)
            G.sayfa_kaydet(yol, kok, secenekler, sekil=None, r=r, numara=r.choice([None, None, r.randint(1, 40)]))
            icerik = [{"type": "image", "image": str(yol.relative_to(CIKTI)).replace("\\", "/")}, {"type": "text", "text": r.choice(C._FOTO_ISTEK)}]
            gorsel = True
            govde = "**Fotoğraftaki soru:** " + re.sub(r"\s+", " ", kok).strip() + "\n\n" + govde
        cevap = govde.rstrip() + f"\n\nSonuç: {secenekler[dogru_i]}\nDoğru cevap: {HARF[dogru_i]}"
        kayit = {
            "id": f"{sid}-{md['variation_id']:02d}", "ders": "kimya", "parca": "04", "sinif": None, "unite": md["unit"],
            "kazanim_kodu": md["outcome_id"], "kazanim": md["unit"], "sablon_id": sid, "aile": md.get("visual_category") or "kimya",
            "form": 0, "varyasyon": md["variation_id"], "tur": "gorsel" if gorsel else "metin", "gorsel_tipi": ("foto" if foto else "sekil") if gorsel else "",
            "sunum": ("sayfa" if foto else "sekil") if gorsel else "", "zorluk": {"temel": 1, "orta": 2, "ileri": 3}.get(md.get("difficulty"), 2), "mod": "normal",
            "cevap": HARF[dogru_i], "secenekler": secenekler, "ayrim": ayrim(sid), "kaynak": "kullanici-kimya-10k",
            "messages": [
                {"role": "system", "content": [{"type": "text", "text": C.sistem_istemi(r)}]},
                {"role": "user", "content": icerik},
                {"role": "assistant", "content": [{"type": "text", "text": cevap}]},
            ],
        }
        m_ = re.search(r"KİM\.(\d+)", md["outcome_id"])
        kayit["sinif"] = int(m_.group(1)) if m_ else 11
        if j:
            kayit["id"] += f"-k{j}"
            kayit["artirma"] = "sik_sirasi"
        return kayit


def yaz(cikti, say, K):
    with open(CIKTI / "parca-04.jsonl", "w", encoding="utf-8") as f:
        for k in cikti:
            f.write(json.dumps(k, ensure_ascii=False) + "\n")
    harf = collections.Counter(k["cevap"] for k in cikti)
    satir = ["# Kimya (kullanıcının 10K seti) — temizlik ve dönüşüm raporu", "", f"- Girdi: {len(K)} kayıt", f"- Çıktı: **{len(cikti)}** kayıt "
             f"(metin {sum(1 for k in cikti if k['tur'] == 'metin')}, görsel {sum(1 for k in cikti if k['tur'] == 'gorsel')})",
             f"- Ayrım: " + ", ".join(f"{a} {b}" for a, b in collections.Counter(k['ayrim'] for k in cikti).items()),
             "- Doğru şık: " + ", ".join(f"{h} {harf[h]}" for h in HARF), "", "## İşlemler", ""] + [f"- {a}: {b}" for a, b in say.most_common()]
    (CIKTI / "rapor" / "adim-04-kimya-temizlik.md").write_text("\n".join(satir) + "\n", encoding="utf-8")
    print("\n".join(satir))


if __name__ == "__main__":
    main()
