"""Öz-damıtılmış yanıtlarda son temizlik (bütün adımlar):
  • baştaki selamlaşma/onay satırı ("Tamam, bu soruyu çözelim.") kısa ise silinir;
  • yanıtta tarih, "KampüsAI olarak" gibi kimlik dolgusu, yer tutucu ya da ilk satırda cevap varsa yanıt üreticinin doğrulanmış
    çözümüne geri döndürülür (uretici_cevap_<ders>.json);
  • 'kilowatt' → 'kilovat' (TDK yazımı).
Geri dönen kayıtlar için ilgili üreticinin --rafine adımı ayrıca çalıştırılmalıdır (betik komutları yazdırır).
Kullanım: python damitma_temizle.py [--adimlar 05,06]
"""
import json
import re
import sys

import ortak120k as O

AY = "Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık"
TARIH = re.compile(rf"\b\d{{1,2}} ({AY}) 20[2-3]\d\b")
KIMLIK = re.compile(r"KampüsAI olarak|Ben KampüsAI", re.I)
YER_TUTUCU = re.compile(r"TODO|XXX|lorem|PLACEHOLDER|(?<![A-Za-z}^_])\{x\}|\[şık\]|\?\?\?|<placeholder>", re.I)
GIRIS = re.compile(r"^\W*(Tamam|Elbette|Harika|Merhaba|Selam|Tabii)\b")
URETICI = {"matematik": None, "fizik": "uret_fiz.py", "kimya": "uret_kim.py", "biyoloji": "uret_bio.py"}


def temizle(k):
    t = k["messages"][2]["content"][0]["text"]
    t = re.sub(r"\b[Kk]ilowatt", lambda m: "kilovat" if m.group(0)[0] == "k" else "Kilovat", t)
    ilk, _, kalan = t.partition("\n")
    if GIRIS.search(ilk) and len(ilk) < 160 and "$" not in ilk and kalan.strip():
        t = kalan.lstrip("\n")
    sorun = None
    if TARIH.search(t) and not TARIH.search(k["soru_koku"]):
        sorun = "tarih"
    elif KIMLIK.search(t):
        sorun = "kimlik"
    elif YER_TUTUCU.search(t):
        sorun = "yer_tutucu"
    elif re.search(r"Doğru cevap", t.split("\n")[0]):
        sorun = "ilk_satir_cevap"
    return t, sorun


def main():
    adimlar = sys.argv[sys.argv.index("--adimlar") + 1].split(",") if "--adimlar" in sys.argv else [f"{i:02d}" for i in range(1, 11)]
    komutlar = []
    for a in adimlar:
        kl = O.adim_klasoru(a)
        for f in sorted(kl.glob("sorular_*.jsonl")):
            if ".uretici" in f.name:
                continue
            ders = f.stem.replace("sorular_", "")
            yan = kl / f"uretici_cevap_{ders}.json"
            saklanan = json.loads(yan.read_text(encoding="utf-8")) if yan.exists() else {}
            kayitlar = O.jsonl_oku(f)
            n_temiz = n_geri = n_kalan = 0
            for k in kayitlar:
                if k.get("cozum_kaynagi") != "oz_damitma":
                    continue
                eski = k["messages"][2]["content"][0]["text"]
                t, sorun = temizle(k)
                if sorun:
                    if k["id"] in saklanan:
                        k["messages"][2]["content"][0]["text"] = saklanan[k["id"]]
                        k["cozum_kaynagi"] = "uretici"
                        k["dogrulama"] = {"yontem": "uretici_hesap", "durum": "gecti"}
                        n_geri += 1
                    else:
                        n_kalan += 1
                elif t != eski:
                    k["messages"][2]["content"][0]["text"] = t
                    n_temiz += 1
            if n_temiz or n_geri:
                O.jsonl_yaz(f, kayitlar)
            if n_geri:
                if ders in ("edebiyat", "din", "felsefe", "ingilizce", "cografya", "inkilap", "cagdas_tarih"):
                    komutlar.append(f"python uret_genel.py --ders {ders} --adim {a} --rafine")
                elif URETICI.get(ders):
                    komutlar.append(f"python {URETICI[ders]} --adim {a} --rafine")
                else:
                    komutlar.append(f"python uret_mat.py --adim {a} --rafine")
            if n_temiz or n_geri or n_kalan:
                O.ilerleme(f"Temizlik: adım {a} {ders} — {n_temiz} yanıtta baştaki selamlaşma/yazım düzeltildi, {n_geri} yanıt (tarih, kimlik dolgusu, "
                           f"yer tutucu, ilk satırda cevap) üreticinin doğrulanmış çözümüne döndürüldü" + (f", {n_kalan} çözülemedi" if n_kalan else "") + ".")
    print("\n".join(komutlar))


if __name__ == "__main__":
    main()
